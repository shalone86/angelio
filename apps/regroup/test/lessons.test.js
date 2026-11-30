import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/math.js";
import { SENSE_LEVELS } from "../public/js/sense.js";
import { introFor, senseIntro } from "../public/js/lessons.js";
import { vary, leadIn } from "../public/js/kit/vary.js";

test("every level has a complete 'How it works' card", () => {
  const cards = [...STAGES.map(introFor), ...SENSE_LEVELS.map(senseIntro)];
  for (const c of cards) {
    for (const k of ["title", "rule", "voice", "exampleHtml"]) {
      assert.ok(c[k], `missing ${k}`);
      assert.doesNotMatch(String(c[k]), /undefined|NaN|\[object/, `${c.title}: ${k}`);
    }
  }
});

test("varied prompts never repeat twice in a row", () => {
  let prev = "";
  for (let i = 0; i < 200; i++) { const x = leadIn(); assert.notEqual(x, prev); prev = x; }
  assert.equal(vary("one", ["only"]), "only");
});

test("sub and mix cards for 3 and 4 digits show the borrow-across-zero example", () => {
  for (const s of STAGES.filter((x) => x.op !== "add")) {
    const c = introFor(s);
    const has = /lesson-zero/.test(c.exampleHtml);
    assert.equal(has, s.places >= 3, s.id);
    if (has) {
      assert.match(c.voice, /zero/i);
      assert.doesNotMatch(c.exampleHtml + c.voice, /undefined|NaN/);
    }
  }
  const c = introFor(STAGES.find((x) => x.id === "2-sub"));
  const text = c.exampleHtml.replace(/<[^>]+>/g, "");
  assert.match(text, /402 − 158/);
  assert.match(text, /402 → 3 hundreds, 9 tens, 12 ones/);
});

test("saved progress keeps working: level ids are unchanged", () => {
  const ids = STAGES.map((s) => s.id);
  assert.deepEqual(ids, ["1-add", "1-sub", "1-mix", "2-add", "2-sub", "2-mix", "3-add", "3-sub", "3-mix"]);
});
