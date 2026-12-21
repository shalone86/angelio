import { test } from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "../public/js/lessons.js";

const shown = (id) => `${LESSONS[id].rule} ${LESSONS[id].exampleHtml}`.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const said = (id) => LESSONS[id].voice;

test("g2-shade teaches top and bottom number before 'type the top number and the bottom number'", () => {
  assert.match(shown("g2-shade"), /top number is how many parts are shaded/);
  assert.match(shown("g2-shade"), /bottom number is how many equal parts in all/);
  assert.match(said("g2-shade"), /top number is how many parts are shaded/);
  assert.match(said("g2-shade"), /bottom number is how many equal parts/);
});

test("g3-compare shows all three signs and which way < > open (shown and spoken)", () => {
  const t = shown("g3-compare");
  for (const w of ["<", "=", ">", "less than", "greater than", "the same", "open side"]) assert.ok(t.includes(w), w);
  assert.match(said("g3-compare"), /less than[^]*greater than[^]*the same[^]*open side/);
});

test("g4-equiv teaches dividing for 'make it simpler'", () => {
  assert.match(shown("g4-equiv"), /simpler[^]*divide/);
  assert.match(said("g4-equiv"), /simpler[^]*divide the top and the bottom/);
});

test("g4-addsub says an answer can be more than 1 whole (12/8) before g4-mixed", () => {
  assert.match(shown("g4-addsub"), /more than 1 whole[^]*12\/8/);
  assert.match(said("g4-addsub"), /twelve eighths is more than one whole/);
});

test("g4-compare says how to find a same bottom number", () => {
  assert.match(shown("g4-compare"), /count by the bigger bottom number/);
  assert.match(shown("g4-compare"), /6, 12, 18, 24, 30/);
  assert.match(said("g4-compare"), /count by the bigger bottom number/);
});
