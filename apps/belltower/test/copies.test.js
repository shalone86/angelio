import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// The ringers' portraits are drawn like Saints Match's and the church year comes from Candle Rack: same files, kept the same.
const same = (mine, theirs) => {
  const copy = fs.readFileSync(new URL(mine, import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL(theirs, import.meta.url), "utf8"), `${mine} drifted from ${theirs}`);
};
test("the .vox reader is Angelio's (hub/public/js/vox.js)", () => same("../public/js/vox.js", "../../../hub/public/js/vox.js"));
test("the looks are Candle Rack's (apps/candles/public/js/looks.js)", () => same("../public/js/looks.js", "../../candles/public/js/looks.js"));
test("three.js is the same pinned copy as Candle Rack's", () => {
  assert.ok(fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url)).equals(fs.readFileSync(new URL("../../candles/public/vendor/three-r128.min.js", import.meta.url))));
});
test("the church year is Candle Rack's (apps/candles/public/js/season.js)", () => same("../public/js/season.js", "../../candles/public/js/season.js"));
test("the portraits are Saints Match's (apps/match/public/js/portraits.js)", () => same("../public/js/portraits.js", "../../match/public/js/portraits.js"));
test("the voxel towers are the hub's (hub/public/js/belfry.js), shared with the Drawings page", () => same("../public/js/belfry.js", "../../../hub/public/js/belfry.js"));
