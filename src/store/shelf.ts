import { create } from "zustand";
import type { Entry } from "@/adapters/types";

type ShelfState = {
  entries: Entry[];
  loading: boolean;
  searchTerm: string;
  setEntries: (entries: Entry[]) => void;
  upsertEntry: (entry: Entry) => void;
  removeEntry: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setSearchTerm: (term: string) => void;
};

export const useShelfStore = create<ShelfState>((set) => ({
  entries: [],
  loading: false,
  searchTerm: "",

  setEntries: (entries) => set({ entries }),
  upsertEntry: (entry) =>
    set((state) => {
      const others = state.entries.filter((e) => e.id !== entry.id);
      const next = [entry, ...others];
      next.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
      return { entries: next };
    }),
  removeEntry: (id) =>
    set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
  setLoading: (loading) => set({ loading }),
  setSearchTerm: (term) => set({ searchTerm: term }),
}));
