// A real SQLite (node:sqlite) wearing the bits of Cloudflare's D1 API that worker/sync.js uses, with the real migration applied.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function fakeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../../migrations/0001_sync.sql", import.meta.url), "utf8"));
  const prepare = (sql) => ({
    bind: (...a) => ({
      first: async () => db.prepare(sql).get(...a) ?? null,
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...a).changes) } }),
      all: async () => ({ results: db.prepare(sql).all(...a) }),
    }),
  });
  return { prepare, db };
}
