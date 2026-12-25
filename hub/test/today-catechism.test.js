// The Catechism card in Today's Lesson (Shalone, Dec 24, 2026: "Build the third card"): one Watch & Sing lesson a day, in the
// order of the four courses, the season's lessons first in their season; done when watched through with its questions.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  TODAY_APPS, TRACKS, GRADE_LABELS, appsFor, pickPlan, savePlan, readSaved, readPlan, startPlan, stageHref, todayStep, todayNext, todayMarkDone, todayAdvance, progressOf,
  recordDone, doneToday, inProgress, dateKey, DONE_URL,
} from "../public/js/today.js";
import { trackView, readSaves } from "../public/today/track-view.js";
import { saveCustom, readCustom } from "../public/today/custom.js";
import { isKidKey } from "../public/js/kids.js";
import * as W from "../../apps/watch/public/js/today.js";

const here = (p) => new URL(p, import.meta.url);
const LIB = JSON.parse(fs.readFileSync(here("../../apps/watch/public/data/library.json"), "utf8"));
W.useLibrary(LIB);
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const ms = (day) => { const [y, m, d] = day.split("-").map(Number); return new Date(y, m - 1, d, 10).getTime(); };
const watched = (o) => ({ settings: { watched: o } });
const main = W.COURSES.flatMap((c) => W.stagesFor(c));
const modules = { watch: W };
const plan = (saved, date, grade = "2") => pickPlan({ track: "catechism", grade, date, modules, saved: { watch: saved } });
/** Days in a row from `from`: each day's lesson is watched that day. Returns the ids. */
function days(from, n, seen = {}) {
  const out = [];
  let d = new Date(ms(from));
  for (let i = 0; i < n; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 10)) {
    const [s] = W.pickToday(watched(seen), dateKey(d));
    out.push(s.id); seen[s.id] = d.getTime();
  }
  return out;
}
const ORDINARY = "2026-09-01"; // no season for almost three months

test("the track: every grade has it, one app, its save a kid key, its files saved offline", () => {
  assert.equal(TRACKS.catechism.title, "Catechism");
  for (const g of GRADE_LABELS) assert.deepEqual(appsFor("catechism", g), ["watch"]);
  assert.ok(isKidKey(TODAY_APPS.watch.save));
  assert.ok(fs.readFileSync(here("../../apps/watch/public/js/app.js"), "utf8").includes(`S.init("${TODAY_APPS.watch.save}"`));
  assert.ok(fs.readFileSync(here("../../apps/watch/public/sw.js"), "utf8").includes('"js/today.js"'));
});

test("outside a season: the four courses in order, one a day, the same for every grade; then the oldest come back", () => {
  assert.ok(main.length >= 44, `${main.length} lessons`);
  assert.equal(main[0].id, "who-is-god");
  for (const g of GRADE_LABELS) assert.deepEqual(plan(null, ORDINARY, g).steps.map((s) => [s.app, s.stage, s.why.kind]), [["watch", "who-is-god", "new"]], g);
  const n = main.length, got = days(ORDINARY, n + 2);
  assert.deepEqual(got.slice(0, n), main.map((s) => s.id));
  assert.deepEqual(got.slice(n), main.slice(0, 2).map((s) => s.id), "all watched: the ones watched longest ago");
  assert.equal(plan(watched(Object.fromEntries(main.map((s, i) => [s.id, 5 + i]))), ORDINARY).steps[0].why.kind, "rewatch");
});

test("a lesson counts by being watched, whatever its stars", () => {
  assert.equal(W.pickToday({ levels: { "who-is-god": { done: 2, stars: 3, threes: 2, at: 9 } } }, ORDINARY)[0].id, "who-is-god", "stars from skipping to the end aren't watching");
  assert.equal(W.pickToday({ ...watched({ "who-is-god": 9 }), levels: { "who-is-god": { done: 1, stars: 1 } } }, ORDINARY)[0].id, main[1].id);
});

test("in a season its lessons come first, once each, then the main list goes on where it was; next year they come again", () => {
  const xmas = W.seasonList("christmas").map((l) => l.id), seen = {};
  assert.deepEqual(xmas.slice(0, 4), ["what-is-christmas-3d", "is-christmas-really-jesus-birthday-3d", "what-is-the-christmas-vigil-3d", "what-is-midnight-mass-3d"], "his story order");
  const got = days("2026-12-25", 17, seen); // through Baptism of the Lord, Jan 10
  assert.deepEqual(got.slice(0, xmas.length), xmas);
  assert.deepEqual(got.slice(xmas.length), main.slice(0, 17 - xmas.length).map((s) => s.id));
  assert.deepEqual(plan(null, "2026-12-25").steps[0].why, { kind: "season", label: "Christmas" });
  assert.equal(W.pickToday(watched(seen), "2027-12-25")[0].id, xmas[0], "Christmas again next year");
  // a lesson watched on the "Christmas is coming!" shelf just before the feast isn't given twice
  assert.equal(W.pickToday(watched({ [xmas[0]]: ms("2026-12-20") }), "2026-12-25")[0].id, xmas[1]);
});

test("each season has lessons, Holy Week starts with its own, and the ones about no season never step in", () => {
  for (const s of ["advent", "christmas", "lent", "holyweek", "easter"]) assert.ok(W.seasonList(s).length, s);
  assert.equal(W.pickToday(null, "2027-02-10")[0].id, "what-is-lent-3d"); // Ash Wednesday
  assert.equal(W.pickToday(null, "2027-03-22")[0].id, "what-is-holy-week-3d");
  assert.equal(W.pickToday(null, "2027-03-28")[0].id, "what-is-easter-3d");
  assert.deepEqual(W.seasonList("ordinary"), []);
  for (const s of ["lent", "holyweek", "easter"]) assert.ok(!W.seasonList(s).some((l) => l.id === "is-halloween-pagan-3d"));
});

test("hidden lessons and older videos are never picked; no library, no plan", () => {
  const lib = structuredClone(LIB);
  lib.lessons.find((l) => l.id === "who-is-god").hidden = true;
  delete lib.lessons.find((l) => l.id === main[1].id).lesson3d;
  W.useLibrary(lib);
  assert.equal(W.pickToday(null, ORDINARY)[0].id, main[2].id);
  W.useLibrary(null);
  assert.equal(plan(null, ORDINARY), null);
  assert.deepEqual(W.groups(), []);
  W.useLibrary(LIB);
});

const step = { app: "watch", stage: "who-is-god", title: "Who Is God?" };
test("the running plan: opens at #/lesson/<id>, is on only there, and Next is Finish; its step is kept as done", () => {
  const ses = mem(), store = mem(), loc = (hash, pathname = "/watch/") => ({ pathname, hash });
  const p = { track: "catechism", grade: "2", steps: [step] };
  assert.equal(stageHref(step), "/watch/#/lesson/who-is-god");
  savePlan(store, p); startPlan(p, ses);
  assert.ok(todayStep(loc("#/lesson/who-is-god"), ses));
  for (const h of ["#/", "#/play/who-is-god", "#/lesson/what-is-heaven", "#/course/believe/who-is-god"]) assert.equal(todayStep(loc(h), ses), null, h);
  assert.equal(todayStep(loc("#/lesson/who-is-god", "/read/"), ses), null);
  const nx = todayNext(loc("#/lesson/who-is-god"), ses, store);
  assert.equal(nx.href, DONE_URL); assert.equal(nx.last, true);
  todayMarkDone(loc("#/lesson/who-is-god"), ses, store); todayAdvance(ses, store);
  assert.deepEqual(readSaved("catechism", store).done, ["watch/who-is-god"]);
  assert.equal(readPlan(ses).i, 1);
  assert.deepEqual(inProgress(store), [], "one lesson is never half done on the home banner");
});

test("watched in Watch & Sing itself after the plan began counts; before it, or stars alone, don't", () => {
  const sv = { t: 1000, steps: [step], done: [] };
  assert.equal(progressOf(sv, { watch: watched({ "who-is-god": 2000 }) }).count, 1);
  assert.equal(progressOf(sv, { watch: watched({ "who-is-god": 500 }) }).count, 0);
  assert.equal(progressOf(sv, { watch: { levels: { "who-is-god": { done: 1, stars: 3, at: 2000 } } } }).count, 0);
});

test("what's left at the end: skipping the lesson or its quiz doesn't finish it", () => {
  assert.equal(W.whatsLeft({ seen: 1, total: 6, right: 0 }), "", "wrong answers are fine");
  assert.equal(W.whatsLeft({ seen: 0.3, total: 6, right: 6 }), "watch");
  assert.equal(W.whatsLeft({ seen: 1, total: 0 }), "quiz");
  assert.equal(W.whatsLeft({ seen: 0, total: 4 }, { watched: true }), "", "came back only for the quiz");
  assert.equal(W.whatsLeft({ seen: 1, total: 0 }, { quiz: false }), "", "a lesson with no quiz at the end");
  // what app.js uses of the lesson page to open it at its quiz
  const page = fs.readFileSync(here("../../apps/watch/public/lesson3d.html"), "utf8"), player = fs.readFileSync(here("../../apps/watch/public/js/lesson3d/player.js"), "utf8");
  assert.match(page, /<input id="scrub" type="range"/);
  assert.match(player, /window\.LessonPlayer = \{/);
  assert.match(player, /timeline: TL/);
  assert.match(player, /scrub\.addEventListener\("input", \(\) => seek\(\+scrub\.value\)\)/);
});

const view = (store, date, grade = "2") => trackView("catechism", grade, { store, saves: readSaves(["watch"], store), modules, done: doneToday(store, date), date });
test("the card: the day's lesson stays, also when the grade changes; done after the sticker; the other tracks' plans of today are kept", () => {
  const store = mem(), d = ORDINARY;
  const math = { track: "math", grade: "2", steps: [{ app: "regroup", stage: "2-add", title: "Add" }] };
  savePlan(store, math, { date: d, done: ["regroup/2-add"] });
  assert.equal(view(store, d).state, "ready");
  savePlan(store, plan(null, d), { date: d, now: 1000 });
  store.setItem("watch:v1", JSON.stringify(watched({ "who-is-god": 2000 })));
  assert.equal(view(store, d).state, "sticker");
  assert.equal(view(store, d, "4").state, "sticker", "no grades here: a new grade doesn't pick again");
  recordDone(store, "catechism", d);
  assert.equal(view(store, d).state, "done");
  assert.equal(view(store, d).plan.steps[0].stage, "who-is-god");
  assert.deepEqual(readSaved("math", store, d).done, ["regroup/2-add"], "Math's started plan is untouched");
  assert.equal(view(store, "2026-09-02").plan.steps[0].stage, main[1].id, "tomorrow, the next one");
});

test("a lesson hidden in the Studio after it was picked: the day is picked again, not stuck", () => {
  const store = mem(), lib = structuredClone(LIB);
  savePlan(store, plan(null, ORDINARY), { date: ORDINARY });
  lib.lessons.find((l) => l.id === "who-is-god").hidden = true;
  W.useLibrary(lib);
  assert.equal(view(store, ORDINARY).plan.steps[0].stage, main[1].id);
  W.useLibrary(LIB);
});

test("the lesson builder: by course, kept like the other tracks' plans, and only Catechism lessons", () => {
  assert.deepEqual(W.groups().map((c) => c.id), W.BUILDER_COURSES);
  assert.ok(W.stagesFor("lent-easter").some((s) => s.id === "is-halloween-pagan-3d"), "the two that belong to no season can be picked here");
  for (const c of W.groups()) for (const s of W.stagesFor(c.id)) assert.match(s.id, /^[\w-]+$/);
  assert.deepEqual(W.stagesFor("2"), [], "no lessons for a grade");
  const store = mem();
  saveCustom(store, "catechism", [step, { app: "regroup", stage: "2-add", title: "Add" }], 3, ORDINARY);
  assert.deepEqual(readCustom("catechism", store, "2026-09-03").steps, [step]);
  const v = view(store, "2026-09-02");
  assert.equal(v.plan.steps[0].why.kind, "picked");
  assert.equal(readCustom("language", store, ORDINARY), null);
});

test("on the page she is the Virgin Mary (the lesson's title is what the card shows and says)", () => {
  assert.equal(main.find((s) => s.id === "who-is-mary").title, "Who Is the Virgin Mary?");
});
