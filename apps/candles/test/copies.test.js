import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Candle Rack's people walk with Angelio's shared steering (kit/steer.js: around each other and the racks, turning the short way).
test("the walking is the kit's (kit/steer.js), with the racks as walls", () => {
  const src = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8");
  assert.match(src, /from "\.\/kit\/steer\.js"/);
  assert.match(src, /\{ walls: ending \? WALLS : PLAY_WALLS \}/);
  assert.ok(!fs.existsSync(new URL("../public/js/steer.js", import.meta.url)), "no copy of its own");
});
