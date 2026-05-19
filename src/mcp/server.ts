import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getAdapterName } from "@/adapters";
import { buildMcpServer } from "@/mcp/build-server";

const log = (...args: unknown[]) => {
  // stderr only — stdio MCP transport reserves stdout for protocol traffic
  console.error("[shelf-mcp]", ...args);
};

const main = async () => {
  const server = buildMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  log(`MCP server ready over stdio · adapter=${getAdapterName()}`);
};

main().catch((err) => {
  console.error("[shelf-mcp] fatal:", err);
  process.exit(1);
});
