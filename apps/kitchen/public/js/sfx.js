// Web Audio synthesized kitchen sound effects for Parish Kitchen (apps/kitchen).
let audioCtx = null;

function ctx() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, dur, type, vol, delay = 0) {
  const c = ctx();
  if (!c) return;
  try {
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    /* audio blocked */
  }
}

export function playSfx(name, idx = 0, enabled = true) {
  if (!enabled) return;
  switch (name) {
    case "pop":
      tone([440, 523.25, 659.25, 783.99][idx % 4], 0.12, "triangle", 0.15);
      break;
    case "chop":
      tone(160, 0.06, "square", 0.13);
      tone(95, 0.05, "triangle", 0.12, 0.02);
      break;
    case "scoop":
      tone(340 + idx * 70, 0.09, "sine", 0.12);
      break;
    case "whoosh":
      tone(220, 0.14, "sine", 0.11);
      tone(330, 0.12, "triangle", 0.09, 0.04);
      break;
    case "whirr":
      tone(200, 0.12, "sawtooth", 0.08);
      tone(280, 0.15, "sawtooth", 0.08, 0.08);
      tone(360, 0.14, "triangle", 0.1, 0.16);
      break;
    case "bell":
      tone(1046.5, 0.35, "sine", 0.18);
      tone(1318.5, 0.35, "sine", 0.14, 0.07);
      tone(1568.0, 0.45, "sine", 0.12, 0.14);
      break;
    case "trash":
      tone(175, 0.12, "sawtooth", 0.1);
      tone(110, 0.16, "triangle", 0.1, 0.06);
      break;
    case "error":
      tone(175, 0.14, "sawtooth", 0.12);
      tone(135, 0.18, "sawtooth", 0.12, 0.1);
      break;
    case "ding":
      tone(880, 0.18, "sine", 0.15);
      tone(1174, 0.22, "sine", 0.14, 0.07);
      break;
    case "wash":
      tone(480 + idx * 90, 0.08, "sine", 0.14);
      tone(660 + idx * 100, 0.09, "sine", 0.12, 0.05);
      tone(820 + idx * 110, 0.1, "triangle", 0.1, 0.1);
      break;
    case "rinse": // water drops washing the bubbles off
      [1480, 1180, 1620, 980, 1320, 1060].forEach((f, i) => tone(f, 0.06, "sine", 0.1, i * 0.065));
      break;
  }
}
