// Typing a fraction: the cursor moves to the next box by itself once a box holds its answer's number of digits, so a
// child who types the top number and then the bottom number gets both in the right boxes without tapping the bottom box.
// Also the bottom-bar fit (fit.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage } from "../public/js/fractions.js";
import { fieldIds, typeKey, boxLength, nextEmpty, checkEntry } from "../public/js/entry.js";
import { fitScale, MIN } from "../public/js/fit.js";

const frac = { type: "enter", mode: "value", value: [3, 4], layout: [{ k: "ffr", top: "t", bot: "b" }], answer: { t: 3, b: 4 } };
const typeAll = (q, keys, st) => {
  const ids = [...new Set(fieldIds(q))];
  st ??= { vals: {}, focus: ids[0], fresh: false };
  for (const k of keys) { const r = typeKey(q, ids, st, k); st = { vals: r.vals, focus: r.focus, fresh: r.fresh, check: r.check, moved: r.moved }; }
  return st;
};

test("top then bottom: 3 then 4 lands as 3 over 4", () => {
  const st = typeAll(frac, ["3", "4"]);
  assert.deepEqual(st.vals, { t: "3", b: "4" });
  assert.ok(checkEntry(frac, st.vals).ok);
});

test("two-digit numbers wait for the second digit", () => {
  const q = { ...frac, value: [12, 15], answer: { t: 12, b: 15 } };
  let st = typeAll(q, ["1"]);
  assert.equal(st.focus, "t");
  st = typeAll(q, ["2"], st);
  assert.equal(st.focus, "b");
  assert.equal(st.moved, true);
  st = typeAll(q, ["1", "5"], st);
  assert.deepEqual(st.vals, { t: "12", b: "15" });
});

test("→, Enter, Tab-like keys and / move on; Enter with all filled checks", () => {
  const q = { ...frac, mode: "sum", sumIds: ["t", "b"], total: 9 }; // no set length: only the keys move on
  let st = typeAll(q, ["3"]);
  assert.equal(st.focus, "t");
  for (const k of ["next", "enter"]) assert.equal(typeAll(q, ["3", k]).focus, "b", k);
  st = typeAll(q, ["3", "next", "4", "enter"]);
  assert.equal(st.check, true);
});

test("Enter on a blank question does nothing (the Enter that pressed Next must not say 'type a number first')", () => {
  const st = typeAll(frac, ["enter"]);
  assert.equal(st.check, false);
  assert.equal(st.focus, "t");
  const q = { ...frac, mode: "sum", sumIds: ["t", "b"], total: 9 };
  assert.equal(typeAll(q, ["3", "next", "enter"]).check, true, "some typed, this box empty: Check says what's missing");
});

test("backspace in an empty bottom box goes back up and rubs out the top's last digit", () => {
  let st = typeAll(frac, ["3"]);
  assert.equal(st.focus, "b");
  st = typeAll(frac, ["back"], st);
  assert.equal(st.focus, "t");
  assert.equal(st.vals.t, "");
  st = typeAll(frac, ["5", "back", "back"], st); // 5 moves on; ⌫ in the empty bottom goes back to rub out 5
  assert.equal(st.focus, "t");
});

test("tapping a filled box (fresh): the next digit replaces it, then moves on", () => {
  let st = typeAll(frac, ["3", "4"]);
  st = typeAll(frac, ["5"], { ...st, focus: "t", fresh: true });
  assert.deepEqual(st.vals, { t: "5", b: "4" });
  assert.equal(st.focus, "t"); // every box is filled: stays put for Check
});

test("prev and next go round the boxes", () => {
  const q = { ...frac, layout: [{ k: "fld", id: "w" }, { k: "ffr", top: "t", bot: "b" }], answer: { w: 1, t: 2, b: 3 } };
  const ids = fieldIds(q);
  assert.equal(typeKey(q, ids, { vals: {}, focus: "w" }, "prev").focus, "b");
  assert.equal(typeKey(q, ids, { vals: {}, focus: "b" }, "next").focus, "w");
  assert.deepEqual(typeAll(q, ["1", "2", "3"]).vals, { w: "1", t: "2", b: "3" }); // a mixed number in one go
});

test("decimals and common bottom numbers have no set length", () => {
  assert.equal(boxLength({ keys: "dec", answer: { d: 0.3 } }, "d"), null);
  assert.equal(boxLength({ mode: "multiple", answer: { c: 12 } }, "c"), null);
  assert.equal(boxLength(frac, "b"), 1);
  assert.equal(nextEmpty(["t", "b"], { t: "1", b: "2" }, "t"), null);
});

test("every typed question in every level: typing its answer digit by digit fills every box right", () => {
  for (const stage of STAGES) for (let seed = 1; seed <= 60; seed++) for (const q of makeStage(stage, seed)) {
    if (q.type !== "enter" || q.mode === "sum" || q.mode === "multiple" || q.keys === "dec") continue;
    const ids = [...new Set(fieldIds(q))];
    const keys = ids.flatMap((id) => [...String(q.answer[id])]);
    const st = typeAll(q, keys);
    assert.ok(checkEntry(q, st.vals).ok, `${stage.id} seed ${seed}: ${q.prompt} typed ${keys.join("")} got ${JSON.stringify(st.vals)}`);
  }
});

test("fit: shrink pictures just enough, never below the minimum", () => {
  assert.equal(fitScale(0, 200), 1);
  assert.equal(fitScale(-30, 200), 1);
  assert.equal(fitScale(50, 200), 0.75);
  assert.equal(fitScale(500, 200), MIN);
  assert.equal(fitScale(50, 0), 1);
});
