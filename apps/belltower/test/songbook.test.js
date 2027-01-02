import { parseLine } from "../public/js/notes.js";
// Songbook tests: lyrical hymns filtered cleanly and monotonic beat-aligned note timelines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { singableHymns, buildTrack, noteWords, HOLD, VERSE_GAP, lineSpan, noteShape, staffY, STAFF, LOOKS, looksFor, bookShift, KEYS, ledgersAt, shelvesFor, shelfOf, markSung, lineEnds, savedLook, keepLook, lookOf, LOOK_KEY, KID_SOUNDS } from "../public/js/songbook.js";
import { cardOf } from "../public/js/song-card.js";
import { PACE } from "../public/js/chant-pace.js";
import { isSteady, voicesFor } from "../public/js/sung.js";
import { isKidKey } from "../public/js/kit/kids.js";
import { build, OUT } from "../../../tools/chant-pace.mjs";
import { readFileSync } from "node:fs";
import { HYMNS, languagesOf, syllables, versesOf } from "../public/js/hymns.js";

test("singableHymns includes lyrical hymns and excludes wordless chimes", () => {
  const list = singableHymns();
  assert.ok(list.length >= 6);
  assert.ok(!list.some((h) => h.id === "westminster"), "wordless chime is omitted from Songbook");
  for (const h of list) assert.ok(h.lines.some((l) => l.w || l.t), h.id);
});

test("buildTrack produces monotonic timestamps aligned to words for every hymn", () => {
  for (const h of singableHymns()) {
    const tr = buildTrack(h, 0.78);
    assert.ok(tr.totalSec > 3, `${h.id} duration`);
    assert.ok(tr.events.some((e) => e.isWordStart && e.text), `${h.id} has word labels`);
    for (let i = 1; i < tr.events.length; i++) {
      assert.ok(tr.events[i].t0 >= tr.events[i - 1].t0, `${h.id} monotonic`);
    }
  }
});

test("the Songbook shows the whole hymn, not its short part, and sings every verse", () => {
  const ids = singableHymns().map((h) => h.id);
  assert.ok(ids.includes("holy-full") && !ids.includes("holy"), "Holy, Holy, Holy: the whole hymn");
  assert.ok(ids.includes("silent-night") && !ids.includes("silent-night-start"));
  const h = singableHymns().find((x) => x.id === "holy-full");
  const tr = buildTrack(h, 0.78);
  assert.equal(tr.verses, 2, "two verses at most, for kids: the first and the last");
  assert.equal(tr.words.length, 8, "2 verses of 4 lines");
  const v2 = tr.events.find((e) => e.verse === 1);
  const end1 = tr.events.filter((e) => e.verse === 0).at(-1);
  assert.ok(v2.t0 - end1.t1 >= VERSE_GAP * tr.beatSec - 1e-9, "a breath between verses");
  const said = tr.events.filter((e) => e.isWordStart && e.verse === 1).map((e) => e.text).join(" ");
  assert.ok(said.startsWith("Holy, holy, holy! Lord God Almighty! All Thy works shall praise Thy Name,"), said);
});

test("a hymn with no other language sings English, and an unknown language falls back to it", () => {
  const h = singableHymns().find((x) => x.id === "joyful");
  assert.equal(buildTrack(h, 0.78, "cu").events.length, buildTrack(h, 0.78).events.length);
});

test("Christ Is Risen: the Songbook sings the 1906 troparion after its first and last psalm verses, in Slavonic, the bells keep theirs", () => {
  const ids = singableHymns().map((h) => h.id);
  assert.ok(ids.includes("christ-risen-1906") && !ids.includes("christ-risen"));
  const h = singableHymns().find((x) => x.id === "christ-risen-1906");
  assert.deepEqual(languagesOf(h), ["cu"], "Slavonic only (his pick, Jan 1, 2027)");
  const cu = buildTrack(h, 0.78, "cu");
  assert.equal(cu.verses, 2);
  const words = cu.events.filter((e) => e.isWordStart).map((e) => e.text).join(" ");
  assert.ok(words.startsWith("Da voskrisnit Boh, i rastočatsja vrazi jeho,"), words);
  assert.equal(words.split("Christos voskrese iz mertvych,").length - 1, 2);
  assert.ok(words.endsWith("voskrese iz mertvych, smertiju smerť poprav, i suščim vo hrobich život darovav."), words);
  assert.ok(cu.words.flat().some((w) => w.text === "v oň."), "two words on one note show with their space");
  const trop = (v) => cu.events.filter((e) => e.verse === v && e.line % cu.perVerse >= 2).map((e) => e.d);
  assert.deepEqual(trop(1), trop(0));
});

test("free chants go in the rhythm of speech, unless their recording was sung to a steady beat; hymns keep their beats", () => {
  assert.equal(readFileSync(OUT, "utf8"), build(), "out of date: run node tools/chant-pace.mjs");
  for (const [id, langs] of Object.entries(PACE)) for (const [lang, rows] of Object.entries(langs)) {
    const h = HYMNS.find((x) => x.id === id), lines = versesOf(h, lang).flat();
    assert.deepEqual(rows.map((r) => r.length), lines.map((l) => parseLine(l.n).length + 1), `${id} (${lang}): run node tools/chant-pace.mjs`);
    const said = buildTrack(h, 0.5, lang), steady = buildTrack(h, 0.5, lang, { steady: true });
    assert.ok(said.free && !steady.free && Math.abs(said.totalSec - 2 * rows.flat().reduce((a, b) => a + b, 0) - VERSE_GAP * said.beatSec * (said.verses - 1)) < 0.01, id);
    assert.deepEqual(said.events.map((e) => [e.d, e.beats, e.text]), steady.events.map((e) => [e.d, e.beats, e.text]), "the same notes and words");
  }
  const god = buildTrack(HYMNS.find((h) => h.id === "trisagion"), 1).events; // "Ho-ly Might-y": the strong syllables last longer
  assert.ok(god[4].t1 - god[4].t0 > god[5].t1 - god[5].t0 && god[6].t1 - god[6].t0 > god[4].t1 - god[4].t0);
  assert.ok(!buildTrack(HYMNS.find((h) => h.id === "blessed-are-you"), 1, "cu").free && !buildTrack(HYMNS.find((h) => h.id === "holy-god"), 1).free);
  assert.ok(isSteady({ saved: "2026-12-31T00:00:00.000Z" }) && !isSteady({ saved: "2027-01-02T00:00:00.000Z" }) && !isSteady(null));
});

test("Boh predvičnyj: the 1958 carol at Christmas, line 1 then lines 2 to 4 twice, verses 1 and 10, in its own language only", () => {
  const h = singableHymns().find((x) => x.id === "boh-predvicnyj");
  assert.ok(h && h.seasons.includes("christmas") && h.carol);
  assert.deepEqual(languagesOf(h), ["cu"], "one language, so no language pills");
  const tr = buildTrack(h, 0.78, "cu");
  assert.equal(tr.verses, 2);
  assert.equal(tr.words.length, 14, "2 verses of 7 lines");
  const lines = tr.words.map((ws) => ws.map((w) => w.text).join(" "));
  assert.deepEqual(lines.slice(0, 7), [
    "Boh predvičny narodilsja,", "Prijsol dnes so nebes,", "Aby spas lud svoj ves,", "I utišilsja.",
    "Prijsol dnes so nebes,", "Aby spas lud svoj ves,", "I utišilsja.",
  ]);
  assert.equal(lines[7], "Slava Bohu zaspivajme;");
  assert.equal(lines.at(-1), "Poklon otdajmo.");
});

test("repeat a line: every line of every hymn, in every language, has its own stretch of the track", () => {
  for (const h of singableHymns()) {
    for (const lang of languagesOf(h)) {
      const tr = buildTrack(h, 0.65, lang);
      let end = 0;
      for (let li = 0; li < tr.words.length; li++) {
        const span = lineSpan(tr, li);
        assert.ok(span && span.t1 > span.t0, `${h.id} ${lang} line ${li}`);
        assert.ok(span.t0 >= end - 1e-9, `${h.id} ${lang} line ${li} starts after the line before`);
        end = span.t1;
      }
      assert.equal(lineSpan(tr, tr.words.length), null);
    }
  }
});

test("the staff looks: note shapes follow the beats, and every note of every hymn fits on the ribbon's staff", () => {
  assert.deepEqual(LOOKS.map((l) => l.id), ["colors", "names", "staff", "ink", "book"], "easiest first");
  assert.deepEqual(noteShape(0.5), { open: false, stem: true, dot: false, flag: true }, "eighth");
  assert.deepEqual(noteShape(1), { open: false, stem: true, dot: false, flag: false }, "quarter");
  assert.deepEqual(noteShape(1.5), { open: false, stem: true, dot: true, flag: false }, "dotted quarter");
  assert.deepEqual(noteShape(2), { open: true, stem: true, dot: false, flag: false }, "half");
  assert.deepEqual(noteShape(3), { open: true, stem: true, dot: true, flag: false }, "dotted half");
  assert.deepEqual(noteShape(4), { open: true, stem: false, dot: false, flag: false }, "whole");
  assert.equal(staffY(2), STAFF.top + 8 * STAFF.step, "mi sits on the bottom line");
  assert.equal(staffY(0), STAFF.top + 10 * STAFF.step, "do sits on its ledger line under the staff");
  for (const h of singableHymns()) {
    for (const e of buildTrack(h, 0.78).events) {
      if (e.d == null) continue;
      const y = staffY(e.d);
      assert.ok(y >= 16 && y <= 134, `${h.id}: a note at ${y}px falls off the staff or onto the words`);
    }
  }
});

test("As in the book: only hymns whose printed key is known, and their notes still fit on the staff", () => {
  const withKey = singableHymns().filter((h) => h.key);
  assert.ok(withKey.length >= 15);
  for (const h of singableHymns()) {
    assert.equal(looksFor(h).some((l) => l.id === "book"), !!h.key, h.id);
    if (!h.key) { assert.equal(bookShift(h), null, h.id); continue; }
    assert.ok(KEYS[h.key], `${h.id}: key ${h.key}`);
    const m = bookShift(h);
    assert.ok(m.steps === KEYS[h.key].step || m.steps === KEYS[h.key].step - 7, h.id);
    assert.equal(m.semis - KEYS[h.key].semi, m.steps === KEYS[h.key].step ? 0 : -12, `${h.id}: sound and staff move together`);
    for (const e of buildTrack(h, 0.78).events) {
      if (e.d == null) continue;
      const y = staffY(e.d, m.steps);
      assert.ok(y >= 16 && y <= 134, `${h.id} in ${h.key}: a note at ${y}px falls off the staff or onto the words`);
    }
  }
  const tris = singableHymns().find((h) => h.id === "trisagion");
  assert.deepEqual(bookShift(tris).sharps, [8, 5], "D major: F sharp on the top line, C sharp in the third space");
  assert.deepEqual(ledgersAt(-2), [-2]);
  assert.deepEqual(ledgersAt(4), []);
});

test("each note shows its own part of the word: a dash when the word goes on, a line when the note is held", () => {
  assert.deepEqual(noteWords({ n: "do re mi fa sol", w: "Je- sus Lord _ God" }), ["Je-", "sus", "Lord", HOLD, "God"]);
  assert.deepEqual(noteWords({ n: "do re mi", w: "morn- _ ing" }), ["morn-", HOLD, "ing"]);
  assert.equal(noteWords({ n: "do", t: "A whole line" }), null);
  for (const h of singableHymns()) {
    const tr = buildTrack(h, 0.78);
    for (const e of tr.events) if (e.d != null && e.wordIdx >= 0 && tr.words[e.line][e.wordIdx].to !== Infinity) assert.ok(e.syl, `${h.id}: a note without its syllable`);
  }
});

test("the tones song names each tone over its first line, and nothing else has headings", () => {
  const h = singableHymns().find((x) => x.id === "god-is-the-lord-tones");
  const tr = buildTrack(h, 0.78, "cu");
  assert.deepEqual(tr.labels.filter(Boolean), ["Tone 2", "Tone 4", "Tone 5", "Tone 7", "Tone 8"]);
  tr.labels.forEach((l, i) => assert.equal(!!l, i % 2 === 0, `line ${i}`));
  assert.ok(buildTrack(singableHymns().find((x) => x.id === "joyful"), 0.78).labels.every((l) => l === ""));
});

test("the Liturgy, Catholic and spiritual shelves: the songs he asked for are here (Dec 24, 2026)", () => {
  const ids = singableHymns().map((h) => h.id);
  for (const id of ["our-father-tone", "god-is-the-lord-tones", "come-let-us-worship", "holy-lord-of-sabaoth", "we-praise-thee", "blessed-be-the-name", "many-years",
    "holy-god", "hail-holy-queen", "faith-of-our-fathers", "go-tell-it", "were-you-there", "lord-i-want", "jacobs-ladder", "amazing-grace"]) assert.ok(ids.includes(id), id);
  assert.equal(singableHymns().filter((h) => h.spiritual).length, 6);
});

test("songs just for fun (Jan 1, 2027): Christmas ones last on the Christmas shelf, nursery rhymes on their own, with their own kind", () => {
  const all = singableHymns(), fun = all.filter((h) => h.fun), on = (id) => fun.filter((h) => shelfOf(h) === id).map((h) => h.id);
  assert.deepEqual(on("christmas"), ["twelve-days", "jingle-bells", "deck-the-halls", "merry-christmas", "up-on-the-housetop", "jolly-old-st-nicholas"]);
  assert.deepEqual(on("fun"), ["twinkle", "row-your-boat", "old-macdonald", "baa-black-sheep", "london-bridge", "hickory-dickory"]);
  const carols = all.filter((h) => shelfOf(h) === "christmas");
  assert.ok(carols.slice(-6).every((h) => h.fun), "the carols come first");
  for (const h of fun) assert.equal(cardOf(h, shelfOf(h)).kind, "fun", h.id);
  for (const id of ["come-thou-fount", "simple-gifts", "wayfaring-stranger", "gather-at-the-river"]) assert.equal(shelfOf(all.find((h) => h.id === id)), "hymns", id);
});

test("a Catechism song is call and echo all the way: every leader line is sung back, word for word", () => {
  const songs = singableHymns().filter((h) => h.catechism);
  assert.deepEqual(songs.map((h) => h.id), ["who-are-the-saints", "sign-of-the-cross", "god-created-it-all"]);
  for (const h of songs) {
    const tr = buildTrack(h, 1);
    // An early word borrows its half beat from the line before, so each turn still adds up to whole bars.
    assert.equal(h.lines.flatMap((l) => parseLine(l.n)).reduce((a, n) => a + n.beats, 0) % 4, 0, h.id);
    assert.equal(tr.verses, 1, h.id);
    assert.deepEqual(tr.labels.filter(Boolean).sort(), ["Chorus", "Verse"], h.id);
    assert.equal(h.lines.length % 2, 0, h.id);
    for (let i = 0; i < h.lines.length; i += 2) {
      assert.deepEqual([tr.turns[i], tr.turns[i + 1]], ["call", "echo"], `${h.id} line ${i}`);
      assert.equal(h.lines[i].w, h.lines[i + 1].w, `${h.id} line ${i}`);
    }
  }
  assert.ok(buildTrack(singableHymns().find((x) => x.id === "joyful"), 1).turns.every((t) => t === ""));
});

test("the Songbook's sections: every song in exactly one, Christmas carols first in Advent and Christmas (Dec 24, 2026)", () => {
  for (const id of ["advent", "christmas", "lent", "holy-week", "easter", "pentecost", "ordinary"]) {
    const got = shelvesFor(id).flatMap((s) => s.hymns.map((h) => h.id));
    assert.deepEqual([...got].sort(), singableHymns().map((h) => h.id).sort(), id);
  }
  for (const id of ["advent", "christmas"]) assert.equal(shelvesFor(id)[0].id, "christmas");
  assert.equal(shelvesFor("easter")[0].id, "easter");
  assert.equal(shelvesFor("ordinary")[0].id, "echo");
  const carols = singableHymns().filter((h) => shelfOf(h) === "christmas").map((h) => h.id);
  for (const id of ["hark-herald", "adeste", "gloria-in-excelsis", "silent-night", "angels-heard", "joy-world-full", "first-noel", "away-manger", "little-town"]) assert.ok(carols.includes(id), id);
});

test("Silent Night and O Come, All Ye Faithful: every line has one syllable a note, to the very end", () => {
  for (const id of ["silent-night", "adeste"]) for (const l of versesOf(HYMNS.find((h) => h.id === id)).flat()) {
    assert.ok(l.w, `${id}: ${l.t}`);
    assert.equal(syllables(l).length, parseLine(l.n).filter((n) => n.d != null).length, l.w);
  }
});

test("the gold star: every line sung to its end, in any order; a line passed over keeps it back", () => {
  const track = buildTrack(HYMNS.find((h) => h.id === "silent-night")), ends = lineEnds(track), sung = new Set();
  assert.equal(ends.length, 8);
  for (let t = 0; t <= track.totalSec + 0.5; t += 1 / 60) markSung(sung, ends, t);
  assert.equal(sung.size, 8);
  const skipped = new Set();
  for (let t = ends[6] + 1; t <= track.totalSec + 0.5; t += 1 / 60) markSung(skipped, ends, t);
  assert.deepEqual([...skipped], [7]);
});

test("the song screen: kids' buttons in view, the rest behind the gear, and each child keeps their own notes", () => {
  const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  assert.ok(isKidKey(LOOK_KEY), "each child keeps their own");
  assert.deepEqual(savedLook(store()), { on: "", kind: "staff" }, "plain colors until a child picks");
  assert.deepEqual(savedLook(store({ "belltower:songlook": "ink" })), { on: "notes", kind: "ink" }, "the device's older pick still counts");
  assert.deepEqual(savedLook(store({ "belltower:songlook": "names" })), { on: "names", kind: "staff" });
  assert.deepEqual(savedLook(store({ "belltower:songlook": "colors" })), { on: "", kind: "staff" });
  for (const junk of ["{", "null", "7", '{"on":"x","kind":4}']) assert.deepEqual(savedLook(store({ [LOOK_KEY]: junk })), { on: "", kind: "staff" }, junk);
  const s = store({ "belltower:songlook": "ink" }); keepLook({ on: "", kind: "book" }, s);
  assert.deepEqual(savedLook(s), { on: "", kind: "book" }, "a child's pick wins over the older one");
  assert.equal(lookOf({ on: "notes", kind: "book" }, { key: "G" }), "book");
  assert.equal(lookOf({ on: "notes", kind: "book" }, {}), "ink", "no printed key: plain notes");
  assert.equal(lookOf({ on: "", kind: "ink" }, {}), "colors");
  const ids = voicesFor({ id: "x" }, "en", { x: { en: { src: "a" } } }).filter((v) => v !== "both").sort();
  assert.deepEqual(KID_SOUNDS.map((k) => k.id).sort(), ids, "every sound has a kid's button (the two at once is behind the gear)");
});
