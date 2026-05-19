import { z } from "zod";
import { getAdapter } from "@/adapters";
import { formatEntries } from "@/mcp/format";

export const shelfListSchema = {
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe(
      "Maximum number of entries to return (default 50, max 200). Use when you want to scan the whole shelf without a query.",
    ),
  offset: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Number of entries to skip (for pagination). Default 0."),
};

export const shelfList = async ({
  limit,
  offset,
}: {
  limit?: number;
  offset?: number;
}) => {
  const entries = await getAdapter().list(limit ?? 50, offset ?? 0);
  const text = formatEntries(
    entries,
    "The user's shelf is empty.",
  );
  return {
    content: [{ type: "text" as const, text }],
  };
};
