// How long each note of a free chant lasts, in the rhythm of careful speech (his pick, Dec 31, 2026: the chants marched).
//   node tools/chant-pace.mjs     writes apps/belltower/public/js/chant-pace.js (npm test fails while it is out of date)
// Prostopinije goes as you'd say it (mci.archpitt.org/prostopinije/Rhythm.html): strong syllables longer, small words and weak
// syllables quick, half notes still long, a pause after each phrase. The tone 5 and 8 troparia, the Cherubic Hymn, the carol
// and Many Years keep their steady beat, so they aren't here.
import { writeFileSync, readFileSync } from "node:fs";
import { HYMNS, versesOf, languagesOf } from "../apps/belltower/public/js/hymns.js";
import { parseLine } from "../apps/belltower/public/js/notes.js";
import { strongOf } from "../hub/public/studio/hymns/slavonic.js";

export const FREE = ["trisagion", "lord-have-mercy", "theophany-troparion", "heavenly-king", "our-father-tone", "come-let-us-worship",
  "only-begotten", "holy-lord-of-sabaoth", "we-praise-thee", "truly-proper", "blessed-be-the-name"];
/** Seconds a plain syllable would last at full speed, before the weights below: the pace of the take he picked. */
const SAY = 0.46;
/** Seconds of quiet after a line, by how it ends. */
const REST = { ",": 0.42, ";": 0.6, ":": 0.6, ".": 0.82, "!": 0.82, "": 0.32 };
// Words said quickly. English words of more than one syllable: which syllable is strong (0 first).
const SMALL = new Set("a an the of to and in is it with for from by on at as o who that our us his him thy thee we be or but i vo v ot na no da že nas bo iz so bez ny im".split(" "));
const STRONG = { father: 0, heaven: 0, hallowed: 0, kingdom: 0, daily: 0, forgive: 1, trespasses: 0, trespass: 0, against: 1, into: 0, temptation: 1, deliver: 1, evil: 0, holy: 0, mighty: 0,
  immortal: 1, mercy: 0, upon: 1, amen: 0, sabaoth: 0, glory: 0, hosanna: 1, highest: 0, blessed: 0, cometh: 0, worship: 0, before: 1, again: 1, unto: 0, alleluia: 2, henceforth: 0, evermore: 2, ever: 0, truly: 0, theotokos: 2, mother: 0, honorable: 0, cherubim: 0,
  glorious: 0, beyond: 1, compare: 1, seraphim: 0, without: 1, defilement: 1, magnify: 0, heavenly: 0, comforter: 0, spirit: 0, everywhere: 0, fillest: 0, treasury: 0, blessings: 0,
  giver: 0, abide: 1, every: 0, impurity: 1 };

/** One line's notes as weights, its last one 2 (the phrase comes to rest). */
function weigh(line, lang, where) {
  const notes = parseLine(line.n), toks = line.w.trim().split(/\s+/).map((t) => t.split("~").pop()), words = []; // "v~oň": the note is on the second word
  let open = false;
  const at = toks.map((t) => {
    if (t === "_") return null;
    if (open) words.at(-1).push(t); else words.push([t]);
    open = /-$/.test(t) && !/--$/.test(t);
    return [words.length - 1, words.at(-1).length - 1];
  });
  const strong = words.map((w) => {
    const syl = w.map((s) => s.replace(/-+$/, "")), word = syl.join("").toLowerCase().replace(/[^\p{L}]/gu, "");
    if (syl.length === 1) return SMALL.has(word) ? -1 : 0;
    const s = lang === "cu" ? strongOf(syl) : STRONG[word] ?? -1;
    if (s < 0) throw new Error(`${where}: which syllable of "${word}" is strong? Add it to ${lang === "cu" ? "studio/hymns/slavonic.js" : "STRONG"}.`);
    return s;
  });
  return notes.map((n, i) => {
    const long = n.beats >= 1.5;
    if (i === notes.length - 1) return 2;
    if (n.beats < 1) return 0.45;
    if (!at[i]) return long ? 1.35 : 0.8;
    const loud = strong[at[i][0]] === at[i][1];
    return long ? (loud ? 1.75 : 1.35) : loud ? 1.12 : 0.72;
  });
}
const rest = (line) => REST[line.w.trim().replace(/[\s_]+$/, "").match(/[,;:.!]$/)?.[0] ?? ""];

export function build() {
  const out = {};
  for (const id of FREE) {
    const h = HYMNS.find((x) => x.id === id);
    out[id] = {};
    for (const lang of languagesOf(h)) out[id][lang] = versesOf(h, lang).flat().map((l, i) => [...weigh(l, lang, `${id} (${lang}) line ${i + 1}`).map((w) => Math.round(w * SAY * 1000) / 1000), rest(l)]);
  }
  return `// Written by \`node tools/chant-pace.mjs\` (never by hand): seconds each note of a free chant lasts at full speed, line by line,\n// in the rhythm of speech; the last number of a line is the quiet after it.\nexport const PACE = {\n${Object.entries(out).map(([id, langs]) => `  ${JSON.stringify(id)}: {\n${Object.entries(langs).map(([l, rows]) => `    ${l}: [\n${rows.map((r) => `      ${JSON.stringify(r)},\n`).join("")}    ],\n`).join("")}  },\n`).join("")}};\n`;
}
export const OUT = new URL("../apps/belltower/public/js/chant-pace.js", import.meta.url);
if (process.argv[1]?.endsWith("chant-pace.mjs")) { const s = build(), old = (() => { try { return readFileSync(OUT, "utf8"); } catch { return ""; } })(); writeFileSync(OUT, s); console.log(s === old ? "already up to date" : "written"); }
