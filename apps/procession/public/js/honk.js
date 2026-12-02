// A goose's honk, made with Web Audio like the kit's other sounds (no files): two rough, falling notes. Silent when sounds are off.
import { settings } from "./kit/store.js";

let ctx;
export function honk(pitch = 1) {
  try {
    if (!settings().sounds) return;
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    [0, 0.17].forEach((at, i) => {
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = "sawtooth";
      o.frequency.setValueAtTime((i ? 300 : 360) * pitch, t);
      o.frequency.exponentialRampToValueAtTime((i ? 230 : 280) * pitch, t + 0.15);
      f.type = "lowpass"; f.frequency.value = 1500;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(f).connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.18);
    });
  } catch { /* no sound is fine */ }
}
