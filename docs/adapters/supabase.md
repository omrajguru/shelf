# Supabase adapter

The Supabase adapter backs Shelf with a hosted Postgres database. It is what you want if you're deploying Shelf to a serverless platform like Vercel, since the default `node:sqlite` adapter needs a writable local filesystem.

## What you'll need

- A Supabase project (free tier is fine for personal use). Sign up at [supabase.com](https://supabase.com).
- About 5 minutes.

## Step 1 — Apply the SQL migration

1. Open your Supabase project dashboard.
2. Click **SQL Editor** in the left sidebar → **New query**.
3. Open [`supabase/migrations/0001_init.sql`](../../supabase/migrations/0001_init.sql) in this repo, copy the entire contents.
4. Paste into the SQL editor and click **Run**.

You should see "Success. No rows returned." That means the `entries` table, RLS policy, FTS column, GIN index, and `search_entries` RPC are all in place.

## Step 2 — Grab your credentials

In the Supabase dashboard:

1. Click **Settings** (gear icon, bottom-left) → **API**.
2. Copy the **Project URL** — this is your `SUPABASE_URL`.
3. Copy the **anon / public** key (NOT the service role key) — this is your `SUPABASE_ANON_KEY`.

> **Never put the `service_role` key into Shelf.** The anon key is the right one. The service role key bypasses RLS and would expose you to abuse if it ever leaked.

## Step 3 — Tell Shelf to use Supabase

In your `.env.local` (for local dev) or in your Vercel project's environment variables (for production):

```env
SHELF_STORAGE_ADAPTER=supabase
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

Restart your dev server (or redeploy on Vercel) and Shelf will route every read and write through the SupabaseAdapter.

## Verify

Once it's running, visit `/api/health`. You should see:

```json
{ "adapter": "supabase", "ok": true, "name": "supabase", "detail": "0 entries" }
```

If `ok` is `false`, the `detail` field tells you what went wrong (most commonly a missing env var, a wrong project URL, or the migration not being applied yet).

## Searching

`SupabaseAdapter.search` calls the `search_entries` RPC, which uses Postgres `websearch_to_tsquery` — meaning your AI client can pass quoted phrases (`"error handling"`) and excluded terms (`-deprecated`) and the search will respect them. If the RPC is missing or fails, the adapter automatically falls back to a case-insensitive `ILIKE` on `content` + `source` so search still works during setup.

## Resetting the database

Need to wipe everything and start fresh? In the SQL editor:

```sql
truncate public.entries;
```

The schema stays in place. Only the rows are removed.
