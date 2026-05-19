# shelf

<div align="center">
  <img src="./shelf-banner.png" alt="Shelf — self-hostable personal knowledge web app and MCP server banner" width="100%" />
</div>

> An open-source, self-hostable **web app** and **MCP server** for your personal knowledge. Dump raw text into the web UI. Your AI client (Claude.ai, Claude Desktop, any MCP-compatible tool) connects via MCP and pulls from your shelf when answering you.

**Shelf itself has zero LLM calls.** No API keys to run. It is purely storage, search, and an MCP server.

- **Project page:** https://projects.omrajguru.com/shelf
- **Repo:** https://github.com/omrajguru/shelf
- **Dev notes:** https://omrajguru.com/devnotes/shelf
- **Full PRD:** [PRD.md](./PRD.md)
- **Contributor guide:** [CLAUDE.md](./CLAUDE.md)

---

## What it is

Shelf is two things running together:

1. **A web app** — a single screen where you dump raw text (thoughts, essays, notes, voice transcripts) and browse what you've saved. No folders, no tags, no organizing.
2. **An MCP server** — exposes your shelf to any MCP-compatible AI client through four tools (`shelf_search`, `shelf_dump`, `shelf_rules`, `shelf_pinned`). The AI does retrieval. You only ever dump.

The thesis: the best knowledge base is one you can dump into without thinking and pull from without searching.

## What it is not

- A note-taking app with folders and tags
- A RAG pipeline or AI-powered search engine
- An app that calls any LLM or AI API internally
- A tool that processes or summarizes content on ingest
- A team knowledge base (v1 is personal only)

## Tech stack

- **Framework:** Next.js 14 (App Router) — runs as a normal web app on `localhost:3000`
- **MCP server:** Model Context Protocol SDK over stdio, runs as a separate process via `npm run mcp`
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **State:** Zustand
- **Default storage:** SQLite via Node's built-in `node:sqlite` — zero external accounts, no native compilation
- **Cloud storage (optional):** Supabase, AWS — selected at runtime via env var
- **Search:** Full-text search via each adapter's native capability (SQLite FTS5 for local)

## Quickstart

Requires Node 22.5 or newer (uses Node's built-in `node:sqlite`).

```bash
npm install
cp .env.example .env.local        # no API keys needed
npm run db:init                   # initializes local SQLite (default adapter)
npm run dev                       # web app at http://localhost:3000
```

Open `http://localhost:3000`. Dump your first entry.

Then, in a second terminal:

```bash
npm run mcp                       # MCP server over stdio
```

…or wire it into an MCP client directly (see below) so the client spawns it.

## Connecting an AI client via MCP

The MCP server speaks the standard Model Context Protocol over stdio, so any MCP-compatible client can connect.

### Claude Desktop

Edit your Claude Desktop config (usually `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "shelf": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "/absolute/path/to/shelf"
    }
  }
}
```

Restart Claude Desktop. You'll see `shelf_search`, `shelf_dump`, `shelf_rules`, and `shelf_pinned` available as tools. Ask Claude anything — when relevant, it will pull from your shelf automatically.

### Other MCP clients

Any MCP client that supports a stdio server can use Shelf. Point it at `npx tsx src/mcp/server.ts` running in the project directory.

## MCP tools exposed

| Tool | Description |
|---|---|
| `shelf_search(query, limit?)` | Full-text search across all entries |
| `shelf_dump(content, source?)` | Save a new entry to the shelf |
| `shelf_rules()` | Returns all entries marked as rules (standing instructions) |
| `shelf_pinned()` | Returns all entries marked as pinned (key reference material) |

The MCP server and the web app share the same storage adapter and DB file — anything you dump in the web UI is immediately available to the AI client, and anything the AI saves via `shelf_dump` shows up in the web UI on next refresh.

## Configuration

All config is via environment variables in `.env.local`. See [`.env.example`](./.env.example).

```env
# Pick a storage adapter (default: local)
SHELF_STORAGE_ADAPTER=local        # local | supabase | aws

# Local adapter (optional override)
SHELF_LOCAL_DB_PATH=./shelf.db
```

Adapter-specific vars are ignored unless that adapter is active. `.env.local` is git-ignored, never committed. **No AI or LLM keys are needed anywhere.**

## Storage adapters

Switch via `SHELF_STORAGE_ADAPTER`:

| Adapter | Status | Notes |
|---|---|---|
| `local` (default) | Working | SQLite at `./shelf.db`. Zero config, zero accounts. |
| `supabase` | Stub | Implement [`src/adapters/supabase.ts`](src/adapters/supabase.ts). |
| `aws` | Stub | Implement [`src/adapters/aws.ts`](src/adapters/aws.ts). |

Every adapter implements the same `StorageAdapter` interface in [`src/adapters/types.ts`](src/adapters/types.ts). Contributing a new one is a well-scoped task — see the stub files for the contract.

## App structure

```
src/
├── adapters/                  # StorageAdapter implementations + factory
│   ├── types.ts
│   ├── local.ts               # SQLite via Node's built-in node:sqlite
│   ├── supabase.ts            # stub
│   ├── aws.ts                 # stub
│   └── index.ts
├── app/
│   ├── api/
│   │   ├── entries/route.ts   # POST save, GET list
│   │   ├── entries/[id]/route.ts  # GET, PATCH (pin/rule), DELETE
│   │   ├── search/route.ts    # GET full-text search
│   │   └── health/route.ts    # adapter health check
│   ├── layout.tsx
│   ├── page.tsx               # single-screen: dump + list
│   └── globals.css
├── components/
│   ├── layout/Navbar.tsx
│   ├── shelf/                 # DumpBox, EntryList, EntryDetail
│   └── ui/                    # Container, Button
├── lib/
│   └── utils.ts
├── mcp/
│   ├── server.ts              # MCP entry point (stdio transport)
│   ├── format.ts              # entry → text formatting for MCP responses
│   └── tools/                 # shelf_search, shelf_dump, shelf_rules, shelf_pinned
└── store/
    └── shelf.ts               # Zustand client store
```

## Data model

A single `Entry` type across every adapter:

```ts
type Entry = {
  id: string
  content: string       // raw text, stored exactly as written
  created_at: string    // ISO timestamp
  updated_at: string
  source?: string       // optional label (e.g. "voice note", "essay")
  pinned: boolean       // returned by shelf_pinned()
  rule: boolean         // returned by shelf_rules()
}
```

No categories. No folders. No tags. The AI handles retrieval.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the web app at `http://localhost:3000` |
| `npm run mcp` | Start the MCP server (stdio) |
| `npm run build` | Production build of the web app |
| `npm run start` | Run the production build |
| `npm run db:init` | Initialize the local SQLite database |
| `npm run lint` | ESLint |

## Open source principles

- Default `local` adapter works with zero external accounts
- No API keys, no LLM keys, no telemetry, no analytics, no phoning home
- `.env.local` is in `.gitignore`, never committed
- All adapters implement the full `StorageAdapter` interface
- MIT licensed

## Contributing

See [CLAUDE.md](./CLAUDE.md) for project conventions. For new adapters, follow the contract in [`src/adapters/types.ts`](src/adapters/types.ts) and ensure all eight interface methods are implemented before submitting a PR.

## License

MIT.
