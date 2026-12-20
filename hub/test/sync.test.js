import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker/index.js";
import { cleanupSync, LIMITS, EXPIRE_DAYS } from "../worker/sync.js";
import { fakeD1 } from "./fixtures/fake-d1.js";
import { emptyDoc, normalizeSyncCode } from "../public/js/sync-merge.js";

const call = (env, method, path, body, ip = "1.1.1.1") => worker.fetch(new Request(`https://angelio.org${path}`, {
  method, headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: body === undefined ? undefined : JSON.stringify(body),
}), env).then(async (r) => ({ status: r.status, cache: r.headers.get("cache-control"), body: await r.json() }));
const doc = (keys, profile = {}) => ({ v: 1, profile, keys });
const grammar = (stars, t = 10) => ({ "grammar:v1": { v: JSON.stringify({ levels: { s1: { plays: 1, done: 1, stars } } }), t } });

test("new → post merges into the stored doc → get → delete", async () => {
  const env = { SYNC: fakeD1() };
  const made = await call(env, "POST", "/api/sync/new");
  assert.equal(made.status, 200); assert.equal(made.cache, "no-store");
  const code = made.body.code; assert.equal(normalizeSyncCode(code), code);
  const empty = await call(env, "GET", `/api/sync/${code}`);
  assert.deepEqual(empty.body, { doc: emptyDoc(), rev: 0 });

  const p1 = await call(env, "POST", `/api/sync/${code}`, { doc: doc(grammar(1)), rev: 0 });
  assert.equal(p1.status, 200); assert.equal(p1.body.rev, 1);
  const p2 = await call(env, "POST", `/api/sync/${code.toLowerCase()}`, { doc: doc(grammar(3, 5)), rev: 1 }); // other device, typed in lower case
  assert.equal(p2.body.rev, 2);
  assert.equal(JSON.parse(p2.body.doc.keys["grammar:v1"].v).levels.s1.stars, 3);
  const same = await call(env, "POST", `/api/sync/${code}`, { doc: doc(grammar(3, 5)), rev: 2 }); // nothing new: rev stays
  assert.equal(same.body.rev, 2);
  assert.deepEqual((await call(env, "GET", `/api/sync/${code}`)).body, { doc: p2.body.doc, rev: 2 });

  assert.deepEqual((await call(env, "DELETE", `/api/sync/${code}`)).body, { ok: true });
  assert.equal((await call(env, "GET", `/api/sync/${code}`)).status, 404);
  assert.equal((await call(env, "DELETE", `/api/sync/${code}`)).status, 404);
});

test("the table holds only a hash of the code, and nothing but kid data", async () => {
  const env = { SYNC: fakeD1() };
  const { body: { code } } = await call(env, "POST", "/api/sync/new");
  await call(env, "POST", `/api/sync/${code}`, { doc: doc(grammar(2), { face: { v: "🦁", t: 1 } }), rev: 0 });
  const rows = env.SYNC.db.prepare("SELECT * FROM kids").all();
  assert.equal(rows.length, 1);
  assert.match(rows[0].id, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(rows).includes(code) && !JSON.stringify(rows).includes(code.split("-")[1]));
  assert.ok(!env.SYNC.db.prepare("SELECT group_concat(k) AS k FROM hits").get().k?.includes("1.1.1.1")); // addresses are hashed
});

test("unknown or malformed codes get a kind 404; other methods 405; no D1 → 503", async () => {
  const env = { SYNC: fakeD1() };
  for (const c of ["BEAR-AAAA-BBBB", "nope", "BEAR-7K4M-2QX"]) {
    const r = await call(env, "GET", `/api/sync/${c}`);
    assert.equal(r.status, 404); assert.match(r.body.error, /didn't work/);
  }
  assert.equal((await call(env, "POST", "/api/sync/BEAR-AAAA-BBBB", { doc: doc({}) })).status, 404);
  assert.equal((await call(env, "PUT", "/api/sync/BEAR-AAAA-BBBB", {})).status, 405);
  assert.equal((await call({}, "POST", "/api/sync/new")).status, 503);
});

test("validation: bad keys, non-strings, too many keys, too big are refused with a kind 400/413; times are capped", async () => {
  const env = { SYNC: fakeD1() };
  const { body: { code } } = await call(env, "POST", "/api/sync/new");
  const post = (d) => call(env, "POST", `/api/sync/${code}`, { doc: d });
  for (const keys of [{ "angelio:voice": { v: "x", t: 1 } }, { "angelio:code": { v: "x", t: 1 } }, { "grammar:v1": { v: 5, t: 1 } }, { "grammar:v1": "x" }]) {
    const r = await post(doc(keys)); assert.equal(r.status, 400, JSON.stringify(keys)); assert.ok(r.body.error);
  }
  assert.equal((await post(doc(Object.fromEntries(Array.from({ length: 201 }, (_, i) => [`a${i}:v1`, { v: "{}", t: 1 }]))))).status, 400);
  assert.equal((await post(doc({ "a:v1": { v: "x".repeat(1024 * 1024 + 5), t: 1 } }))).status, 400);
  assert.equal((await post({ nope: 1 })).status, 400);
  const far = await post(doc({ "angelio:world": { v: "{}", t: 9e15 } }));
  assert.ok(far.body.doc.keys["angelio:world"].t < Date.now() + 11 * 60 * 1000);
  const huge = await call(env, "POST", `/api/sync/${code}`, { doc: doc({}), pad: "x".repeat(2 * 1024 * 1024) });
  assert.equal(huge.status, 413);
});

test("rate limits per address: 20 new codes, 120 writes and 300 reads an hour; another address is unaffected", async () => {
  const env = { SYNC: fakeD1() };
  for (let i = 0; i < LIMITS.create; i++) assert.equal((await call(env, "POST", "/api/sync/new", undefined, "9.9.9.9")).status, 200);
  const over = await call(env, "POST", "/api/sync/new", undefined, "9.9.9.9");
  assert.equal(over.status, 429); assert.match(over.body.error, /wait/);
  assert.equal((await call(env, "POST", "/api/sync/new", undefined, "8.8.8.8")).status, 200);
  const { body: { code } } = await call(env, "POST", "/api/sync/new", undefined, "7.7.7.7");
  for (let i = 0; i < LIMITS.write; i++) assert.equal((await call(env, "POST", `/api/sync/${code}`, { doc: doc({}) }, "7.7.7.7")).status, 200);
  assert.equal((await call(env, "POST", `/api/sync/${code}`, { doc: doc({}) }, "7.7.7.7")).status, 429);
  assert.equal((await call(env, "GET", `/api/sync/${code}`, undefined, "7.7.7.7")).status, 200); // reads count apart
});

test("cleanup deletes documents idle for 365 days (and old rate rows), keeps the rest", async () => {
  const env = { SYNC: fakeD1() };
  const now = Date.now(), day = 86_400_000;
  const ins = env.SYNC.db.prepare("INSERT INTO kids (id, doc, rev, updated) VALUES (?, '{}', 1, ?)");
  ins.run("old", now - (EXPIRE_DAYS + 1) * day); ins.run("edge", now - (EXPIRE_DAYS - 1) * day); ins.run("new", now);
  env.SYNC.db.prepare("INSERT INTO hits (k, n, win) VALUES ('a', 1, ?), ('b', 1, ?)").run(Math.floor(now / 3_600_000) - 5, Math.floor(now / 3_600_000));
  assert.equal(await cleanupSync(env, now), 1);
  assert.deepEqual(env.SYNC.db.prepare("SELECT id FROM kids ORDER BY id").all().map((r) => r.id), ["edge", "new"]);
  assert.deepEqual(env.SYNC.db.prepare("SELECT k FROM hits").all().map((r) => r.k), ["b"]);
  assert.equal(await cleanupSync({}, now), 0);
});

test("a posting that keeps a row alive refreshes `updated` once it is a day old", async () => {
  const env = { SYNC: fakeD1() };
  const { body: { code } } = await call(env, "POST", "/api/sync/new");
  env.SYNC.db.prepare("UPDATE kids SET updated = ?").run(Date.now() - 100 * 86_400_000);
  await call(env, "POST", `/api/sync/${code}`, { doc: doc({}) });
  assert.ok(Date.now() - env.SYNC.db.prepare("SELECT updated FROM kids").get().updated < 60_000);
});

test("the cron handler runs the cleanup, wrangler binds SYNC, and the hub copies of the kit files match", async () => {
  const idx = readFileSync(new URL("../worker/index.js", import.meta.url), "utf8");
  assert.match(idx, /cleanupSync\(env\)/);
  const cfg = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  assert.match(cfg, /"binding": "SYNC"/); assert.match(cfg, /angelio-sync/);
  for (const f of ["sync-merge.js", "sync.js"]) assert.equal(readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8"), readFileSync(new URL(`../../kit/${f}`, import.meta.url), "utf8"));
});

test("a broken % in the sync code is a 400, not a 500", async () => {
  const r = await call({ SYNC: { prepare: () => { throw new Error("no db"); } } }, "GET", "/api/sync/%E0%A4%A");
  assert.equal(r.status, 400);
});
