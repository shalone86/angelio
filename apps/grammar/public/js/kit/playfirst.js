// "Play first": the way an arcade game starts. Nothing to read, one tap and you're playing.
//
//   1. Play with no stage (`#/play`, the Games page's big ▶ Play) starts the right stage: a new kid gets the first, a
//      returning kid the next one not finished yet (or the one played last when they're all done). `pickPlay` picks it.
//   2. A kid who has never played the game goes straight into its first stage when the game opens (`neverPlayed`,
//      `firstVisit`); after a round the game's own home menu shows as usual (`#/menu` always opens it).
//   3. Teach by doing: on a kid's first rounds a pointing hand shows each new idea at the moment it first matters, with one
//      spoken line (`createCoach`: tip(id, line, where) … done(id)). Which tips were seen is saved per kid by the game.
//
//   const go = pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });
//   const first = firstVisit(S, STAGES);   // the stage to start straight away, or null (home shows)

import { pointTo } from "./point.js";

/**
 * Which stage the big Play button starts. stages: [{ id }] in order. open(i): is stage i open? done(stage): finished?
 * last: the id played last. A new kid (nothing finished) gets the first stage; otherwise the first open stage that isn't
 * finished; when every open stage is finished, the one played last (the first if there's none).
 */
export function nextStage(stages, { open = () => true, done = () => false, last = null } = {}) {
  const todo = stages.find((st, i) => open(i) && !done(st));
  if (todo) return todo;
  const i = stages.findIndex((st) => st.id === last);
  return (i >= 0 && open(i) ? stages[i] : null) ?? stages[0];
}

/** Two stars finish a stage (they open the next one). */
export const DONE_STARS = 2;

/** The stage `#/play` (no stage) starts: nextStage over a game's STAGES. isOpen(i, starsOf) is the game's own rule. */
export function pickPlay({ stages, isOpen, starsOf, last = null }) {
  return nextStage(stages, { open: (i) => isOpen(i, starsOf), done: (st) => (starsOf(st) ?? 0) >= DONE_STARS, last });
}

/** Has this kid never played the game? No finished round in any stage, no best score, no Today's Challenge. `S` is kit/store.js. */
export function neverPlayed(S) {
  const lv = Object.values(S.levels() ?? {});
  if (lv.some((l) => (l?.plays ?? 0) > 0 || (l?.stars ?? 0) > 0)) return false;
  const st = S.settings();
  if ((st.daily?.plays ?? 0) > 0) return false;
  return !Object.entries(st).some(([k, v]) => /^best/.test(k) && Number(v) > 0);
}

let autoUsed = false;
/**
 * The stage to start at once when the game's home opens, or null: only for a kid who has never played, and only once per
 * page load (so ✕ in that first round shows the menu instead of starting it again). The first stage of the list is the
 * easiest ordinary one in every game, never an endless stage or Today's Challenge.
 */
export function firstVisit(S, stages) {
  if (autoUsed || !neverPlayed(S)) return null;
  autoUsed = true;
  return stages.find((st) => !st.endless) ?? stages[0];
}

/** Something the pointing hand can aim at: a spot on the screen, given by `at()` ({ x, y } or null), about `size` px wide. */
export function spotEl(at, size = 70) {
  const rect = () => { const p = at(); const s = size; return p ? { left: p.x - s / 2, top: p.y - s / 2, width: s, height: s, right: p.x + s / 2, bottom: p.y + s / 2 } : { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; };
  return { isConnected: true, getBoundingClientRect: rect, contains: () => true };
}

/**
 * The first-round coach. `seen()` gives the saved list of tip ids, `save(list)` stores it (per kid, in the game's own
 * save), `say(line)` speaks it. tip(id, line, at) says the line and points the hand at `at()` ({x, y}, or null while it
 * isn't known yet) until done(id) is called; it does nothing for a tip already seen, and only one tip shows at a time.
 * done(id) also marks it seen. stop() ends the hand (call it when the round ends). Returns { tip, done, stop, seen, get active }.
 * (`hand` replaces the pointing hand, for tests.)
 */
export function createCoach({ seen, save, say, wait = 700, hand = (next, opts) => pointTo(next, opts) } = {}) {
  let active = null, handle = null;
  const has = (id) => (seen() ?? []).includes(id);
  const end = () => { handle?.stop(); handle = null; active = null; };
  return {
    tip(id, line, at) {
      if (has(id) || active) return false;
      active = id;
      say?.(line);
      if (at) handle = hand(() => spotEl(at), { wait });
      return true;
    },
    done(id) {
      if (active !== id && has(id)) return false;
      if (active === id) end();
      if (!has(id)) save([...(seen() ?? []), id]);
      return true;
    },
    stop: end,
    seen: has,
    get active() { return active; },
  };
}

/** The first-round coach for a kid, kept in the game's save as `tips` (a list of seen tip ids). `S` is kit/store.js; `hand` is for tests. */
export const coachFor = (S, say, hand) => createCoach({ seen: () => S.settings().tips ?? [], save: (list) => S.setSetting("tips", list), say, ...(hand ? { hand } : {}) });
