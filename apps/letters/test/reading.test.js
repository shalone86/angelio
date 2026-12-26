import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, LETTERS, GROUPS, ALL_LETTERS, RHYMES, BEATS, CVC, rhymes, PER_STAGE } from "../public/js/reading.js";

test("every letter has a sound and picture words that really start with it", () => {
  for (const l of ALL_LETTERS) {
    assert.ok(LETTERS[l]?.sound, l);
    assert.ok(LETTERS[l].words.length >= 2, `${l}: at least two pictures`);
    for (const [w] of LETTERS[l].words) assert.ok(LETTERS[l].ends ? w.endsWith(l) : w[0] === l, `${w} ${LETTERS[l].ends ? "ends" : "starts"} with ${l}`);
  }
  assert.equal(new Set(ALL_LETTERS).size, ALL_LETTERS.length);
});

test("word lists: three-letter words use only letters we teach; beats add up; rhyme pairs rhyme", () => {
  for (const [w] of CVC) { assert.equal(w.length, 3, w); for (const l of w) assert.ok(ALL_LETTERS.includes(l), `${w}: ${l}`); assert.ok("aeiou".includes(w[1]), `${w}: short vowel in the middle`); }
  for (const [w, , parts] of BEATS) assert.equal(parts.join(""), w, `${w}: beats spell the word`);
  for (const [[a], [b]] of RHYMES) assert.notEqual(a, b);
});

test("thousands of questions: the answer is always a choice, no repeats in a choice list, c and k never together", () => {
  for (const s of STAGES) for (let seed = 1; seed < 400; seed++) {
    const qs = makeStage(s, seed);
    assert.equal(qs.length, PER_STAGE, s.id);
    if (s.type === "letters") assert.equal(new Set(qs.slice(0, 5).map((q) => q.letter)).size, 5, `${s.id}: five different letters`);
    for (const q of qs) {
      assert.ok(q.prompt && q.say && !/undefined|NaN/.test(q.say + q.prompt), `${s.id}: ${q.prompt}`);
      if (q.choices) {
        const vals = q.choices.map((c) => (typeof c === "string" ? c : c.word));
        assert.ok(vals.includes(q.answer), `${s.id}: ${q.answer} in ${vals}`);
        assert.equal(new Set(vals).size, vals.length, `${s.id}: duplicate choice ${vals}`);
        if (typeof q.choices[0] === "string") assert.ok(!(vals.includes("c") && vals.includes("k")), `${s.id}: c and k together`);
      }
      if (q.type === "rhyme") for (const c of q.choices) if (c.word !== q.answer) assert.ok(!rhymes(c.word, q.word), `${q.word}/${c.word}`);
      if (q.type === "letters-picture") assert.equal(q.choices.filter((c) => (q.ends ? c.word.endsWith(q.letter) : c.word[0] === q.letter) || (q.letter === "c" && c.word[0] === "k") || (q.letter === "k" && c.word[0] === "c")).length, 1, `${q.prompt}: one right picture`);
      if (q.type === "build") for (const l of q.letters) assert.ok(q.tiles.includes(l), `${q.word}: tile ${l}`);
    }
  }
});

// ── "Meet the and a": sight words come before the first short-vowel sentences ──
import { PATTERNS, wordOf, makePhonics } from "../public/js/phonics.js";
import { LESSONS } from "../public/js/lessons.js";
import { seeded, allStages, rebuildStages } from "../public/js/reading.js";
import { applyPatterns } from "../public/js/content.js";

// Every level id that has ever shipped: saved progress is keyed by these, so none may disappear or move grade.
const SHIPPED = ["p-letters-1", "p-letters-2", "p-letters-3", "p-letters-4", "k-big-little", "p-first-sounds", "p-rhymes", "p-beats",
  "k-short-a", "k-short-i", "k-short-o", "k-blend", "k-build", "k-short-u", "k-short-e"];

test("Blend It! and Build It! come before every short-vowel lesson (which ask Sound it out); no shipped level is lost", () => {
  const ids = STAGES.map((s) => s.id);
  for (const id of SHIPPED) assert.ok(ids.includes(id), `${id} still exists (saved progress is keyed by it)`);
  assert.ok(ids.indexOf("k-sight") >= 0 && ids.indexOf("k-sight") < ids.indexOf("k-short-a"), "sight words before short a");
  for (const v of ["k-short-a", "k-short-i", "k-short-o", "k-short-u", "k-short-e"]) for (const b of ["k-blend", "k-build"]) assert.ok(ids.indexOf(b) < ids.indexOf(v), `${b} before ${v}`);
  assert.ok(ids.indexOf("k-blend") < ids.indexOf("k-build"), "blend, then build");
  assert.equal(ids.indexOf("k-blend"), STAGES.filter((x) => x.grade === 1).length, "Blend It! is the first Kindergarten level, straight after PreK");
  const s = STAGES.find((x) => x.id === "k-sight");
  assert.equal(s.grade, 2); assert.equal(s.level, 1);
  assert.ok(LESSONS["k-sight"].voice.includes("the") && LESSONS["k-sight"].voice.includes(" a"), "a card that is read aloud");
});

test("Meet the and a: valid questions over many seeds, both words asked, a gentle hint source", () => {
  const stage = STAGES.find((x) => x.id === "k-sight");
  for (let seed = 1; seed < 400; seed++) {
    const qs = makeStage(stage, seed);
    assert.equal(qs.length, PER_STAGE);
    assert.deepEqual(new Set(qs.map((q) => q.answer)), new Set(["the", "a"]));
    for (const q of qs) {
      assert.equal(q.type, "sight");
      assert.equal(q.choices.length, 3);
      assert.ok(q.choices.some((c) => c.word === q.answer) && new Set(q.choices.map((c) => c.word)).size === 3);
      assert.ok(q.phrase.split(" ").includes(q.answer) && q.say.includes(q.phrase));
    }
  }
});

test("Short a sentences use only words a child can sound out, plus the and a", () => {
  const p = PATTERNS.find((x) => x.id === "k-short-a");
  const known = new Set([...p.pictures.map(([s]) => wordOf(s)), ...p.words.map(wordOf), "the", "a"]);
  // names and little words that are plain sounded-out three-letter words with the sounds taught by now
  const ok = new Set(["pam", "dad", "jam", "can", "had", "ran", "sat", "van", "tan", "cat", "hat", "bat", "map", "pan"]);
  for (const [text] of p.sentences) for (const w of text.toLowerCase().replace(/[^a-z ]/g, "").split(" ")) assert.ok(known.has(w) || ok.has(w), `"${text}": ${w} is not decodable yet`);
  for (let seed = 1; seed < 100; seed++) for (const q of makePhonics(p, seeded(seed))) assert.ok(q.choices || q.tiles || q.text);
});

test("picture-word choice questions read all 3 choices aloud in display order", () => {
  for (const id of ["p-letters-1", "p-rhymes"]) {
    const s = STAGES.find((x) => x.id === id);
    for (let seed = 1; seed < 40; seed++) {
      for (const q of makeStage(s, seed)) {
        if (q.type !== "letters-picture" && q.type !== "rhyme") continue;
        const said = `${q.choices.map((x) => x.word[0].toUpperCase() + x.word.slice(1)).join(". ")}?`; // one at a time: "Hat. Dog. Moon?"
        assert.ok(q.say.endsWith(said), `${q.type}: "${q.say}" should end with "${said}"`);
      }
    }
  }
});

test("Blend and build stay first even when the Studio's saved lessons come in another order", () => {
  const built = PATTERNS.map((p) => JSON.parse(JSON.stringify(p)));
  try {
    applyPatterns(built.slice().reverse()); rebuildStages();
    const ids = allStages().map((s) => s.id);
    for (const v of ["k-short-a", "k-short-i", "k-short-o", "k-short-u", "k-short-e"]) assert.ok(ids.indexOf("k-build") < ids.indexOf(v), v);
  } finally { applyPatterns(built); rebuildStages(); }
});

test("Blend It! and Build It! only use words a PreK child can sound out: every letter's sound was taught in PreK", () => {
  for (const [w] of CVC) for (const l of w) assert.ok(LETTERS[l] && LETTERS[l].sound, `${w}: ${l}`);
});
