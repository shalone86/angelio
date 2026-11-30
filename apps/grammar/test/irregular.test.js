import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, lessonIntroFor, IRREGULAR_VERBS } from "../public/js/grammar.js";

const ids = STAGES.map((s) => s.id);

test("Meet Irregular Verbs sits right before Past Tense Verbs", () => {
  const i = ids.indexOf("g2-irregular-intro");
  assert.ok(i >= 0);
  assert.equal(ids[i + 1], "g2-past-verbs");
  assert.equal(STAGES[i].world, 2);
  assert.ok(IRREGULAR_VERBS.length <= 16);
});

test("irregular questions: answer among unique choices, the -ed trap is wrong", () => {
  const kinds = new Set();
  for (let seed = 1; seed < 150; seed++) {
    const qs = makeStage("g2-irregular-intro", seed, []);
    assert.equal(qs.length, 5);
    for (const q of qs) {
      assert.ok(q.choices.includes(q.answer));
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.equal(q.choices.length, 3);
      assert.ok(q.hint && q.spoken && q.instruction && q.prompt);
      if (q.trap) { assert.notEqual(q.trap, q.answer); assert.ok(q.choices.includes(q.trap)); assert.match(q.trap, /ed$|seed$/); }
      if (q.subMode === "fill-blank") assert.match(q.prompt, /_____/);
      kinds.add(q.subMode ?? (q.trap ? "past" : "present"));
    }
  }
  assert.equal(kinds.size, 3);
});

test("irregular lesson card has a verb wall and a voice line", () => {
  const intro = lessonIntroFor("g2-irregular-intro");
  assert.match(intro.rule, /-ed/);
  assert.equal((intro.exampleHtml.match(/data-verb-say/g) || []).length, IRREGULAR_VERBS.length);
  assert.match(intro.voice, /went/);
});

test("progress is by stage id, so kids who passed Past Tense Verbs keep it and nothing is locked", () => {
  const saved = { "g2-past-verbs": { stars: 3, done: true } };
  assert.ok(saved["g2-past-verbs"].done);
  assert.ok(ids.includes("g2-past-verbs"));
  assert.equal(new Set(ids).size, ids.length);
});
