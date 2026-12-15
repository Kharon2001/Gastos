-- =========================================================
--  Mis gastos · guardar todos los gastos en la nube
--  Pega todo esto en Supabase → SQL Editor → Run.
--  NO hace falta cambiar nada: usa la misma clave secreta
--  que ya pusiste con supabase.sql.
--  Se puede volver a ejecutar sin problema.
-- =========================================================

-- Una sola fila con la copia completa de la app (gastos, cuenta con papá, límite).
-- "anterior" guarda la versión de antes, por si algo sale mal.
create table if not exists public.datos (
  id          int         primary key default 1 check (id = 1),
  datos       jsonb       not null,
  guardado    bigint      not null,          -- momento del último cambio en la app (ms)
  anterior    jsonb,
  actualizado timestamptz not null default now()
);
alter table public.datos enable row level security;
revoke all on public.datos from anon, authenticated;

-- La app la llama al abrirse: devuelve la copia de la nube (o null si no hay).
create or replace function public.leer_datos(clave text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not coalesce(public.clave_ok(clave), false) then
    raise exception 'clave incorrecta';
  end if;
  select d.datos into r from public.datos d where d.id = 1;
  return r;
end $$;

-- La app la llama después de cada cambio. Si la nube ya tiene algo MÁS NUEVO,
-- no lo pisa y lo devuelve para que la app se quede con eso.
create or replace function public.guardar_datos(clave text, datos jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  nuevo bigint := coalesce((guardar_datos.datos->>'savedAt')::bigint, 0);
  fila public.datos%rowtype;
begin
  if not coalesce(public.clave_ok(clave), false) then
    raise exception 'clave incorrecta';
  end if;
  if jsonb_typeof(guardar_datos.datos->'items') is distinct from 'array' then
    raise exception 'datos no válidos';
  end if;
  select * into fila from public.datos d where d.id = 1 for update;
  if found and fila.guardado > nuevo then
    return fila.datos;
  end if;
  insert into public.datos (id, datos, guardado, anterior, actualizado)
  values (1, guardar_datos.datos, nuevo, null, now())
  on conflict (id) do update
    set anterior = public.datos.datos,
        datos = excluded.datos,
        guardado = excluded.guardado,
        actualizado = now();
  return null;
end $$;

revoke execute on function public.leer_datos(text)           from public;
revoke execute on function public.guardar_datos(text, jsonb)  from public;
grant  execute on function public.leer_datos(text)           to anon;
grant  execute on function public.guardar_datos(text, jsonb)  to anon;
