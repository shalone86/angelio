import { test } from "node:test";
import assert from "node:assert/strict";
import { roundTo, bracket, EST_LEVELS, makeEstLevel, EST_PER_ROUND, estForGrade } from "../public/js/estimate.js";
import { estIntro, demoFrames } from "../public/js/estlessons.js";
import { STAGES } from "../public/js/math.js";
import { stagesFor, isDone } from "../public/js/today.js";

test("rounding: the 5 rule and edges", () => {
  assert.equal(roundTo(95, 10), 100);
  assert.equal(roundTo(450, 100), 500);
  assert.equal(roundTo(45, 10), 50);
  assert.equal(roundTo(44, 10), 40);
  assert.equal(roundTo(649, 100), 600);
  assert.equal(roundTo(650, 100), 700);
  assert.equal(roundTo(999, 100), 1000);
  assert.equal(roundTo(4500, 1000), 5000);
  assert.equal(roundTo(4499, 1000), 4000);
  assert.deepEqual(bracket(37, 10), { lo: 30, hi: 40, up: true, tie: false });
  assert.equal(bracket(45, 10).tie, true);
});

test("every round: 6 questions, one right answer, unique choices, nothing broken", () => {
  for (const level of EST_LEVELS) {
    for (let seed = 1; seed < 300; seed++) {
      const qs = makeEstLevel(level, seed);
      assert.equal(qs.length, EST_PER_ROUND, level.id);
      for (const q of qs) {
        const labels = q.choices.map((c) => c.label), values = q.choices.map((c) => c.value);
        assert.equal(new Set(values).size, values.length, `${level.id}: unique choices`);
        assert.equal(new Set(labels).size, labels.length);
        assert.equal(values.filter((v) => v === q.answer).length, 1, `${level.id} ${q.type}: exactly one best`);
        for (const t of [q.ask, q.say, q.hint, q.explain, q.explainSay]) assert.ok(t && !/undefined|NaN|\[object/.test(t), `${level.id}: ${t}`);
        if (q.type === "line" || q.type === "choice") {
          assert.equal(q.answer, roundTo(q.n, q.p));
          assert.ok(values.every((v) => v > 0) && q.answer % q.p === 0);
        }
        if (q.type === "line") assert.deepEqual(values, [q.lo, q.hi]);
        if (q.type === "estimate") {
          assert.equal(q.answer, q.op === "add" ? roundTo(q.a, q.p) + roundTo(q.b, q.p) : roundTo(q.a, q.p) - roundTo(q.b, q.p));
          assert.ok(q.answer > 0);
          assert.ok(Math.abs(q.answer - (q.op === "add" ? q.a + q.b : q.a - q.b)) <= q.p, "estimate is close");
        }
        if (q.type === "check") {
          const close = Math.abs(q.claim - q.best) <= q.p;
          assert.equal(q.answer, close, `${level.id}: yes only when the claim is close`);
        }
      }
    }
  }
});

test("the sums level asks what the spec asks", () => {
  const level = EST_LEVELS.find((l) => l.id === "est-sum");
  const qs = makeEstLevel(level, 5);
  assert.ok(qs.some((q) => q.type === "estimate" && q.p === 100 && q.choices.length === 3));
  assert.ok(qs.filter((q) => q.type === "check").length === 2);
  assert.equal(new Set(qs.filter((q) => q.type === "check").map((q) => q.answer)).size, 2, "one yes, one no");
});

test("stages sit in the right grades, in order", () => {
  assert.deepEqual(EST_LEVELS.map((l) => [l.id, l.grade]), [["est-round-10", 2], ["est-round-100", 3], ["est-sum", 3], ["est-any", 4]]);
  assert.deepEqual(estForGrade(3).map((l) => l.id), ["est-round-100", "est-sum"]);
  assert.ok(EST_LEVELS.every((l, i) => i === 0 || l.grade >= EST_LEVELS[i - 1].grade));
});

test("every stage has a Meet card and a demo that explain ≈ as about", () => {
  for (const l of EST_LEVELS) {
    const c = estIntro(l);
    for (const k of ["title", "rule", "voice", "exampleHtml"]) assert.ok(c[k] && !/undefined|NaN/.test(c[k]), `${l.id} ${k}`);
    assert.match(c.rule, /≈/); assert.match(c.rule, /about/);
    const frames = demoFrames(l);
    assert.ok(frames.length >= 5);
    assert.ok(frames.every((f) => f.say && !/undefined|NaN/.test(f.say + (f.html ?? "") + (f.rows ?? []).join(""))));
  }
});

test("Today's Lesson lists them, and old stage ids and progress are unchanged", () => {
  assert.ok(stagesFor("2").some((s) => s.id === "est-round-10"));
  assert.deepEqual(stagesFor("3").map((s) => s.id).slice(-2), ["est-round-100", "est-sum"]);
  assert.deepEqual(stagesFor("4").map((s) => s.id).slice(-1), ["est-any"]);
  assert.deepEqual(stagesFor("2").filter((s) => ["2-add", "2-sub", "2-mix"].includes(s.id)).map((s) => s.id), ["2-add", "2-sub", "2-mix"]);
  assert.deepEqual(stagesFor("PreK"), []);
  assert.ok(!STAGES.some((s) => s.id.startsWith("est")), "estimation is beside the trading stages, not inside them");
  const saved = { levels: { "2-add": { done: 1, stars: 3 }, "est-sum": { done: 1, stars: 2 } } };
  assert.ok(isDone(saved, "2-add") && isDone(saved, "est-sum") && !isDone(saved, "est-any"));
});
