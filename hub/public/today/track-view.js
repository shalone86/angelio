// What one track (Language, Math or Catechism) shows on the Today page, kept apart from the page so it can be tested.
//
// The day's set is fixed once it is picked: the same stages until the day is over. Once the kid has finished it and got the
// sticker, the card stays "All done for today!" with every step ticked. It is never swapped for a fresh pick (that was the bug:
// after the sticker the page picked the NEXT stages, the same picks as each app's "Keep going" button, so Math went on forever
// and a "Done today" card showed steps that weren't ticked).
//
// trackView(...) → { state, plan, flags, count, total, first, fresh }
//   state: "done"    sticker earned today: every step ticked, no Start button
//          "sticker" every step finished, sticker not taken yet ("Get your sticker")
//          "going"   started today, some steps done ("Keep going · 2 of 3 done")
//          "ready"   not started, or started with nothing done yet ("Start")
//          "empty"   nothing for this grade
//   plan:  { track, grade, steps } (null when there is nothing to show), fresh: true when the steps were just picked (not saved yet)
import { readSaved, progressOf, pickPlan, dateKey, stepKey, TODAY_APPS, TRACKS } from "../js/today.js";
import { readCustom } from "./custom.js";

export function trackView(track, grade, { store, saves = {}, modules = {}, done = [], date = dateKey() } = {}) {
  const saved = readSaved(track, store, date);
  const out = (state, plan, flags, fresh = false) => {
    const count = flags.filter(Boolean).length;
    return { state, plan, flags, count, total: flags.length, first: flags.indexOf(false), fresh };
  };
  if (done.includes(track)) {
    // Finished for today. Show the set the kid did, all ticked (even a step whose app save was since reset).
    const steps = saved?.steps ?? [];
    return out("done", steps.length ? { track, grade: saved.grade, steps } : null, steps.map(() => true));
  }
  // A Catechism lesson hidden in the Studio since it was picked can't open any more: then the day is picked again.
  const there = (steps, done = []) => steps.every((s) => done.includes(stepKey(s)) || modules[s.app]?.has?.(s.stage) !== false);
  if (saved && (TRACKS[track].ungraded || saved.grade === grade) && there(saved.steps, saved.done)) {
    const prog = progressOf(saved, saves);
    const plan = { track, grade, steps: saved.steps };
    return out(prog.first < 0 ? "sticker" : prog.count > 0 ? "going" : "ready", plan, prog.flags);
  }
  // a grown-up's own plan (the lesson builder) takes the place of the picking while it is on
  const custom = readCustom(track, store, date);
  if (custom && there(custom.steps)) return out("ready", { track, grade, steps: custom.steps.map((s) => ({ ...s, why: { kind: "picked" } })) }, custom.steps.map(() => false), true);
  const plan = pickPlan({ track, grade, date, modules, saved: saves });
  return plan ? out("ready", plan, plan.steps.map(() => false), true) : out("empty", null, []);
}

/** The apps' own saves (parsed), for the apps in these steps or names: { app: save | null }. */
export function readSaves(apps, store) {
  const res = {};
  for (const a of apps) {
    if (!TODAY_APPS[a]) continue;
    try { res[a] = JSON.parse(store?.getItem(TODAY_APPS[a].save) ?? "null"); } catch { res[a] = null; }
  }
  return res;
}
