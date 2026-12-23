// His wish, Dec 23: "We need a button to move the procession left and right, maybe r and l triggers and bumpers".
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8"), css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");

test("a bumper or a trigger steers the procession a lane left or right", () => {
  assert.match(app, /\(cur\.lb && !prev\.lb\) \|\| \(cur\.lt && !prev\.lt\)\) doSteer\(-1, true\)/);
  assert.match(app, /\(cur\.rb && !prev\.rb\) \|\| \(cur\.rt && !prev\.rt\)\) doSteer\(1, true\)/);
});

test("with a controller in use, the ◀ ▶ buttons show LB and RB", () => {
  assert.match(app, /id="steer-l"[^>]*>◀<i class="gp-steer"[^>]*>LB<\/i>/);
  assert.match(app, /id="steer-r"[^>]*>▶<i class="gp-steer"[^>]*>RB<\/i>/);
  assert.match(css, /html\.gp-on \.steer-btn \.gp-steer \{ display: inline-block; \}/);
  assert.match(css, /\.steer-btn \.gp-steer \{ display: none;/);
});
