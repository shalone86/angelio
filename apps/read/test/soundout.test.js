import { test } from "node:test";
import assert from "node:assert/strict";
import { speechPieces, soundOutLine } from "../public/js/kit/tts.js";
import { PATTERNS, chunks, writtenParts, wordOf } from "../public/js/phonics.js";
import { BEATS, makeStage, seeded } from "../public/js/reading.js";

test("a sound-out (ba · na · na) is said part by part with a clear pause, when nobody recorded it", () => {
  const p = speechPieces("Banana. ba · na · na. Tap the drum for each beat!");
  assert.deepEqual(p.map((x) => x.text ?? `pause`), ["Banana.", "ba", "pause", "na", "pause", "na", "pause", "Tap the drum for each beat!"]);
  assert.ok(p.filter((x) => x.pause).every((x) => x.pause >= 400));
  // no wait after the last word, and recorded sounds still count inside a sound-out
  assert.deepEqual(speechPieces("Ti ger has 2 beats: {{tie}} · {{gur}}.").map((x) => x.text ?? "pause"), ["Ti ger has 2 beats:", "tie", "pause", "gur"]);
  // Other dots aren't sound-outs
  assert.deepEqual(speechPieces("Blue 14 · Red 12. Mon · Dec 14").map((x) => x.text), ["Blue 14 · Red 12.", "Mon · Dec 14"]);
});

test("Clap the Beats says its beats as a sound-out", () => {
  const stage = { id: "p-beats", grade: 1, level: 2, type: "beats" };
  for (const q of makeStage(stage, 3)) {
    assert.ok(q.say.includes(soundOutLine(q.parts)), q.say);
    assert.equal(q.parts.join(""), q.word);
  }
  for (const [w, , parts] of BEATS) assert.equal(parts.join(""), w);
});

test("written parts of big words spell the word, quiet letters included", () => {
  assert.deepEqual(writtenParts("rab|bit"), ["rab", "bit"]);
  assert.deepEqual(writtenParts("mus|c:|le:ul"), ["mus", "cle"]);
  assert.deepEqual(writtenParts("au:aw|tum|n:"), ["au", "tumn"]);
  for (const p of PATTERNS.filter((x) => x.syllables)) for (const [spec] of p.pictures) {
    assert.equal(writtenParts(chunks(spec, true)).join(""), wordOf(spec), spec);
  }
});
