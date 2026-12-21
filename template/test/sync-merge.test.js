import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mergeDocs, emptyDoc, canon, mergeEntry, bellsLedger, bellsEarn, bellsSpend, newSyncCode, normalizeSyncCode,
  SYNC_CODE_BITS, WORDS, CODE_ALPHABET, cleanDoc, docFromLocal, normalizeValue, deviceId,
} from "../public/js/kit/sync-merge.js";

// ───────── a seeded random generator of kid documents (small pools, so keys, times and devices collide a lot) ─────────
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = (r) => {
  const int = (n) => Math.floor(r() * n), pick = (a) => a[int(a.length)], chance = (p) => r() < p;
  const level = () => ({ plays: int(5), done: int(4), stars: int(4), ...(chance(0.5) ? { at: 1000 + int(5) } : {}), ...(chance(0.2) ? { mastered: chance(0.5) } : {}) });
  const save = () => ({
    settings: { readAloud: chance(0.5), ...(chance(0.6) ? { best: int(9) } : {}), ...(chance(0.4) ? { "best-x": int(9) } : {}), ...(chance(0.5) ? { lastGrade: pick(["1", "2", "3"]) } : {}),
      ...(chance(0.4) ? { daily: { date: pick(["2026-12-01", "2026-12-02"]), best: int(9), stars: int(4), plays: int(4) } } : {}), ...(chance(0.3) ? { watched: { a: int(5), b: int(5) } } : {}) },
    ...(chance(0.8) ? { levels: Object.fromEntries(["s1", "s2", "s3"].filter(() => chance(0.6)).map((k) => [k, level()])) } : {}),
    ...(chance(0.5) ? { seen: { s1: [int(3)] } } : {}),
    ...(chance(0.5) ? { stickers: [{ e: "🦄", big: chance(0.5), id: "s1" }, ...(chance(0.5) ? [{ e: "⭐", big: false, id: "s2" }] : []), ...(chance(0.2) ? ["🐻"] : [])] } : {}),
    ...(chance(0.5) ? { solved: int(20) } : {}),
  });
  const bells = () => canon(bellsLedger({ l: Object.fromEntries(["d1", "d2", "d3"].filter(() => chance(0.6)).map((d) => [d, { e: int(300), s: int(100) }])) }, "d1"));
  const stickers = () => canon(Object.fromEntries(["a/1", "a/2", "b/1"].filter(() => chance(0.6)).map((k) => [k, { e: pick(["🦄", "🐻"]), big: chance(0.5), t: 100 + int(4) }])));
  const doc = () => {
    const d = emptyDoc(), t = () => 10 + int(3); // few distinct times: ties happen
    if (chance(0.8)) d.keys["grammar:v1"] = { v: JSON.stringify(save()), t: t() };
    if (chance(0.5)) d.keys["snapsplit:v1"] = { v: JSON.stringify(save()), t: t() };
    if (chance(0.7)) d.keys["angelio:bells"] = { v: bells(), t: t() };
    if (chance(0.7)) d.keys["angelio:stickers"] = { v: stickers(), t: t() };
    if (chance(0.5)) d.keys["angelio:world"] = { v: JSON.stringify({ x: int(3) }), t: t() };
    if (chance(0.3)) d.keys["angelio:diorama"] = { v: "not json " + int(3), t: t() };
    if (chance(0.5)) d.profile.face = { v: pick(["🦁", "🐯"]), t: t() };
    if (chance(0.5)) d.profile.grade = { v: pick(["1", "2"]), t: t() };
    return mergeDocs(d, emptyDoc()); // canonical form
  };
  return doc;
};

test("merge is commutative, idempotent and associative over random documents", () => {
  const doc = mk(rng(7));
  for (let i = 0; i < 400; i++) {
    const a = doc(), b = doc(), c = doc();
    assert.deepEqual(mergeDocs(a, b), mergeDocs(b, a), "commutative");
    assert.deepEqual(mergeDocs(a, a), a, "idempotent");
    assert.deepEqual(mergeDocs(mergeDocs(a, b), c), mergeDocs(a, mergeDocs(b, c)), "associative");
    assert.deepEqual(mergeDocs(mergeDocs(a, b), c), mergeDocs(mergeDocs(c, a), b), "any order");
    const ab = mergeDocs(a, b);
    assert.deepEqual(mergeDocs(ab, a), ab, "merging a copy back changes nothing");
  }
});

test("app saves: stars, done, plays and best scores only go up; newer settings win", () => {
  const A = { settings: { readAloud: true, lastGrade: "1", best: 5, "best-x": 9 }, levels: { s1: { plays: 2, done: 1, stars: 1 }, s2: { plays: 1, done: 0, stars: 0 } }, solved: 3 };
  const B = { settings: { readAloud: false, lastGrade: "2", best: 7 }, levels: { s1: { plays: 1, done: 2, stars: 3, at: 5 }, s3: { plays: 1, done: 1, stars: 2 } }, solved: 2 };
  const m = JSON.parse(mergeEntry("grammar:v1", { v: JSON.stringify(A), t: 10 }, { v: JSON.stringify(B), t: 20 }).v);
  assert.deepEqual(m.levels.s1, { plays: 2, done: 2, stars: 3, at: 5 });
  assert.deepEqual(Object.keys(m.levels).sort(), ["s1", "s2", "s3"]);
  assert.equal(m.settings.best, 7); assert.equal(m.settings["best-x"], 9); assert.equal(m.solved, 3);
  assert.equal(m.settings.lastGrade, "2"); assert.equal(m.settings.readAloud, false); // B is newer
  const flipped = JSON.parse(mergeEntry("grammar:v1", { v: JSON.stringify(A), t: 30 }, { v: JSON.stringify(B), t: 20 }).v);
  assert.equal(flipped.settings.lastGrade, "1"); assert.equal(flipped.settings.best, 7); // A newer now, bests still max
});

test("daily record: the newer date wins, the same date takes the best of each", () => {
  const d = (date, best, plays) => JSON.stringify({ settings: { daily: { date, best, stars: 1, plays } } });
  const same = JSON.parse(mergeEntry("a:v1", { v: d("2026-12-01", 5, 1), t: 1 }, { v: d("2026-12-01", 3, 4), t: 2 }).v);
  assert.deepEqual(same.settings.daily, { date: "2026-12-01", best: 5, stars: 1, plays: 4 });
  const later = JSON.parse(mergeEntry("a:v1", { v: d("2026-12-01", 9, 9), t: 9 }, { v: d("2026-12-02", 1, 1), t: 1 }).v);
  assert.equal(later.settings.daily.date, "2026-12-02");
});

test("stickers are unioned: earliest time kept, big if either is", () => {
  const A = { "a/1": { e: "🦄", big: false, t: 50 }, "a/2": { e: "🐻", big: true, t: 5 } }, B = { "a/1": { e: "🦄", big: true, t: 40 }, "b/1": { e: "🐼", big: false, t: 1 } };
  const m = JSON.parse(mergeEntry("angelio:stickers", { v: JSON.stringify(A), t: 1 }, { v: JSON.stringify(B), t: 1 }).v);
  assert.deepEqual(m["a/1"], { e: "🦄", big: true, t: 40 });
  assert.deepEqual(Object.keys(m).sort(), ["a/1", "a/2", "b/1"]);
});

test("world, diorama and unknown keys: the newer whole key wins; a broken value never throws", () => {
  assert.equal(mergeEntry("angelio:world", { v: '{"a":1}', t: 5 }, { v: '{"b":2}', t: 9 }).v, '{"b":2}');
  assert.equal(mergeEntry("angelio:diorama", { v: "{", t: 9 }, { v: '{"b":2}', t: 3 }).v, "{");
  assert.equal(mergeEntry("grammar:v1", { v: "oops", t: 1 }, { v: '{"levels":{}}', t: 2 }).v, '{"levels":{}}');
});

test("bells ledger: two offline devices earn and spend; the balance is right and repeated merges never double it", () => {
  // both start from the same synced 100
  let start = bellsEarn({}, "A", 100);
  let a = bellsEarn(start, "A", 60);   // A earns 60 offline → 160
  let b = bellsSpend(bellsEarn(start, "B", 25), "B", 100); // B earns 25 then opens a box → 25
  assert.equal(a.bells, 160); assert.equal(b.bells, 25);
  const mk1 = (x) => ({ v: JSON.stringify(x), t: 1 });
  let m = JSON.parse(mergeEntry("angelio:bells", mk1(a), mk1(b)).v);
  assert.equal(m.bells, 85); // 100 + 60 + 25 − 100
  assert.equal(m.earned, 185); assert.equal(m.spent, 100);
  for (let i = 0; i < 5; i++) m = JSON.parse(mergeEntry("angelio:bells", mk1(m), mk1(b)).v);
  assert.equal(m.bells, 85, "repeated merges keep the same balance");
  m = JSON.parse(mergeEntry("angelio:bells", mk1(a), mk1(m)).v);
  assert.equal(m.bells, 85);
  // each device keeps earning from the merged state, then merges again
  const a2 = bellsEarn(m, "A", 15), b2 = bellsEarn(m, "B", 40);
  const m2 = JSON.parse(mergeEntry("angelio:bells", mk1(a2), mk1(b2)).v);
  assert.equal(m2.bells, 85 + 15 + 40);
});

test("bells: an old value with no ledger becomes this device's entry and keeps its balance; the balance never goes below 0", () => {
  const l = bellsLedger({ bells: 140, earned: 240, spent: 100 }, "A");
  assert.deepEqual([l.bells, l.earned, l.spent], [140, 240, 100]);
  assert.equal(bellsEarn({ bells: 50 }, "A", 10).bells, 60);
  // two devices each spend the same synced 100 offline: the balance is clamped, not negative
  const start = bellsEarn({}, "A", 100);
  const m = mergeEntry("angelio:bells", { v: JSON.stringify(bellsSpend(start, "A", 100)), t: 1 }, { v: JSON.stringify(bellsSpend(start, "B", 100)), t: 1 });
  assert.equal(JSON.parse(m.v).bells, 0);
  assert.equal(JSON.parse(normalizeValue("angelio:bells", '{"bells":30,"earned":30,"spent":0}', "dev1")).l.dev1.e, 30);
});

test("sync codes: format, word list, normalizing, and at least 46 bits", () => {
  assert.equal(new Set(WORDS).size, WORDS.length);
  assert.ok(WORDS.length >= 128 && WORDS.every((w) => /^[A-Z]{3,8}$/.test(w)));
  assert.ok(SYNC_CODE_BITS > 46 && SYNC_CODE_BITS < 47, String(SYNC_CODE_BITS)); // 7 bits of word + 8 × log2(30)
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const c = newSyncCode();
    assert.match(c, /^[A-Z]+-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    assert.ok([...c.replace(/-/g, "")].every((ch) => ch === ch.toUpperCase()));
    assert.equal(normalizeSyncCode(c), c); seen.add(c);
  }
  assert.ok(seen.size > 295);
  const c = newSyncCode(), [w, x, y] = c.split("-");
  assert.equal(normalizeSyncCode(` ${w.toLowerCase()} ${x}${y.toLowerCase()} `), c);
  for (const bad of ["", "BEAR", "BEAR-7K4M", "XXXX-7K4M-2QXH", `${w}-0000-1111`, `${w}-${x}-${y}9`]) assert.equal(normalizeSyncCode(bad), "", bad);
  assert.ok(!CODE_ALPHABET.includes("0") && !CODE_ALPHABET.includes("O") && !CODE_ALPHABET.includes("I") && !CODE_ALPHABET.includes("L"));
});

test("cleanDoc: only kid keys, strings, limits, capped times, known profile values", () => {
  const ok = (d) => cleanDoc(d, 1000).ok;
  assert.equal(ok({ keys: { "grammar:v1": { v: "{}", t: 5 } }, profile: { face: { v: "🦁", t: 1 } } }), true);
  assert.equal(ok({ keys: { "angelio:voice": { v: "x", t: 5 } } }), false);
  assert.equal(ok({ keys: { "angelio:code": { v: "x", t: 5 } } }), false);
  assert.equal(ok({ keys: { "angelio:kid:abc": { v: "x", t: 5 } } }), false);
  assert.equal(ok({ keys: { "grammar:v1": { v: 5, t: 5 } } }), false);
  assert.equal(ok({ keys: { "grammar:v1": { v: "x", t: "now" } } }), false);
  assert.equal(cleanDoc({ keys: {}, profile: { name: { v: "Mia", t: 1 } } }).value.profile.name.v, "Mia"); // the first name comes along…
  assert.equal(cleanDoc({ keys: {}, profile: { name: { v: "x".repeat(21), t: 1 } } }).value.profile.name, undefined); // …an odd one is left behind
  assert.equal(cleanDoc({ keys: {}, profile: { name: { v: "<b>", t: 1 }, face: { v: "🦁", t: 1 } } }).value.profile.face.v, "🦁"); // …not the whole sync
  assert.equal(cleanDoc({ keys: {}, profile: { last: { v: "x", t: 1 } } }).value.profile.last, undefined); // unknown fields are dropped
  assert.equal(cleanDoc({ keys: {}, profile: { face: { v: "👾", t: 1 } } }).value.profile.face, undefined); // a face this copy doesn't know stays behind (a newer look)
  assert.equal(cleanDoc({ keys: {}, profile: { face: { v: "lion-2", t: 1 } } }).value.profile.face.v, "lion-2"); // a look comes along
  assert.equal(ok({ keys: {}, profile: { face: { v: 5, t: 1 } } }), false);
  assert.equal(ok({ keys: Object.fromEntries(Array.from({ length: 201 }, (_, i) => [`a${i}:v1`, { v: "x", t: 1 }])) }), false);
  assert.equal(ok({ keys: { "a:v1": { v: "x".repeat(1024 * 1024 + 1), t: 1 } } }), false);
  assert.equal(cleanDoc({ keys: { "a:v1": { v: "x", t: 9e15 } } }, 1000).value.keys["a:v1"].t, 1000 + 600000);
  assert.equal(ok(null), false); assert.equal(ok([]), false);
});

test("docFromLocal keeps the old time for what didn't change and stamps what did", () => {
  const dev = "A", data = { "grammar:v1": '{"levels":{"s1":{"stars":1}}}', "angelio:bells": '{"bells":10,"earned":10,"spent":0}', "angelio:voice": "m" };
  const first = docFromLocal({ data, profile: { name: "Mia", face: "🦁", color: "#ffd166", grade: "" }, now: 100, dev });
  assert.deepEqual(Object.keys(first.keys).sort(), ["angelio:bells", "grammar:v1"]); // device keys never go
  assert.deepEqual(Object.keys(first.profile).sort(), ["color", "face", "name"]);    // the name, no empty grade
  assert.equal(docFromLocal({ data: {}, profile: { name: " <Mia> " }, now: 1, dev }).profile.name.v, "Mia");
  const second = docFromLocal({ data: { ...data, "grammar:v1": '{"levels":{"s1":{"stars":2}}}' }, profile: { face: "🦁" }, base: first, now: 200, dev });
  assert.equal(second.keys["angelio:bells"].t, 100); assert.equal(second.keys["grammar:v1"].t, 200); assert.equal(second.profile.face.t, 100);
  assert.equal(deviceId({ getItem: () => null, setItem() {} }).length, 10);
});
