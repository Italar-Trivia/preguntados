-- =====================================================================
-- Preguntados · Trivia del campo — base de datos del ranking (Supabase)
-- ---------------------------------------------------------------------
-- Ejecutar una sola vez en Supabase → SQL Editor. Se puede volver a
-- ejecutar sin perder datos (todo usa "if not exists" / "or replace").
--
-- El PIN del administrador NO está en este archivo (el repo es público).
-- Se carga aparte, también desde el SQL Editor:
--
--   insert into public.ranking_admin (id, pin_hash)
--   values (1, extensions.crypt('TU_PIN', extensions.gen_salt('bf')))
--   on conflict (id) do update set pin_hash = excluded.pin_hash;
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------ ranking
create table if not exists public.ranking (
  id         uuid        primary key,
  nombre     text        not null check (char_length(btrim(nombre)) between 1 and 40),
  apellido   text        not null check (char_length(btrim(apellido)) between 1 and 40),
  aciertos   integer     not null check (aciertos >= 0),
  total      integer     not null check (total between 1 and 100),
  tiempo_ms  integer     not null check (tiempo_ms >= 0),
  fecha      timestamptz not null default now(),
  constraint ranking_aciertos_validos check (aciertos <= total),
  -- Tope de 15 segundos por pregunta.
  constraint ranking_tiempo_valido check (tiempo_ms <= total * 15000)
);

create index if not exists ranking_orden_idx
  on public.ranking (aciertos desc, tiempo_ms asc, fecha asc);

alter table public.ranking enable row level security;

-- Cualquiera puede ver el ranking y registrar su partida;
-- nadie puede modificar ni borrar desde la app (solo con las funciones de admin).
drop policy if exists "ranking_lectura_publica" on public.ranking;
create policy "ranking_lectura_publica" on public.ranking
  for select to anon, authenticated using (true);

drop policy if exists "ranking_alta_publica" on public.ranking;
create policy "ranking_alta_publica" on public.ranking
  for insert to anon, authenticated with check (true);

revoke update, delete, truncate on public.ranking from anon, authenticated;
grant select, insert on public.ranking to anon, authenticated;

-- ----------------------------------------------- configuración del admin
create table if not exists public.ranking_admin (
  id        integer primary key check (id = 1),
  pin_hash  text    not null
);
alter table public.ranking_admin enable row level security;
-- Sin políticas: la app no puede leer el hash del PIN.
revoke all on public.ranking_admin from anon, authenticated;

-- Intentos fallidos, para frenar a quien pruebe PINs al azar.
create table if not exists public.ranking_admin_intentos (
  momento timestamptz not null default now()
);
alter table public.ranking_admin_intentos enable row level security;
revoke all on public.ranking_admin_intentos from anon, authenticated;

-- Valida el PIN y devuelve un código: 'ok', 'incorrecto', 'bloqueado' o 'sin_pin'.
-- (No lanza errores: así el intento fallido queda registrado.)
-- Más de 10 fallos en 10 minutos bloquea el acceso un rato.
create or replace function public.ranking_admin_validar(p_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash   text;
  v_fallos integer;
begin
  select count(*) into v_fallos
    from public.ranking_admin_intentos
   where momento > now() - interval '10 minutes';
  if v_fallos >= 10 then
    return 'bloqueado';
  end if;

  select pin_hash into v_hash from public.ranking_admin where id = 1;
  if v_hash is null then
    return 'sin_pin';
  end if;

  if extensions.crypt(coalesce(p_pin, ''), v_hash) <> v_hash then
    insert into public.ranking_admin_intentos default values;
    return 'incorrecto';
  end if;

  delete from public.ranking_admin_intentos where momento < now() - interval '1 day';
  return 'ok';
end;
$$;

-- Las funciones públicas devuelven el mismo código; solo actúan si es 'ok'.
create or replace function public.ranking_admin_verificar(p_pin text)
returns text
language sql
security definer
set search_path = ''
as $$
  select public.ranking_admin_validar(p_pin);
$$;

create or replace function public.ranking_admin_borrar(p_pin text, p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_estado text := public.ranking_admin_validar(p_pin);
begin
  if v_estado = 'ok' then
    delete from public.ranking where id = p_id;
  end if;
  return v_estado;
end;
$$;

create or replace function public.ranking_admin_reiniciar(p_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_estado text := public.ranking_admin_validar(p_pin);
begin
  if v_estado = 'ok' then
    delete from public.ranking where true;
  end if;
  return v_estado;
end;
$$;

-- La función interna no se expone; las otras tres sí.
revoke all on function public.ranking_admin_validar(text) from public, anon, authenticated;
revoke all on function public.ranking_admin_verificar(text) from public;
revoke all on function public.ranking_admin_borrar(text, uuid) from public;
revoke all on function public.ranking_admin_reiniciar(text) from public;
grant execute on function public.ranking_admin_verificar(text) to anon, authenticated;
grant execute on function public.ranking_admin_borrar(text, uuid) to anon, authenticated;
grant execute on function public.ranking_admin_reiniciar(text) to anon, authenticated;
