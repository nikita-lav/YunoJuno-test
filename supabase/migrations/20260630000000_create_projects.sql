-- Projects table: one row per project, owned by a user.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Speeds up the dashboard's "my projects, newest first" query.
create index if not exists projects_user_id_created_at_idx
  on public.projects (user_id, created_at desc);

alter table public.projects enable row level security;

-- Needed alongside RLS: the grant lets the role touch the table at all,
-- the policy below decides which rows it can see.
grant select on public.projects to authenticated;

-- Each user can read only their own rows.
create policy "Users can read their own projects"
  on public.projects
  for select
  to authenticated
  using (auth.uid() = user_id);
