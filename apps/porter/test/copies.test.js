import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Monastery Porter draws its gate with the same pieces as Candle Rack and Mass Usher: these files are copies (first line: a note).
const same = (mine, theirs) => {
  const copy = fs.readFileSync(new URL(mine, import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL(theirs, import.meta.url), "utf8"), `${mine} drifted from ${theirs}`);
};
test("the .vox reader is Angelio's (hub/public/js/vox.js)", () => same("../public/js/vox.js", "../../../hub/public/js/vox.js"));
test("the looks are Candle Rack's (apps/candles/public/js/looks.js)", () => same("../public/js/looks.js", "../../candles/public/js/looks.js"));
test("three.js is the same pinned copy as Candle Rack's", () => {
  assert.ok(fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url)).equals(fs.readFileSync(new URL("../../candles/public/vendor/three-r128.min.js", import.meta.url))));
});
test("the steering (people walking around each other) is Angelio's (hub/public/js/steer.js)", () => same("../public/js/steer.js", "../../../hub/public/js/steer.js"));
test("the sculpted animals are Angelio's (hub/public/games/diorama/animals.js)", () => same("../public/js/animals.js", "../../../hub/public/games/diorama/animals.js"));

test("the drawn-animal size table is the Drawings page's (hub/public/js/voxwrite.js ANIMAL_VOX_SCALE)", async () => {
  const { ANIMAL_VOX_SCALE } = await import("../../../hub/public/js/voxwrite.js");
  const { VOX_SCALE } = await import("../public/js/animals.js");
  assert.deepEqual(VOX_SCALE, ANIMAL_VOX_SCALE);
});
test("the basket, bread and flowers people carry are the Voxel Diorama's (hub/public/games/diorama/items.js)", () => same("../public/js/items.js", "../../../hub/public/games/diorama/items.js"));
test("the candle box and book are Angelio's (hub/public/js/carry-props.js)", () => same("../public/js/carry-props.js", "../../../hub/public/js/carry-props.js"));
