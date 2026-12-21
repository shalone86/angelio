// node docs/wip/read-stories-review/name-check.mjs  -> which candidate names are decodable at each level (uses the real validator rules)
import * as P from "../../../apps/letters/public/js/phonics.js";
import { makeLexicon, HEARTS, OVERRIDES } from "../../../hub/public/js/fluency-words.js";
import { checkSpec } from "../../../hub/public/js/fluency-content.js";
const lex = makeLexicon(P, { words: {}, hearts: {} });
const C = process.argv.slice(2).length ? process.argv.slice(2) : ("Kim Lin Jin Min Dom Gus Val Ann Dan Tom Jon Nan Bex Liz Rob Deb Seth Josh Trish Chen Fran Clem Greg Tess Brad Shan Trang Cris Franz Hans Trent Brent Thad Rose Luke Jude Kate Pete Gabe Cole Hope Zeke James Dale Blake Jean Lee Faith Ray May Jay Kay Reed Joe Sue Neema Carl Bern Flor Barb Roy Grace Vince Joyce Clark Norm Kirk Carmen Carlos Hector Martin Marcus Felix Anton Agnes Clement Justin Robin Calvin Victor Oscar Kevin Edwin Kenji Yoshi Mina Tasha Jamal Marco Linus Simon Monica Kateri").split(" ");
const out = {};
for (const n of C) {
  const k = n.toLowerCase(), res = [];
  for (let L = 1; L <= 6; L++) {
    const r = lex.lookup(k, L);
    let ok = r.kind === "heart" || (r.kind === "chunks" && r.level <= L && !checkSpec(k, r.spec, r.syl, P).length);
    if (ok) { res.push(L); out[n] ??= r.spec ?? "heart"; }
  }
  console.log(n.padEnd(8), res.length ? "from L" + res[0] : "no", out[n] ?? "");
}
