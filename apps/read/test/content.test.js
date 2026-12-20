import { test } from "node:test";
import assert from "node:assert/strict";
import { PATTERNS, chunks, patternById, patternWord, wordOf } from "../public/js/phonics.js";
import { looksRight, applyPatterns } from "../public/js/content.js";

test("every built-in lesson passes looksRight", () => {
  for (const p of PATTERNS) assert.ok(looksRight(p), p.id);
});

test("climb says a long i (eye), like knife and kite", () => {
  const p = patternById("g3-silent");
  const spec = p.words.find((s) => wordOf(s) === "climb");
  const i = chunks(spec).find((c) => c.t === "i");
  assert.equal(i.s, "eye");
});

test("-ed highlight needs a word before the ending: red, bed, shed, sled, need, head are not -ed words", () => {
  const p = patternById("g1-ed");
  for (const w of ["red", "bed", "fed", "shed", "sled", "wed", "need", "head", "bread"]) assert.equal(patternWord(p, w), false, w);
  for (const w of ["painted", "jumped", "played", "rained", "kicked", "used"]) assert.equal(patternWord(p, w), true, w);
  assert.ok("I painted a big red bird.".split(" ").filter((w) => patternWord(p, w)).join() === "painted");
  const ing = patternById("g1-ing-er");
  assert.equal(patternWord(ing, "king"), false);
  assert.equal(patternWord(ing, "singing"), true);
});

test("a malformed Studio lesson is rejected, not thrown on", () => {
  const good = PATTERNS.find((p) => p.id === "g1-ed");
  const bad = [
    null, 5, "x", [], {},
    { ...good, pictures: [null, null, null] },
    { ...good, pictures: [["a|b"], ["c|d", "x"], ["e|f", "x"]] },
    { ...good, pictures: [[5, "x"], ["c|d", "x"], ["e|f", "x"]] },
    { ...good, words: [null] },
    { ...good, words: [{ chunks: "a" }] },
    { ...good, words: ["a||b"] },
    { ...good, sentences: [null] },
    { ...good, sentences: ["Just a string."] },
    { ...good, sentences: [[5, "x"]] },
    { ...good, focus: [3] },
  ];
  for (const b of bad) assert.doesNotThrow(() => looksRight(b));
  for (const b of bad) assert.equal(looksRight(b), false, JSON.stringify(b)?.slice(0, 60));
});

test("applyPatterns falls back to the built-in lessons when every entry is malformed", () => {
  const before = PATTERNS.map((p) => p.id).join();
  assert.doesNotThrow(() => applyPatterns([{ ...PATTERNS[0], pictures: [null, null, null] }, null, 7]));
  assert.equal(PATTERNS.map((p) => p.id).join(), before);
  assert.doesNotThrow(() => applyPatterns("nope"));
  assert.equal(PATTERNS.map((p) => p.id).join(), before);
  // one good lesson among bad ones: the bad are skipped
  applyPatterns([PATTERNS[0], null, { id: "x" }]);
  assert.equal(PATTERNS.length, 1);
  applyPatterns(null); // back to built-in
  assert.equal(PATTERNS.map((p) => p.id).join(), before);
});

import { spellQuestion, makePhonics, tilesSpell } from "../public/js/phonics.js";
import { seeded } from "../public/js/reading.js";

test("build-the-word accepts any tile order that spells the word (reindeer: r·ei·n·d·e·er and r·ei·n·d·ee·r)", () => {
  const tiles = ["d", "e", "er", "r", "f", "r", "n", "ee", "ei"];
  const idx = (...ts) => ts.map((t, k) => { const j = tiles.findIndex((x, m) => x === t && !ts.slice(0, k).includes(m) && true); return j; });
  const pick = (names) => { const used = new Set(); return names.map((n) => { const j = tiles.findIndex((x, k) => x === n && !used.has(k)); used.add(j); return j; }); };
  assert.ok(tilesSpell(tiles, pick(["r", "ei", "n", "d", "ee", "r"]), "reindeer"));
  assert.ok(tilesSpell(tiles, pick(["r", "ei", "n", "d", "e", "er"]), "reindeer"));
  assert.ok(!tilesSpell(tiles, pick(["r", "ei", "n", "d", "er", "e"]), "reindeer"));
  assert.ok(!tilesSpell(tiles, [0, null, 2], "reindeer"));
  void idx;
});

test("fuzz: for every generated build question, every tile sequence that spells the word is accepted, and only those", () => {
  let questions = 0, alt = 0;
  for (const p of PATTERNS) for (let seed = 1; seed <= 25; seed++) {
    for (const q of makePhonics(p, seeded(seed)).filter((x) => x.type === "build-chunks")) {
      questions++;
      const n = q.chunks.length, want = q.chunks.map((c) => c.t);
      const intended = []; const used = new Set();
      want.forEach((w) => { const j = q.tiles.findIndex((x, k) => x === w && !used.has(k)); used.add(j); intended.push(j); });
      assert.ok(tilesSpell(q.tiles, intended, q.word), q.word);
      // walk every ordered pick of n tiles whose text is still a prefix of the word
      const walk = (picked, text) => {
        if (picked.length === n) { assert.equal(tilesSpell(q.tiles, picked, q.word), text === q.word); if (text === q.word && picked.some((t, i) => q.tiles[t] !== want[i])) alt++; return; }
        q.tiles.forEach((t, k) => { if (!picked.includes(k) && q.word.startsWith(text + t)) walk([...picked, k], text + t); });
      };
      walk([], "");
    }
  }
  assert.ok(questions > 500, `${questions} questions`);
});
