-- Envío real desde la cuenta de ejemplo (usuario "test") y correos que llegan a gestion@.
-- Todo esto lo usan solo las Edge Functions con la clave de servidor: el sitio no lee ni escribe estas tablas.
-- Los datos de la demo (factura, empresa, monto) son inventados; lo único real es el email que escribe quien da la demo.

-- ---------- Emails de la demo ----------
create table public.demo_envios (
  id bigint generated always as identity primary key,
  ref text not null unique check (ref ~ '^[A-Z0-9]{6}$'),
  factura_demo text not null,
  factura_numero text not null,
  cliente text not null,
  monto numeric(14, 2) not null,
  vencimiento date not null,
  para text not null check (length(para) <= 254 and para ~* '^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$'),
  asunto text not null,
  cuerpo text not null,
  estado text not null default 'en_cola' check (estado in ('en_cola', 'enviado', 'fallido', 'sin_configurar')),
  proveedor text not null default 'resend',
  proveedor_mensaje_id text,
  error text,
  ip_hash text,
  creado_en timestamptz not null default now(),
  enviado_en timestamptz
);
comment on table public.demo_envios is 'Emails que salen desde la cuenta de ejemplo del panel. Límite: pocos por hora. Se borran a los 30 días.';
create index demo_envios_creado_idx on public.demo_envios (creado_en);
create index demo_envios_para_idx on public.demo_envios (lower(para), creado_en);

-- ---------- Intentos de la clave de envío (para frenar a quien prueba claves) ----------
create table public.demo_intentos (
  id bigint generated always as identity primary key,
  ok boolean not null,
  ip_hash text,
  creado_en timestamptz not null default now()
);
create index demo_intentos_idx on public.demo_intentos (creado_en, ip_hash);

-- ---------- Todo lo que llega a gestion@ ----------
create table public.correos_entrantes (
  id bigint generated always as identity primary key,
  recibido_en timestamptz not null default now(),
  de text,
  para text,
  asunto text,
  texto text,
  mensaje_id text,
  en_respuesta_a text,
  ref text,
  demo_envio_id bigint references public.demo_envios (id) on delete set null,
  clasificacion text check (clasificacion in (
    'pago_informado', 'promesa_pago', 'pago_parcial', 'pide_plan', 'disputa', 'contacto_erroneo',
    'cambio_contacto', 'pide_datos', 'respuesta_automatica', 'pide_no_contacto', 'sin_intencion_clara')),
  adjuntos smallint not null default 0,
  tamano int
);
comment on table public.correos_entrantes is 'Cada email que llega a gestion@ (vía el Worker de Cloudflare). Si responde a un email de la demo, queda unido a demo_envios por la referencia del asunto.';
create index correos_entrantes_demo_idx on public.correos_entrantes (demo_envio_id);
create index correos_entrantes_ref_idx on public.correos_entrantes (ref);
create unique index correos_entrantes_msgid_idx on public.correos_entrantes (mensaje_id) where mensaje_id is not null;

alter table public.demo_envios enable row level security;
alter table public.demo_intentos enable row level security;
alter table public.correos_entrantes enable row level security;
-- Sin políticas: anon y authenticated no ven nada. Solo service_role (Edge Functions).
revoke all on public.demo_envios, public.demo_intentos, public.correos_entrantes from public, anon, authenticated;

-- ---------- Reserva de un envío con límites, en un solo paso ----------
create function public.demo_reservar_envio(
  p_ref text, p_factura_demo text, p_factura_numero text, p_cliente text, p_monto numeric,
  p_vencimiento date, p_para text, p_asunto text, p_cuerpo text, p_ip_hash text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtext('demo_envios'));
  -- Privacidad: los emails de la demo se borran a los 30 días
  delete from public.demo_envios where creado_en < now() - interval '30 days';
  delete from public.demo_intentos where creado_en < now() - interval '2 days';
  if (select count(*) from public.demo_envios where creado_en > now() - interval '1 hour') >= 5 then
    raise exception 'limite_hora';
  end if;
  if (select count(*) from public.demo_envios where creado_en > now() - interval '24 hours') >= 20 then
    raise exception 'limite_dia';
  end if;
  if (select count(*) from public.demo_envios where lower(para) = lower(p_para) and creado_en > now() - interval '24 hours') >= 3 then
    raise exception 'limite_destino';
  end if;
  insert into public.demo_envios (ref, factura_demo, factura_numero, cliente, monto, vencimiento, para, asunto, cuerpo, ip_hash)
  values (p_ref, p_factura_demo, p_factura_numero, p_cliente, p_monto, p_vencimiento, p_para, p_asunto, p_cuerpo, p_ip_hash)
  returning id into v_id;
  return v_id;
end $$;

-- ¿Puede probar la clave de envío? Máximo 5 errores por hora por conexión y 30 en total.
create function public.demo_intento_clave(p_ip_hash text, p_ok boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('demo_intentos'));
  if (select count(*) from public.demo_intentos where not ok and ip_hash = p_ip_hash and creado_en > now() - interval '1 hour') >= 5
     or (select count(*) from public.demo_intentos where not ok and creado_en > now() - interval '1 hour') >= 30 then
    return false;
  end if;
  insert into public.demo_intentos (ok, ip_hash) values (p_ok, p_ip_hash);
  return true;
end $$;

revoke all on function public.demo_reservar_envio(text, text, text, text, numeric, date, text, text, text, text) from public, anon, authenticated;
revoke all on function public.demo_intento_clave(text, boolean) from public, anon, authenticated;
grant execute on function public.demo_reservar_envio(text, text, text, text, numeric, date, text, text, text, text) to service_role;
grant execute on function public.demo_intento_clave(text, boolean) to service_role;
