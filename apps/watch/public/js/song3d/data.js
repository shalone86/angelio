// Copy of Angelio's hub/public/js/song-data.js (the master): an animated song's data rules. Change the master, then copy it here (watch/test/song3d.test.js fails on a drift).
// Animated songs ("3D songs") for Watch & Sing: what a song's `player` data may hold, and the small pure helpers the
// player and the Studio share. This file is the master (hub/public/js/song-data.js); Watch & Sing has a tested copy
// (apps/watch/public/js/song3d/data.js). Pure: no DOM, no three.js.
//
//   song.player = {
//     audio?:      "media/audio/x.mp3"          the song's sound (else its "🎧 Song (audio)" download)
//     color:       "#ffd27a"                    the song's color (the stage is tinted with it)
//     bpm, offset, beats?: [seconds…], duration beat grid: found from the sound; `beats` wins over bpm + offset
//     sections?:   [{ at, scene, camera, color? }]   scene: stage | meadow | night | sky; camera: wide | close | left | right | high | orbit
//     lines?:      [{ text, at?, times?: [seconds per word] }]   his words, in order; `at` is when the line starts (a line
//                  with no `at` yet is kept for the Studio but not shown); `times` is optional (a sing-along)
//     characters?: [{ slug, move, x?, at? }]    his voxel characters (the .vox slug on his Drawings page) and how they dance
//   }
// Nothing is required to save (he can build it up step by step in the Studio), but the page only plays it once it has a
// tempo (`playable`) and the song has its audio; until then the song plays as a normal video. A bad part is dropped
// (and said, in `notes`), never an error, so one bad entry can't blank a song page.

export const SCENES = ["stage", "meadow", "night", "sky"];
export const CAMERAS = ["wide", "close", "left", "right", "high", "orbit"];
export const MOVES = ["hop", "sway", "bounce", "spin", "wave"];
export const SCENE_NAMES = { stage: "Stage", meadow: "Meadow", night: "Night sky", sky: "Rainbow sky" };
export const MOVE_NAMES = { hop: "Hop", sway: "Sway", bounce: "Bounce", spin: "Spin", wave: "Wave" };
export const DEFAULT_COLOR = "#ffd27a";
export const MAX_LINES = 400, MAX_CHARACTERS = 8, MAX_BEATS = 3000;

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const time = (v) => { const n = num(v); return n != null && n >= 0 && n < 3600 ? Math.round(n * 1000) / 1000 : null; };
const isMedia = (u) => typeof u === "string" && (/^media\/[\w./%() ,'&+-]+$/i.test(u) || /^https:\/\//.test(u));
const oneOf = (v, list, d) => (list.includes(v) ? v : d);

/** The words of a line, as they're split for lighting up ("Do not lie!" → ["Do", "not", "lie!"]). */
export const wordsOf = (text) => String(text ?? "").trim().split(/\s+/).filter(Boolean);

/** Can the page play it? It needs a tempo: found beats, or a bpm. */
export const playable = (p) => !!(p && (p.beats?.length || p.bpm != null));

/**
 * Clean whatever a song has as `player`. Returns { player, notes } (notes: what was dropped, in plain words), or
 * null when it isn't an object at all. Never throws.
 */
export function cleanPlayer(raw) {
  try {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const notes = [];
    const p = {};
    if (raw.audio != null && raw.audio !== "") { if (isMedia(raw.audio)) p.audio = raw.audio; else notes.push("The sound address doesn't look right, so the song's own audio is used."); }
    p.color = typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color.toLowerCase() : DEFAULT_COLOR;
    // The beat grid: found beats first, else bpm + offset.
    let beats = Array.isArray(raw.beats) ? raw.beats.map(time).filter((v) => v != null).slice(0, MAX_BEATS) : [];
    if (beats.length && (beats.length < 4 || beats.some((v, i) => i && v <= beats[i - 1]))) { beats = []; notes.push("The beat list was out of order, so it was ignored."); }
    const bpm = num(raw.bpm), offset = num(raw.offset) ?? 0;
    if (bpm != null && bpm >= 40 && bpm <= 240) { p.bpm = Math.round(bpm * 100) / 100; p.offset = Math.min(10, Math.max(0, Math.round(offset * 1000) / 1000)); }
    if (beats.length) p.beats = beats;
    const d = num(raw.duration);
    if (d != null && d > 0 && d < 3600) p.duration = Math.round(d * 10) / 10;
    // Sections.
    const sections = (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 100).flatMap((s) => {
      const at = time(s?.at);
      if (at == null) return [];
      const out = { at, scene: oneOf(s.scene, SCENES, "stage"), camera: oneOf(s.camera, CAMERAS, "wide") };
      if (typeof s.color === "string" && /^#[0-9a-f]{6}$/i.test(s.color)) out.color = s.color.toLowerCase();
      return [out];
    }).sort((a, b) => a.at - b.at);
    if (sections.length) p.sections = sections;
    // Lines of words: kept in the order given; a line with no start time yet is kept (the Studio is still timing it).
    const lines = (Array.isArray(raw.lines) ? raw.lines : []).slice(0, MAX_LINES).flatMap((l) => {
      const text = typeof l?.text === "string" ? l.text.replace(/\s+/g, " ").trim().slice(0, 200) : "";
      if (!text) return [];
      const out = { text }, at = time(l.at);
      if (at != null) {
        out.at = at;
        if (Array.isArray(l.times)) {
          const t = l.times.map(time);
          if (t.length === wordsOf(text).length && t.every((v, i) => v != null && (i ? v >= t[i - 1] : v >= at))) out.times = t;
        }
      }
      return [out];
    });
    if (lines.length) p.lines = lines;
    // Characters.
    const seen = new Set();
    const characters = (Array.isArray(raw.characters) ? raw.characters : []).flatMap((c) => {
      const slug = typeof c?.slug === "string" ? c.slug.trim() : "";
      if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug)) return [];
      const out = { slug, move: oneOf(c.move, MOVES, "hop") };
      const x = num(c.x), at = time(c.at);
      if (x != null && Math.abs(x) <= 12) out.x = Math.round(x * 100) / 100;
      if (at != null && at > 0) out.at = at;
      return [out];
    }).filter((c) => (seen.has(c.slug) ? false : seen.add(c.slug))).slice(0, MAX_CHARACTERS);
    if (characters.length) p.characters = characters;
    return { player: p, notes };
  } catch { return null; }
}

/** The beat grid as a list of seconds for a song of this length (found beats, else bpm + offset). */
export function beatList(p, duration = p.duration ?? 0) {
  if (p.beats?.length) return p.beats;
  const step = 60 / p.bpm, out = [];
  for (let t = p.offset ?? 0; t < duration + step && out.length < MAX_BEATS; t += step) out.push(Math.round(t * 1000) / 1000);
  return out;
}

/**
 * Where t is in the beat: { n: beat number (-1 before the first), frac: 0..1 since it, len: seconds of this beat }.
 * `beats` is a sorted list of seconds (from beatList); works before the first beat and after the last.
 */
export function beatAt(beats, t) {
  if (!beats.length) return { n: -1, frac: 0, len: 0.5 };
  if (t < beats[0]) { const len = beats[1] ? beats[1] - beats[0] : 0.5; return { n: -1, frac: Math.max(0, 1 + (t - beats[0]) / len), len }; }
  let lo = 0, hi = beats.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (beats[mid] <= t) lo = mid; else hi = mid - 1; }
  const len = lo + 1 < beats.length ? beats[lo + 1] - beats[lo] : lo ? beats[lo] - beats[lo - 1] : 0.5;
  return { n: lo, frac: Math.min(1, (t - beats[lo]) / len), len };
}

/** The section playing at t (the first one starts at 0): sections the player was given, else one every 16 beats, rotating. */
export function sectionsFor(p, beats = beatList(p)) {
  if (p.sections?.length) return p.sections[0].at > 0 ? [{ at: 0, scene: "stage", camera: "wide" }, ...p.sections] : p.sections;
  const SCENE_CYCLE = ["stage", "meadow", "sky", "night"], CAMERA_CYCLE = ["wide", "close", "right", "left", "high", "orbit"];
  const out = [];
  for (let i = 0; i * 16 < Math.max(beats.length, 16); i++) {
    const at = i === 0 ? 0 : beats[i * 16] ?? out[out.length - 1].at + 16 * 0.5;
    out.push({ at, scene: SCENE_CYCLE[i % SCENE_CYCLE.length], camera: CAMERA_CYCLE[i % CAMERA_CYCLE.length] });
  }
  return out;
}
export function sectionIndexAt(sections, t) {
  let k = 0;
  for (let i = 0; i < sections.length; i++) if (sections[i].at <= t) k = i; else break;
  return k;
}

/** The lines that have a start time, in time order: what the player shows. */
export const timedLines = (lines) => (lines ?? []).filter((l) => Number.isFinite(l?.at)).sort((a, b) => a.at - b.at);

/** The line being sung at t: its index, or -1 before the first line. A line stays up until the next one starts (or 8 s). */
export function lineIndexAt(lines, t) {
  let k = -1;
  for (let i = 0; i < (lines?.length ?? 0); i++) if (lines[i].at <= t) k = i; else break;
  if (k >= 0 && k + 1 >= lines.length && t - lines[k].at > 8) return -1;
  return k;
}

/** How many words of a line are lit at t: all of them if the line has no word times (it lights as one). */
export function litWords(line, t) {
  const n = wordsOf(line.text).length;
  if (!line.times) return t >= line.at ? n : 0;
  let c = 0;
  for (const w of line.times) if (w <= t) c++;
  return c;
}

/** "Tap the lines": the lines of pasted text, one per non-empty row. */
export const splitLines = (text) => String(text ?? "").split(/\r?\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);

/**
 * Lines of words from pasted text and the tap times so far (seconds, by line number). `old` is the lines he had: a line
 * whose words didn't change keeps its time, so fixing a typo never loses the timing.
 */
export function linesFromTaps(text, taps = [], old = []) {
  const was = new Map(old.map((l) => [l.text, l]));
  return splitLines(text).map((t, i) => {
    const at = Number.isFinite(taps[i]) ? Math.round(taps[i] * 1000) / 1000 : was.get(t)?.at;
    const l = { text: t };
    if (Number.isFinite(at)) { l.at = at; const keep = was.get(t); if (keep?.times && keep.at === at) l.times = keep.times; }
    return l;
  });
}

/** Seconds → "1:05". */
export const clock = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
