import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { VOICE_LABELS, voicesFor } from "../public/js/sung.js";

test("a hymn on a TV: one button for bells, voice and choir, never two at once", async () => {
  const { tvVoices } = await import("../public/js/tv-sing.js");
  const h = { id: "x" };
  assert.deepEqual(tvVoices(h, "en"), ["bells", "choir"]);                                          // nobody has sung it
  assert.deepEqual(tvVoices({ id: "x", eastern: true }, "en"), ["choir", "bells"]);
  assert.ok(voicesFor(h, "en", { x: { en: { src: "a" } } }).includes("both")); assert.ok(VOICE_LABELS.sung);
});

test("the TV page presses buttons the Songbook still has", () => {
  const book = fs.readFileSync(new URL("../public/js/songbook.js", import.meta.url), "utf8"), page = fs.readFileSync(new URL("../public/js/tv-sing.js", import.meta.url), "utf8");
  for (const b of ["data-toggle", "data-sound=", "dataset.voiceNow", "data-speed=", "data-lang=", "data-line=", "data-synthetic"]) assert.ok(book.includes(b), b);
  assert.ok(book.includes('toggleBtn.textContent = "▶ Sing Along"') && page.includes('startsWith("▶")'));   // how it knows the hymn is over
  assert.ok(book.includes('id: "slow"') && book.includes('id: "easy"'));
});
