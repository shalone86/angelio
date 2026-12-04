// Candle Rack's start screen, the "play first" way (kit/playfirst.js): what the big Play button starts, and what the
// pointing hand teaches in a kid's first rounds. Pure, so it's tested in Node (test/start.test.js).
import { nextStage, createCoach } from "./kit/playfirst.js";
import { STAGES, isOpen } from "./stages.js";
import { blockerOf } from "./game.js";

/** Two stars finish a stage (they open the next one). */
export const DONE_STARS = 2;

/** The stage the big Play button starts (and the top bar's Play): a new kid, the first; then the next one not finished
 * yet; when all open ones are finished, the one played last (`last`: the id saved as `lastStage`). */
export function pickPlay({ starsOf, last, stages = STAGES }) {
  return nextStage(stages, { open: (i) => isOpen(i, starsOf), done: (st) => (starsOf(st) ?? 0) >= DONE_STARS, last });
}

/** The one line on the start screen, read aloud (anything longer is behind ❓ How to play). */
export const HOME_LINE = "Light the candles before Mass!";
/** What the voice says on the start screen: the line, then which stage Play starts. */
export const homeSpeech = (stage, line = HOME_LINE) => `${line} Tap Play for ${stage.name}.`;

/** What the hand says the first time each idea matters (several wordings; the game picks one). */
export const TIP_LINES = {
  light: ["Tap the dark candle to light it!", "See the dark candle? Tap it to light it!", "Tap the candle that went out!"],
  person: ["Someone is praying! Tap the priest, and he lights the candles behind them.", "Tap the priest to light the candles behind the person praying!"],
  lamp: ["The red lamp is low! Tap it to fill it.", "Tap the red lamp, it needs oil!"],
  taper: ["Your taper is out! Tap the big candle to light it again.", "Tap the big candle to relight your taper!"],
};
export const TIP_IDS = Object.keys(TIP_LINES);

/** On a kid's first round, one candle starts out so the first tap is obvious. Returns its id (the first burning one),
 * or null if there's none. (Not in Today's Challenge: that run is the same for everyone.) */
export function darkenForTutorial(g) {
  const c = g.candles.find((x) => x.active && (!x.lit || !blockerOf(g, x.id)));
  if (!c) return null;
  c.lit = false; c.life = 0;
  return c.id;
}

/** The first-round coach for a kid, saved in the game's save as `tips` (a list of seen tip ids). `S` is kit/store.js. */
export const coachFor = (S, say, hand) => createCoach({ seen: () => S.settings().tips ?? [], save: (list) => S.setSetting("tips", list), say, ...(hand ? { hand } : {}) });
