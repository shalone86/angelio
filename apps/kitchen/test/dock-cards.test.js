import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CHEFS, chefItems } from "../public/js/chefs.js";
import { closeShot, CLOSE_AT } from "../public/js/scene.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

test("every chef has a look and a picture for his card", () => {
  for (const c of CHEFS) assert.ok(c.look?.hair && c.look.skin && c.look.eyes, `${c.id} look`);
  for (const i of chefItems()) assert.equal(i.img, `img/chars/${i.id}.svg`);
});

test("a chef's face is the hub's sticker look (the same person on the card, in the preview and in the game)", async () => {
  const { PIECES } = await import("../../../hub/public/games/diorama/catalog.js");
  for (const c of CHEFS) {
    const p = PIECES.find((x) => x.id === `kitchen-chef-${c.id}`).look;
    assert.deepEqual({ hair: c.look.hair, skin: c.look.skin, eyes: c.look.eyes }, { hair: p.hair, skin: p.skin, eyes: p.eyes }, c.id);
  }
});

test("each chef's card picture is in the app, the same as the hub's sticker; trip mode saves them", async () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const tiles = (await charTiles()).filter((t) => t.app === "kitchen");
  assert.equal(tiles.length, CHEFS.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("the close view: camera in front of the chef at his height, backing off for a narrow picture", () => {
  const a = closeShot(CLOSE_AT, 1), n = closeShot(CLOSE_AT, 0.4);
  assert.ok(a.pos.z > CLOSE_AT.z && a.look.z === CLOSE_AT.z && a.look.y > CLOSE_AT.y);
  assert.ok(n.dist > a.dist);
});

test("the home screen shows the chef and the kitchen as two cards, and a tap on a chef previews him", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(src.includes("renderUnlockPair") && src.includes('kind: "who"') && src.includes('kind: "where"'));
  assert.match(src, /category: "chef"[^\n]*preview: previewChef/);
  assert.ok(src.includes("loadModels(ch.models)"), "only the tapped chef's models are fetched");
});
