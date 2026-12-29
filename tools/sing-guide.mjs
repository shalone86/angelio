// Writes the guide track for recording a hymn with a real voice (docs/wip/sing-shelf.md): a count-in, then the tune
// played plainly, every verse, at the hymn's own speed. Sing along with it in headphones and record only the voice,
// starting the recording where the guide starts; then `node tools/sung-add.mjs <hymn id> <your recording>`.
//   node tools/sing-guide.mjs holy-full guide.wav [--lang=en] [--octave=-1] [--no-click]
// The tune sounds in the key its source prints (key in hymns.js), or in C when none is recorded.
import { writeFileSync } from "node:fs";
import { HYMNS, versesOf, wordsOf } from "../apps/belltower/public/js/hymns.js";
import { buildTrack } from "../apps/belltower/public/js/songbook.js";
import { semisOfNote } from "../apps/belltower/public/js/notes.js";

/** Beats of count-in before the first note. tools/sung-add.mjs reads this for the recording's lead. */
export const COUNT_IN = 4;
export const leadOf = (hymn) => (COUNT_IN * 60) / hymn.bpm;
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** do near middle C, in the hymn's printed key: "D" → 62, "G" → 55. */
export function tonicOf(key = "C") {
  let pc = PC[key[0]] + (key[1] === "#" ? 1 : key[1] === "b" ? -1 : 0);
  if (pc > 6) pc -= 12;
  return 60 + pc;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [id, out = `${id}-guide.wav`, ...flags] = process.argv.slice(2);
  const flag = (name, d) => (flags.find((f) => f.startsWith(`--${name}=`)) ?? `--${name}=${d}`).slice(name.length + 3);
  const hymn = HYMNS.find((h) => h.id === id);
  if (!hymn) { console.error(`No hymn "${id}". Try: ${HYMNS.map((h) => h.id).join(", ")}`); process.exit(1); }
  const lang = flag("lang", "en"), click = !flags.includes("--no-click");
  const tonic = tonicOf(hymn.key) + 12 * (Number(flag("octave", 0)) || 0);
  const track = buildTrack(hymn, 1, lang);
  const beat = 60 / hymn.bpm, lead = leadOf(hymn), RATE = 44100;
  const pcm = new Float32Array(Math.ceil((lead + track.totalSec + 1.5) * RATE));
  const tone = (t0, dur, midi, vol) => {
    const f = 440 * 2 ** ((midi - 69) / 12), n = Math.floor(dur * RATE), a = Math.floor(t0 * RATE);
    for (let i = 0; i < n && a + i < pcm.length; i++) {
      const t = i / RATE, env = Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.06);
      pcm[a + i] += vol * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t));
    }
  };
  const tick = (t0, vol, f = 1500) => {
    const a = Math.floor(t0 * RATE);
    for (let i = 0; i < 0.03 * RATE && a + i < pcm.length; i++) pcm[a + i] += vol * Math.exp(-i / (0.006 * RATE)) * Math.sin((2 * Math.PI * f * i) / RATE);
  };
  for (let b = 0; b < COUNT_IN; b++) tick(b * beat, 0.5, b === 0 ? 2000 : 1500);
  if (click) for (let t = lead; t < lead + track.totalSec; t += beat) tick(t, 0.1);
  for (const e of track.events) if (e.d != null) tone(lead + e.t0, (e.t1 - e.t0) * 0.95, tonic + semisOfNote(e), 0.22);

  const buf = Buffer.alloc(44 + pcm.length * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + pcm.length * 2, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36);
  buf.writeUInt32LE(pcm.length * 2, 40);
  for (let i = 0; i < pcm.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, pcm[i])) * 32767), 44 + i * 2);
  writeFileSync(out, buf);
  console.log(`${out}: ${hymn.title} (${lang}), ${track.verses} verse(s), ${COUNT_IN} clicks then the tune; ${(lead + track.totalSec).toFixed(1)} s, do = MIDI ${tonic}, ${hymn.bpm} bpm`);
  console.log(`The first note comes ${lead.toFixed(2)} s in.${track.verses > 1 ? " Between verses: 2 beats of quiet." : ""}`);
  versesOf(hymn, lang).forEach((v, i) => { console.log(`\nVerse ${i + 1}`); for (const l of v) console.log(`  ${wordsOf(l).map((w) => w.text).join(" ")}`); });
}
