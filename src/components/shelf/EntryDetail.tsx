"use client";

import { motion } from "framer-motion";
import { ChevronDown, Pin, ScrollText, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Entry } from "@/adapters/types";
import { cn, formatRelative } from "@/lib/utils";
import { useShelfStore } from "@/store/shelf";

const SPRING = { type: "spring" as const, stiffness: 400, damping: 30, mass: 0.8 };

type Props = {
  entry: Entry;
};

const trim7 = (id: string) => id.slice(0, 7);

export const EntryDetail = ({ entry }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const upsertEntry = useShelfStore((s) => s.upsertEntry);
  const removeEntry = useShelfStore((s) => s.removeEntry);

  const preview = entry.content.split("\n").slice(0, 2).join("\n");
  const hasMore = entry.content.length > preview.length;

  const patch = async (body: Partial<Pick<Entry, "pinned" | "rule">>) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/entries/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "update failed");
      upsertEntry(json.entry);
    } catch (err) {
      console.error("[EntryDetail] patch failed:", err);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this entry?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      removeEntry(entry.id);
    } catch (err) {
      console.error("[EntryDetail] delete failed:", err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.article
      layout
      id={`entry-${entry.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={SPRING}
      className={cn(
        "group relative rounded-[2rem] backdrop-blur-xl",
        "bg-zinc-900/40 ring-1 ring-white/10",
        "shadow-[0_8px_30px_rgb(0,0,0,0.2)]",
        "scroll-mt-24",
      )}
    >
      <div className="p-5 md:p-6">
        <header className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-[10px] text-muted-foreground/80 shrink-0">
              #{trim7(entry.id)}
            </span>
            <span className="text-xs text-muted-foreground shrink-0">
              {formatRelative(entry.created_at)}
            </span>
            {entry.source && (
              <span className="truncate text-[11px] uppercase tracking-widest text-muted-foreground/80">
                · {entry.source}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => patch({ rule: !entry.rule })}
              disabled={busy}
              aria-label={entry.rule ? "Unmark rule" : "Mark as rule"}
              title={entry.rule ? "rule (applied to every ask)" : "mark as rule"}
              className={cn(
                "rounded-full p-1.5 transition-colors",
                entry.rule
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 opacity-100"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5",
              )}
            >
              <ScrollText size={13} />
            </button>
            <button
              type="button"
              onClick={() => patch({ pinned: !entry.pinned })}
              disabled={busy}
              aria-label={entry.pinned ? "Unpin" : "Pin"}
              title={entry.pinned ? "pinned (always in context)" : "pin"}
              className={cn(
                "rounded-full p-1.5 transition-colors",
                entry.pinned
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 opacity-100"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5",
              )}
            >
              <Pin size={13} />
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              aria-label="Delete entry"
              className="rounded-full p-1.5 text-muted-foreground hover:text-red-400 hover:bg-white/5 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </header>

        {(entry.pinned || entry.rule) && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {entry.rule && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-emerald-400">
                <span className="h-1 w-1 rounded-full bg-emerald-400 shelf-pulse" />
                rule
              </span>
            )}
            {entry.pinned && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-emerald-400">
                pinned
              </span>
            )}
          </div>
        )}

        <div
          className={cn(
            "text-[15px] leading-relaxed text-foreground/90 whitespace-pre-wrap",
            !expanded && hasMore && "line-clamp-2",
          )}
        >
          {expanded ? entry.content : preview}
        </div>

        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronDown
              size={12}
              className={cn("transition-transform", expanded && "rotate-180")}
            />
            {expanded ? "collapse" : "expand"}
          </button>
        )}
      </div>
    </motion.article>
  );
};
