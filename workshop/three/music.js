// Lesson music (his idea, Dec 16, 2026): a hymn's notes played by browser instruments, a chiptune lead over a lofi beat,
// as a loop of 8 or 16 bars. Notes, not recordings: tiny, and the same in the player and in the video (schedule() works
// on a live AudioContext and on an OfflineAudioContext). Hymn melodies are public domain.
//   LessonMusic.SONGS[id]            { title, bpm, beats (per bar), key, bars: [{ m: "G4 2, D4 1", c: "G 4" }], pickup }
//   LessonMusic.schedule(ctx, out, id, when, { loops, from, beat, volume }) → seconds scheduled
//   LessonMusic.loopLength(id)       seconds in one loop
(function (root) {
  "use strict";

  // melody "G4 2, D4 1" (note and beats, "r" a rest); chords "G 2, C 2" (name and beats)
  const SONGS = {
    "adeste": {
      title: "O Come, All Ye Faithful (Adeste Fideles)", bpm: 84, beats: 4,
      bars: [
        { m: "G4 2, D4 1, G4 1", c: "G 4" },
        { m: "A4 2, D4 2", c: "D 4" },
        { m: "B4 1, A4 1, B4 1, C5 1", c: "G 2, C 2" },
        { m: "B4 2, A4 1, G4 1", c: "G 2, D 2" },
        { m: "G4 2, F#4 1, E4 1", c: "Em 3, A 1" },
        { m: "F#4 1, G4 1, A4 1, B4 1", c: "D 2, G 2" },
        { m: "F#4 2, E4 1.5, D4 0.5", c: "D 2, A 2" },
        { m: "D4 3, G4 1", c: "D 2, D7 2" },          // its last beat is the pickup ("O") of the next time round
      ],
    },
    "silent-night": {
      title: "Silent Night", bpm: 84, beats: 3,
      bars: [
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "C 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "C 3" },
        { m: "D5 2, D5 1", c: "G7 3" }, { m: "B4 3", c: "G 3" },
        { m: "C5 2, C5 1", c: "C 3" }, { m: "G4 3", c: "C 3" },
        { m: "A4 2, A4 1", c: "F 3" }, { m: "C5 1.5, B4 0.5, A4 1", c: "F 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "C 3" },
        { m: "A4 2, A4 1", c: "F 3" }, { m: "C5 1.5, B4 0.5, A4 1", c: "F 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "G7 3" },
      ],
    },
  };

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const chordNotes = (name) => {                   // "Em", "D7", "G": the root's pitch class and the chord tones (semitones)
    const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(name), root = (NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12;
    return { root, tones: [0, m[3] ? 3 : 4, 7, ...(m[4] ? [10] : [])] };
  };
  const parse = (s) => s.split(",").map((x) => x.trim().split(/\s+/)).map(([a, b]) => [a, +b]);
  const loopLength = (id) => { const s = SONGS[id]; return s.bars.length * s.beats * 60 / s.bpm; };

  // a seeded random, so every render is the same
  const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  function schedule(ctx, out, id, when = ctx.currentTime, opts = {}) {
    const song = SONGS[id], spb = 60 / song.bpm, loops = opts.loops ?? 1, beat = opts.beat !== false;
    // the lofi sound: everything through a warm low-pass and gentle squash; a slow tape wobble on every voice
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.5;
    const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 3800; warm.Q.value = 0.3;
    const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -18; squash.ratio.value = 3;
    warm.connect(squash); squash.connect(master); master.connect(out);
    const wob = ctx.createOscillator(), wobAmt = ctx.createGain(); wob.frequency.value = 0.55; wobAmt.gain.value = 9;   // ±9 cents
    wob.connect(wobAmt); const total = loops * loopLength(id); wob.start(when); wob.stop(when + total + 1);
    const pulse = (duty) => {                       // a chiptune pulse wave (duty 0.125, 0.25, 0.5)
      const n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      return ctx.createPeriodicWave(re, im);
    };
    const P25 = pulse(0.25), P12 = pulse(0.125);
    const tone = (wave, f, t, dur, vol, { attack = 0.005, release = 0.06, vib = 0 } = {}) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      if (typeof wave === "string") o.type = wave; else o.setPeriodicWave(wave);
      o.frequency.value = f; wobAmt.connect(o.detune);
      if (vib) { const v = ctx.createOscillator(), va = ctx.createGain(); v.frequency.value = 5.5; va.gain.value = vib; v.connect(va); va.connect(o.detune); v.start(t + 0.15); v.stop(t + dur + release); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.setValueAtTime(vol, Math.max(t + attack, t + dur - 0.02)); g.gain.linearRampToValueAtTime(0, t + dur + release);
      o.connect(g); g.connect(warm); o.start(t); o.stop(t + dur + release + 0.02);
    };
    // drums: a soft kick, a dusty snare, swung hats (noise from one seeded buffer)
    const R = rnd(7), noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    const hit = (t, { f0, f1, dur, vol, type, freq, q = 1 }) => {
      const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); g.connect(warm);
      if (f0) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(g); o.start(t); o.stop(t + dur + 0.02); return; }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
      s.connect(f); f.connect(g); s.start(t, R() * 0.5, dur + 0.02);
    };
    const swing = (b) => (b % 1 === 0.5 ? b + 0.08 : b);   // late off-beats: the lazy lofi feel
    for (let L = 0; L < loops; L++) {
      const t0 = when + L * loopLength(id);
      song.bars.forEach((bar, bi) => {
        const tb = t0 + bi * song.beats * spb;
        // melody: the chiptune lead (with a little vibrato on long notes), and a quiet echo an octave down
        let b = 0;
        for (const [n, d] of parse(bar.m)) {
          if (n !== "r") {
            const t = tb + swing(b) * spb, f = hz(midi(n));
            tone(P25, f, t, d * spb * 0.92, 0.16, { vib: d >= 1.5 ? 12 : 0, release: 0.12 });
            tone("triangle", f / 2, t, d * spb * 0.9, 0.07);
          }
          b += d;
        }
        // chords: a soft arpeggio in 8ths (thin pulse), the bass on the beat (triangle)
        b = 0;
        for (const [name, d] of parse(bar.c)) {
          const { root, tones } = chordNotes(name), base = 48 + root + (root > 7 ? -12 : 0);   // around C3
          for (let s = 0; s < d * 2; s++) {
            const tt = tb + swing(b + s / 2) * spb, n = base + 12 + tones[[0, 1, 2, 1, 2, tones.length > 3 ? 3 : 1][s % 6] % tones.length];
            tone(P12, hz(n), tt, spb * 0.42, 0.045);
          }
          for (let s = 0; s < d; s += song.beats === 3 ? 3 : 2) tone("triangle", hz(base - 12), tb + (b + s) * spb, Math.min(d - s, 2) * spb * 0.9, 0.13, { release: 0.1 });
          b += d;
        }
        if (!beat) return;
        // the beat: 4/4 boom-bap (kick 1 and 3-and, snare 2 and 4); 3/4 a slow sway (kick 1, snare 3)
        const kicks = song.beats === 4 ? [0, 2.5] : [0], snares = song.beats === 4 ? [1, 3] : [2];
        for (const k of kicks) hit(tb + k * spb, { f0: 120, f1: 42, dur: 0.28, vol: 0.42 });
        for (const k of snares) hit(tb + k * spb, { dur: 0.18, vol: 0.22, type: "bandpass", freq: 1800, q: 0.7 });
        for (let h = 0; h < song.beats * 2; h++) hit(tb + swing(h / 2) * spb, { dur: 0.04, vol: h % 2 ? 0.05 : 0.08, type: "highpass", freq: 7000 });
      });
    }
    // vinyl crackle: a few soft pops all the way through
    if (beat) for (let t = 0; t < total; t += 0.05 + R() * 0.25) hit(when + t, { dur: 0.008, vol: 0.02 + R() * 0.03, type: "highpass", freq: 2500 });
    return total;
  }

  root.LessonMusic = { SONGS, schedule, loopLength };
})(typeof window !== "undefined" ? window : globalThis);
