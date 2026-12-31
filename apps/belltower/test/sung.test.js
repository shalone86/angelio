import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SUNG, sungFor, clipTime, voicesFor, fromStudio, loadSung, bellDo, keepUp, VOICE_LABELS } from "../public/js/sung.js";
import { HYMNS } from "../public/js/hymns.js";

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
