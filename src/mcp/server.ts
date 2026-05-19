import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getAdapterName } from "@/adapters";
import { shelfDump, shelfDumpSchema } from "@/mcp/tools/dump";
import { shelfPinned } from "@/mcp/tools/pinned";
import { shelfRules } from "@/mcp/tools/rules";
import { shelfSearch, shelfSearchSchema } from "@/mcp/tools/search";

const log = (...args: unknown[]) => {
  // stderr only — stdio MCP transport reserves stdout for protocol traffic
  console.error("[shelf-mcp]", ...args);
};

const main = async () => {
  const server = new McpServer({
    name: "shelf",
    version: "0.1.0",
  });

  server.tool(
    "shelf_search",
    "Search the user's shelf — their personal second brain of raw text entries. " +
      "Returns the top entries matching the query via full-text search. " +
      "Call this whenever the user asks something that might be informed by what they've previously written.",
    shelfSearchSchema,
    shelfSearch,
  );

  server.tool(
    "shelf_dump",
    "Save a new entry to the user's shelf. Used when the user asks to remember, save, or capture something — or when an AI-generated insight should be filed back. Stores raw text verbatim with a timestamp.",
    shelfDumpSchema,
    shelfDump,
  );

  server.tool(
    "shelf_rules",
    "Returns all entries the user has marked as rules — standing instructions, defaults, and principles. Call this at the start of any non-trivial task to load the user's defaults.",
    {},
    shelfRules,
  );

  server.tool(
    "shelf_pinned",
    "Returns all entries the user has pinned — their most important reference material. Call this when you need the user's currently-most-relevant context.",
    {},
    shelfPinned,
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
  log(`MCP server ready · adapter=${getAdapterName()}`);
};

main().catch((err) => {
  console.error("[shelf-mcp] fatal:", err);
  process.exit(1);
});
