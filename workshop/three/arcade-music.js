// Arcade Jazz-Fusion music engine (Dec 17, 2026):
// Plays all LessonMusic.SONGS hymns at upbeat 90s Japanese Jazz Fusion tempos across 3 retro engines:
//   "fm16"   - 16-bit Arcade FM (VCSL TX81Z Clavisynth + FM Piano + Saxello + Glock + Arcade Kit)
//   "snes"   - SNES / Nintendo Voxel (VCSL Marimba + Harpsichord + Contrabass Pizz + Saxello + warm SPC700 filter)
//   "hybrid" - 8-bit + 16-bit Hybrid (25%/12.5% bandlimited hardware Pulse + 4-bit stepped NES Triangle + VCSL Kit)
// Includes non-repeating sections: melody, breakdown, leadSolo, bass, drums, perc.
(function (root) {
  "use strict";

  const STYLES = {
    fm16:   { label: "16-bit Arcade FM",    short: "16-bit FM",   blur: "TX81Z Clavisynth + FM Piano + Saxello + Arcade Kit" },
    snes:   { label: "SNES Voxel",          short: "SNES Voxel",  blur: "Marimba + Harpsichord + Upright Pizz + SPC700 Warmth" },
    hybrid: { label: "8-bit + 16-bit Hybrid", short: "8+16 Hybrid", blur: "25%/12.5% Duty Pulse + 4-bit NES Tri + VCSL Drums" },
  };

  const SECTIONS = {
    auto:      "Auto Rotate",
    melody:    "Main Theme",
    breakdown: "Breakdown",
    leadSolo:  "Fusion Solo",
    bass:      "Bass Solo",
    drums:     "Drum Solo",
    perc:      "Percussion",
  };

  const ARCADE_BPM = {
    "adeste":              122,
    "veni-emmanuel":       118,
    "silent-night":        134,
    "holy-god":            138,
    "joyful-bossa":        128,
    "holy-hiphop":         116,
    "all-creatures-blues": 124,
    "praise-bright":       144,
    "we-three-kings-bossa": 136,
    "amazing-grace-lofi":  114,
  };

  const SONGS = {};
  const baseSongs = root.LessonMusic?.SONGS || {};
  for (const [id, s] of Object.entries(baseSongs)) {
    SONGS[id] = {
      ...s,
      bpm: ARCADE_BPM[id] || Math.min(148, Math.round(s.bpm * 1.45)),
      swing: s.beats === 4 && s.drums !== "bossa" ? 0.06 : 0,
      arcadeStyle: s.drums === "bossa" || s.drums === "bossa3" ? "90s Sunny Resort Fusion"
        : s.beats === 3 ? "Upbeat 3/4 Game Fusion"
        : "90s Japanese Jazz Fusion",
    };
  }

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const VOICE = { maj: [0, 4, 7, 9], m: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
  const pc = (l, acc) => (NOTE[l] + (acc === "#" ? 1 : acc === "b" ? -1 : 0) + 12) % 12;
  const midi = (n) => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + pc(m[1], m[2]); };
  const chordOf = (name) => {
    const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(name);
    return { root: pc(m[1], m[2]), kind: m[3] ? "m" : m[4] ? "7" : "maj" };
  };
  const parse = (s) => s.split(",").map((x) => x.trim().split(/\s+/)).map(([a, b]) => [a, +b]);
  const barsOf = (s) => (s.twice ? [...s.bars, ...s.bars] : s.bars);
  const loopLength = (id) => { const s = SONGS[id]; return barsOf(s).length * s.beats * 60 / s.bpm; };
  const rnd = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  const packCache = new Map();
  const packByCtx = new WeakMap();
  const wavesByCtx = new WeakMap();

  function cloneToCtx(ctx, raw) {
    if (!raw) return null;
    const mkBuf = (data, sr) => {
      const b = ctx.createBuffer(1, data.length, sr);
      b.getChannelData(0).set(data);
      return b;
    };
    const zones = {};
    for (const [k, list] of Object.entries(raw.rawZones)) {
      zones[k] = list.map((z) => ({ midi: z.midi, buf: mkBuf(z.pcm, raw.sr) }));
    }
    const drums = {};
    for (const [k, z] of Object.entries(raw.rawDrums)) {
      drums[k] = mkBuf(z.pcm, raw.sr);
    }
    return { zones, drums };
  }

  function preparePack(ctxOrRate) {
    const VP = root.VcslArcadePack;
    if (!VP?.samples) return Promise.resolve(null);
    const sr = typeof ctxOrRate === "number" ? ctxOrRate : ctxOrRate.sampleRate;
    const key = `arc:${sr}`;
    if (packCache.has(key)) return packCache.get(key);
    const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    const decCtx = typeof ctxOrRate === "object" && ctxOrRate.decodeAudioData
      ? ctxOrRate
      : Off ? new Off(1, 1, sr) : null;
    if (!decCtx) return Promise.resolve(null);

    const entries = Object.entries(VP.samples);
    const p = Promise.all(entries.map(async ([id, info]) => {
      const bin = atob(info.b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const buf = await decCtx.decodeAudioData(bytes.buffer.slice(0));
      return [id, info.midi ?? null, buf.getChannelData(0).slice()];
    })).then((decoded) => {
      const rawZones = { clavi: [], fmp: [], marimba: [], glock: [], harpsi: [], sax: [], bass: [] };
      const rawDrums = {};
      for (const [id, m, pcm] of decoded) {
        const inst = id.split("_")[0];
        if (m != null && rawZones[inst]) rawZones[inst].push({ midi: m, pcm });
        else rawDrums[id] = { pcm };
      }
      for (const list of Object.values(rawZones)) list.sort((a, b) => a.midi - b.midi);
      const pack = { sr, rawZones, rawDrums };
      packCache.set(key, Promise.resolve(pack));
      packCache.set(`ready:${key}`, pack);
      return pack;
    }).catch(() => null);
    packCache.set(key, p);
    return p;
  }

  function getRetroWaves(ctx) {
    if (wavesByCtx.has(ctx)) return wavesByCtx.get(ctx);
    const makeDuty = (duty, maxH = 18) => {
      const real = new Float32Array(maxH + 1), imag = new Float32Array(maxH + 1);
      for (let n = 1; n <= maxH; n++) imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
      return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    };
    // Authentic 32-step 4-bit quantized NES triangle loop at 261.6256 Hz (C4)
    const baseHz = 261.6256;
    const len = Math.max(64, Math.round(ctx.sampleRate / baseHz));
    const triBuf = ctx.createBuffer(1, len, ctx.sampleRate), d = triBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const step = Math.floor(((i / len) * 32)) % 32;
      const lvl = step < 16 ? step : 31 - step; // 0..15 stepped staircase
      d[i] = (lvl / 7.5) - 1;
    }
    const w = { pulse25: makeDuty(0.25), pulse12: makeDuty(0.125), triBuf, triHz: ctx.sampleRate / len };
    wavesByCtx.set(ctx, w);
    return w;
  }

  function sectionFor(take = 0, beat = true, seed = 0) {
    if (take <= 0) return "melody";
    const pool = beat
      ? ["melody", "breakdown", "leadSolo", "bass", "drums", "perc"]
      : ["melody", "breakdown", "leadSolo", "bass"];
    let prev = "melody";
    const R = rnd(1409 + ((seed >>> 0) % 1000003));
    R(); R();
    for (let t = 1; t <= take; t++) {
      const avail = pool.filter((x) => x !== prev);
      prev = avail[Math.floor(R() * avail.length)];
    }
    return prev;
  }

  function improvise(song, take) {
    const R = rnd(101 + take * 7919), scale = MAJOR.map((s) => (s + NOTE[song.key]) % 12);
    const inKey = (m) => scale.includes(((m % 12) + 12) % 12);
    const step = (m, dir) => { let n = m + dir; while (!inKey(n)) n += dir; return n; };
    const bars = barsOf(song), flat = [];
    bars.forEach((bar, bi) => {
      let b = 0;
      for (const [n, d] of parse(bar.m)) { if (n !== "r") flat.push({ m: midi(n), at: bi * song.beats + b, d, bar: bi }); b += d; }
    });
    const out = [];
    flat.forEach((n, i) => {
      const next = flat[i + 1], vel = 0.84 + R() * 0.16;
      if (n.d >= 2 && next && R() < 0.35) {
        const hold = n.d - 1;
        out.push({ m: n.m, at: n.at, d: hold, vel });
        const dir = next.m >= n.m ? 1 : -1;
        for (let k = 0; k < 2; k++) out.push({ m: step(n.m, (k + 1) * dir), at: n.at + hold + k * 0.5, d: 0.45, vel: vel * 0.82 });
        return;
      }
      out.push({ m: n.m, at: n.at, d: Math.max(0.22, n.d * 0.88), vel });
    });
    return out;
  }

  function schedule(ctx, out, id, when = ctx.currentTime, opts = {}) {
    const song = SONGS[id] || SONGS[Object.keys(SONGS)[0]];
    const spb = 60 / song.bpm, loops = opts.loops ?? 1, beat = opts.beat !== false, len = loopLength(id);
    const total = loops * len, style = STYLES[opts.style] ? opts.style : "fm16";
    const swAmt = song.swing ?? 0;
    const swing = (b) => (swAmt && Math.abs((b % 0.5) - 0.25) < 1e-6 ? b + swAmt : b);
    const [r0, r1] = opts.range ?? [-Infinity, Infinity], inR = (b) => b >= r0 && b < r1;

    const rawPack = opts.pack ?? packCache.get(`ready:arc:${ctx.sampleRate}`);
    let pack = null;
    if (rawPack) {
      pack = packByCtx.get(ctx) || cloneToCtx(ctx, rawPack);
      packByCtx.set(ctx, pack);
    }
    const waves = getRetroWaves(ctx);

    // Master rack: gentle glue compressor + style filter + clean retro room verb + crisp 1/8 stereo delay
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.56;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 6; comp.ratio.value = 4.0; comp.attack.value = 0.003; comp.release.value = 0.14;
    const toneCap = ctx.createBiquadFilter(); toneCap.type = "lowpass";
    toneCap.frequency.value = style === "snes" ? 6200 : style === "hybrid" ? 7600 : 9200;
    toneCap.Q.value = 0.2;
    toneCap.connect(comp); comp.connect(master); master.connect(out);

    const dry = ctx.createGain(); dry.connect(toneCap);
    const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.1), ctx.sampleRate), IR = rnd(47);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < d.length; i++) { lp += 0.3 * ((IR() * 2 - 1) - lp); d[i] = lp * Math.exp(-i / (ctx.sampleRate * 0.26)) * 1.6; }
    }
    const verb = ctx.createConvolver(), verbIn = ctx.createGain();
    verb.buffer = ir; verbIn.gain.value = style === "snes" ? 0.26 : 0.21;
    verbIn.connect(verb); verb.connect(toneCap);

    const echo = ctx.createDelay(1), fb = ctx.createGain(), echoIn = ctx.createGain(), echoOut = ctx.createGain();
    echo.delayTime.value = spb / 2; fb.gain.value = 0.22; echoIn.gain.value = 1; echoOut.gain.value = 0.14;
    echoIn.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(echoOut); echoOut.connect(dry);

    const bus = (rv = 0.3, ec = 0) => {
      const g = ctx.createGain(); g.connect(dry);
      if (rv) { const vg = ctx.createGain(); vg.gain.value = rv; g.connect(vg); vg.connect(verbIn); }
      if (ec) { const eg = ctx.createGain(); eg.gain.value = ec; g.connect(eg); eg.connect(echoIn); }
      return g;
    };
    const leadBus = bus(0.32, 0.28);
    const soloBus = bus(0.36, 0.32);
    const sparkBus = bus(0.45, 0.26);
    const keysBus = bus(0.28, 0.08);
    const bassBus = bus(0.04, 0);
    const kitBus = bus(0.18, 0);

    const playZone = (bankName, m, ts, dur, vel, dest, lpHz, rel = 0.12, gainScale = 1.0) => {
      const list = pack?.zones?.[bankName];
      if (!list?.length) return;
      let best = list[0];
      for (let i = 1; i < list.length; i++) if (Math.abs(list[i].midi - m) < Math.abs(best.midi - m)) best = list[i];
      const src = ctx.createBufferSource();
      src.buffer = best.buf;
      src.playbackRate.value = 2 ** ((m - best.midi) / 12);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lpHz;
      const g = ctx.createGain(), amp = Math.min(1.0, Math.max(0.04, vel)) * gainScale;
      g.gain.setValueAtTime(0, ts);
      g.gain.linearRampToValueAtTime(amp, ts + 0.004);
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.04, dur), rel);
      src.connect(lp); lp.connect(g); g.connect(dest);
      src.start(ts);
      src.stop(ts + dur + rel * 5 + 0.12);
    };

    const playChip = (kind, m, ts, dur, vel, dest, gainScale = 1.0) => {
      const freq = 440 * 2 ** ((m - 69) / 12);
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      const amp = Math.min(1.0, Math.max(0.04, vel)) * gainScale;
      if (kind === "nesTri") {
        const src = ctx.createBufferSource();
        src.buffer = waves.triBuf; src.loop = true; src.playbackRate.value = freq / waves.triHz;
        lp.frequency.value = 2400;
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.48, ts + 0.005);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur), 0.05);
        src.connect(lp); lp.connect(g); g.connect(dest);
        src.start(ts); src.stop(ts + dur + 0.25);
        return;
      }
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(kind === "pulse12" ? waves.pulse12 : waves.pulse25);
      osc.frequency.setValueAtTime(freq, ts);
      if (dur >= 0.32) {
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, ts); lg.gain.linearRampToValueAtTime(freq * 0.0055, ts + 0.16);
        lfo.connect(lg); lg.connect(osc.frequency); lfo.start(ts); lfo.stop(ts + dur + 0.2);
      }
      lp.frequency.value = kind === "pulse12" ? 3600 : 4400;
      g.gain.setValueAtTime(0, ts);
      g.gain.linearRampToValueAtTime(amp * (kind === "pulse12" ? 0.18 : 0.24), ts + 0.005);
      g.gain.exponentialRampToValueAtTime(Math.max(0.01, amp * (kind === "pulse12" ? 0.1 : 0.16)), ts + Math.min(0.18, dur * 0.6));
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.04, dur), 0.055);
      osc.connect(lp); lp.connect(g); g.connect(dest);
      osc.start(ts); osc.stop(ts + dur + 0.25);
    };

    const hitDrum = (kind, t, vol = 0.6) => {
      const ts = Math.max(0.005, t), buf = pack?.drums?.[kind];
      if (!buf) return;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      const cfg = {
        kick:    { scale: 0.92, lp: 1500, rate: 1.0 },
        snare:   { scale: 0.58, lp: 5800, rate: 1.0 },
        clap:    { scale: 0.48, lp: 5600, rate: 1.0 },
        hat:     { scale: 0.36, lp: 6800, rate: 1.04 },
        hatOpen: { scale: 0.38, lp: 6400, rate: 1.0 },
        ride:    { scale: 0.42, lp: 6400, rate: 1.0 },
        tomHi:   { scale: 0.64, lp: 3800, rate: 1.08 },
        tomLo:   { scale: 0.68, lp: 3000, rate: 0.98 },
        cowbell: { scale: 0.40, lp: 5200, rate: 1.0 },
        shaker:  { scale: 0.40, lp: 6600, rate: 1.02 },
      }[kind] || { scale: 0.5, lp: 5500, rate: 1.0 };
      src.playbackRate.value = cfg.rate;
      lp.frequency.value = cfg.lp;
      const g = ctx.createGain(); g.gain.value = vol * cfg.scale;
      src.connect(lp); lp.connect(g); g.connect(kitBus);
      src.start(ts);
    };

    const scalePCs = MAJOR.map((s) => (s + NOTE[song.key]) % 12);
    const inKey = (m) => scalePCs.includes(((m % 12) + 12) % 12);
    const pickNoRepeat = (count, prev, PR) => {
      const avail = [];
      for (let i = 0; i < count; i++) if (i !== prev) avail.push(i);
      return avail[Math.floor(PR() * avail.length)];
    };
    const seedBase = opts.seed ?? 0;

    for (let L = 0; L < loops; L++) {
      const t0 = when + L * len, take = (opts.take ?? 0) + L, CR = rnd(67 + take * 139 + (seedBase % 100003));
      const sec = opts.section && opts.section !== "auto" ? opts.section : sectionFor(take, beat, seedBase);
      const bars = barsOf(song), nBars = bars.length, waltz = song.beats === 3;

      const chords = [];
      bars.forEach((bar, bi) => { let b = 0; for (const [name, d] of parse(bar.c)) { chords.push({ ...chordOf(name), at: bi * song.beats + b, d }); b += d; } });

      // 1. Melody & Breakdown sparkles
      if (sec === "melody") {
        for (const n of improvise(song, take)) {
          const ts = Math.max(0.005, t0 + swing(n.at) * spb);
          if (!inR(n.at) || ts < 0 || (!opts.range && ts < when)) continue;
          const dur = n.d * spb;
          if (style === "fm16") {
            playZone("clavi", n.m + 12, ts, dur, n.vel * 0.78, leadBus, 4800, 0.12, 0.72);
            if (n.d >= 1.25) playZone("glock", n.m + 12, ts, Math.min(0.6, dur), n.vel * 0.45, sparkBus, 6500, 0.18, 0.48);
          } else if (style === "snes") {
            playZone("marimba", n.m + 12, ts, dur, n.vel * 0.88, leadBus, 4600, 0.12, 0.85);
            if (n.d >= 1.25) playZone("glock", n.m + 12, ts, Math.min(0.6, dur), n.vel * 0.42, sparkBus, 6000, 0.18, 0.44);
          } else {
            playChip("pulse25", n.m + 12, ts, dur * 0.9, n.vel * 0.82, leadBus, 0.78);
            if (n.d >= 1.25) playZone("glock", n.m + 12, ts, Math.min(0.55, dur), n.vel * 0.4, sparkBus, 6200, 0.16, 0.42);
          }
        }
      } else if (sec === "breakdown") {
        // Gentle chime sparkles on beat 1 & offbeat chord tones
        chords.forEach((ch, ci) => {
          const v = VOICE[ch.kind].map((x) => 72 + ch.root + x);
          const steps = ch.d >= 4 ? [0, 1, 2, 3] : [0, 1.5];
          steps.forEach((off, idx) => {
            if (off < ch.d && inR(ch.at + off)) {
              const ts = Math.max(0.005, t0 + (ch.at + off) * spb);
              const note = v[(ci + idx) % v.length];
              if (style === "hybrid") playChip("pulse12", note, ts, 0.28 * spb, 0.36, sparkBus, 0.42);
              else playZone("glock", note, ts, 0.55 * spb, 0.42, sparkBus, 5600, 0.22, 0.44);
            }
          });
        });
      } else if (sec === "leadSolo") {
        // Non-repeating 4-motif 90s Japanese Jazz Fusion Lead Solo
        const SR = rnd(503 + take * 1777 + (seedBase % 99961));
        const soloBars = Math.ceil(nBars / 2), phrases = [];
        for (let p = 0, prevS = -1; p < soloBars; p++) { prevS = pickNoRepeat(4, prevS, SR); phrases.push(prevS); }
        chords.forEach((ch) => {
          const bar = Math.floor(ch.at / song.beats);
          const pat = phrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          const root = 60 + ch.root + (ch.root > 5 ? 0 : 12), third = root + (ch.kind === "m" ? 3 : 4), fifth = root + 7, sev = root + (ch.kind === "maj" ? 9 : 10), oct = root + 12;
          const dia = (m, dir) => { let c = m + dir; while (!inKey(c)) c += dir > 0 ? 1 : -1; return c; };
          let seq;
          if (pat === 0) {
            // Syncopated J-Fusion climb & octave tag
            seq = b2
              ? [[0, oct, 0.45], [0.5, fifth, 0.45], [1, dia(fifth, -1), 0.45], [1.5, third, 0.7], [2.5, fifth, 0.45], [3, oct, 0.7]]
              : [[0, root, 0.45], [0.5, third, 0.45], [1, fifth, 0.45], [1.5, sev, 0.7], [2.5, oct, 0.45], [3, root + 14, 0.75]];
          } else if (pat === 1) {
            // Playful 16th-note fusion cascade + hold
            seq = b2
              ? [[0, root + 14, 0.9], [1, oct, 0.45], [1.5, sev, 0.45], [2, fifth, 1.3]]
              : [[0, third, 0.45], [0.5, fifth, 0.45], [1, oct, 0.3], [1.25, root + 14, 0.3], [1.5, oct, 0.65], [2.5, fifth, 0.45], [3, third, 0.75]];
          } else if (pat === 2) {
            // Singing lyrical 9th phrase (Sakura / Casiopea ballad-fusion vibe)
            seq = b2
              ? [[0, oct, 0.9], [1, dia(oct, 1), 0.45], [1.5, oct, 0.45], [2, fifth, 1.4]]
              : [[0, root + 14, 1.35], [1.5, oct, 0.45], [2, sev, 0.9], [3, fifth, 0.8]];
          } else {
            // Bouncy pentatonic riff
            seq = b2
              ? [[0, fifth, 0.45], [0.75, oct, 0.45], [1.5, root + 14, 0.65], [2.5, oct, 0.45], [3, fifth, 0.75]]
              : [[0, oct, 0.45], [0.5, fifth, 0.45], [1, third, 0.45], [1.5, root, 0.45], [2, third, 0.45], [2.5, fifth, 0.9]];
          }
          const tradeSax = Math.floor(bar / 2) % 2 === 0;
          for (const [o, m, d] of seq) if (o < ch.d - 0.1 && inR(ch.at + o)) {
            const ts = Math.max(0.005, t0 + swing(ch.at + o) * spb);
            const dur = Math.min(d, ch.d - o - 0.05) * spb;
            if (tradeSax) {
              playZone("sax", Math.min(82, m), ts, dur, 0.7, soloBus, 5000, 0.11, 0.66);
            } else if (style === "fm16") {
              playZone("clavi", m, ts, dur, 0.72, soloBus, 5000, 0.11, 0.64);
            } else if (style === "snes") {
              playZone("marimba", m, ts, dur, 0.8, soloBus, 4800, 0.11, 0.78);
            } else {
              playChip("pulse25", m, ts, dur * 0.9, 0.72, soloBus, 0.7);
            }
          }
        });
      }

      // 2. Chords & Bass (all sections)
      const BR = rnd(317 + take * 991 + (seedBase % 99991));
      const bassMotifs = [];
      for (let ci = 0, prevB = -1; ci < chords.length; ci++) { prevB = pickNoRepeat(5, prevB, BR); bassMotifs.push(prevB); }
      const bassRoot = (r) => 24 + r + (r > 6 ? 0 : 12);

      chords.forEach((ch, ci) => {
        const nx = chords[(ci + 1) % chords.length], base = bassRoot(ch.root);
        const voicing = VOICE[ch.kind].map((v) => 48 + ch.root + v).map((m) => (m > 64 ? m - 12 : m));

        // Chords comping per section + style
        let hits;
        if (sec === "breakdown") hits = [0, ch.d >= 4 ? 2 : null];
        else if (sec === "drums" || sec === "perc" || sec === "bass") hits = [0, ch.d >= 4 ? 2.5 : null];
        else hits = waltz ? [0, ch.d >= 2 ? 1.5 : null, ch.d >= 3 ? 2.5 : null] : [0, ch.d >= 2 ? 0.75 : null, ch.d >= 2 ? 1.5 : null, ch.d >= 4 ? 2.5 : null, ch.d >= 4 ? 3.25 : null];

        const kVel = sec === "breakdown" ? 0.34 : (sec === "drums" || sec === "perc" || sec === "bass") ? 0.32 : 0.44;
        for (const h of hits) if (h != null && h < ch.d && inR(ch.at + h)) {
          const ts = Math.max(0.005, t0 + swing(ch.at + h) * spb);
          const dur = (sec === "breakdown" ? Math.min(1.8, ch.d - h) : (h === 0 ? 0.48 : 0.28)) * spb;
          if (style === "snes") {
            for (const m of voicing) {
              playZone("harpsi", m + 12, ts, dur * 0.9, kVel * 0.62, keysBus, 4400, 0.14, 0.48);
              if (h === 0 || sec === "breakdown") playZone("fmp", m + 12, ts, dur, kVel * 0.42, keysBus, 2400, 0.22, 0.38);
            }
          } else {
            for (const m of voicing) playZone("fmp", m + 12, ts, dur, kVel, keysBus, sec === "breakdown" ? 2400 : 3400, sec === "breakdown" ? 0.26 : 0.14, 0.56);
          }
        }
        // Subtle 16th chip arp texture in hybrid Main Theme & Breakdown
        if (style === "hybrid" && (sec === "melody" || sec === "breakdown")) {
          const stepSz = sec === "breakdown" ? 0.5 : 0.25;
          for (let q = 0, stepIdx = 0; q < ch.d - 0.05; q += stepSz, stepIdx++) if (inR(ch.at + q)) {
            const ts = Math.max(0.005, t0 + (ch.at + q) * spb);
            const m = voicing[stepIdx % voicing.length] + 12;
            playChip("pulse12", m, ts, stepSz * 0.72 * spb, sec === "breakdown" ? 0.2 : 0.32, keysBus, 0.4);
          }
        }

        // Bass lines
        const nb = bassRoot(nx.root), third = ch.kind === "m" ? 3 : 4;
        const bd = (o, d) => Math.max(0.06, Math.min(d, ch.d - o - 0.04)) * spb;
        const playBassNote = (m, o, d, vel, isSolo = false) => {
          if (o >= ch.d - 0.05 || !inR(ch.at + o)) return;
          const ts = Math.max(0.005, t0 + swing(ch.at + o) * spb), dur = bd(o, d);
          if (style === "hybrid") playChip("nesTri", m, ts, dur, vel, bassBus, isSolo ? 1.0 : sec === "breakdown" ? 0.62 : 0.86);
          else if (style === "snes") playZone("bass", m, ts, dur, vel, bassBus, isSolo ? 2400 : 1400, 0.09, isSolo ? 0.98 : 0.88);
          else playZone("clavi", m, ts, dur, vel, bassBus, isSolo ? 2800 : 1350, 0.08, isSolo ? 0.85 : 0.74);
        };

        if (sec === "bass") {
          // 5 non-repeating funky 90s fusion bass solo motifs
          const hi = base + 12, sev = ch.kind === "maj" ? 9 : 10, motif = bassMotifs[ci];
          const clampB = (m) => Math.max(36, Math.min(60, m));
          const dia = (m, dir) => { let c = m + dir; while (!inKey(c)) c += dir > 0 ? 1 : -1; return clampB(c); };
          let seq;
          if (motif === 0) seq = [[0, base, 0.4], [0.5, hi, 0.4], [1, hi + 7, 0.4], [1.5, hi + 12, 0.45], [2.25, hi + sev, 0.4], [3, dia(hi + 12, -1), 0.7]];
          else if (motif === 1) seq = [[0, hi, 0.6], [0.75, base, 0.4], [1.5, hi + 7, 0.7], [2.5, hi + 12, 0.4], [3, hi + third, 0.45], [3.5, hi, 0.4]];
          else if (motif === 2) seq = [[0, hi + third, 0.9], [1, hi + 7, 0.45], [1.5, hi + 12, 0.9], [2.75, hi + sev, 0.45], [3.25, hi + 7, 0.6]];
          else if (motif === 3) seq = [[0, hi, 0.45], [0.5, hi + third, 0.45], [1, hi + 7, 0.45], [1.5, hi + sev, 0.45], [2, hi + 12, 0.8], [3, hi + 7, 0.7]];
          else seq = [[0, base, 0.45], [0.5, hi, 0.45], [1.25, hi + third, 0.45], [2, hi + 7, 0.7], [3, hi + sev, 0.45], [3.5, hi, 0.45]];
          for (const [o, m, d] of seq) playBassNote(clampB(m), o, d, o === 0 ? 0.92 : 0.82, true);
        } else if (sec === "breakdown") {
          playBassNote(base, 0, Math.min(1.8, ch.d - 0.1), 0.62, false);
          if (ch.d >= 4) playBassNote(base + 7, 2, 1.5, 0.52, false);
        } else if (sec === "drums" || sec === "perc") {
          playBassNote(base, 0, 0.55, 0.74, false);
          if (ch.d >= 3) playBassNote(base + 7, waltz ? 1.5 : 2, 0.45, 0.66, false);
        } else {
          // Upbeat octave-hopping J-Fusion bassline
          const line = waltz
            ? [[0, base, 0.85], [1, base + 12, 0.45], [1.5, base + 7, 0.45], [2, nb + (nb > base + 5 ? -1 : 1), 0.7]]
            : ch.d >= 4
              ? [[0, base, 0.7], [0.75, base + 12, 0.35], [1.5, base + 7, 0.45], [2, base, 0.65], [2.75, base + 12, 0.35], [3.25, base + third, 0.35], [3.5, nb + (nb > base + 5 ? -1 : 1), 0.45]]
              : [[0, base, 0.7], [0.75, base + 12, 0.35], [1.5, base + 7, 0.45]];
          for (const [o, m, d] of line) playBassNote(m, o, d, o === 0 ? 0.84 : 0.72, false);
        }
      });

      if (!beat) continue;

      // 3. Drums & Percussion per section
      if (sec === "breakdown") {
        // Relaxed breakdown: soft shaker 8ths + gentle kick beat 1 + airy ride beat 3 + soft pickup into next chorus
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            hitDrum("shaker", t, inBar === 0 ? 0.28 : 0.2);
            hitDrum("shaker", t + 0.5 * spb, 0.16);
            if (inBar === 0) hitDrum("kick", t, 0.44);
            if (waltz ? inBar === 1 : inBar === 2) hitDrum("ride", t, 0.26);
            if (bar === nBars - 1 && inBar === song.beats - 1) {
              hitDrum("snare", t, 0.34);
              hitDrum("tomHi", t + 0.35 * spb, 0.38);
              hitDrum("tomLo", t + 0.7 * spb, 0.44);
            }
          }
        }
      } else if (sec === "bass") {
        // Tight fusion pocket under bass solo
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            hitDrum("ride", t, inBar === 0 ? 0.32 : 0.22);
            hitDrum("hat", t + 0.5 * spb, 0.2);
            if (inBar === 0) hitDrum("kick", t, 0.44);
            if (waltz ? inBar === 1 : (inBar === 1 || inBar === 3)) hitDrum("hat", t, 0.26);
          }
        }
      } else if (sec === "drums") {
        // Pure Drum Kit Solo (kick, snare, clap, hat, hatOpen, ride, tomHi, tomLo ONLY — ZERO cowbell/shaker)
        const DR = rnd(709 + take * 1997 + (seedBase % 99989));
        const nPhrases = Math.ceil(nBars / 2), drumPhrases = [];
        for (let p = 0, prevD = -1; p < nPhrases; p++) { prevD = pickNoRepeat(4, prevD, DR); drumPhrases.push(prevD); }
        for (let bar = 0; bar < nBars; bar++) {
          const pat = drumPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, off = t + 0.5 * spb;
            if (bar % 4 === 3 && inBar === song.beats - 1) {
              hitDrum("snare", t, 0.5);
              hitDrum("tomHi", t + spb / 3, 0.52);
              hitDrum("tomLo", t + (2 * spb) / 3, 0.56);
              continue;
            }
            const back = waltz ? inBar === 1 : (inBar === 1 || inBar === 3);
            if (pat === 0) {
              hitDrum("ride", t, inBar === 0 ? 0.34 : 0.24);
              if (inBar === 0) hitDrum("kick", t, 0.54);
              if (back) hitDrum("snare", t, 0.48);
              if (!b2 && inBar === 2) hitDrum("kick", off, 0.46);
              if (b2 && inBar === (waltz ? 2 : 3)) hitDrum("clap", off, 0.42);
            } else if (pat === 1) {
              const open = b2 && inBar === (waltz ? 0 : 1);
              hitDrum(open ? "hatOpen" : "hat", t, open ? 0.36 : 0.32);
              hitDrum("hat", off, 0.24);
              if (inBar === 0) hitDrum("kick", t, 0.56);
              if (back) hitDrum("snare", t, 0.46);
              if (b2 && inBar === (waltz ? 2 : 2)) hitDrum("kick", off, 0.48);
            } else if (pat === 2) {
              if (inBar === 0) { hitDrum("ride", t, 0.28); hitDrum("kick", t, 0.5); }
              if (back) hitDrum("hat", t, 0.28);
              if (!b2) { if (inBar === 1) hitDrum("tomHi", off, 0.52); if (inBar === 2) hitDrum("tomLo", t, 0.54); }
              else { if (inBar === 0) hitDrum("tomHi", off, 0.5); if (inBar === 1) hitDrum("tomLo", off, 0.52); if (inBar === 2) hitDrum("kick", t, 0.52); }
            } else {
              hitDrum("ride", t, 0.26);
              if (back) hitDrum("hat", t, 0.28);
              if (!b2) { if (inBar === 0) hitDrum("kick", t, 0.5); if (inBar === 1 || inBar === 2) hitDrum("snare", inBar === 2 ? off : t, 0.46); }
              else { if (inBar === 0) hitDrum("kick", t, 0.56); if (inBar === 1) hitDrum("tomHi", t, 0.5); if (inBar === 2) hitDrum("tomLo", t, 0.54); }
            }
          }
        }
      } else if (sec === "perc") {
        // Dedicated Percussion Break (cowbell, shaker, clap, tomHi, tomLo ONLY — ZERO snare/kick/hat/ride)
        const PR = rnd(887 + take * 2113 + (seedBase % 99971));
        const nPhrases = Math.ceil(nBars / 2), percPhrases = [];
        for (let p = 0, prevP = -1; p < nPhrases; p++) { prevP = pickNoRepeat(4, prevP, PR); percPhrases.push(prevP); }
        for (let bar = 0; bar < nBars; bar++) {
          const pat = percPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, off = t + 0.5 * spb;
            hitDrum("shaker", t, inBar === 0 ? 0.34 : 0.26);
            hitDrum("shaker", off, 0.24);
            if (pat === 0) {
              if (inBar === 0) hitDrum("cowbell", t, 0.42);
              if (!b2 && inBar === 1) hitDrum("clap", t, 0.44);
              if (inBar === 2) hitDrum("cowbell", off, 0.4);
              if (b2 && !waltz && inBar === 3) hitDrum("clap", t, 0.46);
            } else if (pat === 1) {
              if (!b2) { if (inBar === 0) hitDrum("tomHi", off, 0.5); if (inBar === 1) hitDrum("tomLo", t, 0.52); }
              else { if (inBar === 1) hitDrum("tomHi", t, 0.5); if (inBar === 2) hitDrum("tomLo", off, 0.52); }
              if (inBar === (waltz ? 2 : 3)) hitDrum("clap", t, 0.42);
            } else if (pat === 2) {
              if (inBar === 0) hitDrum("cowbell", t, 0.4);
              if (inBar === 1) hitDrum("cowbell", off, 0.36);
              if (inBar === 2) hitDrum("clap", t, 0.44);
              if (b2 && inBar === (waltz ? 2 : 3)) hitDrum("tomLo", off, 0.5);
            } else {
              if (!b2) { if (inBar === 0) hitDrum("clap", t, 0.44); if (inBar === 2) hitDrum("cowbell", off, 0.4); }
              else { if (inBar === 0) hitDrum("tomHi", t, 0.5); if (inBar === 1) hitDrum("tomLo", off, 0.52); if (inBar === 2) hitDrum("cowbell", t, 0.38); }
            }
          }
        }
      } else {
        // Upbeat 90s Japanese Jazz Fusion Kit for melody & leadSolo
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, off = t + 0.5 * spb;
            if (bar % 4 === 3 && inBar === song.beats - 1) {
              hitDrum("snare", t, 0.48);
              hitDrum("tomHi", t + 0.33 * spb, 0.5);
              hitDrum("tomLo", t + 0.66 * spb, 0.54);
              continue;
            }
            // Driving 8th hats + crisp fusion ride bell/hatOpen lift
            const openLift = !waltz && inBar === 3 && bar % 2 === 1;
            hitDrum(sec === "leadSolo" ? "ride" : "hat", t, inBar === 0 ? 0.36 : 0.28);
            hitDrum(openLift ? "hatOpen" : "hat", off, openLift ? 0.34 : 0.24);
            if (waltz) {
              if (inBar === 0) hitDrum("kick", t, 0.56);
              if (inBar === 1) hitDrum("snare", t, 0.48);
              if (inBar === 2) { hitDrum("kick", off, 0.42); if (bar % 2 === 1) hitDrum("clap", t, 0.36); }
            } else {
              if (inBar === 0) hitDrum("kick", t, 0.62);
              if (inBar === 1 || inBar === 3) {
                hitDrum("snare", t, 0.52);
                if (inBar === 3 && bar % 2 === 1) hitDrum("clap", t, 0.36);
              }
              if (inBar === 2) { hitDrum("kick", off, 0.54); if (bar % 2 === 1) hitDrum("kick", t + 0.75 * spb, 0.42); }
            }
          }
        }
      }
    }
    return total;
  }

  const made = {};
  function render(id, { take = 0, sampleRate = 48000, beat = true, style = "fm16", section = "auto", seed = 0 } = {}) {
    const k = [id, take, sampleRate, beat, style, section, seed].join("|");
    return (made[k] ??= (async () => {
      const pack = await preparePack(sampleRate);
      const song = SONGS[id], spb = 60 / song.bpm, beats = barsOf(song).length * song.beats, len = beats * spb;
      const N = Math.ceil(len * sampleRate), out = [new Float32Array(N), new Float32Array(N)], PRE = 0.5, TAIL = 1.8;
      const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const starts = [];
      for (let b = 0; b < beats; b += song.beats) starts.push(b);
      for (let i = 0; i < starts.length; i += 4) {
        const chunk = await Promise.all(starts.slice(i, i + 4).map(async (b) => {
          const c = new Off(2, Math.ceil((song.beats * spb + PRE + TAIL) * sampleRate), sampleRate);
          schedule(c, c.destination, id, PRE - b * spb, { take, beat, style, section, seed, pack, range: [b, b + song.beats] });
          return { b, buf: await c.startRendering() };
        }));
        for (const { b, buf } of chunk) {
          const at = Math.round((b * spb - PRE) * sampleRate);
          for (let ch = 0; ch < 2; ch++) {
            const d = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1)), o = out[ch];
            for (let j = 0; j < d.length; j++) o[(((at + j) % N) + N) % N] += d[j];
          }
        }
      }
      return { sampleRate, channels: out, duration: len };
    })());
  }

  root.ArcadeMusic = { STYLES, SECTIONS, SONGS, preparePack, sectionFor, improvise, loopLength, schedule, render };
})(typeof window !== "undefined" ? window : globalThis);
