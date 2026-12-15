// A kid's math grade can differ from their reading grade (owner's ask, Dec 15, 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeOf, saveGrade, keepGoingPick, TODAY_APPS } from "../public/js/today.js";
import { addKid, updateKid, activeKid, exportKid, importKid, kidsState } from "../public/js/kids.js";
import { mergeDocs, cleanDoc, docFromLocal, emptyDoc } from "../public/js/sync-merge.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };

test("math follows the reading grade until a grown-up picks one", () => {
  assert.equal(gradeOf({ grade: "2" }, mem(), "math"), "2");
  assert.equal(gradeOf({ grade: "2", mathGrade: "4" }, mem(), "math"), "4");
  assert.equal(gradeOf({ grade: "2", mathGrade: "4" }, mem()), "2", "language stays");
  assert.equal(gradeOf({ grade: "2", mathGrade: "9" }, mem(), "math"), "2", "a bad grade is ignored");
  const s = mem(); // a device with no kid profiles keeps both in the record
  saveGrade(s, "1"); saveGrade(s, "3", "math");
  assert.deepEqual([gradeOf(null, s), gradeOf(null, s, "math")], ["1", "3"]);
});

test("kids keep a math grade: add, change, move to another device", () => {
  const s = mem();
  const k = addKid(s, { name: "Ann", grade: "2" });
  assert.equal(activeKid(s).mathGrade, "");
  updateKid(s, k.id, { mathGrade: "4" });
  assert.equal(activeKid(s).mathGrade, "4");
  updateKid(s, k.id, { name: "Annie" });
  assert.equal(activeKid(s).mathGrade, "4", "other changes keep it");
  const moved = mem();
  const nk = importKid(moved, exportKid(s, k.id));
  assert.equal(kidsState(moved).list.find((x) => x.id === nk.id).mathGrade, "4");
});

test("the math grade syncs like the grade: newest wins, bad values refused", () => {
  const a = docFromLocal({ data: {}, profile: { grade: "2", mathGrade: "3" }, now: 10 });
  const b = docFromLocal({ data: {}, profile: { grade: "2", mathGrade: "4" }, now: 20 });
  assert.equal(mergeDocs(a, b).profile.mathGrade.v, "4");
  const old = { ...emptyDoc(), profile: { grade: { v: "2", t: 30 } } }; // a device on the old code sends no math grade
  assert.equal(mergeDocs(mergeDocs(a, b), old).profile.mathGrade.v, "4", "it isn't lost");
  assert.equal(cleanDoc({ keys: {}, profile: { mathGrade: { v: "4", t: 1 } } }).ok, true);
  assert.equal(cleanDoc({ keys: {}, profile: { mathGrade: { v: "12", t: 1 } } }).ok, false);
});

test("Keep going in a math app uses the math grade; a language app the reading grade", async () => {
  const fr = await import("../../apps/fractions/public/js/today.js");
  const gr = await import("../../apps/grammar/public/js/today.js");
  const kid = { grade: "1", mathGrade: "4" };
  assert.equal(TODAY_APPS.fractions.track, "math");
  assert.equal(keepGoingPick("fractions", fr, { kid, store: mem(), saved: null }).grade, "4");
  assert.equal(keepGoingPick("grammar", gr, { kid, store: mem(), saved: null }).grade, "1");
});
