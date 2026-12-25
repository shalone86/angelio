// A grown-up's own plan for Today's Lesson (the builder, angelio.org/today/build/; owner's wish, Dec 2026). For one track it
// lists the stages to practice, the same ones every day, from a date for some days (days 0 = until a grown-up changes it).
// Kept in the kid's record "today:v1" (a kid key: it follows the kid and syncs, newest wins) as
//   custom: { language: { steps: [{ app, stage, title }], from: "2026-12-17", days: 3, t }, math: { … }, catechism: { … } }
// While it is on, the Today page shows it instead of picking (track-view.js); a day's plan, once started, is kept as before.
import { TRACKS, TODAY_APPS, SAVE_KEY, dateKey } from "../js/today.js";

/** How long a plan can last: 1, 2, 3, 5 or 7 days, or 0 = every day until a grown-up changes it. */
export const DAY_CHOICES = [1, 2, 3, 5, 7, 0];
export const MAX_STEPS = 6;
const ID = /^[\w-]+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const readRecord = (store) => { try { const r = JSON.parse(store?.getItem(SAVE_KEY) ?? "null"); return r && typeof r === "object" ? r : {}; } catch { return {}; } };
const writeRecord = (store, r) => { try { store.setItem(SAVE_KEY, JSON.stringify(r)); return true; } catch { return false; } };
const cleanSteps = (track, steps) => (Array.isArray(steps) ? steps : [])
  .filter((s) => s && TODAY_APPS[s.app]?.track === track && ID.test(String(s.stage)) && typeof s.title === "string")
  .map((s) => ({ app: s.app, stage: String(s.stage), title: s.title }))
  .filter((s, i, all) => all.findIndex((x) => x.app === s.app && x.stage === s.stage) === i)
  .slice(0, MAX_STEPS);

/** "2026-12-17" plus n days. */
export const addDays = (key, n) => { const [y, m, d] = key.split("-").map(Number); return dateKey(new Date(y, m - 1, d + n)); };
/** The plan's last day ("" when it has no end). */
export const lastDay = (c) => (c.days > 0 ? addDays(c.from, c.days - 1) : "");

/** The grown-up's plan for a track as saved, if it is on today or later ({ steps, from, days }), else null (none, or over). */
export function customOf(track, store, date = dateKey()) {
  const c = readRecord(store).custom?.[track];
  if (!TRACKS[track] || !c || !DAY.test(String(c.from)) || !Number.isInteger(c.days) || c.days < 0) return null;
  const steps = cleanSteps(track, c.steps);
  if (!steps.length) return null;
  const out = { steps, from: c.from, days: c.days };
  return out.days > 0 && lastDay(out) < date ? null : out;
}
/** The plan for this day, or null: only between its first and last day. */
export function readCustom(track, store, date = dateKey()) {
  const c = customOf(track, store, date);
  return c && c.from <= date ? c : null;
}

/** Today's started plan for a track, from the record (so a plan is never swapped while the kid is in the middle of it). */
const todayPlan = (rec, track, date) => (rec.plans?.date === date ? rec.plans[track] : null);
const startedToday = (rec, track, date) => {
  const p = todayPlan(rec, track, date);
  return (rec.done?.[date] ?? []).includes(track) || (Array.isArray(p?.done) && p.done.length > 0);
};
/** Forget today's not-yet-started plan for a track, so the Today page picks again (the grown-up's plan, or automatic). */
const dropUnstarted = (rec, track, date) => {
  if (!todayPlan(rec, track, date) || startedToday(rec, track, date)) return rec;
  const plans = { ...rec.plans };
  delete plans[track];
  return { ...rec, plans };
};

/**
 * Save the grown-up's plan for a track, starting today for `days` days (0 = until changed). No steps = back to automatic.
 * Today's plan is swapped for it straight away; if the kid already started today's lesson for that track, it begins tomorrow.
 */
export function saveCustom(store, track, steps, days, date = dateKey(), now = Date.now()) {
  if (!store || !TRACKS[track]) return false;
  const clean = cleanSteps(track, steps);
  if (!clean.length) return clearCustom(store, track, date);
  const d = DAY_CHOICES.includes(days) ? days : 1;
  const rec0 = readRecord(store);
  const from = startedToday(rec0, track, date) ? addDays(date, 1) : date;
  const rec = dropUnstarted(rec0, track, date);
  return writeRecord(store, { ...rec, custom: { ...(rec.custom ?? {}), [track]: { steps: clean, from, days: d, t: now } } });
}
/** Back to automatic for a track (today's plan too, unless the kid already started it). */
export function clearCustom(store, track, date = dateKey()) {
  if (!store || !TRACKS[track]) return false;
  const rec = dropUnstarted(readRecord(store), track, date);
  const custom = { ...(rec.custom ?? {}) };
  delete custom[track];
  return writeRecord(store, { ...rec, custom });
}
/** Has the kid already started (or finished) today's lesson for this track? The builder says the plan begins tomorrow then. */
export const startedTodayFor = (store, track, date = dateKey()) => startedToday(readRecord(store), track, date);
