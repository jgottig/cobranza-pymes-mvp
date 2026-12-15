-- Cobranza Pyme: esquema inicial.
-- Cada empresa cliente ve solo sus datos (RLS). Los clientes solo leen tablas;
-- todo cambio pasa por funciones que validan (ver 20261215140100_funciones.sql).
-- Los envíos (email, WhatsApp) los hará un proceso del servidor con la service key.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

-- ---------- Términos ----------
create table public.terminos_versiones (
  version text primary key,
  publicada_en timestamptz not null default now(),
  resumen text,
  url text,
  vigente boolean not null default false
);
comment on table public.terminos_versiones is 'Versiones de los Términos y Condiciones. Solo una vigente.';
create unique index terminos_una_vigente on public.terminos_versiones (vigente) where vigente;

-- ---------- Empresas cliente y sus usuarios ----------
create table public.empresas (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null check (length(trim(razon_social)) between 2 and 200),
  cuit text not null unique check (cuit ~ '^\d{11}$'),
  contacto_nombre text not null check (length(trim(contacto_nombre)) between 2 and 120),
  email_notificaciones text not null check (email_notificaciones ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  telefono text,
  dias_inicio smallint not null default 3 check (dias_inicio between 0 and 30),
  hora_desde smallint not null default 9 check (hora_desde between 0 and 23),
  hora_hasta smallint not null default 20 check (hora_hasta between 1 and 24),
  estado text not null default 'activa' check (estado in ('activa', 'pausada', 'baja')),
  creada_en timestamptz not null default now(),
  baja_en timestamptz
);
comment on column public.empresas.dias_inicio is 'Días después del vencimiento en que empieza el reclamo (por defecto 3).';
comment on column public.empresas.email_notificaciones is 'Email de trabajo y para notificaciones de pago.';

create table public.miembros (
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rol text not null default 'admin' check (rol in ('admin', 'usuario')),
  creado_en timestamptz not null default now(),
  primary key (empresa_id, user_id)
);
create index miembros_user_idx on public.miembros (user_id);

create table public.aceptaciones_terminos (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  terminos_version text not null references public.terminos_versiones (version),
  aceptado_en timestamptz not null default now(),
  aceptado_en_cliente timestamptz,
  texto_aceptado text not null,
  email_usuario text
);
comment on table public.aceptaciones_terminos is 'Registro de cada aceptación: versión, hora del servidor, hora del navegador y el texto de la casilla. No se edita ni se borra.';
create index aceptaciones_empresa_idx on public.aceptaciones_terminos (empresa_id);
create index aceptaciones_user_idx on public.aceptaciones_terminos (user_id);
create index aceptaciones_version_idx on public.aceptaciones_terminos (terminos_version);

-- ---------- Deudores (los clientes de la empresa) ----------
create table public.deudores (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 200),
  cuit text check (cuit is null or cuit ~ '^\d{11}$'),
  email text,
  telefono text,
  email_invalido boolean not null default false,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (empresa_id, nombre)
);

-- ---------- Cargas de listas (Excel/CSV) ----------
create table public.cargas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  subida_por uuid references auth.users (id) on delete set null,
  subida_en timestamptz not null default now(),
  archivo text,
  lista_completa boolean not null default false,
  filas_recibidas int not null default 0,
  facturas_nuevas int not null default 0,
  facturas_actualizadas int not null default 0,
  facturas_no_figuran int not null default 0
);
comment on column public.cargas.lista_completa is 'Si es la lista mensual completa: las facturas activas que no figuran pasan a "no_figura" (se consideran pagadas salvo objeción).';
create index cargas_empresa_idx on public.cargas (empresa_id);
create index cargas_user_idx on public.cargas (subida_por);

-- ---------- Facturas ----------
create table public.facturas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  deudor_id uuid not null references public.deudores (id) on delete restrict,
  numero text not null check (length(trim(numero)) between 1 and 60),
  monto numeric(14, 2) not null check (monto > 0),
  recuperado numeric(14, 2) not null default 0 check (recuperado >= 0),
  saldo numeric(14, 2) generated always as (greatest(monto - recuperado, 0)) stored,
  moneda text not null default 'ARS' check (moneda = 'ARS'),
  vencimiento date not null,
  inicio_reclamo date not null,
  estado text not null default 'pendiente' check (estado in (
    'por_vencer', 'pendiente', 'reclamada', 'promesa', 'pago_informado', 'pago_parcial',
    'pagada', 'disputa', 'contacto_erroneo', 'sin_respuesta', 'devuelta', 'no_figura',
    'anulada', 'cerrada_sin_cobro')),
  paso_actual text,
  proximo_paso text,
  proximo_paso_en timestamptz,
  pausa_hasta timestamptz,
  promesa_fecha date,
  motivo_disputa text,
  primer_contacto_en timestamptz,
  pagada_en timestamptz,
  pagada_confirmada_por uuid references auth.users (id) on delete set null,
  no_figura_desde timestamptz,
  carga_id uuid references public.cargas (id) on delete set null,
  ultima_carga_id uuid references public.cargas (id) on delete set null,
  creada_en timestamptz not null default now(),
  actualizada_en timestamptz not null default now(),
  unique (empresa_id, numero),
  check (recuperado <= monto)
);
comment on column public.facturas.estado is 'pagada solo cuando la empresa confirma que la plata entró. pago_informado pausa el reclamo hasta 72 h.';
comment on column public.facturas.pausa_hasta is 'Fin de la pausa de 72 h después de un "ya pagué".';
create index facturas_deudor_idx on public.facturas (deudor_id);
create index facturas_carga_idx on public.facturas (carga_id);
create index facturas_ultima_carga_idx on public.facturas (ultima_carga_id);
create index facturas_confirmada_por_idx on public.facturas (pagada_confirmada_por);
create index facturas_empresa_estado_idx on public.facturas (empresa_id, estado);
create index facturas_proximo_paso_idx on public.facturas (proximo_paso_en) where proximo_paso_en is not null;

-- ---------- Historial de contactos (una fila por mensaje, respuesta o evento) ----------
create table public.contactos (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  factura_id uuid not null references public.facturas (id) on delete cascade,
  deudor_id uuid references public.deudores (id) on delete set null,
  direccion text not null check (direccion in ('saliente', 'entrante', 'interno')),
  canal text not null check (canal in (
    'email', 'whatsapp', 'sms', 'llamada', 'llamada_ia', 'control_pago',
    'aviso_cliente', 'confirmacion_cliente', 'sistema')),
  paso text,
  ocurrido_en timestamptz not null default now(),
  de text,
  para text,
  cc text,
  responder_a text,
  asunto text,
  cuerpo text,
  estado_entrega text check (estado_entrega in (
    'programado', 'enviado', 'entregado', 'leido', 'rebotado', 'fallido', 'recibido', 'registrado')),
  estado_entrega_en timestamptz,
  proveedor text,
  proveedor_mensaje_id text,
  en_respuesta_a bigint references public.contactos (id) on delete set null,
  clasificacion text check (clasificacion in (
    'pago_informado', 'promesa_pago', 'pago_parcial', 'pide_plan', 'disputa', 'contacto_erroneo',
    'cambio_contacto', 'pide_datos', 'respuesta_automatica', 'pide_no_contacto', 'sin_intencion_clara')),
  clasificacion_confianza numeric(4, 3) check (clasificacion_confianza between 0 and 1),
  clasificado_por text check (clasificado_por in ('ia', 'regla', 'persona')),
  actor_tipo text not null check (actor_tipo in ('sistema', 'ia', 'operador', 'cliente', 'deudor')),
  actor_id uuid references auth.users (id) on delete set null,
  estado_resultante text,
  monto_recuperado numeric(14, 2) not null default 0 check (monto_recuperado >= 0),
  creado_en timestamptz not null default now()
);
comment on table public.contactos is 'Historial por factura: hora exacta, mensaje y respuesta en filas separadas, estado de entrega, proveedor y quién hizo cada paso.';
create index contactos_factura_idx on public.contactos (factura_id, ocurrido_en);
create index contactos_empresa_idx on public.contactos (empresa_id);
create index contactos_deudor_idx on public.contactos (deudor_id);
create index contactos_respuesta_idx on public.contactos (en_respuesta_a);
create index contactos_actor_idx on public.contactos (actor_id);
create unique index contactos_proveedor_msg_idx on public.contactos (proveedor, proveedor_mensaje_id) where proveedor_mensaje_id is not null;

-- ---------- Adjuntos (comprobantes, facturas) ----------
create table public.adjuntos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  factura_id uuid not null references public.facturas (id) on delete cascade,
  contacto_id bigint references public.contactos (id) on delete set null,
  tipo text not null check (tipo in ('comprobante', 'factura', 'otro')),
  ruta text not null unique,
  nombre_archivo text,
  mime text,
  bytes int check (bytes is null or bytes >= 0),
  revision jsonb,
  subido_en timestamptz not null default now()
);
comment on column public.adjuntos.ruta is 'Ruta en el bucket privado "adjuntos": <empresa_id>/<factura_id>/<archivo>.';
comment on column public.adjuntos.revision is 'Revisión automática del comprobante: {checks:[[que, resultado, ok]], monto_detectado, veredicto}.';
create index adjuntos_empresa_idx on public.adjuntos (empresa_id);
create index adjuntos_factura_idx on public.adjuntos (factura_id);
create index adjuntos_contacto_idx on public.adjuntos (contacto_id);

-- ---------- Liquidaciones mensuales (nuestra comisión) ----------
create table public.liquidaciones (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  periodo date not null check (extract(day from periodo) = 1),
  estado text not null default 'borrador' check (estado in (
    'borrador', 'detalle_enviado', 'facturada', 'pagada', 'anulada')),
  porcentaje numeric(5, 4) not null default 0.025,
  base numeric(14, 2) not null default 0,
  comision numeric(14, 2) not null default 0,
  iva numeric(14, 2) not null default 0,
  total numeric(14, 2) generated always as (comision + iva) stored,
  detalle_enviado_en timestamptz,
  objecion_hasta date,
  factura_numero text,
  facturada_en timestamptz,
  pagada_en timestamptz,
  creada_en timestamptz not null default now(),
  unique (empresa_id, periodo)
);
comment on column public.liquidaciones.iva is 'Hoy 0: el prestador es monotributista (factura C). Si cambia la condición, se suma el IVA.';
comment on column public.liquidaciones.objecion_hasta is '5 días hábiles desde que se manda el detalle.';

create table public.liquidacion_items (
  id bigint generated always as identity primary key,
  liquidacion_id uuid not null references public.liquidaciones (id) on delete cascade,
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  factura_id uuid not null references public.facturas (id) on delete restrict,
  motivo text not null check (motivo in ('pago_confirmado', 'no_figura_en_lista')),
  monto_base numeric(14, 2) not null check (monto_base >= 0),
  comision numeric(14, 2) not null check (comision >= 0),
  objetado boolean not null default false,
  objecion_motivo text,
  objetado_en timestamptz,
  objetado_por uuid references auth.users (id) on delete set null,
  unique (liquidacion_id, factura_id)
);
create index liq_items_empresa_idx on public.liquidacion_items (empresa_id);
create index liq_items_factura_idx on public.liquidacion_items (factura_id);
create index liq_items_objetado_por_idx on public.liquidacion_items (objetado_por);

-- ---------- Feriados (para contar días hábiles) ----------
create table public.feriados (
  fecha date primary key,
  nombre text not null
);
comment on table public.feriados is 'Feriados nacionales. Los trasladables se cargan cuando sale el decreto de cada año.';

-- ---------- Auditoría ----------
create table public.auditoria (
  id bigint generated always as identity primary key,
  empresa_id uuid, -- sin clave foránea: el registro queda aunque se borre la empresa
  user_id uuid,
  tabla text not null,
  registro_id text not null,
  accion text not null check (accion in ('INSERT', 'UPDATE', 'DELETE')),
  antes jsonb,
  despues jsonb,
  ocurrido_en timestamptz not null default now()
);
create index auditoria_empresa_idx on public.auditoria (empresa_id, ocurrido_en);
create index auditoria_user_idx on public.auditoria (user_id);
