// Which Way, Lord? and the 3D lessons on a slow iPad or computer (Jan 1, 2027): the picture gets lighter by itself, and only when that helps (pace's `ease`, core.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

/** A pretend device: `gap(ratio, shadows)` says how long one picture takes. Plays `sec` seconds and gives back how it ended. `saved`: what it remembers. */
function play(gap, { dpr = 2, sec = 40, ease = true, scene2 = null, saved = new Map(), day = 0 } = {}) {
  const store = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)) };
  const g = { devicePixelRatio: dpr, console, localStorage: store, sessionStorage: store, Date: { now: () => day * 864e5 } }; g.globalThis = g; vm.createContext(g);
  vm.runInContext(fs.readFileSync(new URL("../../apps/watch/public/js/lesson3d/core.js", import.meta.url), "utf8"), g);
  const gl = { shadowMap: { enabled: true, autoUpdate: true, needsUpdate: false } }, THREE = { BasicShadowMap: 0, PCFSoftShadowMap: 2 }, scene = { traverse() {} };
  let changes = 0, remade = 0, ready = false; const p = g.LessonCore.pace(THREE, gl, { tv: false, ease, changed: () => { assert.ok(ready, "told the page before it was ready"); changes++; } });
  ready = true; const start = p.level; let now = 1000;
  p.ready(now, undefined);                                            // the game is still loading: no scene yet
  while (now < 1000 + sec * 1000) { now += gap(p.ratio(820), gl.shadowMap.enabled); assert.equal(p.ready(now, scene), true); }
  if (scene2) { scene2.traverse = () => remade++; p.ready(now + 20, scene2); p.ready(now + 40, scene2); return remade; }
  return { ratio: p.ratio(820), step: p.level, shadows: gl.shadowMap.enabled, changes, start };
}

const BEST = { ratio: 2, step: 0, shadows: true, changes: 0, start: 0 }, OLD = (ratio, shadows) => (shadows ? 50 : 16.7);
test("a device that keeps up keeps its best picture", () => assert.deepEqual(play(() => 16.7), BEST));
test("a slow iPad drops the shadows first, then pixels, and stays there", () => {
  assert.deepEqual(play(OLD), { ratio: 1.6, step: 1, shadows: false, changes: 1, start: 0 });
  assert.equal(play((ratio) => (ratio > 1.5 ? 40 : 16.7)).step, 2);
});
test("it starts light next time, for a week, and never tells the page before it is ready (that stopped every lesson, Jan 2, 2027)", () => {
  const saved = new Map(); play(OLD, { saved });
  assert.deepEqual(play(OLD, { saved, day: 3 }), { ratio: 1.6, step: 1, shadows: false, changes: 0, start: 1 });
  assert.equal(play(OLD, { saved, day: 8 }).start, 0);
});
test("a crawling device is helped too; a hiccup now and then is not slowness", () => {
  assert.equal(play((ratio, shadows) => (shadows ? 350 : 100)).step, 2);
  let i = 0; assert.equal(play(() => (++i % 40 ? 16.7 : 400)).step, 0);
});
test("held at 30 by a battery saver: lighter doesn't help, so the best picture comes back, and isn't taken away again at once", () => {
  const saved = new Map(), r = play(() => 33.4, { saved }); assert.equal(r.step, 0); assert.equal(r.shadows, true); assert.equal(r.changes, 3);
  assert.equal(play(() => 33.4, { saved }).changes, 0);
});
test("a plain computer screen never gets too blurry, and nothing changes without `ease`", () => {
  assert.ok(play(() => 50, { dpr: 1, sec: 6 }).ratio >= 0.75);
  assert.deepEqual(play(() => 50, { ease: false }), BEST);
});
test("a lesson's other room loses its shadows too, once, when the lesson cuts to it", () => {
  assert.equal(play(OLD, { scene2: {} }), 1); assert.equal(play(() => 16.7, { scene2: {} }), 0);
});
test("the music's volume is only set when it changes: an order a picture piled up (scratchy sound on an iPad, Jan 2, 2027)", () => {
  assert.match(fs.readFileSync(new URL("../../apps/watch/public/js/lesson3d/player.js", import.meta.url), "utf8"), /if \(v === musAt\) return; musAt = v;/);
});
