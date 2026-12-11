-- Persistencia del estado de la plataforma (cursos, módulos, lecciones, materiales y preguntas).
-- Antes vivía en /tmp del servidor y se perdía cada vez que Vercel reiniciaba una instancia.
-- Solo el servidor lo lee y escribe, con la service role key (RLS activo y sin políticas públicas).
create table if not exists public.platform_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.platform_state enable row level security;

comment on table public.platform_state is
  'Estado de la plataforma. Lo escribe /api/platform-state con la service role key.';
