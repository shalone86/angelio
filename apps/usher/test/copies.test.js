import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Mass Usher draws its church with the same pieces as Candle Rack: these files are copies (first line: a note).
const same = (mine, theirs) => {
  const copy = fs.readFileSync(new URL(mine, import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL(theirs, import.meta.url), "utf8"), `${mine} drifted from ${theirs}`);
};
test("the .vox reader is Angelio's (hub/public/js/vox.js)", () => same("../public/js/vox.js", "../../../hub/public/js/vox.js"));
test("the looks are Candle Rack's (apps/candles/public/js/looks.js)", () => same("../public/js/looks.js", "../../candles/public/js/looks.js"));
test("the church kit is Candle Rack's (apps/candles/public/js/church-kit.js)", () => same("../public/js/church-kit.js", "../../candles/public/js/church-kit.js"));
test("three.js is the same pinned copy as Candle Rack's", () => {
  assert.ok(fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url)).equals(fs.readFileSync(new URL("../../candles/public/vendor/three-r128.min.js", import.meta.url))));
});
// the church's dressing (church-dress.js) uses Candle Rack's decor pieces and the date helpers of Candle Rack and Bell Tower
test("the decor kit is Candle Rack's (apps/candles/public/js/decor-kit.js)", () => same("../public/js/decor-kit.js", "../../candles/public/js/decor-kit.js"));
test("the decor props are Candle Rack's (apps/candles/public/js/decor-props.js)", () => same("../public/js/decor-props.js", "../../candles/public/js/decor-props.js"));
test("the season dates are Candle Rack's (apps/candles/public/js/season.js)", () => same("../public/js/season.js", "../../candles/public/js/season.js"));
test("the look seasons are Bell Tower's (apps/belltower/public/js/style-season.js)", () => same("../public/js/style-season.js", "../../belltower/public/js/style-season.js"));
