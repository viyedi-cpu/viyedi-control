-- VIYEDI Control — esquema de Supabase (etapa 1)
-- Los permisos se validan en la base de datos (políticas RLS), no solo en la pantalla.
-- Se puede ejecutar más de una vez.

create extension if not exists pg_cron;

-- ================= Tablas =================
create table if not exists public.perfiles(
  id text primary key,                         -- mismo id que usa la app (u1, …)
  usuario text not null unique,                -- en minúsculas; se ingresa con esto
  nombre text not null,
  auth_id uuid unique references auth.users(id) on delete set null,
  raiz boolean not null default false,
  estado text not null default 'Pendiente de activación'
    check (estado in ('Activo','Pendiente de activación','Bloqueado')),
  perfil text,
  ambito jsonb not null default '[]'::jsonb,   -- "all" o lista de sucursales
  permisos jsonb not null default '{}'::jsonb, -- {"live":["ver",…],…}
  trabajador text,
  ultimo text,
  actualizado timestamptz not null default now()
);

create table if not exists public.permisos_temporales(
  id text primary key,
  usuario text not null references public.perfiles(id),
  permisos jsonb not null,
  desde timestamptz not null default now(),
  hasta timestamptz,                           -- null = hasta que se retire
  estado text not null default 'activa' check (estado in ('activa','retirada','vencida')),
  motivo text not null,
  otorgo text, otorgo_id text,
  historial jsonb not null default '[]'::jsonb,
  creado timestamptz not null default now()
);

create table if not exists public.notificaciones(
  id text primary key,
  para text not null references public.perfiles(id),
  texto text not null,
  creado text,
  leida boolean not null default false,
  creada_en timestamptz not null default now()
);

-- Registros de la app (jornadas, despachos, notas de remisión, …): una fila por registro.
create table if not exists public.registros(
  col text not null,
  id text not null,
  data jsonb not null,
  sucursal text,
  actualizado timestamptz not null default now(),
  actualizado_por text,
  primary key (col, id)
);
create index if not exists registros_actualizado on public.registros(actualizado);

-- ================= Funciones de permisos =================
create or replace function public.mi_perfil() returns public.perfiles
language sql stable security definer set search_path = public as $$
  select * from public.perfiles where auth_id = auth.uid() and estado = 'Activo' limit 1
$$;

-- Permiso efectivo = habitual + temporal vigente (el vencimiento se evalúa con la hora del servidor).
create or replace function public.puede(m text, a text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from public.perfiles p
    where p.auth_id = auth.uid() and p.estado = 'Activo'
      and (
        p.raiz
        or coalesce(p.permisos -> m, '[]'::jsonb) ? a
        or (m <> 'usr' and exists(
              select 1 from public.permisos_temporales t
              where t.usuario = p.id and t.estado = 'activa'
                and t.desde <= now() and (t.hasta is null or t.hasta > now())
                and coalesce(t.permisos -> m, '[]'::jsonb) ? a))
      )
      and not (m = 'week' and a in ('ver','modificar','control','exportar')
               and not p.raiz and p.ambito <> '"all"'::jsonb)
  )
$$;

-- Permiso habitual (sin temporales): para administrar usuarios.
create or replace function public.puede_base(m text, a text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfiles p
    where p.auth_id = auth.uid() and p.estado = 'Activo'
      and (p.raiz or coalesce(p.permisos -> m, '[]'::jsonb) ? a))
$$;

create or replace function public.es_raiz() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfiles where auth_id = auth.uid() and estado = 'Activo' and raiz)
$$;

create or replace function public.suc_ok(b text) returns boolean
language sql stable security definer set search_path = public as $$
  select b is null or b = '' or exists(
    select 1 from public.perfiles p
    where p.auth_id = auth.uid() and p.estado = 'Activo'
      and (p.raiz or p.ambito = '"all"'::jsonb or p.ambito ? b))
$$;

-- Quién puede VER cada tipo de registro.
create or replace function public.puede_ver(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select case c
    when 'br'  then (select (public.mi_perfil()).id) is not null
    when 'wk'  then (select (public.mi_perfil()).id) is not null
    when 'pr'  then (select (public.mi_perfil()).id) is not null
    when 'cfg' then (select (public.mi_perfil()).id) is not null
    when 'sh'  then public.puede('daily','ver') or public.puede('daily','registrar') or public.puede('week','ver') or public.puede('week','modificar')
    when 'wd'  then public.puede('week','ver') or public.puede('week','modificar')
    when 'sp'  then public.puede('week','ver') or public.puede('week','modificar')   -- fechas de la semana de pago y semanas pagadas
    when 'pz'  then public.puede('week','ver') or public.puede('week','modificar')
    when 'pzd' then public.puede('week','modificar')
    when 'adv' then public.puede('week','ver') or public.puede('week','adelantos')
    when 'dsc' then public.puede('week','ver') or public.puede('week','descuentos')
    when 'live' then public.puede('live','ver') or public.puede('week','control')
    when 'dp'  then public.puede('disp','ver') or public.puede('disp','registrar') or public.puede('rec','ver') or public.puede('rec','crear')   -- las pesadas se ven en el Cuaderno de la sucursal
    when 'pf'  then public.puede('disp','ver') or public.puede('disp','registrar')   -- peso del pollo faenado
    when 'rp'  then public.puede('disp','ver') or public.puede('disp','registrar') or public.puede('rec','ver') or public.puede('rec','crear')  -- Cobros ve lo enviado del reparto
    when 'abs' then (select (public.mi_perfil()).id) is not null   -- abastecimiento: lista global para todos
    when 'pref' then (select (public.mi_perfil()).id) is not null  -- orden de «Operación diaria» de cada usuario
    when 'pap' then public.puede('pap','ver') or public.puede('pap','usar') or public.puede('cli','eliminar')  -- papelera
    when 'abc' then (select (public.mi_perfil()).id) is not null
    when 'cl'  then public.puede('cli','ver') or public.puede('cli','registrar') or public.puede('cli','cobrar') or public.puede('disp','registrar') or public.puede('rec','ver') or public.puede('rec','crear')
    when 'pay' then public.puede('cli','ver') or public.puede('cli','cobrar')
    when 'rc'  then public.puede('rec','ver') or public.puede('rec','crear') or public.puede('cli','ver')
    when 'as'  then public.puede('trab','ver') or public.puede('trab','editar')
    when 'aud' then public.puede('aud','ver')
    when 'gp'  then public.puede('prov','ver') or public.puede('prov','registrar')   -- pagos a proveedores (por sucursal)
    else false end
$$;

-- Quién puede CREAR o MODIFICAR cada tipo de registro.
create or replace function public.puede_escribir(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select case c
    when 'aud' then (select (public.mi_perfil()).id) is not null
    when 'cfg' then (select (public.mi_perfil()).id) is not null
    when 'sh'  then public.puede('daily','registrar') or public.puede('daily','editar') or public.puede('daily','anular') or public.puede('week','modificar')
    when 'wd'  then public.puede('week','modificar')
    when 'sp'  then public.puede('week','modificar')
    when 'pz'  then public.puede('week','modificar')
    when 'pzd' then public.puede('week','modificar')
    when 'adv' then public.puede('week','adelantos') or public.puede('week','modificar')
    when 'dsc' then public.puede('week','descuentos') or public.puede('week','modificar')
    when 'live' then public.puede('live','registrar') or public.puede('live','editar') or public.puede('live','anular')
    when 'dp'  then public.puede('disp','registrar') or public.puede('disp','editar') or public.puede('disp','anular')
    when 'pf'  then public.puede('disp','registrar') or public.puede('disp','editar')
    when 'rp'  then public.puede('disp','registrar') or public.puede('disp','editar') or public.puede('disp','anular') or public.puede('rec','crear')  -- Cobros confirma o devuelve
    when 'abs' then public.puede('abs','pedir') or public.puede('abs','preparar')
    when 'pref' then (select (public.mi_perfil()).id) is not null
    when 'pap' then public.puede('pap','usar') or public.puede('cli','eliminar')
    when 'abc' then public.puede('abs','catalogo')
    when 'cl'  then public.puede('cli','registrar') or public.puede('cli','aprobar')
    when 'pay' then public.puede('cli','cobrar') or public.puede('cli','corregir') or public.puede('cli','anular')
    when 'rc'  then public.puede('rec','crear') or public.puede('rec','anular')
    when 'pr'  then public.puede('rec','precio')
    when 'br'  then public.puede('suc','editar')
    when 'wk'  then public.puede('trab','editar')
    when 'as'  then public.puede('trab','editar')
    when 'gp'  then public.puede('prov','registrar') or public.puede('prov','anular')
    else false end
$$;

-- ================= Seguridad por filas (RLS) =================
alter table public.perfiles enable row level security;
alter table public.permisos_temporales enable row level security;
alter table public.notificaciones enable row level security;
alter table public.registros enable row level security;

drop policy if exists reg_ver on public.registros;
create policy reg_ver on public.registros for select to authenticated
  using ((public.puede_ver(col) or (col <> 'aud' and public.puede_escribir(col))) and (public.suc_ok(sucursal) or (col = 'pr' and sucursal = 'all')));   -- el precio general (todas las sucursales) lo ve cualquier cuenta
drop policy if exists reg_crear on public.registros;
create policy reg_crear on public.registros for insert to authenticated
  with check (public.puede_escribir(col) and public.suc_ok(sucursal)
              and (col <> 'abs' or public.puede('abs','preparar') or public.suc_ok(data->>'br'))
              and (col <> 'pref' or id = (select (public.mi_perfil()).id)));   -- cada uno solo guarda su propio Inicio
drop policy if exists reg_cambiar on public.registros;
create policy reg_cambiar on public.registros for update to authenticated
  using (col <> 'aud' and public.puede_escribir(col) and public.suc_ok(sucursal)
         and (col <> 'abs' or public.puede('abs','preparar') or public.suc_ok(data->>'br')))
  with check (col <> 'aud' and public.puede_escribir(col) and public.suc_ok(sucursal)
              and (col <> 'abs' or public.puede('abs','preparar') or public.suc_ok(data->>'br'))
              and (col <> 'pref' or id = (select (public.mi_perfil()).id)));   -- cada uno solo guarda su propio Inicio
drop policy if exists reg_borrar on public.registros;
create policy reg_borrar on public.registros for delete to authenticated
  using ((col in ('pzd','pz') and public.puede('week','modificar'))         -- borradores de jornada y marca de foto al cambiar la fecha
         or (col in ('pay','cl') and public.puede('cli','eliminar') and public.suc_ok(sucursal))   -- cobros de prueba y clientes repetidos
         or (col in ('pap','rc','live','dp','pay','cl','pf') and public.puede('pap','usar') and public.suc_ok(sucursal))  -- pasa a la papelera (7 días)
         or (col = 'pap' and public.puede('cli','eliminar')));

drop policy if exists perf_ver on public.perfiles;
create policy perf_ver on public.perfiles for select to authenticated
  using (auth_id = auth.uid() or public.puede_base('usr','ver') or public.puede_base('usr','editar') or public.puede('trab','ver'));
drop policy if exists perf_crear on public.perfiles;
create policy perf_crear on public.perfiles for insert to authenticated
  with check (public.puede_base('usr','editar'));
drop policy if exists perf_cambiar on public.perfiles;
create policy perf_cambiar on public.perfiles for update to authenticated
  using (auth_id = auth.uid() or public.puede_base('usr','editar'))
  with check (auth_id = auth.uid() or public.puede_base('usr','editar'));

drop policy if exists tp_ver on public.permisos_temporales;
create policy tp_ver on public.permisos_temporales for select to authenticated
  using (usuario = (select id from public.mi_perfil()) or public.puede_base('usr','editar'));
drop policy if exists tp_crear on public.permisos_temporales;
create policy tp_crear on public.permisos_temporales for insert to authenticated
  with check (public.puede_base('usr','editar') and usuario <> (select id from public.mi_perfil()));
drop policy if exists tp_cambiar on public.permisos_temporales;
create policy tp_cambiar on public.permisos_temporales for update to authenticated
  using (public.puede_base('usr','editar') and usuario <> (select id from public.mi_perfil()))
  with check (public.puede_base('usr','editar') and usuario <> (select id from public.mi_perfil()));

drop policy if exists nt_ver on public.notificaciones;
create policy nt_ver on public.notificaciones for select to authenticated
  using (para = (select id from public.mi_perfil()) or public.puede_base('usr','editar'));
drop policy if exists nt_crear on public.notificaciones;
create policy nt_crear on public.notificaciones for insert to authenticated
  with check ((select (public.mi_perfil()).id) is not null);
drop policy if exists nt_leer on public.notificaciones;
create policy nt_leer on public.notificaciones for update to authenticated
  using (para = (select id from public.mi_perfil()))
  with check (para = (select id from public.mi_perfil()));

-- ================= Reglas que no dependen de la pantalla =================
-- Perfiles: quien no es raíz no puede tocar la cuenta raíz, crear raíces, dar permisos que no tiene
-- ni ampliar sucursales; cada persona solo puede actualizar su «último ingreso».
create or replace function public.perfiles_guardia() returns trigger
language plpgsql security definer set search_path = public as $$
declare yo public.perfiles; m text; a text;
begin
  if auth.uid() is null then return new; end if;          -- tareas internas del servidor
  if current_setting('viyedi.vincular', true) = '1' then return new; end if;  -- primer ingreso (vincular_cuenta)
  select * into yo from public.perfiles where auth_id = auth.uid() and estado = 'Activo';
  if yo.id is null then raise exception 'Sin sesión válida'; end if;
  new.actualizado := now();
  if yo.raiz then return new; end if;
  if tg_op = 'UPDATE' and old.id = yo.id and not public.puede_base('usr','editar') then
    if (to_jsonb(new) - 'ultimo' - 'actualizado') <> (to_jsonb(old) - 'ultimo' - 'actualizado') then
      raise exception 'Solo podés actualizar tu último ingreso';
    end if;
    return new;
  end if;
  if new.raiz or (tg_op = 'UPDATE' and old.raiz) then raise exception 'La cuenta raíz solo la modifica su dueño'; end if;
  if tg_op = 'UPDATE' and old.id = yo.id then raise exception 'No podés cambiar tus propios permisos'; end if;
  if tg_op = 'UPDATE' and new.auth_id is distinct from old.auth_id then raise exception 'No se puede cambiar el vínculo de la cuenta'; end if;
  for m, a in select k, jsonb_array_elements_text(v) from jsonb_each(new.permisos) as e(k, v) loop
    if not public.puede_base(m, a) then raise exception 'No podés otorgar permisos que vos no tenés (% %)', m, a; end if;
  end loop;
  if yo.ambito <> '"all"'::jsonb then
    if new.ambito = '"all"'::jsonb or exists(select 1 from jsonb_array_elements_text(new.ambito) b where not (yo.ambito ? b)) then
      raise exception 'No podés dar acceso a sucursales fuera de tu ámbito';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists perfiles_guardia on public.perfiles;
create trigger perfiles_guardia before insert or update on public.perfiles
  for each row execute function public.perfiles_guardia();

-- Registros: el servidor pone la hora y quién guardó (no se puede falsificar desde el celular).
create or replace function public.registros_sello() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.actualizado := now();
  new.actualizado_por := coalesce((select id from public.perfiles where auth_id = auth.uid()), new.actualizado_por);
  return new;
end $$;
drop trigger if exists registros_sello on public.registros;
create trigger registros_sello before insert or update on public.registros
  for each row execute function public.registros_sello();

-- Permisos temporales: solo se otorga lo que el que otorga tiene de forma habitual; nunca «usr».
create or replace function public.tp_guardia() returns trigger
language plpgsql security definer set search_path = public as $$
declare m text; a text;
begin
  if auth.uid() is null then return new; end if;
  if new.permisos ? 'usr' then raise exception 'Usuarios y permisos no se otorga de forma temporal'; end if;
  if exists(select 1 from public.perfiles where id = new.usuario and raiz) then raise exception 'No aplica a la cuenta raíz'; end if;
  for m, a in select k, jsonb_array_elements_text(v) from jsonb_each(new.permisos) as e(k, v) loop
    if not public.puede_base(m, a) then raise exception 'No podés otorgar permisos que vos no tenés (% %)', m, a; end if;
  end loop;
  return new;
end $$;
drop trigger if exists tp_guardia on public.permisos_temporales;
create trigger tp_guardia before insert or update on public.permisos_temporales
  for each row execute function public.tp_guardia();

-- ================= Ingreso con nombre de usuario =================
-- Paso 1 del ingreso: dice si el usuario existe, su estado y si todavía debe crear contraseña.
create or replace function public.estado_usuario(u text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('nombre', nombre, 'estado', estado, 'crear', auth_id is null)
                   from public.perfiles where usuario = lower(trim(u))), '{}'::jsonb)
$$;
grant execute on function public.estado_usuario(text) to anon, authenticated;

-- Primer ingreso: vincula la cuenta recién creada con su perfil (solo si está activo y sin vincular).
create or replace function public.vincular_cuenta() returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text; u text; p public.perfiles;
begin
  select email into em from auth.users where id = auth.uid();
  if em is null or em not like '%@usuarios.viyedi.invalid' then raise exception 'Cuenta no válida'; end if;
  u := split_part(em, '@', 1);
  select * into p from public.perfiles where usuario = u for update;
  if p.id is null or p.estado <> 'Activo' then raise exception 'La cuenta no está activa'; end if;
  if p.auth_id is not null and p.auth_id <> auth.uid() then raise exception 'La cuenta ya tiene contraseña'; end if;
  perform set_config('viyedi.vincular', '1', true);
  update public.perfiles set auth_id = auth.uid() where id = p.id;
  perform set_config('viyedi.vincular', '', true);
  return jsonb_build_object('id', p.id);
end $$;
grant execute on function public.vincular_cuenta() to authenticated;

-- Restablecer contraseña (administrador): borra el acceso actual; la persona crea una nueva al ingresar.
create or replace function public.restablecer_clave(pid text) returns void
language plpgsql security definer set search_path = public, auth as $$
declare p public.perfiles;
begin
  select * into p from public.perfiles where id = pid;
  if p.id is null then raise exception 'Usuario no encontrado'; end if;
  if p.raiz and not public.es_raiz() then raise exception 'La cuenta raíz solo la modifica su dueño'; end if;
  if not public.puede_base('usr','editar') then raise exception 'Sin permiso'; end if;
  if p.auth_id is not null then delete from auth.users where id = p.auth_id; end if;
  update public.perfiles set auth_id = null where id = pid;
end $$;
grant execute on function public.restablecer_clave(text) to authenticated;

-- Las cuentas creadas sin perfil activo (por ejemplo, intentos desde afuera) se eliminan solas.
create or replace function public.limpiar_cuentas_sueltas() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users u
  where u.created_at < now() - interval '10 minutes'
    and not exists(select 1 from public.perfiles p where p.auth_id = u.id)
$$;

-- ================= Vencimiento automático en el servidor =================
create or replace function public.vencer_permisos() returns void
language plpgsql security definer set search_path = public as $$
declare t record; ahora text := to_char(now() at time zone 'America/La_Paz', 'YYYY-MM-DD HH24:MI');
begin
  for t in update public.permisos_temporales
           set estado = 'vencida',
               historial = historial || jsonb_build_array(jsonb_build_object('t', ahora, 'by', 'Sistema', 'act', 'Venció'))
           where estado = 'activa' and hasta is not null and hasta <= now()
           returning * loop
    insert into public.notificaciones(id, para, texto, creado)
      values (gen_random_uuid()::text, t.usuario,
              'Terminó tu autorización temporal. Volvés a tus permisos habituales.', ahora);
    insert into public.registros(col, id, data, sucursal)
      values ('aud', gen_random_uuid()::text,
              jsonb_build_object('t', ahora, 'by', 'Sistema', 'act', 'Venció autorización temporal',
                                 'det', (select nombre from public.perfiles where id = t.usuario)), null);
  end loop;
end $$;

select cron.unschedule(jobid) from cron.job where jobname in ('vencer_permisos', 'limpiar_cuentas');
select cron.schedule('vencer_permisos', '* * * * *', 'select public.vencer_permisos()');
select cron.schedule('limpiar_cuentas', '*/15 * * * *', 'select public.limpiar_cuentas_sueltas()');

-- Papelera: lo eliminado se guarda 7 días (data.until en milisegundos) y después se borra solo.
create or replace function public.vaciar_papelera() returns void
language sql security definer set search_path = public as $$
  delete from public.registros where col = 'pap' and coalesce((data->>'until')::bigint, 0) < (extract(epoch from now()) * 1000)::bigint;
$$;
revoke all on function public.vaciar_papelera() from public, anon, authenticated;
select cron.schedule('vaciar_papelera', '17 * * * *', 'select public.vaciar_papelera()');

-- ================= Fotos (Storage privado) =================
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists fotos_ver on storage.objects;
create policy fotos_ver on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (
    (name like 'live/%' and public.puede('live','boleta')) or
    (name like 'pizarra/%' and (public.puede('week','ver') or public.puede('week','modificar')))));
drop policy if exists fotos_subir on storage.objects;
create policy fotos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (
    (name like 'live/%' and (public.puede('live','registrar') or public.puede('live','editar'))) or
    (name like 'pizarra/%' and public.puede('week','modificar'))));
drop policy if exists fotos_cambiar on storage.objects;
create policy fotos_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (
    (name like 'live/%' and (public.puede('live','registrar') or public.puede('live','editar'))) or
    (name like 'pizarra/%' and public.puede('week','modificar'))));
drop policy if exists fotos_borrar on storage.objects;
create policy fotos_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and name like 'pizarra/borrador/%' and public.puede('week','modificar'));

-- ================= Lectura de fotos con IA (gratis, Cloudflare) =================
-- Cada lectura queda anotada; tope diario para no pasar lo gratis (unas 100 fotos/día).
create table if not exists public.ia_lecturas(
  id bigserial primary key,
  usuario text,
  tipo text,
  creada timestamptz not null default now());
alter table public.ia_lecturas enable row level security;  -- sin políticas: solo se usa vía ia_cupo
create or replace function public.ia_cupo(tipo text) returns json
language plpgsql security definer set search_path = public as $$
declare pid text; n int; lim int := 60; hoy date := (now() at time zone 'America/La_Paz')::date;
begin
  select id into pid from public.perfiles where auth_id = auth.uid() and estado = 'Activo';
  if pid is null then raise exception 'Cuenta no activa' using errcode = '42501'; end if;
  if tipo not in ('nota','pizarra','balanza') then raise exception 'Tipo inválido'; end if;
  select count(*) into n from public.ia_lecturas where (creada at time zone 'America/La_Paz')::date = hoy;
  if n >= lim then return json_build_object('ok', false, 'usadas', n, 'limite', lim); end if;
  insert into public.ia_lecturas(usuario, tipo) values (pid, tipo);
  return json_build_object('ok', true, 'usadas', n + 1, 'limite', lim);
end $$;
revoke all on function public.ia_cupo(text) from public, anon;
grant execute on function public.ia_cupo(text) to authenticated;

-- ================= Avisos push de Abastecimiento =================
-- Suscripciones de cada celular, configuración (quién recibe), cola de avisos y registro de envíos (evita repetir).
create extension if not exists pg_net;

create table if not exists public.push_subs(
  endpoint text primary key,
  perfil text not null references public.perfiles(id) on delete cascade,
  p256dh text not null, auth text not null, ua text,
  creado timestamptz not null default now());
alter table public.push_subs enable row level security;
drop policy if exists ps_propias on public.push_subs;
create policy ps_propias on public.push_subs for all to authenticated
  using (perfil = (public.mi_perfil()).id) with check (perfil = (public.mi_perfil()).id);
drop policy if exists ps_admin_ver on public.push_subs;
create policy ps_admin_ver on public.push_subs for select to authenticated using (public.puede_base('usr','editar'));  -- para ver quién activó avisos

-- Una sola fila: {"abs":{"b1":["u3",...]}, "rec":{"on":true,"hora":"11:30","users":[...]}}
create table if not exists public.push_conf(
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now(), por text);
insert into public.push_conf(id, data) values (1, '{"abs":{},"rec":{"on":true,"hora":"11:30","users":[]}}') on conflict (id) do nothing;
alter table public.push_conf enable row level security;
drop policy if exists pc_ver on public.push_conf;
create policy pc_ver on public.push_conf for select to authenticated using ((public.mi_perfil()).id is not null);
drop policy if exists pc_cambiar on public.push_conf;
create policy pc_cambiar on public.push_conf for update to authenticated
  using (public.puede_base('usr','editar')) with check (public.puede_base('usr','editar'));

create table if not exists public.push_cola(
  clave text primary key, tipo text not null, br text, ref text,
  listo_en timestamptz not null, hecho boolean not null default false, tomado timestamptz,
  creado timestamptz not null default now());
alter table public.push_cola add column if not exists perfiles text[];   -- recordatorio manual: destinatarios elegidos
alter table public.push_cola enable row level security;   -- sin políticas: solo el servidor

create table if not exists public.push_envios(
  clave text not null, endpoint text not null, perfil text, estado text,
  enviado timestamptz not null default now(), primary key (clave, endpoint));
alter table public.push_envios enable row level security;
drop policy if exists pe_ver on public.push_envios;
create policy pe_ver on public.push_envios for select to authenticated using (public.puede_base('usr','editar'));

create table if not exists public.push_secreto(id int primary key default 1 check (id = 1), url text, clave text);
alter table public.push_secreto enable row level security;  -- sin políticas: nadie la lee desde la app

-- Pedido de Abastecimiento guardado con productos: se anota el aviso y se manda 2 minutos después del ÚLTIMO cambio
-- (así no avisa mientras lo están escribiendo). Un aviso por pedido: si ya salió, no se repite.
create or replace function public.push_abs_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.col = 'abs' and coalesce(new.data->>'st','') = 'pedido' and jsonb_array_length(coalesce(new.data->'items','[]'::jsonb)) > 0 then
    insert into public.push_cola(clave, tipo, br, ref, listo_en)
    values ('abs:' || new.id, 'abs', new.data->>'br', new.id, now() + interval '2 minutes')
    on conflict (clave) do update set listo_en = now() + interval '2 minutes' where push_cola.hecho = false;
  end if;
  return new;
end $$;
drop trigger if exists push_abs on public.registros;
create trigger push_abs after insert or update on public.registros for each row
  when (new.col = 'abs') execute function public.push_abs_trg();

-- Destinatarios y textos de los avisos listos. Toma los avisos de forma atómica (no los devuelve dos veces).
create or replace function public.push_tomar()
returns table(clave text, titulo text, cuerpo text, url text, perfil text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare c record; conf jsonb; hoy date := (now() at time zone 'America/La_Paz')::date; n int; bn text;
begin
  select data into conf from public.push_conf where id = 1;
  for c in update public.push_cola q set hecho = true, tomado = now()
           where q.hecho = false and q.listo_en <= now() returning q.* loop
    if c.tipo = 'abs' then
      select coalesce(sum(jsonb_array_length(coalesce(r.data->'items','[]'::jsonb))),0) into n from public.registros r
        where r.col = 'abs' and r.data->>'br' = c.br and r.data->>'st' = 'pedido' and r.data->>'date' >= hoy::text;
      select r.data->>'name' into bn from public.registros r where r.col = 'br' and r.id = c.br;
      return query select c.clave, 'VIYEDI Control'::text,
          'Abastecimiento · ' || coalesce(bn,'Sucursal') || ': nuevo pedido registrado. Hay ' || n || (case when n = 1 then ' solicitud pendiente' else ' solicitudes pendientes' end),
          './?ab=' || c.br || '&abd=' || coalesce((select r.data->>'date' from public.registros r where r.col='abs' and r.id=c.ref),'') || '#abastecimiento',
          p.id, s.endpoint, s.p256dh, s.auth
        from public.perfiles p join public.push_subs s on s.perfil = p.id
        where p.estado = 'Activo'
          and coalesce(conf->'abs'->c.br, '[]'::jsonb) ? p.id                                   -- elegido para esa sucursal
          and (p.raiz or p.ambito = '"all"'::jsonb or p.ambito ? c.br)                           -- y con esa sucursal en su cuenta
          and (p.raiz or coalesce(p.permisos->'abs','[]'::jsonb) ?| array['pedir','preparar','catalogo']);  -- y con Abastecimiento
    elsif c.tipo = 'man' then   -- recordatorio manual: solo los elegidos que siguen habilitados para esa sucursal
      select r.data->>'name' into bn from public.registros r where r.col = 'br' and r.id = c.br;
      return query select c.clave, 'VIYEDI Control'::text,
          'Abastecimiento · ' || coalesce(bn,'Sucursal') || ': no te olvidés de anotar los productos que faltan en tu sucursal',
          './?ab=' || c.br || '#abastecimiento', p.id, s.endpoint, s.p256dh, s.auth
        from public.perfiles p join public.push_subs s on s.perfil = p.id
        where p.estado = 'Activo' and p.id = any(coalesce(c.perfiles,'{}'))
          and (p.raiz or p.ambito = '"all"'::jsonb or p.ambito ? c.br)
          and (p.raiz or coalesce(p.permisos->'abs','[]'::jsonb) ?| array['pedir','preparar','catalogo']);
    elsif c.tipo = 'rec' then
      return query select c.clave, 'VIYEDI Control'::text,
          '¿Qué falta en tu sucursal? No te olvidés de anotar los productos que faltan en Abastecimiento'::text, './#abastecimiento'::text,
          p.id, s.endpoint, s.p256dh, s.auth
        from public.perfiles p join public.push_subs s on s.perfil = p.id
        where p.estado = 'Activo' and coalesce(conf->'rec'->'users','[]'::jsonb) ? p.id;
    end if;
  end loop;
end $$;
revoke all on function public.push_tomar() from public, anon, authenticated;

-- Cada minuto: agenda el recordatorio del día (hora de Bolivia, ventana de 10 minutos, una vez por día) y,
-- si hay avisos listos, llama a la función de envío.
create or replace function public.push_tick() returns void
language plpgsql security definer set search_path = public as $$
declare conf jsonb; ahora timestamp := now() at time zone 'America/La_Paz'; h time; s record;
begin
  select data into conf from public.push_conf where id = 1;
  if coalesce((conf->'rec'->>'on')::boolean, false) and coalesce(conf->'rec'->>'hora','') ~ '^\d{1,2}:\d{2}$' then
    h := (conf->'rec'->>'hora')::time;
    if ahora::time >= h and ahora::time < h + interval '10 minutes' then
      insert into public.push_cola(clave, tipo, listo_en) values ('rec:' || ahora::date, 'rec', now()) on conflict (clave) do nothing;
    end if;
  end if;
  if exists(select 1 from public.push_cola where hecho = false and listo_en <= now()) then
    select * into s from public.push_secreto where id = 1;
    if s.url is not null then
      perform net.http_post(url := s.url, headers := jsonb_build_object('x-viyedi', s.clave, 'Content-Type', 'application/json'), body := '{}'::jsonb, timeout_milliseconds := 20000);
    end if;
  end if;
end $$;
revoke all on function public.push_tick() from public, anon, authenticated;

-- «Enviar recordatorio ahora»: solo quien gestiona avisos, para una sucursal de su ámbito. La clave del pedido evita duplicados
-- por doble toque o reintento. No toca el horario ni los destinatarios del recordatorio automático, ni crea pedidos.
create or replace function public.push_manual(br text, perfiles text[], token text) returns json
language plpgsql security definer set search_path = public as $$
declare k text := 'man:' || token; n int; nuevo boolean; s record;
begin
  if not public.puede_base('usr','editar') then raise exception 'Sin permiso para enviar avisos' using errcode = '42501'; end if;
  if not public.suc_ok(br) or not exists(select 1 from public.registros r where r.col = 'br' and r.id = br) then raise exception 'Sucursal fuera de tu ámbito' using errcode = '42501'; end if;
  if token !~ '^[A-Za-z0-9_-]{12,64}$' then raise exception 'Clave inválida'; end if;
  if coalesce(array_length(perfiles,1),0) = 0 then raise exception 'Elegí al menos un destinatario'; end if;
  insert into public.push_cola(clave, tipo, br, perfiles, listo_en) values (k, 'man', br, perfiles, now()) on conflict (clave) do nothing;
  get diagnostics n = row_count; nuevo := n > 0;
  if nuevo then
    select * into s from public.push_secreto where id = 1;
    if s.url is not null then
      perform net.http_post(url := s.url, headers := jsonb_build_object('x-viyedi', s.clave, 'Content-Type', 'application/json'), body := '{}'::jsonb, timeout_milliseconds := 20000);
    end if;
  end if;
  return json_build_object('clave', k, 'nuevo', nuevo);
end $$;
revoke all on function public.push_manual(text, text[], text) from public, anon;
grant execute on function public.push_manual(text, text[], text) to authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'push_tick';
select cron.schedule('push_tick', '* * * * *', 'select public.push_tick()');
