import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const hub = fs.readFileSync(new URL("../public/js/hub.js", import.meta.url), "utf8");

test("home Games is a tinted panel like the other sections, with the Games app card", () => {
  const m = /<section class="subject" id="games"[^>]*style="--c:#[0-9a-f]{6}"><h2>[\s\S]*?<div class="tiles">([\s\S]*?)<\/div><\/section>/.exec(html);
  assert.ok(m, "games section");
  assert.match(m[1], /class="tile-go" href="\/games\/"/);
  assert.match(m[1], /<img src="\/games\/icon\.svg"/);
  assert.match(m[1], /class="tile-say" data-say=/);
  assert.ok(!html.includes("games-banner"));
  assert.match(html, /<\/section>\s*<p class="sticker-world-action"><a class="sticker-world-button" href="\/stickers\/">🌍 Play in Sticker World<\/a><a class="sticker-world-button" href="\/games\/diorama\/">🧱 Build a Diorama<\/a><\/p>/, "Sticker World and Diorama pills under the panel");
});
test("hub.js adds game of the day and two more games as tiles, no Sticker World or Diorama tile", () => {
  assert.match(hub, /#games \.tiles/);
  assert.match(hub, /Game of the day/);
  assert.match(hub, /\[2, 4, 6\]/);
  assert.ok(!hub.includes("/games/diorama/"));
  assert.ok(!hub.includes("iconTile"));
});
