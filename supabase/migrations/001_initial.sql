-- ============================================================
-- Stash — Initial Schema
-- Run this in the Supabase SQL Editor (one shot, idempotent).
-- Enable Google OAuth in: Auth > Providers > Google
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- STASHES
-- ============================================================
create table if not exists public.stashes (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  name          text not null,
  description   text,
  color         text not null default 'blue',
  icon          text not null default '📁',
  is_archived   boolean not null default false,
  last_opened_at timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.stashes enable row level security;

drop policy if exists "stashes_all" on public.stashes;
create policy "stashes_all" on public.stashes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists stashes_user_id_idx on public.stashes(user_id);

-- ============================================================
-- TABS
-- ============================================================
create table if not exists public.tabs (
  id          uuid primary key default uuid_generate_v4(),
  stash_id    uuid references public.stashes(id) on delete cascade not null,
  user_id     uuid references auth.users(id) on delete cascade not null,
  url         text not null,
  title       text not null,
  favicon     text,
  is_golden   boolean not null default false,
  added_at    timestamptz not null default now(),
  added_from  text not null default 'manual'
                check (added_from in ('extension', 'manual', 'import'))
);

alter table public.tabs enable row level security;

drop policy if exists "tabs_all" on public.tabs;
create policy "tabs_all" on public.tabs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists tabs_stash_id_idx on public.tabs(stash_id);

-- ============================================================
-- TODOS
-- ============================================================
create table if not exists public.todos (
  id          uuid primary key default uuid_generate_v4(),
  stash_id    uuid references public.stashes(id) on delete cascade not null,
  user_id     uuid references auth.users(id) on delete cascade not null,
  text        text not null,
  is_done     boolean not null default false,
  "order"     integer not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.todos enable row level security;

drop policy if exists "todos_all" on public.todos;
create policy "todos_all" on public.todos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists todos_stash_id_idx on public.todos(stash_id);

-- ============================================================
-- SCRATCHPADS (one per stash)
-- ============================================================
create table if not exists public.scratchpads (
  id          uuid primary key default uuid_generate_v4(),
  stash_id    uuid references public.stashes(id) on delete cascade not null unique,
  user_id     uuid references auth.users(id) on delete cascade not null,
  content     text not null default '',
  updated_at  timestamptz not null default now()
);

alter table public.scratchpads enable row level security;

drop policy if exists "scratchpads_all" on public.scratchpads;
create policy "scratchpads_all" on public.scratchpads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- MUSIC (one per stash)
-- ============================================================
create table if not exists public.music (
  id        uuid primary key default uuid_generate_v4(),
  stash_id  uuid references public.stashes(id) on delete cascade not null unique,
  user_id   uuid references auth.users(id) on delete cascade not null,
  type      text not null check (type in ('youtube', 'spotify')),
  url       text not null,
  label     text
);

alter table public.music enable row level security;

drop policy if exists "music_all" on public.music;
create policy "music_all" on public.music
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- PEOPLE
-- ============================================================
create table if not exists public.people (
  id               uuid primary key default uuid_generate_v4(),
  stash_id         uuid references public.stashes(id) on delete cascade not null,
  user_id          uuid references auth.users(id) on delete cascade not null,
  name             text not null,
  role             text,
  email            text,
  avatar_initials  text not null,
  avatar_color     text not null default 'blue'
);

alter table public.people enable row level security;

drop policy if exists "people_all" on public.people;
create policy "people_all" on public.people
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists people_stash_id_idx on public.people(stash_id);

-- ============================================================
-- TIME ENTRIES
-- ============================================================
create table if not exists public.time_entries (
  id               uuid primary key default uuid_generate_v4(),
  stash_id         uuid references public.stashes(id) on delete cascade not null,
  user_id          uuid references auth.users(id) on delete cascade not null,
  started_at       timestamptz not null,
  ended_at         timestamptz,
  duration_seconds integer
);

alter table public.time_entries enable row level security;

drop policy if exists "time_entries_all" on public.time_entries;
create policy "time_entries_all" on public.time_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists time_entries_stash_id_idx on public.time_entries(stash_id);

-- ============================================================
-- SHARED STASHES
-- ============================================================
create table if not exists public.shared_stashes (
  id          uuid primary key default uuid_generate_v4(),
  stash_id    uuid references public.stashes(id) on delete cascade not null,
  created_by  uuid references auth.users(id) on delete cascade not null,
  token       text not null unique,
  type        text not null check (type in ('snapshot', 'live')),
  permission  text not null check (permission in ('view', 'copy', 'edit')),
  password    text,
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);

alter table public.shared_stashes enable row level security;

drop policy if exists "shared_stashes_owner" on public.shared_stashes;
create policy "shared_stashes_owner" on public.shared_stashes
  for all using (auth.uid() = created_by) with check (auth.uid() = created_by);

-- Public read by token (no auth needed — for the /shared/:token page)
drop policy if exists "shared_stashes_public_read" on public.shared_stashes;
create policy "shared_stashes_public_read" on public.shared_stashes
  for select using (true);

-- ============================================================
-- DASHBOARD LAYOUTS
-- ============================================================
create table if not exists public.dashboard_layouts (
  id        uuid primary key default uuid_generate_v4(),
  stash_id  uuid references public.stashes(id) on delete cascade not null,
  user_id   uuid references auth.users(id) on delete cascade not null,
  layout    jsonb not null default '{}',
  unique (stash_id, user_id)
);

alter table public.dashboard_layouts enable row level security;

drop policy if exists "dashboard_layouts_all" on public.dashboard_layouts;
create policy "dashboard_layouts_all" on public.dashboard_layouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- TRIGGERS: updated_at
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists stashes_updated_at on public.stashes;
create trigger stashes_updated_at
  before update on public.stashes
  for each row execute function public.set_updated_at();

drop trigger if exists scratchpads_updated_at on public.scratchpads;
create trigger scratchpads_updated_at
  before update on public.scratchpads
  for each row execute function public.set_updated_at();
