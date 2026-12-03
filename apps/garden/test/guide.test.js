import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TUTORIAL_STEPS, FRUIT_HINTS, BUG_HINTS, createHints, tutorialStepsFor } from "../public/js/guide.js";
import { STAGES } from "../public/js/stages.js";

test("the tutorial teaches both jobs, with a line to read aloud for each", () => {
  assert.deepEqual(TUTORIAL_STEPS.map((s) => s.id), ["bug", "fruit"]);
  assert.ok(TUTORIAL_STEPS[0].line.includes("bugs") && TUTORIAL_STEPS[1].line.includes("fruit"));
});

test("the Night Vigil has no fruit to pick, so its tutorial is bugs only", () => {
  const vigil = STAGES.find((s) => s.vigil), normal = STAGES.find((s) => !s.vigil && !s.endless);
  assert.equal(tutorialStepsFor(vigil).length, 1);
  assert.equal(tutorialStepsFor(normal).length, 2);
});

test("hint lines are varied and gentle", () => {
  assert.ok(FRUIT_HINTS.length >= 3 && BUG_HINTS.length >= 3);
  assert.ok(FRUIT_HINTS.some((l) => /fruit/i.test(l)));
  for (const l of [...FRUIT_HINTS, ...BUG_HINTS]) assert.ok(!/wrong|bad|stop/i.test(l));
});

test("hint: fruit idle for 10 s with ripe wanted fruit points the hand, then waits", () => {
  const h = createHints();
  const got = [];
  for (let t = 0; t < 40; t += 0.1) { const k = h.tick(0.1, { wanted: true, pests: 0 }); if (k) got.push([t, k]); }
  assert.equal(got[0][1], "fruit");
  assert.ok(got[0][0] >= 9.5 && got[0][0] <= 10.5);
  assert.ok(got[1][0] - got[0][0] >= 9.5, "never nags more often than the idle time");
});

test("hint: picking fruit resets the timer; no ripe fruit means no hint", () => {
  const h = createHints();
  for (let t = 0; t < 30; t += 0.1) { if (Math.round(t * 10) % 80 === 0) h.noted("fruit"); assert.equal(h.tick(0.1, { wanted: true, pests: 0 }), null); }
  const h2 = createHints();
  for (let t = 0; t < 60; t += 0.1) assert.equal(h2.tick(0.1, { wanted: false, pests: 0 }), null);
});

test("hint: ignored bugs get the hand, and shooing resets it", () => {
  const h = createHints();
  let k = null;
  for (let t = 0; t < 11 && !k; t += 0.1) k = h.tick(0.1, { wanted: false, pests: 2 });
  assert.equal(k, "bug");
  const h2 = createHints();
  for (let t = 0; t < 30; t += 0.1) { if (Math.round(t * 10) % 70 === 0) h2.noted("bug"); assert.equal(h2.tick(0.1, { wanted: false, pests: 1 }), null); }
});

test("the app wires the tutorial: replay button, remembered, lines read aloud, cached offline", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(app.includes("data-help") && app.includes("guideSeen"));
  assert.ok(app.includes("spoke(line)") && app.includes("step.line") && app.includes("say(bubble, line)"), "tutorial lines go through say(), which reads aloud");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("js/guide.js"));
});
