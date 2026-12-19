import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HELPERS, helperItems } from "../public/js/helpers.js";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { closeShot, CLOSE_AT } = await import("../public/js/church.js");
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

test("every helper has a look and a picture for his card", () => {
  for (const h of HELPERS) assert.ok(h.look?.hair && h.look.skin && h.look.eyes, `${h.id} look`);
  for (const i of helperItems()) assert.equal(i.img, `img/chars/${i.id}.svg`);
});

test("a helper's look is the hub's sticker look (the same person on the card, in the preview and in the game)", async () => {
  const { PIECES } = await import("../../../hub/public/games/diorama/catalog.js");
  for (const h of HELPERS.filter((x) => !x.starter)) assert.deepEqual(h.look, PIECES.find((p) => p.id === `candle-helper-${h.id}`).look, h.id);
});

test("each helper's card picture is in the app, the same as the hub's sticker (the altar server: baked from his model); trip mode saves them", async () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const tiles = (await charTiles()).filter((t) => t.app === "candles");
  assert.equal(tiles.length, HELPERS.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("the close view: in the aisle, camera in front of him at his height, backing off for a narrow picture", () => {
  const a = closeShot({ x: CLOSE_AT.x, y: 0, z: CLOSE_AT.z }, 1, { h: 13, w: 8.5 }), n = closeShot({ x: CLOSE_AT.x, y: 0, z: CLOSE_AT.z }, 0.4, { h: 13, w: 8.5 });
  assert.ok(a.pos.z > CLOSE_AT.z && a.look.z === CLOSE_AT.z);
  assert.ok(n.dist > a.dist);
  assert.ok(Math.abs(CLOSE_AT.x) < 1 && CLOSE_AT.z > -7, "no rack in front, and not inside the altar");
});

test("the home screen shows the helper and the rack as two cards, and a tap on a helper previews him", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(src.includes("renderUnlockPair") && src.includes('kind: "who"') && src.includes('kind: "where"'));
  assert.match(src, /category: "helper"[^\n]*preview: previewHelper/);
  assert.ok(src.includes("helperModels(h)"), "only the tapped helper's models are fetched");
});
