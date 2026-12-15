-- Cuaderno de trabajo y apuntes de cada paso, guardados en la cuenta del estudiante.
-- Una fila por estudiante y paso; cada quien solo ve y escribe lo suyo (los administradores pueden leer).
create table if not exists public.lesson_notebooks (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 1 and 80),
  answers jsonb not null default '{}'::jsonb
    check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_notebooks enable row level security;

create policy notebooks_select on public.lesson_notebooks
  for select to authenticated using (user_id = (select auth.uid()) or is_admin());
create policy notebooks_insert on public.lesson_notebooks
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy notebooks_update on public.lesson_notebooks
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.lesson_notebooks from anon, public;
grant select, insert, update on public.lesson_notebooks to authenticated;

create trigger lesson_notebooks_updated_at before update on public.lesson_notebooks
  for each row execute function public.set_updated_at();
