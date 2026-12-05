import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import { fakeD1 } from "./fixtures/fake-d1.js";
import { syncNow, createCode, linkKid, unlinkKid, applyPendingSync, noteChange } from "../public/js/sync.js";
import { addKid, kidsState, activeKid, exportKid, KIDS_KEY, STASH_PREFIX } from "../public/js/kids.js";
import { bellsEarn, bellsSpend, deviceId } from "../public/js/sync-merge.js";
import { awardBells } from "../../kit/stickers.js";
import { openPrizeBox, loadDiorama, loadBells } from "../public/games/diorama/store.js";

const fakeStore = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, m }; };
const rig = () => {
  const env = { SYNC: fakeD1() }, sent = [];
  const fetchTo = (failing = { on: false }) => async (path, init) => {
    if (failing.on) throw new TypeError("offline");
    sent.push(String(init?.body ?? ""));
    const r = await worker.fetch(new Request(`https://angelio.org${path}`, { ...init, headers: { ...(init?.headers ?? {}), "cf-connecting-ip": "5.5.5.5" } }), env);
    return r;
  };
  return { env, sent, fetchTo };
};
const sleep = async () => {};
const save = (levels, extra = {}) => JSON.stringify({ settings: { readAloud: true }, levels, ...extra });
const bellsOf = (s) => JSON.parse(s.getItem("angelio:bells")).bells;
const level = (s, id) => JSON.parse(s.getItem("grammar:v1")).levels[id];

test("two devices: earn, spend, sync twice both ways → identical, balance right, no name sent", async () => {
  const { env, sent, fetchTo } = rig();
  const A = fakeStore(), B = fakeStore();
  const offlineB = { on: false };
  const fa = fetchTo(), fb = fetchTo(offlineB);

  // device A: a kid named Mia with progress, a sticker and 100 bells
  A.setItem("grammar:v1", save({ s1: { plays: 2, done: 2, stars: 3 } }));
  A.setItem("angelio:stickers", JSON.stringify({ "grammar/s1": { e: "🦄", big: true, t: 5 } }));
  awardBells(60, A); awardBells(40, A);
  addKid(A, { name: "Mia", face: "🦁", grade: "2" });
  const code = await createCode(null, { store: A, fetch: fa, sleep });
  assert.match(code, /^[A-Z]+-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(kidsState(A).list[0].sync.code, code);

  // device B: its own saves for the same kid, 25 bells, links with the code
  B.setItem("grammar:v1", save({ s2: { plays: 1, done: 1, stars: 2 } }));
  B.setItem("angelio:stickers", JSON.stringify({ "grammar/s2": { e: "🐻", big: false, t: 9 } }));
  awardBells(25, B);
  addKid(B, { name: "Mia on the iPad" });
  const r = await linkKid(null, code.toLowerCase(), { store: B, fetch: fb, sleep });
  assert.equal(r.ok, true); assert.equal(r.pending, true);
  assert.equal(bellsOf(B), 25, "never mid-game: the playing kid's saves wait for the next open");
  assert.equal(applyPendingSync(B), true);
  assert.equal(bellsOf(B), 125); assert.equal(level(B, "s1").stars, 3); assert.equal(level(B, "s2").stars, 2);
  assert.equal(applyPendingSync(B), false, "applied once");
  assert.equal(activeKid(B).grade, "2"); assert.equal(activeKid(B).name, "Mia on the iPad");

  // both offline: A earns 30 more and a better score; B opens a prize box (a late one: spends 75) and plays s2 again
  awardBells(30, A);
  A.setItem("grammar:v1", save({ s1: { plays: 3, done: 3, stars: 3 } }));
  globalThis.localStorage = B;
  try {
    const spend = openPrizeBox(loadBells(B), { ...loadDiorama(B), welcomeClaimed: true, opened: 19 }, () => 0.5);
    assert.equal(spend.ok, true);
    B.setItem("angelio:bells", JSON.stringify(spend.bells));
  } finally { delete globalThis.localStorage; }
  assert.equal(bellsOf(B), 50);
  B.setItem("grammar:v1", save({ s1: { plays: 2, done: 2, stars: 3 }, s2: { plays: 4, done: 4, stars: 3 } }));
  offlineB.on = true;
  assert.deepEqual(await syncNow(null, { store: B, fetch: fb, sleep }), { ok: false, offline: true });
  assert.equal(bellsOf(B), 50, "offline changes nothing");
  offlineB.on = false;

  for (let i = 0; i < 2; i++) {
    for (const [s, f] of [[A, fa], [B, fb]]) { assert.equal((await syncNow(null, { store: s, fetch: f, sleep })).ok, true); applyPendingSync(s); }
  }
  // 100 + 25 + 30 earned, 75 spent
  for (const s of [A, B]) { assert.equal(bellsOf(s), 80); assert.equal(level(s, "s1").plays, 3); assert.equal(level(s, "s2").stars, 3); }
  for (const k of ["grammar:v1", "angelio:bells", "angelio:stickers"]) assert.equal(A.getItem(k), B.getItem(k), k);
  assert.deepEqual(Object.keys(JSON.parse(A.getItem("angelio:stickers"))).sort(), ["grammar/s1", "grammar/s2"]);
  assert.equal(JSON.parse(A.getItem("angelio:bells")).earned, 155);
  // syncing again changes nothing, and the bells don't grow
  const before = A.getItem("angelio:bells");
  for (let i = 0; i < 3; i++) { await syncNow(null, { store: A, fetch: fa, sleep }); await syncNow(null, { store: B, fetch: fb, sleep }); applyPendingSync(A); applyPendingSync(B); }
  assert.equal(A.getItem("angelio:bells"), before); assert.equal(bellsOf(B), 80);
  // the kid's name never left either device, and no device key travelled
  assert.ok(!sent.some((b) => /Mia/.test(b)));
  assert.ok(!sent.some((b) => /angelio:(voice|code|device|sync)/.test(b)));
  assert.match(sent.find((b) => b.includes("angelio:bells")), /\\"l\\":/);
  assert.notEqual(deviceId(A), deviceId(B));
});

test("a kid who isn't playing is written to their stash at once", async () => {
  const { fetchTo } = rig();
  const A = fakeStore(), B = fakeStore(), f = fetchTo();
  A.setItem("grammar:v1", save({ s1: { plays: 1, done: 1, stars: 2 } }));
  addKid(A, { name: "Mia" });
  const code = await createCode(null, { store: A, fetch: f, sleep });
  // B has two kids; the linked one is the second, so it sits in a stash
  B.setItem("grammar:v1", save({ x: { plays: 1, done: 1, stars: 1 } }));
  addKid(B, { name: "Ben" });
  const second = addKid(B, { name: "Mia" });
  await linkKid(second.id, code, { store: B, fetch: f, sleep });
  const stash = JSON.parse(B.getItem(STASH_PREFIX + second.id)).data;
  assert.equal(JSON.parse(stash["grammar:v1"]).levels.s1.stars, 2);
  assert.equal(JSON.parse(B.getItem("grammar:v1")).levels.x.stars, 1, "the playing kid's saves are untouched");
});

test("link errors, unlink and erase, a deleted code, rate limiting and bad replies never throw into the page", async () => {
  const { env, fetchTo } = rig();
  const A = fakeStore(), f = fetchTo();
  addKid(A, { name: "Mia" });
  await assert.rejects(linkKid(null, "not a code", { store: A, fetch: f }), (e) => e.kind === "bad-code");
  await assert.rejects(linkKid(null, "BEAR-AAAA-BBBB", { store: A, fetch: f }), (e) => e.kind === "unknown-code");
  await assert.rejects(linkKid(null, "BEAR-AAAA-BBBB", { store: A, fetch: async () => { throw new Error("x"); } }), (e) => e.kind === "offline");
  assert.equal(kidsState(A).list[0].sync, undefined);
  assert.deepEqual(await syncNow(null, { store: A, fetch: f }), { ok: false, error: "not-linked" });
  const code = await createCode(null, { store: A, fetch: f, sleep });
  assert.equal(await unlinkKid(null, { store: A, fetch: f, erase: true }), true);
  assert.equal(kidsState(A).list[0].sync, undefined);
  assert.equal(env.SYNC.db.prepare("SELECT count(*) AS n FROM kids").get().n, 0);
  assert.equal(await unlinkKid(null, { store: A, fetch: f }), false);
  // a code erased elsewhere: sync reports it, keeps the data, never throws
  const c2 = await createCode(null, { store: A, fetch: f, sleep });
  env.SYNC.db.exec("DELETE FROM kids");
  A.setItem("grammar:v1", save({ s1: { plays: 1, done: 1, stars: 1 } }));
  assert.deepEqual(await syncNow(null, { store: A, fetch: f, sleep }), { ok: false, error: "unknown-code" });
  assert.equal(JSON.parse(A.getItem("grammar:v1")).levels.s1.stars, 1); assert.ok(c2);
  assert.equal((await syncNow(null, { store: A, fetch: async () => new Response("{}", { status: 429 }), sleep })).error, "slow-down");
  assert.equal((await syncNow(null, { store: A, fetch: async () => new Response("nope", { status: 200 }), sleep })).ok, false);
  // a server that keeps failing: retried with backoff, then reported offline
  const waits = []; let tries = 0;
  const flaky = async () => { tries++; return new Response("{}", { status: 503 }); };
  assert.deepEqual(await syncNow(null, { store: A, fetch: flaky, sleep: async (ms) => waits.push(ms) }), { ok: false, offline: true });
  assert.equal(tries, 4); assert.deepEqual(waits, [1000, 4000, 15000]);
});

test("noteChange does nothing for a kid who isn't linked", () => {
  const A = fakeStore();
  addKid(A, { name: "Mia" });
  noteChange({ store: A }); // would leave a pending timer if it armed; the test ends promptly only if it did not
});

test("parked merges don't make the old saves look new: both devices end identical even when times tie", async () => {
  const { fetchTo } = rig();
  const A = fakeStore(), B = fakeStore(), f = fetchTo(), o = (store) => ({ store, fetch: f, sleep, now: () => 5000 }); // every time ties
  A.setItem("grammar:v1", JSON.stringify({ settings: { readAloud: true }, levels: { s1: { plays: 1, done: 1, stars: 1 } } }));
  addKid(A, { name: "Mia" });
  const code = await createCode(null, o(A));
  B.setItem("grammar:v1", JSON.stringify({ levels: { s2: { plays: 1, done: 1, stars: 2 } } }));
  addKid(B, { name: "Mia" });
  await linkKid(null, code, o(B)); applyPendingSync(B);
  for (let i = 0; i < 3; i++) for (const s of [A, B]) { await syncNow(null, o(s)); applyPendingSync(s); }
  assert.equal(A.getItem("grammar:v1"), B.getItem("grammar:v1"));
  assert.equal(level(A, "s1").stars, 1); assert.equal(level(A, "s2").stars, 2);
});
