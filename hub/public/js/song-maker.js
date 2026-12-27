// The Song Maker's rules (the Studio's page is /studio/songs/): a song he writes, checked, and turned into a sing-along
// that Bell Tower's Songbook plays and Watch & Sing shows. No page in here: the hub worker and the tests use it too.
//
// The saved document: { songs: [song], splits: { word: "Je-sus" } } (splits: words he has divided his own way).
// A song: { id, title, bpm, pads, season, live, parts, saved }
//   pads   the only notes it may use (degrees as in Bell Tower's notes.js: do = 0, high do = 7, low sol = -3), 8 at most
//   key    the lead sheet's key ("C" when none); beats: beats in a bar, 4 or 3
//   season "" (all year) or one of SEASONS; live: on the site
//   parts  { id, name, lines } or { id, repeat: "<part id>" }: "sing the chorus again", so a change shows in both
// A line: { who, notes, eb? }. who: "echo" (leader, then kids sing it back), "call" (leader), "answer" (kids), "all".
//   eb: the echo's own last-note length, only on songs brought in from before (a breath before the next line).
// A note: { d, b, s }. d: the note, null for a rest, "?" for a word with no note yet. b: beats.
//   c: a chord that starts on it, always written as if the song were in C ("G"); shown in the song's own key.
//   s: its syllable ("Je-" goes on, "sus" ends the word), "_" holds the one before, "" has no word yet.

import { parseChord, transposeChord } from "./leadsheet.js";

export const MAX_PADS = 8, MAX_LINES = 60, MAX_NOTES = 40;
export const PRESETS = [
  { id: "3", label: "3 notes", hint: "easiest", pads: [2, 4, 5] },
  { id: "5", label: "5 notes", hint: "easy, always sounds good", pads: [0, 1, 2, 4, 5] },
  { id: "low", label: "5 notes, low start", hint: "starts under do", pads: [-3, -2, 0, 1, 2] },
  { id: "6", label: "6 notes", hint: "adds fa", pads: [0, 1, 2, 3, 4, 5] },
  { id: "8", label: "8 notes", hint: "the whole scale", pads: [0, 1, 2, 3, 4, 5, 6, 7] },
];
export const LENGTHS = [0.5, 1, 1.5, 2, 3, 4];
export const SPEEDS = [{ bpm: 76, label: "Slow" }, { bpm: 96, label: "Medium" }, { bpm: 120, label: "Quick" }];
export const SEASONS = [["", "All year"], ["advent", "Advent"], ["christmas", "Christmas"], ["lent", "Lent"], ["easter", "Easter"]];
export const KEYS = ["C", "D", "Eb", "E", "F", "G", "A", "Bb"];
export const CHORDS = ["C", "F", "G", "Am", "Dm", "Em"]; // the easy ones, one tap each
export const WHO = { echo: "🙌 Echo", call: "🎤 Leader", answer: "🧒 Kids", all: "🎵 Everyone" };
export const LOW = -3, HIGH = 11; // Bell Tower's lowest and highest bell

const NAMES = ["do", "re", "mi", "fa", "sol", "la", "ti"], STEPS = [0, 2, 4, 5, 7, 9, 11];
export const COLORS = ["#e5484d", "#f08a24", "#f2c230", "#3fae5a", "#2a9fd6", "#4b5fd1", "#9b4fd1"]; // as Bell Tower's bells
const mod = (n) => ((n % 7) + 7) % 7, oct = (d) => Math.floor(d / 7);
export const tokenOf = (d) => NAMES[mod(d)] + (d < 0 ? ",".repeat(-oct(d)) : "'".repeat(oct(d)));
export const colorOf = (d) => COLORS[mod(d)];
export const semis = (d) => oct(d) * 12 + STEPS[mod(d)];
export const isNote = (n) => typeof n?.d === "number";
const uid = () => Math.random().toString(36).slice(2, 8);
const last = (a) => a[a.length - 1]; // (old iPads have no .at)
const copy = (x) => JSON.parse(JSON.stringify(x));

// ───────── words → syllables ─────────
const VOWEL = /[aeiouy]/i;
const TOGETHER = /^(ch|sh|th|ph|wh|ck|bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw|qu|thr|shr|str|spr|scr|spl|chr)$/i;
/** Two vowels said apart ("Mar-i-a", "cre-a-tion"), but not in "na-tion", "gra-cious" or "peo-ple". */
const apart = (w, j) => (/^(ia|io|eo|iu|ua|iet)/.test(w.slice(j, j + 3)) && !(w[j] === "i" && /[tscg]/.test(w[j - 1] ?? "")) && !/^(peo|dungeo)/.test(w.slice(Math.max(0, j - 1), j + 2)) && !(w[j - 1] === "g" && w[j] === "e"))
  || (w[j] === "e" && w[j + 1] === "a" && w.slice(j - 2, j) === "cr" && /[t]/.test(w[j + 2] ?? "") && w.length > j + 4);
/** A first guess at a word's syllables: "teaches" → ["teach","es"]. He can always change it. */
export function guessSplit(word) {
  const m = /^([^\p{L}]*)([\p{L}'’]+)(.*)$/u.exec(word);
  if (!m) return [word];
  const [, pre, w, post] = m, low = w.toLowerCase();
  // An ending keeps to itself: "sing" + "ing", "help" + "er" (but "run-ning": a doubled letter is split between)
  const end = /^(.*[aeiouy].*[^aeiouy])(ing|ings|er|ers|est|ness|ful|less|ly)$/.exec(low);
  if (end && !/([^aeiouyls])\1$/.test(end[1]) && !/^(ev|nev|riv|fath|moth|broth)er/.test(low)) {
    const cut = end[1].length, parts = [...guessSplit(w.slice(0, cut)), w.slice(cut)];
    parts[0] = pre + parts[0]; parts[parts.length - 1] += post;
    return parts;
  }
  // where the vowel sounds are
  const groups = [];
  for (let i = 0; i < low.length; i++) {
    if (!VOWEL.test(low[i]) || (low[i] === "y" && i === 0) || (low[i] === "u" && low[i - 1] === "q")) continue;
    let j = i;
    while (j + 1 < low.length && VOWEL.test(low[j + 1]) && !apart(low, j) && !/yi|yo|ya|ye/.test(low.slice(j, j + 2))) j++;
    groups.push([i, j]); i = j;
  }
  const last = groups[groups.length - 1];
  if (groups.length > 1 && last[0] === last[1]) {
    const end = low.slice(last[0]), before = low.slice(0, last[0]);
    const silentE = end === "e" && !/[^aeiouy]l$/.test(before);                                    // made, love (but ta-ble)
    const silentEd = end === "ed" && !/[td]$/.test(before);                                        // loved (but plant-ed)
    const silentEs = end === "es" && !/([sxz]|ch|sh|[cg]|[^aeiouy]l)$/.test(before);               // makes (but teach-es)
    if (silentE || silentEd || silentEs) groups.pop();
  }
  if (groups.length < 2) return [word];
  const cuts = [];
  for (let g = 0; g < groups.length - 1; g++) {
    const a = groups[g][1] + 1, b = groups[g + 1][0], mid = low.slice(a, b);
    if (mid.length <= 1) cuts.push(a);                               // ho-ly
    else if (/^[^aeiouy]+le/.test(mid + low.slice(b)) && b === low.length - 1) cuts.push(b - 2); // ap-ple, peo-ple
    else if (TOGETHER.test(mid)) cuts.push(/^(ck|sh|ch|th|ph)$/.test(mid) && /^(es|er|ed|ing)$/.test(low.slice(b)) ? b : a); // teach-es
    else { let k = 1; while (k < mid.length - 1 && !TOGETHER.test(mid.slice(k))) k++; cuts.push(a + k); } // sis-ter, chil-dren
  }
  const parts = [];
  let from = 0;
  for (const c of [...cuts, w.length]) { if (c > from) parts.push(w.slice(from, c)); from = c; }
  parts[0] = pre + parts[0]; parts[parts.length - 1] += post;
  return parts;
}
/** A word without its marks and capitals: how splits are remembered. */
export const bare = (w) => String(w).toLowerCase().replace(/[^\p{L}'’]/gu, "");
/** Cut a word the way a remembered split says ("je-sus"), keeping its own capitals and marks. */
function applySplit(word, split) {
  const lens = split.split("-").map((x) => x.length), out = [];
  let i = word.search(/[\p{L}'’]/u), from = 0;
  lens.slice(0, -1).forEach((n) => { i += n; out.push(word.slice(from, i)); from = i; });
  return [...out, word.slice(from)];
}
/** Words → tokens, one a syllable: "Jesus loves" → ["Je-", "sus", "loves"]. Hyphens he types win; then what he taught it. */
export function toSyllables(text, splits = {}) {
  return String(text ?? "").trim().split(/\s+/).filter(Boolean).flatMap((w) => {
    let parts;
    if (/[\p{L}'’]-[\p{L}'’]/u.test(w)) parts = w.split("-").filter(Boolean);
    else if (Object.hasOwn(splits, bare(w)) && splits[bare(w)].replaceAll("-", "") === bare(w)) parts = applySplit(w, splits[bare(w)]);
    else parts = guessSplit(w);
    // "-", "_" and "~" mean something in the saved words, so they never come from what he types
    parts = parts.map((p) => p.replace(/[-_~]/g, "")).filter(Boolean);
    return parts.map((p, i) => (i < parts.length - 1 ? `${p}-` : p));
  });
}
/** Every way words are divided in a list of hymns (Bell Tower's own), as splits. */
export function splitsFrom(hymns) {
  const out = {};
  for (const h of hymns) {
    if (h.lang && h.lang !== "en") continue;
    for (const l of [...(h.lines ?? []).map((x) => x.w), ...(h.verses ?? []).flat().map((v) => (typeof v === "string" ? v : v?.w))]) {
      if (!l) continue;
      let cur = [];
      for (const tok of l.split(/\s+/)) {
        if (tok === "_") continue;
        cur.push(bare(tok));
        if (!tok.endsWith("-")) { if (cur.every(Boolean) && !tok.includes("~")) out[cur.join("")] ??= cur.join("-"); cur = []; }
      }
    }
  }
  return out;
}
/** The line's words as he'd type them: "Jesus loves". */
export const plainWords = (line) => line.notes.filter((n) => n.s && n.s !== "_").map((n) => (n.s.endsWith("-") ? n.s.slice(0, -1) : `${n.s} `)).join("").trim();

// ───────── making and changing lines ─────────
export const emptyLine = (who = "echo") => ({ who, notes: [] });
export const newPart = (name, who) => ({ id: uid(), name, lines: [emptyLine(who)] });
export const newSong = () => ({ id: `song-${uid()}`, title: "", bpm: 96, pads: [...PRESETS[1].pads], season: "", live: false, key: "C", beats: 4, parts: [newPart("Chorus")] });
/** Put words on a line: they go on its notes in order; words left over wait for a note ("?"), notes left over wait for a word. */
export function setWords(line, tokens) {
  const left = [...tokens], out = [];
  let lastSpot = -1;
  line.notes.forEach((n, i) => { if (n.d !== null && n.s !== "_") lastSpot = i; });
  line.notes.forEach((n, i) => {
    if (n.d === null || n.s === "_") { out.push({ ...n }); return; } // rests and held notes stay where they are
    if (left.length) out.push({ ...n, s: left.shift() });
    else if (n.d !== "?") out.push({ ...n, s: "" });
    if (i === lastSpot) while (left.length) out.push({ d: "?", b: 1, s: left.shift() }); // before a rest at the end
  });
  while (left.length) out.push({ d: "?", b: 1, s: left.shift() });
  const l = { ...line, notes: out };
  delete l.eb;
  return l;
}
/** The three ways to repeat: "same" (all of it), "tune" (new words to the same tune), "words" (a new tune to the same words). */
export function again(line, how = "same") {
  const l = copy(line);
  if (how === "tune") l.notes = l.notes.filter((n) => n.d !== "?").map((n) => ({ ...n, s: n.d === null || n.s === "_" ? "_" : "" }));
  if (how === "words") { l.notes = l.notes.filter((n) => n.d !== null && n.s && n.s !== "_").map((n) => ({ d: "?", b: 1, s: n.s })); delete l.eb; }
  return l;
}
export const againPart = (part, how) => ({ id: uid(), name: how === "tune" ? "Verse" : part.name, lines: part.lines.map((l) => again(l, how)) });
/**
 * Paste copied notes into a line. how: "same" puts them in at `at`; "tune" lays the notes over the words from `at` on;
 * "words" lays the words over the notes from `at` on. Anything that runs past the end is added there.
 */
export function paste(line, at, clip, how = "same") {
  const l = copy(line), c = copy(clip);
  delete l.eb;
  if (how === "same") { l.notes.splice(at, 0, ...c); return l; }
  if (how === "tune") {
    let i = at;
    for (const n of c.filter((x) => x.d !== "?")) {
      const here = l.notes[i];
      if (n.d === null || n.s === "_") { // a rest or a held note comes along with the tune
        if (here && (here.d === null || here.s === "_") && (here.d === null) === (n.d === null)) l.notes[i] = { ...n, s: "_" };
        else l.notes.splice(i, 0, { ...n, s: "_" });
      } else {
        while (l.notes[i] && l.notes[i].d === null) i++;
        l.notes[i] = { d: n.d, b: n.b, s: l.notes[i]?.s ?? "", ...(n.c ? { c: n.c } : {}) };
      }
      i++;
    }
    return l;
  }
  let i = at;
  for (const s of c.map((x) => x.s).filter((x) => x && x !== "_")) {
    while (l.notes[i] && (l.notes[i].d === null || l.notes[i].s === "_")) i++;
    l.notes[i] = { d: "?", b: 1, ...l.notes[i], s };
    i++;
  }
  return l;
}
/** The nearest note he's allowed (a tie goes down). */
export const nearest = (pads, d) => pads.reduce((a, p) => (Math.abs(semis(p) - semis(d)) < Math.abs(semis(a) - semis(d)) ? p : a), pads[0]);
/** Move every note that isn't allowed to the nearest one that is. */
export function fitToPads(song) {
  const s = copy(song);
  for (const p of s.parts) for (const l of p.lines ?? []) for (const n of l.notes) if (isNote(n)) n.d = nearest(s.pads, n.d);
  return s;
}
export const offPads = (song) => song.parts.flatMap((p) => p.lines ?? []).flatMap((l) => l.notes).filter((n) => isNote(n) && !song.pads.includes(n.d)).length;
/** The parts as sung, repeats filled in: [{ part, name, lines }]. */
export const sungParts = (song) => song.parts.map((p) => { const src = p.repeat ? song.parts.find((x) => x.id === p.repeat && x.lines) : p; return { part: p, name: src?.name ?? "", lines: src?.lines ?? [] }; });
/** What each line sounds like: who sings, an octave lower or not, and its notes ([{ low, turn, notes }]). An echo is two. */
export function turnsOf(line) {
  if (line.who !== "echo") return [{ turn: line.who === "all" ? "" : line.who, notes: line.notes }];
  const back = line.eb && line.notes.length ? [...line.notes.slice(0, -1), { ...last(line.notes), b: line.eb }] : line.notes;
  return [{ turn: "call", notes: line.notes }, { turn: "echo", notes: back }];
}

// ───────── checking, and the sing-along ─────────
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const okLen = (b) => Number.isFinite(b) && b >= 0.25 && b <= 8 && Number.isInteger(b * 4);
/** A chord we can read and move to another key ("G", "Dm7", "F/C"). */
export const okChord = (c) => typeof c === "string" && c.length <= 10 && !!parseChord(c);
const lineIsEmpty = (l) => !l.notes.length;

/** What still stops a song going on the site, in words he can act on: [] when it's ready. */
export function problems(song) {
  const out = [];
  if (!song.title.trim()) out.push("It needs a title.");
  let any = false;
  for (const p of song.parts) {
    if (p.repeat) continue;
    p.lines.forEach((l, i) => {
      if (lineIsEmpty(l)) return;
      any = true;
      const where = `${p.name}, line ${i + 1}`;
      const waiting = l.notes.filter((n) => n.d === "?").length, bareNotes = l.notes.filter((n) => isNote(n) && !n.s).length;
      const off = l.notes.filter((n) => isNote(n) && !song.pads.includes(n.d)).length;
      if (waiting) out.push(`${where}: ${waiting} ${waiting === 1 ? "syllable has" : "syllables have"} no note yet.`);
      if (bareNotes) out.push(`${where}: ${bareNotes} ${bareNotes === 1 ? "note has" : "notes have"} no word yet.`);
      if (off) out.push(`${where}: ${off} ${off === 1 ? "note isn't" : "notes aren't"} in this song's notes.`);
      if (!l.notes.some((n) => isNote(n))) { if (!waiting) out.push(`${where} is only a rest.`); }
      else if (l.notes.find((n) => n.d !== null).s === "_") out.push(`${where} starts by holding a word that isn't there.`);
    });
  }
  if (!any) out.push("It has no lines yet.");
  return out;
}
/** Gentle hints for kids and parents; they never stop him. */
export function hints(line) {
  const out = [], ns = line.notes.filter(isNote), beats = line.notes.reduce((a, n) => a + n.b, 0);
  if (line.who === "echo" && beats > 8) out.push("Long to echo: try two shorter lines.");
  for (let i = 1; i < ns.length; i++) if (Math.abs(semis(ns[i].d) - semis(ns[i - 1].d)) > 7) { out.push("Has a big jump."); break; }
  return out;
}

/** The saved document with only what belongs in it. */
export function cleanSongs(doc) {
  const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, n);
  const songs = [], seen = new Set();
  for (const x of Array.isArray(doc?.songs) ? doc.songs : []) {
    const id = /^[a-z0-9][a-z0-9-]{0,59}$/.test(String(x?.id ?? "")) ? x.id : null;
    if (!id || seen.has(id) || !Array.isArray(x.parts)) continue;
    seen.add(id);
    const pads = [...new Set((Array.isArray(x.pads) ? x.pads : []).filter((d) => Number.isInteger(d) && d >= LOW && d <= HIGH))].sort((a, b) => a - b).slice(0, MAX_PADS);
    const parts = x.parts.filter(isObj).slice(0, 20).map((p) => {
      const pid = str(p.id, 12) || uid();
      if (p.repeat) return { id: pid, repeat: str(p.repeat, 12) };
      const lines = (Array.isArray(p.lines) ? p.lines : []).filter(isObj).slice(0, MAX_LINES).map((l) => {
        const notes = (Array.isArray(l.notes) ? l.notes : []).filter(isObj).slice(0, MAX_NOTES).flatMap((n) => {
          const d = n.d === null || n.d === "?" ? n.d : Number.isInteger(n.d) && n.d >= LOW && n.d <= HIGH ? n.d : undefined;
          if (d === undefined) return [];
          const s = str(n.s, 40).replace(/[\s~]+/g, "");
          return [{ d, b: okLen(Number(n.b)) ? Number(n.b) : 1, s: d === null ? "_" : s, ...(d !== null && okChord(n.c) ? { c: n.c } : {}) }];
        });
        return { who: Object.hasOwn(WHO, l.who) ? l.who : "echo", notes, ...(okLen(Number(l.eb)) ? { eb: Number(l.eb) } : {}) };
      });
      return { id: pid, name: str(p.name, 30) || "Verse", lines };
    });
    songs.push({
      id, title: str(x.title, 80).trim(), bpm: Math.round(Math.max(50, Math.min(160, Number(x.bpm) || 96))), pads: pads.length >= 2 ? pads : [...PRESETS[1].pads],
      season: SEASONS.some(([s]) => s === x.season) ? x.season : "", live: x.live === true,
      key: KEYS.includes(x.key) ? x.key : "C", beats: x.beats === 3 ? 3 : 4,
      parts: parts.filter((p) => !p.repeat || parts.some((o) => o.id === p.repeat && !o.repeat)), saved: str(x.saved, 30),
    });
  }
  const splits = {};
  for (const [w, s] of Object.entries(isObj(doc?.splits) ? doc.splits : {}).slice(0, 3000)) if (typeof s === "string" && s.length < 60 && bare(w) === w && s.replaceAll("-", "") === w) splits[w] = s;
  return { songs, splits };
}
/** For the Studio's save: drafts may be unfinished, a song on the site may not. */
export function validateSongs(doc) {
  if (!isObj(doc) || !Array.isArray(doc.songs)) return { errors: ["That wasn't a list of songs."], warnings: [] };
  const clean = cleanSongs(doc);
  if (clean.songs.length !== doc.songs.length) return { errors: ["One of the songs couldn't be read, so nothing was saved."], warnings: [] };
  return { errors: clean.songs.filter((s) => s.live).flatMap((s) => problems(s).map((p) => `${s.title || "Untitled"}: ${p}`)), warnings: [] };
}

/** A song as Bell Tower's Songbook sings it (the shape of apps/belltower/public/js/hymns.js). */
export function toHymn(song) {
  const len = (b) => (b === 1 ? "" : `:${b}`);
  const lines = sungParts(song).flatMap(({ name, lines: ls }) => ls.filter((l) => l.notes.some(isNote)).flatMap((l, i) =>
    turnsOf(l).map(({ turn, notes }, t) => {
      const ns = notes.filter((n) => n.d !== "?");
      return {
        n: ns.map((n) => (n.d === null ? "-" : tokenOf(n.d)) + len(n.b)).join(" "),
        w: ns.map((n) => n.s || "_").join(" "),
        ...(turn ? { turn } : {}), ...(i === 0 && t === 0 && name ? { label: name } : {}),
      };
    })));
  const echo = lines.some((l) => l.turn);
  return {
    id: song.id, title: song.title || "My song", tune: (song.title || "My song").toUpperCase(), credit: "Words and music: Shalone Cason.",
    bpm: song.bpm, seasons: song.season ? [song.season] : null, songbook: true, own: true, ...(echo ? { catechism: true } : {}),
    shelf: song.season || (echo ? "echo" : "ours"), lines,
  };
}
// ───────── chords and the lead sheet ─────────
const SHIFT = { C: 0, D: 2, Eb: 3, E: 4, F: 5, G: 7, A: 9, Bb: 10 };
/** A chord kept in C, as it's called in the song's key; and back. */
export const chordIn = (c, key = "C") => transposeChord(c, SHIFT[key] ?? 0, "C");
export const chordFrom = (c, key = "C") => transposeChord(c, -(SHIFT[key] ?? 0), key);
const TONES = { C: [0, 2, 4], F: [3, 5, 0], G: [4, 6, 1], Am: [5, 0, 2] };
/** A first guess at a line's chords: one a bar, the easy chord that shares the most with the tune; an ending on do goes home to C. */
export function suggestChords(line, beats = 4) {
  const l = copy(line), bars = [];
  let t = 0;
  l.notes.forEach((n, i) => { delete n.c; const k = Math.floor(t / beats); if (isNote(n)) (bars[k] ??= []).push({ n, i, strong: (t % beats) === 0 }); t += n.b; });
  let before = "";
  const full = bars.filter(Boolean);
  full.forEach((bar, k) => {
    const end = last(bar).n, score = (c) => bar.reduce((a, { n, strong }) => a + (TONES[c].includes(mod(n.d)) ? n.b + (strong ? 1 : 0) : 0), 0) + (c === "C" ? 0.6 : c === "Am" ? -0.4 : 0) + (k === full.length - 1 && mod(end.d) === 0 && c === "C" ? 2 : 0);
    const c = Object.keys(TONES).reduce((a, x) => (score(x) > score(a) ? x : a), "C");
    if (c !== before) bar[0].n.c = c;
    before = c;
  });
  return l;
}
/**
 * The song as a lead sheet for renderSheet (leadsheet.js): words with chords, and each part's tune in its key. An echo line
 * is written once, marked "echo". A part sung again is named, not written out; a part with a tune already shown keeps
 * just its words. A line that doesn't fill its last bar gets a rest, unless the next line finishes the bar.
 */
export function toLeadSheet(song) {
  const key = SHIFT[song.key] === undefined ? "C" : song.key, bar = (song.beats === 3 ? 3 : 4) * 4;
  const sung = song.parts.flatMap((p) => p.lines ?? []).flatMap((l) => l.notes).filter(isNote);
  const mean = sung.reduce((a, n) => a + semis(n.d), 60 * sung.length) / (sung.length || 1);
  const up = [SHIFT[key], SHIFT[key] - 12].reduce((a, x) => (Math.abs(mean + x - 69) < Math.abs(mean + a - 69) ? x : a)); // the octave that sits best on the staff
  const total = {}, count = {}, names = new Map(), sections = [], melodies = {}, tunes = new Set();
  for (const p of song.parts) if (p.lines) total[p.name] = (total[p.name] ?? 0) + 1;
  for (const p of song.parts) if (p.lines) { count[p.name] = (count[p.name] ?? 0) + 1; names.set(p.id, total[p.name] > 1 ? `${p.name} ${count[p.name]}` : p.name || "Song"); }
  for (const p of song.parts) {
    const name = names.get(p.repeat ?? p.id), kind = (name ?? "").toLowerCase().replace(/[\s\d]+$/, "") || "song";
    if (p.repeat) { if (name) sections.push({ name, kind, repeat: true, lines: [] }); continue; }
    const used = p.lines.map((l) => ({ who: l.who, notes: last(turnsOf(l)).notes.filter((n) => n.d !== "?") })).filter((l) => l.notes.some(isNote));
    if (!used.length) continue;
    const lines = [], mel = [];
    let t = 0;
    used.forEach((l, li) => {
      let text = "";
      const chords = [], sylls = [], noteChords = [];
      l.notes.forEach((n) => {
        const len = n.b * 4;
        if (n.d !== null) {
          const hold = !n.s || n.s === "_", more = n.s?.endsWith("-");
          if (n.c) { const chord = chordIn(n.c, key); chords.push({ at: hold ? text.trimEnd().length : text.length, chord }); noteChords.push([sylls.length, chord]); }
          sylls.push(hold ? { hold: true, text: "_" } : { text: more ? n.s.slice(0, -1) : n.s, end: !more });
          if (!hold) text += more ? n.s.slice(0, -1) : `${n.s} `;
          mel.push([60 + semis(n.d) + up, t, len]);
        }
        t += len;
      });
      lines.push({ type: "words", text: text.trim(), chords, sylls, noteChords, note: { echo: "echo", call: "leader", answer: "kids" }[l.who] ?? "" });
      const next = used[li + 1] ? used[li + 1].notes.reduce((a, n) => a + n.b * 4, 0) : 0;
      if (t % bar && (t + next) % bar) t = Math.ceil(t / bar) * bar;
    });
    sections.push({ name, kind, lines });
    const tune = JSON.stringify([mel, lines.map((x) => x.noteChords)]);
    if (!tunes.has(tune)) { tunes.add(tune); melodies[name] = mel; }
  }
  return { title: song.title || "My song", credit: "Words and music by Shalone Cason", key, meter: `${bar / 4}/4`, tempo: song.bpm, sheet: { meta: {}, sections }, melodies };
}
/** The lead sheet of a song on the site, or null. */
export function liveSheet(doc, id) { const s = cleanSongs(doc).songs.find((x) => x.id === id && x.live && !problems(x).length); return s ? toLeadSheet(s) : null; }

/** The songs on the site, ready to sing. */
export const liveHymns = (doc) => cleanSongs(doc).songs.filter((s) => s.live && !problems(s).length).map(toHymn);

/** One of his call-and-echo songs already in the Songbook, opened in the Song Maker (same id, so a save replaces it). */
export function fromHymn(h) {
  const parts = [];
  const read = (l) => {
    const words = l.w.trim().split(/\s+/);
    return l.n.trim().split(/\s+/).map((tok, i) => {
      const [n, b = "1"] = tok.split(":"), m = /^([a-z]+)([,']*)$/.exec(n);
      return { d: n === "-" ? null : NAMES.indexOf(m[1]) + 7 * (m[2][0] === "," ? -m[2].length : m[2].length), b: Number(b), s: words[i] ?? "" };
    });
  };
  for (let i = 0; i < h.lines.length; i++) {
    const l = h.lines[i], next = h.lines[i + 1], notes = read(l);
    if (l.label || !parts.length) parts.push({ id: uid(), name: l.label ?? "Verse", lines: [] });
    const line = { who: l.turn === "call" ? "call" : l.turn ? "answer" : "all", notes };
    if (l.turn === "call" && next?.turn === "echo" && next.w === l.w) {
      line.who = "echo"; i++;
      const eb = last(read(next)).b;
      if (eb !== last(notes).b) line.eb = eb;
    }
    last(parts).lines.push(line);
  }
  const used = [...new Set(parts.flatMap((p) => p.lines).flatMap((l) => l.notes).filter(isNote).map((n) => n.d))].sort((a, b) => a - b);
  return { id: h.id, title: h.title, bpm: h.bpm, pads: used.slice(0, MAX_PADS), season: h.seasons?.[0] ?? "", live: false, parts };
}

// ───────── tapping it in, a keyboard, MIDI files ─────────
/** What he played, in beats ([{ d, at, len }]), as tidy notes on a half-beat grid; a wait of a beat or more is a rest. */
export function tidyTaps(taps, grid = 0.5) {
  const q = (x) => Math.round(x / grid) * grid;
  const ns = [...taps].sort((a, b) => a.at - b.at).map((t) => ({ d: t.d, on: q(t.at), off: Math.max(q(t.at) + grid, q(t.at + t.len)) }));
  const kept = ns.filter((n, i) => i === 0 || n.on > ns[i - 1].on), out = []; // two at once: the first
  kept.forEach((n, i) => {
    const next = kept[i + 1];
    let len = Math.min(8, n.off - n.on), gap = 0;
    if (next) { const room = next.on - n.on; gap = room - Math.min(len, room); len = Math.min(len, room); if (gap < 1) { len = Math.min(8, len + gap); gap = 0; } }
    out.push({ d: n.d, b: len, s: "" });
    for (; gap > 0; gap -= 8) out.push({ d: null, b: Math.min(8, gap), s: "_" });
  });
  return out;
}
/** Lay played notes over a line's words, from its start: each note takes the next syllable. */
export function layTaps(line, notes) {
  const words = line.notes.map((n) => n.s).filter((s) => s && s !== "_");
  const old = line.notes.filter((n) => n.d !== null && n.s !== "_").map((n) => n.c); // chords stay on their syllables
  let i = 0;
  return setWords({ ...line, notes: notes.map((n) => { const c = isNote(n) ? old[i++] : undefined; return c ? { ...n, c } : n; }) }, words);
}
/** A piano key → the nearest allowed note. Middle C is do. */
export function keyToPad(midi, pads) {
  const s = midi - 60;
  return pads.reduce((a, p) => {
    const dist = (x) => { const k = Math.abs((((s - semis(x)) % 12) + 12) % 12); return Math.min(k, 12 - k) * 100 + Math.abs(s - semis(x)); };
    return dist(p) < dist(a) ? p : a;
  }, pads[0]);
}
/**
 * A melody from a MIDI file ([[pitch, startTick, lengthTicks]], leadsheet.js readMidi) as lines on the allowed notes.
 * It finds the key that fits best, moves what doesn't fit to the nearest note (`moved` counts them), starts a new line
 * at a rest or after two bars, and folds a line sung twice in a row into one echo line.
 */
export function linesFromMidi(notes, ppq, pads) {
  const mel = [...notes].sort((a, b) => a[1] - b[1] || b[0] - a[0]).filter((n, i, all) => i === 0 || n[1] !== all[i - 1][1]);
  if (!mel.length) return { lines: [], moved: 0 };
  let best = null;
  for (let tonic = 36; tonic <= 84; tonic++) { // which pitch is do
    let off = 0, far = 0;
    for (const [p] of mel) { const d = Math.min(...pads.map((x) => Math.abs(p - tonic - semis(x)))); if (d) off++; far += d; }
    const score = off * 3 + far + (last(mel)[0] === tonic ? -1 : 0); // songs like to end on do
    if (!best || score < best.score) best = { tonic, off, score };
  }
  const bar0 = Math.floor(mel[0][1] / ppq / 4) * 4;
  const taps = mel.map(([p, on, len]) => ({ d: pads.reduce((a, x) => (Math.abs(p - best.tonic - semis(x)) < Math.abs(p - best.tonic - semis(a)) ? x : a), pads[0]), at: on / ppq - bar0, len: len / ppq }));
  const lines = [];
  let cur = [], start = 0;
  const flush = () => { if (cur.length) lines.push({ who: "all", notes: tidyTaps(cur.map((t) => ({ ...t, at: t.at - cur[0].at }))).slice(0, MAX_NOTES) }); cur = []; };
  for (const t of taps) {
    const prev = last(cur);
    if (prev && (t.at - (prev.at + prev.len) >= 0.9 || t.at - start >= 7.9)) flush();
    if (!cur.length) start = Math.floor((t.at + 0.1) / 4) * 4;
    cur.push(t);
  }
  flush();
  const tune = (l) => l.notes.map((n) => n.d).join(" "), out = [];
  for (let i = 0; i < lines.length && out.length < MAX_LINES; i++) {
    const ns = lines[i].notes, half = ns.length / 2; // two bars that are one bar and its echo
    if (half >= 2 && Number.isInteger(half) && ns.slice(0, half).every((n, k) => n.d === ns[half + k].d && (k === half - 1 || n.b === ns[half + k].b))) { out.push({ who: "echo", notes: ns.slice(0, half) }); continue; }
    if (lines[i + 1] && tune(lines[i]) === tune(lines[i + 1])) { out.push({ ...lines[i], who: "echo" }); i++; } else out.push(lines[i]);
  }
  return { lines: out, moved: best.off };
}
/** The song as a MIDI file with its words, to open in Logic. Do is middle C; the leader sings an octave lower. */
export function toMidi(song) {
  const enc = (s) => [...new TextEncoder().encode(s)], T = 480;
  const vlq = (n) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
  const meta = (t, bytes) => [0xff, t, ...vlq(bytes.length), ...bytes], us = Math.round(6e7 / song.bpm);
  const tr = [0, ...meta(3, enc(song.title || "My song")), 0, ...meta(0x51, [us >> 16, (us >> 8) & 255, us & 255])];
  let wait = 0;
  for (const { lines } of sungParts(song)) for (const l of lines) for (const { turn, notes } of turnsOf(l)) for (const n of notes) {
    if (n.d === "?") continue;
    const len = Math.round(n.b * T);
    if (n.d === null) { wait += len; continue; }
    const p = 60 + semis(n.d) - (turn === "call" ? 12 : 0);
    if (n.s && n.s !== "_") { tr.push(...vlq(wait), ...meta(5, enc(n.s))); wait = 0; }
    tr.push(...vlq(wait), 0x90, p, 90, ...vlq(len), 0x80, p, 0); wait = 0;
  }
  tr.push(0, ...meta(0x2f, []));
  const u32 = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255];
  return new Uint8Array([...enc("MThd"), ...u32(6), 0, 0, 0, 1, T >> 8, T & 255, ...enc("MTrk"), ...u32(tr.length), ...tr]);
}
