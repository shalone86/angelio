import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SAINTS } from "../public/js/saints.js";
import { HELPERS, helperItems, helperById } from "../public/js/helpers.js";
import { designItems } from "../public/js/designs.js";
import { recolor } from "../public/js/looks.js";
import { charTiles, tileSvg, tilePath } from "../../../tools/char-tiles.mjs";

const src = (f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const hex = /^#[0-9a-f]{6}$/i;

test("every saint has hair, skin and eyes, and none keeps the teal marker hair", () => {
  assert.equal(SAINTS.length, 36);
  for (const s of SAINTS) {
    for (const k of ["hair", "skin", "eyes"]) assert.match(s.look[k], hex, `${s.id} ${k}`);
    assert.notEqual(s.look.hair.toLowerCase(), "#255359", s.id);
    assert.notEqual(s.look.hair.toLowerCase(), "#2e5fa8", `${s.id} hair is a veil color`);
  }
  const skin = (id) => SAINTS.find((s) => s.id === id).look.skin;
  assert.equal(skin("bakhita"), "#5a3622");
  assert.ok(parseInt(skin("kateri").slice(1, 3), 16) < 0xb0, "Kateri's skin is darker");
});

test("a saint's own model is recolored with his look (hair, skin, eyes), not left in marker colors", () => {
  assert.match(src("portraits.js"), /const look = saint\.look;/);
  assert.ok(!/custom \? null : saint\.look/.test(src("portraits.js")));
  const thomas = SAINTS.find((s) => s.id === "thomas");
  assert.equal(recolor("#255359", thomas.look), thomas.look.hair);
  assert.equal(recolor("#0066ff", thomas.look), thomas.look.eyes);
  assert.equal(recolor("#cccc99", thomas.look), thomas.look.skin);
  assert.equal(recolor("#123456", thomas.look), "#123456", "painted colors stay");
});

test("each helper has a face: the saint's own model and look; the starter is the altar server", () => {
  assert.equal(HELPERS.length, 7);
  for (const h of HELPERS) assert.equal(h.img, `img/chars/${h.id}.svg`);
  for (const i of helperItems()) assert.equal(i.img, `img/chars/${i.id}.svg`);
  assert.equal(helperItems().filter((i) => i.starter).length, 1);
  assert.equal(helperById("lucy").saintId, "lucy");
});

test("the helpers' pictures match tools/char-tiles.mjs and trip mode saves them", async () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const tiles = (await charTiles()).filter((t) => t.app === "match");
  assert.equal(tiles.length, HELPERS.length);
  for (const t of tiles) {
    assert.equal(fs.readFileSync(tilePath(t), "utf8"), tileSvg(t), `${t.id}.svg drifted: run node tools/char-tiles.mjs`);
    assert.ok(sw.includes(`"img/chars/${t.id}.svg"`), `${t.id}.svg is not in sw.js ASSETS`);
  }
});

test("home: a helper card (WHO), a table card (WHERE) and a wide card-back card (CARDS) under them; the old pill lists are gone", () => {
  const app = src("app.js");
  assert.ok(app.includes("renderUnlockPair") && app.includes('kind: "who"') && app.includes('kind: "where"'));
  assert.ok(app.includes('kind: "what"') && /renderUnlockDock\(\{ \.\.\.CARD_DOCK, compact: true, solo: true/.test(app), "the card back is a wide card under the pair");
  assert.ok(!/renderUnlockDock\(\{ \.\.\.DESIGN_DOCK, compact: true/.test(app), "no plain card-back row on home");
  assert.match(app, /\.\.\.HELPER_DOCK, S, starsById, preview: previewHelper/);
  assert.ok(!app.includes('class="char-dock"') && !app.includes('class="design-dock"') && !app.includes("data-helper="));
  assert.ok(app.includes('data-pace="calm"'), "the Calm/Arcade toggle stays");
  assert.ok(app.includes("${helperFace(helper)}") && src("race.js").includes("${helperFace(helper)}"), "the helper's face is in the play bubble");
});

test("finish: one helper card and one card-back card (no chip lists); Play together: rows that open the grid", () => {
  const app = src("app.js");
  assert.ok(/renderUnlockDock\(\{ \.\.\.HELPER_DOCK, S, starsById, compact: true, solo: true \}\)/.test(app));
  assert.ok(/renderUnlockDock\(\{ \.\.\.CARD_DOCK, S, starsById, compact: true, solo: true \}\)/.test(app));
  assert.ok(!app.includes("Pick your Patron Helper") && !app.includes("data-pick-design") && !app.includes("data-pick="));
  const fn = app.slice(app.indexOf("function addPickRows"), app.indexOf("function viewPlay"));
  assert.ok(/openUnlockSheet/.test(fn) && /mem = getUnlockState\(S\)/.test(fn) && !/equipItem\(S|S\.setSetting/.test(fn), "per-row picks must not touch the saved state");
  assert.ok(/pendingHelper = shared\.helper/.test(app));
});

test("card backs are kit items: 4 open from the start, 17 earned", () => {
  assert.equal(designItems().length, 21);
  assert.equal(designItems().filter((d) => d.starter).length, 4);
  assert.ok(designItems().every((d) => d.swatch));
});

test("kit: a third kind, \"what\" (CARDS), is a card-shaped card with its own tag; who/where are unchanged", async () => {
  const { renderUnlockDock, renderUnlockPair, dockKind } = await import("../public/js/kit/unlocks.js");
  const S = { settings: () => ({ unlocks: { stats: {}, earned: {}, equipped: {} } }), setSetting() {} };
  const items = [{ id: "a", category: "design", name: "Classic", icon: "🃏", swatch: "#123", starter: true, img: "data:image/png;base64,AA" }];
  const html = renderUnlockDock({ items, category: "design", label: "Your card back", kind: "what", tag: "CARDS", S, compact: true });
  assert.match(html, /class="unlock-dock compact ucard what"/);
  assert.ok(html.includes(">CARDS<") && html.includes("Your card back") && html.includes("Classic") && html.includes('class="sw-img"') && /Change <i>1\/1<\/i>/.test(html));
  assert.equal(dockKind("what"), "what");
  const who = renderUnlockDock({ items, category: "who", label: "Your helper", kind: "who", S, compact: true });
  assert.ok(who.includes(">WHO<") && !who.includes("data-tag"));
  assert.ok(renderUnlockDock({ items, category: "design", label: "c", kind: "what", S, compact: true, solo: true }).includes("ucard what solo"));
  assert.ok(renderUnlockPair({ items, category: "who", label: "a", kind: "who", S }, { items, category: "where", label: "b", kind: "where", S }).startsWith('<div class="unlock-pair">'));
});
