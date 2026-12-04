// Stuck on a typing card (Fix & Type, Fix & Rewrite, Combine & Type, and the drafts in Edit & Summarize): these
// cards show no key hints, so a child who doesn't get that the whole sentence goes in again on the keyboard can sit
// there with an empty box. After a long quiet spell, the pointing hand (kit/point.js) comes: to the glowing key to
// press next (or, with key hints off or a draft to edit, to the writing box), and the first time the box is still
// untouched, the voice says what to do once. Any tap or key hides the hand; typing starts the quiet spell again.
// It never types for the child, and the stars don't change.

import { pointTo } from "./kit/point.js";
import { vary } from "./kit/vary.js";
import { normalizeSpaces } from "./writing-check.js";

/** How long the child sits still (after the voice) before the help comes. */
export const STUCK_MS = 8000;

/** Has the child not typed anything yet (or not touched the draft)? */
export const untouched = (text, q) => normalizeSpaces(text) === normalizeSpaces(q.prefill ?? "");

/** A sentence to fix (Fix & Type, Fix & Rewrite), not one to join or stretch. */
export const isFix = (q) => /^(Fix|Run-on):/.test(q.text ?? "");

/** What the empty writing box says. */
export const placeholderFor = (q) => q.model ? "Tap keys or type your sentence here…"
  : isFix(q) ? "Type the fixed sentence here…" : "Type your new sentence here…";

/** The one spoken nudge. keys: a key glows on screen to start with. */
export function stuckLine(q, { keys = true } = {}) {
  if (q.prefill) {
    return vary("stuck-edit", [
      "Your turn! Tap inside the draft, then fix it with the keyboard.",
      "Tap the draft where it needs fixing, then type with the keyboard.",
    ]);
  }
  const what = isFix(q) ? "the whole sentence again, the right way"
    : q.base ? "the two sentences as one new sentence" : "the whole new sentence";
  const start = keys ? " Tap the glowing key to start." : "";
  return vary("stuck-type", [
    `Your turn! Type ${what}, on the keyboard.${start}`,
    `Use the keyboard to write ${what}.${start}`,
  ]);
}

/**
 * Watch one card. poke() each time the child types or taps the box; active says the help is showing (the app lights
 * the next key while it is). keyEl(): the glowing key, if any. Returns { poke(), stop(), active }.
 * (win, quiet, wait and hand are for tests.)
 */
export function watchStuck({
  q, getText, isDone, paint, tell, keyEl, writeBox, host,
  wait = STUCK_MS, quiet, win = typeof window !== "undefined" ? window : null, hand = pointTo,
}) {
  let timer = 0, gen = 0, active = false, nudged = false, stopped = false;
  const timers = win ?? globalThis;
  const pointer = hand(() => (active && !isDone() ? keyEl() ?? (untouched(getText(), q) ? writeBox : null) : null),
    { host, win, ...(quiet ? { quiet } : {}) });

  async function fire(g) {
    await Promise.resolve(quiet?.()).catch(() => {});
    if (g !== gen || stopped || isDone()) return;
    active = true;
    paint();
    if (!nudged && untouched(getText(), q)) {
      nudged = true;
      tell(stuckLine(q, { keys: !!keyEl() }));
    }
  }
  function poke() {
    timers.clearTimeout(timer);
    const g = ++gen;
    const was = active;
    active = false;
    if (was) paint();
    if (stopped || isDone()) return;
    timer = timers.setTimeout(() => fire(g), wait);
  }
  function stop() {
    stopped = true;
    gen++;
    timers.clearTimeout(timer);
    pointer.stop();
  }
  poke();
  return { poke, stop, get active() { return active; } };
}
