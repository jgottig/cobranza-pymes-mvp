-- Una factura con un pago parcial confirmado que después deja de figurar en la lista genera dos ítems:
-- el pago confirmado y el saldo que dejó de figurar.
alter table public.liquidacion_items drop constraint liquidacion_items_liquidacion_id_factura_id_key;
alter table public.liquidacion_items add constraint liquidacion_items_liq_factura_motivo_key unique (liquidacion_id, factura_id, motivo);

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
  on conflict (liquidacion_id, factura_id, motivo) do nothing;

  update public.liquidaciones set
    base = (select coalesce(sum(monto_base), 0) from public.liquidacion_items where liquidacion_id = v_liq),
    comision = (select coalesce(sum(comision), 0) from public.liquidacion_items where liquidacion_id = v_liq),
    iva = 0
  where id = v_liq;
  return v_liq;
end $$;

