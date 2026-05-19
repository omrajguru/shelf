# Connect Claude to your shelf

Shelf exposes the same five MCP tools (`shelf_search`, `shelf_dump`, `shelf_rules`, `shelf_pinned`, `shelf_list`) over two transports:

| Transport | Where it runs | Who uses it |
|---|---|---|
| **stdio** | A local Node process on your machine via `npm run mcp` | Claude Desktop |
| **Streamable HTTP** | The `/api/mcp` endpoint of your deployed Shelf (or `localhost:3000/api/mcp` for dev) | Claude.ai web (Custom Connectors), any remote MCP client |

Both transports share the same storage adapter and database — anything saved in one is immediately visible to the other.

---

## Claude.ai (web) via Custom Connectors

This is the path you want if you deployed Shelf on Vercel (see [`deploy-vercel.md`](./deploy-vercel.md)).

1. Go to **Claude.ai** → **Settings** → **Connectors**.
2. Click **Add custom connector** (or "Add MCP server" — wording varies by plan).
3. Fill in:

| Field | Value |
|---|---|
| **Name** | `shelf` |
| **Remote MCP server URL** | `https://<your-vercel-app>.vercel.app/api/mcp` |
| **OAuth Client ID** | *leave empty* |
| **OAuth Client Secret** | *leave empty* |

4. Click **Add**. Claude.ai will hit your endpoint and discover the five tools.

### Verify it works

Open a new conversation and try:

```
What's in my shelf?
```

Claude should call `shelf_list` and read back your entries.

```
Save this to my shelf: I prefer Postgres over MySQL because of better JSON support and stricter types.
```

Claude should call `shelf_dump`. Refresh your Shelf web app and the entry should be there.

```
Search my shelf for anything I've written about Postgres.
```

Claude should call `shelf_search` and surface the entry you just saved.

---

## Claude Desktop via stdio

This is the path you want if you're running Shelf locally and don't need remote access.

1. Make sure you've run `npm install` in the repo so dev dependencies are present.
2. Open Claude Desktop's config file:
   - **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
3. Add Shelf under `mcpServers`:

```json
{
  "mcpServers": {
    "shelf": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "cwd": "/absolute/path/to/your/shelf/checkout",
      "env": {
        "SHELF_STORAGE_ADAPTER": "local"
      }
    }
  }
}
```

4. Save the file and restart Claude Desktop.
5. The 🔌 icon in the conversation input should show `shelf` connected with 5 tools.

### Pointing local Claude Desktop at your cloud Supabase

If you want Claude Desktop to read from the same Supabase database your Vercel deploy uses (so dumps from anywhere flow into the same shelf), change the env block:

```json
"env": {
  "SHELF_STORAGE_ADAPTER": "supabase",
  "SUPABASE_URL": "https://<your-project-ref>.supabase.co",
  "SUPABASE_ANON_KEY": "<your-anon-key>"
}
```

---

## Example prompts to try

Once connected, here are prompts that exercise each tool in turn:

| Tool | Prompt |
|---|---|
| `shelf_list` | "Give me a rough inventory of everything in my shelf." |
| `shelf_search` | "Pull anything in my shelf about API design." |
| `shelf_pinned` | "What have I pinned as currently-important reference material?" |
| `shelf_rules` | "Remind me what my standing instructions are." |
| `shelf_dump` | "File this for me: 'When in doubt, prefer fewer abstractions to fewer lines.'" |

A nice power-prompt: ask Claude to **always** call `shelf_rules` at the start of every new task so your standing instructions get applied without you having to remember them.

```
From now on, at the start of every task, call shelf_rules so my standing
instructions are loaded. Don't mention you're doing it — just apply them.
```
