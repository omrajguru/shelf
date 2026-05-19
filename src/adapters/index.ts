import { AwsAdapter } from "@/adapters/aws";
import { LocalAdapter } from "@/adapters/local";
import { SupabaseAdapter } from "@/adapters/supabase";
import type { AdapterName, StorageAdapter } from "@/adapters/types";

let cached: StorageAdapter | null = null;

const resolveName = (): AdapterName => {
  const raw = (process.env.SHELF_STORAGE_ADAPTER || "local").toLowerCase();
  if (raw === "supabase" || raw === "aws" || raw === "local") return raw;
  console.error(`[adapters] unknown SHELF_STORAGE_ADAPTER="${raw}", falling back to "local"`);
  return "local";
};

const build = (name: AdapterName): StorageAdapter => {
  switch (name) {
    case "supabase":
      return new SupabaseAdapter();
    case "aws":
      return new AwsAdapter();
    case "local":
    default:
      return new LocalAdapter();
  }
};

export const getAdapter = (): StorageAdapter => {
  if (cached) return cached;
  cached = build(resolveName());
  return cached;
};

export const getAdapterName = (): AdapterName => resolveName();

export type { AdapterName, Entry, EntryPatch, RawEntry, StorageAdapter } from "@/adapters/types";
