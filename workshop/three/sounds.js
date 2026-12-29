// Every sound effect of the lessons, made in code: nothing to download, the same on every machine.
//   sfx: knock at any words of a cue. A sound is plain samples, made once, then mixed under the voice by player.js.
(function (root) {
  const TAU = Math.PI * 2;
  /** Dice that always roll the same, so a video sounds the same each time. */
  const dice = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const make = (SR, sec) => new Float32Array(Math.ceil(SR * sec));
  /** A tone that dies away: f may slide to f2. */
  function tone(a, SR, at, f, v, d, { f2 = f, rise = 0.002 } = {}) {
    const n0 = Math.floor(at * SR), n = Math.min(a.length - n0, Math.ceil(d * 1.6 * SR)); let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (f2 + (f - f2) * Math.exp(-t / (d * 0.3))) / SR; a[n0 + i] += Math.sin(ph) * v * Math.min(1, t / rise) * Math.exp(-t / (d * 0.28)); }
  }
  /** Noise through a band (f, q), shaped by env(t from 0 to 1). f may be a function of t too. */
  function hiss(a, SR, at, d, f, q, v, env, r) {
    const n0 = Math.floor(at * SR), n = Math.min(a.length - n0, Math.ceil(d * SR)); let lo = 0, bp = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n, F = 2 * Math.sin(Math.PI * Math.min(0.16, (typeof f === "function" ? f(u) : f) / SR));
      const hi = (r() * 2 - 1) - lo - bp / q; bp += F * hi; lo += F * bp; a[n0 + i] += bp * v * env(u);
    }
  }
  const fall = (k) => (u) => Math.min(1, u * 60) * Math.exp(-u * k), hill = (u) => Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
  /** A stone room behind a sound: a few late, softer, darker copies. */
  function room(a, SR, wet = 0.3) {
    for (const [d, g] of [[0.031, 0.5], [0.047, 0.42], [0.083, 0.34], [0.127, 0.26], [0.191, 0.18], [0.283, 0.12]]) {
      const k = Math.floor(d * SR); let lp = 0; const src = a.slice();
      for (let i = k; i < a.length; i++) { lp += (src[i - k] - lp) * 0.35; a[i] += lp * g * wet; }
    }
    return a;
  }
  /** The loudest point sits at `peak`; the last bit fades so nothing clicks. */
  function finish(a, SR, peak) {
    let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); const g = m ? peak / m : 0, n = Math.min(a.length, Math.floor(SR * 0.06));
    for (let i = 0; i < a.length; i++) a[i] *= g * Math.min(1, (a.length - i) / n); return a;
  }
  /** Weight a small speaker can carry: the deep part is pushed until its overtones come out, then what only a big speaker could play is turned down and 150 to 500 Hz up. */
  function heavy(a, SR, drive) {
    let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); let l1 = 0, l2 = 0, lo = 0, bp = 0; const k = TAU * 95 / SR, F = 2 * Math.sin(Math.PI * 260 / SR);
    for (let i = 0; i < a.length; i++) { const x = a[i] / m * drive, y = Math.tanh(x + 0.35 * x * x) - 0.12 * x * x / (1 + x * x); l1 += (y - l1) * k; const h = y - l1; l2 += (h - l2) * k; const z = h - l2 * 0.7, hi = z - lo - bp / 0.8; bp += F * hi; lo += F * bp; a[i] = z * 0.55 + bp * 1.5; }
    return a;
  }
  /** Many tiny bubbles, each a short falling-away tone: what water really sounds like. rate(u): how many a second. */
  function bubbles(a, SR, at, d, rate, lo, hi, v, r) { for (let t = 0; t < d; t += -Math.log(1 - r() * 0.999) / Math.max(1, rate(t / d))) { const f = lo * (hi / lo) ** (r() ** 1.6), len = 0.004 + 9 / f; tone(a, SR, at + t, f, v * (0.15 + r() ** 3) * (lo / f) ** 0.35, len * 2.2, { f2: f * (1.02 + r() * 0.12), rise: 0.0012 }); } }
  const S = {
    // three knocks of a hand-cross on a big wooden church door
    knock(SR) { const a = make(SR, 2.1), r = dice(7); [0, 0.42, 0.84].forEach((t, i) => { const v = [0.85, 0.9, 1][i];
      for (const [f, w, d] of [[92, 1, 0.3], [148, 0.7, 0.22], [233, 0.4, 0.14], [410, 0.22, 0.08], [760, 0.1, 0.05]]) tone(a, SR, t, f * 1.15, w * v, d, { f2: f });
      hiss(a, SR, t, 0.03, 1900, 1.2, 0.8 * v, fall(6), r); }); return finish(room(a, SR, 0.55), SR, 0.4); },
    // a heavy door swings: the latch, a slow low creak, the soft stop
    door(SR) { const a = make(SR, 2.4), r = dice(11); tone(a, SR, 0, 180, 0.7, 0.09); hiss(a, SR, 0, 0.04, 2600, 1.5, 0.7, fall(6), r);
      let ph = 0; for (let i = 0, n = Math.floor(SR * 1.5), n0 = Math.floor(SR * 0.16); i < n; i++) { const u = i / n, f = 62 + 46 * Math.sin(u * 2.6) + 9 * Math.sin(u * 31); ph += f / SR; const x = ph % 1, puls = Math.exp(-x * 9);
        a[n0 + i] += puls * (Math.sin(TAU * 640 * x / f) + 0.6 * Math.sin(TAU * 1130 * x / f)) * 0.34 * hill(u) * (0.7 + 0.3 * Math.sin(u * 23)); }
      tone(a, SR, 1.72, 74, 0.75, 0.3); return finish(room(a, SR, 0.5), SR, 0.34); },
    // an eggshell cracks open
    crack(SR) { const a = make(SR, 0.9), r = dice(5); for (const [t, v] of [[0, 1], [0.05, 0.5], [0.13, 0.7], [0.17, 0.4], [0.3, 0.85], [0.34, 0.5], [0.42, 0.3], [0.5, 0.2]]) { hiss(a, SR, t, 0.028, 3100 + r() * 1800, 1.6, v, fall(7), r); tone(a, SR, t, 1300 + r() * 700, v * 0.25, 0.03); } return finish(a, SR, 0.36); },
    // something small goes into water
    splash(SR) { const a = make(SR, 1.9), r = dice(3); hiss(a, SR, 0, 0.09, 900, 0.6, 1.5, fall(4), r); hiss(a, SR, 0.02, 0.75, (u) => 3400 - 2200 * u, 0.5, 0.75, (u) => Math.min(1, u * 22) * Math.exp(-u * 4.5), r); hiss(a, SR, 0.03, 0.4, 600, 0.7, 0.8, fall(4), r);
      tone(a, SR, 0.07, 230, 0.7, 0.16, { f2: 330, rise: 0.01 }); bubbles(a, SR, 0.08, 1.5, (u) => 240 * (1 - u) ** 2 + 12, 420, 3600, 0.4, r); return finish(a, SR, 0.42); },
    // water poured from a jug
    pour(SR) { const a = make(SR, 3.2), r = dice(17), e = (u) => Math.min(1, u * 7, (1 - u) * 5); hiss(a, SR, 0, 3, (u) => 1500 + 300 * Math.sin(u * 21), 0.45, 0.17, (u) => e(u) * (0.8 + 0.2 * Math.sin(u * 47)), r); hiss(a, SR, 0, 3, 420, 0.8, 0.16, (u) => e(u) * (0.7 + 0.3 * Math.sin(u * 33)), r);
      bubbles(a, SR, 0.08, 2.8, (u) => 330 * e(u) + 5, 330, 2800, 0.34, r); return finish(a, SR, 0.3); },
    // a bag of coins lands
    coins(SR) { const a = make(SR, 1.5), r = dice(23); for (let i = 0; i < 13; i++) { const t = i ? 0.03 + r() * r() * 0.75 : 0, b = 2700 + r() * 1700, v = i ? 0.6 * (1 - t) : 1; for (const [m, w, d] of [[1, 1, 0.3], [1.52, 0.6, 0.22], [2.31, 0.35, 0.13]]) tone(a, SR, t, b * m, v * w * 0.4, d, { rise: 0.0008 }); } return finish(a, SR, 0.26); },
    // one coin drops in a box
    coin(SR) { const a = make(SR, 1.1), r = dice(29); [[0, 1], [0.16, 0.5], [0.26, 0.28], [0.32, 0.16]].forEach(([t, v]) => { for (const [m, w, d] of [[1, 1, 0.4], [1.52, 0.6, 0.28], [2.31, 0.3, 0.15]]) tone(a, SR, t, 3150 * m, v * w * 0.4, d, { rise: 0.0008 }); hiss(a, SR, t, 0.02, 900, 1, 0.4 * v, fall(6), r); }); return finish(a, SR, 0.26); },
    // a rushing wind that comes and goes
    wind(SR) { const a = make(SR, 4.2), r = dice(31); hiss(a, SR, 0, 4.1, (u) => 330 + 620 * hill(u) + 90 * Math.sin(u * 19), 2.6, 0.5, (u) => hill(u) ** 1.4, r); hiss(a, SR, 0, 4.1, (u) => 170 + 160 * hill(u), 1, 0.8, (u) => hill(u) ** 1.2, r); return finish(a, SR, 0.3); },
    // a vase breaks on the floor (small, not scary)
    crash(SR) { const a = make(SR, 1.6), r = dice(37); hiss(a, SR, 0, 0.12, 2600, 0.8, 1, fall(7), r); tone(a, SR, 0, 210, 0.5, 0.1);
      for (let i = 0; i < 26; i++) { const t = r() * r() * 1.1, f = 1500 + r() * 3300; tone(a, SR, t, f, 0.34 * (1.2 - t), 0.09 + r() * 0.1, { rise: 0.0008 }); tone(a, SR, t, f * 1.47, 0.16 * (1.2 - t), 0.06, { rise: 0.0008 }); } return finish(a, SR, 0.34); },
    // a small fire crackles
    fire(SR) { const a = make(SR, 4), r = dice(41), e = (u) => Math.min(1, u * 6, (1 - u) * 4); hiss(a, SR, 0, 3.9, 420, 0.7, 0.1, e, r); for (let i = 0; i < 62; i++) { const t = r() * 3.8, v = r() ** 3; hiss(a, SR, t, 0.006 + r() * 0.02, 1300 + r() * 3200, 1.3, (0.25 + v * 1.4) * e(t / 3.9), fall(6), r); } return finish(a, SR, 0.45); },
    // soft rain on a window
    rain(SR) { const a = make(SR, 6), r = dice(43), e = (u) => Math.min(1, u * 5, (1 - u) * 4); hiss(a, SR, 0, 5.9, 4200, 0.6, 0.12, e, r); for (let i = 0; i < 260; i++) { const t = r() * 5.8; hiss(a, SR, t, 0.012, 1500 + r() * 2600, 1.6, (0.12 + r() * 0.4) * e(t / 5.9), fall(6), r); } return finish(a, SR, 0.42); },
    // thunder a little way off: a soft crack, then the long roll
    thunder(SR) { const a = make(SR, 4.6), r = dice(47); hiss(a, SR, 0, 0.5, 700, 0.7, 0.35, fall(6), r); hiss(a, SR, 0.05, 4.4, (u) => 190 - 110 * u, 0.8, 1, (u) => Math.min(1, u * 14) * Math.exp(-u * 3.2) * (0.65 + 0.35 * Math.sin(u * 37 + Math.sin(u * 11) * 3)), r); hiss(a, SR, 0.05, 3, 420, 0.8, 0.22, (u) => Math.min(1, u * 14) * Math.exp(-u * 4) * (0.6 + 0.4 * Math.sin(u * 51)), r); return finish(a, SR, 0.5); },
    // a storm at sea: wind and big slow waves
    storm(SR) { const a = make(SR, 9), r = dice(53), e = (u) => Math.min(1, u * 9, (1 - u) * 9); hiss(a, SR, 0, 8.9, (u) => 480 + 210 * Math.sin(u * 17) + 90 * Math.sin(u * 41), 2.4, 0.3, (u) => e(u) * (0.7 + 0.3 * Math.sin(u * 23)), r); for (const t of [0.2, 2.5, 4.7, 6.6]) hiss(a, SR, t, 2.3, (u) => 260 + 900 * hill(u), 0.7, 0.75, (u) => hill(u) ** 2, r); return finish(a, SR, 0.3); },
    // a horse or donkey walks on a road
    hooves(SR) { return S.steps(SR, 3.6, [0, 0.27, 0.55, 0.8], 1.1, 0.8, 59); },
    // a horse gallops
    gallop(SR) { return S.steps(SR, 3.2, [0, 0.11, 0.23], 0.48, 1, 61); },
    steps(SR, sec, beat, every, v, seed) { const a = make(SR, sec), r = dice(seed); for (let z = 0; z < sec - 0.5; z += every) for (const [i, t] of beat.entries()) { const w = v * (0.7 + 0.3 * r()) * (i % 2 ? 0.8 : 1), at = z + t + r() * 0.012; tone(a, SR, at, 620 + r() * 120 + i * 60, 0.45 * w, 0.06, { f2: 380 }); tone(a, SR, at, 170, 0.5 * w, 0.08, { f2: 95 }); hiss(a, SR, at, 0.03, 1300, 1, 0.45 * w, fall(6), r); } return finish(a, SR, 0.3); },
    // people run
    feet(SR) { const a = make(SR, 2.4), r = dice(67); for (let t = 0; t < 2.1; t += 0.13 + r() * 0.03) { const v = 1 - t / 3; tone(a, SR, t, 150, 0.6 * v, 0.07, { f2: 80 }); hiss(a, SR, t, 0.05, 900 + r() * 500, 0.8, 0.5 * v, fall(5), r); } return finish(a, SR, 0.24); },
    // a room full of people claps
    clap(SR) { const a = make(SR, 3.6), r = dice(71); for (let p = 0; p < 26; p++) { const gap = 0.21 + r() * 0.09, f = 900 + r() * 1300, from = r() * 0.35, v = 0.35 + r() * 0.65; for (let t = from; t < 3.3; t += gap * (0.93 + r() * 0.14)) hiss(a, SR, t, 0.028, f, 1.5, v * Math.min(1, (3.4 - t) / 1.3), fall(6), r); } return finish(room(a, SR, 0.35), SR, 0.5); },
    // a tambourine and a hand drum, two bars
    tambourine(SR) { const a = make(SR, 3.4), r = dice(73); for (let n = 0; n < 12; n++) { const t = n * 0.25, big = n % 4 === 0, v = big ? 1 : n % 2 ? 0.35 : 0.6; for (let j = 0; j < 7; j++) tone(a, SR, t + r() * 0.03, 5200 + r() * 3600, 0.13 * v, 0.12 + r() * 0.08, { rise: 0.0008 }); hiss(a, SR, t, 0.06, 6000, 0.9, 0.3 * v, fall(5), r); if (big || n % 4 === 3) tone(a, SR, t, 210, 0.7 * v, 0.24, { f2: 120 }); } return finish(a, SR, 0.38); },
    // one warm chord on a pipe organ
    organ(SR) { const a = make(SR, 4.2), n = Math.floor(SR * 3.3); for (const f of [130.81, 196, 261.63, 329.63, 392, 523.25]) for (const [m, v] of [[1, 1], [2, 0.5], [3, 0.16], [4, 0.2], [0.998, 0.4], [8, 0.04]]) { let ph = f * m; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f * m / SR; a[i] += Math.sin(ph) * v * Math.min(1, t / 0.07, (3.3 - t) / 0.35); } } return finish(room(a, SR, 0.6), SR, 0.26); },
    // a printing press goes round
    press(SR) { const a = make(SR, 4.2), r = dice(79); for (let t = 0; t < 3.8; t += 0.62) { tone(a, SR, t, 120, 0.8, 0.16, { f2: 70 }); hiss(a, SR, t, 0.05, 1500, 1, 0.6, fall(6), r); hiss(a, SR, t + 0.12, 0.2, (u) => 1500 + 1700 * u, 1.4, 0.24, hill, r); tone(a, SR, t + 0.34, 340, 0.4, 0.07, { f2: 220 }); hiss(a, SR, t + 0.34, 0.035, 2600, 1.3, 0.5, fall(6), r); } return finish(a, SR, 0.24); },
    // a voice from a throat (animals, a crowd): a buzzing tone through three bands that move. pitch, bands: [from, to]
    throat(a, SR, at, d, pitch, bands, v, env, r, rough = 0.02) { const n0 = Math.floor(at * SR), n = Math.min(a.length - n0, Math.floor(d * SR)), st = bands.map(() => [0, 0]); let ph = 0, j = 0; for (let i = 0; i < n; i++) { const u = i / n; if (i % 90 === 0) j = (r() - 0.5) * 2 * rough; ph = (ph + pitch(u) * (1 + j) / SR) % 1; const x = (Math.exp(-ph * 7) - 0.14) + (r() - 0.5) * rough * 3; let y = 0; bands.forEach(([f1, f2, q, w], k) => { const s = st[k], F = 2 * Math.sin(Math.PI * Math.min(0.16, (f1 + (f2 - f1) * u) / SR)), hi = x - s[0] - s[1] / q; s[1] += F * hi; s[0] += F * s[1]; y += s[1] * w; }); a[n0 + i] += y * v * env(u); } },
    // one long moo
    ox(SR) { const a = make(SR, 2.3), r = dice(83); S.throat(a, SR, 0, 2.1, (u) => 92 + 46 * Math.sin(Math.min(1, u * 1.25) * Math.PI) + 3 * Math.sin(u * 40), [[240, 480, 5, 1], [620, 900, 6, 0.55], [2100, 2300, 6, 0.12]], 1, (u) => Math.min(1, u * 6, (1 - u) * 4), r, 0.03); return finish(room(a, SR, 0.2), SR, 0.34); },
    // two sheep, baa
    sheep(SR) { const a = make(SR, 2.4), r = dice(89), b = (t, p, v) => S.throat(a, SR, t, 0.85, (u) => p * (1.08 - 0.16 * u) * (1 + 0.05 * Math.sin(u * 52)), [[720, 650, 6, 1], [1750, 1650, 7, 0.7], [2700, 2600, 7, 0.35]], v, (u) => Math.min(1, u * 14, (1 - u) * 5) * (0.62 + 0.38 * Math.sin(u * 52)), r, 0.05); b(0, 285, 1); b(1.25, 360, 0.6); return finish(a, SR, 0.28); },
    // a happy dog, two barks
    dog(SR) { const a = make(SR, 1.3), r = dice(97); for (const [t, p, v] of [[0, 300, 1], [0.36, 330, 0.85]]) { S.throat(a, SR, t, 0.17, (u) => p * (0.8 + 0.75 * hill(u)), [[620, 780, 4, 1], [1350, 1250, 5, 0.8], [2600, 2400, 5, 0.3]], v, (u) => Math.min(1, u * 14) * (1 - u) ** 0.8, r, 0.16); hiss(a, SR, t, 0.12, 1300, 1, 0.12 * v, hill, r); } return finish(room(a, SR, 0.15), SR, 0.32); },
    // little birds
    birds(SR) { const a = make(SR, 3.2), r = dice(101); for (let k = 0; k < 7; k++) { const t0 = k * 0.42 + r() * 0.12, f = 3100 + r() * 1300, n = 2 + Math.floor(r() * 3); for (let j = 0; j < n; j++) tone(a, SR, t0 + j * 0.085, f * (1.25 - j * 0.04), 0.5 * (0.5 + r() * 0.5), 0.07, { f2: f * 0.88, rise: 0.008 }); } return finish(a, SR, 0.16); },
    // a glad crowd: many throats, high and low, "yay"
    cheer(SR) { const a = make(SR, 4), r = dice(103); for (let k = 0; k < 34; k++) { const kid = k % 3 === 0, p = (kid ? 330 : k % 2 ? 215 : 135) * (0.88 + r() * 0.3), t = r() * 0.8, d = 1.1 + r() * 1.7; S.throat(a, SR, t, d, (u) => p * (0.92 + 0.3 * hill(Math.min(1, u * 1.3))) * (1 + 0.012 * Math.sin(u * 60 + k)), [[380 + r() * 90, 760, 5, 1], [2000 + r() * 250, 1500, 6, 0.55], [2900, 2700, 6, 0.25]], 0.3 + r() * 0.7, (u) => Math.min(1, u * 9) * (1 - u) ** 0.9, r, 0.05); } hiss(a, SR, 0, 3.6, 1500, 0.6, 0.25, (u) => Math.min(1, u * 8) * (1 - u) ** 1.3, r); return finish(room(a, SR, 0.4), SR, 0.42); },
    // a steam train heard from inside: the rails, and one far whistle
    train(SR) { const a = make(SR, 6), r = dice(107), e = (t) => Math.min(1, t / 0.7, (6 - t) / 1.2); for (let t = 0; t < 5.6; t += 0.74) for (const [d, v] of [[0, 1], [0.11, 0.8], [0.36, 0.7], [0.47, 0.55]]) { tone(a, SR, t + d, 170, 0.6 * v * e(t), 0.08, { f2: 95 }); hiss(a, SR, t + d, 0.03, 1500, 1, 0.35 * v * e(t), fall(6), r); } hiss(a, SR, 0, 5.9, 210, 0.8, 0.12, (u) => e(u * 5.9), r); for (const f of [466, 587, 698]) { let ph = 0; for (let i = 0, n = Math.floor(SR * 1.3), n0 = Math.floor(SR * 1.5); i < n; i++) { ph += TAU * f / SR; a[n0 + i] += Math.sin(ph) * 0.07 * Math.min(1, i / SR / 0.12, (n - i) / SR / 0.4); } } return finish(a, SR, 0.26); },
    // something big made of wood falls
    thud(SR) { const a = make(SR, 2.6), r = dice(109); const hit = (t, v) => { tone(a, SR, t, 104, 1.6 * v, 0.75, { f2: 48 }); tone(a, SR, t, 176, 0.8 * v, 0.35, { f2: 96 }); tone(a, SR, t, 290, 0.35 * v, 0.14, { f2: 210 }); hiss(a, SR, t, 0.2, 340, 0.8, 1.1 * v, fall(5), r); hiss(a, SR, t, 0.05, 1200, 1, 0.5 * v, fall(6), r); };
      hit(0, 1); hit(0.34, 0.42); hit(0.52, 0.2); return finish(room(heavy(a, SR, 5.0), SR, 0.55), SR, 0.62); },
    // a big round stone rolls away
    stone(SR) { const a = make(SR, 4), r = dice(113); const slow = (u) => Math.min(1, u * 5, (1 - u) * 6);
      hiss(a, SR, 0, 3.3, (u) => 85 + 18 * Math.sin(u * 27), 1.4, 1.5, (u) => slow(u) * (0.72 + 0.28 * Math.sin(u * 27)), r); hiss(a, SR, 0, 3.3, 210, 1.1, 0.55, (u) => slow(u) * (0.5 + 0.5 * Math.sin(u * 27 + 1)) , r);
      for (let t = 0.05; t < 3.2; t += 0.05 + r() * 0.12) { const w = slow(t / 3.3) * (0.3 + r() * 0.7); tone(a, SR, t, 105 + r() * 90, 0.5 * w, 0.1, { f2: 70 }); hiss(a, SR, t, 0.05, 330 + r() * 300, 1.2, 0.5 * w, fall(5), r); }
      tone(a, SR, 3.12, 88, 2.4, 0.6, { f2: 46 }); hiss(a, SR, 3.12, 0.22, 260, 0.8, 1.3, fall(5), r); return finish(room(heavy(a, SR, 4.7), SR, 0.4), SR, 0.55); },
    // stones set one on another
    stones(SR) { const a = make(SR, 3.4), r = dice(127); for (const t of [0.12, 0.92, 1.68, 2.5]) { hiss(a, SR, t - 0.12, 0.13, 480 + r() * 200, 1, 0.5, hill, r); const f = 150 + r() * 40;
      tone(a, SR, t, f, 1.5, 0.3, { f2: f * 0.55 }); tone(a, SR, t, f * 2.3, 0.5, 0.09, { f2: f * 2 }); tone(a, SR, t, 640 + r() * 160, 0.22, 0.05); hiss(a, SR, t, 0.07, 700, 0.9, 1, fall(6), r); tone(a, SR, t + 0.07, f * 0.9, 0.5, 0.16, { f2: f * 0.55 }); } return finish(room(heavy(a, SR, 4.3), SR, 0.3), SR, 0.5); },
    // down the snow on skis
    // skis on snow: it starts at once (his note, Dec 28, 2026), glides, and ends as she stops
    ski(SR) { const a = make(SR, 3), r = dice(137), up = (u) => Math.min(1, u * 14) * Math.min(1, (1 - u) * 3.5); hiss(a, SR, 0, 2.9, (u) => 1500 + 900 * hill(u), 0.9, 0.7, (u) => up(u) * (0.75 + 0.25 * Math.sin(u * 34)), r); hiss(a, SR, 0, 2.9, () => 420, 0.8, 0.45, up, r); return finish(a, SR, 0.28); },
    whoosh(SR) { const a = make(SR, 2), r = dice(131); hiss(a, SR, 0, 1.9, (u) => 600 + 2300 * hill(u ** 0.8), 1.1, 0.8, (u) => hill(u) ** 1.6, r); return finish(a, SR, 0.28); },
  };
  const made = {};
  const names = Object.keys(S).filter((k) => S[k].length === 1);
  const LONG = ["wind", "rain", "storm", "fire", "train"];
  const api = { names, long: (name) => LONG.includes(name), make: (name, SR) => (names.includes(name) ? (made[name + SR] ??= S[name](SR)) : null), seconds: (name) => (api.make(name, 22050)?.length ?? 0) / 22050 };
  root.LessonSounds = api; if (typeof module === "object") module.exports = api;
})(typeof window === "object" ? window : globalThis);
