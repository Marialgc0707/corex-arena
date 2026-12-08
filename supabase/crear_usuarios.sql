-- Crea los 3 usuarios (usuario + clave) y les asigna su rol. Ejecutar UNA vez en Supabase → SQL Editor,
-- DESPUÉS de schema.sql. ⚠️ Cambia las claves 'CAMBIA_...' por las tuyas (mínimo 8 caracteres) antes de ejecutar.
-- Se entra con el USUARIO (coach / propietario / desarrollador) y la clave; la app agrega @corexarena.app por dentro.
-- Si este script da error por la versión de Supabase, crea los usuarios en Authentication → Users → "Add user"
-- (correo: coach@corexarena.app, etc., marca "Auto Confirm User") y luego ejecuta solo las 3 líneas "update profiles" del final.
create extension if not exists pgcrypto;
do $$
declare r record; uid uuid;
begin
  for r in select * from (values ('coach','coach','CAMBIA_CLAVE_COACH'),('propietario','propietario','CAMBIA_CLAVE_PROPIETARIO'),('desarrollador','desarrollador','CAMBIA_CLAVE_DESARROLLADOR')) as t(u,rol,pw) loop
    if exists(select 1 from auth.users where email=r.u||'@corexarena.app') then continue; end if;
    uid:=gen_random_uuid();
    insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token)
    values('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',r.u||'@corexarena.app',crypt(r.pw,gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
    insert into auth.identities(id,user_id,identity_data,provider,provider_id,last_sign_in_at,created_at,updated_at)
    values(gen_random_uuid(),uid,jsonb_build_object('sub',uid::text,'email',r.u||'@corexarena.app'),'email',uid::text,now(),now(),now());
  end loop;
end $$;
update profiles set role='coach' where email='coach@corexarena.app';
update profiles set role='propietario' where email='propietario@corexarena.app';
update profiles set role='desarrollador' where email='desarrollador@corexarena.app';
