import { z } from "zod";
import { getAdapter } from "@/adapters";
import { formatEntries } from "@/mcp/format";

export const shelfSearchSchema = {
  query: z
    .string()
    .min(1)
    .describe("Search query — full-text search across all entries in the user's shelf."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Maximum number of entries to return (default 10, max 50)."),
};

export const shelfSearch = async ({ query, limit }: { query: string; limit?: number }) => {
  const entries = await getAdapter().search(query, limit ?? 10);
  const text = formatEntries(
    entries,
    `No entries in the shelf matched the query "${query}".`,
  );
  return {
    content: [{ type: "text" as const, text }],
  };
};
