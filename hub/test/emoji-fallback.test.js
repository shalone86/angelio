// Old browsers show newer emoji as empty boxes; kit/emoji-fallback.js swaps them for pictures (hub/public/emoji/).
import { test } from "node:test";
import assert from "node:assert/strict";
import { EMOJI_SOURCE, pictureName } from "../public/js/emoji-fallback.js";

const found = (s) => [...s.matchAll(new RegExp(EMOJI_SOURCE, "gu"))].map((m) => m[0]);

test("finds newer and joined emoji, and leaves older ones alone", () => {
  assert.deepEqual(found("kite 🪁, coin 🪙, leaf 🌿, smile 😀, calendar 📅"), ["🪁", "🪙"]);
  assert.deepEqual(found("farmer 🧑‍🌾 and polar bear 🐻‍❄️"), ["🧑‍🌾", "🐻‍❄️"]);
});

test("picture names follow Twemoji's file names", () => {
  assert.equal(pictureName("🪁"), "1fa81");
  assert.equal(pictureName("🧑‍⚖️"), "1f9d1-200d-2696-fe0f"); // joined: keeps FE0F
  assert.equal(pictureName("🟰️"), "1f7f0"); // alone: drops FE0F
});

test("importing it outside a browser does nothing", async () => {
  await import("../public/js/emoji-fallback.js");
  assert.equal(typeof globalThis.__angEmoji, "undefined");
});
