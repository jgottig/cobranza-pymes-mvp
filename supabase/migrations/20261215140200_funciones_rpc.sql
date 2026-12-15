-- Funciones (RPC) que validan cada cambio.

-- ---------- Funciones que usa el sitio (RPC) ----------

-- Carga de facturas desde el Excel/CSV.
-- p_filas: [{cliente, email, telefono, monto, factura, vencimiento (aaaa-mm-dd), cuit?}]
create or replace function public.cargar_facturas(p_empresa uuid, p_filas jsonb, p_archivo text default null, p_lista_completa boolean default false)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_dias smallint;
  v_carga uuid;
  v_hoy date := private.hoy_ar();
  f jsonb;
  v_deudor uuid;
  v_venc date;
  v_monto numeric;
  v_num text;
  v_nuevas int := 0; v_act int := 0; v_err int := 0; v_nofig int := 0;
  errores jsonb := '[]'::jsonb;
  i int := 0;
begin
  perform private.exigir_miembro(p_empresa);
  if jsonb_typeof(p_filas) <> 'array' then raise exception 'Se esperaba una lista de facturas'; end if;
  if jsonb_array_length(p_filas) > 5000 then raise exception 'Máximo 5000 facturas por carga'; end if;
  select dias_inicio into v_dias from public.empresas where id = p_empresa;

  insert into public.cargas (empresa_id, subida_por, archivo, lista_completa, filas_recibidas)
  values (p_empresa, (select auth.uid()), left(p_archivo, 200), p_lista_completa, jsonb_array_length(p_filas))
  returning id into v_carga;

  for f in select * from jsonb_array_elements(p_filas) loop
    i := i + 1;
    begin
      v_num := nullif(trim(f ->> 'factura'), '');
      v_monto := (f ->> 'monto')::numeric;
      v_venc := (f ->> 'vencimiento')::date;
      if v_num is null or nullif(trim(f ->> 'cliente'), '') is null or v_monto is null or v_monto <= 0 or v_venc is null then
        raise exception 'fila incompleta';
      end if;

      insert into public.deudores as d (empresa_id, nombre, email, telefono, cuit)
      values (p_empresa, trim(f ->> 'cliente'), nullif(trim(f ->> 'email'), ''), nullif(trim(f ->> 'telefono'), ''),
              case when private.cuit_valido(f ->> 'cuit') then regexp_replace(f ->> 'cuit', '\D', '', 'g') end)
      on conflict (empresa_id, nombre) do update
        set email = coalesce(excluded.email, d.email),
            telefono = coalesce(excluded.telefono, d.telefono),
            cuit = coalesce(excluded.cuit, d.cuit),
            actualizado_en = now()
      returning id into v_deudor;

      if exists (select 1 from public.facturas x where x.empresa_id = p_empresa and x.numero = v_num) then
        -- Ya la teníamos: queda marcada como vista en esta carga. Monto y fecha cambian solo si todavía no empezamos.
        update public.facturas x set
          ultima_carga_id = v_carga,
          monto = case when x.primer_contacto_en is null and x.recuperado = 0 then v_monto else x.monto end,
          vencimiento = case when x.primer_contacto_en is null then v_venc else x.vencimiento end,
          inicio_reclamo = case when x.primer_contacto_en is null then v_venc + v_dias else x.inicio_reclamo end,
          estado = case when x.estado = 'no_figura' then
                     (case when x.primer_contacto_en is null then (case when v_venc >= v_hoy then 'por_vencer' else 'pendiente' end) else 'reclamada' end)
                   when x.estado in ('por_vencer', 'pendiente') then (case when v_venc >= v_hoy then 'por_vencer' else 'pendiente' end)
                   else x.estado end,
          no_figura_desde = null
        where x.empresa_id = p_empresa and x.numero = v_num;
        v_act := v_act + 1;
      else
        insert into public.facturas (empresa_id, deudor_id, numero, monto, vencimiento, inicio_reclamo, estado, carga_id, ultima_carga_id, proximo_paso, proximo_paso_en)
        values (p_empresa, v_deudor, v_num, v_monto, v_venc, v_venc + v_dias,
                case when v_venc >= v_hoy then 'por_vencer' else 'pendiente' end,
                v_carga, v_carga, 'email_1',
                (greatest(v_venc + v_dias, v_hoy)::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires');
        v_nuevas := v_nuevas + 1;
      end if;
    exception when others then
      v_err := v_err + 1;
      if jsonb_array_length(errores) < 50 then
        errores := errores || jsonb_build_object('fila', i, 'factura', f ->> 'factura', 'error', sqlerrm);
      end if;
    end;
  end loop;

  -- Lista mensual completa: lo que estábamos reclamando y ya no figura se considera pagado (salvo objeción).
  if p_lista_completa then
    with sale as (
      update public.facturas x set estado = 'no_figura', no_figura_desde = now(), proximo_paso = null, proximo_paso_en = null
      where x.empresa_id = p_empresa
        and x.ultima_carga_id is distinct from v_carga
        and x.estado in ('por_vencer', 'pendiente', 'reclamada', 'promesa', 'pago_informado', 'pago_parcial', 'sin_respuesta', 'contacto_erroneo')
      returning x.id, x.deudor_id, x.estado
    ), ev as (
      insert into public.contactos (empresa_id, factura_id, deudor_id, direccion, canal, paso, cuerpo, actor_tipo, actor_id, estado_resultante, estado_entrega)
      select p_empresa, s.id, s.deudor_id, 'interno', 'sistema', 'no_figura_en_lista',
             'La factura no figura en la lista mensual: dejamos de reclamarla.', 'cliente', (select auth.uid()), 'no_figura', 'registrado'
      from sale s returning 1
    )
    select count(*) into v_nofig from ev;
  end if;

  update public.cargas set facturas_nuevas = v_nuevas, facturas_actualizadas = v_act, facturas_no_figuran = v_nofig where id = v_carga;

  return jsonb_build_object('carga', v_carga, 'nuevas', v_nuevas, 'actualizadas', v_act,
                            'no_figuran', v_nofig, 'con_error', v_err, 'errores', errores);
end $$;

-- Cambiar cuándo empezamos a reclamar (vale para las facturas que todavía no empezamos)
create or replace function public.cambiar_dias_inicio(p_empresa uuid, p_dias int)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.exigir_miembro(p_empresa);
  if p_dias is null or p_dias < 0 or p_dias > 30 then raise exception 'Elegí entre 0 y 30 días'; end if;
  update public.empresas set dias_inicio = p_dias where id = p_empresa;
  update public.facturas set
    inicio_reclamo = vencimiento + p_dias,
    proximo_paso_en = case when proximo_paso = 'email_1'
      then (greatest(vencimiento + p_dias, private.hoy_ar())::timestamp + interval '10 hours') at time zone 'America/Argentina/Buenos_Aires'
      else proximo_paso_en end
  where empresa_id = p_empresa and primer_contacto_en is null and estado in ('por_vencer', 'pendiente');
end $$;

-- La empresa confirma que la plata entró. Sin monto (o con el saldo completo) la factura queda pagada.
create or replace function public.confirmar_pago(p_factura uuid, p_monto numeric default null)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  x public.facturas;
  v_monto numeric;
  v_estado text;
begin
  select * into x from public.facturas where id = p_factura for update;
  if not found then raise exception 'Factura no encontrada'; end if;
  perform private.exigir_miembro(x.empresa_id);
  if x.estado in ('pagada', 'anulada', 'cerrada_sin_cobro', 'no_figura') then
    raise exception 'Esta factura ya está cerrada';
  end if;
  v_monto := coalesce(p_monto, x.saldo);
  if v_monto <= 0 or v_monto > x.saldo then raise exception 'El monto tiene que ser mayor a 0 y no más que el saldo'; end if;
  v_estado := case when v_monto >= x.saldo then 'pagada' else 'reclamada' end;

  update public.facturas set
    recuperado = recuperado + v_monto,
    estado = v_estado,
    pausa_hasta = null,
    pagada_en = case when v_estado = 'pagada' then now() else pagada_en end,
    pagada_confirmada_por = case when v_estado = 'pagada' then (select auth.uid()) else pagada_confirmada_por end,
    proximo_paso = case when v_estado = 'pagada' then null else proximo_paso end,
    proximo_paso_en = case when v_estado = 'pagada' then null else greatest(coalesce(proximo_paso_en, now()), now()) end
  where id = p_factura;

  insert into public.contactos (empresa_id, factura_id, deudor_id, direccion, canal, paso, cuerpo, actor_tipo, actor_id, estado_resultante, monto_recuperado, estado_entrega)
  values (x.empresa_id, x.id, x.deudor_id, 'interno', 'confirmacion_cliente', 'confirmar_pago',
          case when v_estado = 'pagada' then 'La empresa confirmó que el pago entró.' else 'La empresa confirmó un pago parcial. El reclamo sigue por el saldo.' end,
          'cliente', (select auth.uid()), v_estado, v_monto, 'registrado');
  return v_estado;
end $$;

-- La empresa no ve el pago en su cuenta: se reanuda el reclamo
create or replace function public.rechazar_pago(p_factura uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare x public.facturas;
begin
  select * into x from public.facturas where id = p_factura for update;
  if not found then raise exception 'Factura no encontrada'; end if;
  perform private.exigir_miembro(x.empresa_id);
  if x.estado <> 'pago_informado' then raise exception 'Esta factura no tiene un pago para confirmar'; end if;
  update public.facturas set estado = 'reclamada', pausa_hasta = null, proximo_paso_en = now() where id = p_factura;
  insert into public.contactos (empresa_id, factura_id, deudor_id, direccion, canal, paso, cuerpo, actor_tipo, actor_id, estado_resultante, estado_entrega)
  values (x.empresa_id, x.id, x.deudor_id, 'interno', 'confirmacion_cliente', 'rechazar_pago',
          'La empresa no ve el pago en su cuenta: el reclamo se reanudó.', 'cliente', (select auth.uid()), 'reclamada', 'registrado');
end $$;

-- Objetar una factura del detalle mensual (por ejemplo, salió de la lista por una nota de crédito)
create or replace function public.objetar_item(p_item bigint, p_motivo text)
returns void
language plpgsql security definer set search_path = '' as $$
declare it public.liquidacion_items; l public.liquidaciones;
begin
  select * into it from public.liquidacion_items where id = p_item for update;
  if not found then raise exception 'Ítem no encontrado'; end if;
  perform private.exigir_miembro(it.empresa_id);
  select * into l from public.liquidaciones where id = it.liquidacion_id for update;
  if l.estado <> 'detalle_enviado' or l.objecion_hasta is null or private.hoy_ar() > l.objecion_hasta then
    raise exception 'El plazo para objetar ya terminó';
  end if;
  if coalesce(trim(p_motivo), '') = '' then raise exception 'Contanos el motivo'; end if;
  update public.liquidacion_items set objetado = true, objecion_motivo = left(trim(p_motivo), 500),
    objetado_en = now(), objetado_por = (select auth.uid()) where id = p_item;
  update public.liquidaciones set
    base = (select coalesce(sum(monto_base), 0) from public.liquidacion_items where liquidacion_id = l.id and not objetado),
    comision = (select coalesce(sum(comision), 0) from public.liquidacion_items where liquidacion_id = l.id and not objetado)
  where id = l.id;
end $$;

-- ---------- Funciones solo para el servidor (service key) ----------

-- Un deudor dice "ya pagué": pausa el reclamo 72 h y pide confirmación a la empresa
create or replace function public.registrar_pago_informado(p_factura uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.facturas set estado = 'pago_informado', pausa_hasta = now() + interval '72 hours',
    proximo_paso = 'control_pago', proximo_paso_en = now() + interval '72 hours'
  where id = p_factura and estado not in ('pagada', 'anulada', 'cerrada_sin_cobro', 'no_figura');
end $$;

-- Arma (o rehace) el borrador de la liquidación de un mes: pagos confirmados y facturas que dejaron de figurar,
-- dentro de los 60 días desde el primer mensaje.
create or replace function public.armar_liquidacion(p_empresa uuid, p_periodo date)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_liq uuid; v_pct numeric := 0.025; v_desde timestamptz; v_hasta timestamptz;
begin
  v_desde := (date_trunc('month', p_periodo)::date)::timestamp at time zone 'America/Argentina/Buenos_Aires';
  v_hasta := ((date_trunc('month', p_periodo) + interval '1 month')::date)::timestamp at time zone 'America/Argentina/Buenos_Aires';
  insert into public.liquidaciones (empresa_id, periodo, porcentaje) values (p_empresa, date_trunc('month', p_periodo)::date, v_pct)
  on conflict (empresa_id, periodo) do update set porcentaje = excluded.porcentaje
  returning id into v_liq;
  if (select estado from public.liquidaciones where id = v_liq) <> 'borrador' then
    raise exception 'La liquidación ya no es un borrador';
  end if;
  delete from public.liquidacion_items where liquidacion_id = v_liq;

  insert into public.liquidacion_items (liquidacion_id, empresa_id, factura_id, motivo, monto_base, comision)
  select v_liq, p_empresa, x.id, 'pago_confirmado', sum(c.monto_recuperado), round(sum(c.monto_recuperado) * v_pct, 2)
  from public.facturas x
  join public.contactos c on c.factura_id = x.id and c.canal = 'confirmacion_cliente' and c.monto_recuperado > 0
  where x.empresa_id = p_empresa and x.primer_contacto_en is not null
    and c.ocurrido_en >= v_desde and c.ocurrido_en < v_hasta
    and c.ocurrido_en <= x.primer_contacto_en + interval '60 days'
  group by x.id;

  insert into public.liquidacion_items (liquidacion_id, empresa_id, factura_id, motivo, monto_base, comision)
  select v_liq, p_empresa, x.id, 'no_figura_en_lista', x.saldo, round(x.saldo * v_pct, 2)
  from public.facturas x
  where x.empresa_id = p_empresa and x.estado = 'no_figura' and x.primer_contacto_en is not null
    and x.no_figura_desde >= v_desde and x.no_figura_desde < v_hasta
    and x.no_figura_desde <= x.primer_contacto_en + interval '60 days' and x.saldo > 0
  on conflict (liquidacion_id, factura_id) do nothing;

  update public.liquidaciones set
    base = (select coalesce(sum(monto_base), 0) from public.liquidacion_items where liquidacion_id = v_liq),
    comision = (select coalesce(sum(comision), 0) from public.liquidacion_items where liquidacion_id = v_liq),
    iva = 0
  where id = v_liq;
  return v_liq;
end $$;

-- Marca el detalle como enviado y abre los 5 días hábiles para objetar
create or replace function public.enviar_detalle_liquidacion(p_liquidacion uuid)
returns date
language plpgsql security definer set search_path = '' as $$
declare v_hasta date;
begin
  v_hasta := private.sumar_dias_habiles(private.hoy_ar(), 5);
  update public.liquidaciones set estado = 'detalle_enviado', detalle_enviado_en = now(), objecion_hasta = v_hasta
  where id = p_liquidacion and estado = 'borrador';
  if not found then raise exception 'La liquidación no está en borrador'; end if;
  return v_hasta;
end $$;

-- Permisos de las funciones públicas
revoke all on function public.cargar_facturas(uuid, jsonb, text, boolean) from public, anon;
revoke all on function public.cambiar_dias_inicio(uuid, int) from public, anon;
revoke all on function public.confirmar_pago(uuid, numeric) from public, anon;
revoke all on function public.rechazar_pago(uuid) from public, anon;
revoke all on function public.objetar_item(bigint, text) from public, anon;
grant execute on function public.cargar_facturas(uuid, jsonb, text, boolean) to authenticated;
grant execute on function public.cambiar_dias_inicio(uuid, int) to authenticated;
grant execute on function public.confirmar_pago(uuid, numeric) to authenticated;
grant execute on function public.rechazar_pago(uuid) to authenticated;
grant execute on function public.objetar_item(bigint, text) to authenticated;

revoke all on function public.registrar_pago_informado(uuid) from public, anon, authenticated;
revoke all on function public.armar_liquidacion(uuid, date) from public, anon, authenticated;
revoke all on function public.enviar_detalle_liquidacion(uuid) from public, anon, authenticated;
grant execute on function public.registrar_pago_informado(uuid) to service_role;
grant execute on function public.armar_liquidacion(uuid, date) to service_role;
grant execute on function public.enviar_detalle_liquidacion(uuid) to service_role;

