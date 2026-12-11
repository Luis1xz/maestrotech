-- Seguridad: un usuario puede editar su perfil, pero NO su rol.
-- Antes, la política "Users can update their own profile" permitía que cualquier estudiante
-- se pusiera role = 'admin' y obtuviera permisos de superusuario (is_admin() lee profiles.role).
-- Solo un administrador o el servidor (service role) cambian roles; los perfiles nuevos nacen como estudiante.

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.role is distinct from old.role then
    if coalesce(auth.role(), '') <> 'service_role'
       and current_user not in ('postgres', 'service_role', 'supabase_admin')
       and not public.is_admin() then
      new.role := old.role;
    end if;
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
  if coalesce(auth.role(), '') <> 'service_role'
     and current_user not in ('postgres', 'service_role', 'supabase_admin')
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
