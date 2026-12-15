-- Los administradores pueden ver y borrar archivos del curso (necesario para reemplazar materiales).
-- Los estudiantes siguen sin acceso directo: sus enlaces los firma el servidor.
create policy materials_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'course-materials' and is_admin());
create policy materials_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'course-materials' and is_admin());
