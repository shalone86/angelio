import { test } from "node:test";
import assert from "node:assert/strict";
import { PATTERNS, chunks, wordOf, makePhonics, focusIndexes, patternWord } from "../public/js/phonics.js";
import { seeded } from "../public/js/reading.js";

const words = (t) => t.split(/\s+/).length;
const LIMITS = { 2: [2, 4], 3: [4, 7], 4: [7, 11], 5: [12, 30], 6: [14, 32], 7: [16, 34] }; // K, 1st, 2nd, 3rd, 4th, 5th (3rd on: two sentences)

test("every pattern: enough pictures, words and sentences; chunks spell the word and every chunk has a sound", () => {
  const ids = new Set();
  for (const p of PATTERNS) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.ok(p.pictures.length >= 6, `${p.id}: pictures`);
    assert.ok(p.words.length >= 8, `${p.id}: words`);
    assert.ok(p.sentences.length >= 5, `${p.id}: sentences`);
    assert.ok(p.teach && p.say, `${p.id}: how it works`);
    for (const spec of [...p.pictures.map(([s]) => s), ...p.words]) {
      const ch = chunks(spec, p.syllables);
      assert.equal(ch.map((c) => c.t).join(""), wordOf(spec), spec);
      for (const c of ch) assert.ok(c.silent || (c.s && !/undefined/.test(c.s)), `${spec}: chunk ${c.t} has no sound`);
      if (p.focus.length || p.magic || p.quiet) assert.ok(focusIndexes(p, ch).length > 0, `${p.id}: ${spec} shows the pattern`);
    }
    const all = [...p.pictures.map(([s]) => wordOf(s)), ...p.words.map(wordOf)];
    assert.equal(new Set(all).size, all.length, `${p.id}: repeated word`);
    for (const [t, e] of p.sentences) {
      const [lo, hi] = LIMITS[p.grade];
      assert.ok(words(t) >= lo && words(t) <= hi, `${p.id}: "${t}" has ${words(t)} words, want ${lo}–${hi}`);
      assert.match(t, /^[A-Z].*[.!?]$/, t);
      if (p.grade >= 5) assert.ok(t.split(/[.!?]\s/).length >= 2, `${p.id}: 3rd grade on reads two sentences: ${t}`);
      if (p.focus.length || p.magic || p.quiet) assert.ok(t.split(/\s+/).some((w) => patternWord(p, w)), `${p.id}: "${t}" uses the pattern`);
      assert.ok(e, t);
    }
    assert.equal(new Set(p.sentences.map(([, e]) => e)).size, p.sentences.length, `${p.id}: each sentence's picture is different`);
  }
});

test("blends are one chunk, highlighted, in every picture word", () => {
  for (const p of PATTERNS.filter((x) => x.id.startsWith("g1-blends"))) for (const spec of [...p.pictures.map(([s]) => s), ...p.words]) {
    const ch = chunks(spec), f = focusIndexes(p, ch);
    assert.equal(f.length, 1, spec);
    assert.equal(ch[f[0]].t.length, 2, spec);
    assert.ok(ch[f[0]].s && ch[f[0]].s !== ch[f[0]].t, `${spec}: the blend has a sound to say`);
  }
});

test("questions: eight per level; the answer is always a choice, no duplicate choices; spelling tiles hold every chunk", () => {
  for (const p of PATTERNS) for (let seed = 1; seed < 300; seed++) {
    const qs = makePhonics(p, seeded(seed));
    assert.equal(qs.length, 8, p.id);
    assert.equal(qs.filter((q) => q.type === "build-chunks").length, 2, `${p.id}: two spelling questions`);
    if (p.grade >= 3) assert.equal(qs.filter((q) => q.type === "pick-sentence").length, 1, `${p.id}: a pick-the-sentence question`);
    for (const q of qs) {
      if (q.type === "build-chunks") {
        const left = [...q.tiles];
        for (const c of q.chunks) { const i = left.indexOf(c.t); assert.ok(i >= 0, `${p.id}: ${q.word} needs tile ${c.t}`); left.splice(i, 1); }
        assert.ok(left.length >= 2, `${p.id}: ${q.word} has look-alike tiles`);
        continue;
      }
      const vals = q.choices.map((c) => c.word);
      assert.ok(vals.includes(q.answer), `${p.id}: ${q.answer} in ${vals}`);
      assert.equal(new Set(vals).size, vals.length, `${p.id}: ${vals}`);
      assert.equal(vals.length, 3, `${p.id}: three choices`);
    }
  }
});

// ── oi/ou/ow: "ow" has two sounds, and the card says so ──
import { LESSONS, buildPatternLessons } from "../public/js/lessons.js";
import { STAGES, makeStage } from "../public/js/reading.js";

test("oi, oy, ou, ow card shows ow as in cow AND as in snow, read aloud, and survives Studio copies", () => {
  buildPatternLessons();
  const c = LESSONS["g2-oi-ou"];
  assert.match(c.rule, /two sounds/);
  assert.match(c.exampleHtml, />c<\/span>/); assert.match(c.exampleHtml, /🐮/); assert.match(c.exampleHtml, /☃️/); assert.match(c.exampleHtml, /sn/);
  assert.match(c.voice, /cow/); assert.match(c.voice, /snow/); assert.match(c.voice, /{{oh}}/); assert.match(c.voice, /real word/);
  // a Studio copy without any of this still gets the card
  const p = PATTERNS.find((x) => x.id === "g2-oi-ou"), saved = { ...p, teach: "old text", say: "old voice" };
  PATTERNS.splice(PATTERNS.indexOf(p), 1, saved);
  try { buildPatternLessons(); assert.match(LESSONS["g2-oi-ou"].voice, /snow/); } finally { PATTERNS.splice(PATTERNS.indexOf(saved), 1, p); buildPatternLessons(); }
});

test("oi/ou/ow: questions stay valid over seeds, and no question word is read only one way (ow words are all the ow sound)", () => {
  const stage = STAGES.find((s) => s.id === "g2-oi-ou");
  for (let seed = 1; seed < 400; seed++) for (const q of makeStage(stage, seed)) {
    if (q.choices) assert.ok(q.choices.map((c) => c.word ?? c).includes(q.answer));
    if (q.chunks) for (const c of q.chunks) if (c.t === "ow") assert.equal(c.s, "ow");
  }
  assert.ok(PATTERNS.find((x) => x.id === "g2-oi-ou").pictures.every(([s]) => !/ow:oh/.test(s)), "no oh-sound ow among the questions here");
});

// ── 4th and 5th grade: long words, word parts, roots and word cousins ──
test("4th and 5th grade: two levels each, a Meet lesson where a new idea starts, word parts light up, quiet letters too", () => {
  for (const g of [6, 7]) for (const lv of [1, 2]) assert.ok(PATTERNS.filter((p) => p.grade === g && p.level === lv).length >= 3, `grade ${g} level ${lv}`);
  const meet = PATTERNS.filter((p) => p.grade >= 6 && /^Meet\b/.test(p.title)).map((p) => p.id);
  assert.deepEqual(meet, ["g4-meet-syllables", "g4-meet-number-prefixes", "g5-meet-greek-roots", "g5-meet-word-cousins"]);
  // a root lights up as one part: tele·scope
  const greek = PATTERNS.find((p) => p.id === "g5-meet-greek-roots"), ch = chunks("tele:telluh|scope", true);
  assert.deepEqual(focusIndexes(greek, ch), [0, 1]);
  // word cousins: only the quiet letter lights up (mus·c·le)
  const cousins = PATTERNS.find((p) => p.id === "g5-meet-word-cousins");
  assert.deepEqual(focusIndexes(cousins, chunks("mus|c:|le:ul", true)), [1]);
  // listed: only the lesson's own words light up in a sentence, so "night" isn't a ph/gh word
  const ph = PATTERNS.find((p) => p.id === "g4-ph-gh");
  assert.ok(patternWord(ph, "laugh!") && patternWord(ph, "phones") && !patternWord(ph, "night") && !patternWord(ph, "high"));
});
