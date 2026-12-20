// Optional kid sync (kit/sync.js is the browser side). One JSON document per sync code, in the D1 database `angelio-sync`
// (binding SYNC; migrations/0001_sync.sql). No accounts, no passwords, no names: only a kid's saves, face, color and grade.
//   POST   /api/sync/new          → { code }                 a fresh code and an empty document
//   POST   /api/sync/<CODE>       { doc, rev } → { doc, rev }  merged INTO the stored document (kit/sync-merge.js, same merge as the client)
//   GET    /api/sync/<CODE>       → { doc, rev }
//   DELETE /api/sync/<CODE>       → { ok: true }             erase it ("unlink and erase")
// The row id is the SHA-256 of the canonical code (BEAR-7K4M-2QXH), never the code itself; nothing is logged. A row not
// updated for 365 days is deleted by the nightly cron (cleanupSync). Per-address limits live in the `hits` table (address
// hashed, rows gone after ~2 hours). Everything is `no-store`.
import { mergeDocs, cleanDoc, emptyDoc, canon, docBytes, normalizeSyncCode, newSyncCode, MAX_DOC_BYTES } from "../public/js/sync-merge.js";

export const EXPIRE_DAYS = 365;
const DAY = 86_400_000, HOUR = 3_600_000;
export const LIMITS = { create: 20, write: 120, read: 300 }; // per address per hour
const NOT_FOUND = "That sync code didn't work. Check the letters and try again.";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const sha256 = async (text) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Count this request for its address in the current hour; true when over the limit. */
async function tooMany(env, request, kind, now) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const win = Math.floor(now / HOUR);
  const row = await env.SYNC.prepare("INSERT INTO hits (k, n, win) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n")
    .bind(`${kind}:${(await sha256(ip)).slice(0, 24)}:${win}`, win).first();
  return (row?.n ?? 1) > LIMITS[kind];
}

export async function syncApi(request, url, env, now = Date.now()) {
  if (!env.SYNC) return json({ error: "Syncing isn't set up yet." }, 503);
  const slow = () => json({ error: "That's a lot of tries. Please wait a little and try again." }, 429);
  const m = url.pathname.match(/^\/api\/sync\/([^/]+)$/);
  if (!m) return json({ error: "not found" }, 404);

  if (m[1] === "new") {
    if (request.method !== "POST") return json({ error: "not found" }, 405);
    if (await tooMany(env, request, "create", now)) return slow();
    const doc = canon(emptyDoc());
    for (let i = 0; i < 5; i++) {
      const code = newSyncCode();
      const r = await env.SYNC.prepare("INSERT OR IGNORE INTO kids (id, doc, rev, updated) VALUES (?, ?, 0, ?)").bind(await sha256(code), doc, now).run();
      if (r.meta?.changes) return json({ code });
    }
    return json({ error: "Please try again." }, 503);
  }

  let rawCode;
  try { rawCode = decodeURIComponent(m[1]); } catch { return json({ error: NOT_FOUND }, 400); }
  const code = normalizeSyncCode(rawCode);
  const method = request.method;
  if (!["GET", "POST", "DELETE"].includes(method)) return json({ error: "not found" }, 405);
  if (await tooMany(env, request, method === "GET" ? "read" : "write", now)) return slow();
  if (!code) return json({ error: NOT_FOUND }, 404);
  const id = await sha256(code);
  const load = () => env.SYNC.prepare("SELECT doc, rev, updated FROM kids WHERE id = ?").bind(id).first();
  const parseDoc = (s) => { try { return JSON.parse(s); } catch { return emptyDoc(); } };

  if (method === "GET") {
    const row = await load();
    return row ? json({ doc: parseDoc(row.doc), rev: row.rev }) : json({ error: NOT_FOUND }, 404);
  }
  if (method === "DELETE") {
    const r = await env.SYNC.prepare("DELETE FROM kids WHERE id = ?").bind(id).run();
    return r.meta?.changes ? json({ ok: true }) : json({ error: NOT_FOUND }, 404);
  }

  // POST: merge the posted document into the stored one.
  const text = await request.text();
  if (text.length > MAX_DOC_BYTES * 1.5) return json({ error: "That's too much to sync at once." }, 413);
  let body = null;
  try { body = JSON.parse(text); } catch { /* checked below */ }
  const posted = cleanDoc(body?.doc, now);
  if (!posted.ok) return json({ error: posted.error }, 400);
  for (let attempt = 0; attempt < 4; attempt++) {
    const row = await load();
    if (!row) return json({ error: NOT_FOUND }, 404);
    const stored = parseDoc(row.doc);
    const merged = mergeDocs(stored, posted.value);
    if (docBytes(merged) > MAX_DOC_BYTES) return json({ error: "That's too much to sync at once." }, 413);
    const text2 = canon(merged);
    if (text2 === canon(mergeDocs(stored, emptyDoc()))) { // nothing new: only keep the row fresh (once a day is enough)
      if (now - row.updated > DAY) await env.SYNC.prepare("UPDATE kids SET updated = ? WHERE id = ?").bind(now, id).run();
      return json({ doc: merged, rev: row.rev });
    }
    const r = await env.SYNC.prepare("UPDATE kids SET doc = ?, rev = ?, updated = ? WHERE id = ? AND rev = ?").bind(text2, row.rev + 1, now, id, row.rev).run();
    if (r.meta?.changes) return json({ doc: merged, rev: row.rev + 1 });
  }
  return json({ error: "Please try again." }, 503); // someone else kept writing at the same moment
}

/** Nightly: delete documents not updated for 365 days, and old rate-limit rows. Returns how many documents went. */
export async function cleanupSync(env, now = Date.now()) {
  if (!env.SYNC) return 0;
  const r = await env.SYNC.prepare("DELETE FROM kids WHERE updated < ?").bind(now - EXPIRE_DAYS * DAY).run();
  await env.SYNC.prepare("DELETE FROM hits WHERE win < ?").bind(Math.floor(now / HOUR) - 2).run();
  return r.meta?.changes ?? 0;
}
