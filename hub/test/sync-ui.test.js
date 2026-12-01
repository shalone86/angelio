import { test } from "node:test";
import assert from "node:assert/strict";
import { timeAgo, syncStatus, codeParts, parseCodeInput, assembleCode, kidLinkedTo, hasKidSaves, startOverSynced, isFinalWord, sayChar } from "../public/js/sync-ui.js";
import { addKid, removeKid, setKidSync, kidsState, syncKeysOf } from "../public/js/kids.js";
import { hasPendingSync } from "../public/js/sync.js";
import { isHomeHash } from "../../kit/sync-banner.js";
import fs from "node:fs";

const fakeStore = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, m }; };
const CODE = "BEAR-7K4M-2QXH";

test("the hub's copy of sync-ui.js is identical to the kit's master (npm run kit-sync)", () => {
  assert.equal(fs.readFileSync(new URL("../public/js/sync-ui.js", import.meta.url), "utf8"), fs.readFileSync(new URL("../../kit/sync-ui.js", import.meta.url), "utf8"));
});

test("time ago, in plain words", () => {
  const now = 1_000_000_000_000;
  assert.equal(timeAgo(now - 5_000, now), "just now");
  assert.equal(timeAgo(now - 60_000, now), "a minute ago");
  assert.equal(timeAgo(now - 5 * 60_000, now), "5 minutes ago");
  assert.equal(timeAgo(now - 3_600_000, now), "an hour ago");
  assert.equal(timeAgo(now - 5 * 3_600_000, now), "5 hours ago");
  assert.equal(timeAgo(now - 86_400_000, now), "yesterday");
  assert.equal(timeAgo(now - 3 * 86_400_000, now), "3 days ago");
});

test("status words come from syncNow's result", () => {
  const now = 1_000_000_000_000;
  assert.deepEqual(syncStatus({ ok: true }, { last: now - 120_000 }, now), { kind: "ok", text: "Synced ✓ 2 minutes ago", good: true });
  assert.equal(syncStatus({ ok: false, offline: true }, {}, now).text, "Offline, will sync later");
  assert.equal(syncStatus({ ok: false, error: "unknown-code" }, {}, now).text, "Code not found");
  assert.equal(syncStatus({ ok: false, error: "slow-down" }, {}, now).text, "Too many tries, wait a bit");
  assert.equal(syncStatus({ ok: false, error: "refused" }, {}, now).kind, "error");
  assert.equal(syncStatus({ ok: false, error: "failed" }, {}, now).good, false);
  // nothing run yet: what this device stored
  assert.equal(syncStatus(null, { last: now - 3 * 3_600_000 }, now).text, "Synced ✓ 3 hours ago");
  assert.equal(syncStatus(null, { error: "unknown-code" }, now).kind, "notfound");
  assert.equal(syncStatus(null, {}, now).kind, "never");
});

test("code boxes: forgiving typing and pasting", () => {
  assert.deepEqual(codeParts(CODE), ["BEAR", "7K4M", "2QXH"]);
  for (const t of ["BEAR-7K4M-2QXH", " bear 7k4m 2qxh ", "bear7k4m2qxh", "Bear - 7K4M - 2QXH\n", "BEAR_7K4M_2QXH"]) {
    const p = parseCodeInput(t);
    assert.equal(p.word, "BEAR");
    assert.deepEqual(p.chars, [..."7K4M2QXH"]);
    assert.equal(assembleCode(p.word, p.chars), CODE);
  }
  // part of a code, characters only, junk
  assert.deepEqual(parseCodeInput("7k4m").chars, [..."7K4M"]);
  assert.equal(parseCodeInput("7k4m").word, "");
  assert.deepEqual(parseCodeInput("bear 7k").chars, ["7", "K"]);
  assert.deepEqual(parseCodeInput("hello!").chars.length >= 0, true);
  // letters that are not in the alphabet (0 1 I L O U) are dropped, and an incomplete code never assembles
  assert.deepEqual(parseCodeInput("BEAR 0OIL7K4M").chars, [..."7K4M"]);
  assert.equal(assembleCode("BEAR", [..."7K4M2QX"]), "");
  assert.equal(assembleCode("CHAIR", [..."7K4M2QXH"]), "");
  assert.equal(assembleCode("", []), "");
  assert.equal(isFinalWord("BEAR"), true);
  assert.equal(isFinalWord("BEARS"), false);
  assert.equal(sayChar("7"), "seven");
  assert.equal(sayChar("K"), "kay");
});

test("a code already linked on this device is found, however it is typed", () => {
  const s = fakeStore();
  const mia = addKid(s, { name: "Mia" });
  const ben = addKid(s, { name: "Ben" });
  setKidSync(s, ben.id, { code: CODE });
  assert.equal(kidLinkedTo(s, "bear 7k4m 2qxh").id, ben.id);
  assert.equal(kidLinkedTo(s, CODE).name, "Ben");
  assert.equal(kidLinkedTo(s, "LION-7K4M-2QXH"), null);
  assert.equal(kidLinkedTo(s, "nonsense"), null);
  assert.equal(kidLinkedTo(fakeStore(), CODE), null);
  assert.ok(mia.id);
});

test("saves not yet owned by a kid are noticed (so they become kid 1 first)", () => {
  const s = fakeStore();
  assert.equal(hasKidSaves(s), false);
  s.setItem("angelio:voice", "x"); // a device key
  assert.equal(hasKidSaves(s), false);
  s.setItem("grammar:v1", "{}");
  assert.equal(hasKidSaves(s), true);
});

test("removing a kid clears their sync bookkeeping too (state and a parked merge), and only theirs", () => {
  const s = fakeStore();
  const a = addKid(s, { name: "A" }), b = addKid(s, { name: "B" });
  for (const id of [a.id, b.id]) { setKidSync(s, id, { code: CODE }); for (const k of syncKeysOf(id)) s.setItem(k, "{}"); }
  assert.ok(removeKid(s, b.id));
  for (const k of syncKeysOf(b.id)) assert.equal(s.getItem(k), null);
  for (const k of syncKeysOf(a.id)) assert.equal(s.getItem(k), "{}");
  // the last kid too
  assert.ok(removeKid(s, a.id));
  for (const k of syncKeysOf(a.id)) assert.equal(s.getItem(k), null);
  assert.equal(kidsState(s), null);
});

test("start over for a synced kid: unlinks at once, clears bookkeeping, asks the server to erase", async () => {
  const s = fakeStore();
  const a = addKid(s, { name: "Mia" });
  setKidSync(s, a.id, { code: CODE });
  for (const k of syncKeysOf(a.id)) s.setItem(k, "{}");
  const calls = [];
  const r = await startOverSynced(s, { fetch: async (u, init) => { calls.push([u, init.method]); return { ok: true, status: 200 }; } });
  assert.deepEqual(r, { code: CODE, erased: true });
  assert.deepEqual(calls, [[`/api/sync/${CODE}`, "DELETE"]]);
  assert.equal(kidsState(s).list[0].sync, undefined);
  for (const k of syncKeysOf(a.id)) assert.equal(s.getItem(k), null);
  // the kid stays on the device with their name
  assert.equal(kidsState(s).list[0].name, "Mia");
});

test("start over offline still unlinks (erased: false); an unsynced kid is untouched (null)", async () => {
  const s = fakeStore();
  const a = addKid(s, { name: "Mia" });
  assert.equal(await startOverSynced(s, { fetch: async () => { throw new Error("no"); } }), null);
  setKidSync(s, a.id, { code: CODE });
  const r = await startOverSynced(s, { fetch: async () => { throw new TypeError("offline"); } });
  assert.deepEqual(r, { code: CODE, erased: false });
  assert.equal(kidsState(s).list[0].sync, undefined);
  assert.equal(await startOverSynced(fakeStore()), null);
});

test("the banner shows only for the playing kid's parked merge, and only on a home screen", () => {
  const s = fakeStore();
  const a = addKid(s, { name: "Mia" });
  assert.equal(hasPendingSync(s), false);
  setKidSync(s, a.id, { code: CODE });
  assert.equal(hasPendingSync(s), false);
  s.setItem(`angelio:syncpending:${a.id}`, "{}");
  assert.equal(hasPendingSync(s), true);
  for (const h of ["", "#", "#/"]) assert.equal(isHomeHash(h), true, h);
  for (const h of ["#/play/3", "#/settings", "#/copy", "#/stage/2"]) assert.equal(isHomeHash(h), false, h);
});
