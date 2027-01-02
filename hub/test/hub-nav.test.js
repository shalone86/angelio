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
test("the home menu: a colored pill for each section on wide screens, the sections' feathers as tiles on phones (his pick, Dec 19)", () => {
  const html = read("index.html"), css = read("css/hub.css");
  const links = [...html.matchAll(/<a href="(\/[a-z]+\/)" style="--c:(#[0-9a-f]{6})" aria-label="[^"]+"><img class="hm-i" src="(\/[a-z]+\/icon\.svg)"/g)];
  assert.deepEqual(links.map((m) => m[1]), ["/math/", "/reading/", "/faith/", "/sing/", "/games/", "/stickers/"]);
  assert.equal(new Set(links.map((m) => m[2])).size, 6, "six different colors");
  for (const m of links) if (m[1] !== "/faith/") assert.ok(fs.existsSync(new URL(`../public${m[3]}`, import.meta.url)), m[3]); // (Watch & Sing's is its own app's)
  assert.match(css, /@media \(max-width: 720px\) \{[^@]*\.home-menu \.hm-i \{ display: block;/);
  // Math's feather is red, well away from Watch & Sing's orange
  assert.match(read("math/icon.svg"), /#b3261e/);
});
