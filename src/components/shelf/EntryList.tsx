"use client";

import { AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useShelfStore } from "@/store/shelf";
import { EntryDetail } from "@/components/shelf/EntryDetail";

export const EntryList = () => {
  const entries = useShelfStore((s) => s.entries);
  const loading = useShelfStore((s) => s.loading);
  const searchTerm = useShelfStore((s) => s.searchTerm);
  const setSearchTerm = useShelfStore((s) => s.setSearchTerm);
  const setEntries = useShelfStore((s) => s.setEntries);
  const setLoading = useShelfStore((s) => s.setLoading);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/entries");
        const json = await res.json();
        if (Array.isArray(json.entries)) setEntries(json.entries);
      } catch (err) {
        console.error("[EntryList] load failed:", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [setEntries, setLoading]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.content.toLowerCase().includes(q) ||
        (e.source && e.source.toLowerCase().includes(q)),
    );
  }, [entries, searchTerm]);

  return (
    <section aria-label="Your shelf" className="space-y-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-[11px] uppercase tracking-widest text-muted-foreground">
          shelf · {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </h2>
        <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 h-8">
          <Search size={12} className="text-muted-foreground/70" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="filter…"
            className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none w-24 md:w-40"
            aria-label="Filter entries"
          />
        </div>
      </div>

      {loading && entries.length === 0 && (
        <div className="rounded-[2rem] bg-zinc-900/40 ring-1 ring-white/10 backdrop-blur-xl p-8 text-center text-sm text-muted-foreground">
          loading…
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div className="rounded-[2rem] bg-zinc-900/40 ring-1 ring-white/10 backdrop-blur-xl p-10 text-center">
          <p className="text-base text-foreground/90">your shelf is empty</p>
          <p className="text-sm text-muted-foreground mt-1">
            put anything in the box above to get started.
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {filtered.map((entry) => (
              <li key={entry.id}>
                <EntryDetail entry={entry} />
              </li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {!loading && entries.length > 0 && filtered.length === 0 && (
        <div className="rounded-[2rem] bg-zinc-900/40 ring-1 ring-white/10 backdrop-blur-xl p-8 text-center text-sm text-muted-foreground">
          no entries match &ldquo;{searchTerm}&rdquo;
        </div>
      )}
    </section>
  );
};
