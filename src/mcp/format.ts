import type { Entry } from "@/adapters/types";

const trim7 = (id: string) => id.slice(0, 7);

export const formatEntry = (entry: Entry): string => {
  const labels: string[] = [];
  if (entry.rule) labels.push("RULE");
  if (entry.pinned) labels.push("PINNED");
  const labelLine = labels.length ? ` [${labels.join(", ")}]` : "";
  const source = entry.source ? ` · source: ${entry.source}` : "";
  return `[#${trim7(entry.id)}]${labelLine} · ${entry.created_at}${source}\n${entry.content.trim()}`;
};

export const formatEntries = (entries: Entry[], emptyMsg: string): string => {
  if (entries.length === 0) return emptyMsg;
  return entries.map(formatEntry).join("\n\n---\n\n");
};
