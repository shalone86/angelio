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

test("Play together: one row per player, each in its own unlock copy (neither changes the other or the saved chef)", () => {
  assert.ok(!app.includes('label: "Chef", perPlayer'));
  assert.ok(app.includes('label: "Your kitchen", chosen: pendingStyle'));
  assert.ok(!app.includes("Kitchen Style"));
  const fn = app.slice(app.indexOf("function addChefRows"), app.indexOf("function viewPlay"));
  assert.ok(/\["blue", "red"\]/.test(fn) && /openUnlockSheet/.test(fn));
  assert.ok(/mem = getUnlockState\(S\)/.test(fn) && !/equipItem\(S|S\.setSetting/.test(fn), "per-player pick must not touch the saved state");
  assert.ok(/lastPair = \{ blue: chefById\(pair\.blue\), red: chefById\(pair\.red\) \}/.test(app));
});
