import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAGES, PROBLEMS_PER_STAGE, digits, fromDigits, addPlan, subPlan, makeStage, regroupCols, crossesZero,
  difficulty, exampleFor, starsFor, lengthOf, zeroExampleFor, hasZeroDemo,
} from "../public/js/math.js";

test("digits are ones first and round-trip", () => {
  assert.deepEqual(digits(347, 3), [7, 4, 3]);
  assert.deepEqual(digits(5, 2), [5, 0]);
  assert.equal(fromDigits([7, 4, 3]), 347);
});

test("addition carries 1 to the column on the left", () => {
  const p = addPlan(27, 15, 2);
  assert.deepEqual(p.cols.map((c) => c.sum), [12, 4]);
  assert.deepEqual(p.cols.map((c) => c.digit), [2, 4]);
  assert.deepEqual(p.cols.map((c) => c.carryIn), [0, 1]);
  assert.equal(p.answer, 42);
});

test("subtraction trades 1 from the left, even across zeros", () => {
  const p = subPlan(42, 17, 2);
  assert.deepEqual(p.cols.map((c) => c.work), [12, 3]);
  assert.deepEqual(p.cols.map((c) => c.digit), [5, 2]);

  const z = subPlan(5203, 1847, 4);
  assert.deepEqual(z.cols[0].chain, [2, 1]); // hundreds → tens → ones
  assert.deepEqual(z.cols.map((c) => c.work), [13, 9, 11, 4]);
  assert.equal(fromDigits(z.cols.map((c) => c.digit)), 3356);
});

test("every plan's digits spell the answer", () => {
  for (let a = 10; a < 1000; a += 7) {
    for (let b = 1; b < a; b += 13) {
      assert.equal(fromDigits(subPlan(a, b, 3).cols.map((c) => c.digit)), a - b);
      if (a + b < 1000) assert.equal(fromDigits(addPlan(a, b, 3).cols.map((c) => c.digit)), a + b);
    }
  }
});

test("watch-how examples regroup", () => {
  for (const s of STAGES.filter((x) => ["add", "sub", "mix"].includes(x.kind))) assert.ok(regroupCols(exampleFor(s)).length >= 1, s.id);
});

test("stars: 3 only with no hints and at most 1 mistake", () => {
  assert.equal(starsFor(0), 3);
  assert.equal(starsFor(1), 3);
  assert.equal(starsFor(2), 2);
  assert.equal(starsFor(4), 2);
  assert.equal(starsFor(5), 1);
  assert.equal(starsFor(9), 1);
  assert.equal(starsFor(0, 1), 2, "a hint costs the third star");
  assert.equal(starsFor(1, 2), 2);
  assert.equal(starsFor(6, 1), 1);
});

import { words, wordParts, expanded, makeRound, makeQuestion, TYPES, SENSE_LEVELS, lookalikes, explain } from "../public/js/sense.js";
import { seeded } from "../public/js/math.js";

test("number words", () => {
  assert.equal(words(47), "forty-seven");
  assert.equal(words(14), "fourteen");
  assert.equal(words(30), "thirty");
  assert.equal(words(305), "three hundred five");
  assert.equal(words(3471), "three thousand four hundred seventy-one");
  assert.equal(words(9012), "nine thousand twelve");
  assert.deepEqual(wordParts(347).map((p) => p.place), [2, 1, 0]);
});

test("expanded form leaves out zeros", () => {
  assert.equal(expanded(347), "300 + 40 + 7");
  assert.equal(expanded(3047), "3000 + 40 + 7");
  assert.equal(expanded(50), "50");
});

test("every number-sense question has its answer among unique choices", () => {
  for (const L of SENSE_LEVELS.filter((x) => !x.kind)) { // the classic round (grades 1-4); sense45.test.js has the rest
    const sizes = [].concat(L.places);
    for (let seed = 1; seed <= 80; seed++) {
      const round = makeRound(L.places, seed);
      assert.equal(new Set(round.map((q) => q.type)).size, round.length, "each type once");
      assert.equal(round[0].type, "blocks", "starts with blocks");
      for (const q of round) {
        const vals = q.choices.map((c) => c.value);
        assert.ok(vals.includes(q.answer), `${q.type} ${q.n}: answer missing`);
        assert.equal(new Set(vals).size, vals.length, `${q.type} ${q.n}: duplicate choices`);
        assert.ok(vals.length >= 2, `${q.type} ${q.n}: too few choices`);
        assert.ok(sizes.includes(String(q.n).length), `${q.type} ${q.n}: wrong size`);
        if (q.type === "placeOf" || q.type === "digitIn") assert.ok(vals.length <= 4, "4 choices at most");
        assert.ok(explain(q).length > 5, `${q.type}: explanation`);
        if (q.type === "toExpanded") assert.equal(new Set(vals.map(expanded)).size, vals.length);
        if (q.type === "toWords" || q.type === "fromWords") assert.equal(new Set(vals.map(words)).size, vals.length);
      }
    }
  }
});

test("look-alike numbers fit the places", () => {
  const rand = seeded(5);
  for (let k = 0; k < 200; k++) {
    for (const t of TYPES) makeQuestion(3, t, rand);
  }
  assert.ok(lookalikes(305, 3).includes(35), "dropping the zero is a classic mistake");
  assert.ok(lookalikes(47, 2).includes(74));
});

test("borrowing across a zero: example and demo exist, and the arithmetic is right", () => {
  for (const s of STAGES.filter((x) => ["add", "sub", "mix", "zeros"].includes(x.kind))) {
    const z = zeroExampleFor(s);
    if (!hasZeroDemo(s)) { assert.ok(s.op === "add" || s.world === 1, s.id); continue; }
    assert.ok(z && z.op === "sub", s.id);
    assert.ok(crossesZero(z), `${s.id} example really crosses a zero`);
    const p = subPlan(z.a, z.b, z.places);
    assert.equal(fromDigits(p.cols.map((c) => c.digit)), z.a - z.b);
  }
  const z = subPlan(402, 158, 3);
  assert.deepEqual([z.cols[2].top, z.cols[1].top, z.cols[0].work], [3, 9, 12]); // 3 hundreds, 9 tens, 12 ones
  assert.equal(z.answer, 244);
  assert.ok(STAGES.some((s) => s.id === "2-sub" && hasZeroDemo(s)));
});

test("zero-crossing problems wait for the later questions of a stage", () => {
  for (const places of [3, 4, 5, 6]) {
    for (let i = 0; i < PROBLEMS_PER_STAGE; i++) assert.equal(!!difficulty(places, i).zero, i >= (places === 3 ? 6 : places === 4 ? 4 : 4), `${places} digits #${i}`);
  }
});

test("saved progress keeps working: the original level ids are unchanged and still there", () => {
  const ids = STAGES.map((s) => s.id);
  for (const id of ["1-add", "1-sub", "1-mix", "2-add", "2-sub", "2-mix", "3-add", "3-sub", "3-mix"]) assert.ok(ids.includes(id), id);
  for (const id of ["1-add", "1-sub", "1-mix", "2-add", "2-sub", "2-mix", "3-add", "3-sub", "3-mix"]) {
    const s = STAGES.find((x) => x.id === id);
    assert.equal(s.kind, id.split("-")[1]);
    assert.equal(s.op, s.kind);
  }
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
});

test("World 5 (decimals): every stage kind gives decimal problems, never whole-number ones (200 seeds)", async () => {
  const { makeStage } = await import("../public/js/math.js");
  for (const st of STAGES.filter((s) => s.world === 5 && s.kind !== "meet")) {
    for (let seed = 1; seed <= 200; seed++) {
      for (const it of makeStage(st, seed)) {
        if (it.type === "align") continue;
        assert.ok(it.dec, `${st.id} seed ${seed}: whole-number problem ${JSON.stringify(it)}`);
      }
    }
  }
});

test("story problems never say '1 pages': no 1 in a story's numbers (word + review stages, 300 seeds)", async () => {
  const { makeStage } = await import("../public/js/math.js");
  for (const st of STAGES.filter((s) => s.kind === "word" || s.kind === "review")) {
    for (let seed = 1; seed <= 300; seed++) {
      for (const it of makeStage(st, seed)) {
        if (!it.story) continue;
        assert.doesNotMatch(it.story.text, /(^|[^\d.,$])1 [a-z]/, `${st.id} seed ${seed}: ${it.story.text}`);
      }
    }
  }
});
