import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SAINTS } from "../public/js/saints.js";
import { STAGES } from "../public/js/stages.js";
import { CARD_DESIGNS, designById, designOpen, designItems } from "../public/js/designs.js";
import { BACKS } from "../public/js/card-backs.js";
import { isItemOpen, inSeason } from "../public/js/kit/unlocks.js";
import { SIGN_CATALOG, SIGN_BY_ID, buildSign, signToScene, signStats } from "../public/js/sign-voxels.js";

const mainIds = STAGES.filter((s) => !s.endless).map((s) => s.id);

test("the 4 first card backs are open from the start; the other 17 are earned with a goal (two open in their season)", () => {
  assert.equal(mainIds.length, 6);
  assert.equal(CARD_DESIGNS.length, 21);
  assert.deepEqual(CARD_DESIGNS.slice(0, 4).map((d) => d.id), ["classic", "holo", "silver", "glass"]);
  for (const d of CARD_DESIGNS.slice(0, 4)) assert.equal(designOpen(d), true, `${d.id} should be open at 0 stars`);
  const items = designItems();
  assert.equal(items.filter((i) => i.starter).length, 4);
  const stages = new Set(STAGES.map((s) => s.id));
  for (const d of CARD_DESIGNS.slice(4)) {
    assert.equal(designOpen(d), false);
    assert.ok(d.goal?.title && d.goal?.text, `${d.id} has a goal`);
    assert.ok(d.goal.stat ? ["matches", "boardsCleared", "rushMatches", "sharpEyes"].includes(d.goal.stat) && d.goal.target > 0 : stages.has(d.goal.stage) && d.goal.stars >= 1 && d.goal.stars <= 3, `${d.id} goal uses a stat or stage that exists`);
  }
  assert.deepEqual(items.filter((i) => i.season).map((i) => i.id).sort(), ["christmas", "easter"]);
  // the first one comes after a handful of matches, and the goals spread out to long-term
  const matches = CARD_DESIGNS.filter((d) => d.goal?.stat === "matches").map((d) => d.goal.target);
  assert.ok(Math.min(...matches) <= 10 && Math.max(...matches) >= 400);
  assert.equal(new Set(CARD_DESIGNS.map((d) => d.id)).size, 21);
});

test("every card back has a name, short, icon, swatch, blurb, say, and (the newer 17) a drawing and a shader mode", () => {
  for (const d of CARD_DESIGNS) {
    for (const f of ["id", "name", "short", "icon", "swatch", "blurb", "say"]) assert.ok(d[f], `${d.id} has ${f}`);
    assert.equal(designById(d.id), d);
    if (d.goal) {
      const b = BACKS[d.id];
      assert.ok(b, `${d.id} has a drawing in card-backs.js`);
      assert.ok([0, 1, 2, 3, 4, 5, 6].includes(b.fx), `${d.id} has a shader mode`);
      assert.equal(typeof b.draw, "function");
      assert.ok(Number.isInteger(b.rim));
      assert.ok(Object.keys(b.ink).length >= 4, `${d.id} has its colours`);
    }
  }
  assert.deepEqual(Object.keys(BACKS).sort(), CARD_DESIGNS.slice(4).map((d) => d.id).sort(), "no drawing without a card back");
  assert.equal(designById("nope"), CARD_DESIGNS[0]);
  assert.ok(designItems().every((i) => i.category === "design" && i.swatch && i.name && i.say));
});

test("card3d.js shades each newer back with the one shared shader and gives the card-back pop-up a real card", () => {
  const card3d = fs.readFileSync(new URL("../public/js/card3d.js", import.meta.url), "utf8");
  const backs = fs.readFileSync(new URL("../public/js/card-backs.js", import.meta.url), "utf8");
  assert.match(card3d, /BACKS\[designKey\]/);
  assert.match(card3d, /fragmentShader: BACK_FX_FRAG/);
  assert.match(card3d, /export function previewCardBack/);
  assert.equal((backs.match(/gl_FragColor/g) ?? []).length, 1, "one fragment shader for all seventeen");
  assert.doesNotMatch(backs, /for\s*\(int /, "no loops in the shader");
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(app, /previewCardBack\(canvas/);
  assert.match(app, /surprise: true, preview: previewDesign/);
});

test("the earned card backs are seasonal or goal-based in the run tracker, and the easiest opens after a handful of matches", () => {
  const item = (id) => designItems().find((i) => i.id === id);
  const state = (stats = {}, earned = {}) => ({ stats, earned, equipped: {} });
  const none = () => 0;
  assert.equal(isItemOpen(item("classic"), { state: state(), starsById: none }), true);
  assert.equal(isItemOpen(item("dove"), { state: state({ matches: 7 }), starsById: none }), false);
  assert.equal(isItemOpen(item("dove"), { state: state({ matches: 8 }), starsById: none }), true);
  assert.equal(isItemOpen(item("candle"), { state: state({ matches: 399 }), starsById: none }), false);
  assert.equal(isItemOpen(item("chirho"), { state: state(), starsById: (id) => (id === "early" ? 2 : 0) }), true);
  assert.equal(inSeason(item("christmas"), new Date(2026, 11, 20)), true);
  assert.equal(inSeason(item("christmas"), new Date(2026, 5, 20)), false);
  assert.equal(inSeason(item("easter"), new Date(2027, 2, 28)), true);
});

test("all 36 Saints Match signs build cleanly as voxel sculpts under MagicaVoxel limits", () => {
  assert.equal(SIGN_CATALOG.length, SAINTS.length);
  for (const s of SAINTS) {
    const item = SIGN_BY_ID[s.id];
    assert.ok(item, `Missing sign-voxels entry for ${s.id}`);
    const model = buildSign(s.id);
    const stats = signStats(model);
    assert.ok(stats.count >= 80, `${s.id} has only ${stats.count} voxels`);
    assert.ok(stats.colors <= 255, `${s.id} exceeds 255 colors (${stats.colors})`);
    assert.ok(
      model.size[0] <= 32 && model.size[1] <= 32 && model.size[2] <= 32,
      `${s.id} size ${model.size.join("x")} exceeds 32`,
    );
    assert.equal(signToScene(model).length, model.voxels.length);
  }
  assert.ok(SIGN_BY_ID.agnes.camYaw > 0.8, "Lamb uses 3/4 camera angle");
  assert.ok(SIGN_BY_ID.george.camYaw > 0.8, "Dragon uses 3/4 camera angle");
});

test("sw.js precaches designs.js, card-backs.js, sign-voxels.js, and card3d.js", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const file of ["js/designs.js", "js/card-backs.js", "js/sign-voxels.js", "js/card3d.js"]) {
    assert.ok(sw.includes(`"${file}"`), `sw.js missing ${file}`);
  }
});

test("sign cards are symbol-only (no word label or Sign badge) while saint cards keep their names and speech keeps clues", () => {
  const board = fs.readFileSync(new URL("../public/js/board.js", import.meta.url), "utf8");
  const card3d = fs.readFileSync(new URL("../public/js/card3d.js", import.meta.url), "utf8");
  assert.match(board, /cardSpeech = \(card, s\) => \(card\.kind === "saint" \? s\.name : `\$\{s\.symbolLabel\}! \$\{s\.clue\}`\)/);
  assert.match(board, /mcard-face mcard-front\$\{c\.kind !== "saint" \? " sign-only" : ""\}/);
  assert.doesNotMatch(board, />\$\{esc\(s\.symbolLabel\)\}<\/span>/);
  assert.doesNotMatch(board, /:\s*"Sign"\}/);
  assert.match(card3d, /if \(card\.kind === "saint"\)\s*\{[^}]*fillText\(s\.short/s);
  assert.doesNotMatch(card3d, /s\.symbolLabel/);
  assert.doesNotMatch(card3d, /:\s*"Sign"/);
});

test("Sunlit Parchment gradient lives on .match-play, fitBoard sizes cards snugly, Meet auto-starts, and idle finger waits 3.5s", () => {
  const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  const board = fs.readFileSync(new URL("../public/js/board.js", import.meta.url), "utf8");
  assert.match(css, /\.match-play\s*\{[^}]*background:\s*radial-gradient\(/s);
  assert.match(board, /export function fitBoard\(/);
  assert.match(app, /fitBoard\(boardEl\)/);
  assert.match(app, /startAutoPlay\(5000\)/);
  assert.match(app, /pointTo\(nextIdleCard,\s*\{\s*host:\s*boardEl,\s*wait:\s*3500\s*\}\)/);
});

test("the five newest backs: Immaculate Heart, Fleur-de-lis, Jerusalem Cross, St. Peter's Keys, Lamb with Banner (each with a goal)", () => {
  const ids = ["maryheart", "fleur", "jerusalem", "keys", "lamb"];
  for (const id of ids) { assert.ok(designById(id).id === id && designById(id).goal, id); assert.ok(BACKS[id], `${id} is drawn`); }
  assert.equal(BACKS.rose.fx, 6, "Little Flower has the holo shimmer");
  assert.equal(BACKS.dove.fx, 1, "the dove is foil now");
  assert.ok(BACKS.dove.shiny.includes("olive") && BACKS.dove.shiny.includes("frame"));
  assert.equal(designById("heart").goal.stat, "rushMatches", "Sacred Heart keeps its goal");
});
