import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeEntry, normalizeValue, canon } from "../public/js/sync-merge.js";

const e = (o, t) => ({ v: JSON.stringify(o), t });
const merge = (key, a, b) => JSON.parse(mergeEntry(key, a, b).v);
const both = (key, a, b) => { const x = mergeEntry(key, a, b), y = mergeEntry(key, b, a); assert.deepEqual(x, y); assert.equal(canon(JSON.parse(x.v)), x.v); return JSON.parse(x.v); };

test("diorama: unlocks from both devices survive, whichever is newer", () => {
  const phone = e({ unlocked: ["a", "saint-x"], unlockedBases: ["chapel", "garden"], welcomeClaimed: true, opened: 2, stageBoxes: 1, ribbons: ["gold"], poses: { boy: ["wave"] }, views: { chapel: 3 }, base: "garden", placed: { garden: [{ uid: "p1" }] } }, 100);
  const tablet = e({ unlocked: ["a", "b"], unlockedBases: ["chapel"], heldBases: ["studio-1"], welcomeClaimed: false, opened: 1, freeOpened: 4, ribbons: ["silver"], poses: { boy: ["bow"], girl: ["sit"] }, views: { chapel: 5 }, base: "chapel", placed: { chapel: [{ uid: "p2" }] } }, 200);
  const m = both("angelio:diorama", phone, tablet);
  assert.deepEqual(m.unlocked, ["a", "b", "saint-x"]);
  assert.deepEqual(m.unlockedBases, ["chapel", "garden"]);
  assert.deepEqual(m.heldBases, ["studio-1"]);
  assert.equal(m.welcomeClaimed, true);
  assert.equal(m.opened, 2); assert.equal(m.stageBoxes, 1); assert.equal(m.freeOpened, 4);
  assert.deepEqual(m.ribbons, ["gold", "silver"]);
  assert.deepEqual(m.poses, { boy: ["bow", "wave"], girl: ["sit"] });
  assert.deepEqual(m.views, { chapel: 5 });
  assert.equal(m.base, "chapel"); assert.deepEqual(m.placed, { chapel: [{ uid: "p2" }] }); // the newer side's build, not mixed
});

test("diorama: a time tie still merges the same both ways, and merging twice changes nothing", () => {
  const a = e({ unlocked: ["x"], base: "garden", opened: 1 }, 50), b = e({ unlocked: ["y"], base: "chapel", opened: 1 }, 50);
  const m = both("angelio:diorama", a, b);
  assert.deepEqual(m.unlocked, ["x", "y"]);
  assert.deepEqual(both("angelio:diorama", { v: JSON.stringify(m), t: 50 }, a), m);
  assert.equal(normalizeValue("angelio:diorama", JSON.stringify(m)), JSON.stringify(m));
});

test("diorama: an unreadable side is just taken from the newer side", () => {
  assert.equal(mergeEntry("angelio:diorama", { v: "oops", t: 1 }, e({ opened: 1 }, 2)).t, 2);
});

test("read together: passages read are unioned (later day kept), words from the newer side", () => {
  const a = e({ level: 2, done: { p1: "2026-12-01", p2: "2026-12-05" }, words: { cat: { n: 1, ok: 0, last: "2026-12-01" } } }, 10);
  const b = e({ level: 3, done: { p1: "2026-12-03", p3: "2026-12-06" }, words: {} }, 20);
  const m = both("readtogether:v1", a, b);
  assert.deepEqual(m.done, { p1: "2026-12-03", p2: "2026-12-05", p3: "2026-12-06" });
  assert.equal(m.level, 3); assert.deepEqual(m.words, {}); // learned words stay learned
});

test("today: days done are unioned per day, the rest from the newer side", () => {
  const a = e({ grade: "1", done: { "2026-12-19": ["language"], "2026-12-20": ["math"] }, last: { date: "2026-12-20", track: "math" } }, 10);
  const b = e({ grade: "2", done: { "2026-12-19": ["math"] }, last: { date: "2026-12-19", track: "math" } }, 20);
  const m = both("today:v1", a, b);
  assert.deepEqual(m.done, { "2026-12-19": ["language", "math"], "2026-12-20": ["math"] });
  assert.equal(m.grade, "2");
});

test("jesse tree: same year keeps every opened ornament; another year takes the newer", () => {
  const a = e({ year: 2026, opened: ["adam", "eve"], placed: { adam: [1, 2, 3], eve: [0, 0, 0] } }, 10);
  const b = e({ year: 2026, opened: ["adam", "noah"], placed: { adam: [9, 9, 9], noah: [4, 4, 4] } }, 20);
  const m = both("jessetree:v1", a, b);
  assert.deepEqual(m.opened, ["adam", "eve", "noah"]);
  assert.deepEqual(m.placed, { adam: [9, 9, 9], eve: [0, 0, 0], noah: [4, 4, 4] });
  const old = e({ year: 2025, opened: ["adam"], placed: {} }, 5);
  assert.equal(both("jessetree:v1", old, b).year, 2026);
});
