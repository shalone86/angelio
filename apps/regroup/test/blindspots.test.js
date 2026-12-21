import { test } from "node:test";
import assert from "node:assert/strict";
import { stageById } from "../public/js/math.js";
import { SENSE_LEVELS } from "../public/js/sense.js";
import { introFor, senseIntro } from "../public/js/lessons.js";

const text = (c) => `${c.rule} ${c.exampleHtml}`.replace(/<[^>]+>/g, "");
const level = (id) => SENSE_LEVELS.find((l) => l.id === id);

test("5-meet says what the decimal point, a tenth and a hundredth are (shown and spoken)", () => {
  const c = introFor(stageById("5-meet"));
  assert.match(text(c), /decimal point/);
  assert.match(text(c), /tenths \(1 of 10 equal parts of a whole\) and hundredths \(1 of 100\)/);
  assert.match(c.voice, /decimal point/);
  assert.match(c.voice, /tenths[^.]*one of ten equal parts/);
});

test("1-meet names lane, digit and sign (shown and spoken); other worlds don't repeat it", () => {
  const c = introFor(stageById("1-meet"));
  for (const w of ["lane", "digit", "sign"]) { assert.match(text(c), new RegExp(w)); assert.match(c.voice, new RegExp(w)); }
  assert.doesNotMatch(text(introFor(stageById("2-meet"))), /A lane is one column/);
});

test("sense-2/3/4 cards call the parts 'expanded form'", () => {
  for (const id of ["sense-2", "sense-3", "sense-4"]) {
    const c = senseIntro(level(id));
    assert.match(c.rule, /expanded form/, id);
    assert.match(c.voice, /expanded form/, id);
  }
});

test("sense-dec teaches the zero at the end before asking 'same as 0.5'", () => {
  const c = senseIntro(level("sense-dec"));
  assert.match(c.rule, /zero at the end of a decimal doesn't change it/);
  assert.match(c.voice, /zero at the end of a decimal doesn't change it/);
});

test("4-zeros puts 'a 0 has nothing to give' in the visible rule and the voice", () => {
  const c = introFor(stageById("4-zeros"));
  assert.match(c.rule, /0<\/b> has nothing to give/);
  assert.match(c.voice, /zero has nothing to give/);
});
