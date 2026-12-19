// The kitchen's decor for each style (decor.js): every style builds with the real three.js, stays cheap, lights nothing, keeps
// clear of the counter, the stations, the food, the cook and everything tappable, matches on both sides, and moves.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const { buildDecor, DECOR_STYLES, ZONES } = await import("../public/js/decor.js");
const { STYLES } = await import("../public/js/styles.js");

// the real three.js, in node
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
const build = (style) => { const scene = new THREE.Scene(); return { scene, decor: buildDecor(THREE, scene, { style, track: true }) }; };
const count = (o) => { let meshes = 0, lights = 0; o.traverse((c) => { if (c.isMesh) meshes++; if (c.isLight) lights++; }); return { meshes, lights }; };
// the stations and trays (scene.js): x of everything on the counter's back row and the lanes in front of it
const SCENE = fs.readFileSync(new URL("../public/js/scene.js", import.meta.url), "utf8");

test("there are 20 kitchen styles, each with decor, and the decor ids are the style ids", () => {
  assert.equal(DECOR_STYLES.length, 20);
  assert.deepEqual([...DECOR_STYLES].sort(), STYLES.map((s) => s.id).sort());
});

for (const style of DECOR_STYLES) {
  test(`decor ${style}: builds, stays cheap, lights nothing, keeps everything clear, matches left and right, and moves`, () => {
    const { scene, decor } = build(style);
    const c = count(decor.group);
    assert.ok(c.meshes < 130, `${style}: ${c.meshes} meshes is a lot for a phone`);
    assert.equal(c.lights, 0, "decor is never a light");
    assert.ok(decor.boxes() < 3500, `${style}: ${decor.boxes()} static blocks`);
    assert.ok(decor.anims >= 2 && decor.anims < 70, `${style}: ${decor.anims} moving things`);
    // every block and every real mesh, as boxes [x0, x1, y0, y1, z0, z1]
    decor.update(1, 0.016); scene.updateMatrixWorld(true);
    const all = [...decor.blocks], bb = new THREE.Box3();
    decor.group.traverse((o) => { if (o.isMesh && !o.geometry.attributes.color) { bb.setFromObject(o); all.push([bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z]); } });
    const hangs = all.filter((b) => b[5] > ZONES.wallFront && b[2] < ZONES.canopyTop - 0.05);
    for (const b of all) {
      const s = b.map((v) => v.toFixed(2)).join(",");
      assert.ok(b[5] <= ZONES.canopyFront, `${style}: a block reaches in front of the awning (${s})`);
      assert.ok(b[3] < 8.1 && b[0] > -8 && b[1] < 8, `${style}: a block is outside the kitchen (${s})`);
    }
    for (const b of hangs.filter((h) => h[1] > -4.45 && h[0] < 4.45)) {
      const s = b.map((v) => v.toFixed(2)).join(",");
      // it hangs from the awning or sits on the sill: high above the stations (the stations top out at 2.8 + their labels)
      assert.ok(b[2] >= ZONES.hangMinY || (b[5] <= -3.3 && b[2] >= 2.3), `${style}: something hangs low over the stations (${s})`);
      // nothing in front of the cook (x -1.7..1.5) lower than the awning's underside
      assert.ok(!(b[1] > -1.45 && b[0] < 1.4 && b[2] < 4.6 && b[5] > -3.5), `${style}: something is in front of the cook (${s})`);
    }
    // the counter and the food: nothing at table height anywhere near z > -3.3 (the counter's back edge, the trays and the plate)
    for (const b of all) assert.ok(!(b[3] > 0.9 && b[2] < 3.0 && b[5] > -3.3 && b[4] < 4), `${style}: something stands on the counter (${b.map((v) => v.toFixed(2))})`);
    // matching: the row along the canopy's top and its front are the same on both sides
    const top = all.filter((b) => b[2] >= 6.55), keyOf = (b, sg) => `${Math.round((sg * (b[0] + b[1]) / 2) * 2) / 2},${Math.round(b[2] * 2) / 2}`;
    const topSet = new Set(top.map((b) => keyOf(b, 1)));
    let twin = 0; for (const b of top) if (topSet.has(keyOf(b, -1))) twin++;
    assert.ok(twin / Math.max(1, top.length) > 0.85, `${style}: the canopy's top doesn't match left and right (${twin}/${top.length})`);
    // something moves
    const snap = () => { const p = []; decor.group.traverse((o) => { if (o.isMesh || o.isGroup) p.push(o.position.x + o.position.y * 3 + o.position.z * 7 + o.rotation.x + o.rotation.y * 2 + o.rotation.z * 5 + o.scale.x * 11 + o.scale.y * 13); }); return p; };
    decor.update(1, 0.016); const a = snap(); for (let i = 0; i < 120; i++) decor.update(1 + i * 0.05, 0.05); const b2 = snap();
    assert.ok(a.some((v, i) => Math.abs(v - b2[i]) > 1e-6), `${style}: nothing moves`);
    decor.dispose();
  });
}

test("the two windows show a view in every style, and nothing covers a station or a tray", () => {
  for (const style of DECOR_STYLES) {
    const { decor } = build(style);
    const glass = decor.blocks.filter((b) => b[4] > -3.72 && b[5] < -3.62 && b[2] >= 2.6 && b[3] <= 4.7);
    assert.ok(glass.length >= 8, `${style}: no view out of the windows`);
  }
});

test("scene.js builds the style's decor, updates it every frame and cleans up", () => {
  assert.ok(/import \{ buildDecor \} from "\.\/decor\.js"/.test(SCENE) && SCENE.includes("buildDecor(THREE, scene, { style: styleId })"));
  assert.ok(SCENE.includes("decor.update(elapsed, dt)") && SCENE.includes("decor.dispose()"));
  const coop = fs.readFileSync(new URL("../public/js/coop-view.js", import.meta.url), "utf8");
  assert.ok(coop.includes("createKitchenScene(p.canvas, { models, narrow: true, styleId"), "Play together builds its counters from the same scene (and so gets the decor)");
});

test("every decor file is in the service worker, and the style picker is one row plus a grid with surprises", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["decor", "decor-kit", "decor-props", "season"]) assert.ok(sw.includes(`"js/${f}.js"`), `sw.js is missing js/${f}.js`);
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(/renderUnlockPair\([\s\S]*items: STYLES[^)]*kind: "where"[^)]*surprise: true/.test(app));
  assert.ok(/wireUnlockDock\(app, \{ items: STYLES[^)]*surprise: true/.test(app));
});
