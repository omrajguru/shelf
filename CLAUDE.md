# CLAUDE.md

## Project Overview

Shelf is an open-source second brain. You dump raw thoughts, essays, notes, or anything in text form. When you are working on something or need an answer, AI pulls the most relevant knowledge from your shelf and responds grounded in your own thinking. No LLM runs on ingest. Storage is pluggable so anyone can self-host.

## Links

- Repo: https://github.com/omrajguru/shelf
- Project page: https://projects.omrajguru.com/shelf
- Dev notes: https://omrajguru.com/devnotes/shelf

## Tech Stack

- Core: TypeScript, Next.js 14 (App Router), TailwindCSS
- Storage: Adapter pattern (LocalAdapter default, SupabaseAdapter, AWSAdapter)
- Search: Full-text search via each adapter's native capability
- AI: Claude API (Anthropic SDK) at query time only, never on ingest
- State: Zustand

## Storage Adapter Pattern

All storage is abstracted behind a single interface. This is what makes Shelf open-source safe and cloud-agnostic.

```ts
interface StorageAdapter {
  save(entry: RawEntry): Promise<Entry>
  search(query: string): Promise<Entry[]>
  list(limit?: number): Promise<Entry[]>
  delete(id: string): Promise<void>
}
```

Adapters live in `src/adapters/`:
- `local.ts` - Default. SQLite via better-sqlite3. Zero config, works out of the box.
- `supabase.ts` - Supabase adapter using Postgres full-text search.
- `aws.ts` - AWS adapter using DynamoDB + OpenSearch.

The active adapter is set via `SHELF_STORAGE_ADAPTER` env var (`local` | `supabase` | `aws`). Default is `local`.

## Environment Variables

```env
# Required
ANTHROPIC_API_KEY=

# Storage adapter selection (default: local)
SHELF_STORAGE_ADAPTER=local

# Supabase (only if using supabase adapter)
SUPABASE_URL=
SUPABASE_ANON_KEY=

# AWS (only if using aws adapter)
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DYNAMODB_TABLE=
AWS_OPENSEARCH_ENDPOINT=
```

All adapter-specific vars are ignored unless that adapter is active. Safe to open-source as long as `.env.local` is in `.gitignore`.

## Data Model

A single `Entry` type across all adapters:

```ts
type Entry = {
  id: string
  content: string       // raw text, stored as-is
  created_at: string    // ISO timestamp
  source?: string       // optional label (e.g. "voice note", "essay", "tweet draft")
  pinned?: boolean      // always included in AI context if true
  rule?: boolean        // injected into every AI query if true
}
```

No categories. No folders. No tags required. The AI handles retrieval.

## App Structure

```
src/
  app/
    page.tsx              # Home: dump + ask in one view
    api/
      entries/route.ts    # POST save, GET list
      ask/route.ts        # POST query: search + Claude call
  adapters/
    index.ts              # Adapter factory
    local.ts
    supabase.ts
    aws.ts
  components/
    DumpBox.tsx           # Raw text input
    AskBox.tsx            # Query input
    EntryList.tsx         # Browsable list of entries
    Answer.tsx            # AI response with source citations
  lib/
    claude.ts             # Anthropic SDK wrapper
    search.ts             # Calls active adapter search
  store/
    shelf.ts              # Zustand store
```

## AI Query Flow

1. User submits a question via `AskBox`
2. `POST /api/ask` runs
3. Active adapter's `search()` returns top relevant entries
4. All `rule: true` and `pinned: true` entries are appended to context regardless
5. Claude receives: system prompt + rules + pinned + search results + user question
6. Response streams back with citations pointing to entry IDs

Claude is only called in `src/lib/claude.ts`. Keep all Anthropic SDK usage contained there.

## Build and Development Commands

- Install: `npm install`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Init local DB (SQLite): `npm run db:init`
- Run tests: `npm test`
- Run specific test: `npx jest path/to/file.test.ts`

## Code Style and Constraints

- Indentation: 2 spaces always
- Components: functional, arrow functions only
- Imports: absolute paths with `@/` prefix
- Error handling: never empty catch blocks, always log via `console.error()` or a `logger` util
- Server components by default, client components only when needed, marked with `"use client"`
- API routes return typed responses, never raw `any`
- Run a local test sweep before confirming any code change is done

## Design

Before writing any UI code, install and read the design skill:

```bash
npx skills add omrajguru05/om-design-skill
```

Follow whatever that skill instructs for all component design, spacing, typography, and visual decisions. Do not make design decisions without it.

## Open Source Guidelines

- `.env.local` is in `.gitignore`, never committed
- No API keys, secrets, or personal data in source
- Adapter credentials are always runtime env vars, never hardcoded
- The `local` adapter requires zero external accounts, intentionally
- Contributing guide lives in `CONTRIBUTING.md`
- All adapters must implement the full `StorageAdapter` interface to be merged

## What Shelf Is Not

- It is not a note-taking app with folders and tags
- It is not a RAG pipeline with embeddings (full-text search only for MVP)
- It does not process or summarize on ingest
- It does not require cloud accounts to run
