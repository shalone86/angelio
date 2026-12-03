// The home page fills its catalog (#apps) from hub.js after the first paint. What sits below it (the Games box first)
// stays hidden until then, so it doesn't flash near the top and jump down; it shows after 3s even with no script.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/css/hub.css", import.meta.url), "utf8");

test("the Games box waits for the catalog above it, with a no-script fallback", () => {
  assert.ok(html.includes('<div id="apps"></div>'), "the catalog starts empty (so :empty matches)");
  assert.ok(html.indexOf('<div id="apps"></div>') < html.indexOf('<section class="subject" id="games"'), "Games comes after it");
  assert.match(css, /#apps:empty ~ \* \{ visibility: hidden; animation: show-late 0s 3s forwards; \}/);
  assert.match(css, /@keyframes show-late \{ to \{ visibility: visible; \} \}/);
});
