# Product Requirements Document: Shelf

**Version:** 1.0  
**Author:** Om Rajguru  
**Project Page:** https://projects.omrajguru.com/shelf  
**Repo:** https://github.com/omrajguru/shelf  
**Dev Notes:** https://omrajguru.com/devnotes/shelf  
**Status:** Pre-build

---

## 1. Problem Statement

Most people accumulate knowledge in scattered places: browser tabs, notes apps, voice memos, bookmarks, half-finished essays, raw ideas typed at 2am. When they actually need that knowledge while working on a project, writing something, or making a decision, they either forget it exists or spend time hunting for it.

Existing tools try to solve this with structure: folders, tags, categories, templates. That structure becomes the problem. The friction of organizing stops people from capturing at all.

The other common solution is AI-assisted search (RAG, NotebookLM, ChatGPT file uploads). These treat every query as a fresh retrieval problem with no accumulation. Ask a question that requires connecting five things you wrote over six months and the system re-discovers all of it from scratch every time.

Shelf is built on a different assumption: the best knowledge base is one you dump into without thinking and pull from without searching.

---

## 2. Vision

Shelf is your second brain as a shelf, not a filing cabinet.

You put things on it raw. A thought, an essay, a snippet, a voice-to-text ramble, a pasted article, a decision you made and why. No organizing required. When you need something, your AI client (Claude.ai or any MCP-compatible tool) connects to Shelf, searches your entries, and answers you grounded in your own thinking.

Shelf itself is purely a web app for storing and browsing. The intelligence lives in the AI client. Shelf is the persistent knowledge layer that the AI pulls from.

---

## 3. Inspirations

- **LLM Wiki by Andrej Karpathy** (https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): The idea of a persistent, compounding knowledge structure that sits between you and raw sources. Shelf borrows the persistence philosophy and strips away the wiki maintenance complexity for individuals.
- **Vannevar Bush's Memex (1945):** A personal curated knowledge store with associative trails. Bush could not solve who does the maintenance. Shelf solves it by making the AI do retrieval and the human do only dumping.
- **Personal frustration:** Losing track of things already thought through deeply, rediscovering frameworks from scratch, having no single place low-friction enough to use every day.

---

## 4. What Shelf Is

Shelf is a web app that does three things:

1. **Store** raw text entries as-is with zero processing on ingest
2. **Search** entries via full-text search through its web UI
3. **Serve** entries to AI clients via an MCP server

That is all. Shelf has no LLM calls, no API keys, no AI inside it. It is a knowledge layer. The AI that uses it lives outside, in Claude.ai or any other MCP-compatible client.

---

## 5. What Shelf Is Not

- A note-taking app with folders, tags, or categories
- A RAG pipeline or AI-powered search engine
- An app that calls any LLM or AI API
- A tool that processes or summarizes content on ingest
- A replacement for long-form writing tools
- A team knowledge base (v1 is personal only)

---

## 6. Core Principles

1. **Zero friction on input.** If dumping requires any decision, structure, or organization, people stop dumping.
2. **No processing on ingest.** What you write is what gets stored. Verbatim.
3. **AI lives outside.** Shelf is the shelf. The AI is whoever picks things off it. Shelf has no opinion on which AI you use.
4. **MCP is the interface for AI.** The MCP server is how AI clients pull from your shelf. It is a core feature of MVP 1.
5. **Open source and self-hostable first.** Anyone can run Shelf with zero accounts using the local adapter.
6. **Storage is pluggable.** Supabase, AWS, local SQLite. Same app, swappable backends.
7. **Mobile usable.** Capture must work from a phone. Most raw thoughts happen away from desks.

---

## 7. Target Users

**Primary: Builders, thinkers, and writers who accumulate knowledge faster than they can organize it.**

Specifically:
- Developers and indie hackers who want their architectural decisions, stack preferences, and lessons learned to be retrievable when their AI assistant needs them
- Writers who think by writing and want their drafts, fragments, and essays to feed into future work
- Researchers going deep on a topic over weeks who want accumulation, not just search
- Anyone who has abandoned Notion, Obsidian, or Roam because maintenance cost was too high

---

## 8. MVP 1: Core Shelf

### 8.1 Scope

MVP 1 is the smallest thing that makes Shelf genuinely useful daily. Store anything. Browse and search. Connect an AI client via MCP and let it pull from your shelf automatically.

### 8.2 Features

#### F1: Dump

- Single large text area, always visible or one tap away on mobile
- Accepts any length of plain text
- Optional source label (e.g. "voice note", "essay", "idea") but never required
- Save stores raw text with a timestamp, nothing else
- Entry appears in list immediately on save
- Plain text only. Markdown rendered on read.

#### F2: Entry List and Browse

- Reverse chronological by default
- Each entry shows: first 2 lines, timestamp, source label if set
- Tap or click to expand and read full entry
- Swipe to delete on mobile, delete button on desktop
- Keyword search bar for manual search across all entries
- Pinned entries always appear at the top

#### F3: Pin and Rule

- Any entry can be pinned (MCP `shelf_pinned()` always returns these)
- Any entry can be marked as a rule (MCP `shelf_rules()` always returns these)
- Rules are for permanent defaults: preferred stack, decision-making principles, writing voice
- Pinned is for current reference material the AI should always have
- Both toggled from entry detail view

#### F4: MCP Server

The MCP server is what makes Shelf useful as a second brain. Without it, Shelf is just a notes app.

Tools exposed:

| Tool | Description |
|---|---|
| `shelf_search(query, limit?)` | Full-text search, returns top matching entries |
| `shelf_dump(content, source?)` | Save a new entry from the AI client |
| `shelf_rules()` | Returns all rule-marked entries |
| `shelf_pinned()` | Returns all pinned entries |

Run: `npm run mcp`

Once connected, the user opens Claude.ai (or any MCP client), asks a question naturally, and the AI searches their shelf and answers grounded in their own knowledge. The user never has to copy-paste anything manually.

#### F5: Storage Adapters

- `local` (default): SQLite, zero config, zero accounts, works offline
- `supabase`: Postgres full-text search via Supabase
- `aws`: DynamoDB + OpenSearch (stub in MVP 1, full in MVP 2)

Set via `SHELF_STORAGE_ADAPTER` env var.

### 8.3 Out of Scope for MVP 1

- File uploads (PDF, images, audio)
- Export
- Multiple shelves or workspaces
- Sharing
- Browser extension
- Auth (local adapter is single-user; Supabase adapter uses anon key)
- AWS adapter full implementation
- Response filing back to shelf

---

## 9. MVP 2: Power Features

### 9.1 Rules Panel

- Dedicated Rules section in settings separate from the main entry list
- Managed inline, editable directly
- Character limit per rule to keep MCP context predictable
- Example rules:
  - "My preferred stack is Next.js, Supabase, TypeScript, TailwindCSS."
  - "I prefer simple over clever. Flag complexity."
  - "When helping with system design, always ask about scale first."

### 9.2 AWS Adapter

- Full implementation of `StorageAdapter` using DynamoDB + OpenSearch
- Setup guide in `docs/adapters/aws.md`

### 9.3 Browser Extension

- Clip any web page to shelf in one click
- Strips to readable text, saves as entry with source URL as label
- Chrome and Firefox

### 9.4 Response Filing

- After an AI answer in Claude.ai, user can dump the response back to shelf manually via `shelf_dump`
- Alternatively a "Save to Shelf" flow in the web UI if the user pastes the response
- Closes the loop: AI-generated insights compound in the shelf like raw dumps do

### 9.5 Export

- Export all entries as a single markdown file
- Export filtered by date range
- JSON export for portability between adapters

---

## 10. Technical Architecture

### 10.1 Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14, App Router | SSR, API routes, mobile-friendly, widely understood |
| Language | TypeScript | Required for open source maintainability |
| Styling | TailwindCSS | Utility-first, easy to contribute to |
| State | Zustand | Lightweight, no boilerplate |
| Default storage | SQLite via better-sqlite3 | Zero config, self-contained, works offline |
| Cloud storage | Supabase (primary), AWS (secondary) | Supabase for ease, AWS for enterprise self-hosters |
| MCP | Model Context Protocol SDK | Standard interface for AI client integration |
| Search | Full-text (adapter-native) | Sufficient for MVP, avoids embedding infrastructure |

### 10.2 Storage Adapter Interface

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

Every adapter implements this fully. No adapter-specific code leaks into the app layer.

### 10.3 Data Model

```ts
type Entry = {
  id: string          // uuid
  content: string     // raw text, stored as-is, never processed
  created_at: string  // ISO 8601
  updated_at: string  // ISO 8601
  source?: string     // optional user label
  pinned: boolean     // returned by shelf_pinned() MCP tool
  rule: boolean       // returned by shelf_rules() MCP tool
}

type RawEntry = Omit<Entry, 'id' | 'created_at' | 'updated_at'>
```

### 10.4 API Routes

```
POST   /api/entries        Save a new entry
GET    /api/entries        List entries (paginated)
GET    /api/entries/:id    Get single entry
PATCH  /api/entries/:id    Update entry (pin, rule, source label)
DELETE /api/entries/:id    Delete entry
GET    /api/search         Full-text search (used by web UI and MCP)
GET    /api/health         Adapter health check
```

No `/api/ask`. No AI routes. The AI lives in the MCP client.

### 10.5 MCP Server Architecture

```
mcp/
  server.ts         # MCP server entry point, registers all tools
  tools/
    search.ts       # shelf_search: calls /api/search
    dump.ts         # shelf_dump: calls POST /api/entries
    rules.ts        # shelf_rules: calls adapter.getRules()
    pinned.ts       # shelf_pinned: calls adapter.getPinned()
```

The MCP server talks to the same storage adapter as the web app. They share the same DB.

### 10.6 Environment Variables

```env
# Storage adapter selection (default: local)
SHELF_STORAGE_ADAPTER=local

# Local adapter (optional path override)
SHELF_LOCAL_DB_PATH=./shelf.db

# Supabase adapter
SUPABASE_URL=
SUPABASE_ANON_KEY=

# AWS adapter
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DYNAMODB_TABLE=shelf-entries
AWS_OPENSEARCH_ENDPOINT=
```

No AI or LLM API keys anywhere.

---

## 11. User Flows

### 11.1 First Run (Local)

1. Clone repo, run `npm install`
2. Run `npm run db:init` (creates local SQLite DB)
3. Run `npm run dev`, open localhost
4. See empty shelf with a large dump box
5. Type first entry, hit save
6. Entry appears in list
7. Run `npm run mcp` in a second terminal
8. Connect Claude.ai to the MCP server
9. Ask Claude a question, it searches shelf and answers

Total time from clone to first AI-powered answer: under 10 minutes.

### 11.2 Daily Dump Flow

1. Open Shelf on mobile or desktop
2. Tap dump area (always visible, no navigation required)
3. Type or paste content
4. Hit save
5. Done. Zero decisions made.

### 11.3 Daily Ask Flow (via Claude.ai + MCP)

1. Open Claude.ai
2. Ask: "I am building a new API, what are my preferences around error handling?"
3. Claude calls `shelf_search("error handling API preferences")`
4. Shelf returns matching entries
5. Claude also calls `shelf_rules()` to get permanent defaults
6. Claude answers grounded in what Om actually wrote

### 11.4 Rule Setup Flow

1. Open any entry or create a new one specifically as a rule
2. Toggle "Mark as Rule" in entry detail
3. Entry is now returned by `shelf_rules()` on every AI query
4. Verify by asking any question in Claude.ai and seeing the rule reflected in the response

---

## 12. Mobile Requirements

- Full functionality on mobile, no desktop-only features in MVP 1
- Dump box is thumb-reachable (bottom of screen on mobile)
- Entry list is scrollable, swipe to delete
- No hover-only interactions
- Minimum tap target: 44x44px
- Text input expands with content
- Works on Safari iOS and Chrome Android

---

## 13. Open Source Requirements

- Local adapter works with zero external accounts
- `.env.local` in `.gitignore`, never committed
- No API keys, secrets, or personal data in source
- `CONTRIBUTING.md` explains how to add a new storage adapter
- All adapters implement the same interface, contribution is well-scoped
- MIT license
- `docs/` covers: quickstart, adapter setup (local, Supabase, AWS), MCP setup and connection guide
- No telemetry, no analytics, no phoning home

---

## 14. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Save latency | Under 300ms confirmation |
| Search latency | Under 500ms for 10,000 entries |
| Mobile load time | Under 2 seconds on 4G |
| Local DB size | Handles 10,000 entries without degradation |
| MCP response time | Under 1 second for search tool calls |

---

## 15. Success Metrics

- Om uses it every day without friction
- Dump takes under 10 seconds from opening app to saved
- Claude.ai surfaces something Om had forgotten he wrote at least 3 times a week via MCP
- External contributors submit working adapters
- GitHub stars and forks signal community resonance

---

## 16. Milestones

| Milestone | Scope | Target |
|---|---|---|
| M1: Working local | Dump, list, search, SQLite | Week 1 |
| M2: MCP server | shelf_search, shelf_dump, shelf_rules, shelf_pinned | Week 1-2 |
| M3: Supabase adapter | Cloud storage, same UI and MCP | Week 2 |
| M4: Mobile polish | Responsive, thumb-friendly | Week 2-3 |
| M5: Open source release | Docs, README, CONTRIBUTING | Week 3 |
| M6: Rules panel | MVP 2 rules UI | Week 4 |
| M7: AWS adapter | Full implementation | Week 5-6 |
| M8: Browser extension | Web clipper | Week 7+ |

---

## 17. Open Questions

- Should the MCP server require auth when run locally? (Leaning toward optional token for security-conscious users)
- Should there be an entry character limit? (Current: no limit, adapter handles it)
- Should pinned entries have a cap? (Leaning toward 5 to keep MCP context predictable)
- Multi-user and auth timeline? (Out of scope until personal version is stable and adopted)