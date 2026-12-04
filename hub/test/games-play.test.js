// The Games page (angelio.org/games/): every game tile has a big ▶ Play that starts the game's next stage at once
// (/<game>/#/play), the rest of the tile opens the game's own menu (/<game>/#/menu), and every arcade game supports both.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { APP_LIST } from "../public/js/apps.js";

const js = fs.readFileSync(new URL("../public/games/games.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/css/hub.css", import.meta.url), "utf8");
const arcade = APP_LIST.filter((a) => a.subject === "games" && a.path);

test("each playable game tile has a big ▶ Play link to #/play, and the tile itself opens the menu", () => {
  assert.match(js, /class="game-play" href="\/\$\{a\.path\}\/#\/play"/);
  assert.match(js, /▶ Play/);
  assert.match(js, /class="game-link" href="\$\{a\.path \? `\/\$\{a\.path\}\/#\/menu`/);
  assert.match(js, /\$\{a\.path \? `<a class="game-play"/, "coming-soon tiles get no Play button");
  assert.match(css, /\.game-tile \.game-play \{[^}]*min-height: 52px/, "a big tap target");
  assert.ok(arcade.length >= 6, "the six arcade games");
});
test("every arcade game starts its next stage on #/play and opens its menu on #/menu", () => {
  for (const a of arcade) {
    const app = fs.readFileSync(new URL(`../../apps/${a.path}/public/js/app.js`, import.meta.url), "utf8");
    assert.match(app, /stageId \? stageById\(stageId\) : playStage\(\)/, `${a.path}: #/play with no stage`);
    assert.match(app, /\[\/\^menu\$\/, \(\) => viewHome\(true\)\]/, `${a.path}: #/menu`);
    assert.match(app, /firstVisit\(S, STAGES\)/, `${a.path}: a never-played kid goes straight in`);
    assert.match(app, /pickPlay\(\{ stages: STAGES/, `${a.path}: next stage`);
  }
});
