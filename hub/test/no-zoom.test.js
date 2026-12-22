// The page never zooms during play (his 3-year-old pinched the diorama, the whole page zoomed and nobody could get out,
// Dec 21, 2026). kit/no-zoom.js is the master; this checks its viewport rule and that every play page turns it on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { viewportContent, pageZoomed } from "../public/js/no-zoom.js";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");

test("the viewport gets the zoom lock while on, and loses only that when off", () => {
  const base = "width=device-width, initial-scale=1, viewport-fit=cover";
  const on = viewportContent(base, true);
  assert.match(on, /maximum-scale=1/);
  assert.match(on, /user-scalable=no/);
  assert.match(on, /viewport-fit=cover/);
  assert.equal(viewportContent(on, false), base);
  assert.equal(viewportContent(viewportContent(on, true), true), on, "turning it on twice adds nothing twice");
});

test("zoomed means the page is pinched bigger than normal", () => {
  assert.equal(pageZoomed({ scale: 1 }), false);
  assert.equal(pageZoomed({ scale: 1.5 }), true);
  assert.equal(pageZoomed(undefined), false);
});

test("the diorama, Sticker World and every arcade game lock page zoom", () => {
  assert.match(read("hub/public/games/diorama/app.js"), /lockPageZoom\(\)/);
  assert.match(read("hub/public/stickers/world.js"), /lockPageZoom\(\)/);
  assert.match(read("hub/public/games/sw.js"), /"\/js\/no-zoom\.js"/);
  const games = { belltower: "bell-game", candles: "candle-game", garden: "garden-game", kitchen: "kitchen-game",
    match: "match-game", porter: "porter-game", procession: "proc-game", usher: "usher-game" };
  for (const [app, cls] of Object.entries(games)) {
    assert.ok(read(`apps/${app}/public/js/app.js`).includes(`lockPageZoom({ active: () => document.body.classList.contains("${cls}") })`), app);
    assert.match(read(`apps/${app}/public/sw.js`), /"js\/kit\/no-zoom\.js"/, `${app} saves no-zoom.js for offline play`);
  }
});
