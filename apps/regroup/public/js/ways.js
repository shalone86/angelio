// The kit's "say it a different way each time" (kit/vary.js), with a way to ask for every way at once: tools/host-voices/say-regroup.mjs lists all the lines to record.
import * as V from "./kit/vary.js";
const all = (key, options, usual) => (globalThis.__angelioWays ? globalThis.__angelioWays(options) : usual());
export const vary = (key, options) => all(key, options, () => V.vary(key, options));
export const leadIn = () => all("lead-in", V.LEAD_INS, V.leadIn);
export const praise = () => all("praise", V.PRAISE, V.praise);
export const tryAgain = () => all("try-again", V.TRY_AGAIN, V.tryAgain);
