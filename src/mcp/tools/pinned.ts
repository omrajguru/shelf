import { getAdapter } from "@/adapters";
import { formatEntries } from "@/mcp/format";

export const shelfPinned = async () => {
  const entries = await getAdapter().getPinned();
  const text = formatEntries(
    entries,
    "No pinned entries in the user's shelf.",
  );
  return {
    content: [{ type: "text" as const, text }],
  };
};
