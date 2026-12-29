// Bell Tower's notes: one number per bell, counted in steps of the major scale from do (0).
// Below do: ti, = -1, la, = -2, sol, = -3. Above: do' = 7 … sol' = 11. The Carillon hangs all 15 (-3 … 11).
// Melodies are written as text: "do do mi:2 sol,:1.5 la:.5 - re'" (a number after ":" is how many beats; "-" is a rest).
// "fa#" is fa sung a half step up, where a printed chant asks for it: only the Songbook sings it (the tower has no such bell).
// Pure: no DOM, used by the game and by test/hymns.test.js.

export const NAMES = ["do", "re", "mi", "fa", "sol", "la", "ti"];
export const LOW = -3, HIGH = 11; // the Carillon's lowest and highest bell
const STEPS = [0, 2, 4, 5, 7, 9, 11]; // semitones of the major scale

const mod = (n, m) => ((n % m) + m) % m;
export const octaveOf = (d) => Math.floor(d / 7);
export const nameOf = (d) => NAMES[mod(d, 7)];
/** "sol," for -3, "do" for 0, "do'" for 7: how notes are written in hymns.js. */
export const tokenOf = (d) => nameOf(d) + (octaveOf(d) < 0 ? ",".repeat(-octaveOf(d)) : "'".repeat(octaveOf(d)));
/** Semitones above do. */
export const semis = (d) => octaveOf(d) * 12 + STEPS[mod(d, 7)];
/** Semitones above do of a parsed note, with its sharp. */
export const semisOfNote = (n) => semis(n.d) + (n.sharp ? 1 : 0);
/** The bell's pitch in Hz. do is middle C unless the tower is tuned elsewhere. */
export const freqOf = (d, tonic = 261.63) => tonic * 2 ** (semis(d) / 12);

/** Parse "sol," "do" "re'" into a number, or null when it isn't a note. */
export function parseNote(tok) {
  const m = /^(do|re|mi|fa|sol|la|ti)([,']*)$/.exec(tok);
  if (!m) return null;
  const marks = m[2];
  const oct = (marks.match(/'/g) ?? []).length - (marks.match(/,/g) ?? []).length;
  return NAMES.indexOf(m[1]) + oct * 7;
}

/** Parse a melody line into [{ d, beats }] (d is null for a rest; `sharp: true` on a note written "fa#"). Throws on anything it can't read. */
export function parseLine(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).map((tok) => {
    const [n, b = "1"] = tok.split(":");
    const beats = Number(b);
    if (!(beats > 0)) throw new Error(`Bad length in "${tok}"`);
    if (n === "-") return { d: null, beats };
    const sharp = n.endsWith("#"), d = parseNote(sharp ? n.slice(0, -1) : n);
    if (d === null) throw new Error(`Not a note: "${tok}"`);
    return sharp ? { d, beats, sharp } : { d, beats };
  });
}

// How the voice says a note's name (Dec 7, Shalone: "it should say: ray, me, fah, sol, la, tee, doe"). The screen
// keeps the written names; only what's spoken changes. sol, la and ut are already said right.
const SAY = { do: "doe", re: "ray", mi: "me", fa: "fah", ti: "tee" };
// "Why do we…" is the everyday word, not the note.
// A whole word only: "re" in "you're", "do" in "adore" or a hyphenated "re- ceive" stays as it is.
const NOTE_WORD = /(^|[^\p{L}'’-])(do(?!\s+(?:we|you|I|they|not|it|this|that)(?![\p{L}]))|re|mi|fa|ti)(?![\p{L}'’-])/giu; // (the char before is captured: no lookbehind, old Safari can't parse it)
/** The line as the voice should say it: "Ti wants to go up to do." → "Tee wants to go up to doe." */
export const sayNotes = (text) => String(text ?? "").replace(NOTE_WORD, (_, pre, w) => {
  const s = SAY[w.toLowerCase()];
  if (w === w.toUpperCase()) return pre + s.toUpperCase(); // "DO"
  return pre + (w[0] === w[0].toUpperCase() ? s[0].toUpperCase() + s.slice(1) : s); // "Do" → "Doe", "do" → "doe"
});

// Each name keeps one color in every octave, like a set of kids' handbells (red do … purple ti).
export const COLORS = ["#e5484d", "#f08a24", "#f2c230", "#3fae5a", "#2a9fd6", "#4b5fd1", "#9b4fd1"];
export const colorOf = (d) => COLORS[mod(d, 7)];

/** Where a note sits on the treble staff: 0 = bottom line (mi, E4), every step up is +1 (even numbers are lines). */
export const staffPos = (d) => d - 2;
/** The short ledger lines a note needs: below the staff (do sits on one) or above it. */
export function ledgers(d) {
  const p = staffPos(d), out = [];
  for (let q = -2; q >= p; q -= 2) out.push(q);
  for (let q = 10; q <= p; q += 2) out.push(q);
  return out;
}

/** The bells a melody needs, low to high. */
export const bellsOf = (notes) => [...new Set(notes.filter((n) => n.d !== null).map((n) => n.d))].sort((a, b) => a - b);
