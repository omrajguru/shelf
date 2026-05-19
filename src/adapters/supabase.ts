import type { Entry, EntryPatch, RawEntry, StorageAdapter } from "@/adapters/types";

const notImplemented = (): never => {
  throw new Error(
    "SupabaseAdapter is not yet implemented. See docs/adapters/supabase.md for the contribution guide.",
  );
};

export class SupabaseAdapter implements StorageAdapter {
  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error(
        "SupabaseAdapter requires SUPABASE_URL and SUPABASE_ANON_KEY environment variables.",
      );
    }
  }

  async save(_entry: RawEntry): Promise<Entry> {
    return notImplemented();
  }

  async search(_query: string, _limit?: number): Promise<Entry[]> {
    return notImplemented();
  }

  async list(_limit?: number, _offset?: number): Promise<Entry[]> {
    return notImplemented();
  }

  async get(_id: string): Promise<Entry | null> {
    return notImplemented();
  }

  async update(_id: string, _patch: EntryPatch): Promise<Entry> {
    return notImplemented();
  }

  async delete(_id: string): Promise<void> {
    return notImplemented();
  }

  async getRules(): Promise<Entry[]> {
    return notImplemented();
  }

  async getPinned(): Promise<Entry[]> {
    return notImplemented();
  }

  async health() {
    return { ok: false, name: "supabase", detail: "adapter not yet implemented" };
  }
}
