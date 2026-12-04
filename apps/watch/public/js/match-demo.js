// Match questions ("tap one on the left, then its match on the right") are new to young kids, so the first one in
// a quiz shows how: once the voice has read the question, the pointing hand (kit/point.js, as in the Meet lessons)
// taps the first left card, glides to its partner, and the two join. Then it all goes back, and the child does
// every pair, that one too. It says nothing (no new lines to record). Any tap skips it.

import { pointTo } from "./kit/point.js";
import { afterVoice } from "./quiz-voice.js";

/** Show one example pair: l and r are the two buttons. Resolves when it's over (finished, skipped, or left). */
export async function showMatchExample(box, l, r, {
  win = typeof window !== "undefined" ? window : null, quiet = () => afterVoice(8000), pace = 1, sfx = {},
} = {}) {
  const doc = win?.document;
  if (!doc?.body || !l || !r) return;
  await quiet();
  if (box.isConnected === false) return;

  let skipped = false, wake = () => {};
  const onTap = () => { skipped = true; wake(); };
  const live = () => !skipped && box.isConnected !== false;
  const step = (ms) => new Promise((res) => { const t = win.setTimeout(res, ms * pace); wake = () => { win.clearTimeout(t); res(); }; }).then(live);

  let target = l;
  box.classList.add("match-demo");
  doc.addEventListener("pointerdown", onTap, true);
  const hand = pointTo(() => target, { host: box, wait: 0, win, quiet: () => {} });
  try {
    if (!(await step(1000))) return; // the hand comes and presses on the left card
    l.classList.add("picked"); sfx.select?.();
    if (!(await step(500))) return;
    target = r; // ...glides over to its partner
    if (!(await step(1300))) return;
    l.classList.remove("picked");
    for (const x of [l, r]) x.classList.add("matched", "c1");
    sfx.right?.();
    await step(1300);
  } finally {
    hand.stop();
    doc.removeEventListener("pointerdown", onTap, true);
    for (const x of [l, r]) x.classList.remove("picked", "matched", "c1");
    box.classList.remove("match-demo");
  }
}
