export type Entry = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  source?: string | null;
  pinned: boolean;
  rule: boolean;
};

export type RawEntry = {
  content: string;
  source?: string | null;
  pinned?: boolean;
  rule?: boolean;
};

export type EntryPatch = Partial<Pick<Entry, "content" | "source" | "pinned" | "rule">>;

export interface StorageAdapter {
  save(entry: RawEntry): Promise<Entry>;
  search(query: string, limit?: number): Promise<Entry[]>;
  list(limit?: number, offset?: number): Promise<Entry[]>;
  get(id: string): Promise<Entry | null>;
  update(id: string, patch: EntryPatch): Promise<Entry>;
  delete(id: string): Promise<void>;
  getRules(): Promise<Entry[]>;
  getPinned(): Promise<Entry[]>;
  health(): Promise<{ ok: boolean; name: string; detail?: string }>;
}

export type AdapterName = "local" | "supabase" | "aws";
