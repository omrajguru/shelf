import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { nanoid } from "nanoid";
import type { Entry, EntryPatch, RawEntry, StorageAdapter } from "@/adapters/types";

type Row = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  source: string | null;
  pinned: boolean;
  rule: boolean;
};

const rowToEntry = (row: Row): Entry => ({
  id: row.id,
  content: row.content,
  created_at: row.created_at,
  updated_at: row.updated_at,
  source: row.source ?? undefined,
  pinned: row.pinned,
  rule: row.rule,
});

let cachedClient: SupabaseClient | null = null;

const getClient = (): SupabaseClient => {
  if (cachedClient) return cachedClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "SupabaseAdapter requires SUPABASE_URL and SUPABASE_ANON_KEY in the environment.",
    );
  }
  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { schema: "public" },
  });
  return cachedClient;
};

const TABLE = "entries";

export class SupabaseAdapter implements StorageAdapter {
  async save(raw: RawEntry): Promise<Entry> {
    const client = getClient();
    const now = new Date().toISOString();
    const id = nanoid();
    const { data, error } = await client
      .from(TABLE)
      .insert({
        id,
        content: raw.content,
        created_at: now,
        updated_at: now,
        source: raw.source ?? null,
        pinned: Boolean(raw.pinned),
        rule: Boolean(raw.rule),
      })
      .select("*")
      .single();
    if (error) throw new Error(`Supabase save failed: ${error.message}`);
    return rowToEntry(data as Row);
  }

  async search(query: string, limit = 10): Promise<Entry[]> {
    const client = getClient();
    const trimmed = query.trim();
    if (!trimmed) return [];

    // Primary: Postgres FTS via RPC (created by supabase/migrations/0001_init.sql).
    const { data, error } = await client.rpc("search_entries", {
      q: trimmed,
      lim: limit,
    });
    if (!error && Array.isArray(data)) {
      return (data as Row[]).map(rowToEntry);
    }
    if (error) {
      console.error(
        "[SupabaseAdapter] search_entries RPC failed, falling back to ILIKE:",
        error.message,
      );
    }

    // Fallback: ILIKE on content + source (for fresh projects where the RPC
    // migration hasn't been applied yet, or partial-word matches).
    const sanitized = trimmed.replace(/[%_]/g, " ");
    const pattern = `%${sanitized}%`;
    const fallback = await client
      .from(TABLE)
      .select("*")
      .or(`content.ilike.${pattern},source.ilike.${pattern}`)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (fallback.error) {
      throw new Error(`Supabase search failed: ${fallback.error.message}`);
    }
    return (fallback.data as Row[]).map(rowToEntry);
  }

  async list(limit = 50, offset = 0): Promise<Entry[]> {
    const client = getClient();
    const { data, error } = await client
      .from(TABLE)
      .select("*")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw new Error(`Supabase list failed: ${error.message}`);
    return (data as Row[]).map(rowToEntry);
  }

  async get(id: string): Promise<Entry | null> {
    const client = getClient();
    const { data, error } = await client
      .from(TABLE)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`Supabase get failed: ${error.message}`);
    return data ? rowToEntry(data as Row) : null;
  }

  async update(id: string, patch: EntryPatch): Promise<Entry> {
    const client = getClient();
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.content !== undefined) updates.content = patch.content;
    if (patch.source !== undefined) updates.source = patch.source ?? null;
    if (patch.pinned !== undefined) updates.pinned = Boolean(patch.pinned);
    if (patch.rule !== undefined) updates.rule = Boolean(patch.rule);
    const { data, error } = await client
      .from(TABLE)
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(`Supabase update failed: ${error.message}`);
    return rowToEntry(data as Row);
  }

  async delete(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(`Supabase delete failed: ${error.message}`);
  }

  async getRules(): Promise<Entry[]> {
    const client = getClient();
    const { data, error } = await client
      .from(TABLE)
      .select("*")
      .eq("rule", true)
      .order("created_at", { ascending: true });
    if (error) throw new Error(`Supabase getRules failed: ${error.message}`);
    return (data as Row[]).map(rowToEntry);
  }

  async getPinned(): Promise<Entry[]> {
    const client = getClient();
    const { data, error } = await client
      .from(TABLE)
      .select("*")
      .eq("pinned", true)
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Supabase getPinned failed: ${error.message}`);
    return (data as Row[]).map(rowToEntry);
  }

  async health() {
    try {
      const client = getClient();
      const { count, error } = await client
        .from(TABLE)
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return { ok: true, name: "supabase", detail: `${count ?? 0} entries` };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, name: "supabase", detail: message };
    }
  }
}
