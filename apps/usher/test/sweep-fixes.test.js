// Bug sweep fixes (source checks: this is DOM code): leaving a round releases the controller and the resize listener,
// a failed first art load isn't kept, and each side's own usher speaks at the pew.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");

test("the round's cleanup releases the gamepad handler and the resize listener", () => {
  assert.match(src, /let alive = true, raf = 0, nave = null, stopGp = null, onResize = null;/);
  assert.match(src, /const releaseInput = \(\) => \{ stopGp\?\.\(\); stopGp = null; if \(onResize\) removeEventListener\("resize", onResize\); onResize = null; \};/);
  assert.match(src, /return \(\) => \{ alive = false;[^}]*releaseInput\(\);/);
  assert.match(src, /cancelAnimationFrame\(raf\); releaseInput\(\); nave\.dispose\(\)/); // finish
  assert.match(src, /onResize = fitView; addEventListener\("resize", fitView\)/);
  assert.match(src, /\n    stopGp = registerGamepadHandler\(/);
});

test("peekArt forgets a failed (empty) first load", () => {
  assert.match(src, /if \(!Object\.keys\(models\)\.length\) peekArt = null;/);
});

test("the at-pew line uses the usher of the side that reached the pew", () => {
  assert.match(src, /\(whoBy\?\.\[side \?\? "blue"\] \?\? who\)\.noScoot/);
});
