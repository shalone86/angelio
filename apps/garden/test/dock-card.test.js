import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("Garden Givers: the garden is one wide WHERE card, and the gardeners row says it is WHO", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /label: "Your garden", kind: "where", solo: true/);
  assert.match(src, /label: "Your garden", kind: "where", S, starsById, preview: previewGarden/);
  assert.ok(src.includes('class="char-tag">WHO</b> Your gardener'));
});
