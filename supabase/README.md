# Supabase setup

Shelf uses a single SQL migration to create the table, row-level security policy, and full-text search index that the `SupabaseAdapter` expects.

## Apply the migration

1. Open your Supabase project dashboard.
2. Click **SQL Editor** in the left sidebar.
3. Open [`migrations/0001_init.sql`](./migrations/0001_init.sql).
4. Copy the whole file, paste it into the editor, and click **Run**.

That's it. The migration is idempotent — running it twice is safe.

## What it creates

| Object | Purpose |
|---|---|
| `public.entries` | Table mirroring the local SQLite schema (id, content, created_at, updated_at, source, pinned, rule) |
| RLS policy `shelf_anon_all` | Permissive policy that lets the anon key read/write all rows — appropriate for a single-user personal shelf |
| `entries.fts` | Generated `tsvector` column combining `content` (weight A) + `source` (weight B) |
| `entries_fts_idx` | GIN index on `fts` for fast full-text search |
| `public.search_entries(q, lim)` | `security definer` RPC used by `SupabaseAdapter.search` — uses `websearch_to_tsquery` so quoted phrases and `-exclusions` work |

## Security note

The permissive RLS policy is intentional for the default single-user use case (the anon key lives in your Vercel env vars and Claude.ai connector — no other client should have it). If you ever expose a Shelf instance to multiple users, replace `shelf_anon_all` with auth-aware policies before going live.
