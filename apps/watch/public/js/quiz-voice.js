// The quiz's lines take turns: a new line never cuts off the one before it (the praise, the word a child tapped).
// Each wait is capped, so a stuck voice can never stall the quiz.

import { whenQuiet } from "./kit/tts.js";

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Resolves when the voice has finished what it's saying, or after `max` ms, whichever comes first. */
export function afterVoice(max) {
  return Promise.race([whenQuiet(), pause(max)]);
}

/** Before the "why" line: let the praise finish, then a short breath (only the breath when read-aloud is off). */
export async function beforeWhy({ max = 6000, gap = 300 } = {}) {
  await afterVoice(max);
  await pause(gap);
}
