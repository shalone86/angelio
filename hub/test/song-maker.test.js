// The Song Maker (angelio.org/studio/songs/): the rules, saving, and a saved song showing up in the Songbook and on Watch & Sing.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import worker from "../worker/index.js";
import * as M from "../public/js/song-maker.js";
import { readMidi } from "../public/js/leadsheet.js";
import { HYMNS, DRAFTS, syllables } from "../../apps/belltower/public/js/hymns.js";
import { tokenOf, colorOf, semis, parseLine, LOW, HIGH } from "../../apps/belltower/public/js/notes.js";
import { buildTrack, shelfOf, SHELVES } from "../../apps/belltower/public/js/songbook.js";

const line = (who, tune, words) => { const s = words.split(" "); return { who, notes: tune.map(([d, b = 1], i) => ({ d, b, s: s[i] })) }; };
const song = (over = {}) => ({ id: "song-a", title: "Jesus Loves Us", bpm: 96, pads: [0, 1, 2, 4, 5], season: "", live: true,
  parts: [{ id: "c", name: "Chorus", lines: [line("echo", [[0], [2], [4, 2]], "Je- sus loves")] }, { id: "v", name: "Verse", lines: [line("call", [[4], [2]], "Who's there?"), line("answer", [[2], [0, 2]], "Je- sus!")] }, { id: "r", repeat: "c" }], ...over });

test("its notes are Bell Tower's notes", () => {
  for (let d = LOW; d <= HIGH; d++) { assert.equal(M.tokenOf(d), tokenOf(d)); assert.equal(M.colorOf(d), colorOf(d)); assert.equal(M.semis(d), semis(d)); }
  assert.deepEqual([M.LOW, M.HIGH], [LOW, HIGH]);
  for (const p of M.PRESETS) assert.ok(p.pads.length <= M.MAX_PADS);
});

test("words fall into syllables: hyphens he types, then what he taught it, then a guess", () => {
  const cut = (t, s) => M.toSyllables(t, s).join(" ");
  assert.equal(cut("Jesus teaches people"), "Je- sus teach- es peo- ple");
  assert.equal(cut("creation, loved by the nations"), "cre- a- tion, loved by the na- tions");
  assert.equal(cut("“Heaven!” he said", { heaven: "hea-ven" }), "“Hea- ven!” he said");
  assert.equal(cut("cre-a-ted", { created: "crea-ted" }), "cre- a- ted");
  assert.equal(cut("constructor - _ ok"), "con- struc- tor ok");
  const s = M.splitsFrom(HYMNS);
  assert.equal(s.jesus, "je-sus");
  const all = Object.entries(s), right = all.filter(([w, x]) => M.guessSplit(w).length === x.split("-").length).length;
  assert.ok(right / all.length > 0.94, `${right} of ${all.length}`);
});

test("words and notes in either order: words wait for notes, notes wait for words, holds and rests stay put", () => {
  let l = M.setWords(M.emptyLine(), ["Je-", "sus"]);
  assert.deepEqual(l.notes.map((n) => [n.d, n.s]), [["?", "Je-"], ["?", "sus"]]);
  l = M.setWords({ who: "echo", notes: [{ d: 0, b: 1, s: "" }, { d: 1, b: 1, s: "_" }, { d: null, b: 1, s: "_" }, { d: 2, b: 2, s: "" }] }, ["Je-", "sus", "lives"]);
  assert.deepEqual(l.notes.map((n) => [n.d, n.s]), [[0, "Je-"], [1, "_"], [null, "_"], [2, "sus"], ["?", "lives"]]);
  assert.equal(M.plainWords(l), "Jesus lives");
  l = M.setWords(l, ["Lord"]);
  assert.deepEqual(l.notes.map((n) => [n.d, n.s]), [[0, "Lord"], [1, "_"], [null, "_"], [2, ""]], "the tune is never lost while words change");
});

test("repeating a line: all of it, the tune with new words, the words with a new tune", () => {
  const l = { who: "echo", notes: [{ d: 0, b: 2, s: "Je-" }, { d: 1, b: 1, s: "_" }, { d: 2, b: 1, s: "sus" }] };
  assert.deepEqual(M.again(l), l); assert.notEqual(M.again(l).notes, l.notes);
  assert.deepEqual(M.again(l, "tune").notes, [{ d: 0, b: 2, s: "" }, { d: 1, b: 1, s: "_" }, { d: 2, b: 1, s: "" }]);
  assert.deepEqual(M.again(l, "words").notes, [{ d: "?", b: 1, s: "Je-" }, { d: "?", b: 1, s: "sus" }]);
});

test("pasting part of a line: both, only the tune, only the words", () => {
  const clip = [{ d: 0, b: 2, s: "Je-" }, { d: 4, b: 1, s: "sus" }], to = line("all", [[2], [2], [2]], "Go to Him");
  assert.deepEqual(M.paste(to, 1, clip).notes.map((n) => n.s), ["Go", "Je-", "sus", "to", "Him"]);
  assert.deepEqual(M.paste(to, 1, clip, "tune").notes, [{ d: 2, b: 1, s: "Go" }, { d: 0, b: 2, s: "to" }, { d: 4, b: 1, s: "Him" }]);
  assert.deepEqual(M.paste(to, 1, clip, "words").notes.map((n) => [n.d, n.s]), [[2, "Go"], [2, "Je-"], [2, "sus"]]);
  assert.deepEqual(M.paste(to, 3, clip, "words").notes.slice(3).map((n) => n.d), ["?", "?"]);
  assert.deepEqual(M.paste(to, 3, clip, "tune").notes.slice(3).map((n) => n.s), ["", ""]);
  assert.equal(to.notes.length, 3, "the line it came from isn't touched");
});

test("a song keeps to its few notes: what doesn't fit is found, and moved to the nearest", () => {
  const s = song({ pads: [0, 2, 4] });
  s.parts[0].lines[0].notes[1].d = 3;
  assert.equal(M.offPads(s), 1);
  assert.ok(M.problems(s).some((p) => /isn't in this song's notes/.test(p)));
  assert.equal(M.offPads(M.fitToPads(s)), 0);
  assert.equal(M.cleanSongs({ songs: [song({ pads: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6] })] }).songs[0].pads.length, M.MAX_PADS);
});

test("echo, leader and kids, and the chorus again, become a sing-along", () => {
  const h = M.toHymn(song());
  assert.deepEqual(h.lines.map((l) => l.turn), ["call", "echo", "call", "answer", "call", "echo"]);
  assert.deepEqual(h.lines.map((l) => l.label ?? ""), ["Chorus", "", "Verse", "", "Chorus", ""]);
  assert.deepEqual(h.lines[0], { n: "do mi sol:2", w: "Je- sus loves", turn: "call", label: "Chorus" });
  for (const l of h.lines) assert.equal(syllables(l).length, parseLine(l.n).length);
  assert.ok(buildTrack(h).totalSec > 3);
  const plain = M.toHymn(song({ season: "lent", parts: [{ id: "c", name: "", lines: [line("all", [[0], [2]], "Je- sus")] }] }));
  assert.equal(shelfOf(plain), "lent"); assert.ok(!plain.catechism);
  for (const sh of ["ours", "echo", ...M.SEASONS.map(([k]) => k).filter(Boolean)]) assert.ok(SHELVES.some((x) => x.id === sh), sh);
});

test("what's unfinished is named, and stops only a song on the site", () => {
  assert.deepEqual(M.problems(song()), []);
  const s = song({ title: " " });
  s.parts[0].lines[0].notes[0].d = "?"; s.parts[1].lines[0].notes[1].s = "";
  assert.deepEqual(M.problems(s), ["It needs a title.", "Chorus, line 1: 1 syllable has no note yet.", "Verse, line 1: 1 note has no word yet."]);
  assert.equal(M.validateSongs({ songs: [s] }).errors.length, 3);
  assert.equal(M.validateSongs({ songs: [{ ...s, live: false }] }).errors.length, 0);
  assert.deepEqual(M.problems(M.newSong()), ["It needs a title.", "It has no lines yet."]);
});

test("his own songs already in the Songbook open in the Song Maker and come out the same", () => {
  const tidy = (ls) => ls.map((l) => [parseLine(l.n), l.w, l.turn, l.label]);
  for (const h of [...HYMNS.filter((x) => x.catechism), ...DRAFTS]) {
    const s = M.fromHymn(h);
    assert.deepEqual(tidy(M.toHymn(s).lines), tidy(h.lines), h.id);
    assert.deepEqual(M.problems(s), [], h.id);
    assert.deepEqual(tidy(M.toHymn(M.cleanSongs({ songs: [s] }).songs[0]).lines), tidy(h.lines), `${h.id} after a save`);
  }
});

test("played live: tidied to half beats, a short wait stretches the note, a long one is a rest", () => {
  const got = M.tidyTaps([{ d: 0, at: 0.04, len: 0.8 }, { d: 2, at: 0.97, len: 0.3 }, { d: 4, at: 1.55, len: 1 }, { d: 0, at: 4.02, len: 2.1 }]);
  assert.deepEqual(got.map((n) => [n.d, n.b]), [[0, 1], [2, 0.5], [4, 1], [null, 1.5], [0, 2]]);
  assert.deepEqual(M.layTaps(line("echo", [["?"], ["?"]], "Je- sus"), M.tidyTaps([{ d: 0, at: 0, len: 1 }, { d: 2, at: 1, len: 1 }])).notes, [{ d: 0, b: 1, s: "Je-" }, { d: 2, b: 1, s: "sus" }]);
  assert.equal(M.keyToPad(60, [0, 2, 4]), 0); assert.equal(M.keyToPad(65, [0, 2, 4]), 2); assert.equal(M.keyToPad(76, [0, 2, 4]), 2, "an octave up is the same note");
});

test("MIDI: a song goes out with its words and comes back the same, in any key; echoes fold into one line", () => {
  const s = song({ parts: [{ id: "c", name: "Chorus", lines: [line("echo", [[4], [4], [5], [4]], "a b c d"), line("echo", [[4], [2], [1], [0]], "e f g h")] }] });
  const midi = readMidi(M.toMidi(s));
  assert.equal(midi.tempo, 96);
  const up = midi.tracks[0].notes.map(([p, t, l]) => [(p < 60 ? p + 12 : p) + 3, t, l]); // all in one octave, in E flat
  const { lines, moved } = M.linesFromMidi(up, midi.ppq, s.pads);
  assert.equal(moved, 0);
  assert.deepEqual(lines.map((l) => [l.who, l.notes.map((n) => n.d)]), [["echo", [4, 4, 5, 4]], ["echo", [4, 2, 1, 0]]]);
  const odd = M.linesFromMidi([[60, 0, 480], [62, 480, 480], [65, 960, 480], [64, 1440, 480], [60, 1920, 480]], 480, [0, 1, 2, 4, 5]);
  assert.equal(odd.moved, 1); assert.ok(odd.lines[0].notes.every((n) => [0, 1, 2, 4, 5].includes(n.d)));
  assert.deepEqual(M.linesFromMidi([], 480, [0, 1]), { lines: [], moved: 0 });
});

test("saving: the key, drafts kept private, finished songs public with their Watch & Sing card", async () => {
  const files = new Map(); let n = 0;
  const r2 = { get: async (k) => { const f = files.get(k); return f && { etag: f.etag, body: f.body, json: async () => JSON.parse(f.body), text: async () => f.body }; }, put: async (k, body) => { const etag = `e${++n}`; files.set(k, { body, etag }); return { etag }; } };
  const env = { ADMIN_KEY: "secret", WATCH_MEDIA: r2, CODES: { get: async () => null }, ASSETS: { fetch: async () => new Response("hub") } };
  const post = (doc, base, key = "secret") => worker.fetch(new Request(`https://angelio.org/api/admin/studio/songs?base=${base}`, { method: "POST", headers: { "x-admin-key": key }, body: JSON.stringify(doc) }), env);
  const pub = async () => (await worker.fetch(new Request("https://angelio.org/api/songs"), env)).json();
  assert.deepEqual(await pub(), { songs: [], cards: [] });
  assert.equal((await post({ songs: [] }, "app", "wrong")).status, 401);
  const r = await (await post({ songs: [song(), song({ id: "song-b", live: false, title: "" })], splits: { jesus: "je-sus" } }, "app")).json();
  assert.ok(r.ok, JSON.stringify(r));
  const { songs, cards } = await pub();
  assert.deepEqual(songs.map((s) => s.id), ["song-a"]);
  assert.equal(cards[0].title, "Jesus Loves Us"); assert.equal(cards[0].first, "Jesus loves"); assert.equal(cards[0].notes.length, 3);
  assert.equal((await post({ songs: [] }, "app")).status, 409, "another device saved in between");
  const bad = await post({ songs: [song({ title: "" })] }, r.version);
  assert.equal(bad.status, 400); assert.match((await bad.json()).errors[0], /needs a title/);
});

test("angelio.org/songs opens the Song Maker, and it can be put on a phone or computer", async () => {
  for (const p of ["/songs", "/songs/", "/song"]) {
    const r = await worker.fetch(new Request(`https://angelio.org${p}`), {});
    assert.equal(r.status, 302); assert.equal(r.headers.get("location"), "https://angelio.org/studio/songs/");
  }
  const dir = new URL("../public/studio/songs/", import.meta.url), m = JSON.parse(fs.readFileSync(new URL("manifest.webmanifest", dir), "utf8"));
  assert.equal(m.start_url, "/studio/songs/");
  for (const i of [...m.icons.map((x) => x.src), "apple-touch-icon.png"]) assert.ok(fs.existsSync(new URL(i, dir)), i);
});

test("chords: guessed from the tune, kept through edits and saving, moved to the song's key", () => {
  const l = M.suggestChords(line("all", [[0], [2], [4], [2], [3], [5], [3], [3], [4], [4], [1], [1], [0, 4]], "a b c d e f g h i j k l m"));
  assert.deepEqual(l.notes.map((n) => n.c ?? ""), ["C", "", "", "", "F", "", "", "", "G", "", "", "", "C"]);
  assert.deepEqual(M.again(l, "tune").notes.filter((n) => n.c).length, 4, "new words keep the chords");
  assert.equal(M.layTaps(l, l.notes.map(({ d }) => ({ d, b: 2, s: "" }))).notes[4].c, "F", "played again in time: still there");
  const doc = M.cleanSongs({ songs: [song({ key: "G", beats: 3, parts: [{ id: "c", name: "Chorus", lines: [{ who: "all", notes: [{ d: 0, b: 1, s: "a", c: "C" }, { d: 1, b: 1, s: "b", c: "<b>" }] }] }] })] });
  assert.equal(doc.songs[0].key, "G"); assert.equal(doc.songs[0].beats, 3);
  assert.deepEqual(doc.songs[0].parts[0].lines[0].notes.map((n) => n.c), ["C", undefined]);
  for (const k of M.KEYS) for (const c of M.CHORDS) assert.equal(M.chordFrom(M.chordIn(c, k), k), c, `${c} in ${k}`);
  assert.equal(M.chordIn("G", "D"), "A"); assert.equal(M.chordIn("F", "F"), "Bb"); assert.equal(M.chordIn("F/A", "G"), "C/E");
});

test("the lead sheet: words, chords and notes line up in the key; an echo is written once; a repeat is named", async () => {
  const s = song({ key: "D", parts: [
    { id: "c", name: "Chorus", lines: [{ who: "echo", notes: [{ d: 4, b: 1, s: "Je-", c: "C" }, { d: 4, b: 1, s: "sus" }, { d: 5, b: 1, s: "_", c: "F" }, { d: null, b: 1, s: "_" }] }] },
    { id: "v", name: "Verse", lines: [line("all", [[0], [1], [2, 2]], "loves you so")] }, { id: "r", repeat: "c" }] });
  const sheet = M.toLeadSheet(s), [ch, v, rep] = sheet.sheet.sections;
  assert.deepEqual([ch.name, v.name, rep.name, rep.repeat], ["Chorus", "Verse", "Chorus", true]);
  assert.equal(ch.lines[0].text, "Jesus"); assert.equal(ch.lines[0].note, "echo");
  assert.deepEqual(ch.lines[0].chords.map((c) => c.chord), ["D", "G"]);
  const mel = sheet.melodies.Chorus;
  assert.deepEqual(mel.map(([p]) => (p - 2) % 12), [7, 7, 9]); assert.deepEqual(mel.map(([, t]) => t), [0, 4, 8]);
  const { melodyAbc } = await import("../public/js/leadsheet.js");
  const abc = melodyAbc(mel, ch.lines, { key: "D" });
  assert.equal(abc.notes, abc.syllables); assert.match(abc.abc, /"D"/); assert.match(abc.abc, /"G"/); assert.match(abc.abc, /w: Je-sus _/);
  const env = { WATCH_MEDIA: { get: async () => ({ json: async () => ({ songs: [s, song({ id: "song-d", live: false })] }) }) }, CODES: { get: async () => null } };
  const get = (id) => worker.fetch(new Request(`https://angelio.org/api/leadsheet?id=${id}`), env);
  assert.equal((await (await get(s.id)).json()).key, "D");
  assert.equal((await get("song-d")).status, 404, "a draft stays private");
});
