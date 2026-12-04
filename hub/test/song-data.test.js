// Animated songs: the data rules (a bad file never breaks the page), the beat finder, the word timing lookups,
// the library checks, and the trip checklist's true small size for a song.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanPlayer, playable, beatList, beatAt, sectionsFor, sectionIndexAt, timedLines, lineIndexAt, litWords, wordsOf,
  linesFromTaps, splitLines, clock, SCENES, CAMERAS, MOVES,
} from "../public/js/song-data.js";
import { detectBeats } from "../public/js/song-beats.js";
import { validateLibrary, prepareForSave } from "../public/js/watch-content.js";
import { watchRows, itemFiles, sizeOf, rowLine } from "../public/js/trip.js";

const good = () => ({
  color: "#FFB23F", bpm: 95, offset: 0.6, duration: 81.2, beats: [0.6, 1.2, 1.8, 2.4, 3.0],
  sections: [{ at: 10, scene: "meadow", camera: "close" }, { at: 0, scene: "stage", camera: "wide", color: "#112233" }],
  lines: [{ at: 4, text: "  Second   line ", times: [4, 4.5] }, { text: "Not timed yet" }],
  characters: [{ slug: "priest-idle", move: "bounce", x: -2 }, { slug: "child-idle" }],
});

test("a good player is kept (tidied), sections sorted", () => {
  const { player, notes } = cleanPlayer(good());
  assert.deepEqual(notes, []);
  assert.equal(player.color, "#ffb23f");
  assert.deepEqual(player.sections.map((s) => s.at), [0, 10]);
  assert.equal(player.sections[0].color, "#112233");
  assert.deepEqual(player.lines, [{ text: "Second line", at: 4, times: [4, 4.5] }, { text: "Not timed yet" }]);
  assert.deepEqual(player.characters, [{ slug: "priest-idle", move: "bounce", x: -2 }, { slug: "child-idle", move: "hop" }]);
  assert.ok(playable(player));
});

test("bad files are ignored, never thrown at the page", () => {
  for (const bad of [null, undefined, 5, "x", [], true, () => 1]) assert.equal(cleanPlayer(bad), null);
  assert.equal(playable(cleanPlayer({}).player), false, "an empty player is kept for the Studio but isn't playable");
  const junk = cleanPlayer({
    color: "red", bpm: 9000, beats: [3, 2, 1, "x"], duration: -5, audio: "javascript:alert(1)",
    sections: [null, { at: "soon" }, { at: 5, scene: "volcano", camera: "up" }, 7],
    lines: [null, { at: 1 }, { text: "ok", at: "x" }, { text: "words here", at: 3, times: [1, 2] }, { text: 5 }, { text: "late", at: 9, times: [3] }],
    characters: [{ slug: "../etc/passwd" }, { slug: "UPPER" }, { slug: "ok-one", move: "moonwalk", x: 999 }, { slug: "ok-one" }, 3],
  });
  const p = junk.player;
  assert.equal(p.color, "#ffd27a");
  assert.equal(p.bpm, undefined, "a silly tempo is dropped");
  assert.equal(p.beats, undefined, "out-of-order beats are dropped");
  assert.equal(p.audio, undefined);
  assert.equal(p.duration, undefined);
  assert.deepEqual(p.sections, [{ at: 5, scene: "stage", camera: "wide" }], "unknown scene and camera fall back");
  assert.deepEqual(p.lines, [{ text: "ok" }, { text: "words here", at: 3 }, { text: "late", at: 9 }], "bad word times are dropped, the line stays");
  assert.deepEqual(p.characters, [{ slug: "ok-one", move: "hop" }], "slugs are checked, duplicates and far-off positions dropped");
  assert.ok(junk.notes.length > 0);
  assert.ok(!playable(p));
});

test("it never throws on strange input", () => {
  const weird = [{ lines: "text" }, { lines: [[], {}] }, { characters: "a" }, { sections: { at: 1 } }, { beats: "1,2" }, { bpm: NaN }, { lines: [{ text: "a", at: 1, times: "x" }] }, Object.create(null), { get color() { throw new Error("boom"); } }];
  for (const w of weird) assert.doesNotThrow(() => cleanPlayer(w));
  assert.equal(cleanPlayer({ get color() { throw new Error("boom"); } }), null);
});

test("the beat grid: found beats, or bpm and offset; where t is in the beat", () => {
  const bpm = { bpm: 120, offset: 0.25, duration: 5 };
  const beats = beatList(bpm);
  assert.deepEqual(beats.slice(0, 3), [0.25, 0.75, 1.25]);
  assert.deepEqual(beatList({ beats: [1, 2, 3, 4] }), [1, 2, 3, 4]);
  assert.deepEqual(beatAt(beats, 0.75), { n: 1, frac: 0, len: 0.5 });
  const mid = beatAt(beats, 1.0);
  assert.equal(mid.n, 1); assert.ok(Math.abs(mid.frac - 0.5) < 1e-9);
  const before = beatAt(beats, 0.0);
  assert.equal(before.n, -1); assert.ok(before.frac > 0 && before.frac < 1);
  assert.equal(beatAt(beats, 999).n, beats.length - 1, "after the last beat it keeps counting from it");
  assert.equal(beatAt(beats, 999).frac, 1);
  assert.equal(beatAt([], 3).n, -1);
});

test("sections: given ones (starting at 0), or one every 16 beats, rotating", () => {
  const beats = Array.from({ length: 40 }, (_, i) => i * 0.5);
  const auto = sectionsFor({ bpm: 120, offset: 0 }, beats);
  assert.deepEqual(auto.map((s) => s.at), [0, 8, 16]);
  assert.ok(auto.every((s) => SCENES.includes(s.scene) && CAMERAS.includes(s.camera)));
  assert.notEqual(auto[0].scene, auto[1].scene);
  const given = sectionsFor({ sections: [{ at: 5, scene: "night", camera: "high" }] }, beats);
  assert.equal(given[0].at, 0, "a section is always there at 0");
  assert.equal(sectionIndexAt(given, 4.9), 0);
  assert.equal(sectionIndexAt(given, 5), 1);
});

test("words: which line is sung, which words are lit, untimed lines never show", () => {
  const lines = timedLines([{ text: "c", at: 9 }, { text: "no time" }, { text: "a one two", at: 1, times: [1, 2, 3] }, { text: "b", at: 5 }]);
  assert.deepEqual(lines.map((l) => l.text), ["a one two", "b", "c"], "sorted by time, untimed left out");
  assert.equal(lineIndexAt(lines, 0.5), -1);
  assert.equal(lineIndexAt(lines, 1), 0);
  assert.equal(lineIndexAt(lines, 5.2), 1);
  assert.equal(lineIndexAt(lines, 9.5), 2);
  assert.equal(lineIndexAt(lines, 30), -1, "the last line doesn't hang on forever");
  assert.equal(litWords(lines[0], 0.9), 0);
  assert.equal(litWords(lines[0], 2.1), 2);
  assert.equal(litWords(lines[0], 99), 3);
  assert.equal(litWords(lines[1], 5.1), 1, "no word times: the whole line lights at once");
  assert.equal(litWords(lines[1], 4), 0);
  assert.deepEqual(wordsOf("  Do not   lie! "), ["Do", "not", "lie!"]);
  assert.equal(lineIndexAt(undefined, 3), -1);
});

test("pasted words and tap times: timing survives fixing a typo", () => {
  assert.deepEqual(splitLines("a  b\n\n  c \r\nd"), ["a b", "c", "d"]);
  const first = linesFromTaps("one\ntwo\nthree", [1.23456, 2.5]);
  assert.deepEqual(first, [{ text: "one", at: 1.235 }, { text: "two", at: 2.5 }, { text: "three" }]);
  const fixed = linesFromTaps("one\ntwoo\nthree", [], first);
  assert.deepEqual(fixed, [{ text: "one", at: 1.235 }, { text: "twoo" }, { text: "three" }], "an unchanged line keeps its time; a changed one is untimed");
  assert.equal(clock(65.9), "1:05");
});

test("beat finder: a synthetic click track comes out on the beat, without drifting", () => {
  const rate = 11025;
  for (const [bpm, offset] of [[117.3, 0.31], [96, 0.0], [128, 0.5]]) {
    const len = 45, pcm = new Float32Array(rate * len);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
    for (let i = 0; i < pcm.length; i++) pcm[i] = rnd() * 0.02; // a little noise
    const step = 60 / bpm;
    for (let t = offset; t < len; t += step) for (let k = 0; k < 400; k++) pcm[Math.floor(t * rate) + k] += 0.8 * Math.sin(k * 0.6) * Math.exp(-k / 90);
    const r = detectBeats(pcm, rate);
    assert.ok(Math.abs(r.bpm - bpm) < 0.5, `${bpm} BPM found as ${r.bpm}`);
    assert.ok(Math.abs(r.duration - len) < 0.01);
    // every found beat is near a real click, to the end of the song (a drifting grid would miss late ones)
    const worst = Math.max(...r.beats.map((b) => { const k = Math.round((b - offset) / step); return Math.abs(b - (offset + k * step)); }));
    assert.ok(worst < 0.04, `${bpm} BPM: worst beat ${Math.round(worst * 1000)} ms off`);
    assert.ok(r.beats.length >= Math.floor((len - offset) / step) - 1);
    const mid = beatAt(r.beats, offset + step * 20);
    assert.ok(mid.frac < 0.1 || mid.frac > 0.9 || mid.n >= 19, "a click lands at the start of a beat");
  }
  assert.deepEqual(detectBeats(new Float32Array(100), rate).beats, [], "a too-short sound has no beats and no crash");
});

const song = (extra = {}) => ({ id: "s1", title: "S1", video: "media/files/a.mp4", poster: "media/p.png", date: "2026-01-01", downloads: [{ kind: "🎧 Song (audio)", label: "S1", url: "media/audio/s1.mp3" }], ...extra });
const lib = (songs) => ({ courses: [], lessons: [], albums: [{ id: "al", title: "Songs", emoji: "🎵", items: songs.map((s) => s.id) }], songs });

test("the library check: a bad player is a problem only when it can't be understood", () => {
  assert.deepEqual(validateLibrary(lib([song({ player: good() })])).errors, []);
  assert.match(validateLibrary(lib([song({ player: "yes" })])).errors.join(), /animated-song data isn't an object/);
  assert.match(validateLibrary(lib([song({ player: [1] })])).errors.join(), /isn't an object/);
  const noBeat = validateLibrary(lib([song({ player: { color: "#ffffff" } })]));
  assert.deepEqual(noBeat.errors, []);
  assert.match(noBeat.warnings.join(), /no beat yet/);
  const noAudio = validateLibrary(lib([song({ downloads: [], player: good() })]));
  assert.match(noAudio.warnings.join(), /needs a “🎧 Song \(audio\)” download/);
  const dropped = validateLibrary(lib([song({ player: { ...good(), beats: [3, 1, 2, 0] } })]));
  assert.match(dropped.warnings.join(), /out of order/);
  assert.deepEqual(validateLibrary(lib([song()])).errors, [], "songs without a player are untouched");
});

test("saving cleans the player; nothing usable left means no player", () => {
  const out = prepareForSave(lib([song({ player: { ...good(), lines: [{ text: "x", at: "bad" }, { text: "" }], junk: 1 } }), song({ id: "s2", player: 12 })]));
  assert.equal(out.songs[0].player.junk, undefined);
  assert.deepEqual(out.songs[0].player.lines, [{ text: "x" }]);
  assert.equal("player" in out.songs[1], false);
});

test("trip mode saves a song's audio instead of its video: the true, small size", () => {
  assert.deepEqual(itemFiles(song()), ["media/files/a.mp4", "media/p.png"], "no player: the video as before");
  assert.deepEqual(itemFiles(song({ player: good() })), ["media/audio/s1.mp3", "media/p.png"]);
  assert.deepEqual(itemFiles(song({ player: { color: "#ffffff" } })), ["media/files/a.mp4", "media/p.png"], "no beat yet: still a video");
  assert.deepEqual(itemFiles(song({ player: { ...good(), audio: "media/files/x.mp3" } })), ["media/files/x.mp3", "media/p.png"], "its own audio wins");
  const rows = watchRows(lib([song({ player: good() })]), "2026-07-10");
  assert.deepEqual(rows[0].files, ["/watch/media/audio/s1.mp3", "/watch/media/p.png"]);
  const sizes = { "audio/s1.mp3": 1_951_807, "p.png": 40_000, "files/a.mp4": 52_000_000 };
  assert.equal(rowLine(rows[0], sizes), "Songs · 1 song · 2 MB");
  assert.equal(sizeOf(rows[0].files, sizes).bytes, 1_991_807);
});

test("every kind of move, scene and camera the Studio offers is one the player knows", () => {
  assert.deepEqual(MOVES, ["hop", "sway", "bounce", "spin", "wave"]);
  assert.deepEqual(SCENES, ["stage", "meadow", "night", "sky"]);
});
