# CLAUDE.md

## Project Overview

Shelf is an open-source web app and personal knowledge layer. You dump raw text (thoughts, essays, notes, anything) into it. When you need answers, an AI client like Claude.ai connects to Shelf via MCP, searches your entries, and responds grounded in your own knowledge. Shelf itself has zero LLM calls. It is purely storage, search, and an MCP server.

## Links

- Repo: https://github.com/omrajguru/shelf
- Project page: https://projects.omrajguru.com/shelf
- Dev notes: https://omrajguru.com/devnotes/shelf

## Tech Stack

- Core: TypeScript, Next.js 14 (App Router), TailwindCSS
- Storage: Adapter pattern (LocalAdapter default, SupabaseAdapter, AWSAdapter)
- Search: Full-text search via each adapter's native capability
- MCP: Model Context Protocol server, exposes Shelf as a knowledge tool to AI clients
- State: Zustand

## What Shelf Does and Does Not Do

Shelf does:
- Store raw text entries as-is, no processing on ingest
- Search entries via full-text search
- Expose entries to AI clients (Claude.ai, etc.) via MCP
- Run a clean web UI for dumping and browsing

Shelf does not:
- Call any LLM or AI API internally
- Require an API key of any kind to run
- Process, summarize, or tag anything on ingest

## Storage Adapter Pattern

All storage is abstracted behind a single interface. Adapters live in `src/adapters/`:

```ts
interface StorageAdapter {
  save(entry: RawEntry): Promise<Entry>
  search(query: string, limit?: number): Promise<Entry[]>
  list(limit?: number, offset?: number): Promise<Entry[]>
  get(id: string): Promise<Entry | null>
  update(id: string, patch: Partial<Entry>): Promise<Entry>
  delete(id: string): Promise<void>
  getRules(): Promise<Entry[]>
  getPinned(): Promise<Entry[]>
}
```

Adapters:
- `local.ts` - Default. SQLite via better-sqlite3. Zero config, zero accounts.
- `supabase.ts` - Supabase adapter using Postgres full-text search.
- `aws.ts` - AWS adapter using DynamoDB + OpenSearch.

Active adapter set via `SHELF_STORAGE_ADAPTER` env var (`local` | `supabase` | `aws`). Default is `local`.

## MCP Server

The MCP server is core to Shelf. It is what allows AI clients to pull from your shelf.

Tools exposed:
- `shelf_search(query: string, limit?: number)` - full-text search across entries
- `shelf_dump(content: string, source?: string)` - save a new entry
- `shelf_rules()` - returns all entries marked as rules
- `shelf_pinned()` - returns all entries marked as pinned

Run alongside the web app: `npm run mcp`

Users connect their AI client (e.g. Claude.ai) to the MCP server. From that point, the AI can search and retrieve from their shelf naturally during any conversation.

## App Structure

```
src/
  app/
    page.tsx                  # Home: dump box + entry list
    api/
      entries/route.ts        # POST save, GET list, PATCH update, DELETE
      search/route.ts         # GET search (used by MCP and web UI)
      health/route.ts         # Adapter health check
  adapters/
    index.ts                  # Adapter factory based on env var
    local.ts
    supabase.ts
    aws.ts
  components/
    DumpBox.tsx               # Raw text input
    EntryList.tsx             # Browsable, searchable list
    EntryDetail.tsx           # Full entry view, pin/rule toggles
  mcp/
    server.ts                 # MCP server entry point
    tools/
      search.ts
      dump.ts
      rules.ts
      pinned.ts
  store/
    shelf.ts                  # Zustand store
```

## Data Model

```ts
type Entry = {
  id: string          // uuid
  content: string     // raw text, stored as-is, never processed
  created_at: string  // ISO 8601
  updated_at: string  // ISO 8601
  source?: string     // optional user label
  pinned: boolean     // always surfaced to AI via shelf_pinned()
  rule: boolean       // always surfaced to AI via shelf_rules()
}

type RawEntry = Omit<Entry, 'id' | 'created_at' | 'updated_at'>
```

## Environment Variables

```env
# Storage adapter selection (default: local)
SHELF_STORAGE_ADAPTER=local

# Local adapter (optional path override)
SHELF_LOCAL_DB_PATH=./shelf.db

# Supabase adapter (only if SHELF_STORAGE_ADAPTER=supabase)
SUPABASE_URL=
SUPABASE_ANON_KEY=

# AWS adapter (only if SHELF_STORAGE_ADAPTER=aws)
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DYNAMODB_TABLE=shelf-entries
AWS_OPENSEARCH_ENDPOINT=
```

No API keys required to run Shelf with the local adapter.

## Build and Development Commands

- Install: `npm install`
- Dev server: `npm run dev`
- MCP server: `npm run mcp`
- Init local DB: `npm run db:init`
- Production build: `npm run build`
- Run tests: `npm test`
- Run specific test: `npx jest path/to/file.test.ts`
- Run a local test sweep before confirming any change is done

## Code Style and Constraints

- Indentation: 2 spaces always
- Components: functional, arrow functions only
- Imports: absolute paths with `@/` prefix
- Error handling: never empty catch blocks, always log via `console.error()`
- Server components by default, `"use client"` only when needed
- API routes return typed responses, never `any`

## Design

Before writing any UI code, install and read the design skill:

```bash
npx skills add omrajguru05/om-design-skill
```

Follow that skill for all component design, spacing, typography, and visual decisions. Make zero design decisions without it.

## Open Source Guidelines

- No API keys or secrets in source
- `.env.local` in `.gitignore`, never committed
- `local` adapter requires zero external accounts by design
- All adapters must fully implement `StorageAdapter` interface to be merged
- Contributing guide in `CONTRIBUTING.md`