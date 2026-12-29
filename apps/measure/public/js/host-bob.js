// The host bobs with what it says: a little hop on every syllable, still in the pauses, so it looks like it is talking to the child.
// The loudness of the recording is worked out once (the sound itself is played by kit/tts.js, untouched), and the picture follows the player's
// own clock, so slow and fast voices stay together. Pictures that hop have data-host (hostPic in js/things.js). Nothing moves for "reduce motion".
// Copied to js/host-bob.js in the apps that have hosts (tools/kit-sync.mjs).
import { watchVoice } from "./kit/tts.js";

const STEP = 0.01; // seconds between two looks at the loudness
/** The syllables of a recording: [{ t: seconds, s: 0.4 to 1, how strong }]. A syllable is a swell of the voice's middle tones, with a dip before the next. */
export function syllables(samples, rate) {
  const hop = Math.max(1, Math.round(rate * STEP)), n = Math.floor(samples.length / hop), a = Math.exp((-2 * Math.PI * 250) / rate), b = Math.exp((-2 * Math.PI * 2500) / rate);
  const loud = new Float32Array(n);
  let low = 0, mid = 0;
  for (let i = 0; i < n; i++) { // vowels are 250 to 2,500 Hz: hums and hisses count for less
    let sum = 0;
    for (let k = i * hop; k < (i + 1) * hop; k++) { low = a * low + (1 - a) * samples[k]; mid = b * mid + (1 - b) * (samples[k] - low); sum += mid * mid; }
    loud[i] = Math.sqrt(sum / hop);
  }
  const W = [0.06, 0.12, 0.2, 0.24, 0.2, 0.12, 0.06], v = loud.map((_, i) => W.reduce((s, w, k) => s + w * (loud[i + k - 3] ?? 0), 0)), top = v.reduce((m, x) => Math.max(m, x), 0);
  if (top < 1e-4) return [];
  const out = [];
  let dip = 0; // the quietest since the last syllable
  for (let i = 0; i < n; i++) {
    dip = Math.min(dip, v[i]);
    if (v[i] < top * 0.13 || v[i] < (v[i - 1] ?? 0) || v[i] <= (v[i + 1] ?? 0)) continue;
    const last = out[out.length - 1];
    if (last && (dip > 0.82 * Math.min(last.v, v[i]) || i - last.i < 10)) { if (v[i] > last.v) { last.i = i; last.v = v[i]; dip = v[i]; } continue; } // the same syllable, still swelling
    out.push({ i, v: v[i] }); dip = v[i];
  }
  return out.map((x) => ({ t: x.i * STEP, s: 0.4 + 0.6 * Math.sqrt(x.v / top) }));
}

const UP = 0.08, DOWN = 0.15; // a hop starts just before its syllable is loudest, and lands after it
/** Where the host is at time t: { h: 0 on the ground to 1, side: which way it leans }. */
export function hopAt(beats, t) {
  let h = 0, side = 1;
  for (let i = 0; i < beats.length; i++) {
    const x = t - beats[i].t;
    if (x < -UP) break;
    if (x > DOWN) continue;
    const q = beats[i].s * (x < 0 ? Math.sin((1 + x / UP) * (Math.PI / 2)) : Math.cos((x / DOWN) * (Math.PI / 2)));
    if (q > h) { h = q; side = i % 2 ? -1 : 1; }
  }
  return { h, side };
}

const known = new Map(); // recording → its syllables (the last 40)
let decoder = null;
async function beatsOf(url) {
  if (known.has(url)) return known.get(url);
  const Ctx = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
  if (!Ctx) return [];
  decoder ??= new Ctx(1, 1, 24000);
  const data = await (await fetch(url)).arrayBuffer(), sound = await new Promise((ok, no) => decoder.decodeAudioData(data, ok, no)?.catch?.(no)); // old Safari has only the callbacks
  const beats = syllables(sound.getChannelData(0), sound.sampleRate);
  known.set(url, beats); if (known.size > 40) known.delete(known.keys().next().value);
  return beats;
}

let turn = 0;
const pictures = () => document.querySelectorAll("img[data-host]");
const rest = () => { for (const p of pictures()) { p.style.transition = "transform .18s ease-out"; p.style.transform = ""; p.parentElement?.classList.remove("host-talks"); } };
/** While the player plays this recording, the host talks. Gives back what to call when it stops. */
function talk(player, url) {
  if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const mine = ++turn;
  let beats = null, seen = -1, at = 0;
  beatsOf(url).then((b) => { beats = b; }).catch(() => {}); // can't be read: the host just stays still
  const frame = (now) => {
    if (mine !== turn) return;
    if (beats && !player.paused) {
      if (player.currentTime !== seen) { seen = player.currentTime; at = now; } // some players tell the time only now and then: count on between
      const { h, side } = hopAt(beats, seen + Math.min(0.25, ((now - at) / 1000) * (player.playbackRate || 1)));
      for (const p of pictures()) {
        p.parentElement?.classList.add("host-talks"); // its slow drifting waits (css)
        p.style.transition = "none"; p.style.transformOrigin = "50% 100%";
        p.style.transform = `translateY(${(-28 * h).toFixed(1)}%) rotate(${(side * 7 * h).toFixed(1)}deg) scale(${(1.12 - 0.07 * h).toFixed(3)}, ${(1.04 + 0.14 * h).toFixed(3)})`;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return () => { if (mine !== turn) return; turn++; rest(); };
}
if (typeof document !== "undefined") {
  const css = document.createElement("style"); css.textContent = ".host-talks { animation: none !important; }"; document.head?.append(css);
  watchVoice(talk);
}
