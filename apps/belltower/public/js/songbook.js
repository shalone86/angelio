// Bell Tower's Songbook: pure sing-along mode (notes and words scroll across together with no score or misses).
// The words are what kids sing: the note pills are plain colors, with do-re-mi only when "do re mi" is switched on.
// It sings every verse (hymns.js versesOf), in English or another language the hymn comes in.
import { HYMNS, notesOf, wordsOf, syllables, versesOf, languagesOf, LANG_NAMES } from "./hymns.js";
import { colorOf, nameOf, staffPos, parseLine } from "./notes.js";
import { churchYear } from "./church.js";
import { ownSongs, withOwn, loadSongs, songsAnswered, fromStudio, PREVIEW_ID } from "./songs.js";
import { PACE } from "./chant-pace.js";
import * as A from "./audio.js";
import { sungFor, clipTime, voicesFor, startVoice, keepVoice, loadSung, VOICE_LABELS, SYNTHETIC_NOTE, bellDo, keepUp, isSteady, sungVerses } from "./sung.js";

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

export const SPEEDS = [
  { id: "slow", label: "🐢 Slow", k: 0.65 },
  { id: "easy", label: "🎵 Easy", k: 0.78 },
  { id: "normal", label: "🐇 Normal", k: 0.95 },
];

// The looks for the notes, from easiest to a hymnal's. Kids have two buttons, Do re mi and Real notes (neither: plain colors);
// which real notes (color, black, as in the book) is set behind the gear (his words, Jan 2, 2027: "this is for kids, so I dunno if menu
// diving is the best way": play, bells or choir, do re mi or real notes, "but not every kid wants that last one").
// The staff looks are written in C (do is always the note under the staff), with real note shapes for how long each lasts.
export const LOOKS = [
  { id: "colors", label: "🎨 Colors" },
  { id: "names", label: "🎨 do re mi" },
  { id: "staff", label: "🎨 In color" },
  { id: "ink", label: "🎼 In black" },
  { id: "book", label: "📖 As in the book" }, // only for a hymn whose printed key we know (hymn.key)
];
/** The looks a hymn can wear: "As in the book" needs the key its source prints (hymns.js `key`, never guessed). */
export const looksFor = (hymn) => LOOKS.filter((l) => l.id !== "book" || !!KEYS[hymn?.key]);
// A printed key: how many letter steps do sits above C, how many semitones, and its sharps or flats as staff positions
// (0 = the bottom line, E; so F on the top line is 8, C is 5, B is 4, E is 7).
export const KEYS = {
  C: { step: 0, semi: 0, sharps: [], flats: [] },
  D: { step: 1, semi: 2, sharps: [8, 5], flats: [] },
  Eb: { step: 2, semi: 3, sharps: [], flats: [4, 7, 3] },
  E: { step: 2, semi: 4, sharps: [8, 5, 9, 6], flats: [] },
  F: { step: 3, semi: 5, sharps: [], flats: [4] },
  G: { step: 4, semi: 7, sharps: [8], flats: [] },
  Bb: { step: 6, semi: 10, sharps: [], flats: [4, 7] },
};
/** "As in the book": how far the hymn moves from C. `steps` up the staff and `semis` in pitch, in the octave where its
 *  notes sit best on the staff (as a hymnal prints a tune for singing). Null when the hymn's key isn't known. */
export function bookShift(hymn) {
  const k = KEYS[hymn?.key];
  if (!k) return null;
  const ps = notesOf(hymn).filter((n) => n.d != null).map((n) => staffPos(n.d));
  if (!ps.length) return null;
  const mean = ps.reduce((a, b) => a + b, 0) / ps.length, lo = Math.min(...ps), hi = Math.max(...ps);
  const cost = (s) => Math.max(0, -2 - (lo + s)) * 10 + Math.max(0, hi + s - 10) * 10 + Math.abs(mean + s - 4);
  const up = cost(k.step) <= cost(k.step - 7);
  return { steps: up ? k.step : k.step - 7, semis: up ? k.semi : k.semi - 12, sharps: k.sharps, flats: k.flats };
}
/** The short ledger lines a note at a staff position needs. */
export function ledgersAt(p) {
  const out = [];
  for (let q = -2; q >= p; q -= 2) out.push(q);
  for (let q = 10; q <= p; q += 2) out.push(q);
  return out;
}
/** Each child's own pick: { on: "" | "names" | "notes", kind: "staff" | "ink" | "book" }. The key ends in ":v1", so "Who's playing?"
 *  keeps one for each kid (kit/kids.js). Before Jan 2, 2027 the whole device had one look, under OLD_LOOK: a child starts from it. */
export const LOOK_KEY = "belltower-songlook:v1";
const OLD_LOOK = "belltower:songlook", KINDS = ["staff", "ink", "book"];
const box = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
export function savedLook(store = box()) {
  let v = null, old = null;
  try { v = JSON.parse(store.getItem(LOOK_KEY)); } catch { /* junk, or no storage */ }
  try { old = store.getItem(OLD_LOOK); } catch { /* no storage */ }
  if (!v || typeof v !== "object") v = { on: old === "names" ? "names" : KINDS.includes(old) ? "notes" : "", kind: old };
  return { on: ["names", "notes"].includes(v.on) ? v.on : "", kind: KINDS.includes(v.kind) ? v.kind : "staff" };
}
export function keepLook({ on, kind }, store = box()) { try { store.setItem(LOOK_KEY, JSON.stringify({ on, kind })); } catch { /* not kept */ } }
/** The look (LOOKS id) a pick gives this hymn: with no printed key, "As in the book" is the plain black notes. */
export const lookOf = ({ on, kind }, hymn) => (on === "names" ? "names" : on !== "notes" ? "colors" : looksFor(hymn).some((l) => l.id === kind) ? kind : "ink");
/** The staff in the ribbon, in pixels: the top line's height and the gap of one step (line to space). */
export const STAFF = { top: 34, step: 7 };
/** Where a note sits on the ribbon's staff (px from the top): the top line is staff position 8. */
export const staffY = (d, steps = 0) => STAFF.top + (8 - staffPos(d) - steps) * STAFF.step;
/** A note's shape from its beats: filled or open head, stem, dot, flag (a quarter note is one beat). */
export function noteShape(beats) {
  const b = Number(beats) || 1;
  if (b >= 4) return { open: true, stem: false, dot: b >= 6 && b < 8, flag: false }; // whole (dotted: 6)
  if (b >= 2) return { open: true, stem: true, dot: b >= 3, flag: false };           // half (dotted: 3)
  if (b >= 1) return { open: false, stem: true, dot: b >= 1.5, flag: false };        // quarter (dotted: 1.5)
  return { open: false, stem: true, dot: b >= 0.75, flag: true };                    // eighth
}

/** Words to sing along with: some lines sung one syllable a note, or every line lit up whole (a chant set to its Slavonic). */
const hasWords = (h) => !!h.lines?.length && (h.lines.some((l) => l.w) || h.lines.every((l) => l.t));
/** Every hymn that has words kids can sing along with (a short part is left out when the whole hymn is here too). */
export const singableHymns = () => withOwn(HYMNS).filter((h) => hasWords(h)
  && !(h.part && HYMNS.some((o) => o !== h && !o.part && o.title === h.title && hasWords(o))));

/** The Songbook's sections, in order; the season's own comes first (shelvesFor). Christmas carols come up all through Advent. */
export const SHELVES = [
  { id: "christmas", title: "🎄 Christmas Carols", first: ["advent", "christmas"] },
  { id: "advent", title: "🕯️ Advent", first: ["advent"] },
  { id: "lent", title: "✝️ Lent and Holy Week", first: ["lent", "holy-week"] },
  { id: "easter", title: "🌅 Easter and Pentecost", first: ["easter", "pentecost"] },
  { id: "echo", title: "🗣️ Sing and Echo" },
  { id: "ours", title: "🎵 More Songs" }, // songs from the Song Maker with no echo
  { id: "hymns", title: "⛪ Hymns" },
  { id: "eastern", title: "🎶 Divine Liturgy and Eastern Chant" },
  { id: "spiritual", title: "🙌 Spirituals" },
  { id: "fun", title: "🎈 Just for Fun" },   // nursery rhymes and such; the fun Christmas songs sit on the Christmas shelf
];
const SHELF_OF_SEASON = { christmas: "christmas", advent: "advent", lent: "lent", "holy-week": "lent", easter: "easter", pascha: "easter", pentecost: "easter" };
/** The one section a hymn sits in. */
export const shelfOf = (h) => h.shelf ?? (h.fun ? "fun" : h.catechism ? "echo" : SHELF_OF_SEASON[h.seasons?.[0]] ?? (h.eastern ? "eastern" : h.spiritual ? "spiritual" : "hymns"));
/** The sections with their hymns, for a church season (church.js churchYear id): the season's first, empty ones left out. */
export function shelvesFor(seasonId, list = singableHymns()) {
  const now = (s) => !!s.first?.includes(seasonId);
  return [...SHELVES.filter(now), ...SHELVES.filter((s) => !s.first), ...SHELVES.filter((s) => s.first && !now(s))]
    .map((s) => ({ ...s, hymns: list.filter((h) => shelfOf(h) === s.id) })).filter((s) => s.hymns.length);
}

/** Beats of quiet between two verses. */
export const VERSE_GAP = 2;

/** The longest closing line (seconds, at full speed) the bells play whole as a turnaround; a longer one starts from its middle. */
export const TURN_MAX = 8;
/**
 * The bells' turnaround: the tune's closing phrase again, like an organist leading into the next verse. `line`: the last line's
 * events. Returns notes timed from 0 ({ d, sharp?, t0, t1 }) and `dur`. Its last note isn't held longer than 4 beats.
 */
export function turnaroundOf(line, beatSec, max = TURN_MAX) {
  const evs = line.filter((e) => e.d != null);
  if (!evs.length) return { notes: [], dur: 0 };
  const first = evs[0].t0, last = evs[evs.length - 1], end = Math.min(last.t1, last.t0 + 4 * beatSec);
  const mid = first + (end - first) / 2;
  const from = end - first <= max ? 0 : Math.max(0, evs.findIndex((e) => e.t0 >= mid - 1e-6 && e.isWordStart));
  const at = evs[from].t0;
  return { notes: evs.slice(from).map((e) => ({ d: e.d, ...(e.sharp ? { sharp: true } : {}), t0: e.t0 - at, t1: Math.min(e.t1, end) - at })), dur: end - at };
}

/** What a held note shows under it: the syllable before is stretched over this note too. */
export const HOLD = "—";
/**
 * What to show under each note of a line, so a kid sees which part of a word goes on which note (his rule, Dec 21, 2026):
 * "Je-" then "sus", never "Jesus" under the first note alone. A syllable with more of its word to come ends in "-";
 * a held note shows HOLD. null for a line that lights up whole (no words on its notes).
 */
export function noteWords(line) {
  const syl = syllables(line);
  if (!syl) return null;
  return syl.map((s, i) => {
    if (s.syl === null) return HOLD;
    const more = syl.slice(i + 1).some((o) => o.word === s.word && o.syl !== null);
    return more && !s.syl.endsWith("-") ? `${s.syl}-` : s.syl;
  });
}

/**
 * A line that lights up whole (words the book sets to its Slavonic, not to its English): its words, spread out along its
 * notes in order, so they never pile up under the first one. One entry per note; "" where no new word starts.
 */
export function spreadWords(text, notes) {
  const out = Array(notes).fill(""), words = String(text ?? "").trim().split(/\s+/).filter(Boolean);
  words.forEach((w, k) => { const at = Math.floor((k * notes) / words.length); out[at] = out[at] ? `${out[at]} ${w}` : w; });
  return out;
}

/** Whose turn a line is (hymns.js `turn`): the words on its badge. "answer": the kids sing something else back. */
export const TURNS = { call: "🎤 Leader", echo: "🙌 Echo", answer: "🙌 Kids" };

/**
 * Flatten a hymn (every verse, in one language) into a monotonic timeline of notes aligned with their lyric words.
 * A free chant goes in the rhythm of speech (chant-pace.js); `steady` keeps its written beats, for a recording sung that way.
 * `only`: just the first verses. `voiced`: a recording that sings only the first verses (sung.js sungVerses): the bells' turnaround
 * comes after them (`turn`: { verse, t0, t1, notes, voiceEnd }), then the kids sing the rest.
 */
export function buildTrack(hymn, speed = 0.78, lang = "en", { steady = false, only = 0, voiced = 0 } = {}) {
  const bpm = Math.max(30, Number(hymn?.bpm) || 80);
  const beatSec = 60 / (bpm * speed);
  const verses = versesOf(hymn, lang).slice(0, only || undefined);
  const perVerse = hymn.lines.length || 1;
  const lines = verses.flat();
  const notes = notesOf({ ...hymn, lines });
  const pace = steady ? null : PACE[hymn?.id]?.[lang] ?? null;
  const words = lines.map((l) => wordsOf(l));
  const under = lines.map((l) => noteWords(l) ?? spreadWords(l.t, parseLine(l.n).length));
  const events = [];
  let turn = null;
  let t = 0;
  let lastWordKey = "";
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    if (i > 0 && n.line !== notes[i - 1].line && n.line % perVerse === 0) {
      const voiceEnd = t;
      t += VERSE_GAP * beatSec;
      if (voiced && n.line / perVerse === voiced) {
        const { notes: ring, dur } = turnaroundOf(events.filter((e) => e.line === n.line - 1), beatSec, TURN_MAX / speed);
        turn = { verse: voiced, voiceEnd, t0: t, t1: t + dur, notes: ring.map((r) => ({ ...r, t0: r.t0 + t, t1: r.t1 + t })) };
        t += dur + VERSE_GAP * beatSec;
      }
    }
    const said = pace?.[n.line];
    const dur = said ? said[n.at] / speed : n.beats * beatSec;
    const lineWords = words[n.line] ?? [];
    const wordIdx = n.d == null ? -1 : lineWords.findIndex((w) => n.at >= w.from && n.at <= w.to);
    const wordKey = wordIdx >= 0 ? `${n.line}-${wordIdx}` : "";
    const isWordStart = !!wordKey && wordKey !== lastWordKey;
    if (wordKey) lastWordKey = wordKey;
    events.push({
      idx: i,
      d: n.d,
      ...(n.sharp ? { sharp: true } : {}),
      beats: n.beats,
      t0: t,
      t1: t + dur,
      line: n.line,
      turn: lines[n.line].turn ?? "",
      verse: Math.floor(n.line / perVerse),
      wordIdx,
      text: wordIdx >= 0 ? lineWords[wordIdx].text : "",
      isWordStart,
      // Under the note on the ribbon: its own syllable, or the next word of a line that lights up whole.
      syl: n.d == null ? "" : under[n.line][n.at] ?? "",
      pitchPos: n.d == null ? null : staffPos(n.d),
      color: n.d == null ? null : colorOf(n.d),
      name: n.d == null ? "" : nameOf(n.d) + (n.sharp ? "♯" : ""),
    });
    t += dur;
    if (said && notes[i + 1]?.line !== n.line) t += said[said.length - 1] / speed; // a breath after the phrase
  }
  const labels = lines.map((l) => l.label ?? ""); // small headings over a line ("Tone 4")
  const turns = lines.map((l) => l.turn ?? ""); // "call", "echo" or nothing
  return { events, words, labels, turns, verses: verses.length, perVerse, totalSec: t, beatSec, free: !!pace, turn };
}

/** Where one line of the track starts and ends (seconds), for "repeat a line"; null when the line has no notes. */
export function lineSpan(track, line) {
  const evs = (track?.events ?? []).filter((e) => e.line === line);
  return evs.length ? { t0: evs[0].t0, t1: evs[evs.length - 1].t1 } : null;
}
/** Beats of quiet before a repeated line starts again. */
export const LOOP_GAP = 2;

/** Opened from the Sing page or Watch (?from=sing, ?from=watch): the back buttons lead there, not into the tower. */
const FROM = { sing: ["/sing/", "Back to Sing"], watch: ["/faith/", "Back to Faith"] };
const cameFrom = () => { try { return FROM[new URLSearchParams(globalThis.location?.search ?? "").get("from")] ?? null; } catch { return null; } };
const fromSing = () => cameFrom() === FROM.sing;
/** A song opened from the Sing page keeps that page's feather in the top bar, not the tower's name and menu. */
function singBar() {
  if (!fromSing() || document.body.classList.contains("from-sing")) return;
  document.body.classList.add("from-sing");
  const a = document.querySelector(".topbar .games-link-top");
  if (a) { a.href = "/sing/"; a.title = "Sing"; a.setAttribute("aria-label", "All the songs"); a.querySelector("img").src = "/sing/icon.svg"; }
}
const MAKER = "/studio/songs/";
/** Where ◀ leads: back to whoever opened the song. */
const backTo = () => (fromStudio() ? [MAKER, "Back to the Song Maker"] : cameFrom() ?? ["#/songs", "All songs"]);

/** The sounds a child picks from, always in this order, each with its picture. Voice shows only on a song with a recording. */
export const KID_SOUNDS = [
  { id: "bells", pic: "🔔", word: "Bells" },
  { id: "sung", pic: "🎤", word: "Voice" },
  { id: "choir", pic: "🎶", word: "Choir" },
];
const CHEVRON = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const SEASON_TAG = {
  christmas: "🎄 Christmas", easter: "🌅 Easter", lent: "🌿 Lent", ordinary: "⛪ Hymn",
};

/** The px a second a ribbon needs so no word touches the next: words are [{ t (seconds), width (px) }] in order. */
export const laneRoom = (words) => Math.max(0, ...words.slice(1).map((w, i) => (w.t > words[i].t ? (words[i].width - 2) / (w.t - words[i].t) : 0)));

/** Which lines have been sung to their end by now: `sung` (a Set of line numbers) gains the line ending about here. */
export function markSung(sung, ends, now) {
  ends.forEach((end, line) => { if (now >= end - 0.1 && now < end + 0.6) sung.add(line); });
  return sung;
}
/** Where each line of the track ends, by line number. */
export const lineEnds = (track) => track.words.map((_, li) => lineSpan(track, li)?.t1 ?? 0);

/**
 * Render either the Songbook shelf (#/songs) or the interactive Sing-Along view (#/songs/:id). Returns cleanup().
 * His own songs (songs.js) come from the network: the shelf is drawn again once they answer, and a song that is only
 * there waits for them. A coded hymn being sung is left alone.
 */
// A gold star for singing a whole song (his idea, Dec 26, 2026): one star, never a score, because nobody is graded for singing.
// starsOf() → { hymn id: times sung }; onSung(id) saves it and cheers.
export function mountSongbook(app, hymnId = "", seasonId = churchYear().id, stars = {}) {
  singBar();
  const known = !hymnId || HYMNS.some((h) => h.id === hymnId);
  let gone = false, stop = () => {};
  if (known || songsAnswered()) stop = mountSongs(app, hymnId, seasonId, stars);
  else app.innerHTML = `<section class="songbook"><p class="muted center">🎵 Finding your song…</p></section>`;
  if (!songsAnswered()) loadSongs().then(() => {
    const mine = ownSongs();
    if (gone || (known && (hymnId ? !mine.some((s) => s.id === hymnId) : !mine.length))) return;
    if (app.querySelector(".sing-stage[data-playing]")) return; // already singing: never swap the song under a child
    stop(); stop = mountSongs(app, hymnId, seasonId, stars);
  });
  return () => { gone = true; stop(); };
}
function mountSongs(app, hymnId, seasonId, { starsOf = () => ({}), onSung = () => {} } = {}) {
  const list = singableHymns();
  if (!hymnId) {
    const shelves = shelvesFor(seasonId, list);
    const stars = starsOf(), starred = list.filter((h) => stars[h.id] > 0).length;
    const songCard = (h) => {
            const firstLine = wordsOf(h.lines.find((l) => l.w) ?? {}).map((w) => w.text).join(" ");
            const tag = h.fun ? "🎈 Just for fun" : h.catechism ? "🗣️ Sing and echo" : h.own ? "🎵 Song" : h.carol ? "🎄 Christmas Carol" : h.eastern ? "🎶 Eastern Chant" : h.spiritual ? "🙌 Spiritual" : (SEASON_TAG[h.seasons?.[0]] ?? "⛪ Hymn");
            return `<a class="song-card card${h.fun ? " fun" : ""}" href="#/songs/${h.id}">
              <span class="song-tag">${tag}${stars[h.id] > 0 ? `<span class="song-star" role="img" aria-label="You sang it all">⭐</span>` : ""}</span>
              <b>${esc(h.title)}</b>
              <span class="muted small song-preview">${esc(firstLine)}…</span>
              <span class="daily-cta">Sing along →</span>
            </a>`;
    };
    app.innerHTML = `
      <section class="songbook">
        <h1>🎵 The Bell Songbook</h1>
        <p class="muted">Pick any hymn to sing along — notes and words glide across with no timer and no score. Sing a whole song to get its gold star!</p>
        ${starred ? `<p class="song-stars"><b>⭐ ${starred} ${starred === 1 ? "song" : "songs"} sung</b></p>` : ""}
        <div class="songbook-jump">${shelves.map((s) => `<button type="button" class="sing-pill" data-jump="${s.id}">${s.title}</button>`).join("")}</div>
        ${shelves.map((s) => `<h2 class="songbook-shelf" id="shelf-${s.id}">${s.title}</h2>
        <div class="songbook-grid">${s.hymns.map(songCard).join("")}</div>`).join("")}
        <p class="center">${fromStudio() ? `<a class="btn" href="${MAKER}">◀ Back to the Song Maker</a>` : cameFrom() ? `<a class="btn" href="${cameFrom()[0]}">◀ ${cameFrom()[1]}</a>` : `<a class="btn" href="#/menu">🏠 Back to the tower</a>`}</p>
      </section>`;
    app.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => app.querySelector(`#shelf-${b.dataset.jump}`)?.scrollIntoView({ behavior: "smooth", block: "start" })));
    return () => {};
  }

  const idx = list.findIndex((h) => h.id === hymnId);
  if (idx < 0) return mountSongs(app, "", seasonId, { starsOf, onSung }); // taken off the site, or a wrong address: the whole shelf
  const hymn = list[idx];
  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];

  let speedId = "easy";
  const langs = languagesOf(hymn);
  let lang = langs[0];
  let voice = startVoice(hymn, lang); // the first way it can sound (sung.js)
  let voicePicked = false;
  const myLooks = looksFor(hymn), book = bookShift(hymn), preview = hymn.id === PREVIEW_ID;
  const moved = () => (look === "book" && book ? book : null); // "As in the book": notes and sound move to the printed key
  let pick = savedLook();
  let look = lookOf(pick, hymn); // how the notes are drawn (LOOKS): colors unless the child picked another
  const speedK = () => (SPEEDS.find((s) => s.id === speedId) ?? SPEEDS[1]).k;
  const rec = () => sungFor(hymn.id, lang);
  const makeTrack = () => buildTrack(hymn, speedK(), lang, { steady: isSteady(rec()), voiced: sungVerses(rec(), versesOf(hymn, lang).length) });
  const withVoice = () => voice === "sung" || voice === "both"; // his recording is what sounds
  let track = makeTrack();
  let curTime = 0;
  let playing = false;
  let audioZero = 0;
  let schedIdx = 0;
  let turnIdx = 0; // the turnaround's next bell
  let raf = 0;
  let alive = true;
  let loopLine = -1; // the line being repeated ("tap a line to practice it"), or -1
  let speedBefore = ""; // the speed to go back to after practicing a line (the speed buttons are behind the gear)
  const sung = new Set(); // the lines sung to their end since the song began
  let ends = lineEnds(track);
  const loopSpan = () => (loopLine < 0 ? null : lineSpan(track, loopLine));

  const noteY = (pos) => {
    const pct = 54 - (pos - 3) * 4.2;
    return Math.max(14, Math.min(72, pct));
  };
  // How fast the ribbon glides. A call-and-echo song is quick, so its notes sit far enough apart for its longest words.
  const perBeat = Math.min(190, Math.max(...track.events.map((e) => (e.syl.length * 12.5 + 14) / e.beats)));
  let room = 0; // px a second that every word needs to stay clear of the next one (buildLane measures it)
  const pxPerSec = () => Math.max(115, room, track.turns.some(Boolean) ? perBeat / track.beatSec : 0);

  // Behind the gear, for grown-ups: one labeled row for each choice, every choice by its name.
  const pill = (attr, label) => `<button type="button" class="sing-pill" ${attr}>${label}</button>`;
  const moreRow = (name, pills, attr = "") => `<div class="sing-row" ${attr} role="group" aria-label="${name}"><b aria-hidden="true">${name}</b><div class="sing-pills">${pills.join("")}</div></div>`;

  app.innerHTML = `
    <section class="sing-stage">
      <div class="sing-head">
        <a class="icon-btn sing-back" href="${backTo()[0]}" data-back aria-label="${backTo()[1]}">◀</a>
        ${preview ? "" : `<a class="icon-btn sing-step prev" href="#/songs/${prev.id}" aria-label="Song before: ${esc(prev.title)}" title="${esc(prev.title)}">${CHEVRON("M15 5l-7 7 7 7")}</a>`}
        <div class="sing-title-box">
          <h1>🎵 ${esc(hymn.title)}</h1>
          <p class="muted small">${esc(hymn.credit ?? "Public domain hymn")} · Sing along!</p>
        </div>
        ${preview ? "" : `<a class="icon-btn sing-step next" href="#/songs/${next.id}" aria-label="Next song: ${esc(next.title)}" title="${esc(next.title)}">${CHEVRON("M9 5l7 7-7 7")}</a>`}
        <a class="icon-btn songbook-home" href="#/menu" aria-label="Tower menu">🏠</a>
      </div>

      <div class="sing-ribbon" aria-label="Scrolling words and notes">
        <div class="sing-staff" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="sing-clef" aria-hidden="true">𝄞<span data-keysig></span></div>
        <div class="sing-playhead" aria-hidden="true"></div>
        <div class="sing-lane" data-lane></div>
        <div class="sing-yourturn" data-yourturn role="status" hidden>🙌 Now you sing!</div>
      </div>

      <div class="sing-done card" data-done hidden></div>

      <div class="sing-controls">
        <div class="sing-play">
          <button type="button" class="btn primary big" data-toggle>▶ Sing Along</button>
          <button type="button" class="icon-btn" data-gear aria-label="More choices, for grown-ups" aria-expanded="false" aria-controls="sing-more">⚙️</button>
        </div>
        <div class="sing-kid" role="group" aria-label="Sound">
          ${KID_SOUNDS.map((s) => `<button type="button" class="sing-choice" data-sound="${s.id}"><i aria-hidden="true">${s.pic}</i>${s.word}</button>`).join("")}
        </div>
        <div class="sing-kid notes" role="group" aria-label="Notes">
          <button type="button" class="sing-choice" data-notes="names"><i class="sing-dots" aria-hidden="true">${[0, 1, 2].map((d, i) => `<b style="background:${colorOf(d)};margin-bottom:${i * 4.5}px"></b>`).join("")}</i>Do re mi</button>
          <button type="button" class="sing-choice" data-notes="notes"><i aria-hidden="true">🎼</i>Real notes</button>
        </div>
        <div class="sing-more card" id="sing-more" role="dialog" aria-label="More choices" data-more hidden>
          <div class="sing-more-top"><b>For grown-ups</b><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
          ${moreRow("Speed", SPEEDS.map((s) => pill(`data-speed="${s.id}"`, s.label)))}
          ${langs.length > 1 ? moreRow("Words", langs.map((l) => pill(`data-lang="${l}"`, esc(LANG_NAMES[l] ?? l)))) : ""}
          ${moreRow("Real notes", myLooks.filter((l) => KINDS.includes(l.id)).map((l) => pill(`data-kind="${l.id}"`, l.label)))}
          ${moreRow("Sound", [pill('data-sound="both"', VOICE_LABELS.both)], "data-both-row")}
          <button type="button" class="btn small" data-restart>↺ Restart the song</button>
        </div>
      </div>

      <p class="sing-hint muted small" data-loop-hint>🔁 Tap a line to practice it</p>
      <div class="sing-lyrics card" data-lyrics></div>
      <p class="sing-synthetic muted small" data-synthetic hidden>${SYNTHETIC_NOTE}</p>

      ${hymn.own && !preview ? `<p class="center"><a class="btn small ghosty" href="/leadsheet/?id=${encodeURIComponent(hymn.id)}">📄 Lead sheet</a></p>` : ""}
    </section>`;

  const ribbonEl = app.querySelector(".sing-ribbon");
  const laneEl = app.querySelector("[data-lane]");
  const toggleBtn = app.querySelector("[data-toggle]");
  const restartBtn = app.querySelector("[data-restart]");
  const stageEl = app.querySelector(".sing-stage");
  const gearBtn = app.querySelector("[data-gear]");
  const moreEl = app.querySelector("[data-more]");
  /** Light up the chosen buttons of one kind. */
  const light = (sel, on) => app.querySelectorAll(sel).forEach((b) => { const yes = on(b); b.classList.toggle("on", yes); b.setAttribute("aria-pressed", String(yes)); });
  const keysigEl = app.querySelector("[data-keysig]");
  const lyricsEl = app.querySelector("[data-lyrics]");
  let lyricSpans = [];
  let lyricVerses = [];
  let shownVerse = -1, shownLine = -1;

  // The words, verse by verse; the verse being sung stays in view.
  const buildLyrics = () => {
    const many = track.verses > 1;
    lyricsEl.innerHTML = Array.from({ length: track.verses }, (_, v) => `<div class="sing-verse" data-verse="${v}">
      ${many ? `<p class="sing-vnum">Verse ${v + 1}<span data-kids="${v}" hidden> · 🙌 Your turn, with the bells</span></p>` : ""}
      ${track.words.slice(v * track.perVerse, (v + 1) * track.perVerse).map((line, i) => {
        const li = v * track.perVerse + i;
        const label = track.labels[li] ? `<p class="sing-vnum">${esc(track.labels[li])}</p>` : "";
        const turn = track.turns[li];
        return `${label}<p role="button" tabindex="0" data-line="${li}" aria-pressed="false"${turn ? ` class="turn-${turn}"` : ""}>${turn ? `<em class="sing-turn">${TURNS[turn]}</em> ` : ""}${line.map((w, wi) => `<span data-lw="${li}-${wi}">${esc(w.text)}</span>`).join(" ")}</p>`;
      }).join("")}
    </div>`).join("");
    lyricSpans = [...lyricsEl.querySelectorAll("[data-lw]")];
    lyricVerses = [...lyricsEl.querySelectorAll("[data-verse]")];
    shownVerse = -1;
    paintTurns();
    paintLoop();
  };
  const yourTurnEl = app.querySelector("[data-yourturn]");
  /** The verses nobody has recorded yet say so, while his voice is what sounds. */
  const paintTurns = () => { for (const s of lyricsEl.querySelectorAll("[data-kids]")) s.hidden = !(withVoice() && track.turn && Number(s.dataset.kids) >= track.turn.verse); };
  const paintSynthetic = () => { app.querySelector("[data-synthetic]").hidden = !sungFor(hymn.id, lang)?.synthetic; };
  const hintEl = app.querySelector("[data-loop-hint]");
  const paintLoop = () => {
    for (const p of lyricsEl.querySelectorAll("[data-line]")) {
      const on = Number(p.dataset.line) === loopLine;
      p.classList.toggle("loop", on);
      p.setAttribute("aria-pressed", String(on));
    }
    hintEl.textContent = loopLine < 0 ? "🔁 Tap a line to practice it" : "🔁 Repeating this line. Tap it again to sing on.";
  };
  let noteEls = [];
  let ribbonWordEls = [];

  const buildLane = () => {
    room = 0;
    drawLane();
    // Words that would run into the next one: the ribbon gets longer (and glides faster) until each has its own room.
    const need = Math.min(230, laneRoom(ribbonWordEls.map((w) => ({ t: w.t0, width: w.el.offsetWidth }))));
    if (need > pxPerSec()) { room = need; drawLane(); }
  };
  const drawLane = () => {
    laneEl.innerHTML = "";
    noteEls = [];
    ribbonWordEls = [];
    let turnLine = -1;
    for (const ev of track.events) {
      if (ev.turn && ev.line !== turnLine) {
        // Call and echo: whose turn it is rides along over the line's first note.
        turnLine = ev.line;
        const who = document.createElement("span");
        who.className = `sing-turn on-lane turn-${ev.turn}`;
        who.style.left = `${ev.t0 * pxPerSec()}px`;
        who.textContent = TURNS[ev.turn];
        laneEl.append(who);
      }
      if (ev.d !== null) {
        const x = ev.t0 * pxPerSec();
        const w = Math.max(30, (ev.t1 - ev.t0) * pxPerSec() - 6);
        const dot = document.createElement("div");
        dot.className = "sing-note";
        dot.style.left = `${x}px`;
        dot.style.top = `${noteY(ev.pitchPos)}%`;
        dot.style.width = `${w}px`;
        dot.style.setProperty("--nc", ev.color);
        // The staff looks (CSS): the pill becomes a note head at its real height, with a stem, dot or flag for its length.
        const shape = noteShape(ev.beats);
        const up = moved()?.steps ?? 0;
        dot.style.setProperty("--sy", `${staffY(ev.d, up)}px`);
        dot.classList.toggle("open", shape.open);
        dot.classList.toggle("nostem", !shape.stem);
        dot.classList.toggle("down", ev.pitchPos + up >= 4);
        dot.innerHTML = `<span>${esc(ev.name)}</span>${shape.dot ? '<u class="dot"></u>' : ""}${shape.flag ? '<u class="flag"></u>' : ""}${ev.sharp ? '<u class="sharp">♯</u>' : ""}`; // the name shows only with "do re mi" on (CSS)
        for (const q of ledgersAt(ev.pitchPos + up)) {
          const line = document.createElement("i");
          line.className = "sing-ledger";
          line.style.left = `${x - 6}px`;
          line.style.top = `${STAFF.top + (8 - q) * STAFF.step}px`;
          laneEl.append(line);
        }
        laneEl.append(dot);
        noteEls.push({ idx: ev.idx, el: dot, t0: ev.t0, t1: ev.t1 });
      }
      if (ev.syl) {
        // One syllable (or word) under each note. It lights with its own note.
        const wEl = document.createElement("span");
        wEl.className = ev.syl === HOLD ? "sing-rword hold" : "sing-rword";
        wEl.style.left = `${ev.t0 * pxPerSec()}px`;
        wEl.dataset.key = `${ev.line}-${ev.wordIdx}`;
        wEl.textContent = ev.syl;
        laneEl.append(wEl);
        ribbonWordEls.push({ key: `n${ev.idx}`, t0: ev.t0, el: wEl });
      }
    }
  };

  const paintFrame = () => {
    // While a line repeats, the picture waits on its last note through the breath before it starts again.
    const span = loopSpan();
    const now = span ? Math.min(curTime, span.t1 - 0.05) : curTime;
    const playX = (ribbonEl.clientWidth || 360) * 0.24;
    laneEl.style.transform = `translate3d(${playX - now * pxPerSec()}px, 0, 0)`;
    let activeKey = "";
    let activeNote = "";
    let verse = 0, line = 0;
    for (const ev of track.events) { if (ev.t0 > now) break; verse = ev.verse; line = ev.line; }
    const turning = !!track.turn && now >= track.turn.t0 && verse < track.turn.verse;
    if (turning) verse = track.turn.verse; // the next verse's words are up before it starts
    yourTurnEl.hidden = !(turning && withVoice());
    if (track.turns[line] && line !== shownLine) {
      // Call and echo: many short lines, so the words follow line by line.
      const p = lyricsEl.querySelector(`[data-line="${line}"]`);
      if (p && (now > 0 || shownLine > 0)) lyricsEl.scrollTo?.({ top: Math.max(0, p.offsetTop - lyricsEl.clientHeight / 3), behavior: "smooth" });
      shownLine = line;
    }
    if (verse !== shownVerse) {
      shownVerse = verse;
      lyricVerses.forEach((el, v) => el.classList.toggle("now", v === verse));
      if (track.verses > 1 && now > 0) lyricsEl.scrollTo?.({ top: Math.max(0, (lyricVerses[verse]?.offsetTop ?? 0) - 8), behavior: "smooth" });
    }
    for (const n of noteEls) {
      const on = now >= n.t0 - 0.04 && now < n.t1;
      const past = now >= n.t1;
      n.el.classList.toggle("on", on);
      n.el.classList.toggle("past", past);
      if (on) {
        const ev = track.events[n.idx];
        if (ev.wordIdx >= 0) activeKey = `${ev.line}-${ev.wordIdx}`;
        activeNote = `n${ev.idx}`;
      }
    }
    for (const s of lyricSpans) s.classList.toggle("on", s.dataset.lw === activeKey);
    for (const rw of ribbonWordEls) rw.el.classList.toggle("on", rw.key === activeKey || rw.key === activeNote);
  };

  // The real voice: one recording of the whole hymn, kept in step with the ribbon (sung.js clipTime).
  let clip = null, clipSrc = "", clipJump = 0;
  const stopClip = () => { try { clip?.pause(); } catch { /* nothing playing */ } };
  const syncClip = () => {
    const sung = withVoice() ? rec() : null;
    if (!sung || !playing) { stopClip(); return; }
    if (track.turn && curTime >= track.turn.voiceEnd + 0.9) { stopClip(); return; } // he has sung his verses: the kids' turn, with the bells
    if (clipSrc !== sung.src) { stopClip(); clip = new Audio(sung.src); clip.preload = "auto"; clipSrc = sung.src; }
    const span = loopSpan();
    if (span && curTime >= span.t1) { stopClip(); return; } // the breath before a repeated line starts again
    const want = clipTime(sung, curTime, speedK());
    // With the bells ringing too, the voice is pulled in close so each word lands on its bell.
    const late = want - (clip.currentTime || 0), k = voice === "both" && Math.abs(late) > 0.02 ? keepUp(speedK(), late) : speedK();
    try {
      clip.preservesPitch = true;
      if (Math.abs(clip.playbackRate - k) > (voice === "both" && k !== speedK() ? 0.01 : 0)) clip.playbackRate = k;
      // Jump only when it has drifted, and not while a jump is still under way (a jump every frame would never play).
      const t = performance.now();
      if (Math.abs(clip.currentTime - want) > 0.15 && !clip.seeking && t - clipJump > 400) { clip.currentTime = want; clipJump = t; }
      if (clip.paused) clip.play()?.catch?.(() => {});
    } catch { /* the recording isn't ready yet: the next frame tries again */ }
  };

  const scheduleNotes = () => {
    const horizon = curTime + 0.22;
    const recDo = (ev) => bellDo(rec(), hymn.key) * (ev.sharp ? 2 ** (1 / 12) : 1); // in the voice's own key
    while (track.turn && loopLine < 0 && turnIdx < track.turn.notes.length && track.turn.notes[turnIdx].t0 <= horizon) {
      const n = track.turn.notes[turnIdx++];
      if (n.t0 >= curTime - 0.05) A.ring(n.d, { at: audioZero + n.t0, vol: 0.58, tonic: withVoice() ? recDo(n) : 261.63 * 2 ** (((moved()?.semis ?? 0) + (n.sharp ? 1 : 0)) / 12) });
    }
    while (schedIdx < track.events.length && track.events[schedIdx].t0 <= horizon) {
      const ev = track.events[schedIdx++];
      if (ev.d == null || ev.t0 < curTime - 0.05) continue;
      if (loopLine >= 0 && ev.line !== loopLine) continue;
      const at = audioZero + ev.t0;
      const kids = !!track.turn && ev.verse >= track.turn.verse; // a verse with no recording: the bells carry it
      if (voice === "sung" && !kids) continue; // the recording sings; no coded notes on top
      if (withVoice()) { A.ring(ev.d, { at, vol: 0.62, tonic: recDo(ev) }); continue; }
      const base = 261.63 / (ev.turn === "call" ? 2 : 1); // the leader's call sounds an octave lower than the kids' echo
      const up = (moved()?.semis ?? 0) + (ev.sharp ? 1 : 0);
      const tonic = up || moved() || ev.turn === "call" ? base * 2 ** (up / 12) : undefined;
      if (voice === "choir") A.sing(ev.d, { at, dur: Math.max(0.18, (ev.t1 - ev.t0) * 0.92), vol: 0.78, tonic });
      else A.ring(ev.d, { at, vol: 0.58, tonic });
    }
  };

  // Every line sung: the gold star.
  const doneEl = app.querySelector("[data-done]");
  const wholeSong = () => {
    doneEl.innerHTML = `<span class="sing-gold" aria-hidden="true">⭐</span><b>You sang the whole song!</b>`;
    doneEl.hidden = false;
    if (!preview) onSung(hymn.id); // trying a song in the Song Maker earns nothing
  };

  const step = () => {
    if (!alive || !playing) return;
    curTime = Math.max(0, A.now() - audioZero);
    const span = loopSpan();
    markSung(sung, ends, curTime);
    if (span && curTime >= span.t1 + LOOP_GAP * track.beatSec) seek(span.t0);
    if (curTime >= track.totalSec + 0.5) {
      playing = false;
      curTime = 0;
      schedIdx = 0;
      stopClip();
      toggleBtn.textContent = "▶ Sing Along";
      paintFrame();
      if (sung.size >= ends.length) wholeSong();
      sung.clear();
      return;
    }
    scheduleNotes();
    syncClip();
    paintFrame();
    raf = requestAnimationFrame(step);
  };

  /** Jump to a time, playing or not. */
  const seek = (t) => {
    curTime = t;
    audioZero = A.now() - curTime + 0.05;
    schedIdx = track.events.findIndex((e) => e.t0 >= curTime - 0.02);
    if (schedIdx < 0) schedIdx = track.events.length;
    seekTurn();
  };
  const seekTurn = () => { const ns = track.turn?.notes ?? [], i = ns.findIndex((n) => n.t0 >= curTime - 0.02); turnIdx = i < 0 ? ns.length : i; };

  const setPlaying = (on) => {
    if (on === playing) return;
    playing = on;
    stageEl.toggleAttribute("data-playing", on);
    if (playing) {
      doneEl.hidden = true;
      A.ctx()?.resume?.();
      if (curTime >= track.totalSec) curTime = 0;
      audioZero = A.now() - curTime + 0.05;
      schedIdx = track.events.findIndex((e) => e.t0 >= curTime - 0.02);
      if (schedIdx < 0) schedIdx = track.events.length;
      seekTurn();
      toggleBtn.textContent = "⏸ Pause";
      syncClip();
      raf = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(raf);
      stopClip();
      toggleBtn.textContent = "▶ Sing Along";
    }
  };

  toggleBtn.addEventListener("click", () => setPlaying(!playing));
  restartBtn.addEventListener("click", () => {
    const was = playing;
    setPlaying(false);
    sung.clear();
    curTime = loopSpan()?.t0 ?? 0;
    schedIdx = 0;
    paintFrame();
    openMore(false);
    if (was) setPlaying(true);
  });
  const paintSpeed = () => light("[data-speed]", (b) => b.dataset.speed === speedId);
  const setSpeed = (id) => {
    if (id === speedId) return;
    const was = playing;
    const prevTotal = track.totalSec || 1;
    const ratio = curTime / prevTotal;
    setPlaying(false);
    speedId = id;
    paintSpeed();
    track = makeTrack();
    ends = lineEnds(track);
    curTime = loopSpan()?.t0 ?? ratio * track.totalSec;
    buildLane();
    paintFrame();
    if (was) setPlaying(true);
  };
  app.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => { speedBefore = ""; setSpeed(b.dataset.speed); }));
  paintSpeed();

  // Repeat a line: tap a line and it plays slowly, over and over; tap it again and the song sings on from there,
  // at the speed it had before.
  const pickLine = (p) => {
    const li = Number(p.dataset.line);
    if (li === loopLine) { loopLine = -1; paintLoop(); if (speedBefore) setSpeed(speedBefore); speedBefore = ""; if (playing) seek(curTime); return; }
    setPlaying(false);
    if (loopLine < 0) speedBefore = speedId;
    loopLine = li;
    setSpeed("slow");
    const span = loopSpan();
    if (!span) { loopLine = -1; paintLoop(); return; }
    curTime = span.t0;
    paintLoop();
    paintFrame();
    setPlaying(true);
  };
  lyricsEl.addEventListener("click", (e) => { const p = e.target.closest("[data-line]"); if (p) pickLine(p); });
  lyricsEl.addEventListener("keydown", (e) => {
    const p = e.target.closest("[data-line]");
    if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickLine(p); }
  });
  // Voice joins Bells and Choir when there is a recording; with "Voice + Bells" (behind the gear) both of those light up.
  const paintSound = () => {
    const ways = voicesFor(hymn, lang);
    app.querySelectorAll("[data-sound]").forEach((b) => { b.hidden = !ways.includes(b.dataset.sound); });
    app.querySelector("[data-both-row]").hidden = !ways.includes("both");
    light("[data-sound]", (b) => b.dataset.sound === voice || (voice === "both" && ["bells", "sung"].includes(b.dataset.sound)));
    stageEl.dataset.voiceNow = voice; // what the TV page reads
    paintTurns();
  };
  app.querySelectorAll("[data-sound]").forEach((b) => b.addEventListener("click", () => {
    voicePicked = true;
    voice = b.dataset.sound;
    keepVoice(hymn, lang, voice); // the next song starts this way too
    paintSound();
    if (playing) seek(curTime); // the other voice takes over from this spot
    syncClip();
  }));
  const paintLook = () => {
    light("[data-notes]", (b) => b.dataset.notes === pick.on);
    light("[data-kind]", (b) => b.dataset.kind === lookOf({ on: "notes", kind: pick.kind }, hymn));
    ribbonEl.classList.toggle("names", look === "names");
    ribbonEl.classList.toggle("staffy", look === "staff" || look === "ink" || look === "book");
    ribbonEl.classList.toggle("ink", look === "ink" || look === "book");
    // The key's sharps or flats sit after the clef, each on its own line or space.
    const m = moved(), at = (p) => STAFF.top + (8 - p) * STAFF.step;
    keysigEl.innerHTML = m ? [...m.sharps.map((p, i) => `<b style="left:${i * 11}px;top:${at(p)}px">♯</b>`), ...m.flats.map((p, i) => `<b style="left:${i * 10}px;top:${at(p) - 4}px">♭</b>`)].join("") : "";
    ribbonEl.style.setProperty("--sig", String(m ? m.sharps.length + m.flats.length : 0));
  };
  const setLook = (next) => {
    const wasMoved = !!moved();
    pick = next;
    look = lookOf(pick, hymn);
    keepLook(pick);
    paintLook();
    if (wasMoved !== !!moved()) { buildLane(); paintFrame(); } // the notes sit at other heights in the printed key
  };
  app.querySelectorAll("[data-notes]").forEach((b) => b.addEventListener("click", () => setLook({ ...pick, on: pick.on === b.dataset.notes ? "" : b.dataset.notes }))); // tapped again: back to plain colors
  app.querySelectorAll("[data-kind]").forEach((b) => b.addEventListener("click", () => setLook({ on: "notes", kind: b.dataset.kind })));
  paintLook();
  const paintLang = () => light("[data-lang]", (b) => b.dataset.lang === lang);
  paintLang();
  app.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lang === lang) return;
    setPlaying(false);
    lang = b.dataset.lang;
    if (!voicePicked || !voicesFor(hymn, lang).includes(voice)) voice = startVoice(hymn, lang);
    paintSynthetic();
    loopLine = -1;
    paintLang();
    track = makeTrack();
    ends = lineEnds(track);
    sung.clear();
    curTime = 0;
    schedIdx = 0;
    buildLyrics();
    paintSound();
    buildLane();
    paintFrame();
  }));

  // The gear: its choices open right here, under the kids' buttons. It is a (non-modal) dialog, so a controller stays inside it
  // until B (✕) and then goes back to the gear (kit/gamepad.js); Escape closes it too.
  const openMore = (open) => {
    moreEl.hidden = !open;
    gearBtn.setAttribute("aria-expanded", String(open));
    (open ? moreEl.querySelector(".sing-pill.on") ?? moreEl.querySelector("button") : gearBtn).focus();
  };
  gearBtn.addEventListener("click", () => openMore(moreEl.hidden));
  moreEl.querySelector("[data-close]").addEventListener("click", () => openMore(false));
  moreEl.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); openMore(false); } });

  buildLyrics();
  paintSound();
  buildLane();
  paintFrame();
  document.fonts?.ready.then(() => { if (alive) { buildLane(); paintFrame(); } }); // measured again in the real letters
  // His recordings come from the Studio's list: once it answers, a hymn he has sung gets its voice choices.
  paintSynthetic();
  loadSung().then(() => {
    if (alive) paintSynthetic();
    const steady = track.free && isSteady(rec()), part = !track.turn && sungVerses(rec(), track.verses);
    if (alive && (steady || part)) { // the recording keeps a steady beat: so do the notes; or it sings only the first verses: the turnaround comes in
      const was = playing, ratio = curTime / (track.totalSec || 1);
      setPlaying(false);
      track = makeTrack();
      ends = lineEnds(track);
      if (steady) curTime = ratio * track.totalSec;
      paintTurns();
      buildLane();
      paintFrame();
      if (was) setPlaying(true);
    }
    if (!alive) return;
    if (!playing && !voicePicked && sungFor(hymn.id, lang)) voice = startVoice(hymn, lang);
    paintSound(); // Voice shows up now, even while the song plays
  });

  return () => { alive = false; setPlaying(false); cancelAnimationFrame(raf); };
}
