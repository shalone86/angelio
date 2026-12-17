// Lesson music (his idea, Dec 16, 2026; his notes the same day): a hymn's notes played by browser instruments as a lofi
// jazz loop: brushed drums with a lot of swing, the hymn as a jazz solo (you can tell what it is, but each time round it
// pushes and lays back, adds turns, passing notes and gentle accidentals), on an e-piano with a little bell over it,
// soft e-piano chords and a walking bass, in a warm room with a 1/8 echo. Notes, not recordings: tiny, and the same in
// the player and in the video (schedule() works on a live AudioContext and on an OfflineAudioContext; every "random"
// choice comes from a seed, so the same take always plays the same). Hymn melodies are public domain.
//   LessonMusic.SONGS[id]            { title, bpm, beats (per bar), key, bars: [{ m: "G4 2, D4 1", c: "G 4" }] }
//   LessonMusic.schedule(ctx, out, id, when, { loops, take, beat, volume }) → seconds scheduled
//   LessonMusic.loopLength(id)       seconds in one loop
(function (root) {
  "use strict";

  // melody "G4 2, D4 1" (note and beats, "r" a rest); chords "G 2, C 2" (name and beats)
  const SONGS = {
    "adeste": {
      title: "O Come, All Ye Faithful (Adeste Fideles)", bpm: 76, beats: 4, key: "G",
      bars: [
        { m: "G4 2, D4 1, G4 1", c: "G 4" },
        { m: "A4 2, D4 2", c: "D 4" },
        { m: "B4 1, A4 1, B4 1, C5 1", c: "G 2, C 2" },
        { m: "B4 2, A4 1, G4 1", c: "G 2, D 2" },
        { m: "G4 2, F#4 1, E4 1", c: "Em 3, A7 1" },
        { m: "F#4 1, G4 1, A4 1, B4 1", c: "D 2, G 2" },
        { m: "F#4 2, E4 1.5, D4 0.5", c: "D 2, A7 2" },
        { m: "D4 3, G4 1", c: "D 2, D7 2" },          // its last beat is the pickup ("O") of the next time round
      ],
      twice: true,                                   // 16 bars: the tune twice, the second time freer (his sweet spot)
    },
    "veni-emmanuel": {                               // O Come, O Come, Emmanuel (Veni Emmanuel), in E minor: verse, refrain, verse
      title: "O Come, O Come, Emmanuel", bpm: 72, beats: 4, key: "G",
      bars: [
        { m: "G4 1, B4 1, B4 1, B4 1", c: "Em 4" },   // (O) come, O come, Em-
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 4" },   // man-u-el,
        { m: "G4 3, A4 1", c: "Em 2, D 2" },          // (el) and
        { m: "B4 1, G4 1, E4 1, G4 1", c: "Em 2, C 2" },   // ran-som cap-tive
        { m: "A4 1, F#4 1, E4 1, D4 1", c: "Am 2, D 2" },  // Is-ra-el
        { m: "E4 3, D5 1", c: "Em 3, G 1" },          // … Re-
        { m: "D5 2, B4 2", c: "G 2, Em 2" },          // joice! Re-
        { m: "B4 3, B4 1", c: "Em 2, D 2" },          // joice! Em-
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 2, Em 2" },  // man-u-el
        { m: "G4 3, A4 1", c: "Em 2, D 2" },          // shall
        { m: "B4 1, G4 1, E4 1, G4 1", c: "Em 2, C 2" },   // come to thee, O
        { m: "A4 1, F#4 1, E4 1, D4 1", c: "Am 2, D 2" },  // Is-ra-el
        { m: "E4 3, E4 1", c: "Em 4" },               // … O
        { m: "G4 1, B4 1, B4 1, B4 1", c: "Em 4" },   // come, O come, Em-
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 2, B7 2" },  // man-u-el
        { m: "G4 2, F#4 1, E4 1", c: "Em 2, B7 1, Em 1" }, // (its last beat is the "O" of the next time round)
      ],
    },
    "silent-night": {
      title: "Silent Night", bpm: 86, beats: 3, key: "C",
      bars: [
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "C 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "C 3" },
        { m: "D5 2, D5 1", c: "G7 3" }, { m: "B4 3", c: "G7 3" },
        { m: "C5 2, C5 1", c: "C 3" }, { m: "G4 3", c: "C 3" },
        { m: "A4 2, A4 1", c: "F 3" }, { m: "C5 1.5, B4 0.5, A4 1", c: "F 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "A7 3" },
        { m: "A4 2, A4 1", c: "Dm 3" }, { m: "C5 1.5, B4 0.5, A4 1", c: "G7 3" },
        { m: "G4 1.5, A4 0.5, G4 1", c: "C 3" }, { m: "E4 3", c: "G7 3" },
      ],
    },
    "holy-god": {                                    // Holy God, We Praise Thy Name (Grosser Gott), 16 bars in 3/4
      title: "Holy God, We Praise Thy Name", bpm: 84, beats: 3, key: "G",
      bars: [
        { m: "G4 2, G4 1", c: "G 3" },
        { m: "G4 1, F#4 1, G4 1", c: "G 2, D7 1" },
        { m: "A4 2, A4 1", c: "D7 3" },
        { m: "G4 3", c: "G 3" },
        { m: "B4 2, B4 1", c: "G 3" },
        { m: "B4 1, A4 1, G4 1", c: "G 2, Em 1" },
        { m: "C5 2, B4 1", c: "C 2, G 1" },
        { m: "A4 3", c: "D 3" },
        { m: "A4 2, B4 1", c: "D7 3" },
        { m: "C5 2, A4 1", c: "D7 3" },
        { m: "B4 2, C5 1", c: "G 2, C 1" },
        { m: "D5 3", c: "G 3" },
        { m: "B4 2, C5 1", c: "G 2, C 1" },
        { m: "D5 1, C5 1, B4 1", c: "G 3" },
        { m: "A4 2, A4 1", c: "D7 3" },
        { m: "G4 3", c: "G 3" },
      ],
    },
  };

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = (l, acc) => (NOTE[l] + (acc === "#" ? 1 : acc === "b" ? -1 : 0) + 12) % 12;
  const midi = (n) => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + pc(m[1], m[2]); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const chordOf = (name) => {                      // "Em", "D7", "G": root pitch class, its kind
    const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(name);
    return { root: pc(m[1], m[2]), kind: m[3] ? "m" : m[4] ? "7" : "maj" };
  };
  // jazz voicings without the root (the bass has it): maj → 3 5 7 9, m → b3 5 b7 9, 7 → 3 13 b7 9
  const VOICE = { maj: [4, 7, 11, 14], m: [3, 7, 10, 14], 7: [4, 9, 10, 14] };
  const parse = (s) => s.split(",").map((x) => x.trim().split(/\s+/)).map(([a, b]) => [a, +b]);
  const barsOf = (s) => (s.twice ? [...s.bars, ...s.bars] : s.bars);
  const loopLength = (id) => { const s = SONGS[id]; return barsOf(s).length * s.beats * 60 / s.bpm; };
  const rnd = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const SW = 1 / 6;                                 // triplet swing: an off-beat 8th comes a third of a beat late
  const swing = (b) => (Math.abs((b % 1) - 0.5) < 1e-6 ? b + SW : b);

  // ───────── the solo: the hymn, played the way a jazz player would ─────────
  // Keeps every strong-beat note of the tune; around them, by take (the more times round, the freer): pushes a note a
  // triplet early, lays back at phrase ends, fills long notes with a turn or a run to the next note, slips in a
  // half-step approach (the gentle accidental), now and then lifts a phrase an octave.
  function improvise(song, take) {
    const R = rnd(101 + take * 7919), scale = MAJOR.map((s) => (s + NOTE[song.key]) % 12);
    const inKey = (m) => scale.includes(((m % 12) + 12) % 12);
    const step = (m, dir) => { let n = m + dir; while (!inKey(n)) n += dir; return n; };
    const free = Math.min(0.8, 0.3 + take * 0.15);   // how much it changes: a little the first time
    const flat = [];
    const bars = barsOf(song);
    bars.forEach((bar, bi) => { let b = 0; for (const [n, d] of parse(bar.m)) { if (n !== "r") flat.push({ m: midi(n), at: bi * song.beats + b, d, bar: bi, more: bi >= bars.length / 2 && song.twice ? 1.5 : 1 }); b += d; } });
    const out = [];
    const lift = new Set(bars.map((_, i) => i).filter((i) => i % 2 === 0 && R() < 0.12 * free));
    flat.forEach((n, i) => {
      const next = flat[i + 1], oct = lift.has(n.bar - (n.bar % 2)) ? 12 : 0, vel = 0.8 + R() * 0.2;
      let at = n.at, d = n.d;
      const f = free * n.more;                        // the second time through the tune: freer
      // lay back at a phrase's end (the last note of an odd bar): a little late, like a sigh
      const end = n.bar % 2 === 1 && (!next || next.bar !== n.bar);
      if (end) at += 0.06 * f;
      // and breathe: a phrase's last long note is let go early, a little silence before the next phrase
      if (end && d >= 2) { out.push({ m: n.m + oct, at, d: d - 0.75, vel }); return; }
      // push: a note on a beat comes a triplet early (the note before gets shorter)
      if (d >= 1 && i > 0 && R() < 0.18 * f && out.length) { at -= 1 / 3; const p = out[out.length - 1]; p.d = Math.max(0.2, at - p.at - 0.02); d += 1 / 3; }
      // a half-step approach from below (or a scale step above) just before the note
      // (a gentle accidental now and then: mostly a note from the key)
      if (d >= 1 && R() < 0.1 * f) out.push({ m: R() < 0.4 ? n.m + oct - 1 : step(n.m, 1) + oct, at: at - 1 / 6, d: 1 / 6, vel: vel * 0.7 });
      if (d >= 2 && next && R() < 0.4 * f) {
        // a long note: hold it, then a triplet turn or a run to the next note
        const hold = d - 1;
        out.push({ m: n.m + oct, at, d: hold, vel });
        const to = next.m + oct, dir = to >= n.m ? 1 : -1, run = [];
        if (Math.abs(to - n.m - oct) <= 2 && R() < 0.5) run.push(step(n.m, 1), n.m, step(n.m, -1));   // a turn (when the next note is close)
        else { let x = n.m; for (let k = 0; k < 3; k++) { x = step(x, dir); run.push(x); } }   // a run toward the next note
        if (R() < 0.15) run[2] = to - dir;                                               // land a half step away
        run.forEach((m, k) => out.push({ m: m + oct, at: at + hold + k / 3, d: 1 / 3, vel: vel * 0.85 }));
        return;
      }
      if (d >= 1 && R() < 0.12 * f) {
        // a dotted swing: the note, then a quick neighbor
        out.push({ m: n.m + oct, at, d: d - 1 / 3, vel });
        out.push({ m: step(n.m, R() < 0.5 ? 1 : -1) + oct, at: at + d - 1 / 3, d: 1 / 3, vel: vel * 0.8 });
        return;
      }
      out.push({ m: n.m + oct, at, d, vel });
    });
    return out;
  }

  function schedule(ctx, out, id, when = ctx.currentTime, opts = {}) {
    const song = SONGS[id], spb = 60 / song.bpm, loops = opts.loops ?? 1, beat = opts.beat !== false, len = loopLength(id);
    const total = loops * len, R = rnd(7 + (opts.take ?? 0));
    // opts.range [from, to): only what starts in those beats of the loop (render() builds a loop a bar at a time)
    const [r0, r1] = opts.range ?? [-Infinity, Infinity], inR = (b) => b >= r0 && b < r1;
    // ── the room: a warm plate-like reverb, a 1/8 echo, gentle squash, the lofi wobble ──
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.6;
    const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -20; squash.ratio.value = 2.5;
    const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 6000; warm.Q.value = 0.2;
    warm.connect(squash); squash.connect(master); master.connect(out);
    const dry = ctx.createGain(); dry.connect(warm);
    const verb = ctx.createConvolver(), verbIn = ctx.createGain(); verbIn.gain.value = 0.32;
    const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.4), ctx.sampleRate), IR = rnd(31);
    for (let c = 0; c < 2; c++) {                   // noise fading out, softened (a warm plate)
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < d.length; i++) { lp += 0.25 * ((IR() * 2 - 1) - lp); d[i] = lp * Math.exp(-i / (ctx.sampleRate * 0.55)) * 2.2; }
    }
    verb.buffer = ir; verbIn.connect(verb); verb.connect(warm);
    const echo = ctx.createDelay(1), fb = ctx.createGain(), echoIn = ctx.createGain(), echoOut = ctx.createGain();
    echo.delayTime.value = spb / 2; fb.gain.value = 0.28; echoIn.gain.value = 1; echoOut.gain.value = 0.22;   // 1/8 echo, about 20%
    echoIn.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(echoOut); echoOut.connect(dry); echoOut.connect(verbIn);
    const wob = ctx.createOscillator(), wobAmt = ctx.createGain(); wob.frequency.value = 0.5; wobAmt.gain.value = 6;   // ±6 cents
    wob.connect(wobAmt); wob.start(Math.max(0, when)); wob.stop(Math.max(0, when) + total + 3);
    const send = (node, { rv = 0.5, ec = 0 } = {}) => { node.connect(dry); if (rv) { const g = ctx.createGain(); g.gain.value = rv; node.connect(g); g.connect(verbIn); } if (ec) { const g = ctx.createGain(); g.gain.value = ec; node.connect(g); g.connect(echoIn); } };

    // ── instruments ──
    // e-piano: a sine bell-tone (FM, the modulator at the same pitch) whose bark fades fast, the tone slowly
    const epiano = (m, t, dur, vol, bus) => {
      const f = hz(m), c = ctx.createOscillator(), mo = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      c.frequency.value = f; mo.frequency.value = f; wobAmt.connect(c.detune);
      mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.5);
      mo.connect(mg); mg.connect(c.frequency);
      const end = t + dur + 0.9;                     // (stop only once it has faded: a cut-off note clicks)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(vol * 0.35, t + Math.min(1.4, dur + 0.2)); g.gain.setTargetAtTime(0, t + dur, 0.1);
      c.connect(g); g.connect(bus); c.start(t); mo.start(t); c.stop(end); mo.stop(end);
    };
    // bell: a glassy FM tone (inharmonic), very soft, over the melody's long notes
    const bell = (m, t, vol, bus) => {
      const f = hz(m), c = ctx.createOscillator(), mo = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      c.frequency.value = f; mo.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2);
      mo.connect(mg); mg.connect(c.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2);
      c.connect(g); g.connect(bus); c.start(t); mo.start(t); c.stop(t + 2.3); mo.stop(t + 2.3);
    };
    // double bass: a deep, woody pluck: a round fundamental with a soft second harmonic, a slight sag in pitch as the
    // string is pulled, the thump of the finger, and a note that blooms then dies away (not a bass guitar's bright tone)
    const bass = (m, t, dur, vol, bus) => {
      const f0 = hz(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(320, t + 0.35);
      for (const [mul, v] of [[1, 1], [2, 0.35], [3, 0.08]]) {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(f0 * mul * 1.012, t); o.frequency.exponentialRampToValueAtTime(f0 * mul, t + 0.06);
        og.gain.value = v; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.6);
      }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.18);
      g.gain.exponentialRampToValueAtTime(vol * 0.2, t + dur * 0.9); g.gain.setTargetAtTime(0, t + dur * 0.9, 0.06);
      lp.connect(g); g.connect(bus);
      brush(t, { dur: 0.05, vol: vol * 0.35, freq: 180, q: 1.2, bus });       // the finger's thump
    };
    // brushes: from one seeded noise buffer
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    const brush = (t, { dur, vol, freq, q = 0.7, type = "bandpass", attack = 0.003, bus }) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      s.connect(f); f.connect(g); g.connect(bus); s.start(t, R() * 1.5, dur + 0.05);
    };
    const kick = (t, vol, bus) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.3);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.34);
    };

    const lead = ctx.createGain(); send(lead, { rv: 0.55, ec: 1 });
    const keys = ctx.createGain(); send(keys, { rv: 0.6 });
    const low = ctx.createGain(); send(low, { rv: 0.15 });
    const kit = ctx.createGain(); send(kit, { rv: 0.35 });

    for (let L = 0; L < loops; L++) {
      const t0 = when + L * len, take = (opts.take ?? 0) + L, CR = rnd(55 + take * 131);
      // the solo
      for (const n of improvise(song, take)) {
        const t = t0 + swing(n.at) * spb + (CR() - 0.5) * 0.012;
        if (!inR(n.at) || t < 0 || (!opts.range && t < when)) continue;
        epiano(n.m, t, n.d * spb * 0.95, 0.2 * n.vel, lead);
        if (n.d >= 1.5) bell(n.m + 12, t, 0.035, lead);
      }
      // chords and bass, bar by bar
      const chords = [];
      barsOf(song).forEach((bar, bi) => { let b = 0; for (const [name, d] of parse(bar.c)) { chords.push({ ...chordOf(name), at: bi * song.beats + b, d }); b += d; } });
      chords.forEach((ch, ci) => {
        const nx = chords[(ci + 1) % chords.length], base = 36 + ch.root + (ch.root > 6 ? -12 : 0) + 12;   // bass root around E2–F#3
        const voicing = VOICE[ch.kind].map((v) => 48 + ch.root + v).map((m) => (m > 67 ? m - 12 : m));
        // comping: a soft chord on the downbeat and a pushed one on a swung off-beat, now and then a third
        const hits = song.beats === 4 ? [0, ch.d >= 2 ? 1.5 : null, ch.d >= 4 && CR() < 0.5 ? 3.5 : null] : [1, 2];
        for (const h of hits) if (h != null && h < ch.d && inR(ch.at + h)) for (const m of voicing) epiano(m, t0 + swing(ch.at + h) * spb, (h === 0 ? 1.2 : 0.5) * spb, 0.055, keys);
        // walking bass (4/4): root, chord tones, then a half step into the next root; 3/4: root, then the fifth
        const nb = 36 + nx.root + (nx.root > 6 ? -12 : 0) + 12;
        const third = ch.kind === "m" ? 3 : 4;
        const walk = song.beats === 4 ? [base, base + (CR() < 0.5 ? third : 7), base + 7, nb + (nb > base + 7 ? -1 : 1)] : [base, base + 7, base + third];
        const steps = song.beats === 4 ? ch.d : ch.d;
        for (let s = 0; s < steps; s++) if (inR(ch.at + s)) bass(s === steps - 1 && song.beats === 4 ? walk[3] : walk[s % walk.length], t0 + (ch.at + s) * spb, spb * 0.95, 0.24, low);
      });
      if (!beat) continue;
      // brushed drums: a slow swish on every beat, a tap on 2 and 4 (3/4: 2 and 3), the ride-brush "spang-a-lang", a feathered kick
      for (let bt = 0; bt < barsOf(song).length * song.beats; bt++) {
        if (!inR(bt)) continue;
        const t = t0 + bt * spb, inBar = bt % song.beats;
        brush(t, { dur: spb * 0.9, vol: 0.045, freq: 2600, q: 0.5, attack: spb * 0.4, bus: kit });               // the swish
        if (song.beats === 4 ? inBar % 2 === 1 : inBar > 0) brush(t, { dur: 0.16, vol: 0.12, freq: 3200, q: 0.6, bus: kit });
        brush(t, { dur: 0.09, vol: 0.05, freq: 6500, type: "highpass", bus: kit });                              // ride brush on the beat
        if (song.beats === 4 ? inBar % 2 === 1 : inBar === 2) brush(t + (0.5 + SW) * spb, { dur: 0.07, vol: 0.035, freq: 6500, type: "highpass", bus: kit });   // ...and its swung skip
        kick(t, inBar === 0 ? 0.22 : 0.1, kit);
      }
    }
    return total;
  }

  // One loop of a song, built once and quickly: bar by bar, each bar (with its echo and reverb tail) in its own small
  // offline render, added into the loop (a tail past the end wraps to the start, a note pushed before the start wraps to
  // the end), so it repeats with no seam. All at once would be slow: a browser works on every waiting note at every
  // moment (93 s for Christmas on a Mac). → { sampleRate, channels: [L, R], duration }. Kept, per song and take.
  const made = {};
  function render(id, { take = 0, sampleRate = 48000, beat = true } = {}) {
    const k = [id, take, sampleRate, beat].join("|");
    return (made[k] ??= (async () => {
      const song = SONGS[id], spb = 60 / song.bpm, beats = barsOf(song).length * song.beats, len = beats * spb;
      const N = Math.ceil(len * sampleRate), out = [new Float32Array(N), new Float32Array(N)], PRE = 0.6, TAIL = 3.2;
      const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const starts = [];
      for (let b = 0; b < beats; b += song.beats) starts.push(b);
      for (let i = 0; i < starts.length; i += 4) {
        const chunk = await Promise.all(starts.slice(i, i + 4).map(async (b) => {
          const c = new Off(2, Math.ceil((song.beats * spb + PRE + TAIL) * sampleRate), sampleRate);
          schedule(c, c.destination, id, PRE - b * spb, { take, beat, range: [b, b + song.beats] });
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

  // The music under a lesson's voice (the player's sound and its video, and his volume page use this one mix): the
  // song's loop (from render()) repeated; in gently at the start; while words are spoken it sits at `volume` (his knob);
  // in pauses of more than a second it comes up a little (`lift`); out at the end. `spans`: [start, end] seconds of
  // speech. Returns the knob (a GainNode).
  function mix(ctx, out, loop, { when = 0, duration, volume = 0.3, spans = [], lift = 1.5 } = {}) {
    const knob = ctx.createGain(), duck = ctx.createGain(); knob.gain.value = volume; duck.connect(knob); knob.connect(out);
    const buf = ctx.createBuffer(2, loop.channels[0].length, loop.sampleRate);
    loop.channels.forEach((d, ch) => buf.getChannelData(ch).set(d));
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(duck);
    src.start(when); src.stop(when + duration);
    const merged = [];
    for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
      const last = merged[merged.length - 1];
      if (last && a - last[1] < 1.2) last[1] = Math.max(last[1], b); else merged.push([a, b]);
    }
    const g = duck.gain, fadeOut = Math.max(2, duration - 3);
    g.setValueAtTime(0, when); g.linearRampToValueAtTime(merged.length && merged[0][0] < 1.5 ? 1 : lift, when + 1.5);
    let at = when + 1.5;
    for (const [a, b] of merged) {
      if (b < 1.5 || a > fadeOut) continue;
      const down = when + Math.max(a - 0.4, 1.5);
      if (down > at) { g.setValueAtTime(lift, Math.max(at, down)); g.linearRampToValueAtTime(1, Math.max(down + 0.01, when + a)); }
      const up = when + Math.min(b, fadeOut - 0.7);
      if (up > at) { g.setValueAtTime(1, up); g.linearRampToValueAtTime(lift, up + 0.6); at = up + 0.6; }
    }
    g.setValueAtTime(lift, Math.max(at, when + fadeOut)); g.linearRampToValueAtTime(0, when + duration);
    return knob;
  }

  root.LessonMusic = { SONGS, schedule, loopLength, improvise, render, mix };
})(typeof window !== "undefined" ? window : globalThis);
