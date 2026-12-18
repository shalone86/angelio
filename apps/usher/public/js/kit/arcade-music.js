// Pop / Jazz / Hip-Hop Studio Band with 5 Silky Chiptune Lead Variations & Stereo Hall/Ping-Pong FX (Dec 17, 2026):
// Rhythm section: FreePats MuldjordKit (dry studio kick/snare/hats/toms) + Yamaha Electric Bass / Contrabass Pizz
//   + Soft E-Piano/Upright chords + Breakdown + Solos.
// Switchable Chiptune Leads:
//   "chipFlute"   - Cozy Flute-Chip (5-harmonic rounded flute-pulse + sine weight, 1750->980Hz LP)
//   "chipGameBoy" - Warm Game Boy 25% (bandlimited 25% duty pulse, 2100->1050Hz LP + vibrato)
//   "chipBell"    - Crystal Chip-Bell (2-op FM 3:1 bell-chip + 2600Hz LP, magical Celeste vibe)
//   "chipPluck"   - Bouncy Chip-Pluck (12.5% bandlimited pulse + sine body, snappy 2400->760Hz LP)
//   "chipChorus"  - Dreamy Stereo Chip (dual -7/+7c detuned hollow 50% waves panned L/R, 1950->950Hz LP)
// Space FX Presets:
//   "lush" - Lush 2.0s Hall Reverb + Stereo Ping-Pong Delay (1/8 L, dotted-1/8 R)
//   "cozy" - Cozy Room + Gentle Echo
//   "dry"  - Dry / Tight Studio
(function (root) {
  "use strict";

  const STYLES = {
    chipFlute:   { label: "Cozy Flute-Chip",    short: "Flute-Chip",    blur: "5-harmonic rounded flute-chip + sine body" },
    chipGameBoy: { label: "Warm Game Boy 25%",  short: "Game Boy 25%",  blur: "Bandlimited 25% pulse + warm filter & vibrato" },
    chipBell:    { label: "Crystal Chip-Bell",  short: "Chip-Bell",     blur: "Soft 2-op FM bell-chip + warm glow" },
    chipPluck:   { label: "Bouncy Chip-Pluck",  short: "Chip-Pluck",    blur: "Snappy 12.5% pulse pluck + sine sustain" },
    chipChorus:  { label: "Dreamy Stereo Chip", short: "Stereo Chip",   blur: "Dual detuned hollow-square chorus panned L/R" },
  };

  const SPACES = {
    lush: { label: "Lush Reverb + Delay", verbIn: 0.42, leadRv: 0.52, soloRv: 0.54, sparkRv: 0.62, keysRv: 0.34, kitRv: 0.16, fb: 0.34, echoOut: 0.26, leadEc: 0.44, soloEc: 0.46, sparkEc: 0.48 },
    cozy: { label: "Cozy Room",           verbIn: 0.26, leadRv: 0.34, soloRv: 0.36, sparkRv: 0.42, keysRv: 0.26, kitRv: 0.14, fb: 0.20, echoOut: 0.14, leadEc: 0.26, soloEc: 0.26, sparkEc: 0.24 },
    // More delay on the lead (Dec 17 test): longer ping-pong (dotted 1/8 left, 1/4 right), more repeats.
    wide: { label: "Wide Echo (more delay)", verbIn: 0.40, leadRv: 0.48, soloRv: 0.50, sparkRv: 0.58, keysRv: 0.30, kitRv: 0.14, fb: 0.52, echoOut: 0.48, leadEc: 0.75, soloEc: 0.56, sparkEc: 0.52, dl: [0.75, 1.0] },
    dry:  { label: "Dry / Tight",         verbIn: 0.08, leadRv: 0.10, soloRv: 0.10, sparkRv: 0.14, keysRv: 0.08, kitRv: 0.06, fb: 0.00, echoOut: 0.00, leadEc: 0.00, soloEc: 0.00, sparkEc: 0.00 },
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

  // Chant loops. Sources (so anyone can check them):
  // - Eastern tones 1-8: shaped from the phrase descriptions of the Carpatho-Rusyn prostopinije
  //   troparion tones at mci.archpitt.org/prostopinije/melodies/Tone_N_troparion.html. That page
  //   describes each tone's phrases (where they start, reciting notes, cadences, final note);
  //   the note-for-note lines below follow those descriptions but are NOT copied from notation,
  //   so they need a check against the real book. `check` says which parts are guesses.
  // - Latin psalm tones: written from memory (Liber Usualis style). Only the tonus peregrinus
  //   shape (tenor A, then G, ending a fifth below on D) is confirmed, by en.wikipedia.org/wiki/Tonus_peregrinus.
  // - kyrie-simple, trisagion, alleluia-chant: new tunes, NOT the traditional chants.
  const SRC_MCI = (n) => `mci.archpitt.org/prostopinije/melodies/Tone_${n}_troparion.html`;
  const CHANT_SONGS = {
    "tone-1": {
      title: "Tone 1 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Steady",
      bpm: 100, beats: 4, key: "F", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(1), check: "Phrase shapes from the description; exact notes are my fill-in.",
      bars: [
        { m: "D4 1, E4 1, F4 1, G4 1", c: "Dm 4" },          // A: la-ti-do, up step by step
        { m: "A4 1, A4 1, A4 1, A4 1", c: "F 4" },           // reciting on mi
        { m: "G4 1, F#4 1, G4 2", c: "Gm 1, D7 1, Gm 2" },   // ends re-di-re
        { m: "A4 1, A4 1, G4 1, F4 1", c: "F 4" },           // B: starts on mi
        { m: "E4 2, r 2", c: "C 4" },                        // ...ends on ti
        { m: "F4 1, G4 1, F4 1, E4 1", c: "Bb 2, C 2" },     // E: starts on do
        { m: "G4 1, G4 1, F4 1, F4 1", c: "Gm 2, Dm 2" },    // F: two reciting notes
        { m: "E4 1, D4 3", c: "A 1, Dm 3" },                 // down to low la
      ],
    },
    "tone-2": {
      title: "Tone 2 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Calm",
      bpm: 88, beats: 4, key: "C", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(2), check: "One narrow phrase re to fa from the description; exact notes are my fill-in.",
      bars: [
        { m: "E4 1, E4 1, E4 1, F4 1", c: "C 4" },           // starts on mi
        { m: "E4 1, D4 1, E4 1, F4 1", c: "Dm 2, C 2" },     // stays re-fa, never down to do
        { m: "E4 2, E4 1, E4 1", c: "Am 4" },
        { m: "F4 1, E4 1, D4 1, E4 1", c: "Dm 2, G 2" },     // 4-note cadence
        { m: "E4 1, E4 1, F4 1, E4 1", c: "C 4" },
        { m: "D4 1, E4 1, F4 1, E4 1", c: "F 2, C 2" },
        { m: "F4 1, E4 1, D4 2", c: "Dm 2, G 2" },           // 3-note cadence
        { m: "E4 2, r 2", c: "C 4" },
      ],
    },
    "tone-3": {
      title: "Tone 3 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Minor",
      bpm: 94, beats: 4, key: "C", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(3), check: "Opening la-si-la-mi and the spacer are from the description; the rest is my fill-in.",
      bars: [
        { m: "A4 1, G#4 1, A4 1, E4 1", c: "Am 2, E 2" },    // opening la-si-la-mi
        { m: "A4 1, B4 1, C5 1, B4 1", c: "Am 4" },          // spacer la-ti-do-ti...
        { m: "A4 2, B4 1, C5 1", c: "Am 2, F 2" },           // ...la, then ti-do-ti
        { m: "B4 2, A4 2", c: "E 2, Am 2" },                 // ends on ti, steps down to la
        { m: "A4 1, B4 1, C5 1, B4 1", c: "Am 2, Dm 2" },
        { m: "B4 2, A4 2", c: "E 2, Am 2" },
        { m: "C5 1, B4 1, A4 1, B4 1", c: "F 2, Dm 2" },     // F: starts on do
        { m: "A4 1, G#4 3", c: "Am 1, E 3" },                // ends a half step below la (si)
      ],
    },
    "tone-4": {
      title: "Tone 4 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Bright",
      bpm: 108, beats: 4, key: "F", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(4), check: "do-re-mi-fa-sol opening and endings from the description; the rest is my fill-in.",
      bars: [
        { m: "F4 1, G4 1, A4 1, Bb4 1", c: "F 2, Bb 2" },    // A: do-re-mi-fa...
        { m: "C5 2, C5 1, Bb4 1", c: "F 2, Bb 2" },          // ...sol, reciting, prep note
        { m: "Bb4 2, G4 2", c: "Bb 2, Gm 2" },               // 3 half notes...
        { m: "A4 2, r 2", c: "F 4" },                        // ...ending on mi
        { m: "G4 1, Bb4 1, A4 1, A4 1", c: "Gm 2, F 2" },    // B: re and fa around mi
        { m: "Bb4 1, G4 1, A4 2", c: "C 2, F 2" },           // ends on mi
        { m: "C5 1, Bb4 1, A4 1, G4 1", c: "F 2, C 2" },     // F: from sol, 4 quarters
        { m: "A4 1, G4 1, F4 2", c: "C 2, F 2" },            // home on do
      ],
    },
    "tone-5": {
      title: "Tone 5 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Gentle",
      bpm: 84, beats: 4, key: "F", group: "chant", sparse: true, swing: 0, twice: true,
      src: SRC_MCI(5), check: "Rhythm plan from the description (3 half notes, do-re, reciting, quick cadence, long end); pitches are my guess.",
      bars: [
        { m: "D4 2, E4 2", c: "Dm 2, C 2" },                 // intonation: 3 half notes...
        { m: "F4 2, F4 1, G4 1", c: "F 2, Gm 2" },           // ...then do-re
        { m: "G4 1, G4 1, G4 1, G4 1", c: "Gm 4" },          // reciting tone
        { m: "A4 0.5, G4 0.5, F4 0.5, E4 0.5, F4 1, G4 1", c: "F 2, C 2" }, // quick cadence
        { m: "G4 4", c: "Gm 4" },                            // long final
        { m: "F4 1, G4 1, G4 1, G4 1", c: "F 2, Gm 2" },
        { m: "A4 0.5, G4 0.5, F4 0.5, E4 0.5, F4 1, G4 1", c: "Bb 2, C 2" },
        { m: "G4 2, r 2", c: "Gm 4" },
      ],
    },
    "tone-6": {
      title: "Tone 6 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Deep",
      bpm: 90, beats: 4, key: "F", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(6), check: "Ending (raised do, then re-mi-ti) from the description; A and B are my fill-in.",
      bars: [
        { m: "A4 1, A4 1, Bb4 1, A4 1", c: "F 4" },          // A
        { m: "G4 1, A4 1, F4 2", c: "C 2, F 2" },
        { m: "F4 1, G4 1, A4 1, A4 1", c: "F 2, Dm 2" },     // B
        { m: "G4 1, F4 1, G4 2", c: "C 4" },
        { m: "A4 1, Bb4 1, A4 1, G4 1", c: "F 2, C 2" },
        { m: "F4 1, G4 1, F4 1, G4 1", c: "Dm 2, C 2" },     // B's last notes again
        { m: "A4 1, F#4 1, G4 1, A4 1", c: "D 2, Gm 2" },    // do raised to di, re-mi...
        { m: "E4 2, r 2", c: "C 4" },                        // ...ti (open ending)
      ],
    },
    "tone-7": {
      title: "Tone 7 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Stately",
      bpm: 96, beats: 4, key: "F", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(7), check: "The page names the phrases (I, A, B, F, with a scale-like F) but gives no pitches. This one is mostly my guess.",
      bars: [
        { m: "F4 1, A4 1, C5 2", c: "F 4" },                 // I: intonation
        { m: "C5 1, C5 1, D5 1, C5 1", c: "F 2, Bb 2" },     // A
        { m: "Bb4 1, A4 1, G4 2", c: "Gm 2, C 2" },
        { m: "A4 1, Bb4 1, C5 1, C5 1", c: "F 2, C 2" },     // B
        { m: "Bb4 1, A4 1, A4 2", c: "Bb 2, F 2" },
        { m: "C5 1, Bb4 1, A4 1, G4 1", c: "F 2, C 2" },     // F: walks down the scale
        { m: "F4 1, G4 1, A4 1, G4 1", c: "Dm 2, C 2" },
        { m: "F4 2, r 2", c: "F 4" },
      ],
    },
    "tone-8": {
      title: "Tone 8 (Eastern)", style: "Chant Fusion", arcadeStyle: "Eastern Tone · Joyful",
      bpm: 112, beats: 4, key: "F", group: "chant", sparse: true, swing: 0.06, twice: true,
      src: SRC_MCI(8), check: "Two reciting notes, half notes on fa and sol, B cadence at the end are from the description; pitches are my fill-in.",
      bars: [
        { m: "F4 1, G4 1, A4 1, A4 1", c: "F 4" },           // A
        { m: "A4 1, A4 1, G4 1, A4 1", c: "F 2, C 2" },      // first reciting note
        { m: "Bb4 2, C5 2", c: "Bb 2, C 2" },                // half notes on fa and sol
        { m: "C5 1, C5 1, Bb4 1, A4 1", c: "F 4" },          // second reciting note
        { m: "A4 1, G4 1, A4 1, Bb4 1", c: "F 2, Bb 2" },    // B
        { m: "A4 1, G4 1, F4 2", c: "C 2, F 2" },            // B cadence
        { m: "Bb4 2, C5 2", c: "Bb 2, C 2" },
        { m: "A4 1, G4 1, F4 2", c: "C 2, F 2" },            // always ends with B's cadence
      ],
    },
    "latin-tone-8g": {
      title: "Psalm Tone 8 (Latin)", style: "Chant Fusion", arcadeStyle: "Latin Chant · Open",
      bpm: 92, beats: 4, key: "C", group: "latin", sparse: true, swing: 0, twice: true,
      src: "Liber Usualis psalm tone 8G", check: "Written from memory: intonation G-A-C, tenor C, mediant D-C, ending B-C-A-G. Please check against a Liber.",
      bars: [
        { m: "G4 1, A4 1, C5 2", c: "G 2, C 2" },            // intonation
        { m: "C5 1, C5 1, C5 1, C5 1", c: "C 4" },           // tenor
        { m: "D5 1, C5 1, C5 2", c: "F 2, C 2" },            // mediant
        { m: "C5 2, r 2", c: "C 4" },
        { m: "C5 1, C5 1, C5 1, C5 1", c: "Am 4" },          // tenor
        { m: "B4 1, C5 1, A4 1, G4 1", c: "G 2, Am 1, G 1" },// termination
        { m: "G4 2, r 2", c: "G 4" },
        { m: "r 4", c: "C 2, G 2" },
      ],
    },
    "latin-peregrinus": {
      title: "Tonus Peregrinus (Latin)", style: "Chant Fusion", arcadeStyle: "Latin Chant · Pilgrim",
      bpm: 86, beats: 4, key: "F", group: "latin", sparse: true, swing: 0, twice: true,
      src: "en.wikipedia.org/wiki/Tonus_peregrinus (shape only)", check: "Tenor A, then G, ending on D is confirmed; the exact intonation and cadence notes are from memory.",
      bars: [
        { m: "A4 1, Bb4 1, A4 2", c: "Dm 2, F 2" },          // intonation
        { m: "A4 1, A4 1, A4 1, A4 1", c: "F 4" },           // first tenor A
        { m: "G4 1, A4 1, A4 2", c: "C 2, F 2" },            // mediant
        { m: "A4 2, r 2", c: "Dm 4" },
        { m: "G4 1, G4 1, G4 1, G4 1", c: "Gm 4" },          // second tenor G
        { m: "F4 1, G4 1, E4 1, D4 1", c: "Bb 2, A 2" },     // termination
        { m: "D4 2, r 2", c: "Dm 4" },                       // a fifth below the first tenor
        { m: "r 4", c: "Dm 2, A 2" },
      ],
    },
    "kyrie-simple": {
      title: "Lord, Have Mercy (Byzantine Litany) · new tune", style: "Chant Fusion", arcadeStyle: "Eastern Chant · Spacious",
      bpm: 96, beats: 4, key: "G", group: "tune", src: "new tune", check: "Not the traditional chant melody.", sparse: true, swing: 0.06, twice: true,
      bars: [
        { m: "B4 1, C5 1, B4 1, A4 1", c: "G 4" },
        { m: "G4 2, r 2", c: "Em 4" },
        { m: "A4 1, B4 1, A4 1, G4 1", c: "C 4" },
        { m: "G4 2, r 2", c: "D7 2, G 2" },
        { m: "B4 1, D5 1, C5 1, B4 1", c: "G 4" },
        { m: "A4 2, r 2", c: "C 2, D7 2" },
        { m: "B4 1, A4 1, G4 2", c: "Em 2, D7 2" },
        { m: "G4 2, r 2", c: "G 4" },
      ],
    },
    "trisagion": {
      title: "Holy God (Byzantine Trisagion) · new tune", style: "Chant Fusion", arcadeStyle: "Eastern Chant · Spacious",
      bpm: 100, beats: 4, key: "G", group: "tune", src: "new tune", check: "Not the traditional chant melody.", sparse: true, swing: 0.06, twice: true,
      bars: [
        { m: "E4 1, G4 1, A4 1, G4 1", c: "Em 4" },
        { m: "F#4 2, r 2", c: "D 4" },
        { m: "G4 1, A4 1, B4 1, A4 1", c: "G 2, Am 2" },
        { m: "G4 2, r 2", c: "Em 4" },
        { m: "B4 1, A4 1, G4 1, F#4 1", c: "Am 2, B7 2" },
        { m: "E4 2, r 2", c: "Em 4" },
        { m: "G4 1, F#4 1, E4 2", c: "Am 2, B7 2" },
        { m: "E4 2, r 2", c: "Em 4" },
      ],
    },
    "alleluia-chant": {
      title: "Triple Alleluia (Gospel Chant) · new tune", style: "Chant Waltz", arcadeStyle: "Eastern Chant · 3/4",
      bpm: 104, beats: 3, key: "C", group: "tune", src: "new tune", check: "Not the traditional chant melody.", sparse: true, swing: 0, twice: true,
      bars: [
        { m: "G4 1, A4 1, G4 1", c: "C 3" },
        { m: "E4 2, r 1", c: "Am 3" },
        { m: "A4 1, C5 1, B4 1", c: "F 3" },
        { m: "G4 2, r 1", c: "G7 3" },
        { m: "C5 1, B4 1, A4 1", c: "F 3" },
        { m: "G4 2, r 1", c: "C 3" },
        { m: "E4 1, D4 1, C4 1", c: "Dm 2, G7 1" },
        { m: "C4 2, r 1", c: "C 3" },
      ],
    },
  };

  const SONGS = { ...CHANT_SONGS };
  const baseSongs = root.LessonMusic?.SONGS || {};
  for (const [id, s] of Object.entries(baseSongs)) {
    SONGS[id] = {
      ...s,
      group: "hymn",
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
  const noiseByCtx = new WeakMap(), irByCtx = new WeakMap();
  function noiseFor(ctx) { // 1 s of white noise for the chip drums, made once per audio context
    if (!noiseByCtx.has(ctx)) {
      const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noiseByCtx.set(ctx, b);
    }
    return noiseByCtx.get(ctx);
  }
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

  function getChipWaves(ctx) {
    if (wavesByCtx.has(ctx)) return wavesByCtx.get(ctx);
    const makeDuty = (duty, maxH = 10, roll = 1.15) => {
      const re = new Float32Array(maxH + 1), im = new Float32Array(maxH + 1);
      for (let n = 1; n <= maxH; n++) im[n] = ((2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty)) / (n ** (roll - 1));
      return ctx.createPeriodicWave(re, im, { disableNormalization: false });
    };
    const flute = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1.0, 0.18, 0.28, 0.06, 0.08]), { disableNormalization: false });
    const pulse25 = makeDuty(0.25, 10, 1.18);
    const pulse12 = makeDuty(0.125, 10, 1.15);
    const hollow50 = makeDuty(0.5, 8, 1.25);
    const w = { flute, pulse25, pulse12, hollow50 };
    wavesByCtx.set(ctx, w);
    return w;
  }

  // His rule (Dec 17): "Make sure the solos are random but don't repeat back to back." n solos in random order,
  // never the same one twice in a row, and the first isn't `last` (the solo that just played in the song before).
  const SOLOS = ["breakdown", "leadSolo", "bass", "drums", "perc"];
  function soloOrder(n, last = null, rand = Math.random) {
    const out = []; let prev = last;
    for (let i = 0; i < n; i++) { const pool = SOLOS.filter((x) => x !== prev); prev = pool[Math.floor(rand() * pool.length)]; out.push(prev); }
    return out;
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
      if (song.sparse) {
        out.push({ m: n.m, at: n.at, d: Math.max(0.24, n.d * 0.88), vel: 0.78 + R() * 0.16 });
        return;
      }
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
    const total = loops * len, style = STYLES[opts.style] ? opts.style : "chipChorus";
    const spCfg = SPACES[opts.space] ? SPACES[opts.space] : SPACES.cozy;
    const swAmt = song.swing ?? 0;
    const swing = (b) => (swAmt && Math.abs((b % 0.5) - 0.25) < 1e-6 ? b + swAmt : b);
    const [r0, r1] = opts.range ?? [-Infinity, Infinity], inR = (b) => b >= r0 && b < r1;

    const rawPack = opts.pack ?? packCache.get(`ready:band2:${ctx.sampleRate}`);
    let pack = null;
    if (rawPack) {
      pack = packByCtx.get(ctx) || cloneToCtx(ctx, rawPack);
      packByCtx.set(ctx, pack);
    }
    const waves = getChipWaves(ctx);

    // Master rack: warm studio ceiling + true 2.0s stereo hall verb + stereo ping-pong 1/8 <-> dotted-1/8 delay
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.58;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 3.4; comp.attack.value = 0.005; comp.release.value = 0.15;
    const toneCap = ctx.createBiquadFilter(); toneCap.type = "lowpass"; toneCap.frequency.value = 6000; toneCap.Q.value = 0.22;
    toneCap.connect(comp); comp.connect(master); master.connect(out);

    const dry = ctx.createGain(); dry.connect(toneCap);

    // Uncorrelated 2.0s Stereo Hall Reverb IR
    const ir = irByCtx.get(ctx) || makeIr(ctx);
    irByCtx.set(ctx, ir);
    function makeIr(ctx) { // made once per audio context (games schedule a new take every few seconds)
    const irLen = Math.floor(ctx.sampleRate * 2.0), ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const IR = rnd(89 + c * 97), d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < irLen; i++) {
        lp += 0.20 * ((IR() * 2 - 1) - lp);
        d[i] = lp * Math.exp(-i / (ctx.sampleRate * 0.48)) * 1.45;
      }
    }
    return ir;
    }
    const verb = ctx.createConvolver(), verbIn = ctx.createGain();
    verb.buffer = ir; verbIn.gain.value = spCfg.verbIn;
    verbIn.connect(verb); verb.connect(toneCap);

    // Stereo Ping-Pong Delay (1/8 note Left -> dotted 1/8 Right cross-fed through warm 2500 Hz LP)
    const echoIn = ctx.createGain(), echoOut = ctx.createGain();
    echoOut.gain.value = spCfg.echoOut;
    if (spCfg.echoOut > 0) {
      const dL = ctx.createDelay(2), dR = ctx.createDelay(2);
      const [dlL, dlR] = spCfg.dl || [0.5, 0.75];
      dL.delayTime.value = spb * dlL;
      dR.delayTime.value = spb * dlR;
      const lpL = ctx.createBiquadFilter(), lpR = ctx.createBiquadFilter();
      lpL.type = lpR.type = "lowpass"; lpL.frequency.value = lpR.frequency.value = 2500;
      const fbL = ctx.createGain(), fbR = ctx.createGain();
      fbL.gain.value = fbR.gain.value = spCfg.fb;
      const merger = ctx.createChannelMerger(2);

      echoIn.connect(dL);
      dL.connect(lpL); lpL.connect(fbL); fbL.connect(dR);
      dR.connect(lpR); lpR.connect(fbR); fbR.connect(dL);
      lpL.connect(merger, 0, 0);
      lpR.connect(merger, 0, 1);
      merger.connect(echoOut);
      echoOut.connect(dry);
      echoOut.connect(verbIn);
    }

    const bus = (rv, ec = 0) => {
      const g = ctx.createGain(); g.connect(dry);
      if (rv > 0) { const vg = ctx.createGain(); vg.gain.value = rv; g.connect(vg); vg.connect(verbIn); }
      if (ec > 0 && spCfg.echoOut > 0) { const eg = ctx.createGain(); eg.gain.value = ec; g.connect(eg); eg.connect(echoIn); }
      return g;
    };
    // The chip-pluck lead is short and dry, so it gets extra echo (Dec 17 test).
    const pluckEc = style === "chipPluck" && spCfg.leadEc > 0 ? 0.16 : 0;
    const leadBus  = bus(spCfg.leadRv, Math.min(0.85, spCfg.leadEc + pluckEc));
    const soloBus  = bus(spCfg.soloRv, spCfg.soloEc);
    const sparkBus = bus(spCfg.sparkRv, spCfg.sparkEc);
    const keysBus  = bus(spCfg.keysRv, 0);
    const bassBus  = bus(0.04, 0);
    const kitBus   = bus(spCfg.kitRv, 0);

    // All-chip band (Dec 17: "versions with all chiptune samples"): opts.band = "chip" swaps the sampled e-piano,
    // piano, basses and drum kit for code-made chip sounds (soft square chords, a triangle bass, noise drums).
    const chipBand = opts.band === "chip";
    const noise = chipBand ? noiseFor(ctx) : null;
    const chipZone = (bankName, m, ts, dur, vel, dest, gainScale, att) => {
      const freq = 440 * 2 ** ((m - 69) / 12), amp = Math.min(1.0, Math.max(0.04, vel)) * gainScale;
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass";
      if (bankName === "ubass" || bankName === "ebass") {
        // NES-style triangle bass, a touch of square on top so it shows on phone speakers
        o.type = "triangle"; lp.frequency.value = 1400;
        const o2 = ctx.createOscillator(), g2 = ctx.createGain();
        o2.setPeriodicWave(waves.pulse25); o2.frequency.value = freq; g2.gain.value = 0.07;
        o2.connect(g2); g2.connect(lp); o2.start(ts); o2.stop(ts + dur + 0.3);
        g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(amp * 0.42, ts + 0.006);
        g.gain.setTargetAtTime(amp * 0.27, ts + 0.02, 0.12); g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur), 0.05);
      } else {
        // chords: a hollow 50% square, soft attack, warm filter (quieter than the lead)
        o.setPeriodicWave(waves.hollow50); lp.frequency.value = 1250; lp.Q.value = 0.5;
        g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(amp * 0.12, ts + Math.max(0.012, att));
        g.gain.setTargetAtTime(amp * 0.075, ts + 0.05, 0.25); g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur), 0.12);
      }
      o.frequency.value = freq;
      o.connect(lp); lp.connect(g); g.connect(dest);
      o.start(ts); o.stop(ts + dur + 0.6);
    };
    const chipDrum = (kind, ts, vol) => {
      const g = ctx.createGain(), env = (a, d) => { g.gain.setValueAtTime(a, ts); g.gain.exponentialRampToValueAtTime(0.0001, ts + d); };
      const blip = (type, f0, f1, d, a) => {
        const o = ctx.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(f0, ts); o.frequency.exponentialRampToValueAtTime(f1, ts + d);
        env(a, d); o.connect(g); o.start(ts); o.stop(ts + d + 0.02);
      };
      const hiss = (type, hz, d, a) => {
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        src.buffer = noise; f.type = type; f.frequency.value = hz;
        env(a, d); src.connect(f); f.connect(g); src.start(ts, Math.random() * 0.5); src.stop(ts + d + 0.02);
      };
      if (kind === "kick") blip("sine", 150, 42, 0.2, vol * 1.5);
      else if (kind === "snare" || kind === "snareSoft") { hiss("bandpass", 1900, 0.13, vol * 1.2); blip("triangle", 260, 160, 0.06, vol * 0.5); }
      else if (kind === "hat" || kind === "shaker") hiss("highpass", 7200, kind === "hat" ? 0.04 : 0.06, vol * 0.7);
      else if (kind === "hatOpen" || kind === "ride") hiss("highpass", 6200, 0.18, vol * 0.5);
      else if (kind.startsWith("tom")) blip("triangle", { tomHi: 330, tomMid: 240, tomFloor: 170 }[kind], 90, 0.16, vol * 1.1);
      else if (kind.startsWith("bongo")) blip("triangle", kind === "bongoHi" ? 520 : 380, 260, 0.07, vol);
      else blip("square", 900, 700, 0.03, vol * 0.35); // rim, wood: a short square tick
      g.connect(kitBus);
    };

    const playZone = (bankName, m, ts, dur, vel, dest, lpHz, rel = 0.16, gainScale = 1.0, att = 0.01, tremolo = false) => {
      if (chipBand) return chipZone(bankName, m, ts, dur, vel, dest, gainScale, att);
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
        const tg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        tg.gain.value = 0.92; lfo.frequency.value = 4.2; lg.gain.value = 0.11;
        lfo.connect(lg); lg.connect(tg.gain); lfo.start(ts); lfo.stop(ts + dur + rel * 5 + 0.14);
        g.connect(tg); outNode = tg;
      }
      src.connect(lp); lp.connect(g); outNode.connect(dest);
      src.start(ts);
      src.stop(ts + dur + rel * 5 + 0.14);
    };

    const addVib = (osc, freq, ts, dur, depth = 0.004) => {
      if (dur < 0.34) return;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 5.4;
      lg.gain.setValueAtTime(0, ts);
      lg.gain.linearRampToValueAtTime(freq * depth, ts + 0.16);
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(ts); lfo.stop(ts + dur + 0.45);
    };

    const playChip = (leadStyle, m, ts, dur, vel, dest) => {
      const freq = 440 * 2 ** ((m - 69) / 12);
      const amp = Math.min(1.0, Math.max(0.04, vel));
      const lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass";

      if (leadStyle === "chipBell") {
        // Pure 2-op FM Bell-Chip (3:1 harmonic ratio, gentle decaying mod index)
        lp.frequency.value = 2600;
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.24, ts + 0.008);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.14);
        const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
        car.frequency.setValueAtTime(freq, ts);
        mod.frequency.setValueAtTime(freq * 3, ts);
        mg.gain.setValueAtTime(freq * 1.15, ts);
        mg.gain.exponentialRampToValueAtTime(0.5, ts + 0.22);
        mod.connect(mg); mg.connect(car.frequency);
        car.connect(lp); lp.connect(g); g.connect(dest);
        car.start(ts); car.stop(ts + dur + 0.55);
        mod.start(ts); mod.stop(ts + dur + 0.55);
        return;
      }

      if (leadStyle === "chipChorus") {
        // Dual detuned (-7/+7c) hollow 50% square panned L/R for wide indie-game space
        lp.Q.value = 0.8;
        lp.frequency.setValueAtTime(1950, ts);
        lp.frequency.exponentialRampToValueAtTime(950, ts + Math.min(0.28, dur + 0.05));
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.17, ts + 0.018);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.11);
        for (const [cents, pan] of [[-7, -0.38], [7, 0.38]]) {
          const osc = ctx.createOscillator();
          osc.setPeriodicWave(waves.hollow50);
          osc.frequency.setValueAtTime(freq, ts);
          osc.detune.setValueAtTime(cents, ts);
          addVib(osc, freq, ts, dur, 0.0042);
          const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
          if (p) { p.pan.value = pan; osc.connect(p); p.connect(lp); } else osc.connect(lp);
          osc.start(ts); osc.stop(ts + dur + 0.45);
        }
        lp.connect(g); g.connect(dest);
        return;
      }

      if (leadStyle === "chipPluck") {
        // Bouncy 12.5% bandlimited pluck + warm sine body
        lp.Q.value = 1.35;
        lp.frequency.setValueAtTime(2400, ts);
        lp.frequency.exponentialRampToValueAtTime(760, ts + Math.min(0.20, dur + 0.03));
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.22, ts + 0.01);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur * 0.85), 0.085);
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(waves.pulse12);
        osc.frequency.setValueAtTime(freq, ts);
        const sub = ctx.createOscillator(), subG = ctx.createGain();
        sub.type = "sine"; sub.frequency.setValueAtTime(freq, ts); subG.gain.value = 0.32;
        osc.connect(lp); sub.connect(subG); subG.connect(lp);
        lp.connect(g); g.connect(dest);
        osc.start(ts); osc.stop(ts + dur + 0.4);
        sub.start(ts); sub.stop(ts + dur + 0.4);
        return;
      }

      if (leadStyle === "chipGameBoy") {
        // Warm Game Boy 25% bandlimited pulse
        lp.Q.value = 1.05;
        lp.frequency.setValueAtTime(2100, ts);
        lp.frequency.exponentialRampToValueAtTime(1050, ts + Math.min(0.26, dur + 0.04));
        g.gain.setValueAtTime(0, ts);
        g.gain.linearRampToValueAtTime(amp * 0.20, ts + 0.012);
        g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.095);
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(waves.pulse25);
        osc.frequency.setValueAtTime(freq, ts);
        addVib(osc, freq, ts, dur, 0.0042);
        osc.connect(lp); lp.connect(g); g.connect(dest);
        osc.start(ts); osc.stop(ts + dur + 0.42);
        return;
      }

      // Default: Cozy Flute-Chip (5-harmonic flute pulse + sine weight)
      lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(1750, ts);
      lp.frequency.exponentialRampToValueAtTime(980, ts + Math.min(0.24, dur + 0.04));
      g.gain.setValueAtTime(0, ts);
      g.gain.linearRampToValueAtTime(amp * 0.22, ts + 0.014);
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.06, dur), 0.095);
      const pulse = ctx.createOscillator();
      pulse.setPeriodicWave(waves.flute);
      pulse.frequency.setValueAtTime(freq, ts);
      addVib(pulse, freq, ts, dur, 0.004);
      const sub = ctx.createOscillator(), subG = ctx.createGain();
      sub.type = "sine"; sub.frequency.setValueAtTime(freq, ts); subG.gain.value = 0.26;
      pulse.connect(lp); sub.connect(subG); subG.connect(lp);
      lp.connect(g); g.connect(dest);
      pulse.start(ts); pulse.stop(ts + dur + 0.42);
      sub.start(ts); sub.stop(ts + dur + 0.42);
    };

    const hitDrum = (kind, t, vol = 0.6) => {
      vol *= song.kitVol ?? 1; // a softer kit for the calmer chant versions
      const ts = Math.max(0.005, t), buf = pack?.drums?.[kind];
      if (chipBand) return chipDrum(kind, ts, vol * 0.6);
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

      // 1. Silky Chiptune Leads, Breakdown Sparkles & Band Lead Solos
      if (sec === "melody") {
        for (const n of improvise(song, take)) {
          const ts = Math.max(0.005, t0 + swing(n.at) * spb);
          if (!inR(n.at) || ts < 0 || (!opts.range && ts < when)) continue;
          playChip(style, n.m, ts, n.d * spb, n.vel * 0.78, leadBus);
        }
      } else if (sec === "breakdown") {
        chords.forEach((ch, ci) => {
          const v = VOICE[ch.kind].map((x) => 67 + ch.root + x);
          const steps = ch.d >= 4 ? [0, 1.5, 2.5] : [0, 1.5];
          steps.forEach((off, idx) => {
            if (off < ch.d && inR(ch.at + off)) {
              const ts = Math.max(0.005, t0 + (ch.at + off) * spb);
              const note = v[(ci + idx) % v.length];
              playChip(style, note, ts, 0.52 * spb, 0.44, sparkBus);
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
          if (song.sparse) {
            // Spacious uncluttered solo phrases with singing holds and rests
            if (pat === 0) seq = b2 ? [[0, fifth, 0.9], [1, oct, 1.4]] : [[0, root, 0.9], [1, third, 0.9], [2, fifth, 1.2]];
            else if (pat === 1) seq = b2 ? [[0, oct, 1.4], [2, fifth, 1.2]] : [[0, third, 0.9], [1, fifth, 0.9], [2, sev, 1.3]];
            else if (pat === 2) seq = b2 ? [[0, dia(oct, -1), 0.9], [1, fifth, 1.6]] : [[0, oct, 1.4], [1.5, fifth, 1.4]];
            else seq = b2 ? [[0, fifth, 0.9], [1, third, 1.6]] : [[0, root, 1.2], [1.5, fifth, 0.9], [2.5, third, 1.1]];
          } else if (pat === 0) {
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
          const tradeEpiano = Math.floor(bar / 2) % 2 === 1;
          for (const [o, m, d] of seq) if (o < ch.d - 0.1 && inR(ch.at + o)) {
            const ts = Math.max(0.005, t0 + swing(ch.at + o) * spb);
            const dur = Math.min(d, ch.d - o - 0.05) * spb;
            const note = Math.max(60, Math.min(76, m));
            if (tradeEpiano) playZone("epiano", note, ts, dur, 0.68, soloBus, 2400, 0.18, 0.56, 0.01, true);
            else playChip(style, note, ts, dur, 0.74, soloBus);
          }
        });
      }

      // 2. Soft E-Piano Chords & Studio Bass (Fingered E-Bass or Upright Contrabass Pizz)
      const BR = rnd(317 + take * 991 + (seedBase % 99991));
      const bassMotifs = [];
      for (let ci = 0, prevB = -1; ci < chords.length; ci++) { prevB = pickNoRepeat(5, prevB, BR); bassMotifs.push(prevB); }
      const bassRoot = (r) => 24 + r + (r > 6 ? 0 : 12);

      // Gentler chords for chant (Dec 17: "the chords are too aggressive"). song.comp picks one:
      //   "ison" = a soft held drone on the tonic and its fifth, like the Byzantine ison (chords ignored)
      //   "open" = open fifths on piano, once a bar, no thirds or sevenths
      //   "pad"  = plain triads (no 6ths or 7ths), held, with a soft upright bass under them
      //   unset  = the bouncy e-piano stabs used by the hymns
      const comp = song.comp || "stabs";
      const hum = (m, ts, dur, vel) => {
        const o = ctx.createOscillator(), o2 = ctx.createOscillator();
        o.type = "triangle"; o2.type = "sine";
        o.frequency.value = o2.frequency.value = 440 * 2 ** ((m - 69) / 12); o2.detune.value = 7;
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 820;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(vel, ts + Math.min(0.9, dur * 0.3));
        g.gain.setValueAtTime(vel, ts + Math.max(1.0, dur - 0.5)); g.gain.linearRampToValueAtTime(0, ts + dur + 0.45);
        o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(keysBus);
        o.start(ts); o2.start(ts); o.stop(ts + dur + 0.5); o2.stop(ts + dur + 0.5);
      };
      const gentle = (ch) => {
        const at = (o) => Math.max(0.005, t0 + (ch.at + o) * spb), bar = Math.floor(ch.at / song.beats);
        const barStart = ch.at === bar * song.beats, low = (r, lo) => { let m = lo + ((r - lo) % 12 + 12) % 12; return m; };
        if (comp === "ison") {
          if (!barStart || bar % 2 || !inR(ch.at)) return;
          const tonic = chordOf(song.ison || song.key).root, m = low(tonic, 45), dur = 2 * song.beats * spb;
          hum(m, at(0), dur, 0.16); hum(m + 7, at(0), dur, 0.08); hum(m - 12, at(0), dur, 0.10);
          playZone("ubass", m - 12, at(0), dur * 0.9, 0.5, bassBus, 900, 0.5, 0.8, 0.03);
        } else if (comp === "open") {
          if (!barStart || !inR(ch.at)) return;
          const r = low(ch.root, 46), dur = song.beats * spb;
          for (const m of [r, r + 7, r + 12]) playZone("piano", m, at(0), dur, 0.3, keysBus, 1800, 0.7, 0.5, 0.02);
          if (song.beats >= 4) for (const m of [r + 7, r + 12]) playZone("piano", m, at(2), dur / 2, 0.18, keysBus, 1600, 0.6, 0.5, 0.02);
          playZone("ubass", low(ch.root, 34), at(0), dur * 0.9, 0.6, bassBus, 1000, 0.4, 0.85, 0.01);
        } else {
          if (!inR(ch.at)) return;
          const r = low(ch.root, 52), tri = [r, r + (ch.kind === "m" ? 3 : 4), r + 7].map((m) => (m > 64 ? m - 12 : m));
          for (const m of tri) playZone("epiano", m, at(0), ch.d * spb, 0.26, keysBus, 1500, 0.5, 0.48, 0.04);
          if (ch.d >= 4) for (const m of tri) playZone("epiano", m, at(2), 2 * spb, 0.16, keysBus, 1400, 0.5, 0.48, 0.04);
          playZone("ubass", low(ch.root, 34), at(0), ch.d * spb * 0.9, 0.62, bassBus, 1000, 0.3, 0.85, 0.01);
        }
      };

      chords.forEach((ch, ci) => {
        if (comp !== "stabs") { gentle(ch); return; }
        const nx = chords[(ci + 1) % chords.length], base = bassRoot(ch.root);
        const voicing = VOICE[ch.kind].map((v) => 48 + ch.root + v).map((m) => (m > 62 ? m - 12 : m));

        let hits;
        if (sec === "breakdown") hits = [0, ch.d >= 4 ? 2 : null];
        else if (sec === "drums" || sec === "perc" || sec === "bass") hits = [0, ch.d >= 4 ? 2.5 : null];
        else hits = waltz ? [0, ch.d >= 2 ? 1.5 : null, ch.d >= 3 ? 2.5 : null] : [0, ch.d >= 2 ? 0.75 : null, ch.d >= 2 ? 1.5 : null, ch.d >= 4 ? 2.5 : null, ch.d >= 4 ? 3.25 : null];

        const kVel = sec === "breakdown" ? 0.34 : (sec === "drums" || sec === "perc" || sec === "bass") ? 0.28 : 0.36;
        const chordLp = sec === "breakdown" ? 1750 : 1950;
        for (const h of hits) if (h != null && h < ch.d && inR(ch.at + h)) {
          const ts = Math.max(0.005, t0 + swing(ch.at + h) * spb);
          const dur = (sec === "breakdown" ? Math.min(2.0, ch.d - h) : (h === 0 ? 0.55 : 0.32)) * spb;
          for (const m of voicing) playZone("epiano", m, ts, dur, kVel, keysBus, chordLp, 0.22, 0.48, 0.01);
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
  function render(id, { take = 0, sampleRate = 48000, beat = true, style = "chipChorus", space = "cozy", section = "auto", seed = 0, band = "studio" } = {}) {
    const k = [id, take, sampleRate, beat, style, space, section, seed, band].join("|");
    return (made[k] ??= (async () => {
      const pack = await preparePack(sampleRate);
      const song = SONGS[id], spb = 60 / song.bpm, beats = barsOf(song).length * song.beats, len = beats * spb;
      const N = Math.ceil(len * sampleRate), out = [new Float32Array(N), new Float32Array(N)], PRE = 0.5, TAIL = 2.4;
      const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const starts = [];
      for (let b = 0; b < beats; b += song.beats) starts.push(b);
      for (let i = 0; i < starts.length; i += 4) {
        const chunk = await Promise.all(starts.slice(i, i + 4).map(async (b) => {
          const c = new Off(2, Math.ceil((song.beats * spb + PRE + TAIL) * sampleRate), sampleRate);
          schedule(c, c.destination, id, PRE - b * spb, { take, beat, style, space, section, seed, band, pack, range: [b, b + song.beats] });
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


  // ── Chant tones in his three picked styles (Dec 17, 2026: he liked 5, 6 and 7 of the Tone 8 styles, "All the tones can
  // be done this way"), with his sound: Chip Bell lead over the all-chiptune band. Each style uses plain chords: one chord
  // a bar, but a bar that comes home (ends on the song's last chord) keeps its cadence. Tempos are Tone 8's, scaled
  // to each tone's own speed.
  const GAME_SOUND = { style: "chipBell", band: "chip" };
  const CHANT_STYLES = {
    lofi:   { label: "Lofi",   blurb: "Plain held chords, lazy swing, slow", song: { comp: "pad", swing: 0.18, kitVol: 0.7 }, bpmOf8: 78, space: "wide", beat: true },
    warm:   { label: "Warm",   blurb: "Warm held chords, no drums (they join in the drum solos)", song: { comp: "pad", swing: 0 }, bpmOf8: 100, space: "lush", beat: false },
    bright: { label: "Bright", blurb: "Open fifths, light swing, quicker", song: { comp: "open", swing: 0.1, kitVol: 0.8 }, bpmOf8: 116, bpmRange: [110, 120], space: "cozy", beat: true },
  };
  // The games play only the upbeat one (Dec 18, his words: "The slow music is too slow. The more upbeat hip hop versions
  // are better for kids arcade games the number 7 pick, but maybe between 105-110."), then "Needs to be faster and we can
  // switch between a few of those chip instruments, not just the bell. Maybe between 110-120". Every tone lands in 110 to
  // 120 BPM, and each song takes one of the chip leads (never the same one twice in a row).
  const GAME_STYLES = ["bright"], GAME_LEADS = ["chipBell", "chipPluck", "chipGameBoy", "chipFlute", "chipChorus"];
  function simpleBars(song) {
    const bars = barsOf(song), names = (c) => c.split(",").map((x) => x.trim().split(/\s+/)[0]);
    const lastBar = names(bars[bars.length - 1].c), home = lastBar[lastBar.length - 1];
    const plain = (n) => n.replace(/7$/, "");
    return bars.map((b) => {
      const ns = names(b.c);
      if (ns.length > 1 && ns[ns.length - 1] === home) return b; // a cadence home stays as it is
      return { ...b, c: plain(ns[0]) + " " + song.beats };
    });
  }
  /** The id of a chant tone in one of the CHANT_STYLES (made on first use), e.g. chantVersion("tone-8", "lofi"). */
  function chantVersion(id, styleKey) {
    const vid = id + "~" + styleKey;
    if (!SONGS[vid]) {
      const base = SONGS[id], st = CHANT_STYLES[styleKey];
      const [lo, hi] = st.bpmRange || [], tones = Object.values(CHANT_SONGS).map((x) => x.bpm), b0 = Math.min(...tones), b1 = Math.max(...tones);
      const bpm = st.bpmRange ? Math.round(lo + (hi - lo) * (base.bpm - b0) / Math.max(1, b1 - b0)) // slow tones at 105, quick ones at 110
        : Math.max(70, Math.min(124, Math.round(base.bpm * st.bpmOf8 / 112)));
      SONGS[vid] = { ...base, ...st.song, bpm, twice: false, bars: simpleBars(base), chantStyle: styleKey, title: base.title + " · " + st.label };
    }
    return vid;
  }
  const CHANTS = Object.keys(CHANT_SONGS);

  root.ArcadeMusic = { STYLES, SPACES, SECTIONS, SONGS, CHANTS, CHANT_STYLES, GAME_STYLES, GAME_LEADS, GAME_SOUND, preparePack, sectionFor, improvise, loopLength, schedule, render, chantVersion, simpleBars, SOLOS, soloOrder };
})(typeof window !== "undefined" ? window : globalThis);
