-- Seguridad: un usuario puede editar su perfil, pero NO su rol.
-- La política "Users can update their own profile" permitía que cualquier estudiante
-- se pusiera role = 'admin' (is_admin() lee profiles.role).
-- Regla: si la petición viene de un usuario final (JWT con rol 'authenticated' o 'anon')
-- y ese usuario no es administrador, el rol no cambia. El servidor (service_role) y las
-- conexiones directas a la base de datos (sin JWT) sí pueden cambiarlo.
-- Nota: no se usa current_user porque en una función SECURITY DEFINER siempre es el dueño.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') in ('authenticated', 'anon')
     and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

create or replace function public.protect_profile_role_insert()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon')
     and not public.is_admin() then
    new.role := 'student';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role_insert on public.profiles;
create trigger protect_profile_role_insert
  before insert on public.profiles
  for each row execute function public.protect_profile_role_insert();
