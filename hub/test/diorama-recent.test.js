// The diorama's "New prizes" tab: what came out of a box lately, newest first (Dec 23, 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BASES, PIECES, STARTER_IDS } from "../public/games/diorama/catalog.js";
import { DIORAMA_KEY, RECENT_SHOWN, defaultDiorama, demoDiorama, loadDiorama, saveDiorama, openPrizeBox, openStageBox, stageChoices, recentPrizes, placePiece } from "../public/games/diorama/store.js";
import { RECENT_KEPT, mergeEntry, mergeRecent, normalizeValue, canon } from "../public/js/sync-merge.js";

const mem = (d) => { const m = d ? { [DIORAMA_KEY]: JSON.stringify(d) } : {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, raw: () => JSON.parse(m[DIORAMA_KEY]) }; };
const ids = (d) => recentPrizes(d).map((r) => (r.kind === "pose" ? `${r.item.body}/${r.item.pose}` : r.item.id));
const rich = { bells: 9999, earned: 9999, spent: 0 };
const extras = PIECES.map((p) => p.id).filter((id) => !STARTER_IDS.includes(id));

test("boxes put their prize on top, whatever it is, and it survives saving", () => {
  let d = defaultDiorama();
  assert.deepEqual(ids(d), [], "the starters didn't come out of a box");
  const won = [];
  for (let i = 0; i < 5; i++) {
    const r = openPrizeBox(rich, d, () => (i * 0.37) % 1, BASES, { now: 1000 + i });
    d = r.diorama; won.unshift((r.piece ?? r.base).id);
  }
  const offer = stageChoices(d, BASES, () => 0);
  const stage = openStageBox(rich, offer.diorama, offer.offer[0], BASES, { now: 2000 });
  d = stage.diorama; won.unshift(offer.offer[0]);
  const pose = openPrizeBox(rich, d, () => 0.9999999, BASES, { poseRewards: [{ body: "child", pose: "wave" }], now: 3000 });
  assert.equal(pose.kind, "pose");
  d = pose.diorama; won.unshift("child/wave");
  assert.deepEqual(ids(d), won);
  const s = mem();
  saveDiorama(d, s);
  assert.deepEqual(ids(loadDiorama(s)), won);
  const figure = recentPrizes(d).find((r) => r.kind === "piece").item.id;
  assert.deepEqual(ids(placePiece(d, "chapel", figure, 0, 0).diorama), won, "placing a prize keeps it in the list");
});

test("a prize goes on top even when this device's clock is behind", () => {
  const d = { ...defaultDiorama(), welcomeClaimed: true, unlocked: [...STARTER_IDS, extras[0]], recent: { [`piece:${extras[0]}`]: 9e12 } };
  const r = openPrizeBox(rich, d, () => 0.2, BASES, { now: 5 });
  assert.equal(ids(r.diorama)[0], (r.piece ?? r.base).id);
});

test("the list keeps the newest 24 and shows 12", () => {
  let d = defaultDiorama();
  for (let i = 0; i < 40; i++) d = openPrizeBox(rich, d, () => 0.3, BASES, { now: 1000 + i }).diorama;
  assert.equal(Object.keys(d.recent).length, RECENT_KEPT);
  assert.equal(recentPrizes(d).length, RECENT_SHOWN);
});

test("an older save: the figures' order is still in it, unless a sync sorted it by name", () => {
  const old = (unlocked) => { const { recent: _r, ...d } = defaultDiorama(); return mem({ ...d, unlocked: [...STARTER_IDS, ...unlocked] }); };
  const mixed = [...extras].slice(0, 30).sort((a, b) => (a.slice(-3) < b.slice(-3) ? -1 : 1));
  assert.deepEqual(ids(loadDiorama(old(mixed))), [...mixed].reverse().slice(0, 12), "never synced: newest first");
  const byName = [...extras].slice(0, 30).sort(), first = byName[0];
  assert.deepEqual(ids(loadDiorama(old(byName))), [], "sorted by a sync: nothing made up");
  const after = byName.filter((id) => id !== first && id !== byName[4]);
  assert.deepEqual(ids(loadDiorama(old([...after, byName[4], first]))), [first, byName[4]], "what was opened after the sync is in order");
  assert.equal(ids(loadDiorama(old(byName.slice(0, 6)))).length, 6, "a small collection fits whole");
  assert.deepEqual(ids(loadDiorama(mem())), [], "a new kid");
});

test("odd or lost things in the list are never shown", () => {
  const d = loadDiorama(mem({ ...defaultDiorama(), recent: { "piece:nope": 5, "piece:prop-dog": 6, "base:moon": 7, "pose:child/wave": 8, "pose:x": 9, junk: 3, "piece:x": "a" } }));
  assert.deepEqual(ids(d), [], "not hers, or not a thing");
  // an owner's Studio world that hasn't loaded yet stays in the list until it has
  assert.ok("base:my-world" in loadDiorama(mem({ ...defaultDiorama(), recent: { "base:my-world": 4 } })).recent);
  assert.deepEqual(recentPrizes({}), []);
});

test("demo mode has samples to show", () => {
  const kinds = recentPrizes(demoDiorama(BASES)).map((r) => r.kind);
  assert.equal(kinds.length, 7);
  assert.ok(kinds.includes("piece") && kinds.includes("base"));
});

test("sync: prizes opened on two devices join into one list, whichever is newer", () => {
  const e = (o, t) => ({ v: JSON.stringify(o), t });
  const a = e({ unlocked: ["p", "q"], recent: { "piece:p": 10, "base:moon": 30 } }, 100), b = e({ unlocked: ["p", "r"], recent: { "piece:p": 12, "piece:r": 20 } }, 200);
  const x = mergeEntry(DIORAMA_KEY, a, b);
  assert.deepEqual(x, mergeEntry(DIORAMA_KEY, b, a));
  assert.deepEqual(JSON.parse(x.v).recent, { "base:moon": 30, "piece:p": 12, "piece:r": 20 });
  assert.equal(normalizeValue(DIORAMA_KEY, x.v), x.v);
  const older = JSON.parse(mergeEntry(DIORAMA_KEY, a, e({ unlocked: ["z"] }, 300)).v); // a device that hasn't updated yet
  assert.deepEqual(older.recent, { "base:moon": 30, "piece:p": 10 });
  assert.equal("recent" in JSON.parse(mergeEntry(DIORAMA_KEY, e({ unlocked: [] }, 1), e({ unlocked: [] }, 2)).v), false);
});

test("sync: joining is order-free even when lists are cut to 24", () => {
  const list = (n, off) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`piece:x${(i * 7 + off) % 40}`, (i * 13 + off * 5) % 50]));
  const [a, b, c] = [list(24, 1), list(24, 9), list(24, 17)];
  assert.equal(canon(mergeRecent(mergeRecent(a, b), c)), canon(mergeRecent(a, mergeRecent(c, b))));
  assert.equal(Object.keys(mergeRecent(a, b)).length, 24);
});

test("the page: the tab sits second, and only an open drawer is a dialog (or the controller gets stuck in a closed one)", () => {
  const read = (f) => fs.readFileSync(new URL(`../public/games/diorama/${f}`, import.meta.url), "utf8");
  assert.match(read("app.js"), /const cats = \[CATEGORIES\[0\], \{ id: "recent", label: "New prizes"/);
  assert.doesNotMatch(read("index.html"), /id="(more-sheet|shelf-sheet)"[^>]*role="dialog"/);
  for (const id of ["atmos-close", "worlds-close", "prize-close"]) assert.match(read("index.html"), new RegExp(`id="${id}" data-close`), "B presses it");
  assert.match(read("app.js"), /function closeSheets\(\) \{\s*markSheet\(null\);/);
});
