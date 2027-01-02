// Lesson music (his idea, Dec 16, 2026; ported Boba Beats synth engine, shalone86/bubble-apps CC0):
// Plays public-domain hymns through Boba Beats synthesized instruments (E-Piano, Piano, Organ, Kalimba, Music Box,
// Strings, Choir, Dream Pad, Bass Guitar), Boba Brush & Soda Pop drum kits (Root Beer boom-bap, Grape lofi), and
// Boba room/hall/plate reverbs + 1/8 echo across multiple grooves (Lofi Jazz, Bossa Nova, Boom-Bap, Gospel Blues,
// Bright Waltz). Works on both live AudioContext and OfflineAudioContext.
//   LessonMusic.SONGS[id]            { title, style, vibe, bpm, beats, key, bars, ... }
//   LessonMusic.prepare(sampleRate)  pre-renders Boba drum & pop kits once per sampleRate
//   LessonMusic.schedule(ctx, out, id, when, { loops, take, beat, volume, kits })
//   LessonMusic.render(id, { take, sampleRate, beat })  builds one seamless loop quickly in 4-bar batches
//   LessonMusic.mix(ctx, out, loop, { when, duration, volume, spans, lift })
(function (root) {
  "use strict";

  // melody "G4 2, D4 1" (note and beats, "r" a rest); chords "G 2, C 2" (name and beats)
  const SONGS = {
    "adeste": {
      title: "O Come, All Ye Faithful (Adeste Fideles)", style: "Lofi Jazz", vibe: "Warm e-piano & brushed swing",
      bpm: 76, beats: 4, key: "G", lead: "epiano", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "plate",
      bars: [
        { m: "G4 2, D4 1, G4 1", c: "G 4" },
        { m: "A4 2, D4 2", c: "D 4" },
        { m: "B4 1, A4 1, B4 1, C5 1", c: "G 2, C 2" },
        { m: "B4 2, A4 1, G4 1", c: "G 2, D 2" },
        { m: "G4 2, F#4 1, E4 1", c: "Em 3, A7 1" },
        { m: "F#4 1, G4 1, A4 1, B4 1", c: "D 2, G 2" },
        { m: "F#4 2, E4 1.5, D4 0.5", c: "D 2, A7 2" },
        { m: "D4 3, G4 1", c: "D 2, D7 2" },
      ],
      twice: true,
    },
    // The Christmas party (Dec 2026): the whole hymn, verse and refrain, to dance to
    "adeste-party": {
      title: "O Come, All Ye Faithful (Adeste Fideles)", style: "Boom-Bap Hip-Hop", vibe: "Merry 108 BPM · kalimba + music box + Root Beer soda kit",
      bpm: 108, beats: 4, key: "G", lead: "kalimba", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "rootbeer", reverb: "room", swing: 0.08,
      bars: [
        { m: "G4 2, D4 1, G4 1", c: "G 4" },
        { m: "A4 2, D4 2", c: "D 4" },
        { m: "B4 1, A4 1, B4 1, C5 1", c: "G 2, C 2" },
        { m: "B4 2, A4 1, G4 1", c: "G 2, D 2" },
        { m: "G4 2, F#4 1, E4 1", c: "Em 3, A7 1" },
        { m: "F#4 1, G4 1, A4 1, B4 1", c: "D 2, G 2" },
        { m: "F#4 2, E4 1.5, D4 0.5", c: "D 2, A7 2" },
        { m: "D4 4", c: "D 4" },
        { m: "D5 2, C5 1, B4 1", c: "G 4" },
        { m: "C5 2, B4 2", c: "C 2, G 2" },
        { m: "A4 1, B4 1, G4 1, A4 1", c: "Am 2, Em 2" },
        { m: "F#4 1.5, E4 0.5, D4 1, G4 1", c: "D 3, G 1" },
        { m: "G4 1, F#4 1, G4 1, A4 1", c: "G 4" },
        { m: "G4 2, D4 1, B4 1", c: "G 4" },
        { m: "B4 1, A4 1, B4 1, C5 1", c: "G 4" },
        { m: "B4 2, A4 1, B4 1", c: "G 2, D 2" },
        { m: "C5 1, B4 1, A4 1, G4 1", c: "Am 2, Em 2" },
        { m: "F#4 2, G4 1, C5 1", c: "D 2, G 1, C 1" },
        { m: "B4 2, A4 1.5, G4 0.5", c: "G 2, D7 2" },
        { m: "G4 4", c: "G 4" },
      ],
    },
    // The Easter party (Dec 2026): Easter Hymn (Lyra Davidica, 1708)
    "risen-today-bossa": {
      title: "Jesus Christ Is Risen Today", style: "Bossa Nova", vibe: "Sunny 112 BPM · e-piano + kalimba + rim & shaker",
      bpm: 112, beats: 4, key: "C", lead: "epiano", accent: "kalimba", keys: "epiano", bass: "bassGuitar", drums: "bossa", reverb: "room", swing: 0,
      bars: [
        { m: "C4 1, E4 1, G4 1, C4 1", c: "C 4" },
        { m: "F4 1, A4 1, A4 1, G4 1", c: "F 3, C 1" },
        { m: "E4 0.5, F4 0.5, G4 0.5, C4 0.5, F4 1, E4 0.5, F4 0.5", c: "C 2, F 1, C 1" },
        { m: "E4 1, D4 1, C4 2", c: "G7 2, C 2" },
        { m: "C4 1, E4 1, G4 1, C4 1", c: "C 4" },
        { m: "F4 1, A4 1, A4 1, G4 1", c: "F 3, C 1" },
        { m: "E4 0.5, F4 0.5, G4 0.5, C4 0.5, F4 1, E4 0.5, F4 0.5", c: "C 2, F 1, C 1" },
        { m: "E4 1, D4 1, C4 2", c: "G7 2, C 2" },
        { m: "B4 1, C5 1, D5 1, G4 1", c: "G 4" },
        { m: "C5 1, D5 1, E5 2", c: "C 4" },
        { m: "B4 0.5, C5 0.5, D5 0.5, G4 0.5, C5 1, B4 0.5, C5 0.5", c: "G 2, C 1, G 1" },
        { m: "B4 1, A4 1, G4 2", c: "D7 2, G 2" },
        { m: "G4 0.5, A4 0.5, B4 0.5, G4 0.5, C5 1, E4 1", c: "G7 2, C 2" },
        { m: "F4 1, A4 1, A4 1, G4 1", c: "F 3, C 1" },
        { m: "C5 0.5, B4 0.5, C5 0.5, G4 0.5, A4 0.5, B4 0.5, C5 0.5, D5 0.5", c: "C 2, F 2" },
        { m: "C5 1, B4 1, C5 2", c: "G7 2, C 2" },
      ],
    },
    "lo-how-a-rose-harp": {
      title: "Lo, How a Rose E'er Blooming", style: "Music Box & Strings", vibe: "Gentle music box over a strings pad (his pick for the Jesse Tree, Dec 18)",
      bpm: 70, beats: 4, key: "F", lead: "musicBox", accent: "kalimba", keys: "epiano", pad: "strings", bass: "bassGuitar", drums: "brushes", reverb: "hall", swing: 0,
      bars: [   // Praetorius (1609), from his four-part setting; the pickup sits at the end of the last bar so it loops
        { m: "C5 1, C5 1, D5 1, C5 1", c: "F 2, Bb 1, F 1" },
        { m: "C5 2, A4 2", c: "C 2, Dm 2" },
        { m: "Bb4 2, A4 1, G4 1", c: "Bb 2, F 1, C 1" },
        { m: "G4 1, F4 2, E4 1", c: "Gm 1, Dm 1, F 1, C 1" },
        { m: "F4 2, C5 2", c: "F 4" },
        { m: "C5 1, C5 1, D5 1, C5 1", c: "F 2, Bb 1, F 1" },
        { m: "C5 2, A4 2", c: "C 2, Dm 2" },
        { m: "Bb4 2, A4 1, G4 1", c: "Bb 2, F 1, C 1" },
        { m: "G4 1, F4 2, E4 1", c: "Gm 1, Dm 1, F 1, C 1" },
        { m: "F4 2, r 1, A4 1", c: "F 4" },
        { m: "G4 1, E4 1, F4 1, D4 1", c: "Gm 1, Am 1, F 1, G 1" },
        { m: "C4 2, r 1, C5 1", c: "C 4" },
        { m: "C5 1, C5 1, D5 1, C5 1", c: "C 1, F 1, Bb 1, F 1" },
        { m: "C5 2, A4 2", c: "C 2, D 2" },
        { m: "Bb4 2, A4 1, G4 1", c: "Gm 2, F 1, Gm 1" },
        { m: "G4 1, F4 2, E4 1", c: "C 1, F 1, C 2" },
        { m: "F4 2, C5 2", c: "F 4" },
      ],
    },
    "veni-emmanuel": {
      title: "O Come, O Come, Emmanuel", style: "Lofi Jazz", vibe: "Reflective minor e-piano & brushes",
      bpm: 72, beats: 4, key: "G", lead: "epiano", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "hall",
      bars: [
        { m: "G4 1, B4 1, B4 1, B4 1", c: "Em 4" },
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 4" },
        { m: "G4 3, A4 1", c: "Em 2, D 2" },
        { m: "B4 1, G4 1, E4 1, G4 1", c: "Em 2, C 2" },
        { m: "A4 1, F#4 1, E4 1, D4 1", c: "Am 2, D 2" },
        { m: "E4 3, D5 1", c: "Em 3, G 1" },
        { m: "D5 2, B4 2", c: "G 2, Em 2" },
        { m: "B4 3, B4 1", c: "Em 2, D 2" },
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 2, Em 2" },
        { m: "G4 3, A4 1", c: "Em 2, D 2" },
        { m: "B4 1, G4 1, E4 1, G4 1", c: "Em 2, C 2" },
        { m: "A4 1, F#4 1, E4 1, D4 1", c: "Am 2, D 2" },
        { m: "E4 3, E4 1", c: "Em 4" },
        { m: "G4 1, B4 1, B4 1, B4 1", c: "Em 4" },
        { m: "A4 1, C5 1, B4 1, A4 1", c: "Am 2, B7 2" },
        { m: "G4 2, F#4 1, E4 1", c: "Em 2, B7 1, Em 1" },
      ],
    },
    "silent-night": {
      title: "Silent Night", style: "Lofi Jazz Waltz", vibe: "Gentle 3/4 music box & warm keys",
      bpm: 86, beats: 3, key: "C", lead: "epiano", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "hall",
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
    "holy-god": {
      title: "Holy God, We Praise Thy Name", style: "Lofi Jazz Waltz", vibe: "Steady 3/4 jazz waltz with upright bass",
      bpm: 84, beats: 3, key: "G", lead: "epiano", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "plate",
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
    // The Early Church party's own (his word, Dec 24, 2026: a new song for each party). Samuel S. Wesley's tune "Aurelia", 1864; the pickup note stands at the end of the round.
    "one-foundation-swing": {
      title: "The Church's One Foundation (Aurelia)", style: "Bright Swing", vibe: "Sunny 108 BPM · kalimba + music box + brushes",
      bpm: 108, beats: 4, key: "F", lead: "kalimba", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "room",
      bars: [
        { m: "A4 1, A4 1, Bb4 1, A4 1", c: "F 2, Bb 1, F 1" },
        { m: "A4 2, G4 1, F4 1", c: "F 2, C7 1, F 1" },
        { m: "F4 1, D5 1, C5 1, Bb4 1", c: "Bb 2, F 1, C7 1" },
        { m: "A4 3, Bb4 1", c: "F 3, Bb 1" },
        { m: "C5 1, F5 1, F5 1, E5 1", c: "F 2, Dm 1, Am 1" },
        { m: "E5 2, D5 1, C5 1", c: "C 2, Gm 1, F 1" },
        { m: "Bb4 1, C5 1, A4 1, F4 1", c: "Gm 1, C7 1, F 1, Dm 1" },
        { m: "G4 3, G4 1", c: "C 2, C7 2" },
        { m: "A4 1, Bb4 1, C5 1, D5 1", c: "F 3, Bb 1" },
        { m: "D5 2, C5 1, F5 1", c: "Bb 2, F 2" },
        { m: "F5 1.5, E5 0.5, D5 1, A4 1", c: "Bb 2, Gm 1, D7 1" },
        { m: "Bb4 3, G4 1", c: "Gm 2, C7 2" },
        { m: "A4 1, A4 1, Bb4 1, A4 1", c: "F 2, Bb 1, F 1" },
        { m: "A4 2, G4 1, F4 1", c: "F 2, C7 1, Dm 1" },
        { m: "F4 1, G4 1, F4 1, E4 1", c: "Bb 1, Gm 1, F 1, C7 1" },
        { m: "F4 3, A4 1", c: "F 4" },
      ],
    },

    // ── New varied-style hymn grooves for auditioning ──
    "joyful-bossa": {
      title: "Joyful, Joyful, We Adore Thee", style: "Bossa Nova", vibe: "Sunny 118 BPM · kalimba + e-piano + rim & shaker",
      bpm: 118, beats: 4, key: "G", lead: "epiano", accent: "kalimba", keys: "epiano", bass: "bassGuitar", drums: "bossa", reverb: "room", swing: 0,
      bars: [
        { m: "B4 1, B4 1, C5 1, D5 1", c: "G 4" },
        { m: "D5 1, C5 1, B4 1, A4 1", c: "D7 4" },
        { m: "G4 1, G4 1, A4 1, B4 1", c: "Em 2, G 2" },
        { m: "B4 1.5, A4 0.5, A4 2", c: "D7 4" },
        { m: "B4 1, B4 1, C5 1, D5 1", c: "G 4" },
        { m: "D5 1, C5 1, B4 1, A4 1", c: "Bm 2, Em 2" },
        { m: "G4 1, G4 1, A4 1, B4 1", c: "C 2, Am 2" },
        { m: "A4 1.5, G4 0.5, G4 2", c: "D7 2, G 2" },
        { m: "A4 1, A4 1, B4 1, G4 1", c: "D 4" },
        { m: "A4 1, B4 0.5, C5 0.5, B4 1, G4 1", c: "D7 2, G 2" },
        { m: "A4 1, B4 0.5, C5 0.5, B4 1, A4 1", c: "Am 2, B7 2" },
        { m: "G4 1, A4 1, D4 2", c: "Em 2, D7 2" },
        { m: "B4 1, B4 1, C5 1, D5 1", c: "G 4" },
        { m: "D5 1, C5 1, B4 1, A4 1", c: "C 2, D7 2" },
        { m: "G4 1, G4 1, A4 1, B4 1", c: "Em 2, Am 2" },
        { m: "A4 1.5, G4 0.5, G4 2", c: "D7 2, G 2" },
      ],
    },
    "holy-hiphop": {
      title: "Holy, Holy, Holy", style: "Boom-Bap Hip-Hop", vibe: "Head-nodding 92 BPM · piano + Root Beer soda kit",
      bpm: 92, beats: 4, key: "D", lead: "piano", accent: null, keys: "epiano", bass: "bassGuitar", drums: "rootbeer", reverb: "room", swing: 0.08,
      bars: [
        { m: "D4 1, D4 1, F#4 1, F#4 1", c: "D 4" },
        { m: "A4 2, A4 2", c: "Bm 2, A 2" },
        { m: "B4 1.5, B4 0.5, B4 1, B4 1", c: "G 4" },
        { m: "A4 2, F#4 2", c: "D 4" },
        { m: "A4 1.5, A4 0.5, A4 1, A4 1", c: "D 2, Bm 2" },
        { m: "D5 2, C#5 1, A4 1", c: "D 2, A 2" },
        { m: "E4 1, A4 1, B4 1.5, A4 0.5", c: "A 2, G 2" },
        { m: "A4 4", c: "A 4" },
        { m: "D4 1, D4 1, F#4 1, F#4 1", c: "D 4" },
        { m: "A4 2, A4 2", c: "D 2, A 2" },
        { m: "B4 1.5, B4 0.5, B4 1, B4 1", c: "G 4" },
        { m: "A4 2, F#4 2", c: "D 2, Bm 2" },
        { m: "D5 2, A4 1, A4 1", c: "D 2, Bm 2" },
        { m: "B4 2, G4 2", c: "G 2, Em 2" },
        { m: "E4 2, E4 1.5, D4 0.5", c: "A7 4" },
        { m: "D4 4", c: "D 4" },
      ],
    },
    "all-creatures-blues": {
      title: "All Creatures of Our God and King", style: "Gospel Jazz-Blues", vibe: "Groovy 104 BPM · organ + e-piano + ride shuffle",
      bpm: 104, beats: 4, key: "G", lead: "organ", accent: "epiano", keys: "epiano", bass: "bassGuitar", drums: "blues", reverb: "plate", swing: 1 / 6,
      bars: [
        { m: "G4 1, G4 1, G4 1, A4 1", c: "G7 4" },
        { m: "B4 1, A4 1, G4 1, E4 1", c: "C7 4" },
        { m: "D4 1.5, E4 0.5, G4 1, A4 1", c: "G7 2, D7 2" },
        { m: "G4 4", c: "G7 4" },
        { m: "G4 1, G4 1, G4 1, A4 1", c: "G7 4" },
        { m: "B4 1, A4 1, G4 1, E4 1", c: "C7 2, Em 2" },
        { m: "D4 1.5, E4 0.5, G4 1, A4 1", c: "Am7 2, D7 2" },
        { m: "G4 3, D5 1", c: "G7 4" },
        { m: "B4 1.5, C5 0.5, D5 2", c: "G7 2, Bm 2" },
        { m: "D5 1, C5 1, B4 1, A4 1", c: "C7 2, D7 2" },
        { m: "B4 1.5, C5 0.5, D5 1, B4 1", c: "G7 2, E7 2" },
        { m: "A4 2, D4 2", c: "A7 2, D7 2" },
        { m: "G4 1, A4 1, B4 1, D5 1", c: "G7 2, C7 2" },
        { m: "C5 1, B4 1, A4 2", c: "Am7 2, D7 2" },
        { m: "G4 1, E4 1, D4 1, A4 1", c: "G7 2, D7 2" },
        { m: "G4 4", c: "G7 4" },
      ],
    },
    // The Saints' party (Dec 2026): the old spiritual, to dance to. Its first bar is the pickup, "Oh, when the"
    "when-the-saints": {
      title: "When the Saints Go Marching In", style: "New Orleans Swing", vibe: "Merry 112 BPM · piano + organ + swinging ride",
      bpm: 112, beats: 4, key: "G", lead: "piano", accent: "organ", keys: "epiano", bass: "bassGuitar", drums: "blues", reverb: "plate", swing: 1 / 6,
      bars: [
        { m: "r 1, G4 1, B4 1, C5 1", c: "G 4" },
        { m: "D5 4", c: "G 4" },
        { m: "r 1, G4 1, B4 1, C5 1", c: "G 4" },
        { m: "D5 4", c: "G 4" },
        { m: "r 1, G4 1, B4 1, C5 1", c: "G 4" },
        { m: "D5 2, B4 2", c: "G 4" },
        { m: "G4 2, B4 2", c: "G 2, Em 2" },
        { m: "A4 4", c: "Am7 2, D7 2" },
        { m: "r 1, B4 1, B4 1, A4 1", c: "D7 4" },
        { m: "G4 3, G4 1", c: "G 4" },
        { m: "B4 2, D5 2", c: "G 2, G7 2" },
        { m: "D5 1, C5 3", c: "C 4" },
        { m: "r 2, B4 1, C5 1", c: "C 4" },
        { m: "D5 2, B4 2", c: "G 2, Em 2" },
        { m: "G4 2, A4 2", c: "Am7 2, D7 2" },
        { m: "G4 4", c: "G 4" },
      ],
    },
    // The Teachers and Knights party's own (Dec 2026): a court dance with a tin whistle, a harp and a tabor
    "crown-him-dance": {
      title: "Crown Him with Many Crowns", style: "Medieval Court Dance", vibe: "Merry 112 BPM · tin whistle, harp, tabor and little bells (the party of Teachers and Knights)",
      bpm: 112, beats: 4, key: "D", lead: "whistle", accent: "kalimba", keys: "harp", bass: "bassGuitar", drums: "tabor", reverb: "room", swing: 0,
      bars: [   // Matthew Bridges, 1851; George Elvey's tune Diademata, 1868; the notes as in the Open Hymnal (from Hymns Ancient and Modern, 1869)
        { m: "D4 1, D4 0.5, D4 0.5, F#4 1, F#4 1", c: "D 4" },
        { m: "B4 3, B4 1", c: "G 4" },
        { m: "A4 1, D4 1, G4 1, F#4 1", c: "D 2, G 1, D 1" },
        { m: "E4 3, E4 1", c: "A 4" },
        { m: "F#4 1, A4 1, B4 1, A4 1", c: "D 2, G 1, D 1" },
        { m: "G#4 1, F#4 0.5, E4 0.5, A4 1, D5 1", c: "E7 2, A 1, D 1" },
        { m: "C#5 1, D5 1, B4 1, B4 1", c: "A 1, D 1, E7 2" },
        { m: "A4 3, A4 1", c: "A 2, A7 2" },
        { m: "A4 1, F#4 1, E4 1, D4 1", c: "D 2, A 1, D 1" },
        { m: "B4 3, B4 1", c: "G 4" },
        { m: "B4 1, G#4 1, F#4 1, E4 1", c: "E7 4" },
        { m: "C#5 3, C#5 1", c: "A 4" },
        { m: "D5 1.5, C#5 0.5, B4 1, A4 1", c: "D 2, G 1, D 1" },
        { m: "G4 1, E4 1, F#4 1, A4 1", c: "Em 2, D 2" },
        { m: "G4 1, F#4 1, E4 1, E4 1", c: "Em 1, D 1, A7 2" },
        { m: "D4 4", c: "D 4" },
      ],
    },
    // The Saints of the Whole World party's own (Dec 2026): steel drums, a bell, hand drums and shakers
    "for-all-the-saints-calypso": {
      title: "For All the Saints", style: "Island Calypso", vibe: "Sunny 112 BPM · steel drums, bell, hand drums and shakers (the party of the Saints of the Whole World)",
      bpm: 112, beats: 4, key: "G", lead: "steelpan", accent: "kalimba", keys: "harp", bass: "bassGuitar", drums: "calypso", reverb: "room", swing: 0,
      bars: [   // William How, 1864; Ralph Vaughan Williams's tune Sine Nomine, 1906; the notes as in the Open Hymnal (from The English Hymnal, 1906)
        { m: "r 1, D5 1, B4 1, A4 1", c: "G 4" },
        { m: "G4 3, D4 1", c: "Em 2, G 2" },
        { m: "E4 1, G4 1, A4 1, D4 1", c: "C 2, D 2" },
        { m: "B4 4", c: "G 4" },
        { m: "A4 3, G4 1", c: "Am 2, A7 2" },
        { m: "F#4 2, F#4 2", c: "D 2, A7 2" },
        { m: "G4 1, A4 1, F#4 1, E4 1", c: "Em 2, A7 2" },
        { m: "D4 4", c: "D 2, D7 2" },
        { m: "G4 2, G4 2", c: "G 4" },
        { m: "D5 3, D5 1", c: "G 4" },
        { m: "C5 1, D5 1, C5 0.5, B4 0.5, A4 0.5, G4 0.5", c: "Am 2, G 2" },
        { m: "A4 2, D5 2", c: "D 2, G 2" },
        { m: "E5 1, D5 0.5, C5 0.5, D5 2", c: "C 2, G 2" },
        { m: "G4 3, A4 0.5, B4 0.5", c: "Em 4" },
        { m: "C5 1, B4 1, A4 2", c: "Am 2, D7 2" },
        { m: "G4 4", c: "G 4" },
      ],
    },
    "praise-bright": {
      title: "Praise to the Lord, the Almighty", style: "Bright Jazz Waltz", vibe: "Lively 116 BPM · piano + music box + walking bass",
      bpm: 116, beats: 3, key: "F", lead: "piano", accent: "musicBox", keys: "epiano", bass: "bassGuitar", drums: "brushes", reverb: "plate",
      bars: [
        { m: "F4 1, F4 1, C5 1", c: "F 3" },
        { m: "A4 1.5, G4 0.5, F4 1", c: "F 2, C7 1" },
        { m: "E4 1, D4 1, C4 1", c: "Dm 2, Am 1" },
        { m: "D4 1, E4 1, F4 1", c: "Bb 2, C7 1" },
        { m: "G4 2, F4 1", c: "C7 3" },
        { m: "F4 3", c: "F 3" },
        { m: "F4 1, F4 1, C5 1", c: "F 3" },
        { m: "A4 1.5, G4 0.5, F4 1", c: "Dm 3" },
        { m: "E4 1, D4 1, C4 1", c: "Am 3" },
        { m: "D4 1, E4 1, F4 1", c: "Bb 2, Gm 1" },
        { m: "G4 2, E4 1", c: "C7 3" },
        { m: "F4 3", c: "F 3" },
        { m: "C5 1, C5 1, C5 1", c: "F 2, C7 1" },
        { m: "D5 2, D5 1", c: "Bb 3" },
        { m: "C5 1, Bb4 1, A4 1", c: "F 2, C7 1" },
        { m: "G4 2, F4 1", c: "C7 2, F 1" },
      ],
    },
    // The What We Believe party's salsa verse (his ask, Dec 28, 2026): the same hymn in four. Its 16 bars last exactly as long as the 16 bars in three
    // of `praise-bright` (116 × 4/3 beats a minute), so it can stand among them: `music.takes: [{}, { song: praise-salsa }, …]`.
    "praise-salsa": {
      title: "Praise to the Lord, the Almighty (salsa)", style: "Salsa", vibe: "Warm 155 BPM · trumpets, piano, bass, congas, claves and a bell",
      bpm: 116 * 4 / 3, beats: 4, key: "F", lead: "trumpets", accent: null, keys: "epiano", bass: "bassGuitar", drums: "salsa", reverb: "room", swing: 0, free: 0,
      bars: [
        { m: "F4 1, F4 1.5, C5 1.5", c: "F 4" },
        { m: "A4 1.5, G4 1, F4 1.5", c: "F 2, C7 2" },
        { m: "E4 1, D4 1.5, C4 1.5", c: "Dm 2, Am 2" },
        { m: "D4 1, E4 1.5, F4 1.5", c: "Bb 2, C7 2" },
        { m: "G4 2.5, F4 1.5", c: "C7 4" },
        { m: "F4 2.5, r 1.5", c: "F 4" },
        { m: "F4 1, F4 1.5, C5 1.5", c: "F 4" },
        { m: "A4 1.5, G4 1, F4 1.5", c: "Dm 4" },
        { m: "E4 1, D4 1.5, C4 1.5", c: "Am 4" },
        { m: "D4 1, E4 1.5, F4 1.5", c: "Bb 2, Gm 2" },
        { m: "G4 2.5, E4 1.5", c: "C7 4" },
        { m: "F4 2.5, r 1.5", c: "F 4" },
        { m: "C5 1, C5 1.5, C5 1.5", c: "F 2, C7 2" },
        { m: "D5 2.5, D5 1.5", c: "Bb 4" },
        { m: "C5 1, Bb4 1.5, A4 1.5", c: "F 2, C7 2" },
        { m: "G4 1.5, F4 2.5", c: "C7 2, F 2" },
      ],
    },
    "we-three-kings-bossa": {
      title: "We Three Kings", style: "Minor Bossa-Jazz", vibe: "Light 108 BPM · kalimba + strings pad + shaker 3/4",
      bpm: 108, beats: 3, key: "G", lead: "kalimba", accent: "epiano", keys: "epiano", pad: "strings", bass: "bassGuitar", drums: "bossa3", reverb: "room", swing: 0.04,
      bars: [
        { m: "B4 2, A4 1", c: "Em 3" },
        { m: "G4 2, E4 1", c: "Em 3" },
        { m: "F#4 1, G4 1, F#4 1", c: "B7 3" },
        { m: "E4 3", c: "Em 3" },
        { m: "B4 2, A4 1", c: "Em 3" },
        { m: "G4 2, E4 1", c: "C 3" },
        { m: "F#4 1, G4 1, F#4 1", c: "B7 3" },
        { m: "E4 3", c: "Em 3" },
        { m: "G4 2, G4 1", c: "G 3" },
        { m: "A4 2, A4 1", c: "D7 3" },
        { m: "B4 2, B4 1", c: "G 3" },
        { m: "D5 1, C5 1, B4 1", c: "G 2, C 1" },
        { m: "A4 1, B4 1, A4 1", c: "D7 3" },
        { m: "G4 2, F#4 1", c: "Em 3" },
        { m: "E4 2, F#4 1", c: "Am 2, B7 1" },
        { m: "G4 3", c: "G 3" },
      ],
    },
    "be-thou-my-vision-irish": {
      title: "Be Thou My Vision", style: "Irish Waltz", vibe: "Merry 116 BPM · tin whistle, harp and hand drum (the party of The Middle Ages)",
      bpm: 116, beats: 3, key: "D", lead: "whistle", accent: "harp", keys: "harp", bass: "bassGuitar", drums: "bodhran", reverb: "room", swing: 0.06,
      bars: [   // Slane, the old Irish tune printed by P. W. Joyce in 1909; the notes as in the Open Hymnal and the settings on The Session, in D
        { m: "D4 1, D4 1, E4 .5, D4 .5", c: "D 3" },
        { m: "B3 1, A3 1, A3 .5, B3 .5", c: "G 2, D 1" },
        { m: "D4 1, D4 1, E4 1", c: "D 2, A 1" },
        { m: "F#4 3", c: "D 3" },
        { m: "E4 1, E4 1, E4 1", c: "A 3" },
        { m: "E4 1, F#4 1, A4 1", c: "A 2, D 1" },
        { m: "B4 1, A4 1, F#4 1", c: "G 2, D 1" },
        { m: "A4 3", c: "A 3" },
        { m: "B4 1, B4 .5, C#5 .5, D5 .5, C#5 .5", c: "Bm 3" },
        { m: "B4 1, A4 1, F#4 1", c: "G 2, D 1" },
        { m: "A4 1, D4 1, C#4 1", c: "D 2, A 1" },
        { m: "B3 2, A3 1", c: "G 2, A 1" },
        { m: "D4 1, F#4 1, A4 1", c: "D 3" },
        { m: "B4 .5, A4 .5, F#4 1, D4 .5, F#4 .5", c: "Bm 3" },
        { m: "E4 1, D4 1, D4 1", c: "A 1, D 2" },
        { m: "D4 3", c: "D 3" },
      ],
    },
    "jesus-shall-reign-latin": {
      title: "Jesus Shall Reign", style: "Latin Fiesta", vibe: "Sunny 112 BPM · pan flute, guitar, shakers and claves (the party of Missions and Reform)",
      bpm: 112, beats: 4, key: "D", lead: "panflute", accent: "kalimba", keys: "harp", bass: "bassGuitar", drums: "bossa", reverb: "room", swing: 0,
      bars: [   // Isaac Watts, 1719; the tune Duke Street, John Hatton, 1793; the notes as printed in "Christian Hymns", 1908, number 145 (Open Hymnal), moved from E flat to D
        { m: "D4 2, F#4 1, G4 1", c: "D 4" },
        { m: "A4 2, B4 1, C#5 1", c: "D 2, G 1, A 1" },
        { m: "D5 2, C#5 1, B4 1", c: "D 2, E7 2" },
        { m: "A4 4", c: "A 4" },
        { m: "A4 2, A4 1, A4 1", c: "D 4" },
        { m: "B4 2, A4 2", c: "G 2, D 2" },
        { m: "G4 2, F#4 2", c: "A 2, D 2" },
        { m: "E4 4", c: "A 4" },
        { m: "F#4 2, F#4 1, E4 1", c: "D 3, A 1" },
        { m: "D4 1, F#4 1, A4 1, D5 1", c: "D 4" },
        { m: "B4 1, A4 1, G4 1, F#4 1", c: "G 2, A 1, D 1" },
        { m: "E4 4", c: "A 4" },
        { m: "A4 2, B4 1, C#5 1", c: "D 2, G 1, A 1" },
        { m: "D5 3, G4 1", c: "D 3, G 1" },
        { m: "F#4 2, E4 2", c: "D 2, A7 2" },
        { m: "D4 4", c: "D 4" },
      ],
    },
    "fathers-world-highlife": {
      title: "This Is My Father's World", style: "West African Highlife", vibe: "Glad 108 BPM · thumb piano, harp, bell, hand drums and shakers (the party of Modern Church History)",
      bpm: 108, beats: 4, key: "D", lead: "kalimba", accent: "musicBox", keys: "harp", bass: "bassGuitar", drums: "highlife", reverb: "room", swing: 0,
      bars: [   // Maltbie Babcock, 1901; the old English tune Terra Beata; the notes as printed in "The Children's Hymnal and Service Book", 1929, number 144 (Open Hymnal), moved from E flat to D
        { m: "F#4 1, A4 1, F#4 1, E4 1", c: "D 2, A 2" },
        { m: "D4 3, E4 .5, F#4 .5", c: "Bm 3, A 1" },
        { m: "G4 1, B4 1, A4 1, F#4 1", c: "Em 2, A 1, D 1" },
        { m: "E4 3, B4 1", c: "A 3, A7 1" },
        { m: "A4 1, F#4 1, F#4 1, E4 .5, D4 .5", c: "D 2, Bm 2" },
        { m: "F#4 1, E4 1, D4 1, A3 1", c: "F#7 2, Bm 1, A7 1" },
        { m: "D4 .5, E4 .5, F#4 1, A4 1, E4 .5, F#4 .5", c: "D 2, A7 2" },
        { m: "D4 3, A4 1", c: "D 4" },
        { m: "D5 1, A4 1, B4 1, C#5 1", c: "D 2, G 1, A 1" },
        { m: "D5 3, D5 .5, C#5 .5", c: "D 4" },
        { m: "B4 1, D5 1, C#5 1, B4 1", c: "Bm 2, E7 2" },
        { m: "A4 3, B4 .5, B4 .5", c: "A 3, A7 1" },
        { m: "A4 1, F#4 1, F#4 1, E4 .5, D4 .5", c: "D 2, Bm 2" },
        { m: "F#4 1, E4 1, D4 1, A3 1", c: "F#7 2, Bm 1, A7 1" },
        { m: "D4 .5, E4 .5, F#4 1, A4 1, E4 .5, F#4 .5", c: "D 2, A7 2" },
        { m: "D4 3, D4 .5, E4 .5", c: "D 4" },
      ],
    },
    "bright-beautiful-square": {
      title: "All Things Bright and Beautiful", style: "Painters' Square Dance", vibe: "Sunny 100 BPM · accordion, harp, bass, soft drums and a tambourine (the party of Icons and Sacred Art)",
      bpm: 100, beats: 4, key: "G", lead: "accordion", accent: "kalimba", keys: "harp", bass: "bassGuitar", drums: "square", reverb: "room", swing: 0, free: 0.12,
      bars: [   // Cecil F. Alexander, 1848; the old English tune Royal Oak (1600s), arranged by Martin Shaw, 1915; the notes as in Bell Tower's hymns.js (`all-things-bright`), in G: refrain, verse, refrain
        { m: "D5 .5, B4 .5, C5 .5, B4 .5, A4 .25, G4 .25, F#4 .25, E4 .25, D4 .5, B4 .5", c: "G 2, D 1, G 1" },
        { m: "C5 .5, E4 .5, F#4 .5, E4 .25, F#4 .25, G4 2", c: "Am 1, D7 1, G 2" },
        { m: "D5 .5, B4 .5, C5 .5, B4 .5, A4 .25, G4 .25, F#4 .25, E4 .25, D4 .5, B4 .5", c: "G 2, D 1, Em 1" },
        { m: "C5 .5, E4 .5, F#4 .5, E4 .25, F#4 .25, G4 1.5, D4 .5", c: "Am 1, D7 1, G 2" },
        { m: "B3 .5, D4 .5, D4 .5, C4 .25, B3 .25, C4 .5, E4 1, E4 .5", c: "G 2, C 2" },
        { m: "F#4 .25, G4 .25, A4 .5, F#4 .25, G4 .25, A4 .5, D4 1.5, G4 .25, A4 .25", c: "D 2, D7 2" },
        { m: "B4 .5, A4 .5, G4 .5, A4 .25, B4 .25, C5 .75, B4 .25, A4 .5, B4 .25, C5 .25", c: "G 2, C 1, D 1" },
        { m: "D5 .5, E4 .5, F#4 .5, E4 .25, F#4 .25, G4 2", c: "G 1, D7 1, G 2" },
        { m: "D5 .5, B4 .5, C5 .5, B4 .5, A4 .25, G4 .25, F#4 .25, E4 .25, D4 .5, B4 .5", c: "G 2, D 1, G 1" },
        { m: "C5 .5, E4 .5, F#4 .5, E4 .25, F#4 .25, G4 2", c: "Am 1, D7 1, G 2" },
        { m: "D5 .5, B4 .5, C5 .5, B4 .5, A4 .25, G4 .25, F#4 .25, E4 .25, D4 .5, B4 .5", c: "G 2, D 1, Em 1" },
        { m: "C5 .5, E4 .5, F#4 .5, E4 .25, F#4 .25, G4 2", c: "Am 1, D7 1, G 2" },
      ],
    },
    "amazing-grace-lofi": {
      title: "Amazing Grace", style: "Neo-Soul Lofi Hip-Hop", vibe: "Chill 84 BPM · e-piano + soft choir + Grape soda kit",
      bpm: 84, beats: 4, key: "G", lead: "epiano", accent: "choir", keys: "epiano", pad: "choir", bass: "bassGuitar", drums: "grape", reverb: "hall", swing: 0.1,
      bars: [
        { m: "D4 1, G4 2, B4 0.5, G4 0.5", c: "G 4" },
        { m: "B4 2, A4 1, G4 1", c: "G7 2, C 2" },
        { m: "E4 2, D4 2", c: "G 2, Em 2" },
        { m: "D4 1, G4 2, B4 0.5, G4 0.5", c: "Am 2, D7 2" },
        { m: "B4 2, A4 1, D5 1", c: "G 2, E7 2" },
        { m: "D5 4", c: "Am7 2, D7 2" },
        { m: "B4 1, D5 2, B4 0.5, G4 0.5", c: "G 2, G7 2" },
        { m: "D4 2, E4 1.5, G4 0.5", c: "C 2, Am7 2" },
        { m: "G4 2, E4 2", c: "G 2, C 2" },
        { m: "D4 1, G4 2, B4 0.5, G4 0.5", c: "G 2, Em 2" },
        { m: "B4 2, A4 2", c: "Am7 2, D7 2" },
        { m: "G4 4", c: "G 4" },
      ],
    },
  };

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = (l, acc) => (NOTE[l] + (acc === "#" ? 1 : acc === "b" ? -1 : 0) + 12) % 12;
  const midi = (n) => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + pc(m[1], m[2]); };
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const chordOf = (name) => {
    const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(name);
    return { root: pc(m[1], m[2]), kind: m[3] ? "m" : m[4] ? "7" : "maj" };
  };
  // Clean jazz/pop chord voicings (no major-7th clash against tonic melody, no 13th/b7 semitone rub):
  const VOICE = { maj: [0, 4, 7, 9], m: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
  const parse = (s) => s.split(",").map((x) => x.trim().split(/\s+/)).map(([a, b]) => [a, +b]);
  const barsOf = (s) => (s.twice ? [...s.bars, ...s.bars] : s.bars);
  const loopLength = (id) => { const s = SONGS[id]; return barsOf(s).length * s.beats * 60 / s.bpm; };
  const rnd = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  const sharedByCtx = new WeakMap();
  const kitsCache = new Map();
  const packByCtx = new WeakMap();

  function cloneToCtx(ctx, zonesOrDrums) {
    const copyBuf = (srcBuf) => {
      if (srcBuf.sampleRate === ctx.sampleRate) return srcBuf;
      return srcBuf;
    };
    const mkBuf = (data, sr) => {
      const b = ctx.createBuffer(1, data.length, sr);
      b.getChannelData(0).set(data);
      return b;
    };
    if (!zonesOrDrums) return null;
    const zones = {};
    for (const [k, list] of Object.entries(zonesOrDrums.rawZones)) {
      zones[k] = list.map((z) => ({ midi: z.midi, buf: mkBuf(z.pcm, zonesOrDrums.sr), copyBuf }));
    }
    const drums = {};
    for (const [k, z] of Object.entries(zonesOrDrums.rawDrums)) {
      drums[k] = mkBuf(z.pcm, zonesOrDrums.sr);
    }
    return { zones, drums };
  }

  function preparePack(ctxOrRate) {
    const VP = root.VcslPack;
    if (!VP?.samples) return Promise.resolve(null);
    const sr = typeof ctxOrRate === "number" ? ctxOrRate : ctxOrRate.sampleRate;
    const cacheKey = `vcsl:${sr}`;
    if (kitsCache.has(cacheKey)) return kitsCache.get(cacheKey);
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
      const rawZones = { piano: [], bass: [], kalimba: [], harp: [] };
      const rawDrums = {};
      for (const [id, m, pcm] of decoded) {
        const inst = id.split("_")[0];
        if (m != null && rawZones[inst]) rawZones[inst].push({ midi: m, pcm });
        else rawDrums[id] = { pcm };
      }
      for (const list of Object.values(rawZones)) list.sort((a, b) => a.midi - b.midi);
      const pack = { sr, rawZones, rawDrums };
      kitsCache.set(cacheKey, Promise.resolve(pack));
      kitsCache.set(`ready:${cacheKey}`, pack);
      return pack;
    }).catch(() => null);
    kitsCache.set(cacheKey, p);
    return p;
  }

  function prepare(sampleRate = 48000) {
    const BS = root.BobaSynth;
    if (!BS) return Promise.resolve(null);
    if (kitsCache.has(sampleRate)) return kitsCache.get(sampleRate);
    const p = Promise.all([
      BS.getKit(sampleRate, "G"),
      BS.renderKit("rootbeer", sampleRate),
      BS.renderKit("grape", sampleRate),
    ]).then(([drumKit, rootbeer, grape]) => {
      const bundle = { drumKit, rootbeer, grape };
      kitsCache.set(sampleRate, Promise.resolve(bundle));
      kitsCache.set(`ready:${sampleRate}`, bundle);
      return bundle;
    }).catch(() => null);
    kitsCache.set(sampleRate, p);
    return p;
  }

  function improvise(song, take) {
    const R = rnd(101 + take * 7919), scale = MAJOR.map((s) => (s + NOTE[song.key]) % 12);
    const inKey = (m) => scale.includes(((m % 12) + 12) % 12);
    const step = (m, dir) => { let n = m + dir; while (!inKey(n)) n += dir; return n; };
    const tight = song.drums === "rootbeer" || song.drums === "grape" || song.drums === "bossa" || song.drums === "bossa3";
    const free = song.free ?? (tight ? Math.min(0.35, 0.18 + take * 0.08) : Math.min(0.8, 0.3 + take * 0.15));
    const flat = [];
    const bars = barsOf(song);
    bars.forEach((bar, bi) => { let b = 0; for (const [n, d] of parse(bar.m)) { if (n !== "r") flat.push({ m: midi(n), at: bi * song.beats + b, d, bar: bi, more: bi >= bars.length / 2 && song.twice ? 1.5 : 1 }); b += d; } });
    const out = [];
    const noLift = song.drums === "rootbeer" || song.drums === "grape";
    const lift = noLift ? new Set() : new Set(bars.map((_, i) => i).filter((i) => i % 2 === 0 && R() < 0.12 * free));
    flat.forEach((n, i) => {
      const next = flat[i + 1], oct = lift.has(n.bar - (n.bar % 2)) ? 12 : 0, vel = 0.8 + R() * 0.2;
      let at = n.at, d = n.d;
      const f = free * n.more;
      const end = n.bar % 2 === 1 && (!next || next.bar !== n.bar);
      if (end) at += 0.05 * f;
      if (end && d >= 2) { out.push({ m: n.m + oct, at, d: d - 0.75, vel }); return; }
      if (!tight && d >= 1 && i > 0 && R() < 0.18 * f && out.length) { at -= 1 / 3; const p = out[out.length - 1]; p.d = Math.max(0.2, at - p.at - 0.02); d += 1 / 3; }
      if (d >= 1 && R() < 0.1 * f) out.push({ m: (!tight && R() < 0.4 ? n.m - 1 : step(n.m, tight ? -1 : 1)) + oct, at: at - 1 / 6, d: 1 / 6, vel: vel * 0.7 });
      if (d >= 2 && next && R() < 0.4 * f) {
        const hold = d - 1;
        out.push({ m: n.m + oct, at, d: hold, vel });
        const to = next.m + oct, dir = to >= n.m ? 1 : -1, run = [];
        if (Math.abs(to - n.m - oct) <= 2 && R() < 0.5) run.push(step(n.m, 1), n.m, step(n.m, -1));
        else { let x = n.m; for (let k = 0; k < 3; k++) { x = step(x, dir); run.push(x); } }
        if (!tight && R() < 0.15) run[2] = to - dir;
        run.forEach((m, k) => out.push({ m: m + oct, at: at + hold + k / 3, d: 1 / 3, vel: vel * 0.85 }));
        return;
      }
      if (d >= 1 && R() < 0.12 * f) {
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
    const swAmt = song.swing ?? (1 / 6);
    const swing = (b) => (swAmt && Math.abs((b % 1) - 0.5) < 1e-6 ? b + swAmt : b);
    const [r0, r1] = opts.range ?? [-Infinity, Infinity], inR = (b) => b >= r0 && b < r1;

    const BS = root.BobaSynth;
    let sh = sharedByCtx.get(ctx);
    if (BS && !sh) { sh = BS.makeShared(ctx); sharedByCtx.set(ctx, sh); }
    const rawPack = opts.pack ?? kitsCache.get(`ready:vcsl:${ctx.sampleRate}`);
    let pack = null;
    if (opts.engine === "vcsl" && rawPack) {
      pack = packByCtx.get(ctx) || cloneToCtx(ctx, rawPack);
      packByCtx.set(ctx, pack);
    }
    const usePack = !!(opts.engine === "vcsl" && pack);
    const kits = opts.kits ?? kitsCache.get(`ready:${ctx.sampleRate}`);
    if (BS && !kits && !usePack) prepare(ctx.sampleRate);

    // ── Master rack: Boba reverb character + 1/8 echo + warm bus glue ──
    const master = ctx.createGain(); master.gain.value = opts.volume ?? 0.6;
    const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -18; squash.ratio.value = 2.6;
    const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 7200; warm.Q.value = 0.25;
    warm.connect(squash); squash.connect(master); master.connect(out);
    const dry = ctx.createGain(); dry.connect(warm);

    const revInfo = BS ? BS.makeReverbIR(ctx, song.reverb || "hall") : null;
    const verb = ctx.createConvolver(), verbIn = ctx.createGain();
    verbIn.gain.value = 0.28 * (revInfo?.gain ?? 1.2) * 0.7;
    if (revInfo) {
      verb.buffer = revInfo.buffer;
    } else {
      const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.0), ctx.sampleRate), IR = rnd(31);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { lp += 0.25 * ((IR() * 2 - 1) - lp); d[i] = lp * Math.exp(-i / (ctx.sampleRate * 0.55)) * 2.0; } }
      verb.buffer = ir;
    }
    verbIn.connect(verb); verb.connect(warm);

    const echo = ctx.createDelay(1), fb = ctx.createGain(), echoIn = ctx.createGain(), echoOut = ctx.createGain();
    echo.delayTime.value = spb / 2; fb.gain.value = 0.26; echoIn.gain.value = 1; echoOut.gain.value = 0.18;
    echoIn.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(echoOut); echoOut.connect(dry); echoOut.connect(verbIn);
    const send = (node, { rv = 0.45, ec = 0 } = {}) => {
      node.connect(dry);
      if (rv) { const g = ctx.createGain(); g.gain.value = rv; node.connect(g); g.connect(verbIn); }
      if (ec) { const g = ctx.createGain(); g.gain.value = ec; node.connect(g); g.connect(echoIn); }
    };

    const busFor = (instId, sendOpts) => {
      const g = ctx.createGain();
      if (usePack) { send(g, sendOpts); return g; }
      const ins = BS && sh ? BS.makeInsert(ctx, sh, instId) : null;
      if (ins) { g.connect(ins.input); send(ins.output, sendOpts); } else send(g, sendOpts);
      return g;
    };
    const leadId = song.lead || "epiano", accId = song.accent === undefined ? "musicBox" : song.accent, keysId = song.keys || "epiano", bassId = song.bass || "bassGuitar";
    const leadBus = busFor(leadId, { rv: usePack ? 0.34 : 0.48, ec: usePack ? 0.38 : 0.7 });
    const accBus = accId ? busFor(accId, { rv: usePack ? 0.42 : 0.6, ec: usePack ? 0.25 : 0.4 }) : null;
    const keysBus = busFor(keysId, { rv: usePack ? 0.38 : 0.52 });
    const padBus = song.pad ? busFor(song.pad, { rv: usePack ? 0.5 : 0.65 }) : null;
    const bassBus = busFor(bassId, { rv: 0.05 });
    const kitBus = ctx.createGain(); send(kitBus, { rv: usePack ? 0.22 : 0.28 });

    const instLead = BS?.instrumentById(leadId);
    const instAcc = accId ? BS?.instrumentById(accId) : null;
    const instKeys = BS?.instrumentById(keysId);
    const instPad = song.pad ? BS?.instrumentById(song.pad) : null;
    const instBass = BS?.instrumentById(bassId);

    const playSample = (bankName, m, ts, dur, vel, bus, lpHz, rel = 0.16, gainScale = 1.0) => {
      const list = pack.zones[bankName];
      if (!list?.length) return;
      let best = list[0];
      for (let i = 1; i < list.length; i++) if (Math.abs(list[i].midi - m) < Math.abs(best.midi - m)) best = list[i];
      const src = ctx.createBufferSource();
      src.buffer = best.buf;
      src.playbackRate.value = 2 ** ((m - best.midi) / 12);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lpHz;
      const g = ctx.createGain(), amp = Math.min(1.0, Math.max(0.05, vel)) * gainScale;
      g.gain.setValueAtTime(0, ts);
      g.gain.linearRampToValueAtTime(amp, ts + 0.004);
      g.gain.setTargetAtTime(0.0001, ts + Math.max(0.05, dur), rel);
      src.connect(lp); lp.connect(g); g.connect(bus);
      src.start(ts);
      src.stop(ts + dur + rel * 5 + 0.15);
    };

    // a tin whistle: a soft round tone, a breath at the start, a slow shake on long notes; it plays an octave above the written tune
    const playWhistle = (m, ts, dur, vel, bus) => {
      const f = 440 * 2 ** ((m + 12 - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = ts + Math.max(0.09, dur * 0.94), v = vel * 0.18;
      lp.type = "lowpass"; lp.frequency.value = Math.min(5200, f * 3.4);
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(v, ts + 0.035); g.gain.setTargetAtTime(v * 0.82, ts + 0.05, 0.12); g.gain.setTargetAtTime(0, end, 0.035); lp.connect(g); g.connect(bus);
      const shake = dur > 0.45 ? ctx.createOscillator() : null, depth = shake && ctx.createGain(); if (shake) { shake.frequency.value = 5.1; depth.gain.setValueAtTime(0, ts); depth.gain.linearRampToValueAtTime(f * 0.0065, ts + Math.min(dur * 0.8, 0.6)); shake.connect(depth); shake.start(ts); shake.stop(end + 0.3); }
      for (const [k, a, type] of [[1, 1, "sine"], [2, 0.16, "sine"], [3, 0.05, "sine"]]) { const o = ctx.createOscillator(), h = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * k * 0.988, ts); o.frequency.exponentialRampToValueAtTime(f * k, ts + 0.04); h.gain.value = a; if (depth) depth.connect(o.frequency); o.connect(h); h.connect(lp); o.start(ts); o.stop(end + 0.3); }
      fallbackBrush(ts, { dur: 0.09, vol: vel * 0.016, freq: f * 1.5, q: 1.6, attack: 0.02, bus });
    };

    // a steel drum: a bright ring that starts a little sharp, its octave and the fifth above that, and fades like a bell; long notes are rolled with two sticks
    const playSteelPan = (m, ts, dur, vel, bus) => {
      const f = 440 * 2 ** ((m - 69) / 12), stroke = (at, v, len) => { for (const [k, a, d] of [[1, 1, 0.34], [2.003, 0.62, 0.22], [3.01, 0.2, 0.12], [4.02, 0.13, 0.07]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * k * 1.012, at); o.frequency.exponentialRampToValueAtTime(f * k, at + 0.04);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * a, at + 0.004); g.gain.setTargetAtTime(0, at + 0.006, d * Math.min(1, 0.5 + len)); o.connect(g); g.connect(bus); o.start(at); o.stop(at + len + d * 5); } fallbackBrush(at, { dur: 0.02, vol: v * 0.25, freq: 3400, q: 1.2, bus }); };
      const v = vel * 0.2; if (dur < 1.2) return stroke(ts, v, dur); const step = 0.134, n = Math.floor((dur - 0.1) / step); for (let i = 0; i < n; i++) stroke(ts + i * step, v * (i === 0 ? 1 : 0.34 + 0.16 * Math.sin((i / n) * Math.PI)), step);
    };

    // a pan flute: a soft hollow tone with a puff of breath at the start, the breath heard all through, a slow shake on long notes
    const playPanFlute = (m, ts, dur, vel, bus) => {
      const f = 440 * 2 ** ((m + 12 - 69) / 12), g = ctx.createGain(), end = ts + Math.max(0.1, dur * 0.93), v = vel * 0.19;
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(v * 1.15, ts + 0.045); g.gain.setTargetAtTime(v * 0.8, ts + 0.07, 0.14); g.gain.setTargetAtTime(0, end, 0.05); g.connect(bus);
      const shake = dur > 0.7 ? ctx.createOscillator() : null, depth = shake && ctx.createGain(); if (shake) { shake.frequency.value = 4.8; depth.gain.setValueAtTime(0, ts); depth.gain.linearRampToValueAtTime(f * 0.006, ts + Math.min(dur * 0.8, 0.8)); shake.connect(depth); shake.start(ts); shake.stop(end + 0.4); }
      for (const [k, a] of [[1, 1], [2, 0.05], [3, 0.14], [5, 0.025]]) { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.setValueAtTime(f * k * 0.982, ts); o.frequency.exponentialRampToValueAtTime(f * k, ts + 0.06); h.gain.value = a; if (depth) depth.connect(o.frequency); o.connect(h); h.connect(g); o.start(ts); o.stop(end + 0.4); }
      fallbackBrush(ts, { dur: 0.13, vol: vel * 0.045, freq: f * 1.02, q: 2.4, attack: 0.025, bus }); fallbackBrush(ts + 0.05, { dur: Math.max(0.12, dur * 0.85), vol: vel * 0.012, freq: f * 2, q: 1.4, attack: 0.06, bus });
    };

    // two trumpets side by side, bright at the start of a note and rounder after, a slow shake on long ones; the second plays softly a third or so below, in the key
    const playTrumpets = (m, ts, dur, vel, bus) => {
      let low = m - 3; while (!inKey(low)) low--; const end = ts + Math.max(0.1, dur * 0.9);
      for (const [note, v, off] of [[m, vel * 0.115, 1], [low, vel * 0.055, 0.997]]) { const f = 440 * 2 ** ((note - 69) / 12) * off, o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.985, ts); o.frequency.exponentialRampToValueAtTime(f, ts + 0.045);
        lp.type = "lowpass"; lp.Q.value = 0.8; lp.frequency.setValueAtTime(f * 1.5, ts); lp.frequency.linearRampToValueAtTime(Math.min(5600, f * 6), ts + 0.05); lp.frequency.setTargetAtTime(Math.min(3600, f * 3.6), ts + 0.09, 0.12);
        g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(v * 1.2, ts + 0.03); g.gain.setTargetAtTime(v * 0.8, ts + 0.06, 0.1); g.gain.setTargetAtTime(0, end, 0.035);
        if (dur > 0.6) { const shake = ctx.createOscillator(), d = ctx.createGain(); shake.frequency.value = 5.4; d.gain.setValueAtTime(0, ts + 0.25); d.gain.linearRampToValueAtTime(f * 0.007, ts + 0.6); shake.connect(d); d.connect(o.frequency); shake.start(ts); shake.stop(end + 0.3); }
        o.connect(lp); lp.connect(g); g.connect(bus); o.start(ts); o.stop(end + 0.3); }
    };

    // an accordion: two reeds a hair apart, so they shimmer, a soft third one an octave below; the bellows swell a little on long notes
    const playAccordion = (m, ts, dur, vel, bus) => {
      const f = 440 * 2 ** ((m - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = ts + Math.max(0.08, dur * 0.93), v = vel * 0.27;
      lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.value = Math.min(4200, f * 5);
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(v, ts + 0.022); g.gain.linearRampToValueAtTime(v * (dur > 0.6 ? 1.25 : 0.95), Math.max(ts + 0.03, ts + dur * 0.5)); g.gain.setTargetAtTime(0, end, 0.028); lp.connect(g); g.connect(bus);
      for (const [k, a, off] of [[1, 1, 0.9975], [1, 0.9, 1.0032], [0.5, 0.34, 1]]) for (const [type, w] of [["sawtooth", 0.62], ["square", 0.3]]) { const o = ctx.createOscillator(), h = ctx.createGain(); o.type = type; o.frequency.value = f * k * off; h.gain.value = a * w; o.connect(h); h.connect(lp); o.start(ts); o.stop(end + 0.25); }
    };

    const playNote = (inst, m, t, dur, vel, bus, role = "lead") => {
      const ts = Math.max(0.005, t);
      if (role === "lead" && leadId === "whistle") return playWhistle(m, ts, dur, vel, bus);
      if (role === "lead" && leadId === "steelpan") return playSteelPan(m, ts, dur, vel, bus);
      if (role === "lead" && leadId === "trumpets") return playTrumpets(m, ts, dur, vel, bus);
      if (role === "lead" && leadId === "accordion") return playAccordion(m, ts, dur, vel, bus);
      if (role === "lead" && leadId === "panflute") return playPanFlute(m, ts, dur, vel, bus);
      if (usePack && role === "keys" && keysId === "harp") return playSample("harp", m, ts, dur, vel, bus, 4800, 0.4, 0.95);
      if (usePack) {
        if (role === "bass") { playSample("bass", m, ts, dur, vel, bus, 700 + vel * 950, 0.09, 0.92); return; }
        if (role === "bassSolo") { playSample("bass", m, ts, dur, vel, bus, 1200 + vel * 1500, 0.12, 1.0); return; }
        if (role === "keys") { playSample("piano", m, ts, dur, vel, bus, 1050 + vel * 1800, 0.18, 0.62); return; }
        if (role === "pad") { playSample("piano", m, ts, dur, vel, bus, 900, 0.25, 0.45); return; }
        if (role === "acc" || role === "accSolo") {
          const bank = (song.drums === "bossa" || song.drums === "bossa3" || song.drums === "rootbeer" || song.drums === "blues") ? "kalimba" : "harp";
          playSample(bank, m, ts, dur, vel, bus, role === "accSolo" ? 6400 : 5200, 0.22, role === "accSolo" ? 0.85 : 0.48);
          return;
        }
        const bank = leadId === "kalimba" ? "kalimba" : "piano";
        playSample(bank, m, ts, dur, vel, bus, bank === "kalimba" ? 5600 : 2800 + vel * 2400, 0.18, 0.84);
        return;
      }
      if (BS && sh && inst?.voice) { BS.startVoice(ctx, sh, inst, bus, m, Math.min(1, Math.max(0.05, vel)), ts, Math.max(0.04, dur)); return; }
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 440 * 2 ** ((m - 69) / 12);
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(vel * 0.25, ts + 0.005); g.gain.setTargetAtTime(0, ts + dur, 0.08);
      o.connect(g); g.connect(bus); o.start(ts); o.stop(ts + dur + 0.4);
    };

    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    const fallbackBrush = (t, { dur, vol, freq, q = 0.7, type = "bandpass", attack = 0.003, bus }) => {
      const ts = Math.max(0.005, t), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(vol, ts + attack); g.gain.exponentialRampToValueAtTime(0.0005, ts + dur);
      s.connect(f); f.connect(g); g.connect(bus); s.start(ts, R() * 1.5, dur + 0.05);
    };
    const hitAcousticDrum = (kind, ts, vol, bus, rate = 1, lpHz = 8000) => {
      const buf = pack.drums[kind];
      if (!buf) return;
      const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lpHz;
      const g = ctx.createGain(); g.gain.value = vol;
      s.connect(lp); lp.connect(g); g.connect(bus); s.start(ts);
    };
    const hitDrum = (padId, t, vol = 0.7, bus = kitBus) => {
      const ts = Math.max(0.005, t);
      if (usePack) {
        if (/kick/.test(padId)) return hitAcousticDrum("kick", ts, vol * 0.95, bus, padId === "kick2" ? 0.92 : 1.0, padId === "kick2" ? 520 : 1200);
        if (/snare/.test(padId)) return hitAcousticDrum("snare", ts, vol * 0.52, bus, padId === "snare3" ? 1.05 : 1.0, padId === "snare3" ? 2600 : 4800);
        if (padId === "rim") return hitAcousticDrum("rim", ts, vol * 0.6, bus, 1.0, 5200);
        if (padId === "wood") return hitAcousticDrum("wood", ts, vol * 0.58, bus, 1.0, 5600);
        if (padId === "bell") return hitAcousticDrum("bell", ts, vol * 0.55, bus, 1.0, 7200);
        if (padId === "hatOpen") return hitAcousticDrum("hatOpen", ts, vol * 0.48, bus, 1.0, 6500);
        if (padId === "tomHi") return hitAcousticDrum("tomHi", ts, vol * 0.72, bus, 1.0, 4200);
        if (padId === "tomLo") return hitAcousticDrum("tomLo", ts, vol * 0.74, bus, 1.0, 3200);
        if (padId === "floor") return hitAcousticDrum("floor", ts, vol * 0.85, bus, 1.0, 1800);
        if (padId === "kitTomHi") return hitAcousticDrum("floor", ts, vol * 0.78, bus, 1.38, 2200);
        if (padId === "kitTomLo") return hitAcousticDrum("floor", ts, vol * 0.82, bus, 1.16, 1900);
        if (/shake|tamb/.test(padId)) return hitAcousticDrum("shaker", ts, vol * 0.58, bus, padId === "shake2" ? 1.09 : padId === "tamb" ? 1.18 : 1.0, 6800);
        if (/ride/.test(padId)) return hitAcousticDrum("ride", ts, vol * 0.68, bus, 1.0, 6200);
        return hitAcousticDrum("hat", ts, vol * 0.5, bus, padId === "hat3" ? 0.96 : 1.04, 6500);
      }
      if (padId === "wood") padId = "rim";
      if (padId === "bell") padId = "ride";
      if (padId === "hatOpen") padId = "hat2";
      if (padId === "tomHi" || padId === "tomLo" || padId === "kitTomHi" || padId === "kitTomLo") padId = "snare2";
      if (padId === "floor") padId = "kick1";
      const buf = kits?.drumKit?.buffers?.[BS?.PAD_INDEX?.[padId]];
      if (buf) {
        const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = vol;
        s.connect(g); g.connect(bus); s.start(ts); return;
      }
      if (/kick/.test(padId)) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(95, ts); o.frequency.exponentialRampToValueAtTime(48, ts + 0.2); g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(vol * 0.35, ts + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, ts + 0.3); o.connect(g); g.connect(bus); o.start(ts); o.stop(ts + 0.34); }
      else fallbackBrush(ts, { dur: 0.1, vol: vol * 0.18, freq: /hat|ride/.test(padId) ? 6200 : 2800, type: /hat|ride/.test(padId) ? "highpass" : "bandpass", bus });
    };
    const hitPop = (bank, padIdx, t, vol = 0.7, bus = kitBus) => {
      const ts = Math.max(0.005, t);
      if (usePack) {
        if (padIdx === 0) return hitAcousticDrum("kick", ts, vol * 0.95, bus, bank === "grape" ? 0.9 : 1.0, bank === "grape" ? 680 : 1400);
        if (padIdx === 2) return hitAcousticDrum("snare", ts, vol * 0.65, bus, bank === "grape" ? 0.94 : 1.02, bank === "grape" ? 3200 : 5600);
        if (padIdx === 11) return hitAcousticDrum("shaker", ts, vol * 0.55, bus, 1.0, 6200);
        return hitAcousticDrum("hat", ts, vol * 0.45, bus, padIdx === 6 ? 1.12 : 0.96, 6200);
      }
      const buf = kits?.[bank]?.[padIdx];
      if (buf) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(bus); s.start(ts); return; }
      hitDrum(padIdx === 0 ? "kick1" : padIdx === 2 ? "snare2" : "hat1", ts, vol, bus);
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
      const t0 = when + L * len, take = (opts.take ?? 0) + L, CR = rnd(55 + take * 131 + (seedBase % 100003));
      const solo = opts.solo && opts.solo !== "auto" ? opts.solo : soloFor(take, beat, seedBase);

      // 1. Melody or Accent Solo (drops out during bass & drum solos!)
      if (solo === "melody" || solo === "accent") {
        for (const n of improvise(song, take)) {
          const t = t0 + swing(n.at) * spb + (CR() - 0.5) * 0.01;
          if (!inR(n.at) || t < 0 || (!opts.range && t < when)) continue;
          if (solo === "accent") {
            const soloInst = instAcc || instLead;
            playNote(soloInst, n.m, t, Math.min(1.4, n.d * spb * 0.92), 0.72 * n.vel, accBus || leadBus, "accSolo");
          } else {
            playNote(instLead, n.m, t, n.d * spb * 0.92, 0.56 * n.vel, leadBus, "lead");
            if (instAcc && accBus && n.d >= 1.5) playNote(instAcc, n.m + (accId === "musicBox" ? 12 : 0), t, Math.min(1.2, n.d * spb), 0.22 * n.vel, accBus, "acc");
          }
        }
      }

      // 2. Chords, Pads & Bass (comps softly in bass solo, hits cleanly in drum solo)
      const bassRoot = (r) => 24 + r + (r > 6 ? 0 : 12);
      const chords = [];
      barsOf(song).forEach((bar, bi) => { let b = 0; for (const [name, d] of parse(bar.c)) { chords.push({ ...chordOf(name), at: bi * song.beats + b, d }); b += d; } });
      const BR = rnd(313 + take * 977 + (seedBase % 99991));
      const bassMotifs = [];
      for (let ci = 0, prevB = -1; ci < chords.length; ci++) { prevB = pickNoRepeat(5, prevB, BR); bassMotifs.push(prevB); }

      chords.forEach((ch, ci) => {
        const nx = chords[(ci + 1) % chords.length], base = bassRoot(ch.root);
        const voicing = VOICE[ch.kind].map((v) => 48 + ch.root + v).map((m) => (m > 62 ? m - 12 : m));
        if (instPad && padBus && inR(ch.at) && (solo === "melody" || solo === "accent")) {
          for (const m of voicing.slice(0, 3)) playNote(instPad, m, t0 + ch.at * spb, ch.d * spb * 0.92, 0.16, padBus, "pad");
        }
        let hits;
        if (solo === "bass") hits = [0, ch.d >= 4 && CR() < 0.45 ? 2.5 : null];
        else if (solo === "drums" || solo === "perc") hits = [0];
        else if (song.drums === "bossa") hits = [0, ch.d >= 2 ? 1.5 : null, ch.d >= 4 ? 3 : null];
        else if (song.drums === "rootbeer" || song.drums === "grape") hits = [0, ch.d >= 4 ? 2.5 : null];
        else hits = song.beats === 4 ? [0, ch.d >= 2 ? 1.5 : null, ch.d >= 4 && CR() < 0.5 ? 3.5 : null] : [0, 1.5];
        // a harp does not strike the chord at once: it runs up and down through it in half beats
        if (keysId === "harp" && solo !== "bass") {
          const up = [...voicing, voicing[0] + 12, voicing[1] + 12], run = [0, 2, 3, 4, 3, 2];
          for (let h = 0; h < ch.d * 2; h++) if (inR(ch.at + h / 2)) playNote(instKeys, up[run[h % 6] % up.length], t0 + swing(ch.at + h / 2) * spb, 1.3 * spb, h === 0 ? 0.36 : 0.24, keysBus, "keys");
          hits = [];
        }
        // salsa: the piano's montuno, two bars long, octaves and inner notes by turns, always a little before the beat; the last note of a bar already belongs to the next chord
        if (song.drums === "salsa") {
          const bar = Math.floor(ch.at / 4), end = ch.at + ch.d, notes = (c, k) => { const r = 60 + c.root > 67 ? 48 + c.root : 60 + c.root, th = c.kind === "m" ? 3 : 4; return k % 2 ? [r + 7, r + 12] : k % 4 === 0 ? [r, r + 12] : [r + th, r + th + 12]; };
          [0, 1, 1.5, 2.5, 3.5].concat([4.5, 5.5, 6.5, 7.5]).forEach((q, k) => { const at = (bar - bar % 2) * 4 + q; if (at < ch.at || at >= end || !inR(at)) return; const c = at === end - 0.5 && q % 4 === 3.5 ? chords[(ci + 1) % chords.length] : ch; for (const m of notes(c, k)) playNote(instKeys, m, t0 + at * spb, 0.42 * spb, 0.3, keysBus, "keys"); });
          hits = [];
        }
        const kVel = solo === "bass" ? 0.15 : (solo === "drums" || solo === "perc") ? 0.18 : 0.22;
        for (const h of hits) if (h != null && h < ch.d && inR(ch.at + h)) {
          const kDur = (solo === "drums" || solo === "perc") ? 0.42 * spb : (h === 0 ? 1.1 : 0.45) * spb;
          for (const m of voicing) playNote(instKeys, m, t0 + swing(ch.at + h) * spb, kDur, kVel, keysBus, "keys");
        }
        const nb = bassRoot(nx.root), third = ch.kind === "m" ? 3 : 4;
        const bd = (o, d) => Math.max(0.08, Math.min(d, ch.d - o - 0.05)) * spb;

        if (solo === "bass") {
          // Non-repeating 5-motif Upright Bass solo across 6 Contrabass Pizzicato zones (MIDI 30..59)
          const hi = base + 12, sev = ch.kind === "maj" ? 9 : 10, motif = bassMotifs[ci];
          const clampB = (m) => Math.max(36, Math.min(58, m));
          const dia = (m, dir) => { let c = m + dir; while (!inKey(c)) c += dir > 0 ? 1 : -1; return clampB(c); };
          let seq;
          if (motif === 0) {
            // 0. Swung scalar 8th walk climbing chord tones
            seq = [[0, hi, 0.5], [0.5, hi + third, 0.5], [1, dia(hi + third, 1), 0.5], [1.5, hi + 7, 0.5], [2, hi + sev, 0.5], [2.5, hi + 12, 0.5], [3, dia(hi + 12, -1), 0.9]];
          } else if (motif === 1) {
            // 1. Syncopated octave & fifth pocket groove
            seq = [[0, base, 0.7], [0.75, hi, 0.7], [1.5, hi + 7, 0.9], [2.5, hi + 12, 0.7], [3.25, hi + third, 0.7]];
          } else if (motif === 2) {
            // 2. Lyrical singing phrase with room to breathe
            seq = [[0, hi + third, 1.4], [1.5, hi + 7, 0.45], [2, hi + 12, 1.4]];
          } else if (motif === 3) {
            // 3. Triplet jazz turnaround bounce
            seq = [[0, hi, 0.9], [1, hi + 7, 0.62], [5 / 3, hi + 12, 0.3], [2, dia(hi + 12, -1), 0.3], [7 / 3, hi + 7, 0.3], [8 / 3, hi + third, 0.3], [3, hi, 0.9]];
          } else {
            // 4. Descending bluesy arpeggio
            seq = [[0, hi + 12, 0.9], [1, hi + sev, 0.5], [1.5, hi + 7, 0.5], [2, hi + third, 0.9], [3, hi, 0.9]];
          }
          for (const [o, m, d] of seq) if (o < ch.d - 0.12 && inR(ch.at + o)) {
            playNote(instBass, clampB(m), t0 + swing(ch.at + o) * spb, bd(o, d * 0.92), o === 0 ? 0.92 : 0.84, bassBus, "bassSolo");
          }
        } else if (solo === "drums" || solo === "perc") {
          // Sparse grounded bass stabs leaving space for the drum or percussion solo
          const stabs = ch.d >= 4 ? [[0, base, 0.65], [2, base + 7, 0.45]] : [[0, base, 0.55]];
          for (const [o, m, d] of stabs) if (o < ch.d && inR(ch.at + o)) playNote(instBass, m, t0 + (ch.at + o) * spb, bd(o, d), 0.68, bassBus, "bass");
        } else if (song.drums === "salsa") {
          // the tumbao: the fifth after two, then the next chord's root already on four
          const pat = ch.d >= 4 ? [[1.5, base + 7, 1.3], [3, nb, 1.2]] : ch.at % 4 === 0 ? [[1.5, base + 7, 0.45]] : [[1, nb, 0.95]]; if (ch.at === 0) pat.unshift([0, base, 1.3]);
          for (const [o, m, d] of pat) if (o < ch.d && inR(ch.at + o)) playNote(instBass, m, t0 + (ch.at + o) * spb, bd(o, d), 0.8, bassBus, "bass");
        } else if (song.drums === "bossa" && song.beats === 4) {
          const pat = [[0, base, 1.4], [1.5, base + 7, 0.45], [2, base, 1.4], [3.5, nb, 0.45]];
          for (const [o, m, d] of pat) if (o < ch.d && inR(ch.at + o)) playNote(instBass, m, t0 + (ch.at + o) * spb, bd(o, d), 0.72, bassBus, "bass");
        } else if (song.drums === "rootbeer" || song.drums === "grape") {
          const pat = ch.d >= 4
            ? [[0, base, 1.35], [1.75, base, 0.55], [2.5, base + 7, 1.1]]
            : [[0, base, 1.35], [1.75, base, 0.22]];
          for (const [o, m, d] of pat) if (o < ch.d && inR(ch.at + o)) playNote(instBass, m, t0 + (ch.at + o) * spb, bd(o, d), 0.78, bassBus, "bass");
        } else {
          const walk = song.beats === 4 ? [base, base + (CR() < 0.5 ? third : 7), base + 7, nb + (nb > base + 7 ? -1 : 1)] : [base, base + 7, base + third];
          for (let s = 0; s < ch.d; s++) if (inR(ch.at + s)) {
            const note = ch.d >= 3 && s === ch.d - 1 && song.beats === 4 ? walk[3] : ch.d <= 2 ? [base, base + 7][s % 2] : walk[s % walk.length];
            playNote(instBass, note, t0 + (ch.at + s) * spb, bd(s, 0.9), 0.7, bassBus, "bass");
          }
        }
      });

      if (!beat) continue;
      // 3. Groove-specific Acoustic / Boba Drums (relaxed during Bass Solo, spotlighted during Drum Solo!)
      const nBars = barsOf(song).length;
      if (solo === "bass") {
        // Light ride feathering + whisper hat/shaker so the upright bass solo breathes
        for (let bt = 0; bt < nBars * song.beats; bt++) if (inR(bt)) {
          const t = t0 + bt * spb, inBar = bt % song.beats;
          hitDrum("ride", t, inBar === 0 ? 0.24 : 0.16);
          if (inBar === 1 || inBar === 3) hitDrum("hat2", t, 0.15);
          if (song.drums === "bossa" || song.drums === "bossa3") hitDrum("shake1", t, 0.18);
        }
      } else if (solo === "drums") {
        // Pure Jazz Drum-Kit Solo: 2-bar call-and-answer phrases, steady groove anchor, zero wood/bell/clave/shaker/bongos
        const DR = rnd(701 + take * 1999 + (seedBase % 99989));
        const nPhrases = Math.ceil(nBars / 2), drumPhrases = [];
        for (let p = 0, prevD = -1; p < nPhrases; p++) { prevD = pickNoRepeat(4, prevD, DR); drumPhrases.push(prevD); }
        const waltz = song.beats === 3;
        for (let bar = 0; bar < nBars; bar++) {
          const pat = drumPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            const swPos = t + (0.5 + swAmt * 0.5) * spb;
            const isTurnaround = bar % 4 === 3 && inBar === song.beats - 1;
            if (isTurnaround) {
              // Smooth triplet turnaround into the next bar's downbeat
              hitDrum("snare3", t, 0.48);
              hitDrum("kitTomHi", t + spb / 3, 0.5);
              hitDrum("kitTomLo", t + (2 * spb) / 3, 0.54);
              continue;
            }
            const isChick = waltz ? inBar === 1 : (inBar === 1 || inBar === 3);
            if (pat === 0) {
              // 0. Ride & Snare conversation over steady ride + hat2 chick
              hitDrum("ride", t, inBar === 0 ? 0.32 : 0.25);
              if (waltz ? inBar === 2 : inBar % 2 === 1) hitDrum("ride", swPos, 0.22);
              if (isChick) hitDrum("hat2", t, 0.26);
              if (inBar === 0) hitDrum("kick2", t, 0.48);
              if (!b2) {
                if (inBar === 1) hitDrum("snare3", t, 0.34);
                if (inBar === (waltz ? 2 : 2)) hitDrum("snare2", swPos, 0.46);
                if (!waltz && inBar === 3) hitDrum("snare3", t, 0.38);
              } else {
                if (inBar === 1) hitDrum("snare2", swPos, 0.5);
                if (inBar === 2) hitDrum("snare3", t, 0.42);
                if (!waltz && inBar === 3) hitDrum("snare2", t, 0.46);
              }
            } else if (pat === 1) {
              // 1. Tight Hi-Hat & Kick pocket with a single tasteful hatOpen splash in bar 2
              const openNow = b2 && inBar === (waltz ? 0 : 1);
              hitDrum(openNow ? "hatOpen" : (inBar % 2 === 0 ? "hat2" : "hat3"), t, openNow ? 0.34 : 0.32);
              if (inBar === 0 || (!waltz && inBar === 2)) hitDrum("hat2", swPos, 0.24);
              if (inBar === 0) hitDrum("kick1", t, 0.54);
              if (isChick) hitDrum("snare2", t, 0.44);
              if (b2 && inBar === (waltz ? 1 : 2)) hitDrum("kick1", swPos, 0.48);
              if (!b2 && inBar === 2) hitDrum("snare3", swPos, 0.36);
            } else if (pat === 2) {
              // 2. Melodic Jazz Toms breathing over steady foot hat & beat-1 ride
              if (inBar === 0) { hitDrum("ride", t, 0.26); hitDrum("kick2", t, 0.48); }
              if (waltz ? (inBar === 1 || inBar === 2) : isChick) hitDrum("hat2", t, 0.26);
              if (!b2) {
                if (inBar === 1) hitDrum("kitTomHi", swPos, 0.5);
                if (inBar === 2) hitDrum("kitTomLo", t, 0.52);
              } else {
                if (inBar === 0) hitDrum("kitTomHi", swPos, 0.48);
                if (inBar === 1) hitDrum("kitTomLo", swPos, 0.5);
                if (inBar === (waltz ? 2 : 2)) hitDrum("floor", t, 0.56);
                if (!waltz && inBar === 3) hitDrum("snare3", t, 0.38);
              }
            } else {
              // 3. Kick & Snare call-and-response (bar 1 snare call -> bar 2 kick & low-tom answer)
              hitDrum("ride", t, 0.25);
              if (isChick) hitDrum("hat2", t, 0.26);
              if (!b2) {
                if (inBar === 0) hitDrum("kick2", t, 0.46);
                if (inBar === 1) hitDrum("snare2", t, 0.46);
                if (inBar === 2) hitDrum("snare3", swPos, 0.42);
                if (!waltz && inBar === 3) hitDrum("snare2", t, 0.46);
              } else {
                if (inBar === 0) hitDrum("kick1", t, 0.54);
                if (inBar === 1) { hitDrum("kick1", swPos, 0.48); hitDrum("kitTomLo", t, 0.5); }
                if (inBar === 2) hitDrum("floor", t, 0.54);
                if (!waltz && inBar === 3) hitDrum("snare3", swPos, 0.4);
              }
            }
          }
        }
      } else if (solo === "perc") {
        // Dedicated Acoustic Percussion Solo: woodblock, clave (rim), gentle bell, shaker, bongos, frame drum
        const PR = rnd(887 + take * 2113 + (seedBase % 99971));
        const nPhrases = Math.ceil(nBars / 2), percPhrases = [];
        for (let p = 0, prevP = -1; p < nPhrases; p++) { prevP = pickNoRepeat(4, prevP, PR); percPhrases.push(prevP); }
        const waltz = song.beats === 3;
        for (let bar = 0; bar < nBars; bar++) {
          const pat = percPhrases[Math.floor(bar / 2)], b2 = bar % 2 === 1;
          for (let inBar = 0; inBar < song.beats; inBar++) {
            const bt = bar * song.beats + inBar;
            if (!inR(bt)) continue;
            const t = t0 + bt * spb;
            const off = t + 0.5 * spb;
            // Steady grounded shaker + warm beat-1 frame drum pulse
            hitDrum("shake1", t, inBar === 0 ? 0.28 : 0.22);
            hitDrum("shake2", off, 0.2);
            if (inBar === 0) hitDrum("floor", t, 0.5);
            if (pat === 0) {
              // 0. Woodblock & Clave Afro-Latin groove
              if (!b2) {
                if (inBar === 0) { hitDrum("rim", t, 0.44); hitDrum("wood", off, 0.42); }
                if (inBar === 1) hitDrum("rim", off, 0.44);
                if (inBar === 2) hitDrum("wood", t, 0.46);
                if (!waltz && inBar === 3) hitDrum("rim", t, 0.44);
              } else {
                if (inBar === 0) hitDrum("rim", off, 0.42);
                if (inBar === 1) hitDrum("wood", t, 0.46);
                if (inBar === 2) { hitDrum("rim", t, 0.44); hitDrum("wood", off, 0.4); }
                if (!waltz && inBar === 3) hitDrum("wood", t, 0.44);
              }
            } else if (pat === 1) {
              // 1. Bongo melody break (warm breathing call & descending answer)
              if (!b2) {
                if (inBar === 0) hitDrum("tomHi", off, 0.5);
                if (inBar === 1) { hitDrum("tomLo", t, 0.52); hitDrum("tomHi", off, 0.46); }
                if (inBar === 2) hitDrum("tomLo", t, 0.54);
              } else {
                if (inBar === 0) hitDrum("tomHi", t, 0.52);
                if (inBar === 1) hitDrum("tomHi", off, 0.5);
                if (inBar === 2) { hitDrum("tomLo", t, 0.52); hitDrum("floor", off, 0.48); }
                if (!waltz && inBar === 3) hitDrum("tomLo", t, 0.48);
              }
            } else if (pat === 2) {
              // 2. Gentle Bell & Woodblock syncopation
              if (!b2) {
                if (inBar === 0) hitDrum("bell", t, 0.38);
                if (inBar === 1) hitDrum("wood", off, 0.44);
                if (inBar === 2) hitDrum("rim", t, 0.38);
                if (!waltz && inBar === 3) hitDrum("wood", t, 0.42);
              } else {
                if (inBar === 0) hitDrum("wood", t, 0.42);
                if (inBar === 1) hitDrum("bell", off, 0.36);
                if (inBar === 2) { hitDrum("wood", t, 0.44); hitDrum("rim", off, 0.38); }
                if (!waltz && inBar === 3) hitDrum("floor", off, 0.46);
              }
            } else {
              // 3. Hand-Percussion call-and-response (woodblock/clave -> bongo/frame + bell accent)
              if (!b2) {
                if (inBar === 0) hitDrum("wood", t, 0.46);
                if (inBar === 1) { hitDrum("rim", t, 0.44); hitDrum("wood", off, 0.42); }
                if (inBar === 2) hitDrum("rim", off, 0.42);
              } else {
                if (inBar === 0) hitDrum("bell", t, 0.36);
                if (inBar === 1) { hitDrum("tomHi", t, 0.5); hitDrum("tomLo", off, 0.52); }
                if (inBar === 2) hitDrum("floor", t, 0.52);
                if (!waltz && inBar === 3) hitDrum("tomLo", t, 0.48);
              }
            }
          }
        }
      } else if (song.drums === "bossa") {
        // 4/4 Bossa Nova: warm bass-drum surdo heartbeat + authentic clave rim pattern + crisp continuous shakers
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb;
          if (inBar === 0 || inBar === 2) hitDrum("kick2", t, 0.55);
          if (inBar === 1 || inBar === 3) hitDrum("kick2", t + 0.5 * spb, 0.28);
          hitDrum("shake1", t, 0.32); hitDrum("shake2", t + 0.5 * spb, 0.26);
          const clave = bar % 2 === 0 ? [0, 1.5, 3] : [0.5, 2];
          for (const c of clave) if (Math.floor(c) === inBar) hitDrum("rim", t + (c - inBar) * spb, 0.36);
          if (inBar === 3 && bar % 2 === 1) hitDrum("tamb", t + 0.5 * spb, 0.28);
        }
      } else if (song.drums === "highlife") {
        // West African highlife: an iron bell in a pattern of two bars, hand drums that answer each other, shakers, a soft deep drum
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb, at = (list, name, vol) => { for (const c of list) if (Math.floor(c) === inBar) hitDrum(name, t + (c - inBar) * spb, vol); };
          at([0, 2], "kick2", 0.5); at([1.5, 3.5], "kick2", 0.2);
          at(bar % 2 === 0 ? [0, 1, 2.5, 3.5] : [1, 2, 3], "bell", 0.2);
          at([1, 3], "tomHi", 0.34); at([2.5], "tomHi", 0.22); at([3.5], "tomLo", 0.42); if (bar % 2) at([1.5, 2], "tomLo", 0.3);
          if (bar % 4 === 3) at([3, 3.25, 3.75], "tomHi", 0.36);
          hitDrum("shake1", t, 0.28); hitDrum("shake2", t + 0.5 * spb, 0.24);
        }
      } else if (song.drums === "square") {
        // a dance on a town square: a soft deep drum on one and three, a brush and a tambourine on two and four, light strokes between, a small roll into every fifth bar
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb, at = (list, name, vol) => { for (const c of list) if (Math.floor(c) === inBar) hitDrum(name, t + (c - inBar) * spb, vol); };
          at([0, 2], "kick2", 0.52); at([1, 3], "snare3", 0.3); at([1, 3], "tamb", 0.24); at([0.5, 1.5, 2.5, 3.5], "shake2", 0.26); at([0, 1, 2, 3], "shake1", 0.16); if (bar % 2) at([2.5], "rim", 0.24);
          if (bar % 4 === 3) at([3, 3.25, 3.5, 3.75], "tomHi", 0.28);
        }
      } else if (song.drums === "tabor") {
        // a court dance: the deep side of a tabor on one and three, light sticks between, finger cymbals, a roll at the end of each four bars
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb;
          if (inBar === 0) hitDrum("floor", t, 0.6); if (inBar === 2) hitDrum("floor", t, 0.42);
          hitDrum("tomLo", t + 0.5 * spb, inBar % 2 ? 0.3 : 0.2); if (inBar % 2) hitDrum("tomLo", t, 0.36); if (inBar === 1) hitDrum("tomLo", t + 0.75 * spb, 0.22);
          if (inBar % 2) hitDrum("tamb", t, 0.24); if (inBar === 0 && bar % 2 === 0) hitDrum("bell", t, 0.13);
          if (inBar === 3 && bar % 4 === 3) { hitDrum("tomLo", t + 0.25 * spb, 0.3); hitDrum("tomLo", t + 0.75 * spb, 0.42); }
        }
      } else if (song.drums === "salsa") {
        // salsa: the claves (three, then two), congas with two open strokes at the end of each bar, a bell, shakers in eighths, a roll into every fifth bar
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb, at = (list, name, vol) => { for (const c of list) if (Math.floor(c) === inBar) hitDrum(name, t + (c - inBar) * spb, vol); };
          at(bar % 2 ? [1, 2] : [0, 1.5, 3], "rim", 0.46); at([3, 3.5], "tomHi", 0.46); at([1], "tomHi", 0.24); at(bar % 2 ? [1.5, 2] : [], "tomLo", 0.38); at([0, 2], "tomLo", 0.14);
          at([0, 1, 2, 3], "bell", 0.15); at([1.5, 2.5, 3.5], "bell", 0.08); hitDrum("shake1", t, 0.26); hitDrum("shake2", t + 0.5 * spb, 0.18); at([0], "kick2", 0.36); at([1.5, 3], "kick2", 0.26);
          if (bar % 4 === 3) at([2.5, 3, 3.25, 3.5, 3.75], "kitTomHi", 0.3); if (bar % 4 === 0) at([0], "hatOpen", 0.26);
        }
      } else if (song.drums === "calypso") {
        // an island dance: a soft deep drum on every beat, shakers in fours, a bell off the beat, hand drums that push into the next bar
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb, at = (list, name, vol) => { for (const c of list) if (Math.floor(c) === inBar) hitDrum(name, t + (c - inBar) * spb, vol); };
          hitDrum("kick2", t, inBar % 2 ? 0.34 : 0.5); hitDrum("shake1", t, 0.2); hitDrum("shake2", t + 0.5 * spb, 0.3); hitDrum("shake2", t + 0.75 * spb, 0.16);
          at([0.5, 1.5, 2.5, 3.5], "bell", 0.12); at([0.75, 1.5, 2.75, 3.5], "tomHi", 0.3); at([1, 3], "rim", 0.28); at(bar % 2 ? [3.75] : [2.5], "tomLo", 0.4);
          if (bar % 4 === 3) at([3, 3.25, 3.5, 3.75], "tomHi", 0.3);
        }
      } else if (song.drums === "bossa3") {
        for (let b = 0; b < nBars * 3; b++) if (inR(b)) {
          const inBar = b % 3, t = t0 + b * spb;
          if (inBar === 0) hitDrum("kick2", t, 0.45);
          hitDrum("shake1", t, 0.28); hitDrum("shake2", t + 0.5 * spb, 0.22);
          if (inBar === 1) hitDrum("rim", t + 0.5 * spb, 0.3);
          if (inBar === 2) hitDrum("snare3", t, 0.32);
        }
      } else if (song.drums === "bodhran") {
        // an Irish hand drum: a deep stroke on one, light double strokes with the other end of the stick, a shaker
        for (let b = 0; b < nBars * 3; b++) if (inR(b)) {
          const bar = Math.floor(b / 3), inBar = b % 3, t = t0 + b * spb;
          if (inBar === 0) hitDrum("floor", t, 0.62);
          else hitDrum("tomLo", t, inBar === 1 ? 0.3 : 0.4);
          hitDrum("tomLo", t + (0.5 + swAmt) * spb, inBar === 2 ? 0.34 : 0.2);
          if (inBar === 2 && bar % 4 === 3) { hitDrum("floor", t + 0.33 * spb, 0.34); hitDrum("floor", t + 0.66 * spb, 0.42); }
          hitDrum("shake1", t, inBar === 0 ? 0.16 : 0.26);
          if (inBar > 0) hitDrum("shake2", t + (0.5 + swAmt) * spb, 0.16);
        }
      } else if (song.drums === "rootbeer") {
        // Root Beer boom-bap: punchy Kick (1, 2-and/e, 3-and), crispy Crack snare (2 & 4), swung hats & shaker
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const inBar = b % 4, t = t0 + b * spb;
          if (inBar === 0) hitPop("rootbeer", 0, t, 0.72);
          if (inBar === 1) { hitPop("rootbeer", 2, t, 0.68); hitPop("rootbeer", 0, t + 0.75 * spb, 0.45); }
          if (inBar === 2) hitPop("rootbeer", 0, t + 0.5 * spb, 0.65);
          if (inBar === 3) hitPop("rootbeer", 2, t, 0.68);
          hitPop("rootbeer", 4, t, 0.42);
          hitPop("rootbeer", 4, t + (0.5 + swAmt) * spb, 0.3);
          if (inBar === 1 || inBar === 3) hitPop("rootbeer", 11, t, 0.34);
        }
      } else if (song.drums === "grape") {
        // Grape lofi hip-hop: warm Bump kick, Dusty snare + Brush/Vinyl texture
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const bar = Math.floor(b / 4), inBar = b % 4, t = t0 + b * spb;
          if (inBar === 0) { hitPop("grape", 0, t, 0.68); if (bar % 2 === 0) hitPop("grape", 7, t, 0.25); }
          if (inBar === 1) { hitPop("grape", 2, t, 0.62); hitPop("grape", 0, t + 0.75 * spb, 0.42); }
          if (inBar === 2) hitPop("grape", 0, t + 0.5 * spb, 0.58);
          if (inBar === 3) { hitPop("grape", 2, t, 0.62); hitPop("grape", 6, t + 0.75 * spb, 0.28); }
          hitPop("grape", 4, t, 0.36); hitPop("grape", 11, t + (0.5 + swAmt) * spb, 0.28);
        }
      } else if (song.drums === "blues") {
        // Gospel Jazz-Blues shuffle: driving ride spang-a-lang, crisp snare2/3 backbeat, chick hat on 2 & 4, kick
        for (let b = 0; b < nBars * 4; b++) if (inR(b)) {
          const inBar = b % 4, t = t0 + b * spb;
          hitDrum("kick1", t, inBar === 0 || inBar === 2 ? 0.55 : 0.32);
          hitDrum("ride", t, 0.36);
          if (inBar % 2 === 1) {
            hitDrum("ride", t + (0.5 + 1 / 6) * spb, 0.28);
            hitDrum("hat3", t, 0.34);
            hitDrum("snare2", t, 0.42);
            if (inBar === 3) hitDrum("tamb", t, 0.3);
          }
        }
      } else {
        // Brushed Jazz (default 4/4 & 3/4): Boba's Brush snare (`snare3`), Ride cymbal, feathered Kick (`kick2`)
        for (let bt = 0; bt < nBars * song.beats; bt++) if (inR(bt)) {
          const t = t0 + bt * spb, inBar = bt % song.beats;
          hitDrum("snare3", t, inBar === 0 ? 0.22 : 0.38);
          hitDrum("ride", t, 0.26);
          if (song.beats === 4 ? inBar % 2 === 1 : inBar === 2) hitDrum("ride", t + (0.5 + 1 / 6) * spb, 0.22);
          if (song.beats === 4 ? inBar % 2 === 1 : inBar > 0) hitDrum("hat2", t, 0.22);
          hitDrum("kick2", t, inBar === 0 ? 0.48 : 0.25);
        }
      }
    }
    return total;
  }

  function soloFor(take = 0, beat = true, seed = 0) {
    if (take <= 0) return "melody";
    const pool = beat ? ["melody", "bass", "drums", "perc", "accent"] : ["melody", "bass", "accent"];
    let prev = "melody";
    const salt = ((seed >>> 0) % 1000003);
    for (let t = 1; t <= take; t++) {
      const avail = pool.filter((x) => x !== prev);
      prev = avail[Math.floor(rnd(991 + t * 3571 + salt)() * avail.length)];
    }
    return prev;
  }

  const made = {};
  function render(id, { take = 0, sampleRate = 48000, beat = true, engine = "boba", solo = "auto", seed = 0, gentle = false } = {}) {
    const k = [id, take, sampleRate, beat, engine, solo, seed].join("|");
    return (made[k] ??= (async () => {
      const [kits, pack] = await Promise.all([
        engine === "vcsl" ? Promise.resolve(null) : prepare(sampleRate),
        engine === "vcsl" ? preparePack(sampleRate) : Promise.resolve(null),
      ]);
      const song = SONGS[id], spb = 60 / song.bpm, beats = barsOf(song).length * song.beats, len = beats * spb;
      const N = Math.ceil(len * sampleRate), out = [new Float32Array(N), new Float32Array(N)], PRE = 0.6, TAIL = 3.2;
      const Off = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const starts = [];
      for (let b = 0; b < beats; b += song.beats) starts.push(b);
      const few = gentle ? 1 : 4;                                       // gentle (a TV, while the lesson plays): a bar at a time, with room for the picture between
      for (let i = 0; i < starts.length; i += few) {
        if (gentle) await new Promise((ok) => setTimeout(ok, 120));
        const chunk = await Promise.all(starts.slice(i, i + few).map(async (b) => {
          const c = new Off(2, Math.ceil((song.beats * spb + PRE + TAIL) * sampleRate), sampleRate);
          schedule(c, c.destination, id, PRE - b * spb, { take, beat, engine, solo, seed, kits, pack, range: [b, b + song.beats] });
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
      // the acoustic pack plays about 3 dB softer than the Boba synth: lift it so his 8% lesson volume sounds the same
      if (engine === "vcsl") for (const o of out) for (let j = 0; j < o.length; j++) o[j] *= 1.4;
      return { sampleRate, channels: out, duration: len };
    })());
  }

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

  root.LessonMusic = { SONGS, prepare, preparePack, soloFor, schedule, loopLength, improvise, render, mix };
})(typeof window !== "undefined" ? window : globalThis);
