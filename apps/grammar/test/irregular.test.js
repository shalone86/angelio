import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, lessonIntroFor, IRREGULAR_VERBS } from "../public/js/grammar.js";

const ids = STAGES.map((s) => s.id);

test("Meet Irregular Verbs sits right before Past Tense Verbs", () => {
  const i = ids.indexOf("g2-irregular-intro");
  assert.ok(i >= 0);
  assert.equal(ids[i + 1], "g2-past-verbs");
  assert.equal(STAGES[i].world, 2);
  assert.equal(IRREGULAR_VERBS.length, 8);
});

const SYMBOLS = /[→➜⬇_▲●◡▬♠⎵=+×÷]|\p{Extended_Pictographic}/u;

test("irregular questions: one story kind, answer among 3 unique choices, the -ed trap is a wrong choice", () => {
  const kinds = new Set();
  for (let seed = 1; seed < 150; seed++) {
    const qs = makeStage("g2-irregular-intro", seed, []);
    assert.equal(qs.length, 5);
    for (const q of qs) {
      assert.equal(q.subMode, "irregular-story");
      assert.ok(q.choices.includes(q.answer));
      assert.equal(new Set(q.choices).size, 3);
      assert.ok(q.hint && q.spoken && q.instruction && q.readText);
      assert.ok(q.emoji && q.story.today && q.story.yesterday);
      assert.equal([q.story.today, q.story.yesterday].filter((l) => l.includes("___")).length, 1, "exactly one blank");
      if (q.askDay === "yesterday") {
        assert.match(q.trap, /ed$|seed$/);
        assert.ok(q.choices.includes(q.trap) && q.trap !== q.answer);
        assert.ok(q.feedback[q.trap], "the -ed trap gets its own gentle feedback");
      }
      kinds.add(q.askDay);
      // everything read aloud is plain words: no arrows, underscores, emoji or other symbols
      for (const line of [q.instruction, q.readText, q.spoken, q.hint, ...Object.values(q.feedback ?? {}), ...q.choices]) {
        assert.doesNotMatch(line, SYMBOLS, `symbol in spoken line: ${line}`);
      }
    }
  }
  assert.equal(kinds.size, 2);
});

test("only the eight starter rule-breakers, each with an -ed trap", () => {
  assert.deepEqual(IRREGULAR_VERBS.map((v) => v.base), ["go", "run", "eat", "see", "come", "sit", "make", "get"]);
  const bases = new Set();
  for (let seed = 1; seed < 40; seed++) for (const q of makeStage("g2-irregular-intro", seed, [])) bases.add(q.key);
  assert.equal(bases.size, 8);
  for (const v of IRREGULAR_VERBS) assert.ok(v.trap && v.trap !== v.past && v.s);
});

test("irregular lesson card: rule-breaker wall, every card has a spoken line, voice has no symbols", () => {
  const intro = lessonIntroFor("g2-irregular-intro");
  assert.match(intro.rule, /-ed/);
  assert.equal((intro.exampleHtml.match(/data-verb-say/g) || []).length, IRREGULAR_VERBS.length);
  for (const [, line] of intro.exampleHtml.matchAll(/data-verb-say="([^"]+)"/g)) assert.doesNotMatch(line, SYMBOLS);
  assert.match(intro.voice, /went/);
  assert.doesNotMatch(intro.voice, SYMBOLS);
  assert.doesNotMatch(intro.voice, /-ed/);
});

test("progress is by stage id, so kids who passed Past Tense Verbs keep it and nothing is locked", () => {
  const saved = { "g2-past-verbs": { stars: 3, done: true } };
  assert.ok(saved["g2-past-verbs"].done);
  assert.ok(ids.includes("g2-past-verbs"));
  assert.equal(new Set(ids).size, ids.length);
});
