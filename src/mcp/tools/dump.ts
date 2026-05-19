import { z } from "zod";
import { getAdapter } from "@/adapters";

export const shelfDumpSchema = {
  content: z
    .string()
    .min(1)
    .describe("Raw text to save to the user's shelf. Stored verbatim, no processing."),
  source: z
    .string()
    .optional()
    .describe(
      "Optional label for where this came from (e.g. 'voice note', 'essay', 'AI response', 'tweet').",
    ),
};

export const shelfDump = async ({ content, source }: { content: string; source?: string }) => {
  const entry = await getAdapter().save({
    content,
    source: source ?? null,
  });
  return {
    content: [
      {
        type: "text" as const,
        text: `Saved entry [#${entry.id.slice(0, 7)}] at ${entry.created_at}.`,
      },
    ],
  };
};
