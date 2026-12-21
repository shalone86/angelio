// Number Sense, grades 4-5: big numbers, comparing, ten times as much, and decimals to thousandths.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  words, wordParts, expanded, fmtN, placeValue, digitAt, SENSE_LEVELS, SENSE_GRADES, explain,
} from "../public/js/sense.js";
import { roundFor, ROUNDS, signOf, decidingPlace, decLookalikes, isCanonical, pickDecimal, sayNum } from "../public/js/sense45.js";
import { senseIntro } from "../public/js/lessons.js";
import { seeded } from "../public/js/math.js";

const num = Number;
const close = (a, b) => Math.abs(num(a) - num(b)) < 1e-9;

test("big number words, with the thousands comma", () => {
  assert.equal(words(42305), "forty-two thousand, three hundred five");
  assert.equal(words(254316), "two hundred fifty-four thousand, three hundred sixteen");
  assert.equal(words(100000), "one hundred thousand");
  assert.equal(words(70014), "seventy thousand, fourteen");
  assert.equal(words(3471), "three thousand four hundred seventy-one"); // 4 digits stay as they were
  assert.deepEqual(wordParts(42305).map((p) => p.place), [4, 3, null, 2, 0]);
});

test("decimal words: the last place names the unit", () => {
  assert.equal(words("3.475"), "three and four hundred seventy-five thousandths");
  assert.equal(words("0.07"), "seven hundredths");
  assert.equal(words("12.5"), "twelve and five tenths");
  assert.equal(words("0.001"), "one thousandth");
  assert.equal(words("4.10"), "four and ten hundredths");
  assert.deepEqual(wordParts("3.47").map((p) => p.place), [0, null, -1, -2, -2]);
});

test("expanded form and commas", () => {
  assert.equal(expanded(42305), "40,000 + 2000 + 300 + 5");
  assert.equal(expanded("3.07"), "3 + 0.07");
  assert.equal(expanded("0.458"), "0.4 + 0.05 + 0.008");
  assert.equal(fmtN(2000), "2000");
  assert.equal(fmtN(42305), "42,305");
  assert.equal(fmtN("12345.6"), "12,345.6");
  assert.equal(placeValue(7, -2), "0.07");
  assert.equal(digitAt("3.475", -3), 5);
  assert.equal(digitAt("3.4", -2), 0);
});

test("comparing: the sign and the place that decides", () => {
  assert.equal(signOf("0.5", "0.45"), ">");
  assert.equal(signOf("0.7", "0.70"), "=");
  assert.equal(signOf("3.04", "3.4"), "<");
  assert.equal(signOf(99999, 100000), "<");
  assert.equal(decidingPlace(45219, 45912), 2);
  assert.equal(decidingPlace("0.5", "0.45"), -1);
  assert.equal(decidingPlace("0.7", "0.70"), null);
  assert.equal(sayNum("0.5"), "five tenths");
});

test("decimal look-alikes are real decimals with other values", () => {
  const rand = seeded(9);
  for (let k = 0; k < 300; k++) {
    const s = pickDecimal(rand);
    assert.ok(isCanonical(s), s);
    const { tricky, rest } = decLookalikes(s);
    for (const x of [...tricky, ...rest]) {
      assert.ok(isCanonical(x), `${s} → ${x}`);
      assert.notEqual(num(x), num(s));
    }
  }
  assert.ok(decLookalikes("4.7").tricky.includes("4.07"), "a zero put in is a classic mistake");
  assert.ok(decLookalikes("4.07").tricky.includes("4.7"), "and a zero left out");
});

test("grades 4 and 5 have their levels, and each new idea opens with a Meet card", () => {
  assert.deepEqual(SENSE_GRADES, [1, 2, 3, 4, 5]);
  const ids = (g) => SENSE_LEVELS.filter((L) => L.grade === g).map((L) => L.id);
  assert.deepEqual(ids(4), ["sense-6", "sense-cmp", "sense-x10"]);
  assert.deepEqual(ids(5), ["sense-dec", "sense-dcmp", "sense-tenth"]);
  for (const id of ["sense-6", "sense-cmp", "sense-x10", "sense-dec", "sense-tenth"]) {
    assert.match(senseIntro(SENSE_LEVELS.find((L) => L.id === id)).title, /^Meet /, id);
  }
  for (const L of SENSE_LEVELS) {
    assert.ok(L.chips?.length, `${L.id}: chips`);
    if (L.grade >= 4) assert.doesNotMatch(senseIntro(L).voice, /\d\.\d/, `${L.id}: say decimals in words`);
  }
});

/** Checks that each kind of question's answer is really right, from what's on the screen. */
function checkAnswer(q) {
  const items = q.show.items;
  switch (q.type) {
    case "compare": case "mixed": assert.equal(q.answer, signOf(q.show.left.value, q.show.right.value)); break;
    case "greatest": assert.ok(close(q.answer, Math.max(...q.choices.map((c) => num(c.value))))); break;
    case "least": assert.ok(close(q.answer, Math.min(...q.choices.map((c) => num(c.value))))); break;
    case "order": {
      const a = q.answer.split("|").map(num);
      const up = /least to greatest/.test(q.ask);
      for (let i = 1; i < a.length; i++) assert.ok(up ? a[i] > a[i - 1] : a[i] < a[i - 1], q.answer);
      assert.deepEqual([...a].sort(), [...q.show.values.map(num)].sort());
      break;
    }
    case "times10": case "times10d": assert.ok(close(q.answer, 10 * num(items[1].n))); break;
    case "over10": assert.ok(close(10 * num(q.answer), num(items[1].n))); break;
    case "tenthOf": assert.ok(close(num(q.answer) * 10, num(items[1].n))); break;
    case "howMany": assert.ok(close(q.answer * num(items[2].n), num(items[0].n))); break;
    case "rename": case "renameD": assert.ok(close(q.answer * 10 ** items[2].place, num(items[0].n))); break;
    case "placeUp": assert.equal(q.answer, items[1].place + 1); break;
    case "placeDown": assert.equal(q.answer, items[1].place + (items[0].t.startsWith("1/10") ? -1 : 1)); break;
    case "twin": case "twinD": {
      const [hi, lo] = q.show.mark, v = q.show.value, d = digitAt(v, hi);
      assert.equal(digitAt(v, lo), d);
      assert.equal(String(v).split("").filter((c) => c === String(d)).length, 2, `${v}: the digit is there twice`);
      const ratio = 10 ** (hi - lo);
      if (q.type === "twin") assert.equal(q.answer, ratio);
      else assert.equal(q.answer, /on the right worth/.test(q.ask) ? `1/${ratio}` : String(ratio));
      break;
    }
    case "digitIn": assert.equal(q.answer, digitAt(q.n, q.place)); break;
    case "placeOf": assert.equal(digitAt(q.n, q.answer), q.digit); break;
    case "valueOf": assert.ok(close(q.answer, q.digit * 10 ** q.place)); break;
    case "sameValue": assert.ok(close(q.answer, q.n)); assert.notEqual(q.answer, q.n); break;
    default: assert.equal(q.answer, q.n); // standard, expanded and word forms
  }
}

test("every grade 4-5 question: right answer, unique choices, sizes in range, said in words", () => {
  for (const L of SENSE_LEVELS.filter((x) => x.kind && x.kind !== "evenodd")) { // Even & Odd: sense12.test.js
    for (let seed = 1; seed <= 150; seed++) {
      const round = roundFor(L, seed);
      assert.equal(round.length, 8);
      assert.equal(round[0].type, ROUNDS[L.kind][0], "a gentle first question");
      assert.equal(new Set(round.map((q) => q.key)).size, 8, `${L.id} ${seed}: a question twice`);
      for (const q of round) {
        const vals = q.choices.map((c) => c.value);
        const tag = `${L.id} ${q.type} ${q.key}`;
        assert.ok(vals.includes(q.answer), `${tag}: answer missing`);
        assert.equal(new Set(vals.map(String)).size, vals.length, `${tag}: duplicate choices`);
        if (q.choices[0].kind === "number") assert.equal(new Set(vals.map(num)).size, vals.length, `${tag}: two choices worth the same`);
        assert.ok(vals.length >= 3 && vals.length <= 4, `${tag}: ${vals.length} choices`);
        for (const v of [...vals, q.n].filter((x) => x !== undefined && /^[\d.]+$/.test(String(x)))) {
          assert.ok(num(v) < 1000000, `${tag}: ${v} too big`);
          assert.ok((String(v).split(".")[1] ?? "").length <= 3, `${tag}: ${v} past thousandths`);
        }
        checkAnswer(q);
        if (q.type.endsWith("Expanded")) assert.ok(expanded(q.n) !== fmtN(q.n), `${tag}: expanded form is just the number`);
        for (const k of ["ask", "hint"]) assert.ok(q[k], `${tag}: ${k}`);
        for (const text of [q.ask, q.askSay, q.hint, explain(q), q.explainSay].filter(Boolean)) {
          assert.doesNotMatch(text, /undefined|NaN|null|\[object/, `${tag}: ${text}`);
        }
        // Decimals are said in words: what's read aloud never has a bare "0.4" in it.
        for (const said of [q.askSay ?? q.ask, q.explainSay ?? explain(q)]) {
          if (/\d\.\d/.test(said)) assert.fail(`${tag}: say it in words: ${said}`);
        }
      }
    }
  }
});

test("Big Numbers is the classic round on 5 and 6 digits", () => {
  const L = SENSE_LEVELS.find((x) => x.id === "sense-6");
  const sizes = new Set();
  for (let seed = 1; seed <= 40; seed++) for (const q of roundFor(L, seed)) sizes.add(String(q.n).length);
  assert.deepEqual([...sizes].sort(), [5, 6]);
});
