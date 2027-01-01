// A song's card on Watch & Sing: title, kind, church seasons, first words, and the first notes as
// [color, how far along (%), width (%), height on the card (%)]. tools/hymn-cards.mjs makes the coded hymns' cards with it;
// the hub worker (/api/songs) makes the cards of the songs he writes in the Studio. No DOM.
import { notesOf, wordsOf } from "./hymns.js";
import { colorOf, staffPos } from "./notes.js";

const SEASON = { pascha: "easter", pentecost: "easter", "holy-week": "holyweek" }; // Bell Tower's names → Watch & Sing's (season.js)
const r1 = (n) => Math.round(n * 10) / 10;

export function cardOf(h, shelf) {
  const ns = notesOf({ ...h, lines: h.lines.slice(0, 1) }).filter((n) => n.d != null).slice(0, 7);
  const total = ns.reduce((a, n) => a + n.beats, 0), mid = ns.reduce((a, n) => a + staffPos(n.d), 0) / ns.length;
  let x = 0;
  const notes = ns.map((n) => { const w = (n.beats / total) * 88, at = x; x += w; return [colorOf(n.d), r1(6 + at), r1(w - 2), r1(Math.max(8, Math.min(74, 42 - (staffPos(n.d) - mid) * 7)))]; });
  const first = wordsOf(h.lines.find((l) => l.w || l.t) ?? {}).map((w) => w.text).join(" ");
  return {
    id: h.id, title: h.title, kind: h.fun ? "fun" : h.catechism ? "catechism" : h.own ? "own" : h.eastern ? "eastern" : h.carol ? "carol" : h.spiritual ? "spiritual" : "hymn", shelf,
    seasons: [...new Set((h.seasons ?? []).map((s) => SEASON[s] ?? s))], slavonic: !!h.langs?.cu, first, notes,
  };
}
