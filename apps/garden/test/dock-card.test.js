import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GARDENERS, gardenerItems, gardenerColors } from "../public/js/gardeners.js";
import { closeShot, CLOSE_AT } from "../public/js/plot.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("every gardener has a fixed look and a picture for their card", () => {
  for (const g of GARDENERS) assert.ok(g.look?.hair && g.look.skin && g.look.eyes, `${g.id} look`);
  for (const i of gardenerItems()) assert.equal(i.img, `img/chars/${i.id}.svg`);
  const skins = new Set(GARDENERS.map((g) => g.look.skin));
  assert.ok(skins.size >= 5, "the gardeners do not all look alike");
});

test("locked gardeners say how to earn them, and keep their perk text", () => {
  for (const i of gardenerItems()) {
    const g = GARDENERS.find((x) => x.id === i.id);
    assert.equal(i.blurb, g.blurb);
    if (g.opens) assert.match(i.goal.text, /^Get 3★ in .+ to meet (him|her)\.$/);
    else assert.ok(i.starter && !i.goal);
  }
});

test("the card, the close-up and the game dress a gardener in the same colors", () => {
  const plot = read("../public/js/plot.js");
  assert.ok(plot.includes("look: fixed") && plot.includes("...look,"), "plot.js uses the gardener's own look");
  for (const g of GARDENERS) {
    const c = gardenerColors(g);
    assert.equal(c.skin, g.look.skin);
    assert.equal(c.hair, g.nun ? g.veil : g.look.hair);
    assert.equal(c.dress, g.robe);
  }
});

test("each gardener's card picture is in the app; trip mode saves them", async () => {
  const sw = read("../public/sw.js");
  const tiles = (await charTiles()).filter((t) => t.app === "garden");
  assert.equal(tiles.length, GARDENERS.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("the close view: camera in front of the gardener at their height, backing off for a narrow picture", () => {
  const a = closeShot(CLOSE_AT, 1), n = closeShot(CLOSE_AT, 0.4);
  assert.ok(a.pos.z > CLOSE_AT.z && a.look.z === CLOSE_AT.z && a.look.y > 0);
  assert.ok(n.dist > a.dist);
});

test("the home screen shows the gardener and the garden as two cards, and a tap on a gardener previews them", () => {
  const src = read("../public/js/app.js");
  assert.ok(src.includes("renderUnlockPair") && src.includes('kind: "who"') && src.includes('kind: "where"'));
  assert.match(src, /category: "gardener"[^\n]*preview: previewGardener/);
  assert.ok(src.includes("closeUp: true") && !src.includes("char-pill") && !src.includes('class="char-tag"'));
  assert.ok(src.includes("`gardener-${gd.id}-idle`"), "only the tapped gardener's models are fetched");
});
