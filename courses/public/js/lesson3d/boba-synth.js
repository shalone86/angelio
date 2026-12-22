// Boba Beats synth & drum engine (CC0, shalone86/bubble-apps boba/web/js/: instruments.js, drums.js, popkits.js, graph.js).
// Runs identically on live AudioContext and OfflineAudioContext for click-along lessons and MP4 export.
(function (root) {
  "use strict";
  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ── 1. Melodic instruments (instruments.js) ──
  const Inst = (() => {
    // Synthesised melodic instruments. Everything is built from Web Audio nodes
    // against whichever context it is handed, so the same code plays live and
    // renders offline for export.
    
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    
    // ---------- shared, per-context resources ----------
    
    function seededNoise(n, seed) {
      const d = new Float32Array(n);
      let s = seed;
      for (let i = 0; i < n; i++) {
        s = (s * 16807) % 2147483647;
        d[i] = s / 1073741823.5 - 1;
      }
      return d;
    }
    
    function wave(ctx, amps) {
      const real = new Float32Array(amps.length + 1);
      const imag = new Float32Array(amps.length + 1);
      for (let i = 0; i < amps.length; i++) imag[i + 1] = amps[i];
      return ctx.createPeriodicWave(real, imag);
    }
    
    function makeShared(ctx) {
      const sr = ctx.sampleRate;
      const noise = ctx.createBuffer(1, sr * 2, sr);
      noise.copyToChannel(seededNoise(sr * 2, 20240607), 0);
    
      const piano = [];
      for (let n = 1; n <= 40; n++) {
        piano.push(Math.pow(n, -0.95) * (0.22 + 0.78 * Math.abs(Math.sin((Math.PI * n) / 7.6))) * Math.exp(-n / 26));
      }
      const organ = new Array(16).fill(0);
      // drawbars relative to an oscillator one octave below the played note
      [[1, 0.5], [2, 1], [3, 0.42], [4, 0.5], [6, 0.22], [8, 0.3], [10, 0.07], [12, 0.1], [16, 0.12]]
        .forEach(([h, a]) => { organ[h - 1] = a; });
      const bass = [1, 0.62, 0.36, 0.22, 0.13, 0.09, 0.06, 0.04, 0.03, 0.02];
      const pulse = [];
      for (let n = 1; n <= 48; n++) pulse.push((2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25));
    
      const soft = new Float32Array(2049);
      const hard = new Float32Array(2049);
      const crush = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) {
        const x = (i / 1024) - 1;
        soft[i] = Math.tanh(1.4 * x) / Math.tanh(1.4);
        hard[i] = Math.tanh(7 * x) * 0.9 + 0.1 * Math.sign(x) * Math.pow(Math.abs(x), 0.4);
        crush[i] = Math.round(x * 6) / 6;
      }
    
      const vib = ctx.createOscillator();
      vib.frequency.value = 5.2;
      vib.start(0);
    
      return {
        offline: (typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext) || (typeof webkitOfflineAudioContext !== 'undefined' && ctx instanceof webkitOfflineAudioContext),
        noise,
        waves: { piano: wave(ctx, piano), organ: wave(ctx, organ), bass: wave(ctx, bass), pulse: wave(ctx, pulse) },
        curves: { soft, hard, crush },
        vib,
      };
    }
    
    // ---------- small node helpers ----------
    
    function kit(ctx) {
      const srcs = [];
      return {
        srcs,
        osc(type, freq, t, detune = 0) {
          const o = ctx.createOscillator();
          if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
          o.frequency.value = freq;
          o.detune.value = detune;
          o.baseDetune = detune;
          o.start(t);
          srcs.push(o);
          return o;
        },
        gain(v = 0) {
          const g = ctx.createGain();
          g.gain.value = v;
          return g;
        },
        filter(type, freq, q = 0.7) {
          const f = ctx.createBiquadFilter();
          f.type = type;
          f.frequency.value = freq;
          f.Q.value = q;
          return f;
        },
        // short burst of noise that cleans itself up
        burst(sh, t, len, offset = 0) {
          const s = ctx.createBufferSource();
          s.buffer = sh.noise;
          s.start(t, offset % 1.5, len);
          return s;
        },
        noise(sh, t, offset = 0) {
          const s = ctx.createBufferSource();
          s.buffer = sh.noise;
          s.loop = true;
          s.start(t, offset % 1.5);
          srcs.push(s);
          return s;
        },
      };
    }
    
    const velGain = (v) => 0.3 + 0.7 * v;
    
    // ---------- voices ----------
    // Each returns { amp, rel, life, srcs, cleanup? }. `amp` is the gain node carrying the
    // loudness envelope and is already connected to `dest`.
    
    function epiano(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const ks = clamp(1.25 - (midi - 48) / 48, 0.25, 1.4);
      const car = k.osc('sine', f, t);
      const mod = k.osc('sine', f, t);
      const mg = k.gain();
      const idx = f * (0.45 + 1.7 * v) * ks;
      mg.gain.setValueAtTime(idx, t);
      mg.gain.setTargetAtTime(idx * 0.12, t, 0.3);
      mod.connect(mg).connect(car.frequency);
      if (f * 14 < 13000) {
        const tine = k.osc('sine', f * 14, t);
        const tg = k.gain();
        tg.gain.setValueAtTime(f * 1.1 * v, t);
        tg.gain.setTargetAtTime(0, t, 0.035);
        tine.connect(tg).connect(car.frequency);
      }
      const amp = k.gain();
      const peak = 0.34 * velGain(v);
      const tau = clamp(1.9 * Math.pow(2, -(midi - 60) / 30), 0.5, 3.2);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.004);
      amp.gain.setTargetAtTime(0, t + 0.004, tau);
      car.connect(amp).connect(dest);
      return { amp, rel: 0.22, life: tau * 5, srcs: k.srcs };
    }
    
    function piano(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const o1 = k.osc(sh.waves.piano, f, t, -1.8);
      const o2 = k.osc(sh.waves.piano, f, t, 1.8);
      const mix = k.gain(0.5);
      o1.connect(mix); o2.connect(mix);
      const lp = k.filter('lowpass', 1000, 0.6);
      lp.frequency.setValueAtTime(Math.min(16000, f * (3 + 13 * v) + 400), t);
      lp.frequency.setTargetAtTime(Math.min(12000, f * (1.6 + 2.4 * v) + 250), t, 0.45);
      const amp = k.gain();
      const peak = 0.5 * velGain(v);
      const tau = clamp(2.8 * Math.pow(2, -(midi - 48) / 20), 0.3, 4.5);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.003);
      amp.gain.setTargetAtTime(peak * 0.5, t + 0.003, 0.09);
      amp.gain.setTargetAtTime(0, t + 0.28, tau);
      mix.connect(lp).connect(amp).connect(dest);
      // felt hammer thunk
      const hn = k.burst(sh, t, 0.12, midi * 0.137);
      const hf = k.filter('bandpass', clamp(900 + f * 1.5, 900, 5000), 0.8);
      const hg = k.gain();
      hg.gain.setValueAtTime(0.5 * v, t);
      hg.gain.setTargetAtTime(0, t, 0.012);
      hn.connect(hf).connect(hg).connect(amp);
      return { amp, rel: 0.14, life: 0.3 + tau * 5, srcs: k.srcs };
    }
    
    function organ(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const o = k.osc(sh.waves.organ, f / 2, t);
      const amp = k.gain();
      const peak = 0.24 * (0.6 + 0.4 * v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.006);
      o.connect(amp).connect(dest);
      // percussion ping on the octave + key click
      const p = k.osc('sine', f * 2, t);
      const pg = k.gain();
      pg.gain.setValueAtTime(0.5 * v, t);
      pg.gain.setTargetAtTime(0, t, 0.09);
      p.connect(pg).connect(amp);
      const cn = k.burst(sh, t, 0.03, midi * 0.071);
      const cf = k.filter('highpass', 2500);
      const cg = k.gain();
      cg.gain.setValueAtTime(0.35, t);
      cg.gain.setTargetAtTime(0, t, 0.004);
      cn.connect(cf).connect(cg).connect(amp);
      return { amp, rel: 0.07, life: null, srcs: k.srcs };
    }
    
    function synth(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const a = k.osc('sawtooth', f, t, -8);
      const b = k.osc('sawtooth', f, t, 8);
      const sub = k.osc('square', f / 2, t);
      const mix = k.gain(0.4), sg = k.gain(0.16);
      a.connect(mix); b.connect(mix); sub.connect(sg);
      const lp = k.filter('lowpass', 2000, 3);
      lp.frequency.setValueAtTime(Math.min(15000, f * (3 + 9 * v) + 300), t);
      lp.frequency.setTargetAtTime(Math.min(9000, f * (1.5 + 2.5 * v) + 200), t, 0.18);
      const amp = k.gain();
      const peak = 0.42 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.004);
      amp.gain.setTargetAtTime(peak * 0.7, t + 0.004, 0.2);
      mix.connect(lp); sg.connect(lp);
      lp.connect(amp).connect(dest);
      return { amp, rel: 0.2, life: null, srcs: k.srcs };
    }
    
    function bassGuitar(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const o = k.osc(sh.waves.bass, f, t);
      const lp = k.filter('lowpass', 1000, 1.2);
      // the sustain keeps a few harmonics so the line survives small speakers
      lp.frequency.setValueAtTime(Math.min(7000, f * (6 + 10 * v)), t);
      lp.frequency.setTargetAtTime(f * 4 + 250, t, 0.16);
      const amp = k.gain();
      const peak = 0.54 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.003);
      amp.gain.setTargetAtTime(peak * 0.55, t + 0.003, 0.25);
      amp.gain.setTargetAtTime(0, t + 0.6, 2.2);
      o.connect(lp).connect(amp).connect(dest);
      const pn = k.burst(sh, t, 0.06, midi * 0.211);
      const pf = k.filter('lowpass', 1800);
      const pg = k.gain();
      pg.gain.setValueAtTime(0.5 * v, t);
      pg.gain.setTargetAtTime(0, t, 0.008);
      pn.connect(pf).connect(pg).connect(amp);
      return { amp, rel: 0.08, life: 12, srcs: k.srcs };
    }
    
    function bassSynth(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const a = k.osc('sawtooth', f, t, -4);
      const b = k.osc('square', f, t, 5);
      const mix = k.gain(0.5), bg = k.gain(0.3);
      a.connect(mix); b.connect(bg);
      const lp1 = k.filter('lowpass', 800, 5);
      const lp2 = k.filter('lowpass', 800, 0.7);
      const top = f * (3 + 10 * v) + 200, rest = f * 2.4 + 180;
      for (const lp of [lp1, lp2]) {
        lp.frequency.setValueAtTime(Math.min(12000, top), t);
        lp.frequency.setTargetAtTime(rest, t, 0.16);
      }
      const amp = k.gain();
      const peak = 0.5 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.002);
      amp.gain.setTargetAtTime(peak * 0.75, t + 0.002, 0.3);
      mix.connect(lp1); bg.connect(lp1);
      lp1.connect(lp2).connect(amp).connect(dest);
      return { amp, rel: 0.09, life: null, srcs: k.srcs };
    }
    
    function vibrato(ctx, sh, oscs, cents, t, delay = 0.25) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.setTargetAtTime(cents, t + delay, 0.25);
      sh.vib.connect(g);
      oscs.forEach((o) => g.connect(o.detune));
      // returned so the voice can unhook itself from the shared LFO when it ends
      return () => { try { sh.vib.disconnect(g); g.disconnect(); } catch (e) { /* gone */ } };
    }
    
    function choir(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const a = k.osc('sawtooth', f, t, -9);
      const b = k.osc('sawtooth', f, t, 9);
      const vg = vibrato(ctx, sh, [a, b], 9, t, 0.3);
      const mix = k.gain(0.5);
      a.connect(mix); b.connect(mix);
      const breath = k.noise(sh, t, midi * 0.091);
      const bg = k.gain(0.05);
      breath.connect(bg).connect(mix);
      const amp = k.gain();
      const peak = 0.9 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.setTargetAtTime(peak, t, 0.07);
      mix.connect(amp).connect(dest);
      return { amp, rel: 0.4, life: null, srcs: k.srcs, cleanup: vg };
    }
    
    function strings(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const os = [-11, 2, 13].map((d) => k.osc('sawtooth', f, t, d));
      const vg = vibrato(ctx, sh, os, 5, t, 0.35);
      const mix = k.gain(0.33);
      os.forEach((o) => o.connect(mix));
      const lp = k.filter('lowpass', Math.min(9000, 900 + f * 3 + 3000 * v), 0.4);
      const amp = k.gain();
      const peak = 0.4 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.setTargetAtTime(peak, t, 0.08);
      mix.connect(lp).connect(amp).connect(dest);
      return { amp, rel: 0.45, life: null, srcs: k.srcs, cleanup: vg };
    }
    
    function horns(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const a = k.osc('sawtooth', f, t);
      const b = k.osc('sawtooth', f, t, 6);
      for (const o of [a, b]) {
        o.detune.setValueAtTime(o.detune.value - 35, t);
        o.detune.setTargetAtTime(o === a ? 0 : 6, t, 0.025);
      }
      const mix = k.gain(0.5);
      a.connect(mix); b.connect(mix);
      const lp = k.filter('lowpass', 500, 1.5);
      lp.frequency.setValueAtTime(f * 1.2 + 100, t);
      lp.frequency.setTargetAtTime(Math.min(11000, f * (2.5 + 6 * v) + 300), t, 0.025);
      lp.frequency.setTargetAtTime(Math.min(9000, f * (2 + 3.5 * v) + 200), t + 0.12, 0.15);
      const amp = k.gain();
      const peak = 0.21 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.setTargetAtTime(peak, t, 0.018);
      mix.connect(lp).connect(amp).connect(dest);
      return { amp, rel: 0.1, life: null, srcs: k.srcs };
    }
    
    function dreamPad(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const a = k.osc('triangle', f, t);
      const b = k.osc('sawtooth', f, t, -8);
      const c = k.osc('sawtooth', f * 2, t, 8);
      const mix = k.gain(1), bg = k.gain(0.3), cg = k.gain(0.12);
      a.connect(mix); b.connect(bg).connect(mix); c.connect(cg).connect(mix);
      const lp = k.filter('lowpass', 300, 0.8);
      lp.frequency.setValueAtTime(300 + f, t);
      lp.frequency.setTargetAtTime(Math.min(7000, 600 + f * 2 + 1500 * v), t, 0.5);
      const amp = k.gain();
      const peak = 0.3 * velGain(v);
      amp.gain.setValueAtTime(0, t);
      amp.gain.setTargetAtTime(peak, t, 0.22);
      mix.connect(lp).connect(amp).connect(dest);
      return { amp, rel: 0.9, life: null, srcs: k.srcs };
    }
    
    function musicBox(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi + 12);
      const car = k.osc('sine', f, t);
      const mod = k.osc('sine', f * 3.5, t);
      const mg = k.gain();
      mg.gain.setValueAtTime(f * 1.6 * v, t);
      mg.gain.setTargetAtTime(f * 0.05, t, 0.05);
      mod.connect(mg).connect(car.frequency);
      const amp = k.gain();
      const peak = 0.3 * velGain(v);
      const tau = clamp(0.9 * Math.pow(2, -(midi - 60) / 24), 0.25, 1.4);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.002);
      amp.gain.setTargetAtTime(0, t + 0.002, tau);
      car.connect(amp).connect(dest);
      return { amp, rel: 0.5, life: tau * 5, srcs: k.srcs };
    }
    
    function kalimba(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const car = k.osc('sine', f, t);
      const over = k.osc('sine', f * 5.4, t);
      const og = k.gain();
      og.gain.setValueAtTime(0.3 * v, t);
      og.gain.setTargetAtTime(0, t, 0.03);
      const amp = k.gain();
      const peak = 0.42 * velGain(v);
      const tau = clamp(0.55 * Math.pow(2, -(midi - 60) / 30), 0.2, 1.0);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(peak, t + 0.002);
      amp.gain.setTargetAtTime(0, t + 0.002, tau);
      car.connect(amp); over.connect(og).connect(amp);
      const tn = k.burst(sh, t, 0.05, midi * 0.3);
      const tf = k.filter('bandpass', 2200, 1.5);
      const tg = k.gain();
      tg.gain.setValueAtTime(0.35 * v, t);
      tg.gain.setTargetAtTime(0, t, 0.006);
      tn.connect(tf).connect(tg).connect(amp);
      amp.connect(dest);
      return { amp, rel: 0.3, life: tau * 5, srcs: k.srcs };
    }
    
    function chip(ctx, sh, dest, midi, v, t) {
      const k = kit(ctx), f = midiToFreq(midi);
      const o = k.osc(sh.waves.pulse, f, t);
      const vg = vibrato(ctx, sh, [o], 12, t, 0.3);
      const amp = k.gain();
      const peak = 0.5 * velGain(v);
      amp.gain.setValueAtTime(peak, t);
      amp.gain.setTargetAtTime(peak * 0.65, t, 0.08);
      o.connect(amp).connect(dest);
      return { amp, rel: 0.04, life: null, srcs: k.srcs, cleanup: vg };
    }
    
    // ---------- per-track insert effects ----------
    // One shared chain per track gives each instrument its body and width far
    // more cheaply than filtering every voice.
    
    function chorus(ctx, { rate = 0.6, depth = 0.003, base = 0.014, mix = 0.5 } = {}) {
      const input = ctx.createGain(), output = ctx.createGain();
      const dry = ctx.createGain();
      dry.gain.value = 1 - mix * 0.5;
      input.connect(dry).connect(output);
      const merger = ctx.createChannelMerger(2);
      const wet = ctx.createGain();
      wet.gain.value = mix;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rate;
      lfo.start(0);
      [1, -1].forEach((sign, i) => {
        const d = ctx.createDelay(0.05);
        d.delayTime.value = base + i * 0.004;
        const g = ctx.createGain();
        g.gain.value = depth * sign;
        lfo.connect(g).connect(d.delayTime);
        input.connect(d).connect(merger, 0, i);
      });
      merger.connect(wet).connect(output);
      return { input, output, stop: () => lfo.stop() };
    }
    
    function tremolo(ctx, { rate = 4.2, depth = 0.22 } = {}) {
      const input = ctx.createGain(), output = ctx.createGain();
      const merger = ctx.createChannelMerger(2);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rate;
      lfo.start(0);
      [1, -1].forEach((sign, i) => {
        const g = ctx.createGain();
        g.gain.value = 1 - depth;
        const lg = ctx.createGain();
        lg.gain.value = depth * sign;
        lfo.connect(lg).connect(g.gain);
        input.connect(g).connect(merger, 0, i);
      });
      merger.connect(output);
      return { input, output, stop: () => lfo.stop() };
    }
    
    function chain(ctx, parts) {
      const input = ctx.createGain(), output = ctx.createGain();
      let node = input;
      const stops = [];
      for (const p of parts) {
        if (p.input) { node.connect(p.input); node = p.output; if (p.stop) stops.push(p.stop); }
        else { node.connect(p); node = p; }
      }
      node.connect(output);
      return { input, output, stop: () => stops.forEach((s) => s()) };
    }
    
    function eq(ctx, type, freq, gain, q = 1) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.gain.value = gain;
      f.Q.value = q;
      return f;
    }
    
    function formants(ctx) {
      const input = ctx.createGain(), output = ctx.createGain();
      // an open "aah"
      [[650, 5, 1], [1080, 6, 0.55], [2650, 8, 0.3], [3300, 9, 0.12]].forEach(([freq, q, g]) => {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = freq;
        bp.Q.value = q;
        const gg = ctx.createGain();
        gg.gain.value = g;
        input.connect(bp).connect(gg).connect(output);
      });
      const body = ctx.createBiquadFilter();
      body.type = 'lowpass';
      body.frequency.value = 420;
      const bg = ctx.createGain();
      bg.gain.value = 0.35;
      input.connect(body).connect(bg).connect(output);
      return { input, output };
    }
    
    const INSERTS = {
      epiano: (ctx) => tremolo(ctx),
      piano: (ctx) => chain(ctx, [eq(ctx, 'peaking', 240, 2.5, 0.8), eq(ctx, 'highshelf', 6000, 2)]),
      organ: (ctx) => chain(ctx, [tremolo(ctx, { rate: 6.1, depth: 0.1 }), chorus(ctx, { rate: 6.1, depth: 0.0006, base: 0.006, mix: 0.6 })]),
      synth: (ctx) => chorus(ctx, { rate: 0.5, depth: 0.0025, mix: 0.4 }),
      bassSynth: (ctx, sh) => {
        const ws = ctx.createWaveShaper();
        ws.curve = sh.curves.soft;
        return chain(ctx, [ws]);
      },
      choir: (ctx) => chain(ctx, [formants(ctx), chorus(ctx, { rate: 0.35, depth: 0.004, mix: 0.6 })]),
      strings: (ctx) => chain(ctx, [eq(ctx, 'peaking', 280, 3, 1), eq(ctx, 'highshelf', 6000, -3), chorus(ctx, { rate: 0.45, depth: 0.0035, mix: 0.6 })]),
      horns: (ctx) => chain(ctx, [eq(ctx, 'peaking', 450, 3, 1), eq(ctx, 'peaking', 1300, 5, 1.2), chorus(ctx, { rate: 0.3, depth: 0.0012, mix: 0.3 })]),
      dreamPad: (ctx) => chorus(ctx, { rate: 0.25, depth: 0.005, mix: 0.7 }),
      musicBox: (ctx) => chorus(ctx, { rate: 0.8, depth: 0.0008, mix: 0.25 }),
    };
    
    // ---------- catalogue ----------
    
    const INSTRUMENTS = [
      { id: 'epiano',     name: 'E-Piano',     face: 'keys',  roles: ['pads', 'melody'],         voice: epiano,     poly: 10, strum: 0.006, gm: 4 },
      { id: 'piano',      name: 'Piano',       face: 'keys',  roles: ['melody', 'pads'],         voice: piano,      poly: 10, strum: 0.006, gm: 0 },
      { id: 'organ',      name: 'Organ',       face: 'pipes', roles: ['pads', 'melody'],         voice: organ,      poly: 8,  strum: 0,     gm: 16 },
      { id: 'synth',      name: 'Synth',       face: 'bolt',  roles: ['melody', 'pads'],         voice: synth,      poly: 8,  strum: 0,     gm: 81 },
      { id: 'bassGuitar', name: 'Bass Guitar', face: 'bass',  roles: ['bass'],                   voice: bassGuitar, poly: 4,  strum: 0.008, gm: 33 },
      { id: 'bassSynth',  name: 'Bass Synth',  face: 'wave',  roles: ['bass'],                   voice: bassSynth,  poly: 3,  strum: 0,     gm: 38 },
      { id: 'drums',      name: 'Drums',       face: 'drum',  roles: ['drums'],                  voice: null,       poly: 24, strum: 0,     gm: 0 },
      { id: 'choir',      name: 'Choir',       face: 'sing',  roles: ['pads', 'melody'],         voice: choir,      poly: 8,  strum: 0,     gm: 52 },
      { id: 'strings',    name: 'Strings',     face: 'bow',   roles: ['pads', 'melody'],         voice: strings,    poly: 8,  strum: 0,     gm: 48 },
      { id: 'horns',      name: 'Horns',       face: 'horn',  roles: ['melody', 'pads'],         voice: horns,      poly: 6,  strum: 0,     gm: 61 },
      { id: 'dreamPad',   name: 'Dream Pad',   face: 'cloud', roles: ['pads'],                   voice: dreamPad,   poly: 8,  strum: 0,     gm: 89 },
      { id: 'musicBox',   name: 'Music Box',   face: 'star',  roles: ['melody'],                 voice: musicBox,   poly: 10, strum: 0.01,  gm: 10 },
      { id: 'kalimba',    name: 'Kalimba',     face: 'leaf',  roles: ['melody'],                 voice: kalimba,    poly: 10, strum: 0.012, gm: 108 },
      { id: 'sampler',    name: 'Sampler',     face: 'mic',   roles: [],                         voice: null,       poly: 12, strum: 0,     gm: 0 },
      { id: 'chip',       name: 'Chiptune',    face: 'pixel', roles: ['melody', 'bass'],         voice: chip,       poly: 6,  strum: 0,     gm: 80 },
    ];
    
    function instrumentById(id) {
      return INSTRUMENTS.find((i) => i.id === id) || INSTRUMENTS[0];
    }
    
    function makeInsert(ctx, sh, instId) {
      const f = INSERTS[instId];
      return f ? f(ctx, sh) : null;
    }
    
    // Start one note. `dur` (seconds) may be omitted for a held live note, in
    // which case call release() later.
    function startVoice(ctx, sh, inst, dest, midi, vel, t, dur) {
      const v = inst.voice(ctx, sh, dest, midi, clamp(vel, 0.05, 1), t);
      let ended = false;
      const end = (at) => {
        for (const s of v.srcs) { try { s.stop(at); } catch (e) { /* already stopped */ } }
      };
      if (v.life) end(t + v.life);
      // Live, a finished voice unhooks itself so the graph stays small. During an
      // offline render that would happen at an unpredictable moment and make two
      // exports of the same song differ, and the whole graph is discarded anyway.
      if (!sh.offline) {
        v.srcs[0].onended = () => {
          ended = true;
          try { v.amp.disconnect(); } catch (e) { /* gone */ }
          if (v.cleanup) v.cleanup();
        };
      }
      const h = {
        t,
        until: v.life ? t + v.life : Infinity,
        get ended() { return ended; },
        // slide the pitch of a held note (cents)
        bend(cents, at) {
          for (const o of v.srcs) if (o.detune && o.baseDetune !== undefined) o.detune.setTargetAtTime(o.baseDetune + cents, at, 0.015);
        },
        release(tr) {
          tr = Math.max(tr, t + 0.03);
          v.amp.gain.cancelScheduledValues(tr);
          v.amp.gain.setTargetAtTime(0, tr, v.rel / 4);
          const stopAt = tr + v.rel * 1.6 + 0.03;
          end(stopAt);
          h.until = Math.min(h.until, stopAt);
        },
        // cut quickly: voice stealing, transport stop
        kill(tk) {
          const at = Math.max(tk, ctx.currentTime);
          v.amp.gain.cancelScheduledValues(at);
          if (t >= at) v.amp.gain.setValueAtTime(0, at);
          else v.amp.gain.setTargetAtTime(0, at, 0.006);
          end(at + 0.05);
          h.until = Math.min(h.until, at + 0.05);
        },
      };
      if (dur != null) h.release(t + Math.max(0.03, dur));
      return h;
    }
    
    return { makeShared, INSTRUMENTS, instrumentById, makeInsert, startVoice };
  })();

  // ── 2. Acoustic / Jazz / FX Drum kit (drums.js) ──
  const Drums = (() => {
    const { makeShared } = Inst;
    // The drum kit: 25 finger-drumming pads, all synthesised. Each pad is
    // rendered once into a stereo buffer so that hitting it live costs almost
    // nothing and stays tight under fast playing.
    
    // Laid out bottom row first, the way the grid is drawn: kicks and snares
    // under the thumbs, hats above, toms across the middle, cymbals and
    // shakers next, sparkly toys on top.
    const DRUM_PADS = [
      { id: 'kick1',  name: 'Boom',    kind: 'kick',  gm: 36, peak: 0.88, len: 1.1, pan: 0 },
      { id: 'kick2',  name: 'Thump',   kind: 'kick',  gm: 35, peak: 0.88, len: 0.6, pan: 0 },
      { id: 'snare1', name: 'Crack',   kind: 'snare', gm: 38, peak: 0.8,  len: 0.6, pan: 0.05 },
      { id: 'snare2', name: 'Snap',    kind: 'snare', gm: 40, peak: 0.8,  len: 0.5, pan: -0.05 },
      { id: 'snare3', name: 'Brush',   kind: 'snare', gm: 38, peak: 0.6,  len: 0.6, pan: 0.05 },
    
      { id: 'hat1',   name: 'Tick',    kind: 'hat',   gm: 42, peak: 0.5,  len: 0.25, pan: 0.25, choke: 'hat' },
      { id: 'hat2',   name: 'Tsk',     kind: 'hat',   gm: 42, peak: 0.44, len: 0.3,  pan: 0.25, choke: 'hat' },
      { id: 'hat3',   name: 'Chick',   kind: 'hat',   gm: 44, peak: 0.4,  len: 0.2,  pan: 0.25, choke: 'hat' },
      { id: 'ohat',   name: 'Tsss',    kind: 'hat',   gm: 46, peak: 0.48, len: 1.2,  pan: 0.25, group: 'hat' },
      { id: 'clap',   name: 'Clap',    kind: 'snare', gm: 39, peak: 0.7,  len: 0.7,  pan: -0.1 },
    
      { id: 'tom1',   name: 'Tom 1',   kind: 'tom',   gm: 41, peak: 0.8,  len: 0.9, pan: 0.4 },
      { id: 'tom2',   name: 'Tom 2',   kind: 'tom',   gm: 45, peak: 0.8,  len: 0.8, pan: 0.2 },
      { id: 'tom3',   name: 'Tom 3',   kind: 'tom',   gm: 47, peak: 0.8,  len: 0.7, pan: 0 },
      { id: 'tom4',   name: 'Tom 4',   kind: 'tom',   gm: 48, peak: 0.8,  len: 0.6, pan: -0.2 },
      { id: 'tom5',   name: 'Tom 5',   kind: 'tom',   gm: 50, peak: 0.8,  len: 0.5, pan: -0.4 },
    
      { id: 'ride',   name: 'Ride',    kind: 'cym',   gm: 51, peak: 0.42, len: 2.2, pan: -0.3 },
      { id: 'crash',  name: 'Crash',   kind: 'cym',   gm: 49, peak: 0.6,  len: 2.8, pan: 0.3 },
      { id: 'shake1', name: 'Shaka',   kind: 'perc',  gm: 70, peak: 0.4, len: 0.3, pan: -0.35 },
      { id: 'shake2', name: 'Shiki',   kind: 'perc',  gm: 82, peak: 0.4, len: 0.4, pan: 0.35 },
      { id: 'tamb',   name: 'Jingle',  kind: 'perc',  gm: 54, peak: 0.46, len: 0.7, pan: 0.2 },
    
      { id: 'rain',   name: 'Rain',    kind: 'toy',   gm: 67, peak: 0.6,  len: 2.4, pan: 0, tuned: true },
      { id: 'rim',    name: 'Rim',     kind: 'toy',   gm: 37, peak: 0.6,  len: 0.2, pan: -0.15 },
      { id: 'bell',   name: 'Moo',     kind: 'toy',   gm: 56, peak: 0.5,  len: 0.6, pan: 0.15 },
      { id: 'pop',    name: 'Pop',     kind: 'toy',   gm: 76, peak: 0.6,  len: 0.3, pan: -0.2 },
      { id: 'chime',  name: 'Sparkle', kind: 'toy',   gm: 81, peak: 0.42, len: 2.4, pan: 0, tuned: true },
    
      // extra kicks, reached only from a split "Kicks" track
      { id: 'kick3',  name: 'Sub',     kind: 'kick',  gm: 36, peak: 0.88, len: 1.4, pan: 0 },
      { id: 'kick4',  name: 'Knock',   kind: 'kick',  gm: 35, peak: 0.88, len: 0.4, pan: 0 },
      { id: 'kick5',  name: 'Dusty',   kind: 'kick',  gm: 36, peak: 0.8,  len: 0.6, pan: 0 },
    ];
    
    // A drum kit can be split into four tracks, one per family. On a split
    // track the five columns are five sounds and the rows retune them, so a
    // "Kicks" track really is twenty-five kicks.
    const DRUM_GROUPS = {
      kick:  { name: 'Kicks',  pads: ['kick1', 'kick2', 'kick3', 'kick4', 'kick5'] },
      snare: { name: 'Snares', pads: ['snare1', 'snare2', 'snare3', 'clap', 'rim'] },
      cym:   { name: 'Hats',   pads: ['hat1', 'hat2', 'ohat', 'ride', 'crash'] },
      perc:  { name: 'Perc',   pads: ['tom3', 'shake1', 'tamb', 'bell', 'pop'] },
    };
    const ROW_SEMIS = [-5, -2, 0, 3, 7];
    
    // Which sound a bubble plays on a drum track: { idx, pad, rate }.
    function padFor(track, r, c) {
      const grp = track && DRUM_GROUPS[track.group];
      if (!grp) { const idx = r * 5 + c; return { idx, pad: DRUM_PADS[idx], rate: 1 }; }
      const idx = DRUM_PADS.findIndex((p) => p.id === grp.pads[c]);
      return { idx, pad: DRUM_PADS[idx], rate: Math.pow(2, ROW_SEMIS[r] / 12) };
    }
    
    const PAD_INDEX = Object.fromEntries(DRUM_PADS.map((p, i) => [p.id, i]));
    
    // ---------- synthesis building blocks ----------
    
    function tone(ctx, dest, t, { type = 'sine', f0, f1 = f0, sweep = 0.03, level = 1, decay = 0.2, attack = 0.001 }) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.setTargetAtTime(f1, t, sweep);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.setTargetAtTime(0, t + attack, decay);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + attack + decay * 8);
      return g;
    }
    
    function noise(ctx, sh, dest, t, { type = 'highpass', freq = 1000, q = 0.7, level = 1, decay = 0.1, attack = 0.001, offset = 0, type2, freq2 }) {
      const s = ctx.createBufferSource();
      s.buffer = sh.noise;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.setTargetAtTime(0, t + attack, decay);
      let node = s.connect(f);
      if (type2) {
        const f2 = ctx.createBiquadFilter();
        f2.type = type2;
        f2.frequency.value = freq2;
        node = node.connect(f2);
      }
      node.connect(g).connect(dest);
      s.start(t, offset);
      s.stop(t + attack + decay * 8);
      return g;
    }
    
    // Six detuned square waves: the classic recipe for cymbal-ish shimmer.
    const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
    function metal(ctx, dest, t, { ratio = 1, band = 9000, q = 0.8, high = 6500, level = 1, decay = 0.05, attack = 0.001 }) {
      const mix = ctx.createGain();
      mix.gain.value = 0.3;
      for (const f of METAL) {
        const o = ctx.createOscillator();
        o.type = 'square';
        o.frequency.value = f * ratio;
        o.connect(mix);
        o.start(t);
        o.stop(t + attack + decay * 8);
      }
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = band;
      bp.Q.value = q;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = high;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.setTargetAtTime(0, t + attack, decay);
      mix.connect(bp).connect(hp).connect(g).connect(dest);
      return g;
    }
    
    const RECIPES = {
      // Both kicks carry a mid-range knock and a click as well as the low thump,
      // so they still read on a phone speaker that cannot reproduce 50 Hz.
      kick1(ctx, sh, d, t) {
        tone(ctx, d, t, { f0: 170, f1: 50, sweep: 0.035, level: 1, decay: 0.22 });
        tone(ctx, d, t, { type: 'triangle', f0: 260, f1: 110, sweep: 0.02, level: 0.5, decay: 0.05 });
        tone(ctx, d, t, { type: 'triangle', f0: 900, f1: 150, sweep: 0.006, level: 0.4, decay: 0.012 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 2200, level: 0.3, decay: 0.006 });
      },
      kick2(ctx, sh, d, t) {
        tone(ctx, d, t, { f0: 250, f1: 62, sweep: 0.02, level: 1, decay: 0.1 });
        tone(ctx, d, t, { type: 'triangle', f0: 320, f1: 130, sweep: 0.025, level: 0.55, decay: 0.06 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 3000, level: 0.4, decay: 0.005 });
      },
      snare1(ctx, sh, d, t) {
        tone(ctx, d, t, { f0: 250, f1: 185, sweep: 0.02, level: 0.7, decay: 0.05 });
        tone(ctx, d, t, { f0: 420, f1: 330, sweep: 0.02, level: 0.35, decay: 0.035 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 4500, q: 0.6, level: 0.9, decay: 0.085, type2: 'highpass', freq2: 1200 });
      },
      snare2(ctx, sh, d, t) {
        tone(ctx, d, t, { type: 'triangle', f0: 330, f1: 180, sweep: 0.012, level: 0.8, decay: 0.045 });
        tone(ctx, d, t, { f0: 476, f1: 238, sweep: 0.012, level: 0.4, decay: 0.03 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 2200, level: 0.8, decay: 0.06, offset: 0.4 });
      },
      snare3(ctx, sh, d, t) {
        tone(ctx, d, t, { f0: 200, f1: 160, sweep: 0.03, level: 0.5, decay: 0.06 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 2400, q: 0.5, level: 0.9, decay: 0.11, attack: 0.006, offset: 0.9, type2: 'lowpass', freq2: 5200 });
      },
      hat1(ctx, sh, d, t) {
        metal(ctx, d, t, { band: 10000, high: 7500, level: 1, decay: 0.022 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 9000, level: 0.5, decay: 0.015, offset: 0.2 });
      },
      hat2(ctx, sh, d, t) {
        metal(ctx, d, t, { band: 8200, high: 6000, level: 1, decay: 0.04, attack: 0.002 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 7000, level: 0.5, decay: 0.03, offset: 0.6 });
      },
      hat3(ctx, sh, d, t) {
        metal(ctx, d, t, { ratio: 0.82, band: 6500, q: 1.2, high: 4500, level: 1, decay: 0.016 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 5000, q: 1, level: 0.5, decay: 0.012, offset: 1.1 });
      },
      ohat(ctx, sh, d, t) {
        metal(ctx, d, t, { band: 9500, high: 7000, level: 1, decay: 0.2 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 8000, level: 0.45, decay: 0.16, offset: 0.3 });
      },
      clap(ctx, sh, d, t) {
        [0, 0.011, 0.023].forEach((dt, i) => {
          noise(ctx, sh, d, t + dt, { type: 'bandpass', freq: 1300, q: 1.4, level: 0.8, decay: 0.006, offset: 0.2 * i });
        });
        noise(ctx, sh, d, t + 0.033, { type: 'bandpass', freq: 1200, q: 1.1, level: 1, decay: 0.09, offset: 0.7, type2: 'highpass', freq2: 600 });
      },
      ride(ctx, sh, d, t) {
        metal(ctx, d, t, { ratio: 1.35, band: 6500, q: 0.6, high: 4000, level: 0.8, decay: 0.5 });
        tone(ctx, d, t, { f0: 5200, level: 0.12, decay: 0.25 });
        tone(ctx, d, t, { f0: 3520, level: 0.1, decay: 0.35 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 9000, level: 0.2, decay: 0.03 });
      },
      crash(ctx, sh, d, t) {
        metal(ctx, d, t, { ratio: 1.1, band: 7000, q: 0.4, high: 3500, level: 0.8, decay: 0.5 });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 4500, level: 0.8, decay: 0.55, attack: 0.002, offset: 0.5 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 3000, q: 0.5, level: 0.5, decay: 0.12, offset: 1.2 });
      },
      shake1(ctx, sh, d, t) {
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 6500, q: 1.2, level: 1, decay: 0.03, attack: 0.012, offset: 0.1 });
      },
      shake2(ctx, sh, d, t) {
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 9000, q: 1.5, level: 0.7, decay: 0.018, attack: 0.008, offset: 0.8 });
        noise(ctx, sh, d, t + 0.055, { type: 'bandpass', freq: 8000, q: 1.5, level: 1, decay: 0.035, attack: 0.01, offset: 1.3 });
      },
      tamb(ctx, sh, d, t) {
        [0, 0.02, 0.045].forEach((dt, i) => {
          metal(ctx, d, t + dt, { ratio: 2.3, band: 11000, q: 1, high: 8000, level: 0.6 + 0.2 * i, decay: 0.03 + 0.03 * i });
        });
        noise(ctx, sh, d, t, { type: 'highpass', freq: 9500, level: 0.4, decay: 0.09, attack: 0.004, offset: 0.25 });
      },
      rim(ctx, sh, d, t) {
        tone(ctx, d, t, { type: 'triangle', f0: 1750, level: 0.6, decay: 0.008 });
        tone(ctx, d, t, { f0: 480, level: 0.7, decay: 0.015 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 2600, q: 2, level: 0.5, decay: 0.006 });
      },
      bell(ctx, sh, d, t) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 880;
        bp.Q.value = 1.5;
        bp.connect(d);
        tone(ctx, bp, t, { type: 'square', f0: 562, level: 0.5, decay: 0.09 });
        tone(ctx, bp, t, { type: 'square', f0: 845, level: 0.5, decay: 0.07 });
      },
      pop(ctx, sh, d, t) {
        // a rising chirp, like a bubble letting go
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(260, t);
        o.frequency.exponentialRampToValueAtTime(1500, t + 0.07);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(1, t + 0.004);
        g.gain.setTargetAtTime(0, t + 0.045, 0.012);
        o.connect(g).connect(d);
        o.start(t);
        o.stop(t + 0.2);
      },
    };
    
    function tomRecipe(freq, decay) {
      return (ctx, sh, d, t) => {
        tone(ctx, d, t, { f0: freq * 1.9, f1: freq, sweep: 0.04, level: 1, decay });
        tone(ctx, d, t, { type: 'triangle', f0: freq * 2.6, f1: freq * 1.5, sweep: 0.03, level: 0.25, decay: decay * 0.4 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: freq * 6, q: 1, level: 0.25, decay: 0.012 });
      };
    }
    [['tom1', 78, 0.2], ['tom2', 104, 0.18], ['tom3', 138, 0.16], ['tom4', 184, 0.14], ['tom5', 245, 0.12]]
      .forEach(([id, f, dec]) => { RECIPES[id] = tomRecipe(f, dec); });
    RECIPES.kick3 = (ctx, sh, d, t) => {
      tone(ctx, d, t, { f0: 120, f1: 42, sweep: 0.06, level: 1, decay: 0.42 });
      tone(ctx, d, t, { type: 'triangle', f0: 200, f1: 84, sweep: 0.03, level: 0.4, decay: 0.08 });
      noise(ctx, sh, d, t, { type: 'highpass', freq: 2500, level: 0.2, decay: 0.004 });
    };
    RECIPES.kick4 = (ctx, sh, d, t) => {
      tone(ctx, d, t, { f0: 320, f1: 70, sweep: 0.012, level: 1, decay: 0.06 });
      tone(ctx, d, t, { type: 'square', f0: 180, f1: 90, sweep: 0.01, level: 0.3, decay: 0.03 });
      noise(ctx, sh, d, t, { type: 'bandpass', freq: 3500, q: 1, level: 0.6, decay: 0.006 });
    };
    RECIPES.kick5 = (ctx, sh, d, t) => {
      tone(ctx, d, t, { f0: 150, f1: 55, sweep: 0.03, level: 1, decay: 0.13, attack: 0.004 });
      noise(ctx, sh, d, t, { type: 'lowpass', freq: 900, level: 0.35, decay: 0.05, attack: 0.003 });
    };
    
    // Tuned toys follow the song's key so they never clash.
    function rainRecipe(key) {
      // steel tongue drum, rooted on the key note nearest middle C
      const f = midiToFreq(55 + ((key - 55) % 12 + 12) % 12);
      return (ctx, sh, d, t) => {
        tone(ctx, d, t, { f0: f, level: 1, decay: 0.55, attack: 0.003 });
        tone(ctx, d, t, { f0: f * 2.0, level: 0.3, decay: 0.3, attack: 0.003 });
        tone(ctx, d, t, { f0: f * 2.76, level: 0.22, decay: 0.12, attack: 0.002 });
        tone(ctx, d, t, { f0: f * 5.4, level: 0.1, decay: 0.05, attack: 0.002 });
        noise(ctx, sh, d, t, { type: 'bandpass', freq: 1500, q: 1, level: 0.12, decay: 0.008 });
      };
    }
    function chimeRecipe(key) {
      const root = 84 + key;
      return (ctx, sh, d, t) => {
        [0, 7, 12, 16, 19, 24].forEach((semi, i) => {
          tone(ctx, d, t + i * 0.045, { f0: midiToFreq(root + semi), level: 0.6 - i * 0.05, decay: 0.3, attack: 0.002 });
          tone(ctx, d, t + i * 0.045, { f0: midiToFreq(root + semi) * 2.76, level: 0.12, decay: 0.08, attack: 0.002 });
        });
      };
    }
    
    // ---------- rendering the kit ----------
    
    async function renderPad(pad, recipe, sampleRate) {
      const ctx = new OfflineAudioContext(2, Math.ceil(pad.len * sampleRate), sampleRate);
      const sh = makeShared(ctx);
      const pan = ctx.createStereoPanner();
      pan.pan.value = pad.pan || 0;
      pan.connect(ctx.destination);
      recipe(ctx, sh, pan, 0.001);
      const buf = await ctx.startRendering();
      // normalise to the pad's intended peak and fade the last few ms
      let peak = 0;
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
      }
      const k = peak > 0 ? pad.peak / peak : 1;
      const fade = Math.floor(sampleRate * 0.01);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < d.length; i++) {
          const tail = d.length - i;
          d[i] *= k * (tail < fade ? tail / fade : 1);
        }
      }
      return buf;
    }
    
    const cache = new Map();
    
    // Promises are cached, not results, so two callers asking at the same moment
    // share one render instead of one of them seeing a half-built kit.
    function once(key, make) {
      if (!cache.has(key)) {
        const p = make();
        cache.set(key, p);
        p.catch(() => cache.delete(key));
      }
      return cache.get(key);
    }
    
    // Returns { sampleRate, key, buffers: AudioBuffer[25] }.
    async function getKit(sampleRate, key) {
      const base = once(`${sampleRate}`, async () => {
        const out = {};
        for (const pad of DRUM_PADS) {
          if (!pad.tuned) out[pad.id] = await renderPad(pad, RECIPES[pad.id], sampleRate);
        }
        return out;
      });
      const tuned = once(`${sampleRate}:${key}`, async () => {
        const byId = Object.fromEntries(DRUM_PADS.map((p) => [p.id, p]));
        return {
          rain: await renderPad(byId.rain, rainRecipe(key), sampleRate),
          chime: await renderPad(byId.chime, chimeRecipe(key), sampleRate),
        };
      });
      const [b, t] = await Promise.all([base, tuned]);
      return { sampleRate, key, buffers: DRUM_PADS.map((p) => b[p.id] || t[p.id]) };
    }
    
    return { DRUM_PADS, DRUM_GROUPS, PAD_INDEX, getKit };
  })();

  // ── 3. Soda Pop Drum Kits (popkits.js: grape lofi, rootbeer boom-bap, cola 808, cream toy...) ──
  const Pop = (() => {
    // The drum kits: seven soda flavours, sixteen pads each, all synthesised
    // from scratch in the style of classic drum machines (no samples). Each
    // pad is rendered once into a buffer, so playing it costs almost nothing.
    //
    // Pads are listed bottom row first, the way the grid is drawn: kicks and
    // snares under the thumbs, hats and percussion above, cymbals and toys on top.
    
    // ---------- building blocks (all draw into `out` starting at time 0) ----------
    
    const noiseCache = new WeakMap();
    function noise(ctx) {
      if (!noiseCache.has(ctx)) {
        const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
        let s = 1234567;
        for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
        noiseCache.set(ctx, b);
      }
      const src = ctx.createBufferSource(); src.buffer = noiseCache.get(ctx); src.loop = true;
      return src;
    }
    const filt = (ctx, type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    // a gain that jumps up, then decays with time constant `tau`
    function envGain(ctx, peak, tau, attack = 0.001, delay = 0) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, delay);
      g.gain.linearRampToValueAtTime(peak, delay + attack);
      g.gain.setTargetAtTime(0, delay + attack, tau);
      return g;
    }
    function shaper(ctx, k) {
      const w = ctx.createWaveShaper(), n = 2048, c = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); }
      w.curve = c; w.oversample = '2x';
      return w;
    }
    const osc = (ctx, type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };
    const END = 4;  // every source stops by then; buffers are trimmed afterwards
    
    // a pitched body that falls from f0 to f1 (kicks, toms, 808 subs)
    function body(ctx, out, { f0, f1, pd = 0.04, d = 0.3, lvl = 1, type = 'sine', attack = 0.0015 }) {
      const o = osc(ctx, type, f0);
      o.frequency.setValueAtTime(f0, 0);
      o.frequency.setTargetAtTime(f1, 0.001, pd);
      const g = envGain(ctx, lvl, d, attack);
      o.connect(g).connect(out); o.start(0); o.stop(END);
    }
    // a burst of filtered noise
    function hiss(ctx, out, { type = 'highpass', f = 6000, q = 0.7, d = 0.05, lvl = 1, attack = 0.001, delay = 0, f2 }) {
      const n = noise(ctx), b = filt(ctx, type, f, q), g = envGain(ctx, lvl, d, attack, delay);
      let node = n.connect(b);
      if (f2) node = node.connect(filt(ctx, 'lowpass', f2));
      node.connect(g).connect(out); n.start(delay); n.stop(END);
    }
    // six detuned squares: the classic metallic recipe for hats and cymbals
    const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
    function metal(ctx, out, { ratio = 1, band = 9000, q = 0.8, high = 6500, d = 0.05, lvl = 1 }) {
      const mix = ctx.createGain(); mix.gain.value = 0.25;
      for (const f of METAL) { const o = osc(ctx, 'square', f * ratio); o.connect(mix); o.start(0); o.stop(END); }
      const g = envGain(ctx, lvl, d);
      mix.connect(filt(ctx, 'bandpass', band, q)).connect(filt(ctx, 'highpass', high)).connect(g).connect(out);
    }
    function click(ctx, out, lvl = 0.5, f = 3000) { hiss(ctx, out, { type: 'highpass', f, d: 0.004, lvl }); }
    
    // ---------- instruments ----------
    
    const I = {
      kick(ctx, out, p) {
        const { f0 = 160, f1 = 48, pd = 0.035, d = 0.35, clk = 0.35, knock = 0, drive = 0 } = p;
        let dest = out;
        if (drive) { const s = shaper(ctx, 1 + drive * 4), g = ctx.createGain(); g.gain.value = 1 / (1 + drive * 0.6); s.connect(g).connect(out); dest = s; }
        body(ctx, dest, { f0, f1, pd, d });
        if (knock) body(ctx, dest, { f0: f1 * 4, f1: f1 * 2.4, pd: 0.01, d: 0.025, lvl: knock, type: 'triangle' });
        if (clk) click(ctx, dest, clk, 2500);
      },
      // the long tuned 808 sub, with a little glide and drive
      sub(ctx, out, { f = 49, glide = 1.25, d = 0.7, drive = 0.6, pd = 0.06 }) {
        const s = shaper(ctx, 1 + drive * 3), g = ctx.createGain(); g.gain.value = 0.85;
        s.connect(g).connect(out);
        body(ctx, s, { f0: f * glide, f1: f, pd, d, attack: 0.003 });
        click(ctx, s, 0.15, 1500);
      },
      snare(ctx, out, p) {
        const { t1 = 185, t2 = 330, td = 0.06, nd = 0.09, band = 5000, nf = 'highpass', mix = 0.6, drive = 0 } = p;
        let dest = out;
        if (drive) { const s = shaper(ctx, 1 + drive * 4); s.connect(out); dest = s; }
        body(ctx, dest, { f0: t1 * 1.3, f1: t1, pd: 0.02, d: td, lvl: 1 - mix * 0.5, type: 'triangle' });
        if (t2) body(ctx, dest, { f0: t2 * 1.2, f1: t2, pd: 0.02, d: td * 0.7, lvl: (1 - mix) * 0.6, type: 'sine' });
        hiss(ctx, dest, { type: nf, f: band, d: nd, lvl: mix * 1.2, q: nf === 'bandpass' ? 0.8 : 0.7 });
      },
      clap(ctx, out, { bursts = 3, gap = 0.011, d = 0.16, band = 1200, q = 1.3, tail = 1 }) {
        for (let i = 0; i < bursts; i++) hiss(ctx, out, { type: 'bandpass', f: band, q, d: 0.008, lvl: 0.9, delay: i * gap });
        hiss(ctx, out, { type: 'bandpass', f: band, q, d: d * tail, lvl: 0.8, delay: bursts * gap });
      },
      hat(ctx, out, { d = 0.04, band = 9000, high = 7000, ratio = 1, hiss: nz = 0.35 }) {
        metal(ctx, out, { ratio, band, high, d, lvl: 1 });
        if (nz) hiss(ctx, out, { type: 'highpass', f: high + 1000, d: d * 0.9, lvl: nz });
      },
      cym(ctx, out, { d = 0.9, band = 7500, high = 5000, ratio = 1.1, hiss: nz = 0.5 }) {
        metal(ctx, out, { ratio, band, high, d, lvl: 0.9, q: 0.5 });
        hiss(ctx, out, { type: 'highpass', f: high, d: d * 0.8, lvl: nz });
      },
      tom(ctx, out, { f = 110, drop = 0.35, d = 0.22, nz = 0.12, type = 'sine' }) {
        body(ctx, out, { f0: f * (1 + drop), f1: f, pd: 0.06, d, type });
        if (nz) hiss(ctx, out, { type: 'bandpass', f: f * 6, q: 1, d: 0.03, lvl: nz });
      },
      bell(ctx, out, { f1 = 540, f2 = 800, d = 0.12 }) {
        const mix = ctx.createGain(); mix.gain.value = 0.4;
        for (const f of [f1, f2]) { const o = osc(ctx, 'square', f); o.connect(mix); o.start(0); o.stop(END); }
        const g = envGain(ctx, 1, d);
        mix.connect(filt(ctx, 'bandpass', 1800, 1.2)).connect(g).connect(out);
      },
      rim(ctx, out, { f = 1700, d = 0.012 }) {
        body(ctx, out, { f0: f, f1: f, d, type: 'sine' });
        body(ctx, out, { f0: f * 0.27, f1: f * 0.27, d: d * 1.5, lvl: 0.6, type: 'triangle' });
        click(ctx, out, 0.5, 4000);
      },
      clave(ctx, out, { f = 2500, d = 0.03 }) { body(ctx, out, { f0: f, f1: f, d, type: 'sine' }); },
      shaker(ctx, out, { d = 0.05, band = 7000, attack = 0.012 }) { hiss(ctx, out, { type: 'bandpass', f: band, q: 1, d, attack }); },
      tamb(ctx, out, { d = 0.12 }) {
        metal(ctx, out, { ratio: 2.3, band: 10000, high: 7500, d, lvl: 0.7 });
        for (let i = 0; i < 3; i++) hiss(ctx, out, { type: 'highpass', f: 8000, d: 0.02, lvl: 0.5, delay: i * 0.016 });
      },
      conga(ctx, out, { f = 330, d = 0.12 }) { body(ctx, out, { f0: f * 1.15, f1: f, pd: 0.015, d }); click(ctx, out, 0.2, 2000); },
      zap(ctx, out, { from = 2400, to = 90, pd = 0.04, d = 0.12, type = 'square' }) {
        const o = osc(ctx, type, from); o.frequency.setTargetAtTime(to, 0, pd);
        const g = envGain(ctx, 0.5, d);
        o.connect(filt(ctx, 'lowpass', 5000)).connect(g).connect(out); o.start(0); o.stop(END);
      },
      // the snare that sounds bigger than the room: a long noisy tail cut short
      gated(ctx, out, { t1 = 200, gate = 0.22 }) {
        body(ctx, out, { f0: t1 * 1.3, f1: t1, pd: 0.02, d: 0.06, lvl: 0.6, type: 'triangle' });
        const n = noise(ctx), g = ctx.createGain();
        g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.9, 0.002);
        g.gain.setTargetAtTime(0.45, 0.01, 0.05); g.gain.setValueAtTime(0.4, gate); g.gain.linearRampToValueAtTime(0, gate + 0.015);
        n.connect(filt(ctx, 'bandpass', 2500, 0.5)).connect(g).connect(out); n.start(0); n.stop(END);
      },
      // the 80s orchestra hit: a big stacked chord with a bright attack that darkens fast
      stab(ctx, out, { f = 262, d = 0.16 }) {
        const lp = filt(ctx, 'lowpass', 6000, 1.2);
        lp.frequency.setValueAtTime(7000, 0); lp.frequency.setTargetAtTime(1300, 0.01, 0.09);
        const g = envGain(ctx, 0.9, d, 0.004);
        for (const [m, lvl] of [[0.5, 0.5], [1, 0.6], [1.5, 0.45], [2, 0.4], [2.52, 0.3], [3, 0.2]]) {
          for (const det of [-6, 7]) { const o = osc(ctx, 'sawtooth', f * m); o.detune.value = det; const og = ctx.createGain(); og.gain.value = lvl * 0.18; o.connect(og).connect(lp); o.start(0); o.stop(END); }
        }
        lp.connect(g).connect(out);
        hiss(ctx, out, { type: 'bandpass', f: 2500, q: 0.8, d: 0.02, lvl: 0.5 });
      },
      vinyl(ctx, out, { d = 0.25 }) {
        // a crackle hit: a few random pops over a soft hiss
        for (let i = 0; i < 7; i++) hiss(ctx, out, { type: 'bandpass', f: 2000 + i * 900, q: 2, d: 0.003, lvl: 0.8, delay: i * 0.031 + (i % 3) * 0.007 });
        hiss(ctx, out, { type: 'bandpass', f: 1200, q: 0.5, d, lvl: 0.15 });
      },
      scratch(ctx, out, { d = 0.18 }) {
        // a "wicka": a band of noise swept down and back up
        const n = noise(ctx), b = filt(ctx, 'bandpass', 1800, 4), g = envGain(ctx, 0.9, d, 0.01);
        b.frequency.setValueAtTime(2600, 0); b.frequency.linearRampToValueAtTime(700, 0.08); b.frequency.linearRampToValueAtTime(2000, 0.16);
        n.connect(b).connect(g).connect(out); n.start(0); n.stop(END);
      },
    
      // ---------- tuned voices: the bass, chord and lead pads ----------
      // Stacked oscillators for each note of `notes` (semitones above f), through
      // an optional formant bank, a filter whose cutoff moves on a schedule, and
      // an amp that holds, then fades. Every frequency follows f, so a pad
      // re-rendered at another pitch is the same sound, exactly in tune.
      //   waves: [type, cents, level, ratio = 1, own decay] (type 'fm': a sine whose
      //          pitch is wobbled by another sine, `fm` = [ratio, index, decay])
      //   lp/bp: [start Hz, [time, target Hz, tau], …]
      synth(ctx, out, p) {
        const { f, notes = [0], waves = [['sawtooth', 0, 1]], lp, bp, q = 0.7, formants, fm = [1, 2, 0.1],
          a = 0.004, hold = 0, d = 0.3, lvl = 0.8, scoop = 0, scoopT = 0.05, vib = 0, vibRate = 5.5, vibDelay = 0.1,
          trem = 0, tremRate = 5, drive = 0, arp = 0, tick = 0, tickF = 1500, air } = p;
        let dest = out;
        if (drive) { const sh = shaper(ctx, 1 + drive * 3), g = ctx.createGain(); g.gain.value = 1 / (1 + drive * 0.5); sh.connect(g).connect(out); dest = sh; }
        const amp = ctx.createGain();
        amp.gain.setValueAtTime(0, 0); amp.gain.linearRampToValueAtTime(lvl, a);
        amp.gain.setValueAtTime(lvl, a + hold); amp.gain.setTargetAtTime(0, a + hold, d);
        let tail = amp;
        if (trem) {
          const tg = ctx.createGain(); tg.gain.value = 1 - trem / 2;
          const lfo = osc(ctx, 'sine', tremRate), depth = ctx.createGain(); depth.gain.value = trem / 2;
          lfo.connect(depth).connect(tg.gain); lfo.start(0); lfo.stop(END);
          tail = amp.connect(tg);
        }
        tail.connect(dest);
        const sweep = (type, plan) => {
          const b = filt(ctx, type, plan[0], q);
          b.frequency.setValueAtTime(plan[0], 0);
          for (const [t, to, tau] of plan.slice(1)) b.frequency.setTargetAtTime(to, t, tau);
          return b;
        };
        let head = amp;
        if (lp) { const b = sweep('lowpass', lp); b.connect(head); head = b; }
        if (bp) { const b = sweep('bandpass', bp); b.connect(head); head = b; }
        if (formants) {
          // a formant bank: one input feeding every band, summed into the filter
          const split = ctx.createGain(), sum = ctx.createGain(); sum.connect(head);
          for (const [ff, fq, fl] of formants) { const b = filt(ctx, 'bandpass', ff, fq), g = ctx.createGain(); g.gain.value = fl; split.connect(b).connect(g).connect(sum); }
          head = split;
        }
        // a slow vibrato, shared by every oscillator
        let vibOut = null;
        if (vib) {
          const lfo = osc(ctx, 'sine', vibRate); vibOut = ctx.createGain();
          vibOut.gain.setValueAtTime(0, 0); vibOut.gain.setValueAtTime(0, vibDelay); vibOut.gain.linearRampToValueAtTime(vib, vibDelay + 0.15);
          lfo.connect(vibOut); lfo.start(0); lfo.stop(END);
        }
        notes.forEach((n, k) => {
          const start = k * arp, fn = f * Math.pow(2, n / 12);
          for (const [type, cents, level, ratio = 1, own] of waves) {
            const o = osc(ctx, type === 'fm' ? 'sine' : type, fn * ratio);
            o.detune.setValueAtTime(cents + scoop, start);
            if (scoop) o.detune.linearRampToValueAtTime(cents, start + scoopT);
            if (vibOut) vibOut.connect(o.detune);
            if (type === 'fm') {
              const [mr, idx, md] = fm, m = osc(ctx, 'sine', fn * mr), mg = ctx.createGain();
              mg.gain.setValueAtTime(fn * idx, start); mg.gain.setTargetAtTime(fn * idx * 0.08, start + 0.002, md);
              m.connect(mg).connect(o.frequency); m.start(start); m.stop(END);
            }
            const g = ctx.createGain();
            g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(level / notes.length ** 0.5, start);
            if (own) g.gain.setTargetAtTime(0, start + 0.002, own);
            o.connect(g).connect(head); o.start(start); o.stop(END);
          }
        });
        if (tick) hiss(ctx, out, { type: 'bandpass', f: tickF, q: 1, d: 0.012, lvl: tick });
        if (air) hiss(ctx, out, { type: 'bandpass', f: f * air[0], q: 2, d: d * 0.6 + hold, lvl: air[1], attack: 0.03 });   // breath
      },
      // a "hey!": a buzzy voice through the formants of an open vowel, falling
      hey(ctx, out) {
        I.synth(ctx, out, { f: 196, waves: [['sawtooth', 0, 1], ['sawtooth', 9, 0.8]], scoop: 120, scoopT: 0.12, a: 0.008, hold: 0.09, d: 0.06, lvl: 0.9,
          formants: [[650, 5, 1], [1700, 7, 0.6], [2600, 8, 0.35]], lp: [4500] });
        hiss(ctx, out, { type: 'bandpass', f: 1800, q: 0.8, d: 0.03, lvl: 0.35 });
      },
    
      // ---------- soda sounds ----------
      crack(ctx, out) {                          // a can opening: tick, then pssht
        click(ctx, out, 0.9, 2500);
        hiss(ctx, out, { type: 'bandpass', f: 3500, q: 0.6, d: 0.16, lvl: 0.7, attack: 0.008, delay: 0.012 });
      },
      pop(ctx, out, { f = 900 }) {                // a bottle cap popping off
        body(ctx, out, { f0: f * 1.6, f1: f * 0.5, pd: 0.012, d: 0.03, type: 'sine' });
        click(ctx, out, 0.6, 1500);
      },
      fizz(ctx, out, { d = 0.08, density = 14 }) { // tiny bubbles bursting
        for (let i = 0; i < density; i++) {
          const t = (i / density) * d * 4 * ((i * 7919) % 13) / 13;
          hiss(ctx, out, { type: 'bandpass', f: 4000 + ((i * 3571) % 7) * 900, q: 3, d: 0.004, lvl: 0.7, delay: t });
        }
        hiss(ctx, out, { type: 'highpass', f: 6000, d, lvl: 0.25, attack: 0.01 });
      },
      clink(ctx, out, { f = 1900, d = 0.2 }) {    // a glass bottle tapped
        [[1, 1], [2.76, 0.5], [5.4, 0.25]].forEach(([m, l]) => body(ctx, out, { f0: f * m, f1: f * m, d: d / m ** 0.5, lvl: l * 0.5, type: 'sine' }));
      },
      blow(ctx, out, { f = 220, d = 0.35 }) {     // blowing across a bottle
        body(ctx, out, { f0: f * 0.97, f1: f, pd: 0.05, d, lvl: 0.8, attack: 0.03 });
        hiss(ctx, out, { type: 'bandpass', f: f * 3, q: 2, d: d * 0.6, lvl: 0.25, attack: 0.03 });
      },
      thunk(ctx, out) {                           // a full can set down
        body(ctx, out, { f0: 210, f1: 95, pd: 0.02, d: 0.09 });
        body(ctx, out, { f0: 900, f1: 620, pd: 0.01, d: 0.03, lvl: 0.35, type: 'triangle' });
      },
      ice(ctx, out) {                             // ice cubes rattling
        [0, 0.035, 0.06, 0.1].forEach((t, i) => {
          const f = [2400, 3100, 2700, 3500][i];
          const o = osc(ctx, 'sine', f), g = envGain(ctx, 0.4, 0.012, 0.001, t);
          o.connect(g).connect(out); o.start(t); o.stop(END);
        });
      },
      pour(ctx, out) {                            // a long fizzy pour, rising
        const n = noise(ctx), b = filt(ctx, 'bandpass', 900, 1.5), g = ctx.createGain();
        b.frequency.setValueAtTime(700, 0); b.frequency.exponentialRampToValueAtTime(2600, 1.2);
        g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(0.6, 0.15); g.gain.setTargetAtTime(0, 1.0, 0.25);
        n.connect(b).connect(g).connect(out); n.start(0); n.stop(END);
        I.fizz(ctx, out, { d: 0.35, density: 26 });
      },
      bloop(ctx, out) {                           // one big bubble rising
        const o = osc(ctx, 'sine', 300); o.frequency.setValueAtTime(300, 0); o.frequency.exponentialRampToValueAtTime(1100, 0.09);
        const g = envGain(ctx, 0.8, 0.04, 0.004); o.connect(g).connect(out); o.start(0); o.stop(END);
      },
    };
    
    // ---------- the flavours ----------
    // pad: [name, instrument, params, peak, seconds, tone]
    // Every kit has the same three tuned pads in the same places, so fingers
    // know where they are whatever the flavor: the bass next to the kick (C2),
    // and the chord (rooted on C3) and the lead (C4) in the top-right corner.
    // They play one note at a time, and change pitch in exact semitones.
    const C2 = 65.406, C3 = 130.813, C4 = 261.626;
    const BASS = { tone: 'bass', lufs: -9 }, CHORD = { tone: 'chord', lufs: -13 }, LEAD = { tone: 'lead', lufs: -14 };
    const TONAL = [1, 14, 15];
    // GM drum notes, so exported MIDI lands on the right drums in Logic.
    const GM = { kick: 36, kick2: 35, snare: 38, clap: 39, chh: 42, ohh: 46, rim: 37, perc: 56, tomL: 45, tomM: 47, tomH: 50, perc2: 63, crash: 49, perc3: 70, fx1: 76, fx2: 77 };
    const SLOTS = ['kick', 'kick2', 'snare', 'clap', 'chh', 'ohh', 'rim', 'perc', 'tomL', 'tomM', 'tomH', 'perc2', 'crash', 'perc3', 'fx1', 'fx2'];
    
    const KITS = {
      cola: {
        name: 'Cola', style: '808-style', hue: 18, color: ['#3a160c', '#8b3a1c', '#d9893f'],
        pads: [
          ['Boom', 'kick', { f0: 130, f1: 47, pd: 0.05, d: 0.55, clk: 0.15 }, 0.95, 2],
          ['Sub', 'sub', { f: C2, glide: 1.12, pd: 0.03, d: 0.55, drive: 0.5 }, 0.9, 1.8, BASS],
          ['Snap', 'snare', { t1: 180, t2: 330, td: 0.05, nd: 0.08, band: 6000, mix: 0.55 }, 0.8, 0.5],
          ['Clap', 'clap', { band: 1100, d: 0.18 }, 0.8, 0.6],
          ['Tick', 'hat', { d: 0.03 }, 0.55, 0.3],
          ['Tsss', 'hat', { d: 0.22 }, 0.5, 1.2],
          ['Rim', 'rim', {}, 0.6, 0.2],
          ['Cowbell', 'bell', { d: 0.14 }, 0.55, 0.6],
          ['Tom L', 'tom', { f: 85, d: 0.28 }, 0.8, 1.2],
          ['Tom M', 'tom', { f: 125, d: 0.24 }, 0.8, 1],
          ['Tom H', 'tom', { f: 175, d: 0.2 }, 0.8, 0.9],
          ['Conga', 'conga', { f: 330 }, 0.7, 0.6],
          ['Crash', 'cym', { d: 0.8 }, 0.55, 3],
          ['Maraca', 'shaker', { d: 0.03, band: 9000, attack: 0.004 }, 0.5, 0.3],
          ['Synth', 'synth', { f: C3, notes: [0, 3, 7], waves: [['sawtooth', -7, 0.7], ['sawtooth', 0, 0.7], ['sawtooth', 7, 0.7]], lp: [6000, [0.005, 900, 0.07]], q: 2, a: 0.005, d: 0.22 }, 0.8, 1.2, CHORD],
          ['Whistle', 'synth', { f: C4, waves: [['square', 0, 1]], lp: [3200], a: 0.012, hold: 0.1, d: 0.12, vib: 18, vibRate: 6, vibDelay: 0.06 }, 0.7, 0.9, LEAD],
        ],
      },
      lime: {
        name: 'Lime', style: '909-style', hue: 95, color: ['#123010', '#3f7a1d', '#b8e05a'],
        pads: [
          ['Punch', 'kick', { f0: 280, f1: 54, pd: 0.022, d: 0.28, clk: 0.6, knock: 0.25, drive: 0.4 }, 0.95, 1.2],
          ['Acid', 'synth', { f: C2, waves: [['sawtooth', 0, 1], ['square', 0, 0.3]], lp: [2600, [0.003, 180, 0.09]], q: 11, a: 0.003, hold: 0.05, d: 0.14, drive: 0.6 }, 0.9, 1, BASS],
          ['Snare', 'snare', { t1: 190, t2: 280, td: 0.05, nd: 0.14, band: 4500, mix: 0.7 }, 0.85, 0.7],
          ['Clap', 'clap', { band: 1300, d: 0.25, bursts: 4, gap: 0.009 }, 0.8, 0.8],
          ['Tss', 'hat', { d: 0.035, band: 10500, high: 8000, hiss: 0.6 }, 0.55, 0.3],
          ['Tsshh', 'hat', { d: 0.26, band: 10500, high: 8000, hiss: 0.6 }, 0.5, 1.4],
          ['Rim', 'rim', { f: 1900 }, 0.6, 0.2],
          ['Ride', 'cym', { d: 0.5, band: 10000, high: 7000, ratio: 1.6, hiss: 0.2 }, 0.45, 2.2],
          ['Tom L', 'tom', { f: 95, drop: 0.6, d: 0.2 }, 0.8, 1],
          ['Tom M', 'tom', { f: 140, drop: 0.6, d: 0.18 }, 0.8, 0.9],
          ['Tom H', 'tom', { f: 200, drop: 0.6, d: 0.16 }, 0.8, 0.8],
          ['Shaker', 'shaker', { d: 0.05 }, 0.5, 0.4],
          ['Crash', 'cym', { d: 1.0, band: 8500 }, 0.55, 3.2],
          ['Tamb', 'tamb', {}, 0.5, 0.6],
          ['Rave', 'synth', { f: C3, notes: [0, 3, 7, 10], waves: [['sawtooth', -8, 0.6], ['sawtooth', 8, 0.6], ['square', 0, 0.3, 2]], bp: [2200, [0.004, 800, 0.12]], q: 0.9, a: 0.003, d: 0.2 }, 0.8, 1.1, CHORD],
          ['Blip', 'synth', { f: C4, waves: [['fm', 0, 1]], fm: [3.5, 3, 0.05], a: 0.002, d: 0.12 }, 0.7, 0.7, LEAD],
        ],
      },
      cherry: {
        name: 'Cherry', style: '80s machine', hue: 350, color: ['#3a0714', '#9b1b3b', '#ff7b9c'],
        // the big gated room of 80s records, on the snare, clap and toms
        gate: { pads: [2, 3, 8, 9, 10], mix: 0.7, close: 0.26 },
        pads: [
          ['Kick', 'kick', { f0: 190, f1: 60, pd: 0.025, d: 0.15, clk: 0.55, knock: 0.55 }, 0.95, 0.8],
          ['FM Bass', 'synth', { f: C2, waves: [['fm', 0, 1], ['sine', 0, 0.5]], fm: [1, 6, 0.06], a: 0.002, hold: 0.04, d: 0.18, tick: 0.3, tickF: 2500 }, 0.9, 1, BASS],
          ['Gated', 'gated', {}, 0.85, 0.6],
          ['Clap', 'clap', { band: 1500, d: 0.14, bursts: 4 }, 0.8, 0.6],
          ['Chick', 'hat', { d: 0.022, band: 10500, high: 8000, ratio: 1.3, hiss: 0.3 }, 0.55, 0.3],
          ['Shhh', 'hat', { d: 0.2, band: 10500, high: 8000, ratio: 1.3, hiss: 0.3 }, 0.5, 1.2],
          ['Stick', 'rim', { f: 1500 }, 0.6, 0.2],
          ['Cowbell', 'bell', { f1: 587, f2: 845, d: 0.1 }, 0.55, 0.5],
          ['Pew L', 'tom', { f: 90, drop: 1.4, d: 0.3, type: 'triangle' }, 0.8, 1.2],
          ['Pew M', 'tom', { f: 130, drop: 1.4, d: 0.26, type: 'triangle' }, 0.8, 1.1],
          ['Pew H', 'tom', { f: 180, drop: 1.4, d: 0.22, type: 'triangle' }, 0.8, 1],
          ['Cabasa', 'shaker', { d: 0.07, band: 6000 }, 0.5, 0.4],
          ['Crash', 'cym', { d: 0.9, band: 7000 }, 0.55, 3],
          ['Tamb', 'tamb', { d: 0.1 }, 0.5, 0.5],
          ['Poly', 'synth', { f: C3, notes: [0, 3, 7, 10], waves: [['square', -11, 0.5], ['square', 11, 0.5], ['sawtooth', 0, 0.35]], lp: [4500, [0.005, 1500, 0.1]], q: 1.4, vib: 7, vibRate: 0.8, vibDelay: 0, a: 0.004, d: 0.28 }, 0.8, 1.3, CHORD],
          ['Brass', 'synth', { f: C4, waves: [['sawtooth', -6, 0.7], ['sawtooth', 6, 0.7]], lp: [700, [0.005, 4200, 0.03], [0.09, 2000, 0.1]], q: 1.2, scoop: -35, scoopT: 0.06, a: 0.02, hold: 0.14, d: 0.12 }, 0.75, 1, LEAD],
        ],
      },
      grape: {
        name: 'Grape', style: 'lo-fi', hue: 275, color: ['#1d0d33', '#4e2a7a', '#b993ea'], dust: { lp: 5200, bits: 10, drive: 0.5, crackle: 0.04 },
        pads: [
          ['Bump', 'kick', { f0: 120, f1: 50, pd: 0.03, d: 0.25, clk: 0.15, knock: 0.2 }, 0.95, 1],
          ['Warmth', 'synth', { f: C2, waves: [['triangle', 0, 1], ['square', 0, 0.25]], lp: [500, [0.004, 260, 0.15]], a: 0.006, hold: 0.05, d: 0.25 }, 0.9, 1.3, BASS],
          ['Dust', 'snare', { t1: 200, t2: 0, td: 0.05, nd: 0.1, band: 2400, nf: 'bandpass', mix: 0.75 }, 0.8, 0.6],
          ['Snap', 'clap', { band: 1800, d: 0.08, bursts: 2 }, 0.7, 0.4],
          ['Tik', 'hat', { d: 0.025, band: 7000, high: 5000, hiss: 0.3 }, 0.45, 0.3],
          ['Tss', 'hat', { d: 0.14, band: 7000, high: 5000, hiss: 0.3 }, 0.4, 0.9],
          ['Rim', 'rim', { f: 1300 }, 0.6, 0.2],
          ['Crackle', 'vinyl', {}, 0.5, 0.5],
          ['Tom L', 'tom', { f: 100, d: 0.18, nz: 0.05 }, 0.75, 0.8],
          ['Tom H', 'tom', { f: 150, d: 0.15, nz: 0.05 }, 0.75, 0.7],
          ['Knock', 'conga', { f: 240, d: 0.06 }, 0.7, 0.4],
          ['Shaker', 'shaker', { d: 0.06, band: 5000 }, 0.45, 0.4],
          ['Wash', 'cym', { d: 0.7, band: 6000, high: 4000 }, 0.4, 2.5],
          ['Brush', 'shaker', { d: 0.12, band: 3500, attack: 0.03 }, 0.45, 0.6],
          ['Rhodes', 'synth', { f: C3, notes: [0, 3, 7, 10, 14], waves: [['fm', 0, 1], ['sine', 0, 0.4]], fm: [1, 1.6, 0.2], trem: 0.25, tremRate: 4.5, a: 0.003, d: 0.55 }, 0.75, 2.2, CHORD],
          ['Bell', 'synth', { f: C4, waves: [['sine', 0, 1], ['sine', 0, 0.3, 5.4, 0.06], ['sine', 0, 0.15, 3, 0.12]], vib: 9, vibRate: 3.5, vibDelay: 0, a: 0.002, d: 0.32 }, 0.65, 1.4, LEAD],
        ],
      },
      rootbeer: {
        // an old 12-bit sampler: a lower sample rate (its grit and alias), saturation, a little vinyl
        name: 'Root Beer', style: 'boom-bap', trim: -2, hue: 30, color: ['#2a1405', '#6b3a12', '#e0a35a'], dust: { lp: 11000, bits: 12, drive: 1, crackle: 0.03, hold: 2 },
        pads: [
          ['Boom', 'kick', { f0: 160, f1: 48, pd: 0.035, d: 0.24, clk: 0.4, knock: 0.8, drive: 1 }, 0.95, 0.9, { low: -17 }],
          ['Upright', 'synth', { f: C2, waves: [['sine', 0, 1], ['sawtooth', 0, 0.5]], lp: [900, [0.003, 250, 0.06]], a: 0.003, hold: 0.03, d: 0.22, tick: 0.25, tickF: 1200 }, 0.9, 1, BASS],
          ['Crack', 'snare', { t1: 185, t2: 290, td: 0.08, nd: 0.17, band: 2600, nf: 'bandpass', mix: 0.78, drive: 1.1 }, 0.85, 0.8],
          ['Clap', 'clap', { band: 1300, d: 0.12 }, 0.75, 0.5],
          ['Tss', 'hat', { d: 0.03, band: 9000, hiss: 0.5 }, 0.55, 0.3],
          ['Tsss', 'hat', { d: 0.16, band: 9000, hiss: 0.5 }, 0.5, 1],
          ['Rim', 'rim', { f: 1500 }, 0.6, 0.2],
          ['Wicka', 'scratch', {}, 0.6, 0.4],
          ['Tom L', 'tom', { f: 95, d: 0.2 }, 0.75, 0.9],
          ['Tom H', 'tom', { f: 140, d: 0.17 }, 0.75, 0.8],
          ['Tamb', 'tamb', {}, 0.5, 0.6],
          ['Shaker', 'shaker', { d: 0.05 }, 0.45, 0.4],
          ['Crash', 'cym', { d: 0.8, band: 7000 }, 0.5, 2.8],
          ['Ride', 'cym', { d: 0.45, band: 9500, ratio: 1.6, hiss: 0.2 }, 0.4, 2],
          ['Jazz', 'synth', { f: C3, notes: [0, 3, 7, 10], waves: [['sine', 0, 1], ['sine', 0, 0.5, 2], ['sine', 0, 0.25, 3]], bp: [1100], q: 0.6, a: 0.004, hold: 0.16, d: 0.03 }, 0.75, 0.7, CHORD],
          ['Horn', 'synth', { f: C4, waves: [['sawtooth', 0, 0.8], ['sawtooth', 8, 0.6]], formants: [[700, 4, 1], [1150, 5, 0.7], [2500, 6, 0.3]], lp: [3500], scoop: -60, scoopT: 0.07, a: 0.025, hold: 0.16, d: 0.1, vib: 12, vibDelay: 0.15 }, 0.7, 1, LEAD],
        ],
      },
      orange: {
        name: 'Orange', style: 'trap', hue: 28, color: ['#3a1500', '#b4520c', '#ffb052'],
        pads: [
          ['808', 'sub', { f: 46, glide: 2.2, pd: 0.14, d: 1.2, drive: 1.3 }, 0.95, 3.2],
          ['Glide', 'sub', { f: C2, glide: 1.5, pd: 0.04, d: 0.7, drive: 1 }, 0.9, 2.2, BASS],
          ['Snare', 'snare', { t1: 240, t2: 360, td: 0.03, nd: 0.07, band: 6500, mix: 0.75 }, 0.85, 0.4],
          ['Clap', 'clap', { band: 1400, d: 0.2, bursts: 4, gap: 0.008 }, 0.85, 0.7],
          ['Ts', 'hat', { d: 0.012, band: 12500, high: 9800, ratio: 1.15, hiss: 0.55 }, 0.5, 0.15],
          ['Tsh', 'hat', { d: 0.08, band: 12500, high: 9800, ratio: 1.15, hiss: 0.55 }, 0.45, 0.7],
          ['Rim', 'rim', { f: 2000 }, 0.6, 0.2],
          ['Hey', 'hey', {}, 0.6, 0.5],
          ['Tom L', 'tom', { f: 110, drop: 0.8, d: 0.2 }, 0.75, 0.9],
          ['Tom H', 'tom', { f: 165, drop: 0.8, d: 0.18 }, 0.75, 0.8],
          ['Perc', 'conga', { f: 420, d: 0.07 }, 0.6, 0.4],
          ['Snap', 'clap', { band: 2600, d: 0.04, bursts: 1 }, 0.6, 0.3],
          ['Crash', 'cym', { d: 0.9 }, 0.5, 3],
          ['Kick', 'kick', { f0: 220, f1: 55, pd: 0.02, d: 0.15, clk: 0.6, knock: 0.3, drive: 0.5 }, 0.9, 0.7],
          ['Pad', 'synth', { f: C3, notes: [0, 3, 7], waves: [['sawtooth', -9, 0.5], ['sawtooth', 9, 0.5], ['sine', 0, 0.5], ['sine', 0, 0.2, 2.76, 0.15]], lp: [500, [0.01, 2400, 0.25]], q: 1, a: 0.02, hold: 0.15, d: 0.45 }, 0.75, 2, CHORD],
          ['Pluck', 'synth', { f: C4, waves: [['sawtooth', 0, 1], ['square', -5, 0.4]], lp: [4500, [0.002, 300, 0.05]], q: 2, a: 0.002, d: 0.12 }, 0.7, 0.7, LEAD],
        ],
      },
      cream: {
        name: 'Cream Soda', style: 'soda toy kit', hue: 45, color: ['#3a2a10', '#a07a3a', '#ffe7a8'],
        pads: [
          ['Thunk', 'thunk', {}, 0.95, 0.6],
          ['Blow', 'synth', { f: C2, waves: [['sine', 0, 1], ['sine', 0, 0.35, 2]], scoop: -40, scoopT: 0.05, a: 0.03, hold: 0.05, d: 0.3, air: [3, 0.25] }, 0.85, 1.4, BASS],
          ['Pssht', 'crack', {}, 0.85, 0.7],
          ['Fizz', 'fizz', { d: 0.06, density: 10 }, 0.75, 0.5],
          ['Tink', 'clink', { f: 2600, d: 0.06 }, 0.5, 0.3],
          ['Fizzz', 'fizz', { d: 0.25, density: 22 }, 0.6, 1.2],
          ['Cap', 'rim', { f: 2300, d: 0.008 }, 0.55, 0.15],
          ['Clink', 'clink', { f: 1900, d: 0.25 }, 0.55, 1],
          ['Bottle L', 'blow', { f: 196 }, 0.75, 1.2],
          ['Bottle M', 'blow', { f: 262 }, 0.75, 1.2],
          ['Bottle H', 'blow', { f: 330 }, 0.75, 1.2],
          ['Ice', 'ice', {}, 0.5, 0.4],
          ['Pour', 'pour', {}, 0.55, 2],
          ['Rattle', 'shaker', { d: 0.06, band: 4000 }, 0.45, 0.4],
          ['Fizz Chord', 'synth', { f: C4, notes: [0, 4, 7, 12], arp: 0.03, waves: [['sine', 0, 1], ['sine', 0, 0.35, 3.9, 0.05]], a: 0.002, d: 0.25 }, 0.8, 1.1, CHORD],
          ['Bloop', 'synth', { f: C4, waves: [['sine', 0, 1], ['sine', 0, 0.3, 2, 0.02]], scoop: -500, scoopT: 0.025, a: 0.003, d: 0.12 }, 0.7, 0.6, LEAD],
        ],
      },
    };
    const KIT_ORDER = ['cola', 'lime', 'cherry', 'grape', 'rootbeer', 'orange', 'cream'];
    for (const k of Object.values(KITS)) k.pads = k.pads.map(([name, inst, params, peak, len, tone], i) => ({ name, inst, params, peak, len, gm: GM[SLOTS[i]], slot: SLOTS[i], ...(tone || {}) }));
    
    // ---------- rendering ----------
    
    // How loud a sound feels at its loudest moment (LUFS over its hottest 400 ms,
    // K-weighted as in the broadcast loudness meters: a bump in the highs, no rumble).
    function biquad(x, [b0, b1, b2, a1, a2]) {
      const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
      return y;
    }
    function shelfAndHigh(sr) {
      const w = (f) => 2 * Math.PI * f / sr;
      // high shelf +4 dB at 1.5 kHz
      let A = Math.pow(10, 4 / 40), c = Math.cos(w(1500)), al = Math.sin(w(1500)) / 2 * Math.SQRT2, k = 2 * Math.sqrt(A) * al;
      let a0 = (A + 1) - (A - 1) * c + k;
      const shelf = [A * ((A + 1) + (A - 1) * c + k) / a0, -2 * A * ((A - 1) + (A + 1) * c) / a0, A * ((A + 1) + (A - 1) * c - k) / a0, 2 * ((A - 1) - (A + 1) * c) / a0, ((A + 1) - (A - 1) * c - k) / a0];
      // high-pass at 38 Hz
      c = Math.cos(w(38)); al = Math.sin(w(38)) / (2 * 0.5); a0 = 1 + al;
      const high = [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0];
      return [shelf, high];
    }
    function loudness(d, sr) {
      const [shelf, high] = shelfAndHigh(sr), y = biquad(biquad(d, shelf), high), w = Math.round(0.4 * sr);
      let e = 0, best = 0;
      for (let i = 0; i < y.length; i++) { e += y[i] * y[i]; if (i >= w) e -= y[i - w] * y[i - w]; if (e > best) best = e; }
      return -0.691 + 10 * Math.log10(best / w + 1e-12);
    }
    // No drum feels louder than this: Cream Soda's loudest pad, the kit that sits just right.
    const CEILING = -9;
    
    // The loudness above ignores rumble on purpose, so it can't see what a sub or
    // a long kick does to a woofer. This one hears only below 120 Hz (unweighted,
    // hottest 400 ms, dB of full scale), and no pad's low end goes above LOW_CEILING
    // (or its own `low`). A long 808 tail rumbles on after the hit, so the low end
    // over the hottest 1.2 s is held under LOW_SUSTAIN as well.
    const LOW_CEILING = -14, LOW_SUSTAIN = -21;
    function lowpass120(x, sr) {
      const w = 2 * Math.PI * 120 / sr, c = Math.cos(w), al = Math.sin(w) / (2 * Math.SQRT1_2), a0 = 1 + al;
      return biquad(x, [(1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, -2 * c / a0, (1 - al) / a0]);
    }
    function lowEnd(d, sr, win = 0.4) {
      const y = lowpass120(lowpass120(d, sr), sr), w = Math.round(win * sr);
      let e = 0, best = 0;
      for (let i = 0; i < y.length; i++) { e += y[i] * y[i]; if (i >= w) e -= y[i - w] * y[i - w]; if (e > best) best = e; }
      return 10 * Math.log10(best / w + 1e-12);
    }
    // a tuned pad takes the low-end cut its root note needed at every pitch, so a
    // bass line keeps an even level from note to note
    const rootCut = new Map();
    
    // Render one pad into a buffer at sample rate `sr`; a tuned pad `st` semitones
    // up or down is played by its oscillators at that pitch (not sped up).
    async function renderPad(kit, pad, sr, idx, st = 0) {
      const cutKey = `${kit.name}@${sr}#${idx}`;
      if (st && pad.lufs != null && !rootCut.has(cutKey)) await renderPad(kit, pad, sr, idx, 0);
      if (st) pad = { ...pad, params: { ...pad.params, f: pad.params.f * Math.pow(2, st / 12) } };
      const n = Math.ceil(pad.len * sr), ctx = new OfflineAudioContext(1, n, sr);
      let dest = ctx.destination;
      // the dusty flavours go through a little tape-and-sampler colour
      if (kit.dust) {
        const { lp, bits, drive } = kit.dust;
        const crush = ctx.createWaveShaper(), steps = 2 ** (bits - 1), c = new Float32Array(4096);
        for (let i = 0; i < c.length; i++) { const x = i / (c.length - 1) * 2 - 1; c[i] = Math.round(x * steps) / steps; }
        crush.curve = c;
        const sh = shaper(ctx, 1 + drive * 2), low = filt(ctx, 'lowpass', lp, 0.5);
        sh.connect(crush).connect(low).connect(ctx.destination);
        dest = sh;
      }
      const out = ctx.createGain(); out.connect(dest);
      if (kit.gate && kit.gate.pads.includes(idx)) {
        // a bright room, slammed shut a moment later: the gated reverb
        const { mix, close } = kit.gate, ir = ctx.createBuffer(2, Math.floor(sr * 1.2), sr);
        for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let seed = 11 + c * 31; for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 1073741823.5 - 1) * Math.exp(-i / sr * 2.2) * 0.06; } }
        const room = ctx.createConvolver(); room.normalize = false; room.buffer = ir;
        const gg = ctx.createGain(); gg.gain.setValueAtTime(mix, 0); gg.gain.setValueAtTime(mix, close); gg.gain.linearRampToValueAtTime(0, close + 0.025);
        out.connect(room).connect(gg).connect(dest);
      }
      I[pad.inst](ctx, out, pad.params || {});
      if (kit.dust && kit.dust.crackle) hiss(ctx, ctx.destination, { type: 'bandpass', f: 1500, q: 0.4, d: 0.15, lvl: kit.dust.crackle });
      const buf = await ctx.startRendering(), d = buf.getChannelData(0);
      // the old sampler's lower sample rate: hold each sample for a few (its alias is the grit)
      const hold = kit.dust && kit.dust.hold;
      if (hold > 1) for (let i = 0; i < d.length; i++) if (i % hold) d[i] = d[i - (i % hold)];
      // even out: every pad peaks at its set level, and fades cleanly to its end
      let peak = 0; for (const x of d) peak = Math.max(peak, Math.abs(x));
      let g = peak > 0 ? pad.peak / peak : 0;
      // then by feel: a tuned pad lands on its set loudness at every pitch; a drum
      // is turned down if it feels louder than the ceiling (subs and driven kicks)
      if (g) {
        const now = loudness(d, sr) + 20 * Math.log10(g);
        const want = pad.lufs != null ? pad.lufs : Math.min(now, CEILING);
        g *= Math.pow(10, (want - now + (kit.trim || 0)) / 20);
        // and then the low end: nothing rattles the speakers more than the ceiling allows
        let cut;
        if (pad.lufs != null && st) cut = rootCut.get(cutKey);
        else {
          const lvl = 20 * Math.log10(g);
          cut = Math.min(0, (pad.low ?? LOW_CEILING) - (lowEnd(d, sr) + lvl), LOW_SUSTAIN - (lowEnd(d, sr, 1.2) + lvl));
          if (pad.lufs != null) rootCut.set(cutKey, cut);
        }
        g *= Math.pow(10, cut / 20);
        if (peak * g > 0.98) g = 0.98 / peak;
      }
      const fade = Math.min(d.length, Math.round(sr * 0.02));
      for (let i = 0; i < d.length; i++) d[i] *= g * (i > d.length - fade ? (d.length - i) / fade : 1);
      return buf;
    }
    
    const cache = new Map();
    // all sixteen pads of a kit, rendered once per sample rate
    function renderKit(id, sr) {
      const key = `${id}@${sr}`;
      if (!cache.has(key)) cache.set(key, Promise.all(KITS[id].pads.map((p, i) => renderPad(KITS[id], p, sr, i))));
      return cache.get(key);
    }
    // A tuned pad at another pitch (whole semitones), rendered once and kept.
    // toneNow gives it at once if it is ready (else null, and it gets made).
    const tones = new Map(), ready = new Map();
    function renderTone(id, i, st, sr) {
      const key = `${id}@${sr}#${i}:${st}`;
      if (!tones.has(key)) tones.set(key, (st ? renderPad(KITS[id], KITS[id].pads[i], sr, i, st) : renderKit(id, sr).then((b) => b[i])).then((b) => { ready.set(key, b); return b; }));
      return tones.get(key);
    }
    // A pad with some of its settings changed (Boba's hand-over plays a chord
    // pad one note at a time), levelled on its own.
    function renderVariant(id, i, st, sr, params) {
      const kit = KITS[id], pad = kit.pads[i];
      return renderPad({ ...kit, name: `${kit.name}~${JSON.stringify(params)}` }, { ...pad, params: { ...pad.params, ...params } }, sr, i, st);
    }
    function toneNow(id, i, st, sr) {
      const b = ready.get(`${id}@${sr}#${i}:${st}`);
      if (!b) renderTone(id, i, st, sr);
      return b || null;
    }
    
    return { KITS, KIT_ORDER, renderKit };
  })();

  // ── 4. Space / Reverb & Echo characters (graph.js) ──
  const REVERBS = [
    { id: "room",  name: "Room",      secs: 0.8, dark: 3.5, gain: 1.3 },
    { id: "hall",  name: "Hall",      secs: 2.6, dark: 2.4, gain: 1.6 },
    { id: "plate", name: "Plate",     secs: 1.7, dark: 0.6, gain: 1.4 },
    { id: "sky",   name: "Cathedral", secs: 5.0, dark: 1.6, gain: 1.7 },
  ];
  const ECHOES = [
    { id: "ping", name: "Ping-pong", fb: 0.42, tone: 3400, mult: 1,    wide: true },
    { id: "tape", name: "Tape",      fb: 0.55, tone: 1700, mult: 1,    wide: false },
    { id: "slap", name: "Slap",      fb: 0.12, tone: 4500, mult: 0.34, wide: false },
    { id: "dub",  name: "Dub",       fb: 0.70, tone: 2200, mult: 1,    wide: true },
  ];
  const irCache = new Map();
  function makeReverbIR(ctx, kind = "hall") {
    const rev = REVERBS.find((r) => r.id === kind) || REVERBS[1];
    const k = `${rev.id}@${ctx.sampleRate}`;
    if (irCache.has(k)) return irCache.get(k);
    const sr = ctx.sampleRate, n = Math.floor(sr * rev.secs), buf = ctx.createBuffer(2, n, sr), pre = Math.floor(sr * 0.012);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let seed = 777 + ch * 1013, lp = 0, e = 0;
      for (let i = pre; i < n; i++) {
        seed = (seed * 16807) % 2147483647;
        const w = seed / 1073741823.5 - 1, x = (i - pre) / sr, a = 0.12 + 0.75 * Math.exp(-x * rev.dark);
        lp += a * (w - lp);
        d[i] = lp * Math.exp((-6.9 * x) / rev.secs) * Math.min(1, x / 0.003);
        e += d[i] * d[i];
      }
      const norm = 1 / Math.sqrt(Math.max(e, 1e-8));
      for (let i = 0; i < n; i++) d[i] *= norm;
    }
    irCache.set(k, { buffer: buf, gain: rev.gain });
    return irCache.get(k);
  }

  root.BobaSynth = {
    midiToFreq,
    ...Inst,
    ...Drums,
    ...Pop,
    REVERBS,
    ECHOES,
    makeReverbIR,
  };
})(typeof window !== "undefined" ? window : globalThis);
