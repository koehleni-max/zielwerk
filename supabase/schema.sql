-- Einmalig im Supabase SQL-Editor ausführen.
-- Eine Zeile pro Nutzer; jeder sieht und ändert ausschließlich seine eigene Zeile (Row Level Security).

create table if not exists public.fitness_plans (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.fitness_plans enable row level security;

create policy "fitness_plans_select_own" on public.fitness_plans
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "fitness_plans_insert_own" on public.fitness_plans
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "fitness_plans_update_own" on public.fitness_plans
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "fitness_plans_delete_own" on public.fitness_plans
  for delete to authenticated using ((select auth.uid()) = user_id);
