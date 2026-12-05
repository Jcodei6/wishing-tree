-- Wishing Tree schema for Neon Postgres
-- Paste this into the Neon SQL Editor and run it once.

create table if not exists public.trees (
  id text primary key,
  slug text unique not null,
  title text not null,
  owner_id text not null,
  owner_name text not null,
  owner_email text,
  reveal_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists trees_owner_idx
  on public.trees (owner_id);

create table if not exists public.ornaments (
  id text primary key,
  tree_id text not null references public.trees (id) on delete cascade,
  sender_name text not null,
  message text not null,
  color text not null,
  created_at timestamptz not null default now()
);

create index if not exists ornaments_tree_idx
  on public.ornaments (tree_id, created_at);

-- Each tree can hold exactly one glowing Christmas light.
create unique index if not exists ornaments_one_light_idx
  on public.ornaments (tree_id)
  where color = 'light';

-- Keep the allowed ornament colours in sync with src/lib/store/types.ts.
alter table public.ornaments
  drop constraint if exists ornaments_color_check;

alter table public.ornaments
  add constraint ornaments_color_check
  check (color in ('red', 'gold', 'white', 'green', 'light'));
