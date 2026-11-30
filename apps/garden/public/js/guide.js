// Garden Givers: the pointing hand. A first-game tutorial (tap a bug, tap ripe fruit), a "?" replay,
// and gentle hints during play when the kid keeps doing only one of the two jobs.
import { vary } from "./kit/vary.js";

export const TUTORIAL_STEPS = [
  { id: "bug", line: "Tap the bugs to shoo them away!" },
  { id: "fruit", line: "Tap ripe fruit to pick it!" },
];
export const TUTORIAL_DONE = ["Now you try! Do both!", "Your turn! Bugs and fruit!", "You've got it! Let's garden!"];
export const FRUIT_HINTS = ["Don't forget the fruit!", "Ooh, ripe fruit is waiting for you!", "Tap the ripe fruit to pick it!", "The Food Bank wants that fruit!"];
export const BUG_HINTS = ["A bug is nibbling! Tap it!", "Shoo the bug away!", "Tap the bug to save your crops!", "Oh no, a bug! Tap it!"];
export const HINT_AFTER = 10;    // seconds without a pick (or a shoo) before the hand points
export const HINT_COOLDOWN = 14; // seconds before the same hint may come again

/** Stages with Food Bank orders have fruit to pick; the Night Vigil is bugs only. */
export const tutorialStepsFor = (stage) => (stage.vigil || !(stage.maxOrders > 0) ? TUTORIAL_STEPS.slice(0, 1) : TUTORIAL_STEPS);

/**
 * Idle timers for the hint hand. Call tick() every frame; it returns "fruit", "bug" or null.
 * Call noted(kind) whenever the kid does that job. wanted: ripe fruit an order needs is on the
 * plot; pests: how many critters are there now.
 */
export function createHints({ after = HINT_AFTER, cooldown = HINT_COOLDOWN } = {}) {
  const idle = { fruit: 0, bug: 0 }, wait = { fruit: 0, bug: 0 };
  return {
    tick(dt, { wanted, pests }) {
      const out = [];
      for (const kind of ["fruit", "bug"]) {
        wait[kind] = Math.max(0, wait[kind] - dt);
        const there = kind === "fruit" ? wanted : pests > 0;
        if (!there) { idle[kind] = 0; continue; }
        idle[kind] += dt;
        if (idle[kind] >= after && wait[kind] <= 0) {
          out.push(kind);
          idle[kind] = 0;
          wait[kind] = cooldown;
        }
      }
      return out.includes("fruit") ? "fruit" : out[0] ?? null;
    },
    noted(kind) { idle[kind] = 0; },
    idle: (kind) => idle[kind],
  };
}

export const hintLine = (kind) => vary(`hint-${kind}`, kind === "fruit" ? FRUIT_HINTS : BUG_HINTS);

/** The hand: a big 👆 with a tap ripple. pointAt(getEl) glides to the element getEl() returns. */
export function createHand(host) {
  const el = document.createElement("div");
  el.className = "guide-hand";
  el.hidden = true;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<span class="gh-ripple"></span><span class="gh-finger">👆</span>`;
  host.append(el);
  let getEl = null;
  const place = () => {
    const t = getEl?.();
    if (!t) return;
    const r = t.getBoundingClientRect(), h = host.getBoundingClientRect();
    el.style.left = `${r.left + r.width / 2 - h.left}px`;
    el.style.top = `${r.top + r.height / 2 - h.top}px`;
  };
  return {
    el,
    get visible() { return !el.hidden; },
    follow() { if (!el.hidden) place(); },
    pointAt(getter) {
      getEl = getter;
      if (el.hidden) { el.style.transition = "none"; place(); el.hidden = false; void el.offsetWidth; el.style.transition = ""; }
      place();
      el.classList.remove("tap");
    },
    tap() { el.classList.remove("tap"); void el.offsetWidth; el.classList.add("tap"); },
    hide() { el.hidden = true; el.classList.remove("tap"); getEl = null; },
  };
}
