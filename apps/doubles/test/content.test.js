// Kids' content must be right: every question has its answer among its choices, no duplicate
// choices, no broken text, and (Doubles) every equation written in a hint or instruction adds up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, beadBarSvg } from "../public/js/doubles.js";

const all = () => STAGES.flatMap((s) => Array.from({ length: 120 }, (_, i) => makeStage(s, i + 1, []).map((q) => [s, q])).flat());

test("every stage makes 5 questions with correct, unique choices", () => {
  for (const s of STAGES) assert.equal(makeStage(s, 1, []).length >= 5, true, s.id);
  for (const [s, q] of all()) {
    const tag = `${s.id}: ${q.instruction}`;
    assert.ok(q.instruction, tag);
    for (const f of ["instruction", "hint", "spoken", "prompt"]) assert.doesNotMatch(String(q[f] ?? ""), /undefined|NaN|\[object/, tag);
    if (q.choices?.length) {
      const v = q.choices.map(String);
      assert.ok(v.includes(String(q.answer)), `${tag}: answer ${q.answer} missing`);
      assert.equal(new Set(v).size, v.length, `${tag}: duplicate choices`);
    }
  }
});

test("equations in the text add up", () => {
  // A whole number: 12, 1,035 or 4.5 (never part of a bigger one).
  const N = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?`;
  // "a op b = c" with nothing before a: chains like 4 + 4 + 4 = 12 or 20 − 3 × 4 = 8 are skipped.
  const eq = new RegExp(String.raw`(?<![\d.,]|[\d+×÷−-] |\) )(${N}) ([+×÷−-]) (${N}) = (${N})(?![\d.,]*\d| R\d| remainder)`, "g");
  const num = (t) => Number(t.replace(/,/g, ""));
  let checked = 0;
  for (const [s, q] of all()) {
    for (const f of ["instruction", "hint", "spoken"]) {
      const t = String(q[f] ?? "");
      for (const m of t.matchAll(eq)) {
        const [, a, op, b, c] = m.map(String);
        const [x, y] = [num(a), num(b)];
        const r = op === "+" ? x + y : op === "×" ? x * y : op === "÷" ? x / y : x - y;
        assert.ok(Math.abs(r - num(c)) < 1e-9, `${s.id}: "${m[0]}" in ${f}: ${t}`);
        checked++;
      }
    }
  }
  assert.ok(checked > 1000, `only ${checked} equations found`);
});

test("beadBarSvg renders individually tappable bead groups", () => {
  const svg = beadBarSvg(6, 10);
  const items = svg.match(/class="bead-item"/g) ?? [];
  assert.equal(items.length, 6);
  assert.match(svg, /overflow="visible"/);
  assert.match(svg, /data-bead="0"/);
  assert.match(svg, /data-bead="5"/);
});
