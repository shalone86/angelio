// Which Way, Lord? and the 3D lessons on a slow iPad or computer (Jan 1, 2027): the picture gets lighter by itself, and only when that helps (pace's `ease`, core.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

/** A pretend device: `gap(ratio, quick)` says how long one picture takes. Plays `sec` seconds and gives back how it ended. */
function play(gap, { dpr = 2, sec = 40, ease = true, scene2 = null } = {}) {
  const g = { devicePixelRatio: dpr, console }; g.globalThis = g; vm.createContext(g);
  vm.runInContext(fs.readFileSync(new URL("../../apps/watch/public/js/lesson3d/core.js", import.meta.url), "utf8"), g);
  const gl = { shadowMap: { enabled: true, autoUpdate: true, needsUpdate: false } }, THREE = { BasicShadowMap: 0, PCFSoftShadowMap: 2 }, scene = { traverse() {} };
  let changes = 0, remade = 0; const p = g.LessonCore.pace(THREE, gl, { tv: false, ease, changed: () => changes++ });
  scene2 && (scene2.traverse = () => remade++); let now = 1000, drawnShadows = 0, n = 0;
  while (now < 1000 + sec * 1000) { now += gap(p.ratio(820), gl.shadowMap.type === 0); assert.equal(p.ready(now, scene), true); n++; if (gl.shadowMap.autoUpdate || gl.shadowMap.needsUpdate) { drawnShadows++; gl.shadowMap.needsUpdate = false; } }
  if (scene2) { p.ready(now + 20, scene2); p.ready(now + 40, scene2); return remade; }
  return { ratio: p.ratio(820), step: p.level, type: gl.shadowMap.type, changes, shadows: drawnShadows / n };
}

test("a device that keeps up keeps its best picture", () => {
  assert.deepEqual(play(() => 16.7), { ratio: 2, step: 0, type: 2, changes: 0, shadows: 1 });
});
test("a slow iPad gets lighter until it is smooth, and stays there", () => {
  const r = play((ratio) => (ratio > 1.7 ? 33.4 : 16.7)); assert.equal(r.step, 1); assert.equal(r.changes, 1); assert.equal(r.type, 2);
  const w = play((ratio, quick) => (quick ? 16.7 : 50)); assert.equal(w.step, 2); assert.equal(w.changes, 2); assert.ok(w.shadows < 0.7, "shadows every other picture");
});
test("a crawling device is helped too; a hiccup now and then is not slowness", () => {
  assert.ok(play((ratio, quick) => (quick ? 100 : 350)).step === 3);
  let i = 0; assert.equal(play(() => (++i % 40 ? 16.7 : 400)).step, 0);
});
test("held at 30 by a battery saver: lighter doesn't help, so the best picture comes back and stays", () => {
  const r = play(() => 33.4); assert.equal(r.step, 0); assert.equal(r.ratio, 2); assert.equal(r.type, 2); assert.equal(r.changes, 4);
});
test("a plain computer screen never gets too blurry, and nothing changes without `ease`", () => {
  assert.equal(play(() => 50 , { dpr: 1, sec: 7 }).ratio >= 0.75, true);
  assert.deepEqual(play(() => 50, { ease: false }), { ratio: 2, step: 0, type: 2, changes: 0, shadows: 1 });
});
test("a lesson's other room gets the quick shadows too, once, when the lesson cuts to it", () => {
  assert.equal(play((ratio, quick) => (quick ? 16.7 : 50), { scene2: {} }), 1);
  assert.equal(play(() => 16.7, { scene2: {} }), 0);
});
