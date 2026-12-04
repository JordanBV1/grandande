-- Grandande: progreso sincronizado por usuario.
-- Ejecuta este SQL en Supabase → SQL Editor.
-- La anon key puede ser pública: RLS limita cada fila a su dueño.

create table if not exists public.grandande_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.grandande_progress enable row level security;

drop policy if exists "grandande_progress_select_own" on public.grandande_progress;
drop policy if exists "grandande_progress_insert_own" on public.grandande_progress;
drop policy if exists "grandande_progress_update_own" on public.grandande_progress;
drop policy if exists "grandande_progress_delete_own" on public.grandande_progress;

create policy "grandande_progress_select_own"
  on public.grandande_progress for select
  using (auth.uid() = user_id);

create policy "grandande_progress_insert_own"
  on public.grandande_progress for insert
  with check (auth.uid() = user_id);

create policy "grandande_progress_update_own"
  on public.grandande_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "grandande_progress_delete_own"
  on public.grandande_progress for delete
  using (auth.uid() = user_id);

revoke all on public.grandande_progress from anon;
grant select, insert, update, delete on public.grandande_progress to authenticated;
