import { getAdapter } from "@/adapters";
import { formatEntries } from "@/mcp/format";

export const shelfRules = async () => {
  const entries = await getAdapter().getRules();
  const text = formatEntries(
    entries,
    "No rule-marked entries in the user's shelf.",
  );
  return {
    content: [{ type: "text" as const, text }],
  };
};
