// Letter Lane's built-in skills (skills.js, CODE_PATTERNS): where they sit, and that every question has one clear answer.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../public/js/phonics.js";
import { allStages, rebuildStages, makeStage, PER_STAGE, STAGES } from "../public/js/reading.js";
import { SKILL_STAGES, SKILL_CARDS, SOUND_WORDS, SWAPS, LOOK, VOWELS, swapOf } from "../public/js/skills.js";
import { LESSONS } from "../public/js/lessons.js";
import { applyPatterns } from "../public/js/content.js";

const ids = () => allStages().map((s) => s.id);
const seeds = (f) => { for (let seed = 1; seed < 300; seed++) f(seed); };

test("each skill is a level in the right grade and place, with a card read aloud", () => {
  const all = ids();
  for (const s of SKILL_STAGES) {
    assert.ok(all.includes(s.id), `${s.id} is on the menu`);
    assert.ok(STAGES.some((x) => x.id === s.id), `${s.id} is shown by Letter Lane`);
    assert.ok(LESSONS[s.id]?.voice && LESSONS[s.id].rule, `${s.id} has a card`);
  }
  const at = (a, b) => assert.ok(all.indexOf(a) < all.indexOf(b), `${a} before ${b}`);
  at("p-first-sounds", "p-last-sounds"); at("p-last-sounds", "p-b-d"); at("p-b-d", "p-p-q"); at("p-p-q", "p-rhymes");
  at("k-build", "k-vowels"); at("k-vowels", "k-short-a"); // vowels are named before the first short vowel
  at("k-short-e", "k-middle-sounds"); at("k-middle-sounds", "k-swap"); // all five vowels known first
  at("k-ck", "k-floss"); at("k-sh-ch-th", "k-wh-qu"); at("k-swap", "k-ck");
  const grade = (id) => allStages().find((s) => s.id === id).grade;
  for (const id of ["p-last-sounds", "p-b-d", "p-p-q"]) assert.equal(grade(id), 1, id);
  for (const id of ["k-vowels", "k-middle-sounds", "k-swap", "k-floss", "k-wh-qu"]) assert.equal(grade(id), 2, id);
  assert.equal(new Set(all).size, all.length, "no id twice");
});

test("every question: 8 of them, the answer is a choice once, no empty text", () => {
  for (const s of SKILL_STAGES) seeds((seed) => {
    const qs = makeStage(allStages().find((x) => x.id === s.id), seed);
    assert.equal(qs.length, PER_STAGE, s.id);
    for (const q of qs) {
      assert.ok(q.prompt && q.say && !/undefined|NaN/.test(q.say + q.prompt), `${s.id}: ${q.prompt}`);
      if (!q.choices) continue;
      const vals = q.choices.map((c) => (typeof c === "string" ? c : c.word));
      assert.equal(vals.filter((v) => v === q.answer).length, 1, `${s.id}: ${q.answer} once in ${vals}`);
      assert.equal(new Set(vals).size, vals.length, `${s.id}: ${vals}`);
    }
  });
});

test("last sounds: the answer is the last letter, and no choice is in the word or sounds close to it", () => {
  const NEAR = ["td", "pb", "gk", "gc", "fv", "sz", "mn"];
  seeds((seed) => { for (const q of makeStage({ id: "x", type: "end" }, seed)) {
    assert.equal(q.answer, q.word[q.word.length - 1]);
    for (const c of q.choices) { if (c === q.answer) continue; assert.ok(!q.word.includes(c), `${q.word}: ${c} is in the word`); assert.ok(!NEAR.some((p) => p.includes(c) && p.includes(q.answer)), `${q.word}: ${c} sounds like ${q.answer}`); }
    assert.ok(!(q.choices.includes("c") && q.choices.includes("k")));
  } });
});

test("middle sounds: the answer is the middle vowel; the other two vowels are far from it", () => {
  const CLOSE = ["ei", "ae", "au", "ou"];
  seeds((seed) => { for (const q of makeStage({ id: "x", type: "middle" }, seed)) {
    assert.equal(q.answer, q.word[1]); assert.ok(VOWELS.includes(q.answer)); assert.equal(q.choices.length, 3);
    for (const c of q.choices) assert.ok(VOWELS.includes(c) && !(c !== q.answer && CLOSE.some((p) => p.includes(c) && p.includes(q.answer))), `${q.word}: ${c}`);
  } });
});

test("vowels and consonants: exactly one right letter, and y and w are never asked", () => {
  seeds((seed) => { for (const q of makeStage({ id: "x", type: "vowel" }, seed)) {
    const v = q.choices.filter((l) => VOWELS.includes(l));
    assert.equal(v.length, q.kind === "vowel" ? 1 : 2);
    assert.equal(VOWELS.includes(q.answer), q.kind === "vowel");
    assert.ok(!q.choices.includes("y") && !q.choices.includes("w"));
  } });
});

test("Swap-a-Sound: exactly one sound differs, in the place named; both words have a picture; choices are clearly different words", () => {
  const known = new Map(SOUND_WORDS);
  for (const [a, b, where] of SWAPS) {
    assert.ok(known.has(a) && known.has(b), `${a} ${b} have pictures`);
    const diff = [...a].map((l, i) => (l === b[i] ? -1 : i)).filter((i) => i >= 0);
    assert.deepEqual(diff, [swapOf([a, b, where]).i], `${a}→${b} changes only the ${where} letter`);
  }
  seeds((seed) => { for (const q of makeStage({ id: "x", type: "swap" }, seed)) {
    assert.equal(q.letters.join(""), q.from); assert.equal(q.choices.length, 3);
    assert.ok(q.say.includes(q.from) && q.say.includes(q.where));
    assert.equal(new Set(q.choices.map((c) => c.emoji)).size, 3, "three different pictures");
  } });
});

test("b/d and p/q: a word never has its twin letter in it; the right picture is the only one that starts with the letter", () => {
  for (const [pair, { letters, words }] of Object.entries(LOOK)) for (const l of letters) {
    const twin = letters.find((x) => x !== l);
    for (const [w] of words[l]) { assert.equal(w[0], l, w); assert.ok(!w.includes(twin), `${w} has a ${twin}`); }
  }
  seeds((seed) => { for (const pair of ["bd", "pq"]) for (const q of makeStage({ id: "x", type: "look", pair }, seed)) {
    if (q.type === "letters-picture") assert.equal(q.choices.filter((c) => c.word[0] === q.letter).length, 1, q.prompt);
    else assert.deepEqual([...q.choices].sort(), LOOK[pair].letters);
  } });
});

test("wh/qu and the floss lessons are Studio-proof, and their words use only taught chunks", () => {
  for (const id of ["k-floss", "k-wh-qu"]) {
    const p = P.patternById(id);
    assert.ok(p.pictures.length >= 5 && p.sentences.length >= 6, id);
    assert.equal(new Set(p.pictures.map((x) => x[1])).size, p.pictures.length, `${id}: one picture each`);
    for (const spec of [...p.pictures.map((x) => x[0]), ...p.words]) for (const c of P.chunks(spec)) assert.ok(c.s && c.s !== c.t || c.t.length === 1 || P.CHUNK_SOUNDS[c.t], `${spec}: ${c.t}`);
  }
  for (const w of P.patternById("k-floss").pictures.concat(P.patternById("k-floss").words)) assert.match(P.wordOf(typeof w === "string" ? w : w[0]), /(ff|ll|ss|zz)$|^o?ff$|^floss$/);
  const built = P.PATTERNS.map((p) => JSON.parse(JSON.stringify(p)));
  try {
    applyPatterns(built.filter((p) => p.id !== "k-sh-ch-th" && p.id !== "k-ck").reverse()); rebuildStages();
    const all = ids();
    for (const s of SKILL_STAGES) assert.ok(all.includes(s.id), `${s.id} survives a Studio save`);
    assert.ok(all.indexOf("k-wh-qu") > all.indexOf("k-swap"), "with its anchor gone it still sits in Level 2");
    assert.equal(allStages().find((s) => s.id === "k-wh-qu").level, 2);
  } finally { applyPatterns(built); rebuildStages(); }
});

test("every card sentence is on the page for the owner (docs/wip/learning-gaps/letters-skills.md)", async () => {
  const fs = await import("node:fs"), doc = fs.readFileSync(new URL("../../../docs/wip/learning-gaps/letters-skills.md", import.meta.url), "utf8");
  for (const [id, c] of Object.entries(SKILL_CARDS)) assert.ok(doc.includes(`\`${id}\``), `${id} is listed`);
  for (const id of ["k-floss", "k-wh-qu"]) assert.ok(doc.includes(`\`${id}\``), `${id} is listed`);
});
