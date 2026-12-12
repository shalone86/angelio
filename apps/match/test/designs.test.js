import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SAINTS } from "../public/js/saints.js";
import { STAGES } from "../public/js/stages.js";
import { CARD_DESIGNS, designById, designOpen } from "../public/js/designs.js";
import { SIGN_CATALOG, SIGN_BY_ID, buildSign, signToScene, signStats } from "../public/js/sign-voxels.js";

const mainIds = STAGES.filter((s) => !s.endless).map((s) => s.id);
const stars = (map) => (id) => map[id] ?? 0;

test("all 4 card styles (Classic, Holo, Silver, Glass) are open immediately for kids to pick", () => {
  assert.equal(mainIds.length, 6);
  const none = stars({});
  for (const d of CARD_DESIGNS) {
    assert.equal(designOpen(d, none, mainIds), true, `${d.id} should be open at 0 stars`);
  }
  assert.equal(CARD_DESIGNS.length, 4);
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

test("sw.js precaches designs.js, sign-voxels.js, and card3d.js", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const file of ["js/designs.js", "js/sign-voxels.js", "js/card3d.js"]) {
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
