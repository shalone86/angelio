// Today's Lesson stops when the day's set is done: the same stages stay, every one ticked, and the card says "All done for
// today!" with no Start button. (The bug: after the sticker, the page swapped in a fresh pick, the next stages, so Math went
// on forever and a "Done today" Reading card showed steps that weren't ticked.)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { register } from "node:module";
import {
  TODAY_APPS, savePlan, markStepDone, recordDone, doneToday, readSaved, pickPlan, stepKey, dateKey, startPlan, todayNext, todayAdvance, PLAN_KEY,
} from "../public/js/today.js";
import { trackView, readSaves } from "../public/today/track-view.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const modules = {};
for (const a of Object.keys(TODAY_APPS)) modules[a] = await import(`../../apps/${a}/public/js/today.js`);
const today = dateKey();

/** Play a whole track the way a kid does: start it, finish each stage (the app's save gets it, the finish screen records it), press Next. */
function playThrough(store, track, grade) {
  const saves = readSaves(Object.keys(TODAY_APPS), store);
  const plan = pickPlan({ track, grade, date: today, modules, saved: saves });
  savePlan(store, plan, { now: 1000 });
  const ses = mem();
  startPlan(plan, ses);
  for (const s of plan.steps) {
    const key = TODAY_APPS[s.app].save;
    const sv = JSON.parse(store.getItem(key) ?? "null") ?? { levels: {} };
    sv.levels[s.stage] = { plays: 1, done: 1, stars: 3, at: 2000 };
    store.setItem(key, JSON.stringify(sv));
    const loc = { pathname: `/${s.app}/`, hash: `#/play/${s.stage}` };
    markStepDone(store, track, s);
    const nx = todayNext(loc, ses, store);
    if (s === plan.steps.at(-1)) assert.equal(nx.last, true, "the last stage's Next is Finish");
    todayAdvance(ses, store);
  }
  assert.ok(JSON.parse(ses.getItem(PLAN_KEY)).i >= plan.steps.length, "past the end: the done page");
  return plan;
}
const view = (store, track, grade) => trackView(track, grade, { store, saves: readSaves(Object.keys(TODAY_APPS), store), modules, done: doneToday(store) });

for (const [track, grade, what] of [["math", "2", "Math"], ["math", "K", "Math (K)"], ["language", "1", "Reading"], ["language", "PreK", "Reading (PreK)"]]) {
  test(`${what}: after the day's set and the sticker, the same stages stay, all ticked, and the card is done`, () => {
    const store = mem();
    const plan = playThrough(store, track, grade);
    assert.equal(view(store, track, grade).state, "sticker", "all finished, sticker not taken yet");
    recordDone(store, track);
    const v = view(store, track, grade);
    assert.equal(v.state, "done");
    assert.deepEqual(v.plan.steps.map(stepKey), plan.steps.map(stepKey), "never a fresh pick: the same stages");
    assert.ok(v.flags.length > 0 && v.flags.every(Boolean), "every step ticked");
    assert.equal(v.count, v.total);
    assert.equal(v.fresh, false);
    // the old bug: a fresh pick for the same day is different stages (the next ones), so it would have looked like more to do
    const again = pickPlan({ track, grade, date: today, modules, saved: readSaves(Object.keys(TODAY_APPS), store) });
    if (again) assert.notDeepEqual(again.steps.map(stepKey), plan.steps.map(stepKey), "(what the page used to show)");
  });
}

test("done today: ticked even when an app's save no longer shows the stage, and done with no saved set at all", () => {
  const store = mem();
  const plan = playThrough(store, "language", "2");
  recordDone(store, "language");
  store.removeItem(TODAY_APPS[plan.steps[0].app].save); // that app's save was reset
  assert.ok(view(store, "language", "2").flags.every(Boolean));
  const bare = mem();
  recordDone(bare, "math"); // a sticker from before sets were kept
  const v = view(bare, "math", "2");
  assert.equal(v.state, "done");
  assert.equal(v.plan, null);
  assert.deepEqual(v.flags, []);
});

test("done stays done even after the grade is changed the same day", () => {
  const store = mem();
  playThrough(store, "math", "2");
  recordDone(store, "math");
  assert.equal(view(store, "math", "3").state, "done");
});

test("part way: Keep going counts what's done; Reading finished outside the plan counts too", () => {
  const store = mem();
  const plan = pickPlan({ track: "language", grade: "1", date: today, modules, saved: {} });
  savePlan(store, plan, { now: 1000 });
  markStepDone(store, "language", plan.steps[0]);
  let v = view(store, "language", "1");
  assert.equal(v.state, "going");
  assert.equal(v.count, 1);
  assert.equal(v.first, 1);
  const read = plan.steps.find((s) => s.app === "read");
  assert.ok(read, "grade 1 Language has a Read Aloud stage");
  store.setItem("readaloud:v1", JSON.stringify({ levels: { [read.stage]: { plays: 1, done: 1, stars: 2, at: 5000 } } }));
  v = view(store, "language", "1");
  assert.equal(v.flags[plan.steps.indexOf(read)], true, "finished in Read Aloud itself after the plan began");
  assert.deepEqual(v.plan.steps.map(stepKey), plan.steps.map(stepKey));
});

test("not started: today's pick, with why lines (fresh)", () => {
  const store = mem();
  const v = view(store, "math", "2");
  assert.equal(v.state, "ready");
  assert.equal(v.fresh, true);
  assert.ok(v.plan.steps.length >= 3);
  assert.equal(readSaved("math", store), null, "nothing saved until Start");
});

// ───────── the page itself (with a tiny stand-in for the browser) ─────────
register("data:text/javascript," + encodeURIComponent(`
  const root = ${JSON.stringify(new URL("../../", import.meta.url).href)};
  export async function resolve(spec, ctx, next) {
    if (spec.startsWith("/js/")) return next(root + "hub/public" + spec, ctx);
    const m = spec.match(/^\\/(\\w+)\\/js\\/today\\.js$/);
    if (m) return next(root + "apps/" + m[1] + "/public/js/today.js", ctx);
    return next(spec, ctx);
  }`));

const LIBRARY = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url), "utf8"));
let loads = 0;
async function page(store, search = "") {
  const app = { innerHTML: "", querySelectorAll: () => [], querySelector: () => ({}) };
  globalThis.document = { getElementById: (id) => (id === "app" ? app : {}) };
  globalThis.localStorage = store;
  globalThis.sessionStorage = mem();
  globalThis.location = { search, href: "", replace() {} };
  globalThis.fetch = async (u) => (String(u).endsWith("/data/library.json") ? { ok: true, json: async () => LIBRARY } : { ok: false });
  globalThis.speechSynthesis = { cancel() {}, speak(u) { u.onend?.(); } };
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  await import(`../public/today/today-page.js?n=${++loads}`);
  // Until it has drawn itself or gone to a stage (a busy computer can take longer than a fixed wait), then a moment to settle.
  for (let i = 0; i < 250 && !app.innerHTML && !globalThis.location.href; i++) await new Promise((r) => setTimeout(r, 20));
  await new Promise((r) => setTimeout(r, 30));
  return app.innerHTML;
}
const cardOf = (html, track) => html.slice(html.indexOf(`<section class="lesson ${track}`), html.indexOf("</section>", html.indexOf(`<section class="lesson ${track}`)));

test("the page: Math done shows ticks and All done, no Start; Language still has its Start button", async () => {
  const store = mem();
  store.setItem("today:v1", JSON.stringify({ grade: "2" }));
  const plan = playThrough(store, "math", "2");
  recordDone(store, "math");
  const html = await page(store);
  const math = cardOf(html, "math");
  assert.match(math, /All done for today!/);
  assert.doesNotMatch(math, /data-start/, "no way to start more math today");
  assert.equal((math.match(/<li class="done"/g) ?? []).length, plan.steps.length, "every step ticked");
  assert.match(cardOf(html, "language"), /data-start="language"/);
  assert.match(cardOf(html, "catechism"), /data-start="catechism"/);
  assert.doesNotMatch(html, /class="day-done"/, "the day isn't done until the others are too");
});

/** Watch the day's Catechism lesson the way Watch & Sing records it, and take the sticker. */
function watchToday(store) {
  modules.watch.useLibrary(LIBRARY);
  const plan = pickPlan({ track: "catechism", grade: "1", date: today, modules, saved: readSaves(["watch"], store) });
  savePlan(store, plan, { now: 1000 });
  store.setItem("watch:v1", JSON.stringify({ settings: { watched: { [plan.steps[0].stage]: 2000 } } }));
  markStepDone(store, "catechism", plan.steps[0]);
  recordDone(store, "catechism");
  return plan;
}
test("the page: all three done, a big All done for today at the top and no Start anywhere", async () => {
  const store = mem();
  store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  playThrough(store, "math", "1"); recordDone(store, "math");
  playThrough(store, "language", "1"); recordDone(store, "language");
  assert.doesNotMatch(await page(store), /class="day-done"/, "Catechism is still waiting");
  const plan = watchToday(store);
  const html = await page(store);
  assert.match(html, /class="day-done"/);
  assert.match(html, /You did Language, Math and Catechism\. See you tomorrow!/);
  assert.ok(cardOf(html, "catechism").includes(plan.steps[0].title.replace(/'/g, "&#39;")), "the lesson they watched stays on the card, never the next one");
  assert.doesNotMatch(html, /data-start|data-sticker/);
  assert.equal((cardOf(html, "language").match(/<li class="done"/g) ?? []).length, readSaved("language", store).steps.length);
});

test("the page: Get your sticker works when a step was finished in the app itself (not only inside the plan)", async () => {
  const store = mem();
  store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  const plan = pickPlan({ track: "language", grade: "1", date: today, modules, saved: {} });
  savePlan(store, plan, { now: 1000 });
  for (const s of plan.steps.slice(0, -1)) markStepDone(store, "language", s);
  const last = plan.steps.at(-1);
  store.setItem(TODAY_APPS[last.app].save, JSON.stringify({ levels: { [last.stage]: { plays: 1, done: 1, stars: 3, at: 5000 } } }));
  assert.match(cardOf(await page(store), "language"), /data-sticker="language"/);
  const html = await page(store, "?done=1&track=language");
  assert.match(html, /You did today's lesson!/);
  assert.match(html, /href="\/today\/\?go=math"/, "Do Math too goes straight into Math");
  assert.deepEqual(doneToday(store), ["language"], "the Language sticker, not some other track");
});

test("the page: ?go=math jumps straight into the first Math stage instead of showing the Today overview", async () => {
  const store = mem();
  store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  await page(store, "?go=math");
  assert.match(globalThis.location.href, /^\/[a-z]+\/#\/play\//, "navigates straight into a Math stage");
  assert.ok(readSaved("math", store), "Math plan was started and saved");
});

test("the page: ?go=catechism opens the day's lesson in Watch & Sing; the done page offers what's left, then says all three are done", async () => {
  const store = mem();
  store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  await page(store, "?go=catechism");
  assert.match(globalThis.location.href, /^\/watch\/#\/lesson\/[\w-]+$/);
  assert.equal(readSaved("catechism", store).steps.length, 1);
  store.removeItem("today:v1"); store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  watchToday(store);
  let html = await page(store, "?done=1&track=catechism");
  assert.match(html, /✝️ Catechism/);
  assert.match(html, /href="\/today\/\?go=language"/);
  assert.match(html, /href="\/today\/\?go=math"/);
  assert.doesNotMatch(html, /go=catechism|all done/);
  recordDone(store, "language"); recordDone(store, "math");
  html = await page(store, "?done=1&track=math");
  assert.match(html, /Language, Math and Catechism are all done\. See you tomorrow!/);
  assert.doesNotMatch(html, /data-go-other/);
});

test("the page: with no library (offline, never saved) Language and Math still work and can finish the day", async () => {
  const store = mem(), lib = LIBRARY.lessons;
  store.setItem("today:v1", JSON.stringify({ grade: "1" }));
  LIBRARY.lessons = []; modules.watch.useLibrary(LIBRARY);
  try {
    // (the module's library is already loaded in this process: emptied here to stand in for one that never came)
    const html = await page(store);
    assert.match(cardOf(html, "catechism"), /needs the internet right now/);
    assert.doesNotMatch(cardOf(html, "catechism"), /data-start/);
    assert.match(cardOf(html, "math"), /data-start="math"/);
    recordDone(store, "math"); recordDone(store, "language");
    assert.match(await page(store), /class="day-done"/);
  } finally { LIBRARY.lessons = lib; modules.watch.useLibrary(LIBRARY); }
});
