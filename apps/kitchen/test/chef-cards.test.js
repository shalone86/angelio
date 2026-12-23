import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");

test("the finish screen shows ONE chef card that opens the picture grid (no row of chef chips)", () => {
  assert.ok(/renderUnlockDock\(\{ \.\.\.chefDock, compact: true, solo: true \}\)/.test(app));
  assert.ok(/preview: previewChef/.test(app));
  assert.ok(!app.includes("Pick your chef for next time"));
  assert.ok(!app.includes("data-pick="));
});

test("Play together: a chef row per player and the kitchen as a picture row too (the kit's pickers: no saved pick changes)", () => {
  assert.ok(!app.includes('label: "Chef", perPlayer'));
  assert.ok(/category: "kitchenStyle", label: "Your kitchen"[^}]*preview: previewKitchen, pick: shared, key: "style"/.test(app));
  assert.ok(!app.includes("Kitchen Style"));
  assert.ok(/playerRows\(\{ items: chefItems\(\)[^)]*pick: pair, thing: "chef"/.test(app));
  assert.ok(/lastPair = \{ blue: chefById\(pair\.blue\), red: chefById\(pair\.red\) \}/.test(app));
});
