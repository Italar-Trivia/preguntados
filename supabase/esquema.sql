-- =====================================================================
-- Preguntados · Trivia del campo — base de datos del ranking (Supabase)
-- ---------------------------------------------------------------------
-- Ejecutar en Supabase → SQL Editor. Se puede volver a ejecutar sin perder
-- datos (usa "if not exists" / "or replace").
--
-- El PIN del administrador NO está en este archivo (el repo es público).
-- Se carga aparte, también desde el SQL Editor:
--
--   insert into public.ranking_admin (id, pin_hash)
--   values (1, extensions.crypt('TU_PIN', extensions.gen_salt('bf')))
--   on conflict (id) do update set pin_hash = excluded.pin_hash;
--
-- Límite conocido: como la app es estática, cualquiera con la clave pública
-- puede registrar partidas. Las reglas de abajo rechazan datos imposibles y
-- frenan cargas masivas; el admin puede borrar lo que no corresponda.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------ ranking
create table if not exists public.ranking (
  id         uuid        primary key,
  nombre     text        not null,
  apellido   text        not null,
  aciertos   integer     not null,
  total      integer     not null,
  tiempo_ms  integer     not null,
  -- Fecha oficial: la pone el servidor al recibir la partida.
  fecha      timestamptz not null default now(),
  -- Momento en que terminó la partida según el dispositivo (puede llegar
  -- más tarde si estuvo sin conexión).
  jugada_en  timestamptz not null default now()
);

alter table public.ranking add column if not exists jugada_en timestamptz not null default now();

-- Reglas de datos (se recrean para poder actualizarlas).
alter table public.ranking drop constraint if exists ranking_nombre_valido;
alter table public.ranking drop constraint if exists ranking_apellido_valido;
alter table public.ranking drop constraint if exists ranking_aciertos_validos;
alter table public.ranking drop constraint if exists ranking_total_valido;
alter table public.ranking drop constraint if exists ranking_tiempo_valido;
alter table public.ranking
  add constraint ranking_nombre_valido check (char_length(btrim(nombre)) between 1 and 40),
  add constraint ranking_apellido_valido check (char_length(btrim(apellido)) between 1 and 40),
  -- Formato del juego: 30 preguntas + 3 bonus = 33 (se aceptan también las
  -- partidas de 30 hechas con la versión anterior).
  add constraint ranking_total_valido check (total in (30, 33)),
  -- Entre 0,3 s y 15 s por pregunta.
  add constraint ranking_tiempo_valido check (tiempo_ms between total * 300 and total * 15000);
-- Aciertos entre 0 y el total. NOT VALID: se controla en cada partida nueva sin
-- revisar filas cargadas a mano (por ejemplo, la broma del evento).
alter table public.ranking
  add constraint ranking_aciertos_validos check (aciertos between 0 and total) not valid;

create index if not exists ranking_orden_idx
  on public.ranking (aciertos desc, tiempo_ms asc, fecha asc);
create index if not exists ranking_fecha_idx on public.ranking (fecha desc);

alter table public.ranking enable row level security;

-- Cualquiera puede ver el ranking y registrar su partida;
-- nadie puede modificar ni borrar desde la app (solo con las funciones de admin).
drop policy if exists "ranking_lectura_publica" on public.ranking;
create policy "ranking_lectura_publica" on public.ranking
  for select to anon, authenticated using (true);

drop policy if exists "ranking_alta_publica" on public.ranking;
create policy "ranking_alta_publica" on public.ranking
  for insert to anon, authenticated with check (true);

revoke all on public.ranking from anon, authenticated;
grant select on public.ranking to anon, authenticated;
-- Solo estas columnas se pueden enviar (la fecha oficial no).
grant insert (id, nombre, apellido, aciertos, total, tiempo_ms, jugada_en)
  on public.ranking to anon, authenticated;

-- ----------------------------------------------- configuración del admin
create table if not exists public.ranking_admin (
  id            integer     primary key check (id = 1),
  pin_hash      text        not null,
  -- Último "Reiniciar ranking": se rechazan partidas jugadas antes.
  reiniciado_en timestamptz not null default '-infinity'
);
alter table public.ranking_admin
  add column if not exists reiniciado_en timestamptz not null default '-infinity';
alter table public.ranking_admin enable row level security;
-- Sin políticas: la app no puede leer el hash del PIN.
revoke all on public.ranking_admin from anon, authenticated;

-- Intentos fallidos de PIN, por dirección IP.
create table if not exists public.ranking_admin_intentos (
  momento timestamptz not null default now()
);
alter table public.ranking_admin_intentos add column if not exists ip text not null default 'desconocida';
create index if not exists ranking_admin_intentos_idx on public.ranking_admin_intentos (ip, momento);
alter table public.ranking_admin_intentos enable row level security;
revoke all on public.ranking_admin_intentos from anon, authenticated;

-- IP de quien hace el pedido (la informa la API de Supabase en los encabezados).
create or replace function public.ranking_ip_cliente()
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(
    nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip',
    nullif(btrim(split_part(
      nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1)), ''),
    'desconocida'
  );
$$;

-- --------------------------------------------- control de altas (trigger)
create or replace function public.ranking_antes_de_alta()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reinicio timestamptz;
begin
  new.fecha := now();
  if new.jugada_en is null or new.jugada_en > now() + interval '5 minutes' then
    new.jugada_en := now();
  end if;

  -- Si es un reintento de una partida que ya está, que lo resuelva la clave
  -- primaria (la app lo toma como "ya guardada").
  if exists (select 1 from public.ranking where id = new.id) then
    return new;
  end if;

  -- Partidas jugadas antes del último reinicio (quedaron en cola en algún
  -- dispositivo sin conexión): no entran al ranking nuevo.
  select reiniciado_en into v_reinicio from public.ranking_admin where id = 1;
  if v_reinicio is not null and new.jugada_en < v_reinicio then
    raise exception 'La partida es anterior al último reinicio del ranking.'
      using errcode = '23514';
  end if;

  -- Freno a cargas masivas. (Una partida real dura varios minutos.)
  if exists (
    select 1 from public.ranking
     where lower(btrim(nombre)) = lower(btrim(new.nombre))
       and lower(btrim(apellido)) = lower(btrim(new.apellido))
       and fecha > now() - interval '1 minute'
  ) or (
    select count(*) from public.ranking where fecha > now() - interval '1 minute'
  ) >= 60 then
    -- PT429 hace que la API responda HTTP 429: la app reintenta más tarde.
    raise exception 'Demasiadas partidas seguidas. Se reintenta en un rato.'
      using errcode = 'PT429';
  end if;

  return new;
end;
$$;

drop trigger if exists ranking_antes_de_alta on public.ranking;
create trigger ranking_antes_de_alta
  before insert on public.ranking
  for each row execute function public.ranking_antes_de_alta();

-- ----------------------------------------------------- validación del PIN
-- Devuelve 'ok', 'incorrecto', 'bloqueado' o 'sin_pin' (sin lanzar errores,
-- para que el intento fallido quede registrado).
-- Límites: 10 fallos por IP en 10 minutos, y 100 fallos en total en 10
-- minutos (por si alguien prueba desde muchas IP).
create or replace function public.ranking_admin_validar(p_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash   text;
  v_ip     text := public.ranking_ip_cliente();
begin
  -- Un pedido de PIN a la vez: el conteo y el registro del intento son atómicos.
  perform pg_advisory_xact_lock(hashtext('ranking_admin_pin'));

  delete from public.ranking_admin_intentos where momento < now() - interval '1 day';

  if (select count(*) from public.ranking_admin_intentos
       where ip = v_ip and momento > now() - interval '10 minutes') >= 10
     or (select count(*) from public.ranking_admin_intentos
       where momento > now() - interval '10 minutes') >= 100 then
    return 'bloqueado';
  end if;

  select pin_hash into v_hash from public.ranking_admin where id = 1;
  if v_hash is null then
    return 'sin_pin';
  end if;

  if p_pin is null
     or p_pin !~ '^[0-9]{4,12}$'
     or extensions.crypt(p_pin, v_hash) <> v_hash then
    insert into public.ranking_admin_intentos (ip) values (v_ip);
    return 'incorrecto';
  end if;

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
    update public.ranking_admin set reiniciado_en = now() where id = 1;
  end if;
  return v_estado;
end;
$$;

-- Solo las tres funciones del admin quedan expuestas a la app.
revoke all on function public.ranking_ip_cliente() from public, anon, authenticated;
revoke all on function public.ranking_antes_de_alta() from public, anon, authenticated;
revoke all on function public.ranking_admin_validar(text) from public, anon, authenticated;
revoke all on function public.ranking_admin_verificar(text) from public;
revoke all on function public.ranking_admin_borrar(text, uuid) from public;
revoke all on function public.ranking_admin_reiniciar(text) from public;
grant execute on function public.ranking_admin_verificar(text) to anon, authenticated;
grant execute on function public.ranking_admin_borrar(text, uuid) to anon, authenticated;
grant execute on function public.ranking_admin_reiniciar(text) to anon, authenticated;
