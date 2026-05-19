# Contributing to Shelf

Thanks for thinking about contributing. Shelf is small on purpose — every line of it is meant to be readable in a single sitting. Contributions that keep it that way are welcome.

The big-picture philosophy lives on the [project page](https://projects.omrajguru.com/shelf) and the [dev notes](https://omrajguru.com/devnotes/shelf). Read those first if you want to understand *why* Shelf is shaped the way it is.

---

## Ways to contribute

| Kind of change | What to read first |
|---|---|
| **Bug fix** | Open an issue first if it's non-trivial. Otherwise a PR with a clear before/after is fine. |
| **New storage adapter** | The [`StorageAdapter` interface](./src/adapters/types.ts) and existing implementations (`local.ts`, `supabase.ts`). See [Adding an adapter](#adding-a-storage-adapter) below. |
| **New MCP tool** | [`src/mcp/build-server.ts`](./src/mcp/build-server.ts) and the existing tool files in [`src/mcp/tools/`](./src/mcp/tools). Tools must be useful to *any* MCP client, not just one model. |
| **UI / design** | The visual language is documented inline in the components. Stick to monochrome + emerald accent, glassmorphic surfaces, spring physics. |
| **Docs** | The `docs/` folder + `README.md`. Aim for short, copy-pasteable steps. |

If you're unsure whether a change is wanted, open an issue first and ask. I'd rather chat for ten minutes than have you build something I'll struggle to merge.

---

## Local dev setup

```bash
git clone https://github.com/<your-fork>/shelf
cd shelf
npm install
cp .env.example .env.local       # no API keys needed
npm run db:init                  # creates local SQLite at ./shelf.db
npm run dev                      # web app at http://localhost:3000
npm run mcp                      # in a second terminal — MCP server over stdio
```

Requires **Node 22.5+** (Shelf uses the built-in `node:sqlite`).

Before opening a PR, run:

```bash
npx tsc --noEmit                 # type check
npm run lint                     # eslint
npm run build                    # production build
```

All three should be clean.

---

## Adding a storage adapter

This is the most well-scoped contribution. Every adapter implements [`StorageAdapter`](./src/adapters/types.ts) — eight methods plus a `health()` probe. No adapter-specific code should leak into the app layer or the MCP tools.

1. Create `src/adapters/<your-adapter>.ts` exporting a class that implements `StorageAdapter`.
2. Register it in [`src/adapters/index.ts`](./src/adapters/index.ts) so `SHELF_STORAGE_ADAPTER=<name>` selects it.
3. Add a short setup guide under `docs/adapters/<your-adapter>.md` covering env vars, schema migrations, and a "verify" step.
4. Add the env vars to [`.env.example`](./.env.example) (placeholders only — never real values).
5. If you require a schema migration, ship it under `<your-adapter>/migrations/` (see `supabase/migrations/0001_init.sql` for the shape).

The two reference implementations are:

- [`src/adapters/local.ts`](./src/adapters/local.ts) — Node's built-in `node:sqlite`, FTS5.
- [`src/adapters/supabase.ts`](./src/adapters/supabase.ts) — `@supabase/supabase-js` + Postgres `tsvector`/`websearch_to_tsquery`.

Your adapter's `search` should respect the limit, return entries ordered by relevance (or recency if the backend can't rank), and degrade gracefully if a full-text index isn't set up yet.

---

## Code style

- **Indentation:** 2 spaces.
- **Components:** functional, arrow-function only.
- **Imports:** absolute paths with the `@/` prefix.
- **Error handling:** never an empty catch. Always log via `console.error("[area] message:", err)`.
- **Server components by default.** Add `"use client"` only when needed.
- **API routes return typed responses.** Never `any`.
- **MCP tools format their responses as plain text** (`content: [{ type: "text", text: ... }]`) so any model can read them.

---

## Open-source guardrails

These are non-negotiable:

- No API keys, secrets, or personal data in source. Ever.
- `.env.local` stays in `.gitignore`. Never commit it, never include real values in `.env.example`.
- The `local` adapter must keep working with zero external accounts.
- All adapters must fully implement the `StorageAdapter` interface — partial stubs are OK in early draft PRs but not at merge time.
- No telemetry, no analytics, no phoning home. Don't add tracking, even "anonymous usage counts."

---

## Pull request flow

1. Fork the repo.
2. Branch off `main` with a descriptive name: `feat/`, `fix/`, `docs/`, or `chore/`.
3. Commit message style matches existing history — short imperative title, paragraphs for the body explaining *what* and *why*.
4. Push to your fork and open a PR against `omrajguru/shelf:main`.
5. In the PR description, cover: what changed, why, anything a reviewer should check manually.
6. Be patient — this is a personal project and reviews may not be instant.

---

## A note on AI-generated contributions

PRs that look entirely auto-generated and untested will be closed. Use AI freely as a tool, but read your own diff, run the build, and own what you submit.
