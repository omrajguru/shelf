-- Shelf · Supabase init migration
-- ------------------------------------------------------------------
-- Paste this whole file into the Supabase SQL editor and run it once.
-- It is idempotent — re-running is safe.
--
-- What this does:
--   1. Creates the `entries` table that mirrors the local SQLite schema.
--   2. Enables row-level security with a permissive policy intended for
--      personal single-user use via the anon key.
--   3. Adds a generated `fts` tsvector column for full-text search.
--   4. Creates the `search_entries(q, lim)` RPC used by SupabaseAdapter.
-- ------------------------------------------------------------------

-- 1. Table ----------------------------------------------------------
create table if not exists public.entries (
  id          text        primary key,
  content     text        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  source      text,
  pinned      boolean     not null default false,
  rule        boolean     not null default false
);

create index if not exists entries_created_at_idx on public.entries (created_at desc);
create index if not exists entries_pinned_idx     on public.entries (pinned);
create index if not exists entries_rule_idx       on public.entries (rule);

-- 2. Row-Level Security --------------------------------------------
-- WARNING: this policy lets the anon key read and write every row.
-- This is the right default for a personal, single-user shelf where
-- the only client is your own browser / MCP server. If you intend to
-- host a multi-user instance, replace this with auth-aware policies
-- before going live.
alter table public.entries enable row level security;

drop policy if exists "shelf_anon_all" on public.entries;
create policy "shelf_anon_all"
  on public.entries
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- 3. Full-text search ----------------------------------------------
alter table public.entries
  add column if not exists fts tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(content, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(source,  '')), 'B')
  ) stored;

create index if not exists entries_fts_idx
  on public.entries using gin (fts);

-- 4. search_entries RPC --------------------------------------------
-- security definer + explicit search_path = public prevents
-- search_path injection (per Supabase security advisory).
create or replace function public.search_entries(q text, lim int default 10)
returns setof public.entries
language sql
stable
security definer
set search_path = public
as $$
  select *
  from public.entries
  where fts @@ websearch_to_tsquery('english', q)
  order by ts_rank(fts, websearch_to_tsquery('english', q)) desc,
           created_at desc
  limit lim;
$$;

grant execute on function public.search_entries(text, int)
  to anon, authenticated;
