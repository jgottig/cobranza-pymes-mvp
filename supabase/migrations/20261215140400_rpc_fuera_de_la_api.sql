-- Las funciones que cambian datos (SECURITY DEFINER) pasan al esquema private, que no se expone por la API.
-- En public quedan envoltorios SECURITY INVOKER: es lo único que el sitio puede llamar.

alter function public.cargar_facturas(uuid, jsonb, text, boolean) set schema private;
alter function public.cambiar_dias_inicio(uuid, int) set schema private;
alter function public.confirmar_pago(uuid, numeric) set schema private;
alter function public.rechazar_pago(uuid) set schema private;
alter function public.objetar_item(bigint, text) set schema private;

create function public.cargar_facturas(p_empresa uuid, p_filas jsonb, p_archivo text default null, p_lista_completa boolean default false)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.cargar_facturas(p_empresa, p_filas, p_archivo, p_lista_completa)
$$;
create function public.cambiar_dias_inicio(p_empresa uuid, p_dias int)
returns void language sql security invoker set search_path = '' as $$
  select private.cambiar_dias_inicio(p_empresa, p_dias)
$$;
create function public.confirmar_pago(p_factura uuid, p_monto numeric default null)
returns text language sql security invoker set search_path = '' as $$
  select private.confirmar_pago(p_factura, p_monto)
$$;
create function public.rechazar_pago(p_factura uuid)
returns void language sql security invoker set search_path = '' as $$
  select private.rechazar_pago(p_factura)
$$;
create function public.objetar_item(p_item bigint, p_motivo text)
returns void language sql security invoker set search_path = '' as $$
  select private.objetar_item(p_item, p_motivo)
$$;

revoke all on function public.cargar_facturas(uuid, jsonb, text, boolean), public.cambiar_dias_inicio(uuid, int),
  public.confirmar_pago(uuid, numeric), public.rechazar_pago(uuid), public.objetar_item(bigint, text) from public, anon;
grant execute on function public.cargar_facturas(uuid, jsonb, text, boolean), public.cambiar_dias_inicio(uuid, int),
  public.confirmar_pago(uuid, numeric), public.rechazar_pago(uuid), public.objetar_item(bigint, text) to authenticated;
-- Las funciones private ya tenían execute solo para authenticated (lo conservan al moverse)
