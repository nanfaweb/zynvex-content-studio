-- Saved drafts. Each row belongs to one user and is invisible to everyone else.
create table if not exists public.generations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 160),
  format        text not null,
  tone          text not null,
  brief         text not null,
  content       text not null check (char_length(content) <= 50000),
  context_file  text,
  created_at    timestamptz not null default now()
);

create index if not exists generations_user_created_idx on public.generations (user_id, created_at desc);

alter table public.generations enable row level security;

create policy "generations: users read own"
  on public.generations for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "generations: users insert own"
  on public.generations for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "generations: users update own"
  on public.generations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "generations: users delete own"
  on public.generations for delete to authenticated
  using ((select auth.uid()) = user_id);
