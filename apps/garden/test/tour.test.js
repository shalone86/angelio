// The first-game tour: safe when the child leaves mid-tour, and "seen" is saved only when it ends or is skipped.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const tour = src.slice(src.indexOf("async function tour()"), src.indexOf("const onHelp ="));
const plot = fs.readFileSync(new URL("../public/js/plot.js", import.meta.url), "utf8");

test("tour(): an alive check after every await that touches the scene", () => {
  const lines = tour.split("\n");
  lines.forEach((l, i) => {
    if (!/await (wait|spoke)\(/.test(l) && !/await Promise\.race/.test(l)) return;
    const next = lines.slice(i + 1, i + 4).join("\n");
    assert.match(next, /!alive|skipTour \|\| !alive/, `no alive check after: ${l.trim()}`);
  });
  assert.match(tour, /if \(!alive \|\| !plot\) break;\s*\n\s*sfx\.tap\(\); plot\.shoo/);
  assert.match(tour, /if \(!alive \|\| !plot\) break;\s*\n\s*sfx\.pop\(\); plot\.focusSpot/);
});
test("tour(): guideSeen saved once at the end or skip, never when the child left", () => {
  assert.equal((tour.match(/setSetting\("guideSeen"/g) ?? []).length, 1);
  const leave = tour.indexOf("if (!alive) { touring = false; return; }");
  assert.ok(leave > 0 && leave < tour.indexOf('setSetting("guideSeen"'), "left-midway returns before saving");
});
test("garden renderer is force-released on dispose", () => {
  assert.match(plot, /R\.dispose\(\);\s*\n\s*R\.forceContextLoss\?\.\(\);/);
});
