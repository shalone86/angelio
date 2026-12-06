// The intro and hand washing in app.js (his wishes, Dec 6 2026): the intro follows the kid's chef, the first two taps
// scrub soap bubbles on, the last tap's water washes them off, then a quick sparkling-clean screen (a tap skips it).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MODELS } from "../public/js/scene.js";

const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");

test("the intro is never hard-coded: home page, wash card, spoken line and picking a chef all use introFor", () => {
  assert.doesNotMatch(src, /The sisters are cooking/);
  assert.match(src, /<p class="home-sub">\$\{esc\(introFor\(cur\)\)\}<\/p>/);
  assert.match(src, /<p class="wash-intro">\$\{esc\(introFor\(who\)\)\}<\/p>/);
  assert.match(src, /`\$\{introFor\(who\)\} First, wash your hands!`/);
  assert.match(src, /sub\.textContent = introFor\(ch\);/);
  assert.match(src, /the \$\{houseOf\(myChef\(\)\)\} are cooking the parish dinner!/);
});

test("the nun and monk models are loaded so the sister and Brother Lawrence can wear them", () => {
  assert.ok(MODELS.includes("nun-idle"));
  assert.ok(MODELS.includes("monk-idle"));
});

test("washing: bubbles on two taps, water on the last, then sparkling clean hands that a tap can skip", () => {
  assert.match(src, /<span class="wash-hands" data-wash-hands>🤲<\/span>/);
  assert.match(src, /if \(washTaps < 3\) \{[\s\S]*?b\.className = "w-foam";[\s\S]*?return;\s*\}/);
  assert.match(src, /playSfx\("rinse"[\s\S]*?washSink\.classList\.add\("rinse"\)/);
  assert.match(src, /washSink\.classList\.add\("sparkle"\)[\s\S]*?"✨ Sparkling clean hands!"[\s\S]*?setTimeout\(startCooking, SPARKLE_MS\)/);
  assert.match(src, /if \(washDone\) \{ startCooking\(\); return; \}/);
  const ms = (name) => Number(src.match(new RegExp(`const ${name} = (\\d+);`))[1]);
  assert.ok(ms("RINSE_MS") + ms("SPARKLE_MS") <= 1800, "keep it quick so it doesn't slow play");
  for (const k of ["handRub", "foamIn", "foamOff", "pour", "twinkle", "handsShine"]) assert.match(css, new RegExp(`@keyframes ${k} `), k);
  assert.match(css, /\.wash-sink\.rinse \.w-foam \{ animation: foamOff/);
  assert.match(css, /prefers-reduced-motion[\s\S]*?\.wash-hands\.rub/);
});
