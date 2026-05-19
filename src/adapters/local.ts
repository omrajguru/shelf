import { nanoid } from "nanoid";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import type { Entry, EntryPatch, RawEntry, StorageAdapter } from "@/adapters/types";

// Lazy-loaded constructor for node:sqlite's DatabaseSync.
//
// node:sqlite is a Node 22.5+ built-in. Importing it at module top-level would
// crash on runtimes that don't ship it (e.g. some Vercel function runtimes),
// which would break the entire app even when the user is using the Supabase
// adapter. We defer the load until LocalAdapter is actually instantiated.
type DatabaseSyncCtor = new (filename: string) => DatabaseSyncType;
let DatabaseSync: DatabaseSyncCtor | null = null;

const loadDatabaseSync = (): DatabaseSyncCtor => {
  if (DatabaseSync) return DatabaseSync;
  try {
    // Use the Node-only `module.createRequire` to keep this load truly lazy:
    // bundlers that try to statically resolve a top-level `require` won't
    // touch it, so the local adapter file stays importable on runtimes that
    // don't ship node:sqlite (e.g. some serverless envs).
    const { createRequire } = require("node:module") as typeof import("node:module");
    const nodeRequire = createRequire(__filename);
    const sqlite = nodeRequire("node:sqlite") as typeof import("node:sqlite");
    DatabaseSync = sqlite.DatabaseSync as unknown as DatabaseSyncCtor;
    return DatabaseSync;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      "LocalAdapter could not load node:sqlite. This requires Node 22.5+. " +
        "If you're on a serverless platform (e.g. Vercel), set SHELF_STORAGE_ADAPTER=supabase. " +
        `Underlying error: ${message}`,
    );
  }
};

type Row = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  source: string | null;
  pinned: number;
  rule: number;
};

const rowToEntry = (row: Row): Entry => ({
  id: row.id,
  content: row.content,
  created_at: row.created_at,
  updated_at: row.updated_at,
  source: row.source ?? undefined,
  pinned: row.pinned === 1,
  rule: row.rule === 1,
});

const DEFAULT_DB_PATH = "./shelf.db";

let cachedDb: DatabaseSyncType | null = null;

const openDb = (): DatabaseSyncType => {
  if (cachedDb) return cachedDb;
  const Ctor = loadDatabaseSync();
  const raw = process.env.SHELF_LOCAL_DB_PATH || DEFAULT_DB_PATH;
  const abs = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);
  const db = new Ctor(abs);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");
  initSchema(db);
  cachedDb = db;
  return db;
};

const initSchema = (db: DatabaseSyncType) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id          TEXT PRIMARY KEY,
      content     TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      source      TEXT,
      pinned      INTEGER NOT NULL DEFAULT 0,
      rule        INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS entries_created_idx ON entries(created_at DESC);
    CREATE INDEX IF NOT EXISTS entries_pinned_idx ON entries(pinned);
    CREATE INDEX IF NOT EXISTS entries_rule_idx ON entries(rule);

    CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
      content,
      source,
      content='entries',
      content_rowid='rowid',
      tokenize='unicode61'
    );

    CREATE TRIGGER IF NOT EXISTS entries_ai AFTER INSERT ON entries BEGIN
      INSERT INTO entries_fts(rowid, content, source)
      VALUES (new.rowid, new.content, COALESCE(new.source, ''));
    END;

    CREATE TRIGGER IF NOT EXISTS entries_ad AFTER DELETE ON entries BEGIN
      INSERT INTO entries_fts(entries_fts, rowid, content, source)
      VALUES ('delete', old.rowid, old.content, COALESCE(old.source, ''));
    END;

    CREATE TRIGGER IF NOT EXISTS entries_au AFTER UPDATE ON entries BEGIN
      INSERT INTO entries_fts(entries_fts, rowid, content, source)
      VALUES ('delete', old.rowid, old.content, COALESCE(old.source, ''));
      INSERT INTO entries_fts(rowid, content, source)
      VALUES (new.rowid, new.content, COALESCE(new.source, ''));
    END;
  `);
};

const sanitizeFtsQuery = (raw: string): string => {
  const tokens = raw
    .toLowerCase()
    .replace(/["'`]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9_]/gi, ""))
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return "";
  return tokens.map((t) => `${t}*`).join(" OR ");
};

export class LocalAdapter implements StorageAdapter {
  async save(raw: RawEntry): Promise<Entry> {
    const db = openDb();
    const now = new Date().toISOString();
    const id = nanoid();
    db.prepare(
      `INSERT INTO entries (id, content, created_at, updated_at, source, pinned, rule)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, raw.content, now, now, raw.source ?? null, raw.pinned ? 1 : 0, raw.rule ? 1 : 0);
    const row = db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as Row;
    return rowToEntry(row);
  }

  async search(query: string, limit = 8): Promise<Entry[]> {
    const db = openDb();
    const ftsQuery = sanitizeFtsQuery(query);
    if (!ftsQuery) return [];
    try {
      const rows = db
        .prepare(
          `SELECT entries.*
           FROM entries_fts
           JOIN entries ON entries.rowid = entries_fts.rowid
           WHERE entries_fts MATCH ?
           ORDER BY rank
           LIMIT ?`,
        )
        .all(ftsQuery, limit) as Row[];
      return rows.map(rowToEntry);
    } catch (error) {
      console.error("[LocalAdapter] FTS search failed, falling back to LIKE:", error);
      const like = `%${query.replace(/[%_]/g, "")}%`;
      const rows = db
        .prepare(
          `SELECT * FROM entries
           WHERE content LIKE ? OR COALESCE(source, '') LIKE ?
           ORDER BY created_at DESC
           LIMIT ?`,
        )
        .all(like, like, limit) as Row[];
      return rows.map(rowToEntry);
    }
  }

  async list(limit = 50, offset = 0): Promise<Entry[]> {
    const db = openDb();
    const rows = db
      .prepare(
        `SELECT * FROM entries
         ORDER BY pinned DESC, created_at DESC
         LIMIT ? OFFSET ?`,
      )
      .all(limit, offset) as Row[];
    return rows.map(rowToEntry);
  }

  async get(id: string): Promise<Entry | null> {
    const db = openDb();
    const row = db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as Row | undefined;
    return row ? rowToEntry(row) : null;
  }

  async update(id: string, patch: EntryPatch): Promise<Entry> {
    const db = openDb();
    const existing = db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as Row | undefined;
    if (!existing) throw new Error(`Entry ${id} not found`);
    const now = new Date().toISOString();
    const next = {
      content: patch.content ?? existing.content,
      source: patch.source === undefined ? existing.source : patch.source ?? null,
      pinned: (patch.pinned === undefined ? existing.pinned : patch.pinned ? 1 : 0),
      rule: (patch.rule === undefined ? existing.rule : patch.rule ? 1 : 0),
    };
    db.prepare(
      `UPDATE entries
       SET content = ?, source = ?, pinned = ?, rule = ?, updated_at = ?
       WHERE id = ?`,
    ).run(next.content, next.source, next.pinned, next.rule, now, id);
    const row = db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as Row;
    return rowToEntry(row);
  }

  async delete(id: string): Promise<void> {
    const db = openDb();
    db.prepare("DELETE FROM entries WHERE id = ?").run(id);
  }

  async getRules(): Promise<Entry[]> {
    const db = openDb();
    const rows = db
      .prepare("SELECT * FROM entries WHERE rule = 1 ORDER BY created_at ASC")
      .all() as Row[];
    return rows.map(rowToEntry);
  }

  async getPinned(): Promise<Entry[]> {
    const db = openDb();
    const rows = db
      .prepare("SELECT * FROM entries WHERE pinned = 1 ORDER BY created_at DESC")
      .all() as Row[];
    return rows.map(rowToEntry);
  }

  async health() {
    try {
      const db = openDb();
      const row = db.prepare("SELECT COUNT(*) as n FROM entries").get() as { n: number | bigint };
      const count = typeof row.n === "bigint" ? Number(row.n) : row.n;
      return { ok: true, name: "local", detail: `${count} entries` };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, name: "local", detail: message };
    }
  }
}
