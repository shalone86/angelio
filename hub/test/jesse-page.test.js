// The Jesse Tree page (angelio.org/jesse-tree/): findable on Google, with every day written into the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PAGE, withDays } from "../../tools/jesse-page.mjs";
import { ORNAMENTS } from "../public/js/jesse-tree.js";

const html = fs.readFileSync(PAGE, "utf8");
const home = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("the page's 28 days match jesse-tree.js (run `node tools/jesse-page.mjs` after changing the days)", () => {
  assert.equal(withDays(html), html);
  for (const [i, o] of ORNAMENTS.entries()) {
    assert.ok(html.includes(`id="day-${i + 1}" data-id="${o.id}"`), `day ${i + 1}`);
    assert.ok(html.includes(`data-play="${o.id}"`), `▶ for ${o.id}`);
  }
});

test("search engines may index it, and it says what it is", () => {
  assert.ok(!/noindex/.test(html));
  assert.match(html, /<link rel="canonical" href="https:\/\/angelio\.org\/jesse-tree\/">/);
  assert.match(html, /<meta name="description" content="[^"]{80,}">/);
  assert.match(html, /<h1>[^<]*Jesse Tree/);
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
});

test("it has the intro video, the tree's panel and the story player", () => {
  assert.match(html, /<video [^>]*src="https:\/\/angelio\.org\/watch\/media\/[^"]+\.mp4"/);
  for (const id of ["jesse-stage", "jesse-status", "jesse-open", "jesse-hang", "jesse-tray", "jesse-card", "jt-player", "jt-stop", "jt-caption"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
});

test("the home page links to it", () => {
  assert.ok(home.includes('href="/jesse-tree/"'));
});
