-- Solo si YA creaste las tablas con los roles anteriores (admin/recepcion/coach). Ejecutar una vez.
alter table profiles drop constraint if exists profiles_role_check;
update profiles set role='propietario' where role in ('admin','recepcion');
alter table profiles add constraint profiles_role_check check(role in ('coach','propietario','desarrollador'));
alter table profiles alter column role set default 'coach';
create or replace function is_staff() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador'))$$;
drop policy if exists "insertar estado" on app_state;drop policy if exists "actualizar estado" on app_state;drop policy if exists "escribir socios" on socios;drop policy if exists "escribir planes" on planes;
create policy "insertar estado" on app_state for insert to authenticated with check(key not in ('corex-shop','corex-ledger') or is_staff());
create policy "actualizar estado" on app_state for update to authenticated using(key not in ('corex-shop','corex-ledger') or is_staff());
create policy "escribir socios" on socios for all to authenticated using(is_staff()) with check(is_staff());
create policy "escribir planes" on planes for all to authenticated using(is_staff()) with check(is_staff());

-- ===== Roles: desarrollador puede ver y cambiar roles =====
create or replace function is_dev() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='desarrollador')$$;
drop policy if exists "dev ve perfiles" on profiles;drop policy if exists "dev cambia roles" on profiles;
create policy "dev ve perfiles" on profiles for select to authenticated using(is_dev());
create policy "dev cambia roles" on profiles for update to authenticated using(is_dev()) with check(is_dev());
-- Tu usuario: update profiles set role='desarrollador' where email='tu@correo.com';

-- ===== Entrenamiento: solo el coach puede modificar (clave corex-train) =====
create or replace function is_staff() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador'))$$;
create or replace function is_coach() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='coach')$$;
drop policy if exists "insertar estado" on app_state;drop policy if exists "actualizar estado" on app_state;
create policy "insertar estado" on app_state for insert to authenticated with check(case when key='corex-train' then is_coach() when key in ('corex-shop','corex-ledger') then is_staff() else true end);
create policy "actualizar estado" on app_state for update to authenticated using(case when key='corex-train' then is_coach() when key in ('corex-shop','corex-ledger') then is_staff() else true end);

-- ===== Roles v3: coach opera; solo el desarrollador cambia planes/precios, fotos y promoción =====
create or replace function is_dev() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='desarrollador')$$;
create or replace function is_coach() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='coach')$$;
drop policy if exists "insertar estado" on app_state;drop policy if exists "actualizar estado" on app_state;
create policy "insertar estado" on app_state for insert to authenticated with check(case when key='corex-train' then is_coach() when key in ('corex-promo','corex-photos') then is_dev() else true end);
create policy "actualizar estado" on app_state for update to authenticated using(case when key='corex-train' then is_coach() when key in ('corex-promo','corex-photos') then is_dev() else true end);
drop policy if exists "escribir socios" on socios;drop policy if exists "escribir planes" on planes;
create policy "escribir socios" on socios for all to authenticated using(true) with check(true);
create policy "escribir planes" on planes for all to authenticated using(is_dev()) with check(is_dev());

-- ===== Tasa del día: solo coach y propietario pueden cambiarla (clave corex-rate) =====
create or replace function is_owner() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='propietario')$$;
drop policy if exists "insertar estado" on app_state;drop policy if exists "actualizar estado" on app_state;
create policy "insertar estado" on app_state for insert to authenticated with check(case when key='corex-train' then is_coach() when key in ('corex-promo','corex-photos') then is_dev() when key='corex-rate' then (is_coach() or is_owner()) else true end);
create policy "actualizar estado" on app_state for update to authenticated using(case when key='corex-train' then is_coach() when key in ('corex-promo','corex-photos') then is_dev() when key='corex-rate' then (is_coach() or is_owner()) else true end);
