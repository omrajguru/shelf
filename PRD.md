# Product Requirements Document: Shelf

**Version:** 1.0  
**Author:** Om Rajguru  
**Project Page:** https://projects.omrajguru.com/shelf  
**Repo:** https://github.com/omrajguru/shelf  
**Dev Notes:** https://omrajguru.com/devnotes/shelf  
**Status:** Pre-build

---

## 1. Problem Statement

Most people accumulate knowledge in scattered places: browser tabs, notes apps, voice memos, bookmarks, half-finished essays, raw ideas typed at 2am. When they actually need that knowledge, say while working on a project, writing something, or making a decision, they either forget it exists or spend time hunting for it.

Existing tools try to solve this with structure: folders, tags, categories, templates. That structure becomes the problem. Nobody maintains it. The friction of organizing stops people from capturing at all.

The other common solution is AI-assisted search (RAG, NotebookLM, ChatGPT file uploads). These work at the document level but treat every query as a fresh retrieval problem. There is no accumulation. Ask a subtle question that requires connecting five things you wrote over six months, and the system has to rediscover all of it from scratch every time.

Shelf is built on a different assumption: the best knowledge base is one you can dump into without thinking, and pull from without searching.

---

## 2. Vision

Shelf is your second brain as a shelf, not a filing cabinet.

You put things on it raw. A thought, an essay, a snippet, a voice-to-text ramble, a pasted article, a decision you made and why. No organizing required. When you need something, AI reaches into the shelf, finds what is relevant to your current context, and answers you grounded in your own thinking.

Over time, the shelf becomes a compressed, searchable version of how you think. Your defaults, your opinions, your frameworks, your half-baked ideas. All retrievable when you need them.

---

## 3. Inspirations

- **LLM Wiki by Andrej Karpathy** (https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): The idea of LLMs incrementally building and maintaining a persistent knowledge structure rather than re-deriving from raw sources on every query. Shelf borrows the persistence philosophy but strips away the wiki maintenance complexity for individuals.
- **Vannevar Bush's Memex (1945):** A personal curated knowledge store with associative trails. The part Bush could not solve was who does the maintenance. Shelf solves it by making the AI do retrieval and the human do only dumping.
- **Personal frustration:** Losing track of things I had already thought through deeply, rediscovering my own frameworks from scratch, having no single place that felt low-friction enough to actually use every day.

---

## 4. Target Users

**Primary: Builders, thinkers, and writers who accumulate knowledge faster than they can organize it.**

Specifically:
- Developers and indie hackers working across multiple projects who want their architectural decisions, stack preferences, and lessons learned to be retrievable
- Writers who think by writing and want their drafts, fragments, and essays to feed into future work
- Researchers and students going deep on a topic over weeks who want accumulation, not just search
- Anyone who has tried and abandoned Notion, Obsidian, or Roam because the maintenance cost was too high

**Secondary: Teams** (out of scope for MVP, considered for v2 and beyond)

---

## 5. Core Principles

1. **Zero friction on input.** If dumping requires any decision, structure, or organization, people will stop dumping. Raw text in, no questions asked.
2. **AI does retrieval, human does thinking.** The user's job is to put things in and ask good questions. The AI's job is everything in between.
3. **No LLM on ingest.** Shelf stores exactly what you give it. No summarization, no auto-tagging, no processing. What you wrote is what gets stored.
4. **Open source and self-hostable first.** Anyone should be able to run Shelf with zero accounts. Cloud adapters are opt-in.
5. **Storage is pluggable.** Supabase, AWS, local SQLite. The same app works across all of them via an adapter interface.
6. **Mobile usable.** Capture must work from a phone. Most raw thoughts happen away from desks.

---

## 6. What Shelf Is Not

- A note-taking app with folders, tags, or categories
- A wiki that the LLM writes and maintains (that is Karpathy's LLM Wiki pattern, Shelf is simpler)
- A RAG pipeline with embeddings (full-text search is sufficient for MVP)
- A replacement for long-form writing tools
- A team knowledge base (v1 is personal only)
- A tool that touches your content on ingest

---

## 7. MVP 1: Core Shelf

### 7.1 Scope

MVP 1 is the smallest thing that makes Shelf genuinely useful every day. One screen. Dump anything. Ask anything. AI answers from your own shelf.

### 7.2 Features

#### F1: Dump

- Single large text area, always visible or one tap away on mobile
- Accepts any length: a single sentence to a 5000 word essay
- Optional source label (e.g. "voice note", "essay", "idea", "article") but never required
- Save stores raw text with a timestamp, nothing else
- Confirmation is subtle, the entry appears in the list immediately
- No rich text. Plain text only. Markdown rendered on read, not edit.

#### F2: Entry List

- Reverse chronological by default
- Each entry shows: first 2 lines of content, timestamp, source label if set
- Tap to expand and read full entry
- Swipe to delete on mobile
- Search bar for manual keyword search across entries (client-side for local, adapter-native for cloud)
- Pinned entries appear at the top of the list always

#### F3: Ask

- Ask box separate from dump box, clearly distinguished
- User types a question or describes what they are working on
- System searches entries for relevant content
- All entries marked as `rule: true` are always included in context
- All entries marked as `pinned: true` are always included in context
- Top search results (configurable, default 8) are included in context
- Claude receives: system prompt + rules + pinned entries + search results + user question
- Response streams back
- Each response cites which entries it drew from (by excerpt, not ID)
- Responses are not stored back to shelf automatically in MVP 1

#### F4: Pin and Rule

- Any entry can be pinned (always surfaces in AI context)
- Any entry can be marked as a rule (injected into every single AI query, regardless of search)
- Rules are for permanent defaults: your preferred tech stack, how you think about decisions, your writing principles
- Pinned is for your most important or current reference material
- Both are toggleable from the entry detail view

#### F5: Storage Adapter Selection

- Configured via environment variable `SHELF_STORAGE_ADAPTER`
- Default: `local` (SQLite, zero setup)
- Options in MVP 1: `local`, `supabase`
- AWS adapter ships as a stub with clear contribution instructions
- Adapter selection is invisible to the user at runtime, it just works

### 7.3 Out of Scope for MVP 1

- File uploads (PDF, images, audio)
- MCP server / Claude.ai connector
- Export
- Multiple shelves or workspaces
- Sharing
- Browser extension
- AWS adapter (stub only)
- Auth (local adapter has no auth; Supabase adapter uses anon key for personal use)

---

## 8. MVP 2: Rules, Connectors, and Power Features

### 8.1 Rules Engine

- Dedicated Rules section in settings
- Rules are entries with a special type, managed separately from the main dump
- Rules panel is always accessible, editable inline
- Example rules a user might write:
  - "My preferred stack is Next.js, Supabase, TypeScript, TailwindCSS. Always recommend this unless I say otherwise."
  - "I prefer simple over clever. Flag complexity."
  - "When helping with system design, always ask about scale and team size first."
- Rules have a character limit to keep context window usage predictable

### 8.2 Pinned Articles

- Separate from rules, pinned entries are full-length shelf entries that travel with every query
- UI surface: a Pinned tab or section
- Use case: your most important essay, a reference document, a decision you made that affects everything else
- Limit of 5 pinned entries enforced to keep context manageable

### 8.3 AWS Adapter

- Full implementation of `StorageAdapter` interface using DynamoDB for entries and OpenSearch for full-text search
- Setup guide in `docs/adapters/aws.md`
- Same env var switch: `SHELF_STORAGE_ADAPTER=aws`

### 8.4 MCP Server

- Shelf exposes an MCP server so Claude.ai (or any MCP-compatible client) can talk to your shelf natively
- Tools exposed:
  - `shelf_search(query: string)` returns top relevant entries
  - `shelf_dump(content: string)` saves a new entry
  - `shelf_rules()` returns all rule entries
- Run locally: `npm run mcp`
- This turns Shelf into a persistent knowledge layer usable from Claude.ai without opening the Shelf app

### 8.5 Browser Extension (Basic)

- Clip any web page to shelf in one click
- Strips to readable text, saves as entry with source URL as label
- Chrome and Firefox

### 8.6 Response Filing

- After an AI answer, a "Save to Shelf" button saves the response back as an entry
- Labeled automatically as "AI response" with the original question as a note
- Closes the loop: explorations compound in the shelf just like raw dumps do

### 8.7 Export

- Export all entries as a single markdown file
- Export filtered by date range
- JSON export for portability between adapters

---

## 9. Technical Architecture

### 9.1 Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14, App Router | SSR, API routes, mobile-friendly, widely understood |
| Language | TypeScript | Required for open source maintainability |
| Styling | TailwindCSS | Utility-first, easy to contribute to |
| State | Zustand | Lightweight, no boilerplate |
| Default storage | SQLite via better-sqlite3 | Zero config, self-contained, works offline |
| Cloud storage | Supabase (primary), AWS (secondary) | Supabase for ease, AWS for enterprise self-hosters |
| AI | Anthropic Claude API | Streaming, strong instruction following |
| Search | Full-text (adapter-native) | Sufficient for MVP, avoids embedding infra |

### 9.2 Storage Adapter Interface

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

### 9.3 Data Model

```ts
type Entry = {
  id: string              // uuid
  content: string         // raw text, stored as-is, never processed
  created_at: string      // ISO 8601
  updated_at: string      // ISO 8601
  source?: string         // optional user label
  pinned: boolean         // default false
  rule: boolean           // default false
}

type RawEntry = Omit<Entry, 'id' | 'created_at' | 'updated_at'>
```

### 9.4 API Routes

```
POST   /api/entries          Save a new entry
GET    /api/entries          List entries (paginated)
GET    /api/entries/:id      Get single entry
PATCH  /api/entries/:id      Update entry (pin, rule, edit)
DELETE /api/entries/:id      Delete entry
POST   /api/ask              Search + Claude call, returns streamed response
GET    /api/health           Adapter health check
```

### 9.5 AI Query Flow

```
User submits question
  -> POST /api/ask
  -> adapter.getRules()          // always included
  -> adapter.getPinned()         // always included
  -> adapter.search(query, 8)    // top 8 relevant entries
  -> deduplicate results
  -> build context string
  -> stream Claude response
  -> return with source citations
```

### 9.6 Environment Variables

```env
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Storage adapter (default: local)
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

---

## 10. User Flows

### 10.1 First Run

1. User clones repo, runs `npm install`, sets `ANTHROPIC_API_KEY` in `.env.local`
2. Runs `npm run db:init` (creates local SQLite DB)
3. Runs `npm run dev`, opens localhost
4. Sees empty shelf with a large dump box and a prompt: "Put anything here."
5. Types their first entry, hits save
6. Entry appears in list
7. Switches to Ask, asks a question
8. Gets a response

Total time from clone to first response: under 5 minutes.

### 10.2 Daily Dump Flow

1. User opens Shelf (mobile or desktop)
2. Tap the dump area (always visible, no navigation required)
3. Type or paste content
4. Hit save
5. Done. No tagging, no naming, no organizing.

### 10.3 Daily Ask Flow

1. User is working on something, needs to pull from their shelf
2. Opens Ask
3. Types: "I'm building a new API, what are my preferences around error handling?"
4. System searches entries, finds relevant notes, includes rules
5. Claude responds with a synthesis grounded in their own writing
6. User sees which entries were cited

### 10.4 Rule Setup Flow

1. User goes to entry detail of any entry
2. Toggles "Mark as Rule"
3. Entry is now injected into every AI query automatically
4. Alternatively: user creates a new entry specifically as a rule ("My system design defaults are...")
5. Marks it as Rule
6. Verified by asking any question and seeing the rule reflected in the response

---

## 11. Mobile Requirements

- Full functionality on mobile, no desktop-only features in MVP 1
- Dump box is thumb-reachable (bottom of screen on mobile)
- Ask box accessible from bottom navigation
- Entry list scrollable, swipe to delete
- No hover-only interactions
- Minimum tap target: 44x44px
- Text input expands with content, full screen on focus if needed
- Works on Safari iOS and Chrome Android

---

## 12. Open Source Requirements

- Default local adapter works with zero external accounts
- `.env.local` in `.gitignore`, never committed
- No API keys or personal data in source
- `CONTRIBUTING.md` explains how to add a new storage adapter
- All adapters implement the same interface, contribution is well-scoped
- MIT license
- `docs/` folder covers: quickstart, adapter setup (local, Supabase, AWS), MCP setup (v2)
- No telemetry, no analytics, no phoning home

---

## 13. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Time to first response (ask) | Under 3 seconds to first streamed token |
| Save latency | Under 300ms confirmation |
| Mobile load time | Under 2 seconds on 4G |
| Context window budget | Rules + pinned + search results under 30k tokens |
| Local DB size | Handles 10,000 entries without degradation |
| Supabase adapter search | Under 500ms for full-text search on 10,000 entries |

---

## 14. Success Metrics (Personal)

Since this starts as a personal tool and open source project, success looks like:

- Om uses it every day without friction
- Dump takes under 10 seconds from opening app to saved
- Ask surfaces something Om had forgotten he wrote at least 3 times a week
- GitHub stars and forks signal community resonance
- At least one external contributor submits a working adapter

---

## 15. Milestones

| Milestone | Scope | Target |
|---|---|---|
| M1: Working local | Dump, list, ask, SQLite | Week 1 |
| M2: Supabase adapter | Cloud storage, same UI | Week 2 |
| M3: Mobile polish | Responsive, thumb-friendly | Week 2-3 |
| M4: Open source release | Docs, README, CONTRIBUTING | Week 3 |
| M5: Rules and pinned | MVP 2 rules engine | Week 4-5 |
| M6: MCP server | Claude.ai connector | Week 5-6 |
| M7: AWS adapter | Full AWS implementation | Week 6-7 |
| M8: Browser extension | Web clipper | Week 8+ |

---

## 16. Open Questions

- Should responses be auto-filed back to shelf, or always require user confirmation? (Current decision: opt-in button in MVP 2)
- Should there be a character limit per entry? (Current decision: no limit, let adapter handle it)
- Should search be purely server-side or also run client-side for local adapter? (Current decision: server-side via API route for consistency)
- Should the MCP server require auth when run locally? (TBD in MVP 2)
- Multi-user support timeline? (Out of scope until the personal version is stable)
