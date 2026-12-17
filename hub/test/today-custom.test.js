// The lesson builder (For grown-ups): a grown-up's own Today's Lesson for a track, for some days or until changed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { savePlan, markStepDone, recordDone } from "../public/js/today.js";
import { customOf, readCustom, saveCustom, clearCustom, lastDay, addDays, MAX_STEPS } from "../public/today/custom.js";
import { trackView } from "../public/today/track-view.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const lang = [{ app: "write", stage: "g2-bme", title: "First, Next, Last" }, { app: "spell", stage: "g2-magic-e", title: "Magic e" }];
const D = "2026-12-17";

test("a plan lasts its days: from today through the last day, then it is automatic again", () => {
  const s = mem();
  assert.ok(saveCustom(s, "language", lang, 3, D));
  assert.equal(addDays(D, 2), "2026-12-19");
  assert.equal(lastDay(customOf("language", s, D)), "2026-12-19");
  for (const d of [D, "2026-12-18", "2026-12-19"]) assert.deepEqual(readCustom("language", s, d).steps.map((x) => x.stage), ["g2-bme", "g2-magic-e"], d);
  assert.equal(readCustom("language", s, "2026-12-20"), null, "over after 3 days");
  assert.equal(readCustom("math", s, D), null, "math stays automatic");
  saveCustom(s, "math", [{ app: "regroup", stage: "2-add", title: "Add" }], 0, D);
  assert.ok(readCustom("math", s, "2027-03-01"), "0 days = until changed");
  assert.ok(clearCustom(s, "math", D));
  assert.equal(readCustom("math", s, D), null);
  assert.ok(readCustom("language", s, D), "clearing math keeps language");
});

test("only the track's own games, no repeats, at most 6; no lessons = automatic", () => {
  const s = mem();
  const many = Array.from({ length: 9 }, (_, i) => ({ app: "grammar", stage: `g2-s${i}`, title: `S${i}` }));
  saveCustom(s, "language", [{ app: "regroup", stage: "2-add", title: "Add" }, lang[0], lang[0], ...many], 1, D);
  const c = readCustom("language", s, D);
  assert.equal(c.steps.length, MAX_STEPS);
  assert.ok(c.steps.every((x) => x.app !== "regroup"), "a math game can't go in Language");
  assert.equal(c.steps.filter((x) => x.stage === "g2-bme").length, 1);
  saveCustom(s, "language", [], 3, D);
  assert.equal(readCustom("language", s, D), null);
});

test("the Today page uses the grown-up's plan instead of picking, marked as picked", () => {
  const s = mem();
  saveCustom(s, "language", lang, 1, D);
  const v = trackView("language", "2", { store: s, date: D });
  assert.equal(v.state, "ready");
  assert.deepEqual(v.plan.steps.map((x) => x.stage), ["g2-bme", "g2-magic-e"]);
  assert.deepEqual(v.plan.steps[0].why, { kind: "picked" });
  assert.equal(v.plan.grade, "2");
});

test("today's lesson already started: the plan begins tomorrow; not started: it takes over today", () => {
  const s = mem();
  const auto = { track: "language", grade: "2", steps: [{ app: "grammar", stage: "g2-mix", title: "Mix" }] };
  savePlan(s, auto, { date: D });
  saveCustom(s, "language", lang, 1, D); // picked but nothing done yet: swapped now
  assert.equal(trackView("language", "2", { store: s, date: D }).plan.steps[0].stage, "g2-bme");
  const s2 = mem();
  savePlan(s2, auto, { date: D });
  markStepDone(s2, "language", auto.steps[0], D);
  saveCustom(s2, "language", lang, 1, D);
  assert.equal(customOf("language", s2, D).from, "2026-12-18");
  assert.equal(trackView("language", "2", { store: s2, date: D }).plan.steps[0].stage, "g2-mix", "today's started lesson stays");
  assert.equal(trackView("language", "2", { store: s2, date: "2026-12-18" }).plan.steps[0].stage, "g2-bme", "tomorrow: the grown-up's");
  const s3 = mem();
  recordDone(s3, "language", D);
  saveCustom(s3, "language", lang, 2, D);
  assert.equal(customOf("language", s3, D).from, "2026-12-18", "done today: starts tomorrow");
});

test("odd saved data is ignored", () => {
  const s = mem();
  s.setItem("today:v1", JSON.stringify({ custom: { language: { steps: lang, from: "soon", days: 2 }, math: { steps: "x", from: D, days: 1 } } }));
  assert.equal(readCustom("language", s, D), null);
  assert.equal(readCustom("math", s, D), null);
  s.setItem("today:v1", "{oops");
  assert.equal(readCustom("language", s, D), null);
});
