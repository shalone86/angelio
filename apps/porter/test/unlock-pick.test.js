// A pick in a picture grid (your porter, outfits, gate styles…) takes you back to the screen you came from (his phone
// check, Dec 21: "When I pick a character, it goes back to the character select screen, it should take me to the
// previous screen", "Same for outfits"). The grid is the kit's (kit/unlocks.js), so every arcade game gets this.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PICK_CLOSE_MS } from "../public/js/kit/unlocks.js";

const src = fs.readFileSync(new URL("../public/js/kit/unlocks.js", import.meta.url), "utf8");
const body = (name) => src.slice(src.indexOf(`function ${name}(`), src.indexOf("\n}\n", src.indexOf(`function ${name}(`)));

test("the grid closes after a pick: when the look-in-the-game pop-up closes, or right away without one", () => {
  assert.match(body("openUnlockSheet"), /wirePicks\(back, \{[^}]*done: close/);
  const picks = body("wirePicks");
  assert.match(picks, /showStylePreview\(item, \{[^}]*onClose: done/);
  assert.match(picks, /if \(done && !preview\) setTimeout\(done, PICK_CLOSE_MS\)/);
  assert.ok(PICK_CLOSE_MS > 0 && PICK_CLOSE_MS < 1000);
  assert.match(body("showStylePreview"), /onClose\?\.\(\)/);
});

test("tapping a locked one only shows how to open it, and the grid stays", () => {
  const locked = body("wirePicks").split('querySelectorAll("[data-unlock-locked]")')[1];
  assert.doesNotMatch(locked, /done/);
});
