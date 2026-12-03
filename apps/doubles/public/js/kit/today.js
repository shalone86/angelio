// "Today's Lesson": a short plan that strings a few stages from different apps together, one track for language and one
// for math, for the kid's grade. It adds no questions: every step is a stage the app already has.
//
// How it works. Each app that can be in a plan has a tiny js/today.js: stagesFor(grade) (its stages for a grade label,
// in order), isDone(saved, id) and starsOf(saved, id) (0 to 3; read its own save). The hub page (angelio.org/today/) loads those by URL, picks per app (pickPlan: first unfinished at the kid's grade, then
// stages under 2 stars, then the next grade up; see pickStages), and keeps the running plan in sessionStorage "angelio:today":
//   { track, grade, steps: [{ app, stage, title }], i }
// A plan only counts while the page you are on is step i (todayStep): the app opens that stage by its normal
// "#/play/<id>" address, and when it finishes, the finish screen's Next button comes from todayNext() (the next app's
// stage address, or /today/?done=1 after the last). Going anywhere else (Home, ✕, another game) ends the plan quietly
// (watchPlan, started by the kit's store). Nothing here is saved on the server.
//
// The master copy is kit/today.js; the hub (hub/public/js/today.js) carries an identical copy (npm run kit-sync).

import { GRADES, gradeName } from "./kids.js";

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
};
export const TRACKS = {
  language: { id: "language", title: "Language", emoji: "📖", order: ["letters", "read", "grammar", "spell", "write"] },
  math: { id: "math", title: "Math", emoji: "🔢", order: ["snap", "doubles", "regroup", "fractions", "measure", "maps"] },
};

/**
 * THE grade table: a kid's grade label ("PreK", "K", "1" … "5") → each app's own grade id. They differ: Spelling calls
 * 1st grade "3", Read Aloud too (its grades 3 to 5 are 1st to 3rd), Letter Lane's 1 and 2 are PreK and K, Grammar,
 * Doubles and Regroup have "worlds" 1 to 3, Measure and Maps share "K–1" and "4–5" levels, Snap has two sets of stages.
 * An app with no entry for a grade has no stages for it. Writing's top level is 4th grade, so 5th grade gets that.
 */
export const GRADE_IDS = {
  letters: { PreK: 1, K: 2 },
  read: { 1: 3, 2: 4, 3: 5 },
  grammar: { 1: 1, 2: 2, 3: 3 },
  spell: { 1: 3, 2: 4, 3: 5 },
  write: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4 },
  snap: { PreK: "prek", K: "numbers", 1: "numbers" },
  doubles: { 1: 1, 2: 2, 3: 3 },
  regroup: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  fractions: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  measure: { K: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 4 },
  maps: { K: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 4 },
};
/** An app's own id for this grade label, or null when it has no stages for it. */
export const appGrade = (app, label) => GRADE_IDS[app]?.[label] ?? null;
/** The apps of a track that have something for this grade label, in the track's order. */
export const appsFor = (track, label) => (TRACKS[track]?.order ?? []).filter((a) => appGrade(a, label) != null);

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
 *  2. if all are done: stages with fewer than 2 stars, fewest stars first, then the longest since played (list order if no time);
 *  3. only when every stage at the grade has 2+ stars does the app go to the next grade's stages, with the same rule there;
 *  4. when everything the app has is 2+ stars: the stage with the fewest stars / oldest again.
 * `mod` = { stagesFor, isDone, starsOf? } (an app's js/today.js). Each pick is { id, title, intro?, why }, where why is
 * { kind: "new" | "again" | "next", stars?, grade? } so the page can say, kindly, why it was chosen.
 */
/** Stars every stage at the kid's grade needs before an app moves on to the next grade: PreK practices to 3 stars (owner's call), the rest to 2. */
export const moveUpAt = (grade) => (grade === "PreK" ? 3 : 2);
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
  const again = (list) => list.map((s, i) => ({ s, i, st: stars(s.id) })).sort((a, b) => a.st - b.st || playedAt(saved, a.s.id) - playedAt(saved, b.s.id) || a.i - b.i);
  const own = mod.stagesFor(grade) ?? [];
  // PreK never moves up on its own (owner's call): a parent changes the kid's grade to K when ready.
  for (const g of grade === "PreK" ? [grade] : GRADE_LABELS.slice(GRADE_LABELS.indexOf(grade))) {
    const src = g === grade ? own : mod.stagesFor(g) ?? [];
    if (!src.length) continue;
    const next = g === grade ? null : g;
    const open = src.filter((s) => !mod.isDone(saved, s.id));
    if (open.length) return meetFirst(src, open, next ? { kind: "next", grade: next } : { kind: "new" });
    const weak = again(src).filter((x) => x.st < moveUpAt(grade));
    if (weak.length) return weak.slice(0, n).map((x) => withWhy(x.s, { kind: "again", stars: x.st, ...(next ? { grade: next } : {}) }));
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
 */
export function pickPlan({ track, grade, date = dateKey(), modules, saved = {} }) {
  if (!TRACKS[track] || !GRADE_LABELS.includes(grade)) return null;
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
export function startPlan(plan, store = session()) {
  try { store?.setItem(PLAN_KEY, JSON.stringify({ ...plan, i: 0 })); return true; } catch { return false; }
}
export function endToday(store = session()) { try { store?.removeItem(PLAN_KEY); } catch { /* ignore */ } }
/** Where a step lives: the app's normal address for opening that stage. */
export const stageHref = (step) => `/${step.app}/#/play/${step.stage}`;

const pathOf = (loc) => { const m = String(loc?.pathname ?? "").match(/^\/([\w-]+)\//); return m ? m[1] : ""; };
/** The plan's current step, but only while this page really is that step (the right app, opened on that stage). */
export function todayStep(loc = typeof location !== "undefined" ? location : null, store = session()) {
  const plan = readPlan(store);
  const step = plan?.steps[plan.i];
  if (!step || !loc || pathOf(loc) !== step.app) return null;
  const m = String(loc.hash ?? "").match(/^#\/?play\/([\w-]+)(?:\/go)?$/);
  return m && m[1] === step.stage ? step : null;
}
/** What the finish screen's Next button should be while in a plan, else null: { href, label, say, last }. */
export function todayNext(loc = typeof location !== "undefined" ? location : null, store = session()) {
  if (!todayStep(loc, store)) return null;
  const plan = readPlan(store);
  const nx = plan.steps[plan.i + 1];
  if (!nx) return { href: DONE_URL, label: "🎉 Finish today's lesson! ▶", say: "That's all for today's lesson! Tap the orange Finish button!", last: true, today: true };
  const a = TODAY_APPS[nx.app];
  return { href: stageHref(nx), label: `Next: ${a.emoji} ${a.name} ▶`, say: `Next, let's do ${a.say}! Tap the orange Next button!`, last: false, today: true };
}
/** The Next button was pressed: move the plan on one step. */
export function todayAdvance(store = session()) {
  const plan = readPlan(store);
  if (!plan) return;
  try { store.setItem(PLAN_KEY, JSON.stringify({ ...plan, i: plan.i + 1 })); } catch { /* ignore */ }
}
/** A plan only lasts while the kid stays on its steps: anywhere else (Home, ✕, another game) it ends, quietly. */
export function watchPlan(win = typeof window !== "undefined" ? window : null, store = session()) {
  if (!win || !store) return;
  const check = () => { if (readPlan(store) && !todayStep(win.location, store)) endToday(store); };
  check();
  win.addEventListener("hashchange", check);
}

// ───────── the kid's grade and what they did today ─────────
const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
const readRecord = (store) => { const r = parse(store?.getItem(SAVE_KEY) ?? "null"); return r && typeof r === "object" ? r : {}; };
const writeRecord = (store, r) => { try { store.setItem(SAVE_KEY, JSON.stringify(r)); } catch { /* storage blocked */ } };

/** The grade to plan for: the playing kid's grade, else the one saved here for a device with no kid profiles, else "". */
export function gradeOf(kid, store = defaultStore()) {
  if (kid?.grade && GRADE_LABELS.includes(kid.grade)) return kid.grade;
  const g = readRecord(store).grade;
  return GRADE_LABELS.includes(g) ? g : "";
}
/** The record's grade for a device with no kid profile ("today:v1" is a kid key, so it follows the kid once there is one). */
export function saveGrade(store, grade) {
  if (!store || !GRADE_LABELS.includes(grade)) return false;
  writeRecord(store, { ...readRecord(store), grade });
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
