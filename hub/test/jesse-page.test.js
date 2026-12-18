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
    assert.ok(html.includes(`href="#/day/${o.id}" data-play="${o.id}"`), `a link to ${o.id}'s own screen`);
  }
});

test("search engines may index it, and it says what it is", () => {
  assert.ok(!/noindex/.test(html));
  assert.match(html, /<link rel="canonical" href="https:\/\/angelio\.org\/jesse-tree\/">/);
  assert.match(html, /<meta name="description" content="[^"]{80,}">/);
  assert.match(html, /<h1>[^<]*Jesse Tree/);
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
});

test("it has the tree on top, the intro video, the stories like a course and a screen for one story", () => {
  assert.match(html, /<video [^>]*src="https:\/\/angelio\.org\/watch\/media\/[^"]+\.mp4"/);
  assert.ok(html.indexOf('id="jt-today"') < html.indexOf('id="jesse"'), "the big Play today's video button is on top");
  assert.ok(html.indexOf('id="jesse"') < html.indexOf('id="jt-stories-h"'), "the tree with its boxes comes before the list");
  assert.ok(!/jt-next|Next story/.test(html), "one story a day: no Next button");
  for (const id of ["jesse-stage", "jesse-status", "jesse-open", "jesse-hang", "jesse-tray", "jesse-card", "jt-home", "jt-today", "jt-lesson", "jt-back",
    "jt-player", "jt-bigplay", "jt-caption", "jt-pause", "jt-again", "jt-done", "jt-jesus"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
});

test("every day has a Try it together idea, shown after the story", async () => {
  const { TRY, KIND_ICON } = await import("../public/js/jesse-try.js");
  assert.deepEqual(Object.keys(TRY), ORNAMENTS.map((o) => o.id));
  for (const [id, [kind, text]] of Object.entries(TRY)) { assert.ok(KIND_ICON[kind], id); assert.ok(text.length > 40, id); }
  assert.ok(html.includes('id="jt-try"') && html.includes('id="jt-try-say"'));
});

test("the home page links to it", () => {
  assert.ok(home.includes('href="/jesse-tree/"'));
});

test("Watch & Sing shows it as a course only around Advent (a month before, through Christmas Day)", async () => {
  const { jesseTreeShows } = await import("../public/js/season.js");
  for (const [d, want] of [["2026-10-31", false], ["2026-11-01", true], ["2026-12-25", true], ["2026-12-26", false], ["2027-06-01", false], ["2027-11-01", true]]) {
    assert.equal(jesseTreeShows(d), want, d);
  }
  const watch = fs.readFileSync(new URL("../../apps/watch/public/js/app.js", import.meta.url), "utf8");
  assert.match(watch, /href="\/jesse-tree\/"/);
  assert.ok(fs.existsSync(new URL("../public/jesse-tree/card.jpg", import.meta.url)));
});
