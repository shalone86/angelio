import { test } from "node:test";
import assert from "node:assert/strict";
import { HYMNS, WAITING, hymnById, inSeason, syllables, wordsOf, notesOf, versesOf, languagesOf, LANG_NAMES } from "../public/js/hymns.js";
import { parseLine, parseNote, tokenOf, LOW, HIGH, staffPos, ledgers, bellsOf, semisOfNote } from "../public/js/notes.js";

test("notes read and write the same way", () => {
  for (let d = LOW; d <= HIGH; d++) assert.equal(parseNote(tokenOf(d)), d);
  assert.equal(parseNote("sol,"), -3);
  assert.equal(parseNote("do'"), 7);
  assert.equal(parseNote("bong"), null);
  assert.deepEqual(parseLine("do re:2 - mi:.5"), [{ d: 0, beats: 1 }, { d: 1, beats: 2 }, { d: null, beats: 1 }, { d: 2, beats: 0.5 }]);
  assert.deepEqual(parseLine("fa# do#:2"), [{ d: 3, beats: 1, sharp: true }, { d: 0, beats: 2, sharp: true }], "a printed sharp");
  assert.equal(semisOfNote(parseLine("fa#")[0]), 6);
  assert.throws(() => parseLine("do:0"));
  assert.throws(() => parseLine("doo"));
  assert.deepEqual(ledgers(0), [-2]); // do sits on a ledger line below the staff
  assert.deepEqual(ledgers(2), []); // mi is the bottom line
  assert.equal(staffPos(2), 0);
  assert.deepEqual(bellsOf([{ d: 4 }, { d: null }, { d: 0 }, { d: 4 }]), [0, 4]);
});

test("every hymn has an id, a title, a credit and a speed, and ids are unique", () => {
  const ids = HYMNS.map((h) => h.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const h of HYMNS) {
    assert.ok(h.id && h.title && h.credit, h.id);
    assert.ok(h.bpm >= 50 && h.bpm <= 180, `${h.id} bpm`);
  }
});

test("every line parses, stays on the Carillon's bells and has words for the sing-along", () => {
  for (const h of HYMNS) {
    for (const [i, line] of h.lines.entries()) {
      const where = `${h.id} line ${i + 1}`;
      const notes = parseLine(line.n);
      assert.ok(notes.length, where);
      for (const n of notes) if (n.d !== null) assert.ok(n.d >= LOW && n.d <= HIGH, `${where}: ${n.d} is off the bells`);
      assert.ok(line.w || line.t, `${where} has no words`);
      if (line.w) assert.equal(syllables(line).length, notes.length, `${where}: one syllable (or _) per note`);
    }
  }
});

test("a printed sharp is only in Songbook songs that never ring in the tower", () => {
  const sharp = HYMNS.filter((h) => languagesOf(h).some((l) => versesOf(h, l).flat().some((x) => parseLine(x.n).some((n) => n.sharp))));
  assert.deepEqual(sharp.map((h) => h.id).sort(), ["christ-lord-risen", "crown-him", "little-town", "theophany-troparion", "truly-proper", "what-child"]);
  for (const h of sharp) assert.ok(h.songbook && !h.seasons, h.id);
});

test("the Marian hymns he asked for (Dec 29, 2026): Salve Regina in Latin first, then English; It Is Truly Proper in both", () => {
  const salve = hymnById("salve-regina"), proper = hymnById("truly-proper");
  assert.deepEqual(languagesOf(salve), ["la", "en"]);
  assert.equal(versesOf(salve, "la")[0].map((l) => wordsOf(l).map((w) => w.text).join(" ")).join(" "),
    "Salve Regina, Mater misericordiae: Vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules, filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, Advocata nostra, illos tuos misericordes oculos ad nos converte. Et Jesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.");
  assert.equal(versesOf(salve, "en")[0].map((l) => l.t).join(" "),
    "Hail, holy Queen, Mother of mercy; our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn, then, most gracious Advocate, thine eyes of mercy towards us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus; O clement, O pious, O sweet Virgin Mary.");
  assert.equal(versesOf(proper, "en")[0].map((l) => wordsOf(l).map((w) => w.text).join(" ")).join(" "),
    "Meet is it in very truth to bless thee, O Birth-giver of God, ever-blessed and all-undefiled One, and the Mother of our God. More honourable than the Cherubim, and beyond compare more glorious than the Seraphim, thou who without corruption barest God the Word, true Birth-giver of God, we magnify thee.");
});

test("the Westminster changes are four notes each, on the clock's bells", () => {
  const w = hymnById("westminster");
  assert.equal(w.changes.length, 5);
  for (const c of w.changes) {
    const notes = parseLine(c);
    assert.equal(notes.length, 4, c);
    for (const n of notes) assert.ok([0, 3, 4, 5].includes(n.d), c);
  }
});

test("syllables join into words, and a held note stays with its word", () => {
  const line = { w: "Si- _ lent night," };
  assert.deepEqual(wordsOf(line), [{ text: "Silent", from: 0, to: 2 }, { text: "night,", from: 3, to: 3 }]);
  assert.deepEqual(wordsOf({ w: "Christ _ is ri- sen!" }).map((w) => w.text), ["Christ", "is", "risen!"]);
  assert.deepEqual(wordsOf({ t: "(ah)" }), [{ text: "(ah)", from: 0, to: Infinity }]);
  const joy = wordsOf(hymnById("joyful").lines[0]).map((w) => w.text).join(" ");
  assert.equal(joy, "Joyful, joyful, we adore Thee, God of glory, Lord of love;");
});

test("notesOf keeps each note's line and place", () => {
  const h = hymnById("old-hundredth");
  const all = notesOf(h);
  assert.equal(all.length, h.lines.reduce((s, l) => s + parseLine(l.n).length, 0));
  const second = notesOf(h, [1]);
  assert.ok(second.every((n) => n.line === 1));
  assert.deepEqual(second.map((n) => n.at), second.map((_, i) => i));
});

test("seasons: Silent Night only at Christmas, Christ Is Risen only at Pascha, the rest all year", () => {
  assert.ok(inSeason(hymnById("silent-night"), "christmas"));
  assert.ok(inSeason(hymnById("silent-night"), ["advent", "christmas"]));
  assert.ok(!inSeason(hymnById("silent-night"), ["ordinary"]));
  assert.ok(inSeason(hymnById("christ-risen"), ["easter", "pascha"]));
  assert.ok(!inSeason(hymnById("christ-risen"), "lent"));
  assert.ok(inSeason(hymnById("holy"), []));
  assert.ok(hymnById("christ-risen").eastern);
});

test("two verses at most, in every language, since the songs are for kids", () => {
  for (const h of HYMNS) for (const lang of languagesOf(h)) assert.ok(versesOf(h, lang).length <= 2, `${h.id} ${lang}`);
});

test("the tunes still waiting for a check are listed for the grown-ups", () => {
  assert.ok(WAITING.length > 0);
  for (const w of WAITING) assert.ok(!HYMNS.some((h) => h.title === w), `${w} is both waiting and ringing`);
});

test("every verse, in every language, fits the tune: one entry per line, one syllable (or _) per note", () => {
  for (const h of HYMNS) {
    const own = [h.verses ?? [], ...Object.values(h.langs ?? {}).map((l) => l.verses)];
    for (const verses of own) for (const v of verses) assert.equal(v.length, h.lines.length, `${h.id}: a verse needs a line for each line of the tune`);
    for (const lang of languagesOf(h)) {
      assert.ok(LANG_NAMES[lang], `${h.id}: name the language ${lang}`);
      for (const [vi, verse] of versesOf(h, lang).entries()) {
        for (const [i, line] of verse.entries()) {
          const where = `${h.id} ${lang} verse ${vi + 1} line ${i + 1}`;
          assert.ok(line.w || line.t, `${where} has no words`);
          if (line.w) assert.equal(syllables(line).length, parseLine(line.n).length, `${where}: one syllable (or _) per note`);
        }
      }
    }
  }
  assert.equal(versesOf(hymnById("holy-full")).length, 2);
  assert.equal(versesOf(hymnById("joyful")).length, 1);
  const cu = { lines: [{ n: "do re", w: "a b" }], langs: { cu: { verses: [["c d"], [{ t: "(ah)" }]] } } };
  assert.deepEqual(versesOf(cu, "cu"), [[{ n: "do re", w: "c d" }], [{ n: "do re", t: "(ah)" }]]);
  const own = { lines: [{ n: "do re", t: "a" }], verses: [[{ n: "do re re mi", t: "b" }], [{ n: "do", w: "v~oň" }]] };
  assert.deepEqual(versesOf(own), [[{ n: "do re", t: "a" }], [{ n: "do re re mi", t: "b" }], [{ n: "do", w: "v~oň" }]]);
  assert.deepEqual(wordsOf({ n: "do", w: "v~oň" }), [{ text: "v oň", from: 0, to: 0 }]);
});
