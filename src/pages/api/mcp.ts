import type { NextApiRequest, NextApiResponse } from "next";
import type { IncomingMessage, ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { buildMcpServer } from "@/mcp/build-server";
import { getAdapterName } from "@/adapters";

// MUST use Pages Router (not App Router) for this endpoint.
//
// StreamableHTTPServerTransport.handleRequest expects raw Node.js
// IncomingMessage / ServerResponse objects. App Router's `Request`/`Response`
// is the Web Fetch API and is not compatible — there's no way to read the
// stream in the shape the transport expects.
//
// Pages API routes give us NextApiRequest / NextApiResponse, which extend
// IncomingMessage / ServerResponse directly. We turn body parsing off so
// the transport can consume the raw body itself.

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

const setCorsHeaders = (res: NextApiResponse) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, DELETE, OPTIONS",
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Mcp-Session-Id, Last-Event-ID",
  );
  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
  res.setHeader("Access-Control-Max-Age", "86400");
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method === "GET") {
    // Discovery — useful for verifying the connector URL is alive.
    res.status(200).json({
      protocol: "mcp",
      transport: "streamable-http",
      server: {
        name: "shelf",
        version: "0.1.0",
        adapter: getAdapterName(),
      },
      tools: [
        { name: "shelf_search", description: "Full-text search across the user's shelf." },
        { name: "shelf_dump", description: "Save a new entry to the shelf." },
        { name: "shelf_rules", description: "Returns all rule-marked entries." },
        { name: "shelf_pinned", description: "Returns all pinned entries." },
        { name: "shelf_list", description: "Lists entries with limit/offset pagination." },
      ],
      hint: "POST MCP JSON-RPC messages to this same URL.",
    });
    return;
  }

  if (req.method === "DELETE") {
    // Stateless server — no session state to tear down. Respond OK.
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "method not allowed" });
    return;
  }

  try {
    const server = buildMcpServer();
    const transport = new StreamableHTTPServerTransport({
      // Stateless: every POST builds a fresh server. Sessions live on the
      // client side. This keeps the function cold-start friendly and means
      // any Vercel instance can handle any request.
      sessionIdGenerator: undefined,
    });

    // When the transport closes the connection, close the server too so the
    // request can be GC'd quickly.
    res.on("close", () => {
      transport.close().catch((err) => {
        console.error("[/api/mcp] transport close failed:", err);
      });
      server.close().catch((err) => {
        console.error("[/api/mcp] server close failed:", err);
      });
    });

    await server.connect(transport);
    await transport.handleRequest(
      req as unknown as IncomingMessage,
      res as unknown as ServerResponse,
    );
  } catch (error) {
    console.error("[/api/mcp] request failed:", error);
    if (!res.headersSent) {
      const message = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: message });
    }
  }
};

export default handler;
