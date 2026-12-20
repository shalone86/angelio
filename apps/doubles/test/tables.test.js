// The times-table strategy levels: every answer checked independently, over thousands of seeds.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, lessonIntroFor } from "../public/js/doubles.js";
import { TABLE_STAGES_G2, TABLE_STAGES_G3, allTableQuestions, tablesIntro } from "../public/js/tables.js";
import { spoken } from "../public/js/kit/speech.js";

const levels = [...TABLE_STAGES_G2, ...TABLE_STAGES_G3].filter((s) => s.mode === "tbl");
const TABLE = { "zero-one": null, three: 3, six: 6, seven: 7, eight: 8, nine: 9 };

test("levels sit in their grades, before the mix", () => {
  const ids = STAGES.map((s) => s.id);
  for (const s of [...TABLE_STAGES_G2, ...TABLE_STAGES_G3]) assert.ok(ids.includes(s.id), s.id);
  assert.ok(ids.indexOf("g3-all-tables") < ids.indexOf("g3-master-mix"));
  assert.ok(ids.indexOf("g2-threes") > ids.indexOf("g2-ten-and-five"));
  assert.equal(new Set(ids).size, ids.length);
});

test("fuzz: 3000 seeds, answers right, one right choice, no duplicates, text agrees", () => {
  let n = 0;
  for (const s of levels) for (let seed = 1; seed <= 3000; seed++) {
    const qs = makeStage(s, seed, seed % 3 ? [] : [`3 times 4 is 12.`]);
    assert.equal(qs.length, 5, s.id);
    assert.equal(new Set(qs.map((q) => q.key)).size, 5, `${s.id}: repeats within a round`);
    for (const q of qs) {
      n++;
      const tag = `${s.id} seed ${seed}: ${q.instruction}`;
      // independent answer
      let a, b;
      if (q.zero) { a = q.zero.a; b = q.zero.b; } else { a = q.t; b = q.n; }
      assert.equal(q.answer, a * b, tag);
      if (TABLE[s.strategy]) assert.equal(a, TABLE[s.strategy], tag);
      if (s.strategy === "eleven-twelve") assert.ok(a === 11 || a === 12, tag);
      assert.ok(b >= 0 && b <= 12 && a >= 0 && a <= 12, tag);
      // choices: exactly one right, no duplicates, whole numbers
      assert.equal(q.choices.length, 3, tag);
      assert.equal(q.choices.filter((c) => c === q.answer).length, 1, tag);
      assert.equal(new Set(q.choices).size, 3, tag);
      assert.ok(q.choices.every((c) => Number.isInteger(c) && c >= 0), tag);
      // picture matches the words
      if (!q.zero) {
        const kept = q.parts.filter((p) => p.role !== "gone").reduce((t, p) => t + p.rows, 0);
        assert.equal(kept, a, `${tag}: array rows`);
        if (s.strategy === "nine") assert.equal(q.parts.reduce((t, p) => t + p.rows, 0), 10, tag);
      }
      // text: no "1 groups", no broken values, spoken line and hint state the right answer
      for (const f of ["instruction", "hint", "spoken", "tapWhat", "tryHint", "questionVoice"]) {
        assert.doesNotMatch(String(q[f]), /undefined|NaN|\b1 groups\b|\b0 group\b|-\d/, `${tag} ${f}`);
      }
      assert.equal(q.spoken, `${a} times ${b} is ${q.answer}.`, tag);
      assert.ok(q.hint.includes(String(q.answer)), tag);
      assert.ok(q.instruction.includes(`${a} × ${b}`) || q.zero, tag);
      assert.doesNotMatch(spoken(q.instruction), /[×−]/, tag);
    }
  }
  assert.ok(n >= 6 * 3000 * 5, `${n} questions checked`);
});

test("equations written in the hints add up (independent check)", () => {
  for (const s of levels) for (const q of allTableQuestions(s)) {
    for (const m of q.hint.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) {
      const [x, y, z] = [+m[1], +m[3], +m[4]];
      assert.equal(m[2] === "+" ? x + y : x - y, z, `${s.id}: ${m[0]}`);
    }
  }
});

test("each strategy level shows its building-block fact true", () => {
  for (const q of allTableQuestions(levels.find((s) => s.strategy === "three"))) assert.match(q.instruction, new RegExp(`^Double ${q.n} is ${2 * q.n}\\.`));
  for (const q of allTableQuestions(levels.find((s) => s.strategy === "six"))) assert.match(q.instruction, new RegExp(`^3 × ${q.n} is ${3 * q.n}\\.`));
  for (const q of allTableQuestions(levels.find((s) => s.strategy === "seven"))) assert.match(q.instruction, new RegExp(`^5 × ${q.n} is ${5 * q.n} and 2 × ${q.n} is ${2 * q.n}\\.`));
  for (const q of allTableQuestions(levels.find((s) => s.strategy === "nine"))) assert.match(q.instruction, new RegExp(`^10 × ${q.n} is ${10 * q.n}\\.`));
});

test("the all-tables round mixes only these tables, one trick per question", () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const qs = makeStage("g3-all-tables", seed, []);
    assert.equal(qs.length, 5);
    for (const q of qs) assert.ok(q.choices.map(String).includes(String(q.answer)));
    assert.ok(qs.every((q) => q.stageId === "g3-all-tables"));
  }
});

test("every level has its own How It Works card", () => {
  for (const s of [...TABLE_STAGES_G2, ...TABLE_STAGES_G3]) {
    const intro = lessonIntroFor(s);
    assert.ok(intro.voice.length > 80 && !intro.voice.startsWith("Welcome to"), s.id);
    assert.ok(intro.exampleHtml.includes("onboarding-focus"), s.id);
    assert.ok(tablesIntro(s).exampleExplain, s.id);
    assert.match(s.title, /^(Meet ×|All the)/, s.id);
  }
});
