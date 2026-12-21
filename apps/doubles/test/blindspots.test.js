import { test } from "node:test";
import assert from "node:assert/strict";
import { UPPER_STAGES, upperIntro, makeUpperRaw } from "../public/js/upper.js";

const stage = (id) => UPPER_STAGES.find((s) => s.id === id);
const shown = (c) => `${c.rule} ${c.exampleHtml}`.replace(/<[^>]+>/g, "");

test("g4-factor-pairs explains composite (shown and spoken)", () => {
  const c = upperIntro(stage("g4-factor-pairs"));
  assert.match(shown(c), /more than one rectangle is composite/);
  assert.match(c.voice, /more than one rectangle, like 12, is composite/);
});

test("g5-decimal-doubles teaches hundredths, money pieces and halving an odd number", () => {
  const c = upperIntro(stage("g5-decimal-doubles"));
  for (const re of [/Hundredths work the same/i, /dollars, dimes/, /pennies/, /half of 9/i]) { assert.match(c.rule + " " + c.voice, re); }
  assert.match(c.voice, /dollars, dimes and pennies/);
  // and the questions really use hundredths, money and an odd half
  const qs = [...Array(60).keys()].flatMap((i) => makeUpperRaw(stage("g5-decimal-doubles"), i + 1));
  assert.ok(qs.some((q) => /\.\d\d\b/.test(q.instruction)), "hundredths asked");
  assert.ok(qs.some((q) => /\$/.test(q.instruction)), "money asked");
});

test("g5-words-to-math covers the 'times as big / half as big' comparison questions", () => {
  const c = upperIntro(stage("g5-words-to-math"));
  assert.match(shown(c), /3 times as big/);
  assert.match(shown(c), /half as big/);
  assert.match(c.voice, /3 times as big as 18 plus 7/);
  assert.match(c.voice, /half as big/);
});

test("g4-area-hundreds card names thousands and shows a 4-digit example", () => {
  const c = upperIntro(stage("g4-area-hundreds"));
  assert.match(shown(c), /thousands/);
  assert.match(shown(c), /2 × 1,234/);
  assert.match(c.voice, /thousands box/);
  const qs = [...Array(60).keys()].flatMap((i) => makeUpperRaw(stage("g4-area-hundreds"), i + 1));
  assert.ok(qs.some((q) => /1,000/.test(q.instruction)));
});
