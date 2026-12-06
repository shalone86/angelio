// Today's Lesson survives leaving (the plan is kept per kid and day) and "▶ Keep going" in each learning app.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GRADE_LABELS, TODAY_APPS, appGrade, pickStages, pickPlan, startPlan, readPlan, todayStep, todayNext, todayAdvance, todayMarkDone, confirmLeave,
  readSaved, savePlan, markStepDone, progressOf, inProgress, keepGoingPick, labelOfAppGrade, stepKey, doneToday, recordDone,
} from "../public/js/today.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const loc = (path, hash) => ({ pathname: path, hash });
const steps = [{ app: "grammar", stage: "g2-mix", title: "Mix" }, { app: "spell", stage: "g2-magic-e", title: "Magic e" }, { app: "write", stage: "g2-expand", title: "Stretch" }, { app: "read", stage: "r4-a", title: "A" }];
const plan = { track: "language", grade: "2", steps };

test("a plan is kept per kid (their record, a kid key) and per day; a new day is a new plan", () => {
  const rec = mem();
  assert.equal(readSaved("language", rec, "2026-12-04"), null);
  assert.ok(savePlan(rec, plan, { date: "2026-12-04", now: 1000 }));
  const s = readSaved("language", rec, "2026-12-04");
  assert.deepEqual(s.steps.map(stepKey), ["grammar/g2-mix", "spell/g2-magic-e", "write/g2-expand", "read/r4-a"]);
  assert.deepEqual(s.done, []);
  assert.equal(readSaved("math", rec, "2026-12-04"), null, "tracks are separate");
  assert.equal(readSaved("language", rec, "2026-12-05"), null, "next day: nothing");
  savePlan(rec, { track: "math", grade: "2", steps: [{ app: "regroup", stage: "w2-a", title: "x" }] }, { date: "2026-12-04" });
  assert.ok(readSaved("language", rec, "2026-12-04"), "starting Math keeps Language");
  assert.ok(JSON.parse(rec.getItem("today:v1")).plans, "lives in today:v1");
  savePlan(rec, plan, { date: "2026-12-05" });
  assert.equal(readSaved("math", rec, "2026-12-05"), null, "a new day drops yesterday's other track");
});

test("odd saved data is ignored", () => {
  const rec = mem();
  rec.setItem("today:v1", JSON.stringify({ plans: { date: "2026-12-04", language: { steps: [{ app: "evil", stage: "x", title: "t" }] } } }));
  assert.equal(readSaved("language", rec, "2026-12-04"), null);
  rec.setItem("today:v1", "{nope"); assert.equal(readSaved("language", rec, "2026-12-04"), null);
});

test("a step finished inside the plan is kept, and the plan resumes at the first unfinished step with the same stages", () => {
  const rec = mem(), ses = mem();
  savePlan(rec, plan, { date: dateOf(), now: 5000 });
  startPlan(plan, ses);
  assert.ok(todayStep(loc("/grammar/", "#/play/g2-mix"), ses));
  assert.ok(todayMarkDone(loc("/grammar/", "#/play/g2-mix"), ses, rec));
  assert.equal(todayMarkDone(loc("/spell/", "#/play/zzz"), ses, rec), false, "not a step of the plan: nothing recorded");
  const sv = readSaved("language", rec);
  const prog = progressOf(sv, {});
  assert.deepEqual(prog.flags, [true, false, false, false]);
  assert.equal(prog.count, 1); assert.equal(prog.first, 1);
  assert.deepEqual(sv.steps, steps, "same stages, never re-picked");
});

test("a stage finished outside the plan the same day counts; one finished before the plan began doesn't", () => {
  const saved = { grade: "2", t: 5000, steps, done: [] };
  const lv = (id, at) => ({ levels: { [id]: { plays: 1, done: 1, stars: 2, at } } });
  const prog = progressOf(saved, { spell: lv("g2-magic-e", 9000), write: lv("g2-expand", 4000), read: { levels: { "r4-a": { plays: 1, done: 0, stars: 0, at: 9000 } } } });
  assert.deepEqual(prog.flags, [false, true, false, false]);
  assert.equal(prog.first, 0);
});

test("Next skips steps that are already done, then goes to the done page", () => {
  const rec = mem(), ses = mem();
  savePlan(rec, plan, { date: dateOf(), now: 1, done: ["spell/g2-magic-e"] });
  startPlan(plan, ses, 0);
  let n = todayNext(loc("/grammar/", "#/play/g2-mix"), ses, rec);
  assert.equal(n.href, "/write/#/play/g2-expand", "spell was already done");
  todayAdvance(ses, rec);
  assert.equal(readPlan(ses).i, 2);
  assert.equal(todayNext(loc("/write/", "#/play/g2-expand"), ses, rec).href, "/read/#/play/r4-a");
  startPlan(plan, ses, 3);
  n = todayNext(loc("/read/", "#/play/r4-a"), ses, rec);
  assert.equal(n.last, true);
  todayAdvance(ses, rec);
  assert.equal(readPlan(ses).i, 4);
});

test("resuming at step 3 starts the session plan there (the page's resume button)", () => {
  const ses = mem();
  startPlan(plan, ses, 2);
  assert.equal(readPlan(ses).i, 2);
  assert.ok(todayStep(loc("/write/", "#/play/g2-expand"), ses));
});

test("inProgress: only a started, unfinished plan, per track (the hub banner)", () => {
  const rec = mem();
  assert.deepEqual(inProgress(rec), []);
  savePlan(rec, plan, { now: 1 });
  assert.deepEqual(inProgress(rec), [], "nothing done yet: not 'keep going'");
  markStepDone(rec, "language", steps[0]);
  assert.deepEqual(inProgress(rec), [{ track: "language", count: 1, total: 4 }]);
  for (const s of steps.slice(1)) markStepDone(rec, "language", s);
  assert.deepEqual(inProgress(rec), [], "all done");
  savePlan(rec, plan, { now: 2 }); markStepDone(rec, "language", steps[0]);
  recordDone(rec, "language");
  assert.deepEqual(inProgress(rec), [], "sticker already earned today");
  assert.deepEqual(doneToday(rec), ["language"]);
});

test("the leave sheet only shows in a plan: outside one, ✕ goes at once", () => {
  const ses = mem();
  let went = 0;
  const doc = { querySelector: () => null, createElement: () => { throw new Error("sheet"); } };
  const win = (l) => ({ location: l, document: doc });
  confirmLeave(() => went++, win(loc("/grammar/", "#/play/g2-mix")), ses);
  assert.equal(went, 1, "no plan: goes at once");
  startPlan(plan, ses);
  assert.throws(() => confirmLeave(() => went++, win(loc("/grammar/", "#/play/g2-mix")), ses), /sheet/, "in a plan: the sheet opens");
  assert.equal(went, 1);
  confirmLeave(() => went++, win(loc("/grammar/", "#/")), ses);
  assert.equal(went, 2, "on another page of the app it is no longer a step");
});

// ───────── ▶ Keep going ─────────
const mods = {};
for (const a of Object.keys(TODAY_APPS)) mods[a] = await import(`../../apps/${a}/public/js/today.js`);
const fresh = mem(); // no kid, no record

test("Keep going picks exactly what Today's Lesson would for that app, for every app and grade", () => {
  for (const a of Object.keys(TODAY_APPS)) for (const g of GRADE_LABELS) {
    if (appGrade(a, g) == null || !mods[a].stagesFor(g).length) continue;
    for (const save of [null, { levels: Object.fromEntries(mods[a].stagesFor(g).slice(0, 2).map((s) => [s.id, { plays: 1, done: 1, stars: 1, at: 5 }])) }]) {
      const got = keepGoingPick(a, mods[a], { kid: { grade: g }, store: fresh, saved: save });
      assert.deepEqual(got.stage, pickStages(mods[a], save, g, 1)[0], `${a} ${g}`);
      assert.equal(got.grade, g);
    }
  }
});

test("Keep going: Meet first, PreK never moves up, 1-star practice", () => {
  const l = mods.letters.stagesFor("PreK");
  const done = { levels: Object.fromEntries(l.map((s) => [s.id, { plays: 1, done: 1, stars: 3, at: 1 }])) };
  const got = keepGoingPick("letters", mods.letters, { kid: { grade: "PreK" }, store: fresh, saved: done });
  assert.ok(l.some((s) => s.id === got.stage.id), "stays in PreK");
  const some = { levels: { [l[0].id]: { plays: 1, done: 1, stars: 1, at: 1 }, ...Object.fromEntries(l.slice(1).map((s) => [s.id, { plays: 1, done: 1, stars: 3, at: 1 }])) } };
  assert.equal(keepGoingPick("letters", mods.letters, { kid: { grade: "PreK" }, store: fresh, saved: some }).stage.id, l[0].id, "the 1-star one again");
});

test("Keep going's grade: the kid's, else the record's, else the app's remembered grade, else its lowest", () => {
  const rec = mem();
  const g1 = (k) => keepGoingPick("grammar", mods.grammar, { store: rec, saved: null, ...k });
  assert.equal(g1({ kid: { grade: "3" } }).grade, "3");
  assert.equal(g1({ kid: null, remembered: 2 }).grade, "2", "remembered: Grammar's own world 2 = 2nd grade");
  rec.setItem("today:v1", JSON.stringify({ grade: "1" }));
  assert.equal(g1({ kid: null, remembered: 2 }).grade, "1", "the record's grade beats the remembered one");
  assert.equal(g1({ kid: { grade: "2" } }).grade, "2");
  assert.equal(keepGoingPick("grammar", mods.grammar, { kid: null, store: mem(), saved: null }).grade, "1", "nothing known: the app's lowest");
  assert.equal(labelOfAppGrade("spell", 3), "1");
  assert.equal(labelOfAppGrade("letters", 99), "");
  assert.equal(keepGoingPick("letters", mods.letters, { kid: { grade: "5" }, store: mem(), saved: null }).grade, "PreK", "a grade the app has nothing for falls back, never an empty button");
});

function dateOf() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
