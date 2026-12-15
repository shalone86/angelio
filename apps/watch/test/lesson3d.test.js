// Watch & Sing's copy of the 3D lesson engine matches the workshop's (tools/lesson3d-sync.mjs), and the service worker
// saves every file of it, so a click-along lesson plays offline.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lesson3dFiles } from "../../../tools/lesson3d-sync.mjs";

const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public");

test("the 3D lesson engine here is the workshop's (run node tools/lesson3d-sync.mjs)", () => {
  for (const [rel, text] of Object.entries(lesson3dFiles())) {
    const f = path.join(PUB, rel);
    assert.ok(fs.existsSync(f), `${rel} is missing`);
    assert.equal(fs.readFileSync(f, "utf8"), text, `${rel} differs from the workshop's`);
  }
});

test("the service worker saves every file of it", () => {
  const sw = fs.readFileSync(path.join(PUB, "sw.js"), "utf8");
  for (const rel of Object.keys(lesson3dFiles())) assert.ok(sw.includes(`"${rel}"`), `sw.js ASSETS lacks ${rel}`);
});

test("lesson3d.html only loads lesson files from Watch & Sing's media", () => {
  const html = fs.readFileSync(path.join(PUB, "lesson3d.html"), "utf8");
  const m = html.match(/if \(!(\/.+?\/)\.test\(src\)/);
  assert.ok(m, "the src check is there");
  const re = eval(m[1]);
  assert.ok(re.test("media/studio/2026/12/click-along-abc123.json"));
  for (const bad of ["https://evil.example/x.json", "//evil.example/x.json", "media/x.js", "javascript:alert(1)"]) assert.ok(!re.test(bad), bad);
});
