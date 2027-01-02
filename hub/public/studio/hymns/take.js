// The Studio's Hymns page, the parts with no page in them: what the guide plays (a count-in, then the tune), and
// turning what the microphone heard into the recording that is saved (cut to the hymn, evened out, a WAV file).
// A recording is one take of every verse, sung along with the guide, so the Songbook can line it up with its notes:
// `lead` is how many seconds into the recording the first note comes.

/** Beats counted in before the first note. */
export const COUNT_IN = 4;
/** The saved recording: one channel at this many samples a second (small enough to load quickly, clear for a voice). */
export const SAVE_RATE = 32000;
/** Seconds of the recording kept before the first note (a breath), and after the last. */
export const BEFORE = 0.6, AFTER = 1.2;

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const STEPS = [0, 2, 4, 5, 7, 9, 11];
/** Half steps above do for a note's place in the scale (0 = do, 7 = high do, -1 = low ti). */
export const semisOf = (d) => Math.floor(d / 7) * 12 + STEPS[((d % 7) + 7) % 7];
/** How high do sounds (Hz) in the key the hymn's source prints ("D", "Bb"; C when none), `octave` octaves up or down. */
export function tonicHz(key = "C", octave = 0) {
  let pc = (PC[String(key)[0]] ?? 0) + (key?.[1] === "#" ? 1 : key?.[1] === "b" ? -1 : 0);
  if (pc > 6) pc -= 12;
  return 261.6256 * 2 ** (pc / 12 + octave);
}

/**
 * What the guide plays, in seconds from its start: `ticks` (the count-in, then one on every beat when `click`, but never in a free chant),
 * `tones` (the tune's notes when `tune`), `lead` (when the first note comes) and `total` (when the last note ends).
 * track: the Songbook's buildTrack(hymn, 1, lang), every verse at the hymn's own speed.
 */
export function guidePlan(track, hymn, { click = true, tune = true, octave = 0, countIn = true } = {}) {
  const beat = track.beatSec, lead = countIn ? COUNT_IN * beat : 0, do0 = tonicHz(hymn?.key, octave);
  const ticks = [];
  if (countIn) for (let b = 0; b < COUNT_IN; b++) ticks.push({ t: b * beat, accent: b === 0, count: b + 1 });
  if (click && !track.free) for (let t = 0; t < track.totalSec - 1e-6; t += beat) ticks.push({ t: lead + t, accent: false });
  const tones = tune ? track.events.filter((e) => e.d != null).map((e) => ({ t: lead + e.t0, dur: (e.t1 - e.t0) * 0.95, hz: do0 * 2 ** ((semisOf(e.d) + (e.sharp ? 1 : 0)) / 12) })) : [];
  return { ticks, tones, lead, total: lead + track.totalSec };
}

/** When each line is sung, in track seconds: [{ line, verse, t0, t1 }] in order. */
export function lineTimes(track) {
  const out = [];
  for (const e of track.events) {
    const last = out[out.length - 1];
    if (last && last.line === e.line) last.t1 = e.t1;
    else out.push({ line: e.line, verse: e.verse, t0: e.t0, t1: e.t1 });
  }
  return out;
}

/** Several channels as one. */
export function mixMono(channels) {
  if (channels.length === 1) return channels[0];
  const out = new Float32Array(channels[0].length);
  for (const c of channels) for (let i = 0; i < out.length; i++) out[i] += c[i] / channels.length;
  return out;
}

/**
 * Cut a take down to the hymn and even out its loudness. pcm: what was recorded; lead: seconds in it before the
 * first note; total: how long the tune is. Returns { pcm, lead } (the new lead, after the cut), or throws in words
 * he can read when nothing was heard.
 */
export function cutTake(pcm, rate, lead, total) {
  const a = Math.max(0, Math.round((lead - BEFORE) * rate)), b = Math.min(pcm.length, Math.round((lead + total + AFTER) * rate));
  if (b - a < rate) throw new Error("That take is too short to be a hymn.");
  const out = pcm.slice(a, b);
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.01) throw new Error("I didn't hear anything. Is the microphone allowed, and the right one picked?");
  const g = 0.93 / peak, fade = Math.round(rate * 0.02);
  for (let i = 0; i < out.length; i++) out[i] *= g * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return { pcm: out, lead: Math.round((lead - a / rate) * 1000) / 1000 };
}

/** One channel of sound as a 16-bit WAV file (bytes). */
export function encodeWav(pcm, rate) {
  const bytes = new Uint8Array(44 + pcm.length * 2), v = new DataView(bytes.buffer);
  const str = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, pcm[i])) * 32767), true);
  return bytes;
}

/**
 * Where the first note is in a fresh take, in seconds: the guide began `guideAt` on the page's sound clock, the
 * recording began `recAt` on the same clock, and sound takes `latency` to go out to the ears and come back in.
 */
export const takeLead = ({ guideAt, recAt, lead, latency = 0 }) => Math.max(0, guideAt - recAt + lead + latency);
