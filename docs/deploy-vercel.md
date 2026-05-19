# Deploy Shelf on Vercel

This guide gets a public Shelf instance live on Vercel, backed by Supabase, in under 10 minutes. No terminal commands required.

You'll end up with:

- A web URL like `https://shelf-yourname.vercel.app` where you can dump entries from any device.
- A remote MCP endpoint at `https://shelf-yourname.vercel.app/api/mcp` you can plug into Claude.ai's Custom Connectors.

## Before you start

You need:

1. A [GitHub](https://github.com) account.
2. A [Supabase](https://supabase.com) account.
3. A [Vercel](https://vercel.com) account (you can sign in with GitHub).

## Step 1 — Fork this repo

On GitHub, click the **Fork** button at the top of [this repository](https://github.com/omrajguru/shelf). Use the default settings.

You now have your own copy at `https://github.com/<your-username>/shelf`.

## Step 2 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Give it a name (e.g. "shelf"), pick a strong database password, choose a region close to you.
3. Wait ~30 seconds for the project to spin up.
4. Apply the SQL migration — follow [`docs/adapters/supabase.md`](./adapters/supabase.md) Step 1.
5. Copy your **Project URL** and **anon key** — you'll need them in step 4.

## Step 3 — Import your fork into Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. **Import Git Repository** → pick your `shelf` fork.
3. Leave the framework preset on **Next.js** (Vercel auto-detects).
4. Don't deploy yet — first set the environment variables in the next step.

## Step 4 — Set environment variables

In the Vercel import screen, expand **Environment Variables** and add:

| Name | Value |
|---|---|
| `SHELF_STORAGE_ADAPTER` | `supabase` |
| `SUPABASE_URL` | the Project URL from Supabase (e.g. `https://abcd1234.supabase.co`) |
| `SUPABASE_ANON_KEY` | the anon / public key from Supabase |

Now click **Deploy**. First build takes 1–2 minutes.

## Step 5 — Visit your shelf

When the deploy finishes, Vercel gives you a URL like `https://shelf-yourname.vercel.app`. Open it in your browser. You'll see your empty shelf. Dump your first entry to verify the Supabase round-trip works.

Visit `https://shelf-yourname.vercel.app/api/health` — you should see `{"adapter":"supabase","ok":true,...}`.

## Step 6 — Connect Claude.ai

Your remote MCP endpoint is at `https://shelf-yourname.vercel.app/api/mcp`. Plug that into Claude.ai — follow [`docs/connect-claude.md`](./connect-claude.md).

## Updating later

Pushes to the `main` branch of your fork auto-deploy. No CLI, no extra config — just commit and push from GitHub's web editor or any client.

## Troubleshooting

- **`adapter: "supabase"` but `ok: false`** → the migration wasn't applied or the env vars are wrong. Open `/api/health` and read the `detail` field.
- **`/api/mcp` returns 500** → check Vercel's function logs for the request. Usually a Supabase env-var typo.
- **Claude.ai connector says "tool error"** → visit `/api/mcp` in your browser. If you see the JSON tool list, the endpoint is fine — the issue is in your connector config.
- **Want to use the service role key?** Don't. Use the anon key. The service role bypasses row-level security.
