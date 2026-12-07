// Grades 4 and 5: every answer is worked out again here a different way, and the wrong choices are really wrong.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, WORLDS, makeStage, lessonIntroFor } from "../public/js/doubles.js";
import {
  UPPER_STAGES, UPPER_KINDS, allUpperQuestions, fmt, shiftPoint, tokens, showExpr, sayExpr, solveSteps,
  shareSteps, chunkSteps, piecesOf, piecesValue, doubleSteps, halfSteps, tradeUpSteps,
} from "../public/js/upper.js";

const num = (t) => Number(String(t).replace(/[$,]/g, ""));
const parseRem = (t) => { const [q, r = "0"] = String(t).split(" R"); return [num(q), Number(r)]; };
/** "(3 + 5) × 2" worked out the plain JavaScript way. */
const evalExpr = (e) => Function(`return (${e.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")});`)();
const real = UPPER_STAGES.filter((s) => s.mode !== "mix");

test("grades 4 and 5 are worlds 4 and 5, each with a Meet level and an all-mixed level at the end", () => {
  assert.deepEqual(WORLDS.map((w) => w.id), [1, 2, 3, 4, 5]);
  for (const w of [4, 5]) {
    const ids = STAGES.filter((s) => s.world === w).map((s) => s.id);
    assert.ok(ids.every((id) => id.startsWith(`g${w}-`)), ids.join());
    assert.ok(ids.some((id) => id.includes("-meet-")), `grade ${w} has a Meet level`);
    assert.equal(STAGES.find((s) => s.id === ids.at(-1)).mode, "mix");
  }
  assert.equal(new Set(STAGES.map((s) => s.id)).size, STAGES.length, "stage ids are unique");
});

test("each level has 12+ questions with unique keys, and every board kind is used", () => {
  for (const s of real) {
    const qs = allUpperQuestions(s);
    assert.ok(qs.length >= 12, `${s.id}: ${qs.length}`);
    assert.equal(new Set(qs.map((q) => q.key)).size, qs.length, s.id);
    for (const q of qs) assert.ok(UPPER_KINDS.includes(q.mode), q.mode);
  }
  assert.deepEqual([...new Set(real.map((s) => s.mode))].sort(), [...UPPER_KINDS].sort());
});

test("every answer is right, worked out again from the numbers", () => {
  for (const s of real) for (const q of allUpperQuestions(s)) {
    const tag = `${s.id} ${q.key}: ${q.answer}`;
    switch (q.mode) {
      case "times-tens": case "area": case "area2": case "stacked":
        assert.equal(num(q.answer), q.a * q.b, tag); break;
      case "remainder": case "share-tens": {
        const [qq, r] = parseRem(q.answer);
        assert.equal(qq * q.plates + r, q.total, tag); assert.ok(r < q.plates, tag); break;
      }
      case "div2": {
        const [qq, r] = parseRem(q.answer);
        assert.equal(qq * q.d + r, q.total, tag); assert.ok(r < q.d, tag);
        assert.equal(q.steps.reduce((t, x) => t + x.groups, 0), qq, tag); break;
      }
      case "remainder-story": {
        const want = q.storyKind === "up" ? Math.ceil(q.total / q.size) : q.storyKind === "down" ? Math.floor(q.total / q.size) : q.total % q.size;
        assert.equal(num(q.answer), want, tag);
        assert.ok(q.total % q.size > 0, `${tag}: a leftover story needs leftovers`); break;
      }
      case "factors":
        if (q.type === "pair") { const [a, b] = q.answer.split(" × ").map(Number); assert.equal(a * b, q.n, tag); }
        if (q.type === "prime") {
          const divisors = Array.from({ length: q.n }, (_, i) => i + 1).filter((d) => q.n % d === 0).length;
          assert.equal(q.answer, divisors === 2 ? "Prime" : "Composite", tag);
        }
        if (q.type === "count") {
          let pairs = 0; for (let a = 1; a * a <= q.n; a++) if (q.n % a === 0) pairs++;
          assert.equal(num(q.answer), pairs, tag);
        }
        break;
      case "order-ops":
        assert.equal(num(q.answer), evalExpr(q.expr), tag); break;
      case "expr-words":
        if (!q.compare) {
          // Exactly one choice is the matching expression: the others give other numbers.
          const v = evalExpr(q.answer);
          for (const c of q.choices) if (c !== q.answer) assert.notEqual(evalExpr(c), v, `${tag} vs ${c}`);
        }
        break;
      case "pow10": {
        const want = q.exponent ? num(q.start) * 10 ** q.power : q.dir > 0 ? num(q.start) * q.power : num(q.start) / q.power;
        assert.ok(Math.abs(num(q.answer) - want) < 1e-9, tag); break;
      }
      case "dec-double": {
        const start = num(q.value), want = q.op === "double" ? start * 2 : start / 2;
        assert.ok(Math.abs(num(q.answer) - want) < 1e-9, tag);
        assert.equal(piecesValue(q.steps.at(-1).counts), q.result, `${tag}: the pieces add up`);
        assert.ok(q.steps.at(-1).counts.every((n) => Number.isInteger(n) && n >= 0 && n < 10), `${tag}: ${q.steps.at(-1).counts}`);
        break;
      }
      case "dec-times":
        assert.ok(Math.abs(num(q.answer) - q.n * num(q.value)) < 1e-9, tag);
        assert.equal(piecesValue((q.steps.at(-1) || { counts: q.total }).counts), q.result, tag);
        break;
      default: assert.fail(`no check for ${q.mode}`);
    }
  }
});

test("choices: 3 different numbers (2 for prime or composite), so no two say the same amount", () => {
  for (const s of real) for (const q of allUpperQuestions(s)) {
    const tag = `${s.id} ${q.key}`;
    assert.equal(q.choices.length, q.type === "prime" ? 2 : 3, tag);
    assert.ok(q.choices.includes(q.answer), tag);
    const asNumbers = q.choices.filter((c) => /^\$?[\d,]+(\.\d+)?$/.test(c)).map(num);
    assert.equal(new Set(asNumbers).size, asNumbers.length, `${tag}: ${q.choices}`);
    for (const c of q.choices) assert.doesNotMatch(c, /^-|NaN|undefined|^0$/, `${tag}: ${c}`);
    for (const c of q.choices) if (!c.startsWith("$")) assert.doesNotMatch(c, /\.\d*0$/, `${tag}: no extra zeros in ${c}`);
    // Decimals are written the usual way: 0.7, never .7; money always has cents.
    for (const c of q.choices) if (c.startsWith("$")) assert.match(c, /^\$\d+\.\d\d$/, tag);
  }
});

test("spoken text never has signs the voice can't read, like parentheses or R2", () => {
  for (const s of real) for (const q of allUpperQuestions(s)) {
    for (const f of ["say", "hintSay", "questionVoice"]) {
      if (q[f]) assert.doesNotMatch(q[f], /[()²³]| R\d/, `${s.id} ${f}: ${q[f]}`);
    }
    // When the shown text has them, a spoken version is given.
    if (/[()²³]/.test(q.instruction)) assert.ok(q.say, `${s.id}: ${q.instruction}`);
    if (/[()²³]/.test(q.hint)) assert.ok(q.hintSay, `${s.id}: ${q.hint}`);
  }
});

test("mixes stay in their own grades", () => {
  const worldOf = new Map(STAGES.map((s) => [s.id, s.world]));
  for (const [id, worlds] of [["g3-master-mix", [1, 2, 3]], ["g4-all-stars", [4]], ["g5-champion", [5]]]) {
    for (let seed = 1; seed < 40; seed++) {
      const qs = makeStage(id, seed, []);
      assert.equal(qs.length, 5, id);
      // Each question comes from a level in these grades (found by its kind).
      for (const q of qs) assert.ok(STAGES.some((st) => st.mode === q.kind && worlds.includes(worldOf.get(st.id))), `${id}: ${q.kind}`);
      for (const q of qs) assert.ok(q.choices.map(String).includes(String(q.answer)), `${id}: ${q.instruction}`);
    }
  }
  // Grade 3's mix only uses grade 1-3 kinds.
  const upper = new Set(UPPER_KINDS);
  for (let seed = 1; seed < 60; seed++) for (const q of makeStage("g3-master-mix", seed, [])) assert.ok(!upper.has(q.kind), q.kind);
  for (let seed = 1; seed < 60; seed++) for (const q of makeStage("g5-champion", seed, [])) {
    assert.ok(["order-ops", "expr-words", "pow10", "stacked", "div2", "dec-double", "dec-times"].includes(q.kind), q.kind);
  }
});

test("every new level has its own How It Works card", () => {
  for (const s of real) {
    const intro = lessonIntroFor(s);
    assert.ok(intro.voice.length > 60 && !intro.voice.startsWith("Welcome to " + s.title + "! " + s.blurb), s.id);
    assert.ok(intro.exampleHtml.includes("onboarding-focus"), s.id);
    assert.ok(intro.exampleExplain, s.id);
  }
});

test("number helpers", () => {
  assert.equal(fmt(1035), "1,035");
  assert.equal(fmt(120), "120");
  assert.equal(fmt(2.5), "2.5");
  assert.equal(shiftPoint("4.5", 1), "45");
  assert.equal(shiftPoint("35", -2), "0.35");
  assert.equal(shiftPoint("1.5", 3), "1,500");
  assert.equal(shiftPoint("8000", -3), "8");
  assert.equal(shiftPoint("7", -1), "0.7");
  assert.equal(showExpr(tokens("( 3 + 5 ) × 2")), "(3 + 5) × 2");
  assert.equal(sayExpr(tokens("( 6 + 2 ) × ( 2 + 1 )")), "open parentheses, 6 plus 2, close parentheses, times, open parentheses, 2 plus 1, close parentheses");
  assert.deepEqual(solveSteps(tokens("6 + 2 × 2 + 1")).map((x) => x.value), [4, 10, 11]);
  assert.deepEqual(shareSteps(72, 3).map((x) => [x.have, x.each, x.left]), [[7, 2, 1], [12, 4, 0]]);
  assert.deepEqual(chunkSteps(156, 12).map((x) => x.groups), [10, 2, 1]);
  assert.deepEqual(piecesOf(275), [2, 7, 5]);
  assert.deepEqual(doubleSteps([3, 6, 0]).at(-1).counts, [7, 2, 0]);
  assert.deepEqual(halfSteps([3, 5, 0]).map((x) => x.counts), [[2, 15, 0], [2, 14, 10], [1, 7, 5]]);
  assert.deepEqual(tradeUpSteps([0, 8, 20]).at(-1).counts, [1, 0, 0]);
});

test("an area box or a stacked row is opened by picking its value: three different choices, only one right", async () => {
  const { partChoices } = await import("../public/js/upper.js");
  const parts = [];
  for (const s of real) {
    for (const q of allUpperQuestions(s)) {
      if (q.mode === "area") q.parts.forEach((p) => parts.push([q.a, p]));
      if (q.mode === "area2") q.boxes.forEach((b) => parts.push([b.x, b.y]));
      if (q.mode === "stacked") parts.push([q.a, q.ones], [q.a, q.tens]);
    }
  }
  assert.ok(parts.length > 100, `${parts.length} boxes and rows`);
  for (const [r, c] of parts) {
    const { value, options, hint } = partChoices(r, c);
    assert.equal(num(value), r * c, `${r} × ${c}`);
    assert.equal(options.length, 3, `${r} × ${c}: ${options}`);
    assert.equal(new Set(options).size, 3, `${r} × ${c}: ${options}`);
    assert.deepEqual(options.filter((o) => num(o) === r * c), [value], `${r} × ${c}: ${options}`);
    assert.ok(options.every((o) => num(o) > 0), `${r} × ${c}: ${options}`);
    assert.ok(hint && !hint.includes(value), `${r} × ${c}: the nudge doesn't say the answer (${hint})`);
  }
});

test("the boards build and mark, but never add up the answer for the kid", async () => {
  const fs = await import("node:fs");
  const read = (f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
  const board = read("board.js"), b45 = read("board45.js");
  // Taps on groups, rows and ten-bars mark them: no running total is shown or spoken.
  assert.doesNotMatch(board, /running \+=|speak\(String\(running\)\)|speak\(`\$\{stepTotal\}`\)|speak\(`\$\{cum\}`\)/);
  assert.doesNotMatch(board, /Box #\$\{b \+ 1\}|Bar #\$\{i \+ 1\}|bars make \$\{q\.product\}/, "boxes and bars carry no count");
  assert.doesNotMatch(b45, /so far|\$\{round\} each|full \$\{q\.quotient/, "grades 4 and 5: no running totals or quotients said");
  assert.match(b45, /partChoices\(part\.r, part\.c\)/, "area boxes and stacked rows ask the kid for their value");
});
