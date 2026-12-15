-- Reglas de acceso (RLS), bucket de comprobantes y datos fijos.

-- ---------- Reglas de acceso (RLS) ----------
-- Los clientes solo leen. Escriben solo con las funciones de arriba.
alter table public.terminos_versiones enable row level security;
alter table public.empresas enable row level security;
alter table public.miembros enable row level security;
alter table public.aceptaciones_terminos enable row level security;
alter table public.deudores enable row level security;
alter table public.cargas enable row level security;
alter table public.facturas enable row level security;
alter table public.contactos enable row level security;
alter table public.adjuntos enable row level security;
alter table public.liquidaciones enable row level security;
alter table public.liquidacion_items enable row level security;
alter table public.feriados enable row level security;
alter table public.auditoria enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.terminos_versiones, public.feriados to anon, authenticated;
grant select on public.empresas, public.miembros, public.aceptaciones_terminos, public.deudores, public.cargas,
  public.facturas, public.contactos, public.adjuntos, public.liquidaciones, public.liquidacion_items, public.auditoria
  to authenticated;

create policy "Términos: lectura pública" on public.terminos_versiones for select to anon, authenticated using (true);
create policy "Feriados: lectura pública" on public.feriados for select to anon, authenticated using (true);
create policy "Empresa: solo la propia" on public.empresas for select to authenticated
  using (id in (select private.mis_empresas()));
create policy "Miembros: de mis empresas" on public.miembros for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Aceptaciones: de mis empresas" on public.aceptaciones_terminos for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Deudores: de mis empresas" on public.deudores for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Cargas: de mis empresas" on public.cargas for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Facturas: de mis empresas" on public.facturas for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Contactos: de mis empresas" on public.contactos for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Adjuntos: de mis empresas" on public.adjuntos for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Liquidaciones: de mis empresas" on public.liquidaciones for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Ítems de liquidación: de mis empresas" on public.liquidacion_items for select to authenticated
  using (empresa_id in (select private.mis_empresas()));
create policy "Auditoría: de mis empresas" on public.auditoria for select to authenticated
  using (empresa_id in (select private.mis_empresas()));

-- ---------- Archivos: bucket privado para comprobantes ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('adjuntos', 'adjuntos', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Adjuntos: leer los de mis empresas" on storage.objects for select to authenticated
  using (bucket_id = 'adjuntos' and (storage.foldername(name))[1] in (select e::text from private.mis_empresas() e));

-- ---------- Datos fijos ----------
insert into public.terminos_versiones (version, resumen, vigente)
values ('borrador-2026-12-15', 'Borrador del 15/12/2026, pendiente de revisión legal. 2,5% de lo recuperado (factura C, sin IVA mientras el prestador sea monotributista).', true);

insert into public.feriados (fecha, nombre) values
  ('2026-12-08', 'Inmaculada Concepción'), ('2026-12-25', 'Navidad'),
  ('2027-01-01', 'Año Nuevo'), ('2027-02-08', 'Carnaval'), ('2027-02-09', 'Carnaval'),
  ('2027-03-24', 'Día de la Memoria'), ('2027-03-26', 'Viernes Santo'),
  ('2027-04-02', 'Malvinas'), ('2027-05-01', 'Día del Trabajador'), ('2027-05-25', 'Revolución de Mayo'),
  ('2027-06-20', 'Día de la Bandera'), ('2027-07-09', 'Independencia'), ('2027-12-08', 'Inmaculada Concepción'),
  ('2027-12-25', 'Navidad');
