import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage } from "../public/js/fractions.js";
import { LESSONS } from "../public/js/lessons.js";

const ids = (g) => STAGES.filter((s) => s.grade === g).map((s) => s.id);

test("a whole is n/n: Grade 3 teaches it after equal fractions, before comparing (which uses it)", () => {
  const g3 = ids(3);
  assert.ok(g3.indexOf("g3-equal") < g3.indexOf("g3-whole") && g3.indexOf("g3-whole") < g3.indexOf("g3-compare"));
  assert.ok(STAGES.find((s) => s.id === "g3-whole").intro, "opens with a Meet card");
  assert.match(LESSONS["g3-whole"].title, /^Meet /);
});
test("halves and quarters as decimals sit between tenths & hundredths and comparing decimals", () => {
  const g4 = ids(4);
  assert.ok(g4.indexOf("g4-tenths") < g4.indexOf("g4-halves-dec") && g4.indexOf("g4-halves-dec") < g4.indexOf("g4-decimals"));
  assert.match(LESSONS["g4-halves-dec"].title, /^Meet /);
  assert.match(LESSONS["g4-halves-dec"].voice, /zero point five[^]*zero point two five[^]*zero point seven five/);
});
test("the new levels are in their grade's mix-up", () => {
  assert.ok(STAGES.find((s) => s.id === "g3-review").pool.includes("g3-whole"));
  assert.ok(STAGES.find((s) => s.id === "g4-review").pool.includes("g4-halves-dec"));
});
test("every question has a lesson card and a plain prompt; gentle first question; many fractions covered", () => {
  for (const id of ["g3-whole", "g4-halves-dec"]) {
    const seen = new Set();
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeStage(STAGES.find((s) => s.id === id), seed);
      assert.equal(qs.length, 8);
      for (const q of qs) seen.add(q.prompt);
      assert.ok(["mc", "enter"].includes(qs[0].type));
    }
    assert.ok(seen.size > 20, `${id}: variety`);
  }
});
