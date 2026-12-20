import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const view = readFileSync(new URL("../public/js/prek-view.js", import.meta.url), "utf8");

// Blind spots (Dec 2026): the number sentence "3 + 2 = 5" shows under the blocks, so the cards must name + − =.
test("snap, split and mix cards name + − = (shown and spoken)", () => {
  assert.match(app, /The <b>\+<\/b> means <b>and<\/b>, and the <b>=<\/b> means <b>makes<\/b>/);
  assert.match(app, /plus sign means and\. The equals sign means makes/);
  assert.match(app, /The <b>−<\/b> means <b>take away<\/b>/);
  assert.match(app, /minus sign means take away\.",\n\s*\};|Three are left! The minus sign means take away/);
  assert.match(app, /<b>\+<\/b> means <b>and<\/b>\), and sometimes you <b>split<\/b> some away \(<b>−<\/b> means <b>take away<\/b>/);
  assert.match(app, /The plus sign means and\. The minus sign means take away\./);
});

test("the longer-pattern levels get their own card with a longer example", () => {
  assert.match(view, /pattern-\(abb\|abc\)\$\/\.test\(level\.id\) \? "pattern-long"/);
  assert.match(view, /"pattern-long": \{[^]*red, blue, blue, red, blue, blue[^]*color <b>and<\/b> the shape[^]*Some patterns change the color and the shape/);
});
