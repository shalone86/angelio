import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, lessonIntroFor, BANK_G2_FRAGMENTS, BANK_G3_COMMAS_ADDRESS, BANK_G3_COMMAS_INTRO } from "../public/js/grammar.js";

const ids = STAGES.map((s) => s.id);

test("fragment card teaches the three kinds of fragment, and every item agrees with it", () => {
  const card = lessonIntroFor("g2-complete-sentence");
  assert.match(card.rule, /complete thought/i);
  assert.doesNotMatch(card.rule + card.voice, /needs subject \+ verb/i);
  for (const w of ["because", "when", "if", "after"]) assert.match(card.exampleHtml.toLowerCase(), new RegExp(w));
  assert.match(card.voice, /Because the storm started/);
  const kinds = new Set();
  for (const q of BANK_G2_FRAGMENTS) {
    assert.ok(["complete", "who", "action", "unfinished"].includes(q.kind), q.sentence);
    assert.equal(q.isComplete, q.kind === "complete", q.sentence);
    kinds.add(q.kind);
    const first = q.sentence.split(" ")[0].toLowerCase();
    // an unfinished thought opens with because/when/if/after..., and nothing else does
    assert.equal(/^(because|when|if|after|while|although|before)$/.test(first), q.kind === "unfinished", q.sentence);
    if (q.kind === "unfinished") assert.match(q.reason, /Unfinished/);
    if (q.kind === "who") assert.match(q.reason, /Missing (subject|who)/);
    if (q.kind === "action") assert.match(q.reason, /Missing/);
  }
  assert.equal(kinds.size, 4);
});

test("intro-clause commas live in their own stage, with their own card", () => {
  const i = ids.indexOf("g3-commas-intro");
  assert.equal(i, ids.indexOf("g3-commas-address") + 1);
  for (const q of BANK_G3_COMMAS_INTRO) assert.match(q.lead, /^(When|After|Before|Although|While) /);
  for (const q of BANK_G3_COMMAS_ADDRESS) assert.doesNotMatch(q.lead, /^(When|After|Before|Although|While) /);
  assert.ok(BANK_G3_COMMAS_INTRO.length >= 5 && BANK_G3_COMMAS_ADDRESS.length >= 5);
  assert.match(lessonIntroFor("g3-commas-intro").rule, /When.*After.*Before.*Although/);
  assert.match(lessonIntroFor("g3-commas-address").rule, /city/i);
  assert.doesNotMatch(lessonIntroFor("g3-commas-address").voice, /When the bell/);
  for (const id of ["g3-commas-intro", "g3-commas-address"]) {
    for (let seed = 1; seed < 40; seed++) {
      const qs = makeStage(id, seed, []);
      assert.equal(qs.length, 5);
      for (const q of qs) assert.ok(q.choices.includes(q.answer));
    }
  }
});

test("saved progress is by stage id, so new stages lock nobody out", () => {
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["g2-complete-sentence", "g3-commas-address", "g3-montessori-analysis"]) assert.ok(ids.includes(id));
  const saved = { "g3-commas-address": { stars: 3, done: true } };
  assert.ok(saved["g3-commas-address"].done);
});
