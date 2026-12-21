// Bug sweep: the round's resize listener is removed on leaving; a zero-size canvas never gives a NaN aspect.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const rd = (f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
test("resize listener is removed in the round's cleanup", () => {
  const s = rd("app.js");
  assert.match(s, /stopResize = \(\) => removeEventListener\("resize", fitView\)/);
  assert.match(s, /return \(\) => \{ alive = false; stopResize\(\);/);
});
test("church resize skips a zero-size canvas", () => {
  assert.match(rd("church.js"), /clientHeight;\s*\n\s*if \(!w \|\| !h\) return;/);
});
