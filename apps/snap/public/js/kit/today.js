// "Today's Lesson": a short plan that strings a few stages from different apps together, one track for language and one
// for math, for the kid's grade, and a third, Catechism: one Watch & Sing lesson a day, the same for every grade
// (`ungraded`; its picking rules are in apps/watch/public/js/today.js). It adds no questions: every step is a stage the app already has.
//
// How it works. Each app that can be in a plan has a tiny js/today.js: stagesFor(grade) (its stages for a grade label,
// in order), isDone(saved, id) and starsOf(saved, id) (0 to 3; read its own save). The hub page (angelio.org/today/) loads those by URL, picks per app (pickPlan: first unfinished at the kid's grade, then
// stages not yet at 3 stars twice, then the next grade up; see pickStages), and keeps the running plan in sessionStorage "angelio:today":
//   { track, grade, steps: [{ app, stage, title }], i }
// A plan only counts while the page you are on is step i (todayStep): the app opens that stage by its normal
// "#/play/<id>" address, and when it finishes, the finish screen's Next button comes from todayNext() (the next app's
// stage address, or /today/?done=1 after the last). Going anywhere else (Home, ✕, another game) pauses it (watchPlan,
// started by the kit's store: it drops the session plan, nothing is lost).
//
// What was done is kept per kid and per day in the kid's own record "today:v1" (a kid key, so it travels with the kid):
//   plans: { date, language: { grade, t, steps: [{ app, stage, title }], done: ["app/stage"] }, math: { … }, catechism: { … } }
// A step is done when its stage finished inside the plan (markStepDone, from the finish screen) or when the app's own save
// shows it finished after the plan began (progressOf). The Today page resumes at the first unfinished step, with the SAME
// stages (never re-picked). A new day is a new plan. While in a plan, ✕/Home on a play screen asks "Leave today's lesson?"
// first (leaveSheet / confirmLeave). Nothing here is saved on the server.
//
// The master copy is kit/today.js; the hub (hub/public/js/today.js) carries an identical copy (npm run kit-sync).

import { GRADES, gradeName, activeKid } from "./kids.js";

export const PLAN_KEY = "angelio:today";
/** The kid's own record (a kid key, so it travels with the kid): { grade, done: { "2026-11-30": ["language"] }, last }. */
export const SAVE_KEY = "today:v1";
export const DONE_URL = "/today/?done=1";
export const GRADE_LABELS = GRADES; // PreK, K, 1 … 5

/** The apps that can be in a plan: where they live (angelio.org/<id>/), how they're named, their save key. */
export const TODAY_APPS = {
  letters: { name: "Letter Lane", say: "Letter Lane", emoji: "🔤", save: "letters:v1", track: "language" },
  read: { name: "Read Aloud", say: "Read Aloud", emoji: "📖", save: "readaloud:v1", track: "language" },
  grammar: { name: "Grammar", say: "Grammar", emoji: "✏️", save: "grammar:v1", track: "language" },
  spell: { name: "Spelling", say: "Spelling", emoji: "🐝", save: "spelling:v1", track: "language" },
  write: { name: "Writing", say: "Writing", emoji: "📝", save: "writing:v1", track: "language" },
  snap: { name: "PreK Math", say: "Pre-K Math", emoji: "🧲", save: "snapsplit:v1", track: "math" },
  doubles: { name: "Doubles", say: "Doubles", emoji: "🪞", save: "doubles:v1", track: "math" },
  regroup: { name: "Regroup", say: "Regroup", emoji: "🔁", save: "regroup:v1", track: "math" },
  fractions: { name: "Fractions", say: "Fraction Feast", emoji: "🥧", save: "fractions:v1", track: "math" },
  measure: { name: "Measure", say: "Measure, Time and Money", emoji: "📏", save: "measure:v1", track: "math" },
  maps: { name: "Maps & Grids", say: "Maps and Grids", emoji: "🗺️", save: "maps:v1", track: "math" },
  // its lessons open at #/lesson/<id>, and one is done when it was watched through (settings.watched), not when it has stars
  watch: { name: "Faith", say: "Faith", emoji: "📺", save: "watch:v1", track: "catechism", page: "lesson", watched: true },
};
export const TRACKS = {
  language: { id: "language", title: "Language", emoji: "📖", order: ["letters", "read", "grammar", "spell", "write"] },
  math: { id: "math", title: "Math", emoji: "🔢", order: ["snap", "doubles", "regroup", "fractions", "measure", "maps"] },
  catechism: { id: "catechism", title: "Catechism", emoji: "✝️", order: ["watch"], ungraded: true },
};

/**
 * THE grade table: a kid's grade label ("PreK", "K", "1" … "5") → each app's own grade id. They differ: Spelling calls
 * 1st grade "3", Read Aloud too (its grades 3 to 7 are 1st to 5th), Letter Lane's 1 and 2 are PreK and K, Grammar,
 * Doubles and Regroup have "worlds" 1 to 5, Measure and Maps share "K–1" and "4–5" levels, Snap has two sets of stages.
 * An app with no entry for a grade has no stages for it.
 */
export const GRADE_IDS = {
  letters: { PreK: 1, K: 2 },
  read: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7 },
  grammar: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  spell: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7 },
  write: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  snap: { PreK: "prek", K: "numbers" },
  doubles: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  regroup: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  fractions: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  measure: { K: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 4 },
  maps: { K: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 4 },
};
/** An app's own id for this grade label, or null when it has no stages for it. */
export const appGrade = (app, label) => GRADE_IDS[app]?.[label] ?? null;
/** The apps of a track that have something for this grade label, in the track's order (an ungraded track: always all). */
export const appsFor = (track, label) => (TRACKS[track]?.order ?? []).filter((a) => TRACKS[track].ungraded || appGrade(a, label) != null);

// ───────── reading an app's save ─────────
const levelsOf = (saved) => saved?.levels ?? saved?.stages ?? {}; // Regroup's older saves called them "stages"
/** Has this stage been finished at least once? (every app's save is the kit's store: levels[id] = { plays, done, stars, at }) */
export const doneIn = (saved, id) => { const p = levelsOf(saved)[id]; return !!p && (p.done > 0 || p.stars > 0); };
/** The best stars (0 to 3) on a stage. 0 = not done yet (or done with 0 stars). A done stage whose record carries no stars at all
 *  (one that doesn't award them) counts as 3, so it never holds the kid back from the next grade. */
export const starsIn = (saved, id) => {
  if (!doneIn(saved, id)) return 0;
  const n = levelsOf(saved)[id].stars;
  return typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(3, Math.round(n))) : 3;
};
const playedAt = (saved, id) => Number(levelsOf(saved)[id]?.at) || 0;
/** Times a stage has been finished with 3 stars (owner's rule, Dec 2026: a stage is learned at 3 stars twice).
 *  A save from before the count began has 1 when its best is 3. A done stage with no stars at all counts as learned. */
export const MASTERED = 2;
export const threesIn = (saved, id) => {
  if (!doneIn(saved, id)) return 0;
  const p = levelsOf(saved)[id];
  if (!(typeof p.stars === "number" && Number.isFinite(p.stars))) return MASTERED;
  if (Number.isFinite(p.threes)) return p.threes;
  return p.stars >= 3 ? 1 : 0;
};

// ───────── picking ─────────
/** Is this stage an intro ("Meet …", an explorer/intro-cards level)? An app's today.js can mark it `intro: true`; else the id or title says so. */
export const isIntro = (s) => !!s && (s.intro === true || /(^|-)intro(-|$)/.test(String(s.id)) || /^meet\b/i.test(String(s.title ?? "")));
/** The entry an app's today.js gives for a stage: { id, title } plus `intro: true` when it is one (or `intro` is passed). */
export const stageEntry = (s, intro = false) => ({ id: s.id, title: s.title, ...(intro || isIntro(s) ? { intro: true } : {}) });

/** A small deterministic random generator from a string (the same day always gives the same plan). */
export function seeded(str) {
  let h = 1779033703 ^ String(str).length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * The stages one app contributes, by the owner's rule (the kid's own grade never changes; the app moves up a grade):
 *  1. the first unfinished stages at the kid's grade (a "Meet" stage first);
 *  2. if all are done: stages not yet learned (3 stars twice), fewest stars first, then fewest 3-star rounds, then the
 *     longest since played (list order if no time);
 *  3. only when every stage at the grade is learned (3 stars twice, owner's rule Dec 2026) does the app go to the next
 *     grade's stages, with the same rule there;
 *  4. when everything the app has is learned: the stage with the fewest stars / oldest again.
 * `mod` = { stagesFor, isDone, starsOf? } (an app's js/today.js). Each pick is { id, title, intro?, why }, where why is
 * { kind: "new" | "again" | "next", stars?, grade? } so the page can say, kindly, why it was chosen.
 */
export function pickStages(mod, saved, grade, n = 1) {
  const stars = (id) => (mod.starsOf ? mod.starsOf(saved, id) : mod.isDone(saved, id) ? 3 : 0);
  const withWhy = (s, why) => ({ ...s, why });
  const meetFirst = (src, pool, why) => {
    // Meet-first rule: a stage never comes before an intro ("Meet …") that sits earlier in the app's list and isn't done yet.
    const picked = [];
    for (const s of pool) {
      if (picked.length >= n) break;
      const at = src.findIndex((x) => x.id === s.id);
      const intro = src.slice(0, Math.max(0, at)).find((x) => isIntro(x) && !mod.isDone(saved, x.id) && !picked.some((p) => p.id === x.id));
      const take = intro ?? s;
      if (!picked.some((x) => x.id === take.id)) picked.push(take);
    }
    return picked.map((s) => withWhy(s, why));
  };
  const threes = (id) => (mod.threesOf ? mod.threesOf(saved, id) : mod.starsOf ? threesIn(saved, id) : mod.isDone(saved, id) ? MASTERED : 0);
  const again = (list) => list.map((s, i) => ({ s, i, st: stars(s.id), th: threes(s.id) }))
    .sort((a, b) => a.st - b.st || a.th - b.th || playedAt(saved, a.s.id) - playedAt(saved, b.s.id) || a.i - b.i);
  const own = mod.stagesFor(grade) ?? [];
  // PreK never moves up on its own (owner's call): a parent changes the kid's grade to K when ready.
  for (const g of grade === "PreK" ? [grade] : GRADE_LABELS.slice(GRADE_LABELS.indexOf(grade))) {
    const src = g === grade ? own : mod.stagesFor(g) ?? [];
    if (!src.length) continue;
    const next = g === grade ? null : g;
    const open = src.filter((s) => !mod.isDone(saved, s.id));
    if (open.length) return meetFirst(src, open, next ? { kind: "next", grade: next } : { kind: "new" });
    const weak = again(src).filter((x) => x.th < MASTERED);
    if (weak.length) return weak.slice(0, n).map((x) => withWhy(x.s, { kind: "again", stars: x.st, ...(x.st >= 3 ? { threes: x.th } : {}), ...(next ? { grade: next } : {}) }));
  }
  return again(own).slice(0, n).map((x) => withWhy(x.s, { kind: "again", stars: x.st }));
}

/** How many stages each app gives, so every track is about 3 to 4 steps. */
const perApp = (apps) => (apps === 1 ? 3 : apps === 2 ? 2 : 1);
const MATH_APPS = 3;

/**
 * Today's plan: { track, grade, steps: [{ app, stage, title }], i: 0 }, or null when nothing fits.
 * modules = { app: { stagesFor, isDone, starsOf } } (the apps' js/today.js), saved = { app: that app's parsed save }.
 * Language uses every language app that has stages for the grade; Math uses 3 of the grade's apps, which ones depends on the date.
 * An ungraded track (Catechism) asks its app for the day's lesson: modules[app].pickToday(save, date).
 */
export function pickPlan({ track, grade, date = dateKey(), modules, saved = {} }) {
  if (!TRACKS[track] || !GRADE_LABELS.includes(grade)) return null;
  if (TRACKS[track].ungraded) {
    const steps = TRACKS[track].order.flatMap((app) => (modules[app]?.pickToday(saved[app] ?? null, date) ?? []).map((s) => ({ app, stage: s.id, title: s.title, why: s.why })));
    return steps.length ? { track, grade, steps, i: 0 } : null;
  }
  let apps = appsFor(track, grade).filter((a) => modules[a] && (modules[a].stagesFor(grade) ?? []).length);
  if (track === "math" && apps.length > MATH_APPS) {
    const rnd = seeded(`${date}|${grade}`);
    const keyed = apps.map((a) => [rnd(), a]).sort((x, y) => x[0] - y[0]);
    apps = keyed.slice(0, MATH_APPS).map((x) => x[1]);
  }
  const n = perApp(apps.length);
  const steps = apps.flatMap((app) => pickStages(modules[app], saved[app] ?? null, grade, n).map((s) => ({ app, stage: s.id, title: s.title, why: s.why })));
  return steps.length ? { track, grade, steps, i: 0 } : null;
}

// ───────── the running plan ─────────
const session = () => { try { return typeof sessionStorage !== "undefined" ? sessionStorage : null; } catch { return null; } };
const ID = /^[\w-]+$/;
const goodStep = (s) => s && TODAY_APPS[s.app] && ID.test(String(s.stage)) && typeof s.title === "string";

/** The saved plan if it looks right, else null. */
export function readPlan(store = session()) {
  try {
    const p = JSON.parse(store?.getItem(PLAN_KEY) ?? "null");
    if (!p || !TRACKS[p.track] || !Array.isArray(p.steps) || !p.steps.length || !p.steps.every(goodStep)) return null;
    return { track: p.track, grade: String(p.grade ?? ""), steps: p.steps.map((s) => ({ app: s.app, stage: String(s.stage), title: s.title })), i: Math.max(0, Number(p.i) || 0) };
  } catch { return null; }
}
export function startPlan(plan, store = session(), i = 0) {
  try { store?.setItem(PLAN_KEY, JSON.stringify({ ...plan, i: Math.max(0, i | 0) })); return true; } catch { return false; }
}
export function endToday(store = session()) { try { store?.removeItem(PLAN_KEY); } catch { /* ignore */ } }
/** Where a step lives: the app's normal address for opening that stage. */
/** The Faith app answers at two addresses: /faith/, and /watch/, its old one (kept for home screens). Everywhere else an app's name is its address. */
export const addressOf = (app) => (app === "watch" ? "faith" : app);
export const stageHref = (step) => `/${addressOf(step.app)}/#/${TODAY_APPS[step.app]?.page ?? "play"}/${step.stage}`;

const pathOf = (loc) => { const m = String(loc?.pathname ?? "").match(/^\/([\w-]+)\//); return m ? (m[1] === "faith" ? "watch" : m[1]) : ""; };
/** The plan's current step, but only while this page really is that step (the right app, opened on that stage). */
export function todayStep(loc = typeof location !== "undefined" ? location : null, store = session()) {
  const plan = readPlan(store);
  const step = plan?.steps[plan.i];
  if (!step || !loc || pathOf(loc) !== step.app) return null;
  const m = String(loc.hash ?? "").match(/^#\/?(\w+)\/([\w-]+)(?:\/go)?$/);
  return m && m[1] === (TODAY_APPS[step.app].page ?? "play") && m[2] === step.stage ? step : null;
}
/** The index of the step after the current one that is not finished yet, or -1 when none is left (finished ones are skipped). */
function nextIndex(plan, local) {
  const done = readSaved(plan.track, local)?.done ?? [];
  for (let j = plan.i + 1; j < plan.steps.length; j++) if (!done.includes(stepKey(plan.steps[j]))) return j;
  return -1;
}
/** What the finish screen's Next button should be while in a plan, else null: { href, label, say, last }. */
export function todayNext(loc = typeof location !== "undefined" ? location : null, store = session(), local = defaultStore()) {
  if (!todayStep(loc, store)) return null;
  const plan = readPlan(store);
  const j = nextIndex(plan, local);
  if (j < 0) return { href: DONE_URL, label: "🎉 Finish today's lesson! ▶", say: "That's all for today's lesson! Tap the orange Finish button!", last: true, today: true };
  const nx = plan.steps[j];
  const a = TODAY_APPS[nx.app];
  return { href: stageHref(nx), label: `Next: ${a.emoji} ${a.name} ▶`, say: `Next, let's do ${a.say}! Tap the orange Next button!`, last: false, today: true };
}
/** The Next button was pressed: move the plan on to the next unfinished step (past the end after the last). */
export function todayAdvance(store = session(), local = defaultStore()) {
  const plan = readPlan(store);
  if (!plan) return;
  const j = nextIndex(plan, local);
  try { store.setItem(PLAN_KEY, JSON.stringify({ ...plan, i: j < 0 ? plan.steps.length : j })); } catch { /* ignore */ }
}
/** The finish screen of a plan step: remember in the kid's record that this step is done (so leaving, or closing the tab, keeps it). */
export function todayMarkDone(loc = typeof location !== "undefined" ? location : null, store = session(), local = defaultStore()) {
  const step = todayStep(loc, store);
  if (!step) return false;
  const plan = readPlan(store);
  const saved = readSaved(plan.track, local);
  if (!saved) savePlan(local, plan);
  return markStepDone(local, plan.track, step);
}
/** A plan only lasts while the kid stays on its steps: anywhere else it is paused (the session plan is dropped; the record keeps
 *  what was done). Also asks "Leave today's lesson?" before an ✕/Home on a play screen takes them away. */
export function watchPlan(win = typeof window !== "undefined" ? window : null, store = session()) {
  if (!win || !store) return;
  const check = () => { if (readPlan(store) && !todayStep(win.location, store)) endToday(store); };
  check();
  win.addEventListener("hashchange", check);
  win.document?.addEventListener?.("click", (e) => {
    const a = e.target?.closest?.("a.icon-btn");
    if (!a || !/^(exit|home)$/i.test(a.getAttribute("aria-label") ?? "") || !todayStep(win.location, store)) return;
    e.preventDefault(); e.stopPropagation();
    leaveSheet(win.document, () => { win.location.href = a.href; });
  }, true);
}
/** Run `go` (leave the stage) at once, or after the friendly "Leave today's lesson?" sheet when this page is a step of a plan. */
export function confirmLeave(go, win = typeof window !== "undefined" ? window : null, store = session()) {
  if (win && store && todayStep(win.location, store)) leaveSheet(win.document, go); else go();
}
export const LEAVE_TITLE = "Leave today's lesson?";
export const LEAVE_TEXT = "You can come back anytime — we'll keep your place.";
const LEAVE_LINES = ["Leave today's lesson? You can come back anytime. We'll keep your place!", "Want to stop for now? Don't worry. We'll keep your place!", "Leaving already? You can come back anytime, and we'll keep your place!"];
/** The sheet: [Keep playing] [Leave], big buttons, read aloud. Returns the element. Escape or tapping outside = Keep playing. */
export function leaveSheet(doc, go) {
  doc.querySelector("[data-leave-sheet]")?.remove();
  const box = doc.createElement("div");
  box.setAttribute("data-leave-sheet", "");
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", LEAVE_TITLE);
  box.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.45)";
  const btn = "min-height:64px;padding:12px 20px;border-radius:20px;font:inherit;font-weight:800;font-size:1.2rem;cursor:pointer;border:3px solid var(--accent-strong,#d96a00);";
  box.innerHTML = `<div style="width:min(100%,420px);background:var(--surface,#fff);color:var(--ink,#222);border-radius:24px;padding:22px 18px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3)">
      <h2 style="margin:0 0 8px;font-size:1.5rem">${LEAVE_TITLE}</h2>
      <p style="margin:0 0 18px;font-size:1.1rem">${LEAVE_TEXT}</p>
      <div style="display:grid;gap:12px"><button type="button" data-keep style="${btn}background:var(--accent,#ff8a00);color:var(--accent-ink,#fff)">▶ Keep playing</button>
      <button type="button" data-leave style="${btn}background:var(--surface,#fff);color:inherit;border-color:var(--border,#ccc)">Leave</button></div></div>`;
  const prev = doc.activeElement;
  const close = () => { box.remove(); doc.removeEventListener("keydown", onKey, true); try { prev?.focus?.(); } catch { /* ignore */ } };
  const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  doc.addEventListener("keydown", onKey, true);
  box.querySelector("[data-keep]").onclick = close;
  box.querySelector("[data-leave]").onclick = () => { close(); go(); };
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  (doc.body ?? doc.documentElement).appendChild(box);
  box.querySelector("[data-keep]").focus();
  // read it aloud, in the app's voice (the hub's copy has no voice files: it never shows this sheet)
  Promise.all([import("./tts.js"), import("./vary.js")]).then(([t, v]) => { if (box.isConnected) t.speak(v.vary("leaveToday", LEAVE_LINES)); }).catch(() => {});
  return box;
}

// ───────── the kid's grade and what they did today ─────────
const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
const readRecord = (store) => { const r = parse(store?.getItem(SAVE_KEY) ?? "null"); return r && typeof r === "object" ? r : {}; };
const writeRecord = (store, r) => { try { store.setItem(SAVE_KEY, JSON.stringify(r)); } catch { /* storage blocked */ } };

/** The grade to plan for: the playing kid's grade, else the one saved here for a device with no kid profiles, else "".
 *  Math has its own grade when a grown-up set one (kid.mathGrade, or the record's mathGrade); until then it's the same. */
export function gradeOf(kid, store = defaultStore(), track = "language") {
  const ok = (g) => GRADE_LABELS.includes(g);
  const rec = readRecord(store);
  if (track === "math") { const m = kid ? kid.mathGrade : rec.mathGrade; if (ok(m)) return m; }
  if (ok(kid?.grade)) return kid.grade;
  return ok(rec.grade) ? rec.grade : "";
}
/** The record's grade for a device with no kid profile ("today:v1" is a kid key, so it follows the kid once there is one). */
export function saveGrade(store, grade, track = "language") {
  if (!store || !GRADE_LABELS.includes(grade)) return false;
  writeRecord(store, { ...readRecord(store), [track === "math" ? "mathGrade" : "grade"]: grade });
  return true;
}
export const doneToday = (store = defaultStore(), date = dateKey()) => (readRecord(store).done?.[date] ?? []).filter((t) => TRACKS[t]);

const DONE_STICKERS = ["🏅", "🌟", "🏆", "🎖️", "🌈", "🚀"];
/**
 * The "You did today's lesson!" sticker, shared like every app's stickers (angelio:stickers, shown in Sticker World), one
 * per day and track, and the day's record. Returns { e, isNew }.
 */
export function recordDone(store, track, date = dateKey(), rnd = Math.random) {
  if (!store || !TRACKS[track]) return { e: DONE_STICKERS[0], isNew: false };
  const rec = readRecord(store);
  const today = new Set(rec.done?.[date] ?? []);
  today.add(track);
  writeRecord(store, { ...rec, done: { ...Object.fromEntries(Object.entries(rec.done ?? {}).slice(-30)), [date]: [...today] }, last: { date, track } });
  const key = `today/${date}-${track}`;
  let all = {};
  try { all = JSON.parse(store.getItem("angelio:stickers") || "{}") || {}; } catch { /* start fresh */ }
  const isNew = !all[key];
  const e = all[key]?.e ?? DONE_STICKERS[Math.floor(rnd() * DONE_STICKERS.length) % DONE_STICKERS.length];
  if (isNew) { all[key] = { e, big: true, t: Date.now() }; try { store.setItem("angelio:stickers", JSON.stringify(all)); } catch { /* storage blocked */ } }
  return { e, isNew };
}

// ───────── today's plan, kept per kid and per day (so leaving doesn't lose it) ─────────
export const stepKey = (s) => `${s.app}/${s.stage}`;
/** Today's saved plan for a track from the kid's record, or null (none, another day, or odd data). { grade, t, steps, done: ["app/stage"] } */
export function readSaved(track, store = defaultStore(), date = dateKey()) {
  const p = readRecord(store).plans;
  const t = p && p.date === date && TRACKS[track] ? p[track] : null;
  if (!t || !Array.isArray(t.steps) || !t.steps.length || !t.steps.every(goodStep)) return null;
  return {
    grade: String(t.grade ?? ""), t: Number(t.t) || 0,
    steps: t.steps.map((s) => ({ app: s.app, stage: String(s.stage), title: s.title })),
    done: (Array.isArray(t.done) ? t.done : []).filter((k) => typeof k === "string"),
  };
}
/** Start (or restart) today's plan for its track in the kid's record: { track, grade, steps }. Other tracks of the day are kept. */
export function savePlan(store, plan, { date = dateKey(), now = Date.now(), done = [] } = {}) {
  if (!store || !TRACKS[plan?.track] || !Array.isArray(plan.steps)) return false;
  const rec = readRecord(store);
  const same = rec.plans?.date === date ? rec.plans : {};
  writeRecord(store, { ...rec, plans: { ...same, date, [plan.track]: { grade: String(plan.grade ?? ""), t: now, steps: plan.steps.map((s) => ({ app: s.app, stage: String(s.stage), title: s.title })), done: [...done] } } });
  return true;
}
/** This step's stage finished inside the plan: remember it. */
export function markStepDone(store, track, step, date = dateKey()) {
  const saved = readSaved(track, store, date);
  if (!saved || !store) return false;
  const k = stepKey(step);
  if (saved.done.includes(k)) return true;
  const rec = readRecord(store);
  writeRecord(store, { ...rec, plans: { ...rec.plans, [track]: { ...rec.plans[track], done: [...saved.done, k] } } });
  return true;
}
/** When this stage was last finished, by the app's own save (-1: never). */
const finishedAt = (app, saved, id) => (TODAY_APPS[app]?.watched ? Number(saved?.settings?.watched?.[id]) || -1 : doneIn(saved, id) ? playedAt(saved, id) : -1);
/** Which of a saved plan's steps are done: recorded in the plan, or finished (in the app's own save) after the plan began, even outside it.
 *  saves = { app: that app's parsed save }. Returns { flags: [bool per step], count, total, first } (first = index of the first unfinished step, -1 when all done). */
export function progressOf(saved, saves = {}) {
  const flags = saved.steps.map((s) => saved.done.includes(stepKey(s)) || finishedAt(s.app, saves[s.app], s.stage) >= saved.t);
  return { flags, count: flags.filter(Boolean).length, total: flags.length, first: flags.indexOf(false) };
}
/** Every track started today and not finished yet: [{ track, count, total }] with 0 < count < total (the hub's banner says "Keep going"). Uses only what the plan recorded. */
export function inProgress(store = defaultStore(), date = dateKey()) {
  return Object.keys(TRACKS).map((track) => {
    const sv = readSaved(track, store, date);
    if (!sv) return null;
    const count = sv.steps.filter((s) => sv.done.includes(stepKey(s))).length;
    return count > 0 && count < sv.steps.length && !doneToday(store, date).includes(track) ? { track, count, total: sv.steps.length } : null;
  }).filter(Boolean);
}

// ───────── "▶ Keep going" at the top of a learning app's home: the kid's next lesson in that one app ─────────
/** An app's grade id → the grade label whose stages it is (the first label that maps to it), or "". */
export const labelOfAppGrade = (app, id) => GRADE_LABELS.find((g) => String(appGrade(app, g)) === String(id)) ?? "";
/**
 * The kid's next lesson in one app, by Today's Lesson's rules (pickStages: Meet first, 1-star practice, PreK never moves up):
 * { stage: { id, title, … }, grade } or null. The grade is the playing kid's, else the one saved with their record, else the
 * app's remembered grade (its own id), else the app's lowest.
 */
export function keepGoingPick(appId, mod, { kid = activeKid(), store = defaultStore(), remembered, saved } = {}) {
  const save = saved !== undefined ? saved : parse(store?.getItem(TODAY_APPS[appId]?.save ?? "") ?? "null");
  const track = TODAY_APPS[appId]?.track ?? "language";
  const tries = [kid ? gradeOf(kid, store, track) : "", gradeOf(null, store, track), remembered != null && remembered !== "" ? labelOfAppGrade(appId, remembered) : "", GRADE_LABELS.find((g) => (mod.stagesFor(g) ?? []).length)];
  for (const g of tries) {
    if (!g || !GRADE_LABELS.includes(g) || !(mod.stagesFor(g) ?? []).length) continue;
    const [stage] = pickStages(mod, save, g, 1);
    if (stage) return { stage, grade: g };
  }
  return null;
}
// Not full width (Shalone, Dec 6: that one was "huge everywhere"), and now the page's only start button (Dec 19), so a little bigger.
const KG_CSS = `.keep-going{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px auto 0;padding:0 16px;max-width:560px}
.keep-going .kg-go{flex:0 1 auto;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:0;max-width:100%;min-height:56px;padding:6px 28px;text-decoration:none;font-size:1.15rem;line-height:1.2}
.keep-going .kg-go small{font-weight:600;font-size:.8rem;opacity:.9;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.keep-going .kg-hear{min-width:48px;min-height:48px;padding:0;font-size:1.15rem}`;
const SOUNDED = /(?:^|[^\p{L}\d'’])(?:[b-z]|sh|tch|dge|ch|th|wh|ph|gh|ck|ng|kn|wr|mb|qu|oo|ee|ea|ei|ie|ai|ay|oa|ow|igh|ew|ue|au|aw|ar|er|ir|ur|oi|oy|ou|ff|ll|ss|zz|ing|es|ves)(?![\p{L}'’])|\b[Ss]hort a\b|(?:^|\s)-\p{L}|\b(?:rupt|ject)\b/u;
/** What the Keep going button says. A title made of letter sounds ("sh, ch, th") or word endings ("-tion, -ture") is only shown: those are said by the family's own recordings, never by a made voice. */
export const keepGoingLines = (t) => (SOUNDED.test(t) ? ["Let's keep going!"] : [`Keep going with ${t}!`, `Next up: ${t}!`, `Let's keep going. ${t}!`]);
/** Put the big "▶ Keep going" button at the top of an app's home (root = the app's #app element). One line in each app. */
export function mountKeepGoing(root, appId, mod, remembered, opts = {}) {
  const doc = root?.ownerDocument;
  if (!doc) return null;
  showLastLesson(root, appId, opts); // every learning app's Home calls this function, so Home comes back to the last lesson here
  root.querySelector(".keep-going")?.remove();
  let pick = null;
  try { pick = keepGoingPick(appId, mod, { remembered, ...opts }); } catch { /* an odd save: no button */ }
  if (!pick) return null;
  if (!doc.getElementById("keep-going-css")) { const st = doc.createElement("style"); st.id = "keep-going-css"; st.textContent = KG_CSS; doc.head.appendChild(st); }
  const t = pick.stage.title;
  const box = doc.createElement("div");
  box.className = "keep-going";
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  box.innerHTML = `<a class="btn big primary kg-go" href="#/play/${esc(pick.stage.id)}">▶ Keep going<small>${esc(t)}</small></a>
    <button type="button" class="btn kg-hear" aria-label="Hear: keep going with ${esc(t)}">🔊</button>`;
  root.prepend(box);
  root.querySelector?.(".play-btn")?.remove(); // one button to start, not two for the same lesson (his pick, Dec 19)
  const lines = keepGoingLines(t);
  let said = false;
  const talk = (now) => Promise.all([import("./tts.js"), import("./vary.js"), import("./speech.js")]).then(async ([m, v, sp]) => {
    if (!box.isConnected) return;
    if (!now) await m.whenQuiet();
    if (box.isConnected && (now || !said)) { said = true; m.speak(sp.spoken(v.vary("keepGoing", lines))); }
  }).catch(() => {});
  box.querySelector(".kg-hear").onclick = () => talk(true);
  talk(false);
  return box;
}

// ───────── back on Home: the lesson the kid last opened comes back into view ─────────
/** The card of lesson `id` on an app's Home: [data-lesson="id"] (Doubles' cards are buttons), else the card around its
 *  #/play/, #/watch/ or #/sense/ link. Never the Keep going or big Play button, which can point at the same lesson. */
export function lessonCard(root, id) {
  if (!root?.querySelector || !/^[\w-]+$/.test(String(id ?? ""))) return null;
  const tagged = root.querySelector(`[data-lesson="${id}"]`);
  if (tagged) return tagged;
  for (const kind of ["play", "watch", "sense"]) {
    const a = [...root.querySelectorAll(`a[href="#/${kind}/${id}"]`)].find((x) => !x.closest(".keep-going") && !x.classList.contains("play-btn"));
    if (a) return a.closest(".stage-card, .level-card") ?? a;
  }
  return null;
}
/**
 * Back on an app's Home, bring the lesson the kid last opened into view (settings.lastLesson in the app's own save; kit/store.js
 * keeps it). When the whole card shows from the top of the page, the page stays at the top, so "▶ Keep going" shows too;
 * otherwise the card goes to the middle of the screen. Nothing remembered, or no card for it on this page: the app's own
 * jump to the kid's last grade stands. Runs a moment after drawing, after the router's scroll to the top and the app's own.
 */
export function showLastLesson(root, appId, { store = defaultStore(), delay = 40 } = {}) {
  const win = root?.ownerDocument?.defaultView;
  if (!win) return;
  const id = parse(store?.getItem(TODAY_APPS[appId]?.save ?? "") ?? "null")?.settings?.lastLesson;
  if (!id) return;
  const home = win.location?.hash;
  win.setTimeout(() => {
    if (!root.isConnected || win.location?.hash !== home) return; // they already went somewhere else
    const card = lessonCard(root, id);
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (r.bottom + (win.scrollY || 0) <= win.innerHeight - 8) win.scrollTo(0, 0);
    else card.scrollIntoView({ block: "center", behavior: "auto" });
  }, delay);
}

// ───────── words ─────────
const pickOne = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length) % a.length];
export const DONE_LINES = [
  (n) => `You did today's lesson${n ? `, ${n}` : ""}! Great job!`,
  (n) => `Hooray${n ? `, ${n}` : ""}! Today's lesson is all done!`,
  (n) => `Wow${n ? `, ${n}` : ""}! You finished today's lesson!`,
  (n) => `Super job${n ? `, ${n}` : ""}! You did it!`,
];
export const doneLine = (name, rnd = Math.random) => pickOne(DONE_LINES, rnd)(name);
export { gradeName };
