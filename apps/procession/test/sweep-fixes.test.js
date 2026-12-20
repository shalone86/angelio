// Bug sweep fixes (source checks: WebGL code): the road gives its context back, and no WebGL doesn't throw.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");

test("dispose() releases the WebGL context", () => {
  assert.match(road, /R\.dispose\(\);\s*R\.forceContextLoss\?\.\(\);/);
});

test("a device with no WebGL gets a message, or a quiet preview, never an uncaught error", () => {
  assert.equal((app.match(/try \{ road = createRoad\(/g) ?? []).length, 3);
  assert.match(app, /catch \{ road = null; say\(bubble, "This screen can't show the road/);
});
