"use client";

import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useShelfStore } from "@/store/shelf";

const SPRING = { type: "spring" as const, stiffness: 400, damping: 30, mass: 0.8 };

const SOURCE_SUGGESTIONS = ["thought", "essay", "idea", "voice note", "tweet draft", "decision"];

export const DumpBox = () => {
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upsertEntry = useShelfStore((s) => s.upsertEntry);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          source: source.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save");
      upsertEntry(json.entry);
      setContent("");
      setSource("");
    } catch (err) {
      console.error("[DumpBox] save failed:", err);
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const charCount = content.length;
  const canSubmit = content.trim().length > 0 && !saving;

  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING}
      className="relative rounded-[2rem] bg-zinc-900/40 ring-1 ring-white/10 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
    >
      <div className="p-5 md:p-6">
        <label htmlFor="dump-content" className="sr-only">
          Put anything here
        </label>
        <textarea
          id="dump-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Put anything here."
          rows={5}
          className="w-full resize-none bg-transparent text-base md:text-lg leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none shelf-scroll"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              onSubmit(e as unknown as FormEvent);
            }
          }}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-white/10 px-5 md:px-6 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
            source
          </span>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="optional"
            className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            list="source-suggestions"
          />
          <datalist id="source-suggestions">
            {SOURCE_SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground/70 font-mono">
            {charCount > 0 ? `${charCount} chars` : "⌘+enter to save"}
          </span>
          <Button type="submit" disabled={!canSubmit} size="md">
            <Send size={14} />
            {saving ? "saving…" : "save"}
          </Button>
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    </motion.form>
  );
};
