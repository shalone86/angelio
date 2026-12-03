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
  assert.ok(!html.includes("sticker-world-button"), "no small pill on home");
});
test("hub.js adds game of the day, Sticker World and the Diorama as tiles", () => {
  assert.match(hub, /#games \.tiles/);
  assert.match(hub, /Game of the day/);
  assert.match(hub, /"\/stickers\/"/);
  assert.match(hub, /\/games\/diorama\//);
});
