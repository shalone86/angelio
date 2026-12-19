// Walking by distance (kit/walk.js): the frame comes from the ground covered, never from a clock or a model's own fps.
import test from "node:test";
import assert from "node:assert/strict";
import { STRIDE, STRIDE_OVERRIDES, bodySize, boundsOf, stepLength, walkFrame, createWalker, tagWalk, showWalk } from "../../kit/walk.js";

const person = { w: 8, h: 20, d: 5 }, dog = { w: 6, h: 10, d: 24 };

test("distance picks the frame, wrapping around the cycle", () => {
  assert.equal(walkFrame(0, 2, 4), 0);
  assert.equal(walkFrame(1.9, 2, 4), 0);
  assert.equal(walkFrame(2, 2, 4), 1);
  assert.equal(walkFrame(7.9, 2, 4), 3);
  assert.equal(walkFrame(8, 2, 4), 0);
  assert.equal(walkFrame(-2, 2, 4), 3);
  assert.equal(walkFrame(5, 2, 1), 0);   // a single frame never changes
  assert.equal(walkFrame(5, 0, 4), 0);   // no stride known: stay put
});

test("one full cycle covers one stride whatever the frame count, so feet stay planted", () => {
  for (const n of [2, 4, 6, 8]) {
    const step = stepLength("x", person, n);
    assert.ok(Math.abs(step * n - STRIDE * 20) < 1e-9);
    assert.equal(walkFrame(step * n * 3 + 0.01, step, n), 0); // back at the start after whole cycles
  }
});

test("speed independence: the same ground gives the same frame, however fast or slow it was covered", () => {
  const step = stepLength("x", person, 4);
  const run = (speed) => { const w = createWalker(); let x = 0; for (let t = 0; t < 1; t += 1 / 60) { x += speed / 60; w.advance(x, 0, 1); } return w; };
  const slow = run(6), fast = run(18);
  assert.equal(walkFrame(slow.dist * 3, step, 4), walkFrame(fast.dist, step, 4));
  assert.ok(Math.abs(fast.dist - 3 * slow.dist) < 1e-6);
  // hurrying steps faster: three times the speed, three times the frames per second
  assert.ok(fast.dist / step > 2.9 * (slow.dist / step));
});

test("standing still holds the frame; a teleport (reset) adds no distance", () => {
  const w = createWalker();
  w.advance(0, 0); w.advance(5, 0);
  const d = w.dist;
  for (let i = 0; i < 30; i++) w.advance(5, 0);
  assert.equal(w.dist, d);
  w.x = null; w.advance(500, 500);
  assert.equal(w.dist, d);
});

test("model scale and a moving road are accounted for", () => {
  const w = createWalker();
  w.advance(0, 0, 2); w.advance(10, 0, 2);
  assert.equal(w.dist, 5);              // 10 world units at 2 world units per model unit
  // marching in place while the road scrolls 4 per frame under them: they walk the 4 the road moved
  const r = createWalker();
  r.advance(0, 0, 1, 0, 0); r.advance(0, 0, 1, 0, 4); r.advance(0, 0, 1, 0, 4);
  assert.equal(r.dist, 8);
  // and a character carried along WITH the road (an obstacle that stands on it) walks nothing
  const c = createWalker();
  c.advance(0, 0, 1, 0, 0); c.advance(0, 4, 1, 0, 4); c.advance(0, 8, 1, 0, 4);
  assert.equal(c.dist, 0);
});

test("stride follows the model's size: tall and short both look right; long animals use their length", () => {
  const tall = stepLength("a", { w: 8, h: 30, d: 5 }, 4), short = stepLength("b", { w: 6, h: 15, d: 4 }, 4);
  assert.ok(Math.abs(tall / short - 2) < 1e-9);
  assert.equal(bodySize(person), 20);
  assert.equal(bodySize(dog), 0.8 * 24);
  assert.ok(stepLength("dog", dog, 4) > stepLength("cat", { w: 3, h: 6, d: 10 }, 4));
});

test("bounds come from the cells (y is up)", () => {
  assert.deepEqual(boundsOf([[0, 0, 0], [3, 9, 1], [-2, 4, 2]]), { w: 6, h: 10, d: 3 });
  assert.deepEqual(boundsOf([]), { w: 0, h: 0, d: 0 });
});

test("per-slug override table replaces the stride factor", () => {
  const base = stepLength("monk-walk", person, 4);
  assert.equal(stepLength("monk-walk", person, 4, { "monk-walk": 2 * STRIDE }), 2 * base);
  assert.equal(stepLength("monk-walk", person, 4, { other: 5 }), base);
  assert.equal(typeof STRIDE_OVERRIDES, "object");
});

test("tagWalk + showWalk show exactly one frame, by distance; no stride falls back", () => {
  const mk = (n) => ({ userData: { frames: Array.from({ length: n }, () => ({ visible: false })) } });
  const g = tagWalk(mk(4), "monk-walk", [[0, 0, 0], [7, 19, 4]]);
  assert.ok(g.userData.walkStep > 0);
  showWalk(g, g.userData.walkStep * 2.5);
  assert.deepEqual(g.userData.frames.map((f) => f.visible), [false, false, true, false]);
  let called = 0; const h = mk(3); showWalk(h, 9, () => called++);
  assert.equal(called, 1);
});

test("every game that walks his 3D people steps them by distance (kit/walk.js) and keeps its own identical copy", async () => {
  const fs = await import("node:fs");
  const kit = fs.readFileSync(new URL("../../kit/walk.js", import.meta.url), "utf8");
  // (Procession left this list Dec 19, 2026: its column marches in place on a scrolling road, so it steps to one beat and the helper at
  // his drawn fps: apps/procession/public/js/gait.js, test/people.test.js)
  const games = { porter: "gate.js", usher: "nave.js", garden: "plot.js", kitchen: "scene.js", candles: "church.js" };
  for (const [app, file] of Object.entries(games)) {
    const src = fs.readFileSync(new URL(`../../apps/${app}/public/js/${file}`, import.meta.url), "utf8");
    assert.match(src, /from "\.\/kit\/walk\.js"/, `${app} imports kit/walk.js`);
    assert.match(src, /createWalker\(\)/, `${app} tracks the ground walked`);
    assert.equal(fs.readFileSync(new URL(`../../apps/${app}/public/js/kit/walk.js`, import.meta.url), "utf8"), kit, `${app}'s copy matches kit/walk.js`);
    assert.match(fs.readFileSync(new URL(`../../apps/${app}/public/sw.js`, import.meta.url), "utf8"), /js\/kit\/walk\.js/, `${app} sw.js lists kit/walk.js`);
  }
});

test("Porter's gate: its own update (which draws) wins over the unit's, or one player sees a black screen", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("../../apps/porter/public/js/gate.js", import.meta.url), "utf8");
  assert.match(src, /return \{ \.\.\.rest, update, resize/);
});
