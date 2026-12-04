// Candle Rack's first rounds, the "play first" way (kit/playfirst.js): what the pointing hand teaches. Pure, so it's tested in Node (test/start.test.js).
import { blockerOf } from "./game.js";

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
