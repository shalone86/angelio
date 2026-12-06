// Grammar Sense: quick rounds of 8 for grades 1 to 5. Every question is right, reads well aloud,
// and grades 4 and 5 cover every topic of their Grammar! levels with new sentences.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SENSE_LEVELS, SENSE_BANKS, SENSE_TOPICS, SENSE_QUESTIONS_PER_ROUND, makeSenseRound, plainTitle, filled } from "../public/js/sense.js";
import { PARTS_OF_SPEECH, STAGES } from "../public/js/grammar.js";
import { UPPER_BANKS } from "../public/js/upper.js";
import { spoken } from "../public/js/kit/speech.js";

const read = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");
const SYMBOLS = /[→➜⬇▲●◡▬♠⎵=+×÷*<>]|\p{Extended_Pictographic}/u;
const all = () => Object.entries(SENSE_BANKS).flatMap(([id, bank]) => bank.map((it) => [id, it]));

test("five grades, each with its own bank", () => {
  assert.deepEqual(SENSE_LEVELS.map((l) => l.grade), [1, 2, 3, 4, 5]);
  assert.deepEqual(SENSE_LEVELS.map((l) => l.id), ["sense-g1", "sense-g2", "sense-g3", "sense-g4", "sense-g5"]);
  for (const l of SENSE_LEVELS) {
    assert.ok(SENSE_BANKS[l.id]?.length >= SENSE_QUESTIONS_PER_ROUND, `${l.id} has a full round`);
    assert.ok(l.title && l.emoji && l.blurb, l.id);
  }
});

test("every question: answer among its choices, no repeats, a hint, a known part of speech", () => {
  for (const [id, it] of all()) {
    const tag = `${id}: ${it.sentence ?? it.q}`;
    assert.ok(it.q, `${tag}: no question`);
    assert.ok(it.choices.length >= 2 && it.choices.length <= 4, `${tag}: ${it.choices.length} choices`);
    assert.ok(it.choices.includes(it.answer), `${tag}: answer missing from choices`);
    assert.equal(new Set(it.choices).size, it.choices.length, `${tag}: duplicate choices`);
    assert.ok(it.hint, `${tag}: no hint`);
    if (it.pos) assert.ok(PARTS_OF_SPEECH[it.pos], `${tag}: unknown part of speech ${it.pos}`);
    for (const [wrong, line] of Object.entries(it.feedback ?? {})) {
      assert.ok(it.choices.includes(wrong) && wrong !== it.answer, `${tag}: feedback for a choice that isn't a wrong one`);
      assert.ok(line, tag);
    }
  }
});

test("grades 4 and 5: sentences end well, a blank appears once, and the filled sentence reads right", () => {
  for (const id of ["sense-g4", "sense-g5"]) {
    for (const it of SENSE_BANKS[id]) {
      const tag = `${id}: ${it.sentence ?? it.answer}`;
      if (it.sentence) {
        assert.match(it.sentence, /[.?!]$/, `${tag}: sentence doesn't end with a mark`);
        const blanks = it.sentence.split("_____").length - 1;
        assert.ok(blanks <= 1, `${tag}: ${blanks} blanks`);
        if (blanks) {
          const done = filled(it);
          assert.doesNotMatch(done, /_/, tag);
          assert.match(done, /^[A-Z]/, `${tag}: filled sentence starts small`);
        } else {
          // ask questions: the answer is a piece of the sentence
          assert.ok(it.sentence.includes(it.answer), `${tag}: answer isn't in the sentence`);
          assert.ok(it.spoken, `${tag}: nothing to read back`);
        }
      } else {
        assert.match(plainTitle(it.answer), /[.?!]$/, `${tag}: whole-sentence answer without an end mark`);
        for (const c of it.choices) assert.match(plainTitle(c), /[.?!]$/, `${tag}: choice ${c}`);
      }
      // what is read aloud has no symbols
      for (const line of [it.hint, it.spoken, ...Object.values(it.feedback ?? {})].filter(Boolean)) {
        assert.doesNotMatch(line, SYMBOLS, `${tag}: symbol in a spoken line: ${line}`);
        assert.doesNotMatch(spoken(line), /undefined|NaN|_/, tag);
      }
    }
  }
});

test("grades 4 and 5 cover every topic of their Grammar! levels", () => {
  for (const g of [4, 5]) {
    const levelBanks = STAGES.filter((s) => s.world === g && s.mode === "upper").map((s) => s.bank);
    assert.deepEqual(Object.keys(SENSE_TOPICS[g]).sort(), [...levelBanks].sort(), `grade ${g} topics match its levels`);
    for (const [topic, bank] of Object.entries(SENSE_TOPICS[g])) assert.ok(bank.length >= 4, `grade ${g} ${topic}: ${bank.length} questions`);
  }
});

test("grades 4 and 5 use new sentences, not the ones from the Grammar! levels", () => {
  const seen = new Set(Object.values(UPPER_BANKS).flat().flatMap((it) => [it.prompt, it.correct].filter(Boolean).map(plainTitle)));
  for (const id of ["sense-g4", "sense-g5"]) {
    for (const it of SENSE_BANKS[id]) {
      const line = plainTitle(it.sentence ?? it.answer);
      assert.ok(!seen.has(line), `${id}: "${line}" is already in a Grammar! level`);
    }
  }
});

test("a round is 8 questions: one per topic, and 5th grade adds one from 4th grade", () => {
  for (let i = 0; i < 40; i++) {
    const g4 = makeSenseRound("sense-g4");
    assert.equal(g4.length, SENSE_QUESTIONS_PER_ROUND);
    assert.deepEqual(g4.map((q) => q.topic).sort(), Object.keys(SENSE_TOPICS[4]).sort());
    const g5 = makeSenseRound("sense-g5");
    assert.equal(g5.length, SENSE_QUESTIONS_PER_ROUND);
    assert.equal(g5.filter((q) => q.grade === 5).length, Object.keys(SENSE_TOPICS[5]).length);
    assert.equal(g5.filter((q) => q.grade === 4).length, SENSE_QUESTIONS_PER_ROUND - Object.keys(SENSE_TOPICS[5]).length);
    for (const q of [...g4, ...g5]) assert.ok(q.choices.includes(q.answer));
  }
  // grades 1 to 3 still play their whole bank of 8
  for (const id of ["sense-g1", "sense-g2", "sense-g3"]) {
    assert.deepEqual(makeSenseRound(id).map((q) => q.q).sort(), SENSE_BANKS[id].map((q) => q.q).sort());
  }
});

test("the play screen shows the sentence, fills its blank, stacks long answers, and slants book titles", () => {
  const view = read("js/senseview.js");
  assert.match(view, /data-sentence/);
  assert.match(view, /sentenceHtml\(q, true\)/);
  assert.match(view, /phrase-choices/);
  assert.match(view, /title-i/);
  assert.match(view, /q\.feedback\?\.\[val\]/);
  assert.match(read("css/app.css"), /\.sense-sentence \{/);
  assert.match(read("sw.js"), /"js\/sense\.js"/);
});
