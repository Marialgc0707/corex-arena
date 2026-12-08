-- ===== Fase 1: login, roles y sincronización (la app ya usa estas dos tablas) =====
create table profiles(id uuid primary key references auth.users on delete cascade,email text,role text not null default 'coach' check(role in ('coach','propietario','desarrollador')));
create table app_state(key text primary key,value jsonb not null,updated_at timestamptz default now());
alter table profiles enable row level security;
alter table app_state enable row level security;
create policy "ver perfil propio" on profiles for select using(auth.uid()=id);
create policy "leer estado" on app_state for select to authenticated using(true);
-- el coach no puede escribir ventas/caja/productos (clave corex-shop)
create policy "insertar estado" on app_state for insert to authenticated with check(key not in ('corex-shop','corex-ledger') or exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador')));
create policy "actualizar estado" on app_state for update to authenticated using(key not in ('corex-shop','corex-ledger') or exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador')));
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into profiles(id,email) values(new.id,new.email);return new;end$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
-- Ascender a admin (cambia el correo):  update profiles set role='desarrollador' where email='tu@correo.com';

-- ===== Fase 2 (pendiente de conectar): tablas relacionales =====
create table socios(id text primary key,nombre text not null,telefono text,plan text,vence date,es_prueba boolean default false,ultimo_checkin timestamptz);
create table planes(id text primary key,nombre text,tipo text,precio_usd numeric,duracion_dias int);
create table clases(id serial primary key,dia text,hora text,coach text,cupo int);
create table reservas(id serial primary key,clase_id int references clases,socio_id text references socios,en_espera boolean default false);
create table checkins(id serial primary key,socio_id text references socios,fecha timestamptz default now());
create table productos(id text primary key,nombre text,categoria text,precio_usd numeric,stock int);
create table ventas(id serial primary key,fecha timestamptz default now(),cliente text,metodo text,total_usd numeric);
create table venta_items(venta_id int references ventas,item text,cantidad int,precio_usd numeric);
create table caja_turnos(id serial primary key,abierta_at timestamptz,cerrada_at timestamptz,fondo numeric,esperado numeric,contado numeric);

-- ===== Fase 2: socios y planes reales (la app ya los usa) =====
alter table planes add column regla text;
alter table socios enable row level security;
alter table planes enable row level security;
create policy "leer socios" on socios for select to authenticated using(true);
create policy "escribir socios" on socios for all to authenticated using(exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador'))) with check(exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador')));
create policy "leer planes" on planes for select to authenticated using(true);
create policy "escribir planes" on planes for all to authenticated using(exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador'))) with check(exists(select 1 from profiles where id=auth.uid() and role in ('propietario','desarrollador')));

-- ===== Fase 3: historial de asistencias (la app ya lo usa) =====
alter table checkins enable row level security;
create policy "leer checkins" on checkins for select to authenticated using(true);
create policy "registrar checkin" on checkins for insert to authenticated with check(true);

-- ===== Roles: desarrollador puede ver y cambiar roles =====
create or replace function is_dev() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='desarrollador')$$;
drop policy if exists "dev ve perfiles" on profiles;drop policy if exists "dev cambia roles" on profiles;
create policy "dev ve perfiles" on profiles for select to authenticated using(is_dev());
create policy "dev cambia roles" on profiles for update to authenticated using(is_dev()) with check(is_dev());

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
