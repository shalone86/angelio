import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  GRADE_IDS, GRADE_LABELS, TODAY_APPS, TRACKS, appGrade, appsFor, doneIn, pickStages, pickPlan, seeded, dateKey, readPlan, startPlan, endToday,
  todayStep, todayNext, todayAdvance, watchPlan, stageHref, gradeOf, saveGrade, recordDone, doneToday, PLAN_KEY, SAVE_KEY, DONE_URL, threesIn, MASTERED,
} from "../public/js/today.js";
import { isKidKey } from "../public/js/kids.js";

const here = (p) => new URL(p, import.meta.url);
test("the hub's copy of today.js is identical to the kit's master (npm run kit-sync)", () => {
  assert.equal(fs.readFileSync(here("../public/js/today.js"), "utf8"), fs.readFileSync(here("../../kit/today.js"), "utf8"));
});

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; }, dump: () => Object.fromEntries(m) }; };

// every app's real stage list, through its own js/today.js
const APPS = Object.keys(TODAY_APPS).filter((a) => !TRACKS[TODAY_APPS[a].track].ungraded); // (Catechism has its own tests: today-catechism.test.js)
const mods = {};
for (const a of APPS) mods[a] = await import(`../../apps/${a}/public/js/today.js`);

test("every app that can be in a plan has js/today.js, a save key and the kit's table row", () => {
  for (const a of APPS) {
    assert.ok(GRADE_IDS[a], `${a} has a row in the grade table`);
    assert.equal(typeof mods[a].stagesFor, "function");
    assert.equal(typeof mods[a].isDone, "function");
    assert.ok(isKidKey(TODAY_APPS[a].save), `${a} save key is a kid key`);
    const sw = fs.readFileSync(here(`../../apps/${a}/public/sw.js`), "utf8");
    assert.ok(sw.includes('"js/kit/today.js"'), `${a}'s sw.js caches kit/today.js`);
  }
  for (const t of Object.values(TRACKS)) for (const a of t.order) assert.equal(TODAY_APPS[a].track, t.id);
});

// What each app calls a kid's grade. The stage ids carry their own grade (g1-…, k1-…, 1-add, shapes-1…), so this table
// can be checked against the real data, not just against itself.
const EXPECT = {
  letters: { PreK: /^(p-|k-big)/, K: /^k-/ },
  read: { 1: /^g1-/, 2: /^g[123]-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ }, // (2nd grade's Magic e is named g1-magic-e, its silent letters g3-silent)
  grammar: { 1: /^g1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ },
  spell: { 1: /^g1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ },
  write: { 1: /^g1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ },
  snap: { PreK: /./, K: /^(count|snap|split|mix|about|teens|make|bridge)-/ },
  doubles: { 1: /^g1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ },
  regroup: { 1: /^1-/, 2: /^(2-|est-round-10$)/, 3: /^(3-|est-)/, 4: /^(4-|est-any$)/, 5: /^5-/ },
  fractions: { 1: /^g1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g4-/, 5: /^g5-/ },
  measure: { K: /^k1-/, 1: /^k1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g[45]-/, 5: /^g[45]-/ },
  maps: { K: /^k1-/, 1: /^k1-/, 2: /^g2-/, 3: /^g3-/, 4: /^g[45]-/, 5: /^g[45]-/ },
};
// Stages moved to another grade keep their old id, so stars already earned carry over (owner's call, Dec 15, 2026).
const MOVED = { "g2-commas-series": "grammar/3", "g2-commas-dates": "grammar/3" };
test("grade table: each grade label gives that app's own matching stages, and apps with none give none", () => {
  for (const a of APPS) for (const g of GRADE_LABELS) {
    const list = mods[a].stagesFor(g);
    const want = EXPECT[a][g];
    if (!want) { assert.deepEqual(list, [], `${a} has nothing for ${g}`); assert.equal(appGrade(a, g), null); continue; }
    assert.ok(list.length > 0, `${a} has stages for ${g}`);
    for (const s of list) {
      if (!MOVED[s.id] || MOVED[s.id] !== `${a}/${g}`) assert.match(s.id, want, `${a}/${g}: ${s.id}`);
      assert.ok(typeof s.title === "string" && s.title, `${a}/${s.id} has a title`);
    }
    assert.equal(new Set(list.map((s) => s.id)).size, list.length, `${a}/${g} has no repeated ids`);
  }
  // the three oddities
  assert.equal(appGrade("spell", "1"), 3); // Spelling's "3" is 1st grade
  assert.equal(appGrade("read", "3"), 5);
  assert.equal(appGrade("letters", "K"), 2);
});
test("Read Aloud goes by its grade ids, not by the names of its stages", () => {
  const ids = (g) => mods.read.stagesFor(g).map((s) => s.id);
  assert.ok(ids("2").includes("g1-magic-e") && ids("2").includes("g3-silent") && ids("2").includes("g2-ai-ee"));
  assert.ok(!ids("1").includes("g1-magic-e") && !ids("3").includes("g3-silent"));
});
test("every stage id can be opened by its address (letters, digits, dashes only)", () => {
  for (const a of APPS) for (const g of GRADE_LABELS) for (const s of mods[a].stagesFor(g)) assert.match(s.id, /^[\w-]+$/);
});

test("which apps are in each track for each grade", () => {
  const show = (t, g) => appsFor(t, g).join(",");
  assert.equal(show("language", "PreK"), "letters");
  assert.equal(show("language", "K"), "letters");
  for (const g of ["1", "2", "3", "4", "5"]) assert.equal(show("language", g), "read,grammar,spell,write");
  assert.equal(show("math", "PreK"), "snap");
  assert.equal(show("math", "K"), "snap,measure,maps");
  assert.equal(show("math", "1"), "doubles,regroup,fractions,measure,maps");
  for (const g of ["2", "3"]) assert.equal(show("math", g), "doubles,regroup,fractions,measure,maps");
  assert.equal(show("math", "4"), "doubles,regroup,fractions,measure,maps");
  assert.equal(show("math", "5"), "doubles,regroup,fractions,measure,maps");
});

// ───────── real saved shapes ─────────
test("isDone reads the kit's saves (levels), Regroup's older saves (stages), and ignores anything not finished", async () => {
  const m = mem();
  globalThis.localStorage = m;
  const S = await import("../../kit/store.js?today");
  S.init("grammar:v1");
  S.finishLevel("g1-cap-start", 3, "🦄", true);
  S.finishLevel("g1-spacing", 1, null, false);
  const saved = JSON.parse(m.getItem("grammar:v1"));
  delete globalThis.localStorage;
  assert.equal(mods.grammar.isDone(saved, "g1-cap-start"), true);
  assert.equal(mods.grammar.isDone(saved, "g1-spacing"), true);
  assert.equal(mods.grammar.isDone(saved, "g1-end-marks"), false);
  assert.equal(mods.regroup.isDone({ stages: { "1-add": { plays: 1, done: 1, stars: 2 } } }, "1-add"), true);
  assert.equal(mods.regroup.isDone({ levels: { "1-add": { plays: 1, done: 0, stars: 0 } } }, "1-add"), false);
  for (const a of APPS) { assert.equal(mods[a].isDone(null, "x"), false); assert.equal(mods[a].isDone({}, "x"), false); }
  assert.equal(doneIn({ levels: { a: { done: 1 } } }, "a"), true);
});
test("every app's save key matches the key its app.js really uses", () => {
  const found = { letters: "letters/public/js/app.js", read: "read/public/js/app.js", grammar: "grammar/public/js/app.js", spell: "spell/public/js/app.js", write: "write/public/js/app.js",
    snap: "snap/public/js/app.js", regroup: "regroup/public/js/app.js", fractions: "fractions/public/js/app.js", measure: "measure/public/js/app.js", maps: "maps/public/js/app.js", doubles: "doubles/public/js/kit/index.js" };
  for (const [a, f] of Object.entries(found)) assert.ok(fs.readFileSync(here(`../../apps/${a === "doubles" ? "doubles/public/js/kit/index.js" : f}`), "utf8").includes(`"${TODAY_APPS[a].save}"`), `${a} saves in ${TODAY_APPS[a].save}`);
});
test("today:v1 is a kid key (it travels with the kid)", () => { assert.equal(isKidKey(SAVE_KEY), true); assert.equal(isKidKey(PLAN_KEY), false); });

// ───────── picking ─────────
const fake = (ids) => ({ stagesFor: (g) => (ids[g] ?? []).map((id) => ({ id, title: id.toUpperCase() })), isDone: doneIn });
const stagesMod = fake({ 1: ["a1", "a2", "a3"], 2: ["b1", "b2"] });
const at = (n, extra = {}) => ({ levels: Object.fromEntries(n.map((id, i) => [id, { plays: 2, done: 2, stars: 3, threes: 2, at: 100 + i, ...extra }])) });

test("pickStages: first unfinished at the grade, in order", () => {
  assert.deepEqual(pickStages(stagesMod, null, "1", 1).map((s) => s.id), ["a1"]);
  assert.deepEqual(pickStages(stagesMod, at(["a1"]), "1", 2).map((s) => s.id), ["a2", "a3"]);
  assert.deepEqual(pickStages(stagesMod, at(["a2"]), "1", 1).map((s) => s.id), ["a1"]); // skips none that are open, in order
});
test("pickStages: all done at the grade rolls to the next grade up; all done everywhere replays the oldest", () => {
  assert.deepEqual(pickStages(stagesMod, at(["a1", "a2", "a3"]), "1", 1).map((s) => s.id), ["b1"]);
  assert.deepEqual(pickStages(stagesMod, at(["a1", "a2", "a3", "b1"]), "1", 2).map((s) => s.id), ["b2"]);
  const all = { levels: { a1: { done: 1, at: 500 }, a2: { done: 1, at: 100 }, a3: { done: 1, at: 300 }, b1: { done: 1, at: 1 }, b2: { done: 1, at: 1 } } };
  assert.deepEqual(pickStages(stagesMod, all, "1", 2).map((s) => s.id), ["a2", "a3"]); // oldest of the kid's own grade
  assert.deepEqual(pickStages(stagesMod, all, "2", 1).map((s) => s.id), ["b1"]);
  assert.deepEqual(pickStages(stagesMod, null, "3", 1), []);
});
test("pickStages with the real apps: Grammar 2nd grade done → 3rd grade; Letter Lane PreK done stays PreK", () => {
  const g2 = mods.grammar.stagesFor("2");
  const done = { levels: Object.fromEntries(g2.map((s) => [s.id, { done: 2, stars: 3, threes: 2 }])) };
  assert.match(pickStages(mods.grammar, done, "2", 1)[0].id, /^g3-/);
  const p = mods.letters.stagesFor("PreK");
  const doneP = { levels: Object.fromEntries(p.map((s) => [s.id, { done: 2, stars: 3, threes: 2 }])) };
  assert.ok(p.some((s) => s.id === pickStages(mods.letters, doneP, "PreK", 1)[0].id), "PreK never moves up to K on its own");
});

const REAL = Object.fromEntries(APPS.map((a) => [a, mods[a]]));
test("Language plan: one stage from each language app for the grade, in order; PreK/K is Letter Lane only", () => {
  const p = pickPlan({ track: "language", grade: "2", date: "2026-11-30", modules: REAL });
  assert.deepEqual(p.steps.map((s) => s.app), ["read", "grammar", "spell", "write"]);
  assert.deepEqual(p.steps.map((s) => s.stage), ["g1-magic-e", "g2-montessori-colors", "g2-magic-e", "g2-expand"]); // the first of each
  assert.equal(p.steps[0].stage, mods.read.stagesFor("2")[0].id);
  assert.equal(p.steps[3].stage, mods.write.stagesFor("2")[0].id);
  assert.equal(p.i, 0);
  const pk = pickPlan({ track: "language", grade: "PreK", modules: REAL });
  assert.deepEqual([...new Set(pk.steps.map((s) => s.app))], ["letters"]);
  assert.equal(pk.steps.length, 3);
  const g5 = pickPlan({ track: "language", grade: "5", modules: REAL });
  assert.deepEqual([...new Set(g5.steps.map((s) => s.app))], ["read", "grammar", "spell", "write"]);
  assert.equal(g5.steps.find((s) => s.app === "read").stage, "g5-meet-greek-roots", "5th grade Read Aloud starts with its Meet lesson");
});
test("a finished stage is skipped, the next one in that app is chosen", () => {
  const first = mods.spell.stagesFor("1")[0].id;
  const saved = { spell: { levels: { [first]: { done: 1, stars: 2 } } } };
  const p = pickPlan({ track: "language", grade: "1", modules: REAL, saved });
  assert.equal(p.steps.find((s) => s.app === "spell").stage, mods.spell.stagesFor("1")[1].id);
});
test("Math plan: 3 of the grade's apps, picked by the date; the same day always gives the same plan", () => {
  const a = pickPlan({ track: "math", grade: "2", date: "2026-11-30", modules: REAL });
  const b = pickPlan({ track: "math", grade: "2", date: "2026-11-30", modules: REAL });
  assert.deepEqual(a, b);
  assert.equal(a.steps.length, 3);
  assert.equal(new Set(a.steps.map((s) => s.app)).size, 3);
  for (const s of a.steps) assert.ok(appsFor("math", "2").includes(s.app));
  const combos = new Set();
  for (let d = 1; d <= 30; d++) combos.add(pickPlan({ track: "math", grade: "2", date: `2026-12-${String(d).padStart(2, "0")}`, modules: REAL }).steps.map((s) => s.app).sort().join());
  assert.ok(combos.size >= 5, `varies over a month (${combos.size} different plans)`);
  const used = new Set(); for (const c of combos) c.split(",").forEach((x) => used.add(x));
  assert.equal(used.size, 5); // every one of the five gets its turn
});
test("Math plan for grades with few apps: PreK is Snap only, 4th grade has Regroup, Fractions, Measure and Maps (3 by date), 5th has Fractions, Measure and Maps, 1 stage each", () => {
  const pk = pickPlan({ track: "math", grade: "PreK", modules: REAL });
  assert.deepEqual([...new Set(pk.steps.map((s) => s.app))], ["snap"]);
  assert.equal(pk.steps.length, 3);
  const g4 = pickPlan({ track: "math", grade: "4", date: "2026-11-30", modules: REAL });
  const apps4 = [...new Set(g4.steps.map((s) => s.app))];
  assert.equal(apps4.length, 3);
  assert.ok(apps4.every((a) => ["regroup", "fractions", "measure", "maps"].includes(a)));
  assert.equal(g4.steps.length, 3); // three apps, one stage each
  assert.deepEqual(g4.steps.map((s) => s.stage).every((id) => /^(g[45]-|[45]-|est-any$)/.test(id)), true);
  const g5 = pickPlan({ track: "math", grade: "5", date: "2026-11-30", modules: REAL });
  assert.equal(new Set(g5.steps.map((s) => s.app)).size, 3); // three of Regroup, Fractions, Measure, Maps
});
test("plans only include apps that have stages for the grade (and can be broken app by app)", () => {
  for (const track of ["language", "math"]) for (const g of GRADE_LABELS) {
    const p = pickPlan({ track, grade: g, modules: REAL });
    assert.ok(p, `${track} has a plan for ${g}`);
    assert.ok(p.steps.length >= 3 && p.steps.length <= 5, `${track}/${g}: ${p.steps.length} steps`);
    for (const s of p.steps) assert.ok(REAL[s.app].stagesFor(g).some((x) => x.id === s.stage) || GRADE_LABELS.some((h) => REAL[s.app].stagesFor(h).some((x) => x.id === s.stage)));
  }
  // an app that failed to load is left out, the plan still works
  const { read, ...without } = REAL;
  assert.ok(!pickPlan({ track: "language", grade: "1", modules: without }).steps.some((s) => s.app === "read"));
  assert.equal(pickPlan({ track: "language", grade: "4", modules: {} }), null);
  assert.equal(pickPlan({ track: "nope", grade: "1", modules: REAL }), null);
  assert.equal(pickPlan({ track: "math", grade: "7", modules: REAL }), null);
});
test("seeded and dateKey are steady", () => {
  assert.equal(seeded("x")(), seeded("x")());
  assert.notEqual(seeded("x")(), seeded("y")());
  assert.equal(dateKey(new Date(2026, 10, 5)), "2026-11-05");
});

// ───────── the running plan ─────────
const loc = (path, hash) => ({ pathname: path, hash });
const plan3 = { track: "language", grade: "2", steps: [{ app: "grammar", stage: "g2-mix", title: "Mix" }, { app: "spell", stage: "g2-magic-e", title: "Magic e" }, { app: "write", stage: "g2-expand", title: "Stretch" }], i: 0 };
test("the plan is only 'on' while the page is the current step; Next goes app to app, then to the done page", () => {
  const s = mem();
  assert.equal(todayNext(loc("/grammar/", "#/play/g2-mix"), s), null);
  startPlan(plan3, s);
  assert.equal(stageHref(plan3.steps[0]), "/grammar/#/play/g2-mix");
  assert.ok(todayStep(loc("/grammar/", "#/play/g2-mix"), s));
  assert.equal(todayStep(loc("/grammar/", "#/play/g2-other"), s), null);
  assert.equal(todayStep(loc("/spell/", "#/play/g2-mix"), s), null);
  assert.equal(todayStep(loc("/grammar/", "#/"), s), null);
  let n = todayNext(loc("/grammar/", "#/play/g2-mix"), s);
  assert.equal(n.href, "/spell/#/play/g2-magic-e");
  assert.match(n.label, /^Next: 🐝 Spelling/);
  assert.equal(n.last, false);
  todayAdvance(s);
  n = todayNext(loc("/spell/", "#/play/g2-magic-e"), s);
  assert.equal(n.href, "/write/#/play/g2-expand");
  todayAdvance(s);
  n = todayNext(loc("/write/", "#/play/g2-expand/go"), s);
  assert.equal(n.href, DONE_URL);
  assert.equal(DONE_URL, "/today/?done=1");
  assert.equal(n.last, true);
  todayAdvance(s);
  assert.equal(readPlan(s).i, 3);
  endToday(s);
  assert.equal(readPlan(s), null);
});
test("leaving the plan (Home, another page) ends it quietly; a stale or odd plan is ignored", () => {
  const s = mem();
  startPlan(plan3, s);
  const win = { location: loc("/grammar/", "#/play/g2-mix"), h: null, addEventListener(ev, fn) { this.h = fn; } };
  watchPlan(win, s);
  assert.ok(readPlan(s), "still on step 1");
  win.location = loc("/grammar/", "#/play/g2-mix"); win.h();
  assert.ok(readPlan(s));
  win.location = loc("/grammar/", "#/"); win.h(); // pressed Home
  assert.equal(readPlan(s), null);
  startPlan(plan3, s);
  watchPlan({ location: loc("/candles/", ""), addEventListener() {} }, s); // opened some other game
  assert.equal(readPlan(s), null);
  s.setItem(PLAN_KEY, "{not json"); assert.equal(readPlan(s), null);
  s.setItem(PLAN_KEY, JSON.stringify({ track: "language", steps: [{ app: "evil", stage: "x", title: "t" }], i: 0 })); assert.equal(readPlan(s), null);
  s.setItem(PLAN_KEY, JSON.stringify({ track: "language", steps: [{ app: "grammar", stage: "../../x", title: "t" }], i: 0 })); assert.equal(readPlan(s), null);
});

// ───────── the kid's grade and the sticker ─────────
test("grade: the kid's profile first, else the saved one (a kid key), else asks", () => {
  const s = mem();
  assert.equal(gradeOf(null, s), "");
  assert.equal(gradeOf({ grade: "3" }, s), "3");
  assert.equal(saveGrade(s, "2"), true);
  assert.equal(gradeOf(null, s), "2");
  assert.equal(gradeOf({ grade: "" }, s), "2");
  assert.equal(gradeOf({ grade: "4" }, s), "4");
  assert.equal(saveGrade(s, "9"), false);
  assert.ok(Object.keys(s.dump()).every((k) => isKidKey(k)), "everything this writes is a kid key");
});
test("the done sticker is shared like every app's (angelio:stickers), once per day and track", () => {
  const s = mem();
  const a = recordDone(s, "language", "2026-11-30", () => 0);
  assert.deepEqual([a.e, a.isNew], ["🏅", true]);
  const st = JSON.parse(s.getItem("angelio:stickers"));
  assert.deepEqual(st["today/2026-11-30-language"].big, true);
  assert.equal(st["today/2026-11-30-language"].e, "🏅");
  const b = recordDone(s, "language", "2026-11-30", () => 0.9);
  assert.deepEqual([b.e, b.isNew], ["🏅", false]);
  recordDone(s, "math", "2026-11-30");
  assert.deepEqual(doneToday(s, "2026-11-30").sort(), ["language", "math"]);
  assert.deepEqual(doneToday(s, "2026-12-01"), []);
  assert.equal(Object.keys(JSON.parse(s.getItem("angelio:stickers"))).length, 2);
  for (const k of Object.keys(s.dump())) assert.ok(isKidKey(k), k);
});

// ───────── "Meet" stages first ─────────
import { isIntro } from "../public/js/today.js";
const saveOf = (ids) => ({ levels: Object.fromEntries(ids.map((id) => [id, { plays: 1, done: 1, stars: 3, at: 1 }])) });

test("intro detection: ids, 'Meet' titles and the explicit intro flag", () => {
  assert.ok(isIntro({ id: "g4-coord-intro", title: "x" }));
  assert.ok(isIntro({ id: "k-sight", title: "Meet the and a" }));
  assert.ok(isIntro({ id: "g3-write-because", title: "Because", intro: true }));
  assert.ok(!isIntro({ id: "g3-lines", title: "Points, Lines & Rays" }));
});

test("Meet first: for every app and grade, no picked stage skips an undone intro (data-driven, includes Fractions and Regroup)", () => {
  let intros = 0;
  for (const a of APPS) for (const g of GRADE_LABELS) {
    const list = mods[a].stagesFor(g);
    if (!list.length) continue;
    const states = [[]]; // a fresh kid
    list.forEach((s) => { if (isIntro(s)) { intros++; states.push(list.filter((x) => x.id !== s.id).map((x) => x.id)); } }); // did everything except this intro
    list.forEach((s, i) => states.push(list.slice(0, i).map((x) => x.id))); // did the first i stages
    for (const done of states) {
      const saved = saveOf(done);
      for (const n of [1, 2, 3]) {
        const picked = pickStages(mods[a], saved, g, n);
        picked.forEach((s, k) => {
          const at = list.findIndex((x) => x.id === s.id);
          if (at < 0) return; // rolled to a later grade: that grade's own list is checked in its turn
          for (const before of list.slice(0, at)) assert.ok(!isIntro(before) || mods[a].isDone(saved, before.id) || picked.slice(0, k).some((p) => p.id === before.id), `${a}/${g}: picked ${s.id} before undone intro ${before.id}`);
        });
      }
    }
  }
  assert.ok(intros >= 10, "the apps really have intro stages");
});

test("Meet first: the picker puts an undone intro ahead of a later stage, even if an app's order is wrong", () => {
  const mk = (list) => ({ stagesFor: () => list, isDone: (s, id) => doneIn(s, id) });
  const wrong = mk([{ id: "a-1", title: "A one" }, { id: "a-2", title: "A two" }, { id: "a-intro", title: "Meet A", intro: true }, { id: "a-3", title: "A three" }]);
  // a-1 is done, so a-2 comes first, but the intro sits after it: nothing before a-2 to skip
  assert.deepEqual(pickStages(wrong, saveOf(["a-1"]), "2", 1).map((s) => s.id), ["a-2"]);
  // a kid with a-1 and a-2 done is offered the intro, then a-3 only after it
  assert.deepEqual(pickStages(wrong, saveOf(["a-1", "a-2"]), "2", 2).map((s) => s.id), ["a-intro", "a-3"]);
  const ok = mk([{ id: "a-intro", title: "Meet A", intro: true }, { id: "a-1", title: "A one" }]);
  assert.deepEqual(pickStages(ok, saveOf([]), "2", 2).map((s) => s.id), ["a-intro", "a-1"]);
  assert.deepEqual(pickStages(ok, saveOf(["a-intro"]), "2", 1).map((s) => s.id), ["a-1"]);
});

test("Meet first: a fresh kid's Language (2nd grade) and Math (4th grade) plans start each app on its Meet stage when its list opens with one", () => {
  for (const [track, grade] of [["language", "2"], ["math", "4"]]) {
    const plan = pickPlan({ track, grade, modules: mods, saved: {} });
    for (const step of plan.steps) {
      const list = mods[step.app].stagesFor(grade);
      if (isIntro(list[0])) assert.equal(step.stage, list[0].id, `${step.app} starts with its Meet stage`);
    }
  }
});

// ───────── the stars rule, per app (data-driven over every app and grade) ─────────
// a stage's record; 3 stars here means learned (3 stars twice: threes 2), anything less is one finish at those stars
const rec = (list, stars, t0 = 1000) => ({ levels: Object.fromEntries(list.map((s, i) => { const st = typeof stars === "function" ? stars(s, i) : stars; return [s.id, { plays: 1, done: 1, stars: st, ...(st >= 3 ? { threes: 2 } : {}), at: t0 + i }]; })) });
const ids = (arr) => arr.map((s) => s.id);
const higher = (a, g) => GRADE_LABELS.slice(GRADE_LABELS.indexOf(g) + 1).find((x) => mods[a].stagesFor(x).length);
// the first undone stage in list order (a "Meet" stage that sits earlier in the list is undone too, so it is the first)
const firstOpen = (list, saved, a) => list.find((s) => !mods[a].isDone(saved, s.id));

test("starsOf: 0 when not done, the best stars when done, 3 for a done stage that records no stars", () => {
  for (const a of APPS) {
    assert.equal(mods[a].starsOf(null, "x"), 0);
    assert.equal(mods[a].starsOf({ levels: { x: { done: 1, stars: 1 } } }, "x"), 1);
    assert.equal(mods[a].starsOf({ levels: { x: { done: 1, stars: 0 } } }, "x"), 0); // done, 0 stars: still to practice
    assert.equal(mods[a].starsOf({ levels: { x: { done: 1 } } }, "x"), 3); // no stars awarded: satisfied
    assert.equal(mods[a].starsOf({ levels: { x: { done: 0, stars: 0 } } }, "x"), 0);
  }
  assert.equal(mods.regroup.starsOf({ stages: { "1-add": { done: 1, stars: 2 } } }, "1-add"), 2); // Regroup's older save
});

test("starsOf agrees with each app's own star logic, on saves the kit's store really writes", async () => {
  const m = mem();
  globalThis.localStorage = m;
  const S = await import("../../kit/store.js?today-stars");
  const own = {
    letters: (await import("../../apps/letters/public/js/reading.js")).starsFor, read: (await import("../../apps/read/public/js/reading.js")).starsFor,
    spell: (await import("../../apps/spell/public/js/spelling.js")).starsFor, write: (await import("../../apps/write/public/js/writing.js")).starsFor,
    fractions: (m2 => (x) => m2(x, 0))((await import("../../apps/fractions/public/js/fractions.js")).starsFor),
    measure: (await import("../../apps/measure/public/js/measure.js")).starsFor, maps: (await import("../../apps/maps/public/js/maps.js")).starsFor,
    regroup: (m2 => (x) => m2(x, 0))((await import("../../apps/regroup/public/js/math.js")).starsFor),
    grammar: (await import("../../kit/ui.js")).starsFor, snap: (await import("../../kit/ui.js")).starsFor, doubles: (await import("../../kit/ui.js")).starsFor,
  };
  for (const a of APPS) {
    S.init(TODAY_APPS[a].save);
    for (const [mistakes, want] of [[0, 3], [2, 2], [9, 1]]) {
      const st = (a === "fractions" ? (x) => own[a](x) : own[a])(mistakes);
      if (a !== "fractions") assert.equal(st, want, `${a}: ${mistakes} mistakes`);
      S.finishLevel(`s-${a}-${mistakes}`, st, null, false);
    }
    S.finishLevel(`s-${a}-0`, 1, null, false); // a worse replay keeps the best
    const saved = JSON.parse(m.getItem(TODAY_APPS[a].save));
    assert.equal(mods[a].starsOf(saved, `s-${a}-0`), own[a](0));
    assert.equal(mods[a].starsOf(saved, `s-${a}-2`), own[a](2));
    assert.equal(mods[a].starsOf(saved, `s-${a}-9`), own[a](9));
    assert.equal(mods[a].starsOf(saved, `s-${a}-none`), 0);
  }
  delete globalThis.localStorage;
});

test("the rule, for every app and grade: fresh kid → first unfinished (Meet first)", () => {
  for (const a of APPS) for (const g of GRADE_LABELS) {
    const list = mods[a].stagesFor(g);
    if (!list.length) continue;
    const [p] = pickStages(mods[a], null, g, 1);
    assert.equal(p.id, firstOpen(list, null, a).id, `${a}/${g}`);
    assert.deepEqual(p.why, { kind: "new" });
  }
});

test("the rule, for every app and grade: all done, some with 1 star → those, lowest stars first, then longest since played", () => {
  for (const a of APPS) for (const g of GRADE_LABELS) {
    const list = mods[a].stagesFor(g);
    if (list.length < 3) continue;
    // stage 0: 1 star (played recently), stage 1: 0 stars, stage 2: 1 star (played long ago), the rest 3 stars
    const saved = { levels: Object.fromEntries(list.map((s, i) => [s.id, { plays: 1, done: 1, stars: i === 0 ? 1 : i === 1 ? 0 : i === 2 ? 1 : 3, at: i === 0 ? 900 : i === 2 ? 100 : 500 }])) };
    const got = pickStages(mods[a], saved, g, 3);
    assert.deepEqual(ids(got), [list[1].id, list[2].id, list[0].id], `${a}/${g}`);
    assert.deepEqual(got.map((s) => s.why), [{ kind: "again", stars: 0 }, { kind: "again", stars: 1 }, { kind: "again", stars: 1 }]);
    // without times it is list order among equals
    const noTime = { levels: Object.fromEntries(list.map((s, i) => [s.id, { done: 1, stars: i < 2 ? 1 : 3 }])) };
    assert.deepEqual(ids(pickStages(mods[a], noTime, g, 2)), [list[0].id, list[1].id], `${a}/${g} no times`);
  }
});

test("the rule, for every app and grade: every stage at the grade learned (3 stars twice) → the next grade up (Meet first), the kid's grade never changes", () => {
  let moved = 0;
  for (const a of APPS) for (const g of GRADE_LABELS.filter((x) => x !== "PreK")) { // PreK stays PreK (own test)
    const list = mods[a].stagesFor(g);
    if (!list.length) continue;
    const saved = rec(list, 3);
    // (some apps share stage ids between grades, e.g. Read Aloud's Magic e, so skip any higher grade the saves already finished)
    const up = GRADE_LABELS.slice(GRADE_LABELS.indexOf(g) + 1).find((x) => mods[a].stagesFor(x).some((s) => !mods[a].isDone(saved, s.id)));
    const got = pickStages(mods[a], saved, g, 1);
    if (up) {
      moved++;
      const upList = mods[a].stagesFor(up);
      assert.equal(got[0].id, firstOpen(upList, saved, a).id, `${a}/${g} → ${up}`);
      assert.deepEqual(got[0].why, { kind: "next", grade: up });
    } else { // nothing above: replays the fewest stars / oldest at its own grade
      assert.ok(list.some((s) => s.id === got[0].id), `${a}/${g} replays its own`);
      assert.equal(got[0].why.kind, "again");
    }
  }
  assert.ok(moved >= 10, "several apps really have a next grade");
});

test("the rule: a 1-star stage keeps the app at the kid's grade even if the next grade is open; at the next grade the same rule applies", () => {
  const list = mods.grammar.stagesFor("1"), up = mods.grammar.stagesFor("2");
  const saved = rec(list, (s, i) => (i === 0 ? 1 : 3));
  assert.equal(pickStages(mods.grammar, saved, "1", 1)[0].id, list[0].id);
  const all3 = rec(list, 3);
  assert.equal(pickStages(mods.grammar, all3, "1", 1)[0].id, firstOpen(up, all3, "grammar").id);
  // the next grade fully done with a 1-star: that stage comes, labelled with its grade
  const both = { levels: { ...all3.levels, ...rec(up, (s, i) => (i === 1 ? 1 : 3)).levels } };
  const p = pickStages(mods.grammar, both, "1", 1)[0];
  assert.equal(p.id, up[1].id);
  assert.deepEqual(p.why, { kind: "again", stars: 1, grade: "2" });
});

test("the rule: stages that record no stars count as satisfied, so they don't block moving up", () => {
  const list = mods.grammar.stagesFor("1"), up = mods.grammar.stagesFor("2");
  const saved = { levels: Object.fromEntries(list.map((s) => [s.id, { done: 1 }])) };
  assert.equal(pickStages(mods.grammar, saved, "1", 1)[0].id, firstOpen(up, saved, "grammar").id);
});

test("the rule: at the top grade, a stage not yet learned comes back, fewest stars first", () => {
  const list = mods.grammar.stagesFor("5"); // the top grade of Grammar
  const saved = { levels: Object.fromEntries(list.map((s, i) => [s.id, { done: 1, stars: i === 3 ? 2 : 3, threes: i === 3 ? 0 : 2, at: 100 + i }])) };
  assert.equal(pickStages(mods.grammar, saved, "5", 1)[0].id, list[3].id);
  assert.deepEqual(pickStages(mods.grammar, saved, "5", 1)[0].why, { kind: "again", stars: 2 });
});

test("plans carry each step's why, per app, so one app can move up while another practises", () => {
  const read = mods.read.stagesFor("2"), gram = mods.grammar.stagesFor("2");
  const saved = { read: rec(read, 3), grammar: rec(gram, (s, i) => (i === 0 ? 1 : 3)) };
  const p = pickPlan({ track: "language", grade: "2", modules: REAL, saved });
  const by = Object.fromEntries(p.steps.map((s) => [s.app, s]));
  assert.deepEqual(by.read.why, { kind: "next", grade: "3" });
  assert.deepEqual(by.grammar.why, { kind: "again", stars: 1 });
  assert.deepEqual(by.spell.why, { kind: "new" });
  assert.equal(readPlan({ getItem: () => JSON.stringify(p) }).steps.length, p.steps.length); // the saved plan still reads fine
});

test("PreK practises to 3 stars and never moves up to K on its own", () => {
  for (const a of APPS) {
    const list = mods[a].stagesFor("PreK"), up = mods[a].stagesFor("K");
    if (!list.length || !up.length) continue;
    const twoStar = rec(list, (s, i) => (i === 0 ? 2 : 3));
    const got = pickStages(mods[a], twoStar, "PreK", 1)[0];
    assert.equal(got.id, list[0].id, `${a}: a 2-star PreK stage comes back`);
    assert.deepEqual(got.why, { kind: "again", stars: 2 });
    const all3 = rec(list, 3);
    const p = pickStages(mods[a], all3, "PreK", 1)[0];
    assert.ok(list.some((s) => s.id === p.id), `${a}: PreK never moves up to K on its own`);
    assert.equal(p.why.kind, "again");
  }
});

test("the rule (owner, Dec 2026): an app moves up only when every stage at the grade has 3 stars twice", () => {
  const list = mods.grammar.stagesFor("2"), up = mods.grammar.stagesFor("3");
  // every stage 2 stars: stays at the grade (the old rule moved up here)
  const two = rec(list, 2);
  assert.ok(list.some((s) => s.id === pickStages(mods.grammar, two, "2", 1)[0].id), "2 stars is not enough");
  // every stage 3 stars once (a save from before the count: no threes field), one stage at 3 stars twice: still stays
  const once = { levels: Object.fromEntries(list.map((s, i) => [s.id, { done: 1, stars: 3, ...(i === 0 ? { threes: 2 } : {}), at: 100 + i }])) };
  const p = pickStages(mods.grammar, once, "2", 1)[0];
  assert.equal(p.id, list[1].id, "the oldest stage with one 3-star round comes back");
  assert.deepEqual(p.why, { kind: "again", stars: 3, threes: 1 });
  // a lower-star stage comes before one that needs its second 3-star round
  const mixed = { levels: { ...once.levels, [list[4].id]: { done: 1, stars: 1, at: 999 } } };
  assert.equal(pickStages(mods.grammar, mixed, "2", 1)[0].id, list[4].id);
  // every stage 3 stars twice: on to the next grade
  assert.match(pickStages(mods.grammar, rec(list, 3), "2", 1)[0].id, /^g3-/);
  assert.equal(up.length > 0, true);
});
test("threesIn: counts 3-star finishes; older saves with a best of 3 count once; stages without stars count as learned", () => {
  assert.equal(threesIn({ levels: { a: { done: 3, stars: 3, threes: 2 } } }, "a"), 2);
  assert.equal(threesIn({ levels: { a: { done: 1, stars: 3 } } }, "a"), 1);
  assert.equal(threesIn({ levels: { a: { done: 4, stars: 2 } } }, "a"), 0);
  assert.equal(threesIn({ levels: { a: { done: 1 } } }, "a"), MASTERED);
  assert.equal(threesIn({ levels: {} }, "a"), 0);
});
