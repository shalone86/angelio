// Watch & Sing's hymn cards (Hymn of the day, the "Sing the hymns" row), made from Bell Tower's Songbook: the master
// is apps/belltower/public/js/hymns.js. After changing a hymn there, run `node tools/hymn-cards.mjs`
// (apps/watch/test/hymn-cards.test.js fails until you do). Each card: title, kind, church seasons, first words, and the
// first notes as [color, how far along (%), width (%), height on the card (%)].
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { singableHymns, shelfOf } from "../apps/belltower/public/js/songbook.js";
import { notesOf, wordsOf } from "../apps/belltower/public/js/hymns.js";
import { colorOf, staffPos } from "../apps/belltower/public/js/notes.js";

export const OUT = fileURLToPath(new URL("../apps/watch/public/js/hymn-cards.js", import.meta.url));
const SEASON = { pascha: "easter", pentecost: "easter", "holy-week": "holyweek" }; // Bell Tower's names → Watch & Sing's (season.js)
const r1 = (n) => Math.round(n * 10) / 10;

export function hymnCards() {
  return singableHymns().map((h) => {
    const ns = notesOf({ ...h, lines: h.lines.slice(0, 1) }).filter((n) => n.d != null).slice(0, 7);
    const total = ns.reduce((a, n) => a + n.beats, 0), mid = ns.reduce((a, n) => a + staffPos(n.d), 0) / ns.length;
    let x = 0;
    const notes = ns.map((n) => { const w = (n.beats / total) * 88, at = x; x += w; return [colorOf(n.d), r1(6 + at), r1(w - 2), r1(Math.max(8, Math.min(74, 42 - (staffPos(n.d) - mid) * 7)))]; });
    const first = wordsOf(h.lines.find((l) => l.w || l.t) ?? {}).map((w) => w.text).join(" ");
    return {
      id: h.id, title: h.title, kind: h.catechism ? "catechism" : h.eastern ? "eastern" : h.carol ? "carol" : h.spiritual ? "spiritual" : "hymn", shelf: shelfOf(h),
      seasons: [...new Set((h.seasons ?? []).map((s) => SEASON[s] ?? s))], slavonic: !!h.langs?.cu, first, notes,
    };
  });
}

export const fileText = () => `// Made by tools/hymn-cards.mjs from Bell Tower's Songbook (apps/belltower/public/js/hymns.js). Don't edit: run the tool.
export const HYMN_CARDS = ${JSON.stringify(hymnCards(), null, 1).replace(/\n\s+(?=["\d\]])/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]")};
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(OUT, fileText());
  console.log(`hymn cards: ${hymnCards().length} hymns → apps/watch/public/js/hymn-cards.js`);
}
