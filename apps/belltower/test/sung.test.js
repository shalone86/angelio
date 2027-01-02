import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SUNG, sungFor, clipTime, voicesFor, startVoice, keepVoice, PICK_KEY, fromStudio, loadSung, bellDo, keepUp, sungVerses, VOICE_LABELS } from "../public/js/sung.js";
import { HYMNS, languagesOf } from "../public/js/hymns.js";
import { buildTrack, singableHymns, samePlace, TURN_MAX } from "../public/js/songbook.js";

test("a recording keeps step with the sing-along at every speed", () => {
  const sung = { src: "sung/x-en.m4a", lead: 2.5 };
  assert.equal(clipTime(sung, 0, 0.78), 2.5);
  assert.equal(clipTime(sung, 10, 1), 12.5);
  assert.ok(Math.abs(clipTime(sung, 10, 0.65) - 9) < 1e-9); // slower sing-along: less of the recording has gone by
  assert.equal(clipTime(null, 4, 1), 4);
});

test("a hymn with a real voice goes bells, both together, then the voice alone, and only in the language it was sung in", () => {
  const all = { holy: { en: { src: "sung/holy-en.m4a", lead: 1 } } };
  assert.deepEqual(voicesFor({ id: "holy" }, "en", all), ["bells", "both", "sung", "choir"]);
  assert.deepEqual(voicesFor({ id: "holy", eastern: true }, "en", all), ["bells", "both", "sung", "choir"]);
  assert.deepEqual(voicesFor({ id: "holy" }, "cu", all), ["bells", "choir"]);
  assert.deepEqual(voicesFor({ id: "other", eastern: true }, "en", all), ["choir", "bells"]);
  assert.deepEqual(voicesFor({ id: "other", chant: true }, "la", all), ["choir", "bells"], "a Latin chant");
  assert.equal(sungFor("nope", "en", all), null);
  for (const v of ["sung", "both", "choir", "bells"]) assert.ok(VOICE_LABELS[v]);
});

test("every recording listed is a real hymn and its file is there", () => {
  for (const [id, langs] of Object.entries(SUNG)) {
    assert.ok(HYMNS.some((h) => h.id === id), `${id} is a hymn`);
    for (const [lang, s] of Object.entries(langs)) {
      assert.ok(s.lead >= 0, `${id} ${lang} lead`);
      assert.ok(fs.existsSync(new URL(`../public/${s.src}`, import.meta.url)), `${s.src} exists`);
    }
  }
});

test("the Studio's recordings: each take has its own address, and a failed answer changes nothing", async () => {
  const all = fromStudio({ "holy-full": { en: { lead: 2.9, saved: "2026-12-21T10:00:00.000Z", bytes: 5 } }, bad: null });
  assert.equal(all["holy-full"].en.lead, 2.9);
  assert.match(all["holy-full"].en.src, /^\/api\/hymns\/audio\?id=holy-full&lang=en&v=2026-12-21T10%3A00%3A00.000Z$/);
  assert.equal(sungFor("holy-full", "en"), null); // nothing asked yet
  await loadSung(async () => ({ ok: true, json: async () => ({ "holy-full": { en: { lead: 2.9, saved: "s" } } }) }));
  assert.equal(sungFor("holy-full", "en").lead, 2.9);
  assert.deepEqual(voicesFor({ id: "holy-full" }, "en"), ["bells", "both", "sung", "choir"]);
});

test("a cloned voice is marked for the grown-ups' note; a real recording isn't", () => {
  const all = fromStudio({ a: { en: { lead: 0.6, saved: "s", synthetic: true } }, b: { en: { lead: 1, saved: "s" } } });
  assert.equal(all.a.en.synthetic, true);
  assert.ok(!all.b.en.synthetic);
});

test("bells along with the voice ring in the key it was sung in, from middle C up (clear of the voice)", () => {
  const near = (hz, midi) => assert.ok(Math.abs(hz - 440 * 2 ** ((midi - 69) / 12)) < 0.01, `${hz} is note ${midi}`);
  near(bellDo({ do: 48 }), 60);
  near(bellDo({ do: 44 }), 68);
  near(bellDo({ do: 43 }), 67);
  near(bellDo({ do: 50 }), 62);
  near(bellDo({}, "G"), 67); // he recorded it himself: the Studio's guide plays the printed key
  near(bellDo({}, "Bb"), 70);
  near(bellDo(null), 60);
  assert.equal(fromStudio({ a: { en: { saved: "s", do: 48 } } }).a.en.do, 48);
  assert.ok(keepUp(0.78, 0.1) > 0.78 && keepUp(0.78, -0.1) < 0.78 && keepUp(1, 5) <= 1.08);
});

test("a recording of verse 1 only: the bells play a turnaround, then the kids' verses follow", () => {
  assert.equal(fromStudio({ a: { en: { saved: "s", verses: 1 } } }).a.en.verses, 1);
  assert.equal(sungVerses({ verses: 1 }, 2), 1);
  assert.equal(sungVerses({ verses: 2 }, 2), 0, "it sings them all");
  assert.equal(sungVerses({}, 2), 0);
  assert.equal(sungVerses(null, 2), 0);
  for (const h of singableHymns()) for (const lang of languagesOf(h)) {
    const plain = buildTrack(h, 1, lang), n = plain.verses;
    assert.equal(plain.turn, null, `${h.id}: no turnaround without a partial recording`);
    if (n < 2) continue;
    const t = buildTrack(h, 1, lang, { voiced: 1 }), first = t.events.filter((e) => e.verse === 0), rest = t.events.filter((e) => e.verse > 0);
    assert.deepEqual(first, plain.events.filter((e) => e.verse === 0), `${h.id}: verse 1 keeps its times, so the recording still fits`);
    assert.ok(t.turn.notes.length >= 2, `${h.id} has a turnaround`);
    assert.ok(t.turn.t1 - t.turn.t0 <= TURN_MAX + 2, `${h.id} ${lang}: ${(t.turn.t1 - t.turn.t0).toFixed(1)} s is short enough`);
    assert.ok(t.turn.t0 > first.at(-1).t1 && rest[0].t0 > t.turn.t1, `${h.id}: between the verses`);
    assert.equal(t.turn.notes.at(-1).d, first.filter((e) => e.d != null).at(-1).d, `${h.id}: it ends on the tune's last note`);
    const off = buildTrack(h, 1, lang, { voiced: 1, turnaround: false });
    assert.equal(off.turn, null);
    assert.deepEqual(off.events, plain.events, `${h.id}: without the turnaround the verses follow as they always did`);
    assert.equal(samePlace(t, off, 1), 1, "in verse 1, nothing moves");
    assert.ok(Math.abs(samePlace(t, off, t.turn.t0 + 1) - off.part.next) < 1e-6, "switched off during it: on to verse 2");
    assert.ok(Math.abs(samePlace(off, t, off.part.next + 3) - (t.part.next + 3)) < 1e-6, "switched on in verse 2: the same note");
    assert.equal(buildTrack(h, 1, lang, { only: 1 }).totalSec, first.at(-1).t1, `${h.id}: the Studio's guide for verse 1 stops there`);
  }
});

test("a song with a recording starts the way this child last set one; bells until they pick", async () => {
  const { isKidKey } = await import("../public/js/kit/kids.js").catch(() => import("../../../kit/kids.js"));
  assert.ok(isKidKey(PICK_KEY), "each child keeps their own");
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, all = { a: { en: { src: "a" } }, b: { en: { src: "b" } } };
  assert.equal(startVoice({ id: "a" }, "en", all, store), "bells");
  keepVoice({ id: "x" }, "en", "choir", all, store); assert.equal(m.size, 0, "no recording, nothing kept");
  keepVoice({ id: "a" }, "en", "sung", all, store);
  assert.equal(startVoice({ id: "b" }, "en", all, store), "sung");
  assert.equal(startVoice({ id: "x", chant: true }, "en", all, store), "choir", "no recording: as before");
  m.set(PICK_KEY, "junk"); assert.equal(startVoice({ id: "a" }, "en", all, store), "bells");
});
