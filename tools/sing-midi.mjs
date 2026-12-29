// Writes one hymn's verse 1 as a MIDI file with the words on the notes, for trying a singing voice on it
// (docs/wip/sing-shelf.md). Singing programs open such a file and sing it.
//   node tools/sing-midi.mjs holy-full out.mid [--hold=-] [--openutau] [--octave=-1]
// The tune sounds in the key its source prints (key in hymns.js), or in C when none is recorded.
// --hold: what to write on a note that holds the syllable before ("_" in hymns.js). Programs differ: "-" or "+".
// --openutau: words the way OpenUtau's phonemizers read them: the whole word on its first note, "+" on each note that
// takes the word's next syllable, "+~" on a held note.
import { writeFileSync } from "node:fs";
import { HYMNS, syllables, wordsOf } from "../apps/belltower/public/js/hymns.js";
import { parseLine, semisOfNote } from "../apps/belltower/public/js/notes.js";

const [id, out = `${id}.mid`, ...flags] = process.argv.slice(2);
const hold = (flags.find((f) => f.startsWith("--hold=")) ?? "--hold=-").slice(7);
const openutau = flags.includes("--openutau");
const clean = (t) => t.replace(/~/g, " ").replace(/[.,;:!?…“”"]/g, "");
const hymn = HYMNS.find((h) => h.id === id);
if (!hymn) { console.error(`No hymn "${id}". Try: ${HYMNS.map((h) => h.id).join(", ")}`); process.exit(1); }

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "D" → 62, "Bb" → 58, "G" → 55: do near middle C, so a tune stays in a comfortable range. */
function tonicOf(key = "C") {
  let pc = PC[key[0]] + (key[1] === "#" ? 1 : key[1] === "b" ? -1 : 0);
  if (pc > 6) pc -= 12;
  return 60 + pc;
}
// --octave=-1: the whole tune an octave lower, for a low voice.
const octave = Number((flags.find((f) => f.startsWith("--octave=")) ?? "--octave=0").slice(9)) || 0;
const tonic = tonicOf(hymn.key) + 12 * octave;
const TICKS = 480;

/** A MIDI variable-length number. */
const vlq = (n) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
const meta = (type, bytes) => [0xff, type, ...vlq(bytes.length), ...bytes];
const text = (s) => [...Buffer.from(s, "utf8")];

const usPerBeat = Math.round(60e6 / hymn.bpm);
const track = [0, ...meta(0x03, text(hymn.title)), 0, ...meta(0x51, [usPerBeat >> 16, (usPerBeat >> 8) & 255, usPerBeat & 255])];
let wait = 0; // ticks of rest before the next note
const words = [];
for (const line of hymn.lines) {
  if (!line.w) throw new Error(`"${id}" has a line without words on its notes`);
  const notes = parseLine(line.n);
  const syl = line.w.trim().split(/\s+/);
  const parts = syllables(line), whole = wordsOf(line);
  let i = 0;
  for (const note of notes) {
    const { d, beats } = note;
    const len = Math.round(beats * TICKS);
    if (d === null) { wait += len; i++; continue; } // a rest has its own "_" in the words
    const raw = syl[i] ?? "", part = parts[i];
    i++;
    const word = openutau
      ? (raw === "_" ? "+~" : part?.start ? clean(whole[part.word].text) : "+")
      : raw === "_" ? hold : clean(raw);
    const pitch = tonic + semisOfNote(note);
    track.push(...vlq(wait), ...meta(0x05, text(word)), 0, 0x90, pitch, 90, ...vlq(len), 0x80, pitch, 0);
    wait = 0;
    words.push(word);
  }
  if (i !== syl.length) throw new Error(`"${id}": ${syl.length} syllables for ${i} notes in "${line.w}"`);
}
track.push(0, ...meta(0x2f, []));

const u32 = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255];
const file = [...text("MThd"), ...u32(6), 0, 0, 0, 1, TICKS >> 8, TICKS & 255, ...text("MTrk"), ...u32(track.length), ...track];
writeFileSync(out, Buffer.from(file));
console.log(`${out}: ${hymn.title}, verse 1, ${words.length} notes, do = MIDI ${tonic} (${hymn.key ?? "C"}), ${hymn.bpm} bpm`);
console.log(words.join(" "));
