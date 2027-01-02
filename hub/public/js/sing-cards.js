// The Sing page's shelves and cards (angelio.org/sing/, and the Sing box on the home page). The songs are Bell Tower's Songbook
// (hymn-cards.js, made by tools/hymn-cards.mjs); a card opens the sing-along there, with a way back. No DOM.
import { ofTheDay, eligible } from "./day-picks.js";
import { seasonOn } from "./season.js";

/** `pill` is the short name on the button, `title` the shelf's own. `when`: the church seasons that bring it to the top. */
export const SHELVES = [
  { id: "christmas", pill: "🎄 Christmas", title: "🎄 Christmas", when: ["advent", "christmas"] },
  { id: "advent", pill: "🕯️ Advent", title: "🕯️ Advent", when: ["advent"] },
  { id: "lent", pill: "✝️ Lent", title: "✝️ Lent and Holy Week", when: ["lent", "holyweek"] },
  { id: "easter", pill: "🌅 Easter", title: "🌅 Easter and Pentecost", when: ["easter"] },
  { id: "fun", pill: "🎈 Fun", title: "🎈 Just for fun" },
  { id: "hymns", pill: "⛪ Hymns", title: "⛪ Hymns" },
  { id: "echo", pill: "🗣️ Echo songs", title: "🗣️ Sing and echo" },
  { id: "ours", pill: "🎵 More songs", title: "🎵 More songs" },
  { id: "spiritual", pill: "🙌 Spirituals", title: "🙌 Spirituals" },
  { id: "eastern", pill: "🎶 Eastern", title: "🎶 Divine Liturgy and Eastern chant" },
];
/** The shelves with songs on them: the season's first, the other seasons' last. Each gets its `songs`. */
export function shelvesOn(cards, date = new Date()) {
  const se = seasonOn(date).id, now = (s) => !!s.when?.includes(se);
  const known = new Set(SHELVES.map((s) => s.id));
  return [...SHELVES.filter(now), ...SHELVES.filter((s) => !s.when), ...SHELVES.filter((s) => s.when && !now(s))]
    .map((s) => ({ ...s, songs: cards.filter((c) => (known.has(c.shelf) ? c.shelf : "hymns") === s.id) })).filter((s) => s.songs.length);
}

/** `n` different songs for a day: the season's own when it has some; never one that's just for fun, and ones with a voice first. */
export function songsOfTheDay(cards, date = new Date(), n = 1, hasVoice = () => false) {
  const all = eligible(cards.filter((c) => c.kind !== "fun"), date), anyDay = all.filter((c) => !c.seasons.length);
  const pool = seasonOn(date).id === "ordinary" && anyDay.length ? anyDay : all, sung = pool.filter((c) => hasVoice(c.id));
  let list = sung.length ? sung : pool;
  const out = [];
  while (out.length < n && list.length) { const c = ofTheDay(list, 5 + out.length * 2, date); if (!c) break; out.push(c); list = list.filter((x) => x !== c); }
  return out;
}

const plain = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** Songs whose title or first words hold every word typed. */
export function findSongs(cards, text) {
  const want = plain(text).split(" ").filter(Boolean);
  return want.length ? cards.filter((c) => { const t = ` ${plain(`${c.title} ${c.first}`)}`; return want.every((w) => t.includes(` ${w}`)); }) : [];
}

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
export const KIND = { catechism: "🗣️ Sing and echo", own: "🎵 Song", eastern: "🎶 Eastern chant", carol: "🎄 Carol", spiritual: "🙌 Spiritual", fun: "🎈 Just for fun", hymn: "⛪ Hymn" };
export const kindOf = (c) => (c.kind === "hymn" && c.shelf === "christmas" ? KIND.carol : KIND[c.kind] ?? KIND.hymn);
export const songHref = (c) => `/belltower/?from=sing#/songs/${encodeURIComponent(c.id)}`;
const SKY = { advent: ["#3a2f6b", "#6a55a8"], christmas: ["#1e2a5a", "#3b4a8c"], lent: ["#4b2a63", "#7a4a8f"], easter: ["#9a6f08", "#e0b848"] };
/** A song's picture: its first notes in the bell colors. */
export function songPic(c, more = "") {
  const [a, b] = c.kind === "fun" ? ["#a82c6b", "#f2a65a"] : c.shelf === "christmas" ? SKY.christmas : SKY[c.seasons[0]] ?? (c.kind === "eastern" ? ["#7a1f2b", "#c9973a"] : ["#2f6f8f", "#8fc7d9"]);
  const ok = (x) => Number(x) || 0;
  return `<span class="song-pic" style="background:linear-gradient(160deg,${a},${b})" aria-hidden="true">${c.notes.map(([color, x, w, y]) => `<i style="left:${ok(x)}%;width:${ok(w)}%;top:${ok(y)}%;background:${esc(color)}"></i>`).join("")}${more}</span>`;
}
/** A song in the home page's Sing box. */
export const songTile = (c, label) => `<div class="tile day">
    <a class="tile-go" href="${songHref(c)}" aria-label="${esc(label)}: ${esc(c.title)}">${songPic(c)}<small>${esc(label)}</small><b>${esc(c.title)}</b></a>
    <button type="button" class="tile-say" data-say="${esc(`${label}: ${c.title}`)}" aria-label="Hear it">🔊</button>
  </div>`;
