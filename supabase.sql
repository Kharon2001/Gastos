-- =========================================================
--  Mis gastos · buzón de SMS en Supabase
--  1) Cambia CAMBIA-ESTA-CLAVE (línea 20) por tu propia clave secreta.
--  2) Pega todo esto en Supabase → SQL Editor → Run.
--  Se puede volver a ejecutar sin problema (por ejemplo para cambiar la clave).
-- =========================================================

-- Tabla donde el atajo del iPhone deja cada SMS. Nadie puede leerla
-- directamente: solo a través de las 3 funciones de abajo, con la clave.
create table if not exists public.sms_inbox (
  id       bigint generated always as identity primary key,
  texto    text        not null,
  recibido timestamptz not null default now()
);
alter table public.sms_inbox enable row level security;
revoke all on public.sms_inbox from anon, authenticated;

-- Tu clave secreta (la misma que pondrás en el atajo y en la app).
create or replace function public.clave_ok(c text)
returns boolean language sql immutable as $$
  select c = 'CAMBIA-ESTA-CLAVE'
$$;
revoke execute on function public.clave_ok(text) from public, anon, authenticated;

-- El atajo del iPhone llama a esta función cuando llega un SMS.
create or replace function public.agregar_sms(clave text, texto text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.clave_ok(clave), false) then
    raise exception 'clave incorrecta';
  end if;
  insert into public.sms_inbox (texto) values (left(agregar_sms.texto, 2000));
end $$;

-- La app llama a esta función al abrirse para traer los SMS nuevos.
create or replace function public.leer_sms(clave text)
returns table (id bigint, texto text, recibido timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.clave_ok(clave), false) then
    raise exception 'clave incorrecta';
  end if;
  return query select s.id, s.texto, s.recibido from public.sms_inbox s order by s.id;
end $$;

-- Y esta para vaciar el buzón una vez que los gastos quedaron guardados.
create or replace function public.borrar_sms(clave text, ids bigint[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.clave_ok(clave), false) then
    raise exception 'clave incorrecta';
  end if;
  delete from public.sms_inbox s where s.id = any(borrar_sms.ids);
end $$;

revoke execute on function public.agregar_sms(text, text)   from public;
revoke execute on function public.leer_sms(text)            from public;
revoke execute on function public.borrar_sms(text, bigint[]) from public;
grant  execute on function public.agregar_sms(text, text)   to anon;
grant  execute on function public.leer_sms(text)            to anon;
grant  execute on function public.borrar_sms(text, bigint[]) to anon;
