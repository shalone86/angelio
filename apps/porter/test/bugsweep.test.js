// Bug sweep: a zero-size canvas never gives a NaN aspect.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("gate resize skips a zero-size canvas", () => {
  assert.match(fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8"), /clientHeight;\s*\n\s*if \(!w \|\| !h\) return;/);
});
