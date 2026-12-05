// Every sound in Bell Tower, made in code with Web Audio: no recordings, nothing to download, any pitch.
//   A church bell is a few fixed overtones (the hum an octave below, the prime, a minor third, a fifth, the nominal …),
//   each fading at its own speed, plus a short clang when the clapper strikes. The tower adds a little echo.
//   The Eastern choir's "ah" is a buzzy tone shaped by four filters at the "ah" vowel's resonances, a few voices wide.
//   The wooden board (semantron) is a short knock of filtered noise and a falling tone; the metronome a higher, shorter tock.
// Timing runs on the audio clock (now()), so taps line up even on slow tablets. Sounds off → everything is silent,
// and the clock still runs.
import { settings } from "./kit/store.js";
import { freqOf } from "./notes.js";

let ac = null, master = null, wet = null;
const t0 = performance.now();

export function ctx() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      master = ac.createGain();
      master.connect(comp).connect(ac.destination);
      wet = ac.createConvolver(); wet.buffer = tower(ac);
      const wg = ac.createGain(); wg.gain.value = 0.22;
      wet.connect(wg).connect(master);
    } catch { ac = null; }
  }
  if (ac?.state === "suspended") ac.resume?.();
  if (master) master.gain.value = settings().sounds ? 0.9 : 0;
  return ac;
}
/** Seconds on the audio clock (or the page clock when there's no audio). */
export const now = () => (ac ? ac.currentTime : (performance.now() - t0) / 1000);
/** How late sound reaches the ear after it's scheduled, to line taps up with what's heard. */
export const latency = () => (ac ? (ac.outputLatency || 0) + (ac.baseLatency || 0) : 0);
/** A tap's time on the audio clock, from its event (taps queued on a busy page keep their real time). */
export const eventTime = (e) => now() - Math.max(0, Math.min(0.2, (performance.now() - (e?.timeStamp ?? performance.now())) / 1000));

function tower(a) { // a short stone-room echo: noise fading over 1.6 s
  const len = Math.floor(a.sampleRate * 1.6), buf = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return buf;
}
const out = (node, dry = 1, echo = 0.6) => {
  const g = ac.createGain(); g.gain.value = dry; node.connect(g).connect(master);
  if (echo) { const e = ac.createGain(); e.gain.value = echo; node.connect(e).connect(wet); }
};
function partial(f, at, amp, dur, dest) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(amp, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(dest);
  o.start(at); o.stop(at + dur + 0.05);
}
function noiseBurst(at, { dur = 0.03, freq = 3000, q = 1, vol = 0.1, dest = null } = {}) {
  const len = Math.max(1, Math.ceil(ac.sampleRate * dur)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f).connect(g).connect(dest ?? master);
  s.start(at);
}

// A bell's overtones, as multiples of the note you hear (its "nominal"), with loudness and how long each rings.
const BELL = [[0.25, 0.22, 1.6], [0.5, 0.3, 1.25], [0.6, 0.16, 0.9], [0.75, 0.1, 0.7], [1, 0.55, 0.8], [1.25, 0.1, 0.4], [1.5, 0.08, 0.3], [2, 0.06, 0.22]];

/** Ring bell `d` (notes.js degree) at audio time `at` (default now). vol 1 = a full swing; 0.3 = the quiet "right bell" after a miss. */
export function ring(d, { at = null, vol = 1, tonic } = {}) {
  if (!ctx() || !settings().sounds) return;
  const f = freqOf(d, tonic), t = Math.max(at ?? 0, ac.currentTime) + 0.005;
  const len = Math.min(5, Math.max(1.3, 3.2 * Math.sqrt(440 / f)));
  const bus = ac.createGain(); bus.gain.value = 0.32 * vol;
  out(bus, 1, 0.7);
  for (const [k, a, l] of BELL) if (f * k < 9000) partial(f * k * (k === 0.25 ? 1.002 : 1), t, a, len * l, bus);
  noiseBurst(t, { dur: 0.025, freq: Math.min(6000, f * 4), q: 2, vol: 0.5, dest: bus });
}
/** Three bells at once (the Feast Peal): the bell, the one two above and the one four above (do-mi-sol on do). */
export function chord(d, opts = {}) { ring(d, opts); ring(d + 2, { ...opts, vol: (opts.vol ?? 1) * 0.45 }); ring(d + 4, { ...opts, vol: (opts.vol ?? 1) * 0.45 }); }

/** A soft wooden clonk: the gentle sound of a miss. */
export function clonk(at = null) {
  if (!ctx() || !settings().sounds) return;
  const t = Math.max(at ?? 0, ac.currentTime) + 0.005, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.12);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g); out(g, 1, 0.2); o.start(t); o.stop(t + 0.2);
  noiseBurst(t, { dur: 0.04, freq: 500, q: 1.2, vol: 0.12 });
}
/** The wooden board's knock (semantron). */
export function knock({ at = null, vol = 1 } = {}) {
  if (!ctx() || !settings().sounds) return;
  const t = Math.max(at ?? 0, ac.currentTime) + 0.005, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.08);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35 * vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(g); out(g, 1, 0.5); o.start(t); o.stop(t + 0.18);
  const bus = ac.createGain(); bus.gain.value = vol; out(bus, 1, 0.5);
  noiseBurst(t, { dur: 0.06, freq: 1100, q: 5, vol: 0.9, dest: bus });
  noiseBurst(t, { dur: 0.02, freq: 2600, q: 2, vol: 0.4, dest: bus });
}
/** A soft tick on the beat (the count-in). */
export function tick(at = null, accent = false) {
  if (!ctx() || !settings().sounds) return;
  noiseBurst(Math.max(at ?? 0, ac.currentTime) + 0.005, { dur: 0.02, freq: accent ? 2400 : 1800, q: 3, vol: accent ? 0.18 : 0.1 });
}

/** The metronome on every beat: a small, high wood block (higher and shorter than the board's knock, so they don't mix up). */
export function tock(at = null) {
  if (!ctx() || !settings().sounds) return;
  const t = Math.max(at ?? 0, ac.currentTime) + 0.005, o = ac.createOscillator(), g = ac.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(1150, t + 0.04);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(g); out(g, 1, 0.12); o.start(t); o.stop(t + 0.09);
  noiseBurst(t, { dur: 0.015, freq: 3200, q: 2, vol: 0.12 });
}

// The choir's "ah": the resonances of an "ah" (Hz, loudness).
const AH = [[800, 1], [1150, 0.5], [2900, 0.1], [3900, 0.02]];
/** One choir note from `at`, `dur` seconds long. Returns { lead(on) } to brighten it while a pad is held. */
export function sing(d, { at = null, dur = 1, vol = 1, tonic } = {}) {
  if (!ctx() || !settings().sounds) return { lead() {} };
  const f = freqOf(d, tonic), t = Math.max(at ?? 0, ac.currentTime) + 0.005, end = t + dur;
  const voice = ac.createGain(), bright = ac.createGain();
  voice.gain.setValueAtTime(0.0001, t);
  voice.gain.exponentialRampToValueAtTime(0.18 * vol, t + Math.min(0.12, dur / 3));
  voice.gain.setValueAtTime(0.18 * vol, Math.max(t + 0.13, end - 0.12));
  voice.gain.exponentialRampToValueAtTime(0.0001, end + 0.15);
  bright.gain.value = 0.55;
  voice.connect(bright); out(bright, 1, 0.9);
  const bank = ac.createGain(); bank.connect(voice);
  for (const [ff, a] of AH) {
    const bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = "bandpass"; bp.frequency.value = ff; bp.Q.value = ff < 1000 ? 6 : 9; g.gain.value = a * 2.2;
    bank.connect(bp).connect(g).connect(voice);
  }
  for (const cents of [-7, 0, 6]) {
    const o = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain();
    o.type = "sawtooth"; o.frequency.value = f * 2 ** (cents / 1200);
    vib.frequency.value = 5 + Math.random(); vg.gain.value = f * 0.006;
    vib.connect(vg).connect(o.frequency);
    o.connect(bank);
    o.start(t); vib.start(t); o.stop(end + 0.2); vib.stop(end + 0.2);
  }
  return { lead(on) { try { bright.gain.setTargetAtTime(on ? 1.15 : 0.55, ac.currentTime, 0.04); } catch { /* ended */ } } };
}
