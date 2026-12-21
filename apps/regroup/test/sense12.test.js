import { test } from "node:test";
import assert from "node:assert/strict";
import { SENSE_LEVELS, SENSE_GRADES, explain } from "../public/js/sense.js";
import { roundFor, signOf, ROUNDS } from "../public/js/sense45.js";
import { senseIntro } from "../public/js/lessons.js";
import { isEven, pairsHtml } from "../public/js/sense12.js";

const L = (id) => SENSE_LEVELS.find((x) => x.id === id);

test("1st and 2nd grade get compare levels and Even & Odd, each opening with a Meet card, in teaching order", () => {
  const ids = (g) => SENSE_LEVELS.filter((x) => x.grade === g).map((x) => x.id);
  assert.deepEqual(ids(1), ["sense-2", "sense-cmp2"]);
  assert.deepEqual(ids(2), ["sense-3", "sense-cmp3", "sense-evenodd"]);
  assert.ok(SENSE_GRADES.includes(1) && SENSE_GRADES.includes(2));
  for (const id of ["sense-cmp2", "sense-cmp3", "sense-evenodd"]) {
    const c = senseIntro(L(id));
    assert.match(c.title, /^Meet /);
    for (const k of ["rule", "voice", "exampleHtml"]) assert.ok(c[k] && !/undefined|NaN/.test(c[k]), `${id} ${k}`);
  }
});

const digitsOf = { "sense-cmp2": [10, 99], "sense-cmp3": [100, 999] };
test("compare in grades 1-2: right sign, numbers in range, one right answer, no longer-than traps", () => {
  for (const id of Object.keys(digitsOf)) {
    const [lo, hi] = digitsOf[id];
    const signs = new Set();
    for (let seed = 1; seed <= 400; seed++) {
      const round = roundFor(L(id), seed);
      assert.equal(round.length, 8);
      assert.equal(new Set(round.map((q) => q.key)).size, 8);
      for (const q of round) {
        const vals = q.choices.map((c) => c.value);
        assert.equal(new Set(vals.map(String)).size, vals.length, `${id} ${q.key}: duplicate choices`);
        assert.equal(vals.filter((v) => v === q.answer).length, 1);
        if (q.type === "compare" || q.type === "mixed") {
          const a = q.show.left.value, b = q.show.right.value;
          assert.equal(q.answer, signOf(a, b));
          signs.add(q.answer);
          for (const v of [a, b]) assert.ok(v >= lo && v <= hi, `${id}: ${v} out of range`);
        } else {
          const nums = vals.flatMap((v) => String(v).split("|")).map(Number);
          for (const v of nums) assert.ok(v >= lo && v <= hi, `${id}: ${v} out of range`);
          assert.equal(vals.length >= 3, true);
          if (q.type === "greatest") assert.equal(q.answer, Math.max(...vals));
          if (q.type === "least") assert.equal(q.answer, Math.min(...vals));
          if (q.type === "greatest" || q.type === "least") assert.equal(new Set(vals).size, vals.length);
        }
        assert.doesNotMatch(explain(q), /undefined|NaN|null/);
      }
    }
    assert.deepEqual([...signs].sort(), ["<", "=", ">"], `${id}: all three signs appear`);
  }
});

test("Even & Odd: every question has exactly one right answer, derived from the ones digit", () => {
  const level = L("sense-evenodd");
  const types = new Set();
  for (let seed = 1; seed <= 1500; seed++) {
    const round = roundFor(level, seed);
    assert.equal(round.length, 8);
    assert.equal(round[0].type, ROUNDS.evenodd[0], "a gentle first question: the dots");
    assert.equal(new Set(round.map((q) => q.key)).size, 8, "no question twice");
    for (const q of round) {
      types.add(q.type);
      const vals = q.choices.map((c) => c.value);
      assert.equal(new Set(vals).size, vals.length);
      assert.ok(vals.includes(q.answer));
      switch (q.type) {
        case "pairs": assert.ok(q.n >= 3 && q.n <= 15); assert.equal(q.answer, isEven(q.n) ? "even" : "odd"); assert.equal(q.show.n, q.n); break;
        case "evenOdd": case "evenOddBig": assert.equal(q.answer, [0, 2, 4, 6, 8].includes(q.n % 10) ? "even" : "odd"); assert.deepEqual(vals.sort(), ["even", "odd"]); break;
        case "pickEven": assert.equal(vals.filter(isEven).length, 1); assert.ok(isEven(q.answer)); break;
        case "pickOdd": assert.equal(vals.filter((v) => !isEven(v)).length, 1); assert.ok(!isEven(q.answer)); break;
        case "nextEven": {
          assert.equal(vals.filter(isEven).length, 1);
          const seq = q.show.text.split(",").slice(0, 3).map(Number);
          assert.equal(q.answer, seq[2] + 2);
          assert.ok(seq.every(isEven));
          break;
        }
      }
      for (const t of [q.ask, q.hint, q.explain]) assert.doesNotMatch(String(t), /undefined|NaN|null/);
      for (const v of vals) if (typeof v === "number") assert.ok(v > 0 && v < 1000);
    }
  }
  assert.equal(types.size, 6);
});

test("the dots picture pairs up: odd numbers leave one alone", () => {
  assert.equal((pairsHtml(7).match(/class="pr"/g) ?? []).length, 3);
  assert.equal((pairsHtml(7).match(/class="pr one"/g) ?? []).length, 1);
  assert.equal((pairsHtml(6).match(/<i>/g) ?? []).length, 6);
  assert.equal((pairsHtml(6).match(/pr one/g) ?? []).length, 0);
});
