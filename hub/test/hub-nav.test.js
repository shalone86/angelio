import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");

test("the arcade home page has no Coming soon section", () => {
  const html = read("games/index.html"), js = read("games/games.js");
  assert.ok(!/coming soon/i.test(html));
  assert.ok(!html.includes('id="soon"'));
  assert.ok(!js.includes('getElementById("soon")'));
});
test("the home page has the Sticker World and Diorama buttons side by side", () => {
  const html = read("index.html");
  assert.match(html, /<p class="sticker-world-action"><a class="sticker-world-button" href="\/stickers\/">[^<]*<\/a><a class="sticker-world-button" href="\/games\/diorama\/">🧱 Build a Diorama<\/a><\/p>/);
});
test("every page with the shared header gets the Who's playing button (the old 2+ kids face is gone from hub pages)", () => {
  const ui = read("js/skill-search-ui.js");
  assert.match(ui, /Who's playing\? Switch or add a kid/);
  assert.match(ui, /\/kids\/\?back=/);
  assert.match(ui, /"🙂"/);
  assert.match(ui, /activeKid\(\)/);
  assert.match(read("css/skill-search.css"), /\.kid-btn \{[^}]*width: 48px; height: 48px/);
  for (const p of ["index.html", "games/index.html", "stickers/index.html"]) assert.ok(!read(p).includes("mountFaceButton"), p);
  for (const p of ["index.html", "games/index.html", "math/index.html", "reading/index.html", "stickers/index.html", "today/index.html"]) assert.ok(read(p).includes("/js/skill-search-ui.js"), p);
});
