// Bug sweep fixes: the Pascha hold part ends its hymn; an abandoned medley hymn isn't counted; Play together shows every reveal.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { planRun, floorById } from "../public/js/floors.js";

const read = (f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");

test("every part that ends a hymn is marked, including the Pascha hold part on the Eastern floor", () => {
  const run = planRun(floorById("eastern"), { tags: ["pascha"], rand: () => 0.5 });
  const hold = run.parts.find((p) => p.kind === "hold");
  assert.equal(hold.hymn, "christ-risen");
  assert.equal(hold.endsHymn, true);
  // the notes themselves are still the hymn's own
  const plain = planRun(floorById("eastern"), { tags: ["ordinary"], rand: () => 0.5 });
  assert.ok(!plain.parts.some((p) => p.kind === "hold"));
});

test("a hymn the medley's miss limit ended is not counted as rung", () => {
  const src = read("play.js");
  assert.match(src, /abandoned = true/);
  assert.match(src, /part\.hymn && part\.endsHymn && !abandoned/);
  assert.match(src, /const rung = await timedPart\(p/);
  assert.match(src, /!rung\) break/);
  // the "hymns" stat is only bumped on that one line
  assert.equal((src.match(/onStat\?\.\("hymns"\)/g) ?? []).length, 1);
});

test("Play together shows the tower and bell look reveals too", () => {
  const src = read("app.js");
  const two = src.slice(src.indexOf("} else {\n      // two players: the same prize reveals"));
  assert.match(two, /freshOf\("towerStyle"\)/);
  assert.match(two, /freshOf\("bellStyle"\)/);
  assert.match(two, /mountUnlockReveal/);
});
