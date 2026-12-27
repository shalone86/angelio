// The parts of every line with a number in it ("You scored 340.", "Together you lit 26 candles!"), for record-main.py (COUNTS=1): writes
// lines-counts.json, { id of the part's key (countKeys, kit/tts.js): { key, say, more } }. more: words or digits follow, so it mustn't sound finished.
//   node tools/host-voices/say-counts.mjs
import fs from "node:fs";
import { countKeys, lineId } from "../../kit/tts.js";
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"], ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const word = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
const DID = [["rang", "bell", "bells"], ["lit", "candle", "candles"], ["shooed", "critter", "critters"], ["filled", "basket", "baskets"], ["served", "dish", "dishes"], ["found", "pair", "pairs"], ["helped", "visitor", "visitors"], ["cleared", "hazard", "hazards"], ["seated", "person", "people"]];
const LINES = ["You scored 7.", "You scored 7 together.", "Together you scored 7!", "Together you scored 7 and earned 2 stars!", "Together you scored 7 and earned 1 star!", "Blue 7.", "Red 7.",
  ...DID.flatMap(([v, one, many]) => [`Together you ${v} 7 ${one}!`, `Together you ${v} 7 ${many}!`]),
  "7 bonus bells!", "New Today's Challenge best: 7!", "You kept watch with Jesus for 7 minutes and 7 seconds.", "You kept watch with Jesus for 1 minute and 7 seconds.",
  "You ushered for 7 minutes and 7 seconds.", "You ushered for 1 minute and 7 seconds.", "You rang 7 hymns in a row!", "You rang 7 rows of changes!", "Blue and Red each found all 7 pairs."];
const L = {}, add = (key, say, more) => { L[lineId(key)] = { key, say, more }; };
for (const t of LINES) for (const k of countKeys(t)) if (!/^#\+?\d/.test(k)) { const s = k.replace(/^# | #$/g, ""), more = k.endsWith(" #"); add(k, k.startsWith("#") ? s : (s[0].toUpperCase() + s.slice(1)).replace("jesus", "Jesus").replace("today's challenge", "Today's Challenge").replace("and red", "and Red"), more); }
for (let n = 0; n < 100; n++) for (const more of [true, false]) {
  add(`#${more ? "+" : ""}${n}`, word(n), more);
  if (n && n <= 20) add(`#${more ? "+" : ""}${n} thousand`, `${word(n)} thousand`, more);
  if (n && n < 10) add(`#${more ? "+" : ""}${n} hundred`, `${word(n)} hundred`, more);
}
fs.writeFileSync(new URL("lines-counts.json", import.meta.url), JSON.stringify(L, null, 1));
console.log(Object.keys(L).length, "parts;", Object.values(L).filter((x) => !/^#\+?\d/.test(x.key)).map((x) => `${x.key} → ${x.say}`).join(" | "));
process.exit(0);
