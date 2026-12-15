-- Funciones, auditoría, alta desde el registro y reglas de acceso (RLS).

-- ---------- Ayudas (esquema private: no se expone por la API) ----------
create or replace function private.hoy_ar() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date
$$;

create or replace function private.cuit_valido(c text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  d text := regexp_replace(coalesce(c, ''), '\D', '', 'g');
  pesos int[] := array[5,4,3,2,7,6,5,4,3,2];
  s int := 0; v int;
begin
  if length(d) <> 11 then return false; end if;
  for i in 1..10 loop s := s + pesos[i] * substr(d, i, 1)::int; end loop;
  v := 11 - (s % 11);
  if v = 11 then v := 0; elsif v = 10 then v := 9; end if;
  return v = substr(d, 11, 1)::int;
end $$;

-- Suma n días hábiles (sin fines de semana ni feriados cargados)
create or replace function private.sumar_dias_habiles(desde date, n int) returns date
language plpgsql stable set search_path = '' as $$
declare d date := desde; k int := 0;
begin
  while k < n loop
    d := d + 1;
    if extract(isodow from d) < 6 and not exists (select 1 from public.feriados f where f.fecha = d) then
      k := k + 1;
    end if;
  end loop;
  return d;
end $$;

-- Empresas del usuario que hace la consulta
create or replace function private.mis_empresas() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select m.empresa_id from public.miembros m where m.user_id = (select auth.uid())
$$;

create or replace function private.exigir_miembro(p_empresa uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null
     or not exists (select 1 from public.miembros m where m.empresa_id = p_empresa and m.user_id = (select auth.uid())) then
    raise exception 'Sin acceso a esta empresa' using errcode = '42501';
  end if;
end $$;

grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on function private.mis_empresas() to authenticated;

-- ---------- Auditoría automática ----------
create or replace function private.auditar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  fila jsonb := to_jsonb(coalesce(new, old));
  emp uuid := coalesce((fila ->> 'empresa_id')::uuid, case when tg_table_name = 'empresas' then (fila ->> 'id')::uuid end);
begin
  insert into public.auditoria (empresa_id, user_id, tabla, registro_id, accion, antes, despues)
  values (emp, (select auth.uid()), tg_table_name, coalesce(fila ->> 'id', fila ->> 'user_id', ''), tg_op,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

create trigger auditar_empresas after insert or update or delete on public.empresas for each row execute function private.auditar();
create trigger auditar_miembros after insert or update or delete on public.miembros for each row execute function private.auditar();
create trigger auditar_facturas after insert or update or delete on public.facturas for each row execute function private.auditar();
create trigger auditar_liquidaciones after insert or update or delete on public.liquidaciones for each row execute function private.auditar();
create trigger auditar_liq_items after insert or update or delete on public.liquidacion_items for each row execute function private.auditar();
create trigger auditar_aceptaciones after insert or update or delete on public.aceptaciones_terminos for each row execute function private.auditar();

create or replace function private.tocar_actualizada() returns trigger
language plpgsql set search_path = '' as $$
begin new.actualizada_en := now(); return new; end $$;
create trigger facturas_actualizada before update on public.facturas for each row execute function private.tocar_actualizada();

-- Las aceptaciones no se editan ni se borran (ni siquiera con la service key, salvo borrando la empresa)
create or replace function private.bloquear_cambios() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'Las aceptaciones de términos no se modifican'; end $$;
create trigger aceptaciones_inmutables before update on public.aceptaciones_terminos for each row execute function private.bloquear_cambios();

-- ---------- Alta: al crear el usuario, crear la empresa y registrar la aceptación ----------
-- El sitio manda en el registro: data.alta = {razon_social, cuit, contacto_nombre, email_notificaciones,
-- dias_inicio, terminos_version, aceptado_en_cliente, texto_aceptado}. Sin "alta", no hace nada.
create or replace function private.alta_desde_registro() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  a jsonb := new.raw_user_meta_data -> 'alta';
  v_cuit text;
  v_empresa uuid;
  v_version text;
begin
  if a is null then return new; end if;
  v_cuit := regexp_replace(coalesce(a ->> 'cuit', ''), '\D', '', 'g');
  if not private.cuit_valido(v_cuit) then raise exception 'CUIT inválido'; end if;
  v_version := a ->> 'terminos_version';
  if not exists (select 1 from public.terminos_versiones t where t.version = v_version and t.vigente) then
    raise exception 'Versión de términos no vigente';
  end if;
  if coalesce(trim(a ->> 'texto_aceptado'), '') = '' then raise exception 'Falta la aceptación'; end if;
  if exists (select 1 from public.empresas e where e.cuit = v_cuit) then
    raise exception 'Ya hay una cuenta para ese CUIT';
  end if;

  insert into public.empresas (razon_social, cuit, contacto_nombre, email_notificaciones, dias_inicio)
  values (trim(a ->> 'razon_social'), v_cuit, trim(a ->> 'contacto_nombre'),
          coalesce(nullif(trim(a ->> 'email_notificaciones'), ''), new.email),
          coalesce((a ->> 'dias_inicio')::smallint, 3))
  returning id into v_empresa;

  insert into public.miembros (empresa_id, user_id, rol) values (v_empresa, new.id, 'admin');

  insert into public.aceptaciones_terminos (empresa_id, user_id, terminos_version, aceptado_en_cliente, texto_aceptado, email_usuario)
  values (v_empresa, new.id, v_version, nullif(a ->> 'aceptado_en_cliente', '')::timestamptz,
          left(a ->> 'texto_aceptado', 4000), new.email);
  return new;
end $$;

create trigger alta_desde_registro after insert on auth.users
for each row execute function private.alta_desde_registro();

