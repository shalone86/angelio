// Pop / Jazz / Hip-Hop Studio Band engine with 5 silky Melody Lead Timbres (Dec 17, 2026):
// Rhythm section: FreePats MuldjordKit (dry studio kick/snare/hats/toms) + Yamaha Electric Bass / Upright Pizz
//   + Soft Knight Upright / Soft E-Piano chords + Breakdown + Solos.
// Switchable Lead Melodies:
//   "epiano"       - Warm E-Piano (FreePats FM-Piano1 v60 + gentle Rhodes tremolo)
//   "upright"      - Silky Upright (VCSL Knight Upright vl1, warm 2800Hz LP + soft E-Piano chords)
//   "analogSynth"  - Warm Analog Synth (dual detuned 10-harmonic Juno wave + 2200->880Hz filter env)
//   "softChiptune" - Silky Chiptune (rounded 5-harmonic flute-pulse + sine weight, 1750->980Hz LP)
//   "fluteKeys"    - Jazz Flute + Keys (VSCO-2-CE breathy flute in G4–G5 + warm E-Piano chords)
(function (root) {
  "use strict";

  const STYLES = {
    epiano:       { label: "Warm E-Piano",       short: "Warm E-Piano",   blur: "Soft Rhodes E-Piano + MuldjordKit + Electric Bass" },
    upright:      { label: "Silky Upright",      short: "Silky Upright",  blur: "Knight Upright Piano + MuldjordKit + Electric Bass" },
    analogSynth:  { label: "Warm Analog Synth",  short: "Analog Synth",   blur: "Detuned Warm Analog Lead + MuldjordKit + Electric Bass" },
    softChiptune: { label: "Silky Chiptune",     short: "Silky Chiptune", blur: "Warm Rounded Chiptune Lead + MuldjordKit + Electric Bass" },
    fluteKeys:    { label: "Jazz Flute + Keys",  short: "Flute + Keys",   blur: "Breathy Jazz Flute + E-Piano + MuldjordKit + Bass" },
  };

  const SECTIONS = {
    auto:      "Auto Rotate",
    melody:    "Main Theme",
    breakdown: "Breakdown",
    leadSolo:  "Band Solo",
    bass:      "Bass Solo",
    drums:     "Drum Solo",
    perc:      "Percussion",
  };

  const ARCADE_BPM = {
    "adeste":               112,
    "veni-emmanuel":        108,
    "silent-night":         120,
    "holy-god":             124,
    "joyful-bossa":         120,
    "holy-hiphop":          102,
    "all-creatures-blues":  114,
    "praise-bright":        126,
    "we-three-kings-bossa": 122,
    "amazing-grace-lofi":   100,
  };

  const SONGS = {};
  const baseSongs = root.LessonMusic?.SONGS || {};
  for (const [id, s] of Object.entries(baseSongs)) {
    SONGS[id] = {
      ...s,
      bpm: ARCADE_BPM[id] || Math.min(128, Math.round(s.bpm * 1.28)),
      swing: s.beats === 4 && s.drums !== "bossa" ? 0.06 : 0,
      arcadeStyle: s.drums === "rootbeer" || s.drums === "grape" ? "Pop / Hip-Hop Fusion"
        : s.drums === "bossa" || s.drums === "bossa3" ? "Sunny Pop-Bossa"
        : s.beats === 3 ? "Upbeat 3/4 Pop-Jazz"
        : "Pop / Jazz Fusion",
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
    const key = `band2:${sr}`;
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
      const rawZones = { epiano: [], ebass: [], piano: [], ubass: [], flute: [] };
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

  function getLeadWaves(ctx) {
    if (wavesByCtx.has(ctx)) return wavesByCtx.get(ctx);
    // Warm Analog Synth: 10 rolled-off harmonics (1/n^1.35) — silky Juno/Moog warmth, zero aliasing
    const aRe = new Float32Array(11), aIm = new Float32Array(11);
    for (let n = 1; n <= 10; n++) aIm[n] = 1 / (n ** 1.35);
    const analogWave = ctx.createPeriodicWave(aRe, aIm, { disableNormalization: false });
    // Silky Chiptune: rounded 5-harmonic flute-pulse
    const cRe = new Float32Array(6), cIm = new Float32Array([0, 1.0, 0.18, 0.28, 0.06, 0.08]);
    const chipWave = ctx.createPeriodicWave(cRe, cIm, { disableNormalization: false });
    const w = { analogWave, chipWave };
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
      const next = flat[i + 1], vel = 0.82 + R() * 0.16;
      if (n.d >= 2 && next && R() < 0.34) {
        const hold = n.d - 1;
        out.push({ m: n.m, at: n.at, d: hold, vel });
        const dir = next.m >= n.m ? 1 : -1;
        for (let k = 0; k < 2; k++) out.push({ m: step(n.m, (k + 1) * dir), at: n.at + hold + k * 0.5, d: 0.45, vel: vel * 0.82 });
        return;
      }
      out.push({ m: n.m, at: n.at, d: Math.max(0.24, n.d * 0.9), vel });
    });
    return out;
  }

  function schedule(ctx, out, id, when = ctx.currentTime, opts = {}) {
    const song = SONGS[id] || SONGS[Object.keys(SONGS)[0]];
    const spb = 60 / song.bpm, loops = opts.loops ?? 1, beat = opts.beat !== false, len = loopLength(id);
    const total = loops * len, style = STYLES[opts.style] ? opts.style : "epiano";
    const swAmt = song.swing ?? 0;
    const swing = (b) => (swAmt && Math.abs((b % 0.5) - 0.25) < 1e-6 ? b + swAmt : b);
    const [r0, r1] = opts.range ?? [-Infinity, Infinity], inR = (b) => b >= r0 && b < r1;

    const rawPack = opts.pack ?? packCache.get(`ready:band2:${ctx.sampleRate}`);
    let pack = null;
    if (rawPack) {
      pack = packByCtx.get(ctx) || cloneToCtx(ctx, rawPack);
      packByCtx.set(ctx, pack);
    }
    const waves = getLeadWaves(ctx);

    // Master studio bus: warm 6200Hz studio ceiling, silky room verb, warm 2400Hz damped 1/8 echo
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.58;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 3.4; comp.attack.value = 0.005; comp.release.value = 0.15;
    const toneCap = ctx.createBiquadFilter(); toneCap.type = "lowpass";
    toneCap.frequency.value = style === "softChiptune" ? 5600 : style === "analogSynth" ? 5800 : 6400;
    toneCap.Q.value = 0.22;
    toneCap.connect(comp); comp.connect(master); master.connect(out);

    const dry = ctx.createGain(); dry.connect(toneCap);
    const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.25), ctx.sampleRate), IR = rnd(73);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < d.length; i++) { lp += 0.24 * ((IR() * 2 - 1) - lp); d[i] = lp * Math.exp(-i / (ctx.sampleRate * 0.3)) * 1.55; }
    }
    const verb = ctx.createConvolver(), verbIn = ctx.createGain();
    verb.buffer = ir; verbIn.gain.value = 0.28;
    verbIn.connect(verb); verb.connect(toneCap);

    const echo = ctx.createDelay(1), fb = ctx.createGain(), echoLp = ctx.createBiquadFilter(), echoIn = ctx.createGain(), echoOut = ctx.createGain();
    echo.delayTime.value = spb / 2; fb.gain.value = 0.2; echoLp.type = "lowpass"; echoLp.frequency.value = 2400; echoIn.gain.value = 1; echoOut.gain.value = 0.14;
    echoIn.connect(echo); echo.connect(echoLp); echoLp.connect(fb); fb.connect(echo); echoLp.connect(echoOut); echoOut.connect(dry); echoOut.connect(verbIn);

    const bus = (rv = 0.28, ec = 0) => {
      const g = ctx.createGain(); g.connect(dry);
      if (rv) { const vg = ctx.createGain(); vg.gain.value = rv; g.connect(vg); vg.connect(verbIn); }
      if (ec) { const eg = ctx.createGain(); eg.gain.value = ec; g.connect(eg); eg.connect(echoIn); }
      return g;
    };
    const leadBus = bus(0.36, 0.26);
    const soloBus = bus(0.38, 0.26);
    const sparkBus = bus(0.42, 0.22);
    const keysBus = bus(0.28, 0.08);
    const bassBus = bus(0.04, 0);
    const kitBus = bus(0.16, 0);

    const playZone = (bankName, m, ts, dur, vel, dest, lpHz, rel = 0.16, gainScale = 1.0, att = 0.01, tremolo = false) => {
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
      g.gain.linearRampToValueAtTime(amp, ts + att);
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur), rel);
      let outNode = g;
      if (tremolo && dur >= 0.28) {
        // Gentle ±12% 4.2 Hz classic Rhodes amplitude tremolo
        const tg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        tg.gain.value = 0.92;
        lfo.frequency.value = 4.2; lg.gain.value = 0.11;
        lfo.connect(lg); lg.connect(tg.gain);
        lfo.start(ts); lfo.stop(ts + dur + rel * 5 + 0.14);
        g.connect(tg); outNode = tg;
      }
      src.connect(lp); lp.connect(g); outNode.connect(dest);
      src.start(ts);
      src.stop(ts + dur + rel * 5 + 0.14);
    };

    const playSynthLead = (kind, m, ts, dur, vel, dest, gainScale = 1.0) => {
      const freq = 440 * 2 ** ((m - 69) / 12);
      const lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass";
      const amp = Math.min(1.0, Math.max(0.04, vel)) * gainScale;
      if (kind === "analogSynth") {
        // Dual gently detuned (-5/+5c) 10-harmonic Juno analog voices + silky resonant LP envelope
        lp.Q.value = 1.3;
        lp.frequency.setValueAtTime(2200, ts);
        lp.frequency.exponentialRampToValueAtTime(880, ts + Math.min(0.28, dur + 0.05));
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.22, ts + 0.016);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.1);
        for (const cents of [-5, 5]) {
          const osc = ctx.createOscillator();
          osc.setPeriodicWave(waves.analogWave);
          osc.frequency.setValueAtTime(freq, ts);
          osc.detune.setValueAtTime(cents, ts);
          if (dur >= 0.34) {
            const lfo = ctx.createOscillator(), lg = ctx.createGain();
            lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, ts); lg.gain.linearRampToValueAtTime(freq * 0.004, ts + 0.18);
            lfo.connect(lg); lg.connect(osc.frequency); lfo.start(ts); lfo.stop(ts + dur + 0.45);
          }
          osc.connect(lp); osc.start(ts); osc.stop(ts + dur + 0.45);
        }
        lp.connect(g); g.connect(dest);
        return;
      }
      // Silky Cozy Chiptune: rounded 5-harmonic flute-pulse + pure sine warmth layer
      lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(1750, ts);
      lp.frequency.exponentialRampToValueAtTime(980, ts + Math.min(0.24, dur + 0.04));
      g.gain.setValueAtTime(0, ts);
      g.gain.linearRampToValueAtTime(amp * 0.24, ts + 0.014);
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.09);

      const pulse = ctx.createOscillator();
      pulse.setPeriodicWave(waves.chipWave);
      pulse.frequency.setValueAtTime(freq, ts);
      if (dur >= 0.34) {
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, ts); lg.gain.linearRampToValueAtTime(freq * 0.004, ts + 0.16);
        lfo.connect(lg); lg.connect(pulse.frequency); lfo.start(ts); lfo.stop(ts + dur + 0.4);
      }
      const sub = ctx.createOscillator(), subG = ctx.createGain();
      sub.type = "sine"; sub.frequency.setValueAtTime(freq, ts); subG.gain.value = 0.26;
      pulse.connect(lp); sub.connect(subG); subG.connect(lp);
      lp.connect(g); g.connect(dest);
      pulse.start(ts); pulse.stop(ts + dur + 0.4);
      sub.start(ts); sub.stop(ts + dur + 0.4);
    };

    const playLeadVoice = (leadStyle, m, ts, dur, vel, dest) => {
      if (leadStyle === "epiano") {
        playZone("epiano", m, ts, dur, vel * 0.72, dest, 2500, 0.18, 0.54, 0.01, true);
      } else if (leadStyle === "upright") {
        playZone("piano", m, ts, dur, vel * 0.66, dest, 2800, 0.18, 0.68, 0.01);
      } else if (leadStyle === "analogSynth") {
        playSynthLead("analogSynth", m, ts, dur, vel * 0.78, dest, 0.54);
      } else if (leadStyle === "softChiptune") {
        playSynthLead("softChiptune", m, ts, dur, vel * 0.78, dest, 0.56);
      } else {
        const note = Math.max(67, Math.min(79, m));
        playZone("flute", note, ts, dur, vel * 0.74, dest, 3400, 0.16, 0.58, 0.022);
      }
    };

    const hitDrum = (kind, t, vol = 0.6) => {
      const ts = Math.max(0.005, t), buf = pack?.drums?.[kind];
      if (!buf) return;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      const cfg = {
        kick:      { scale: 0.88, lp: 2400 },
        snare:     { scale: 0.64, lp: 5800 },
        snareSoft: { scale: 0.42, lp: 4200 },
        rim:       { scale: 0.50, lp: 4800 },
        hat:       { scale: 0.38, lp: 6800 },
        hatOpen:   { scale: 0.40, lp: 6400 },
        ride:      { scale: 0.40, lp: 6400 },
        tomHi:     { scale: 0.62, lp: 3800 },
        tomMid:    { scale: 0.64, lp: 3200 },
        tomFloor:  { scale: 0.70, lp: 2400 },
        shaker:    { scale: 0.36, lp: 6200 },
        wood:      { scale: 0.48, lp: 4600 },
        bongoHi:   { scale: 0.58, lp: 3600 },
        bongoLo:   { scale: 0.60, lp: 3000 },
      }[kind] || { scale: 0.5, lp: 5000 };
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
      const t0 = when + L * len, take = (opts.take ?? 0) + L;
      const sec = opts.section && opts.section !== "auto" ? opts.section : sectionFor(take, beat, seedBase);
      const bars = barsOf(song), nBars = bars.length, waltz = song.beats === 3;

      const chords = [];
      bars.forEach((bar, bi) => { let b = 0; for (const [name, d] of parse(bar.c)) { chords.push({ ...chordOf(name), at: bi * song.beats + b, d }); b += d; } });

      // 1. Tucked-in Silky Main Melody, Breakdown Sparkles & Band Lead Solos
      if (sec === "melody") {
        for (const n of improvise(song, take)) {
          const ts = Math.max(0.005, t0 + swing(n.at) * spb);
          if (!inR(n.at) || ts < 0 || (!opts.range && ts < when)) continue;
          playLeadVoice(style, n.m, ts, n.d * spb, n.vel, leadBus);
        }
      } else if (sec === "breakdown") {
        chords.forEach((ch, ci) => {
          const v = VOICE[ch.kind].map((x) => 67 + ch.root + x);
          const steps = ch.d >= 4 ? [0, 1.5, 2.5] : [0, 1.5];
          steps.forEach((off, idx) => {
            if (off < ch.d && inR(ch.at + off)) {
              const ts = Math.max(0.005, t0 + (ch.at + off) * spb);
              const note = v[(ci + idx) % v.length];
              playLeadVoice(style, note, ts, 0.55 * spb, 0.5, sparkBus);
            }
          });
        });
      } else if (sec === "leadSolo") {
        const SR = rnd(503 + take * 1777 + (seedBase % 99961));
        const soloBars = Math.ceil(nBars / 2), phrases = [];
        for (let p = 0, prevS = -1; p < soloBars; p++) { prevS = pickNoRepeat(4, prevS, SR); phrases.push(prevS); }
        chords.forEach((ch) => {
          const bar = Math.floor(ch.at / song.beats);
          const pat = phrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          const root = 60 + ch.root + (ch.root > 5 ? 0 : 12), third = root + (ch.kind === "m" ? 3 : 4), fifth = root + 7, sev = root + (ch.kind === "maj" ? 9 : 10), oct = Math.min(76, root + 12);
          const dia = (m, dir) => { let c = m + dir; while (!inKey(c)) c += dir > 0 ? 1 : -1; return Math.min(77, c); };
          let seq;
          if (pat === 0) {
            seq = b2
              ? [[0, oct, 0.48], [0.5, fifth, 0.48], [1, dia(fifth, -1), 0.48], [1.5, third, 0.75], [2.5, fifth, 0.48], [3, oct, 0.7]]
              : [[0, root, 0.48], [0.5, third, 0.48], [1, fifth, 0.48], [1.5, sev, 0.75], [2.5, oct, 0.5], [3, fifth, 0.75]];
          } else if (pat === 1) {
            seq = b2
              ? [[0, oct, 0.95], [1, sev, 0.48], [1.5, fifth, 0.48], [2, third, 1.3]]
              : [[0, third, 0.48], [0.5, fifth, 0.48], [1, oct, 0.75], [2, fifth, 0.48], [2.5, third, 0.85]];
          } else if (pat === 2) {
            seq = b2
              ? [[0, dia(oct, -1), 0.95], [1, fifth, 0.48], [1.5, oct, 0.48], [2, fifth, 1.3]]
              : [[0, oct, 1.35], [1.5, sev, 0.48], [2, fifth, 0.9], [3, third, 0.8]];
          } else {
            seq = b2
              ? [[0, fifth, 0.48], [0.75, oct, 0.48], [1.5, sev, 0.65], [2.5, fifth, 0.48], [3, third, 0.75]]
              : [[0, oct, 0.48], [0.5, fifth, 0.48], [1, third, 0.48], [1.5, root, 0.48], [2, third, 0.48], [2.5, fifth, 0.95]];
          }
          const tradePartner = Math.floor(bar / 2) % 2 === 1;
          const soloTimbre = tradePartner ? (style === "epiano" ? "fluteKeys" : "epiano") : style;
          for (const [o, m, d] of seq) if (o < ch.d - 0.1 && inR(ch.at + o)) {
            const ts = Math.max(0.005, t0 + swing(ch.at + o) * spb);
            const dur = Math.min(d, ch.d - o - 0.05) * spb;
            const note = Math.max(60, Math.min(76, m));
            playLeadVoice(soloTimbre, note, ts, dur, 0.86, soloBus);
          }
        });
      }

      // 2. Warm Band Chords & Bass (Upright or Soft E-Piano chords; Fingered E-Bass or Upright Bass)
      const BR = rnd(317 + take * 991 + (seedBase % 99991));
      const bassMotifs = [];
      for (let ci = 0, prevB = -1; ci < chords.length; ci++) { prevB = pickNoRepeat(5, prevB, BR); bassMotifs.push(prevB); }
      const bassRoot = (r) => 24 + r + (r > 6 ? 0 : 12);

      chords.forEach((ch, ci) => {
        const nx = chords[(ci + 1) % chords.length], base = bassRoot(ch.root);
        const voicing = VOICE[ch.kind].map((v) => 48 + ch.root + v).map((m) => (m > 62 ? m - 12 : m));

        let hits;
        if (sec === "breakdown") hits = [0, ch.d >= 4 ? 2 : null];
        else if (sec === "drums" || sec === "perc" || sec === "bass") hits = [0, ch.d >= 4 ? 2.5 : null];
        else hits = waltz ? [0, ch.d >= 2 ? 1.5 : null, ch.d >= 3 ? 2.5 : null] : [0, ch.d >= 2 ? 0.75 : null, ch.d >= 2 ? 1.5 : null, ch.d >= 4 ? 2.5 : null, ch.d >= 4 ? 3.25 : null];

        const kVel = sec === "breakdown" ? 0.34 : (sec === "drums" || sec === "perc" || sec === "bass") ? 0.28 : 0.36;
        const chordBank = style === "epiano" ? "piano" : "epiano";
        const chordLp = chordBank === "piano" ? 2100 : (sec === "breakdown" ? 1750 : 1950);
        for (const h of hits) if (h != null && h < ch.d && inR(ch.at + h)) {
          const ts = Math.max(0.005, t0 + swing(ch.at + h) * spb);
          const dur = (sec === "breakdown" ? Math.min(2.0, ch.d - h) : (h === 0 ? 0.55 : 0.32)) * spb;
          for (const m of voicing) playZone(chordBank, m, ts, dur, kVel, keysBus, chordLp, 0.22, chordBank === "piano" ? 0.54 : 0.48, 0.01);
        }

        const nb = bassRoot(nx.root), third = ch.kind === "m" ? 3 : 4;
        const bd = (o, d) => Math.max(0.07, Math.min(d, ch.d - o - 0.04)) * spb;
        const bassBank = waltz || song.drums === "bossa3" ? "ubass" : "ebass";
        const playBassNote = (m, o, d, vel, isSolo = false) => {
          if (o >= ch.d - 0.05 || !inR(ch.at + o)) return;
          const ts = Math.max(0.005, t0 + swing(ch.at + o) * spb), dur = bd(o, d);
          playZone(bassBank, m, ts, dur, vel, bassBus, isSolo ? 2200 : 1450, isSolo ? 0.14 : 0.1, isSolo ? 0.98 : 0.92, 0.005);
        };

        if (sec === "bass") {
          const hi = base + 12, sev = ch.kind === "maj" ? 9 : 10, motif = bassMotifs[ci];
          const clampB = (m) => Math.max(33, Math.min(58, m));
          const dia = (m, dir) => { let c = m + dir; while (!inKey(c)) c += dir > 0 ? 1 : -1; return clampB(c); };
          let seq;
          if (motif === 0) seq = [[0, hi, 0.5], [0.5, hi + third, 0.5], [1, dia(hi + third, 1), 0.5], [1.5, hi + 7, 0.5], [2, hi + sev, 0.5], [2.5, hi + 12, 0.5], [3, dia(hi + 12, -1), 0.85]];
          else if (motif === 1) seq = [[0, base, 0.7], [0.75, hi, 0.7], [1.5, hi + 7, 0.9], [2.5, hi + 12, 0.7], [3.25, hi + third, 0.7]];
          else if (motif === 2) seq = [[0, hi + third, 1.35], [1.5, hi + 7, 0.45], [2, hi + 12, 1.35]];
          else if (motif === 3) seq = [[0, hi, 0.85], [1, hi + 7, 0.55], [5 / 3, hi + 12, 0.3], [2, dia(hi + 12, -1), 0.3], [7 / 3, hi + 7, 0.3], [8 / 3, hi + third, 0.3], [3, hi, 0.85]];
          else seq = [[0, hi + 12, 0.85], [1, hi + sev, 0.5], [1.5, hi + 7, 0.5], [2, hi + third, 0.85], [3, hi, 0.85]];
          for (const [o, m, d] of seq) playBassNote(clampB(m), o, d, o === 0 ? 0.9 : 0.82, true);
        } else if (sec === "breakdown") {
          playBassNote(base, 0, Math.min(1.9, ch.d - 0.08), 0.64, false);
          if (ch.d >= 4) playBassNote(base + 7, 2, 1.6, 0.54, false);
        } else if (sec === "drums" || sec === "perc") {
          playBassNote(base, 0, 0.6, 0.72, false);
          if (ch.d >= 3) playBassNote(base + 7, waltz ? 1.5 : 2, 0.48, 0.64, false);
        } else {
          const line = waltz
            ? [[0, base, 0.85], [1, base + 12, 0.45], [1.5, base + 7, 0.45], [2, nb + (nb > base + 5 ? -1 : 1), 0.7]]
            : ch.d >= 4
              ? [[0, base, 0.8], [0.75, base + 12, 0.4], [1.5, base + 7, 0.5], [2, base, 0.75], [2.75, base + 12, 0.4], [3.25, base + third, 0.4], [3.5, nb + (nb > base + 5 ? -1 : 1), 0.48]]
              : [[0, base, 0.8], [0.75, base + 12, 0.4], [1.5, base + 7, 0.5]];
          for (const [o, m, d] of line) playBassNote(m, o, d, o === 0 ? 0.84 : 0.74, false);
        }
      });

      if (!beat) continue;

      // 3. Real Studio Drum Kit (MuldjordKit) & Separated Hand Percussion
      if (sec === "breakdown") {
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            hitDrum("shaker", t, inBar === 0 ? 0.28 : 0.2);
            hitDrum("shaker", t + 0.5 * spb, 0.16);
            if (inBar === 0) hitDrum("kick", t, 0.48);
            if (waltz ? inBar === 1 : inBar === 2) hitDrum("rim", t, 0.36);
            if (inBar === 0) hitDrum("ride", t, 0.22);
            if (bar === nBars - 1 && inBar === song.beats - 1) {
              hitDrum("snareSoft", t, 0.4);
              hitDrum("tomHi", t + spb / 3, 0.44);
              hitDrum("tomMid", t + (2 * spb) / 3, 0.48);
            }
          }
        }
      } else if (sec === "bass") {
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            hitDrum("ride", t, inBar === 0 ? 0.3 : 0.22);
            if (waltz ? inBar === 1 : (inBar === 1 || inBar === 3)) hitDrum("hat", t, 0.26);
            if (inBar === 0) hitDrum("kick", t, 0.44);
          }
        }
      } else if (sec === "drums") {
        // Pure Studio Drum Kit Solo (kick, snare, snareSoft, hat, hatOpen, ride, tomHi, tomMid, tomFloor ONLY)
        const DR = rnd(709 + take * 1997 + (seedBase % 99989));
        const nPhrases = Math.ceil(nBars / 2), drumPhrases = [];
        for (let p = 0, prevD = -1; p < nPhrases; p++) { prevD = pickNoRepeat(4, prevD, DR); drumPhrases.push(prevD); }
        for (let bar = 0; bar < nBars; bar++) {
          const pat = drumPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, swPos = t + (0.5 + swAmt * 0.5) * spb;
            if (bar % 4 === 3 && inBar === song.beats - 1) {
              hitDrum("snare", t, 0.52);
              hitDrum("tomHi", t + spb / 3, 0.54);
              hitDrum("tomMid", t + (2 * spb) / 3, 0.56);
              continue;
            }
            const back = waltz ? inBar === 1 : (inBar === 1 || inBar === 3);
            if (pat === 0) {
              hitDrum("hat", t, 0.32); hitDrum("hat", swPos, 0.24);
              if (inBar === 0) hitDrum("kick", t, 0.58);
              if (back) hitDrum("snare", t, 0.5);
              if (!b2 && inBar === 2) hitDrum("kick", swPos, 0.5);
              if (b2 && inBar === 2) hitDrum("snareSoft", t + 0.25 * spb, 0.42);
            } else if (pat === 1) {
              const open = b2 && inBar === (waltz ? 0 : 1);
              hitDrum(open ? "hatOpen" : "hat", t, open ? 0.36 : 0.32);
              hitDrum("hat", swPos, 0.24);
              if (inBar === 0) hitDrum("kick", t, 0.58);
              if (back) hitDrum("snare", t, 0.48);
              if (b2 && inBar === 2) { hitDrum("kick", t, 0.48); hitDrum("kick", swPos, 0.5); }
            } else if (pat === 2) {
              if (inBar === 0) { hitDrum("ride", t, 0.3); hitDrum("kick", t, 0.54); }
              if (back) hitDrum("hat", t, 0.28);
              if (!b2) { if (inBar === 1) hitDrum("tomHi", swPos, 0.52); if (inBar === 2) hitDrum("tomMid", t, 0.54); }
              else { if (inBar === 0) hitDrum("tomHi", swPos, 0.5); if (inBar === 1) hitDrum("tomMid", swPos, 0.52); if (inBar === 2) hitDrum("tomFloor", t, 0.56); }
            } else {
              hitDrum("ride", t, 0.28);
              if (back) hitDrum("hat", t, 0.28);
              if (!b2) { if (inBar === 0) hitDrum("kick", t, 0.52); if (inBar === 1 || inBar === 2) hitDrum("snare", inBar === 2 ? swPos : t, 0.48); }
              else { if (inBar === 0) hitDrum("kick", t, 0.58); if (inBar === 1) hitDrum("tomMid", t, 0.52); if (inBar === 2) hitDrum("tomFloor", t, 0.56); }
            }
          }
        }
      } else if (sec === "perc") {
        // Hand Percussion Break (rim cross-stick, wood, shaker, bongoHi, bongoLo ONLY)
        const PR = rnd(887 + take * 2113 + (seedBase % 99971));
        const nPhrases = Math.ceil(nBars / 2), percPhrases = [];
        for (let p = 0, prevP = -1; p < nPhrases; p++) { prevP = pickNoRepeat(4, prevP, PR); percPhrases.push(prevP); }
        for (let bar = 0; bar < nBars; bar++) {
          const pat = percPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, off = t + 0.5 * spb;
            hitDrum("shaker", t, inBar === 0 ? 0.34 : 0.24);
            hitDrum("shaker", off, 0.22);
            if (pat === 0) {
              if (!b2) { if (inBar === 0) { hitDrum("rim", t, 0.46); hitDrum("wood", off, 0.42); } if (inBar === 2) hitDrum("wood", t, 0.44); }
              else { if (inBar === 1) hitDrum("wood", t, 0.44); if (inBar === 2) hitDrum("rim", t, 0.46); if (!waltz && inBar === 3) hitDrum("wood", off, 0.4); }
            } else if (pat === 1) {
              if (!b2) { if (inBar === 0) hitDrum("bongoHi", off, 0.5); if (inBar === 1) hitDrum("bongoLo", t, 0.52); }
              else { if (inBar === 1) hitDrum("bongoHi", t, 0.5); if (inBar === 2) hitDrum("bongoLo", off, 0.52); }
            } else if (pat === 2) {
              if (inBar === 1) hitDrum("wood", off, 0.44);
              if (inBar === 2) hitDrum("rim", t, 0.44);
              if (b2 && inBar === (waltz ? 2 : 3)) hitDrum("bongoLo", off, 0.5);
            } else {
              if (!b2) { if (inBar === 1) hitDrum("rim", t, 0.44); if (inBar === 2) hitDrum("wood", off, 0.42); }
              else { if (inBar === 1) hitDrum("bongoHi", t, 0.5); if (inBar === 2) hitDrum("bongoLo", off, 0.52); }
            }
          }
        }
      } else {
        // Real Pop / Hip-Hop / Jazz Fusion Studio Kit for Main Theme & Band Solo
        for (let bar = 0; bar < nBars; bar++) {
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb, off = t + (0.5 + swAmt * 0.5) * spb;
            if (bar % 4 === 3 && inBar === song.beats - 1) {
              hitDrum("snare", t, 0.5);
              hitDrum("tomHi", t + spb / 3, 0.5);
              hitDrum("tomMid", t + (2 * spb) / 3, 0.52);
              continue;
            }
            const openLift = !waltz && inBar === 3 && bar % 2 === 1;
            hitDrum(sec === "leadSolo" ? "ride" : "hat", t, inBar === 0 ? 0.36 : 0.28);
            hitDrum(openLift ? "hatOpen" : "hat", off, openLift ? 0.32 : 0.24);

            if (waltz) {
              if (inBar === 0) hitDrum("kick", t, 0.6);
              if (inBar === 1) hitDrum(bar % 2 === 0 ? "rim" : "snare", t, 0.52);
              if (inBar === 2) { hitDrum("kick", off, 0.46); hitDrum("snareSoft", t, 0.36); }
            } else {
              if (inBar === 0) hitDrum("kick", t, 0.64);
              if (inBar === 1 || inBar === 3) {
                hitDrum("snare", t, 0.56);
                if (inBar === 1) hitDrum("snareSoft", off, 0.36);
              }
              if (inBar === 2) {
                hitDrum("kick", off, 0.56);
                hitDrum("kick", t + 0.75 * spb, 0.42);
              }
            }
          }
        }
      }
    }
    return total;
  }

  const made = {};
  function render(id, { take = 0, sampleRate = 48000, beat = true, style = "epiano", section = "auto", seed = 0 } = {}) {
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
