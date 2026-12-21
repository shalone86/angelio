// Read Together's saved state for one kid (the key "readtogether:v1" is a kid key: it moves and syncs with the kid)
// and how a session is picked. Pure functions, no page in here (tests: hub/test/read-together.test.js).
//
//   { level: 0 (not picked) | 1-9, size: 0-5 (text size), roomy: true (extra line spacing), one: false (a sentence at a time),
//     finger: false (the reading finger), done: { passageId: "YYYY-MM-DD" },
//     words: { word: { n: times it was tapped, ok: readings since without a tap, last: "YYYY-MM-DD" } } }
// A word comes back in later readings until it has been read 3 times without a tap, then it's learned and forgotten.

import { MAX_LEVEL } from "../js/fluency-words.js";
import { dateKey } from "../js/today.js";

export const KEY = "readtogether:v1";
export const SIZES = 6, LEARNED_AFTER = 3, SESSION_LENGTH = 5;
export const defaultState = () => ({ level: 0, size: 3, roomy: true, one: false, finger: false, done: {}, words: {} });

const today = (d = new Date()) => dateKey(d); // the family's own day (not UTC: an evening reading is still today), same YYYY-MM-DD as before
const int = (v, lo, hi, dflt) => (Number.isInteger(v) && v >= lo && v <= hi ? v : dflt);

/** Anything stored, made safe: unknown fields dropped, numbers in range. */
export function cleanState(raw) {
  const d = defaultState();
  if (!raw || typeof raw !== "object") return d;
  const words = {}, done = {};
  for (const [w, v] of Object.entries(raw.words && typeof raw.words === "object" ? raw.words : {}).slice(0, 400)) {
    if (!/^[a-z]+(?:'[a-z]+)*$/.test(w) || !v || typeof v !== "object") continue;
    words[w] = { n: int(v.n, 1, 999, 1), ok: int(v.ok, 0, 99, 0), last: /^\d{4}-\d\d-\d\d$/.test(v.last) ? v.last : "" };
  }
  for (const [id, day] of Object.entries(raw.done && typeof raw.done === "object" ? raw.done : {}).slice(0, 1000)) if (/^[a-z0-9-]{1,60}$/.test(id) && /^\d{4}-\d\d-\d\d$/.test(day)) done[id] = day;
  return { level: int(raw.level, 0, MAX_LEVEL, 0), size: int(raw.size, 0, SIZES - 1, d.size), roomy: raw.roomy !== false, one: raw.one === true, finger: raw.finger === true, done, words };
}
export function loadState(store) {
  try { return cleanState(JSON.parse(store.getItem(KEY))); } catch { return defaultState(); }
}
export function saveState(store, st) {
  try { store.setItem(KEY, JSON.stringify(st)); return true; } catch { return false; }
}

/** The words still coming back: tapped and not yet read cleanly 3 times. */
export const dueWords = (st) => Object.entries(st.words).filter(([, v]) => v.ok < LEARNED_AFTER).sort((a, b) => (b[1].last > a[1].last ? 1 : -1)).map(([w]) => w);

const wordsIn = (p) => new Set(p.pages.join(" ").toLowerCase().replace(/[’‘]/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) ?? []);
const kindOf = (p) => (p.pages.length > 1 ? "story" : (p.pages[0].match(/[.!?]+(\s|$)/g) ?? []).length > 1 ? "paragraph" : "sentence");

/**
 * The readings for one sitting: a sentence, a paragraph, a story, a paragraph, a sentence. Passages with words that
 * were stuck before come first; ones read recently come last; the rest is random.
 */
export function pickSession(passages, st, level, rand = Math.random, count = SESSION_LENGTH) {
  const pool = passages.filter((p) => p.level === level);
  if (!pool.length) return [];
  const due = new Set(dueWords(st));
  const score = (p) => {
    let s = rand();
    const hit = [...wordsIn(p)].filter((w) => due.has(w)).length;
    s += Math.min(hit, 3) * 2;
    const day = st.done[p.id];
    if (day) s -= 3 + Math.max(0, 2 - (Date.parse(today()) - Date.parse(day)) / 864e5 / 7); // read lately: later
    return s;
  };
  const scored = pool.map((p) => ({ p, s: score(p), k: kindOf(p) })).sort((a, b) => b.s - a.s);
  const pattern = ["sentence", "paragraph", "story", "paragraph", "sentence"].slice(0, count), out = [];
  for (const kind of pattern) {
    const i = scored.findIndex((x) => x.k === kind && !out.includes(x.p)) >= 0 ? scored.findIndex((x) => x.k === kind && !out.includes(x.p)) : scored.findIndex((x) => !out.includes(x.p));
    if (i >= 0) out.push(scored[i].p);
  }
  return out;
}

/**
 * After a reading: tapped words get a tap counted (and start coming back); words that were stuck before and weren't
 * tapped this time get a clean read; after 3 they're learned. `complete` false (finished early) only counts taps.
 */
export function recordReading(st, passage, tapped, { complete = true, now = new Date() } = {}) {
  const day = today(now), words = { ...st.words };
  for (const w of wordsIn(passage)) {
    if (tapped.has(w)) words[w] = { n: (words[w]?.n ?? 0) + 1, ok: 0, last: day };
    else if (words[w] && complete) {
      const ok = words[w].ok + 1;
      if (ok >= LEARNED_AFTER) delete words[w]; else words[w] = { ...words[w], ok };
    }
  }
  const done = complete ? { ...st.done, [passage.id]: day } : st.done;
  return { ...st, words, done };
}

/** A gentle hint for the end of a sitting: { to: level, text } or null. */
export function advice(level, readWords, tappedCount) {
  if (readWords < 20) return null;
  const rate = tappedCount / readWords;
  if (rate > 0.2 && level > 1) return { to: level - 1, text: "That was a stretch. An easier level may feel better." };
  if (tappedCount === 0 && level < MAX_LEVEL) return { to: level + 1, text: "Smooth reading! Ready to try the next level?" };
  return null;
}
