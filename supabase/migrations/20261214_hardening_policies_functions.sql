-- Aplicada el 14 de diciembre de 2026 en Supabase (hardening_policies_functions).
-- 1) Elimina reglas RLS duplicadas; 2) auth.uid() evaluado una vez por consulta;
-- 3) funciones de borrado sin acceso anónimo y funciones de disparador sin EXECUTE público;
-- 4) Storage: course-materials ya no se firma desde el navegador (solo el servidor, que verifica la matrícula).
drop policy if exists "Admins can manage certificates" on public.certificates;
drop policy if exists "Users can view their certificates" on public.certificates;
drop policy if exists "Admins can delete courses" on public.courses;
drop policy if exists "Admins can insert courses" on public.courses;
drop policy if exists "Anyone can view published courses" on public.courses;
drop policy if exists "Admins can update courses" on public.courses;
drop policy if exists "Admins can delete enrollments" on public.enrollments;
drop policy if exists "Admins can create enrollments" on public.enrollments;
drop policy if exists "Users can view their enrollments" on public.enrollments;
drop policy if exists "Admins can update enrollments" on public.enrollments;
drop policy if exists "Users can delete their own progress" on public.lesson_progress;
drop policy if exists "Users can create their own progress" on public.lesson_progress;
drop policy if exists "Users can view their own progress" on public.lesson_progress;
drop policy if exists "Users can update their own progress" on public.lesson_progress;
drop policy if exists "Admins can delete lessons" on public.lessons;
drop policy if exists "Admins can insert lessons" on public.lessons;
drop policy if exists "Users can view accessible lessons" on public.lessons;
drop policy if exists "Admins can update lessons" on public.lessons;
drop policy if exists "Admins can delete materials" on public.materials;
drop policy if exists "Admins can insert materials" on public.materials;
drop policy if exists "Users can view accessible materials" on public.materials;
drop policy if exists "Admins can update materials" on public.materials;
drop policy if exists "Admins can delete modules" on public.modules;
drop policy if exists "Admins can insert modules" on public.modules;
drop policy if exists "Users can view modules" on public.modules;
drop policy if exists "Admins can update modules" on public.modules;
drop policy if exists "Admins can manage payments" on public.payments;
drop policy if exists "Users can view their payments" on public.payments;
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

alter policy certificates_select on public.certificates using ((user_id = (select auth.uid())) or is_admin());
alter policy enrollments_select on public.enrollments using ((user_id = (select auth.uid())) or is_admin());
alter policy progress_delete on public.lesson_progress using (user_id = (select auth.uid()));
alter policy progress_insert on public.lesson_progress with check (user_id = (select auth.uid()));
alter policy progress_select on public.lesson_progress using ((user_id = (select auth.uid())) or is_admin());
alter policy progress_update on public.lesson_progress using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter policy payments_select on public.payments using ((user_id = (select auth.uid())) or is_admin());
alter policy profiles_select on public.profiles using ((id = (select auth.uid())) or is_admin());
alter policy profiles_update on public.profiles using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke execute on function public.cleanup_orphaned_auth_users() from anon, public;
revoke execute on function public.delete_user_by_admin(uuid) from anon, public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.protect_profile_role() from anon, authenticated, public;
revoke execute on function public.protect_profile_role_insert() from anon, authenticated, public;
alter function public.handle_updated_at() set search_path = public;
alter function public.set_updated_at() set search_path = public;

drop policy if exists materials_authenticated_read on storage.objects;
