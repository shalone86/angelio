// The parent Show & Copy board must never show a different problem from the one typed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeMathInput as A } from "../public/js/doubles.js";

test("in-range input is shown exactly as typed", () => {
  assert.equal(A("25 × 4").kind, "error");
  assert.equal(A("20 × 4").equationText, "20 × 4 = 80");
  assert.equal(A("3 ÷ 5").equationText, "3 ÷ 5 = 0 R3");
  assert.equal(A("7/10").equationText, "7 ÷ 10 = 0 R7");
  assert.equal(A("12 + 50").equationText, "12 + 50 = 62");
  assert.equal(A("100").equationText, "100 + 100 = 200");
  assert.equal(A("6").equationText, "6 + 6 = 12");
});

test("out-of-range or invalid input says can't show, never a changed sum", () => {
  for (const bad of ["250", "0", "1.5", "5 ÷ 0", "12 + 60", "0 × 5", "21 × 2", "201 ÷ 2", "5 ÷ 21", "", "abc", "10 - 3", "-4", "1e3"]) {
    const r = A(bad);
    assert.equal(r.kind, "error", bad);
    assert.ok(r.message.length > 5, bad);
  }
});

test("fuzz: every non-error result matches the typed numbers", () => {
  for (let a = 0; a <= 60; a++) for (let b = 0; b <= 60; b++) {
    const m = A(`${a} × ${b}`);
    if (m.kind !== "error") assert.equal(m.equationText, `${a} × ${b} = ${a * b}`);
    else assert.ok(a < 1 || a > 20 || b < 1 || b > 20);
    const ad = A(`${a}+${b}`);
    if (ad.kind !== "error") assert.equal(ad.equationText, `${a} + ${b} = ${a + b}`);
    else assert.ok(a < 1 || a > 50 || b < 1 || b > 50);
    const d = A(`${a * 3} ÷ ${b}`);
    if (d.kind !== "error") {
      const q = Math.floor((a * 3) / b), r = (a * 3) % b;
      assert.equal(d.equationText, `${a * 3} ÷ ${b} = ${q}${r ? ` R${r}` : ""}`);
      assert.ok(d.factFamily.equations.every((e) => !/÷ 0( |$)/.test(e)));
    } else assert.ok(b === 0 || a * 3 < 1 || a * 3 > 200 || b > 20);
  }
});
