// The road's decor (decor.js, decor-stages.js, decor-banners.js): every stage and every banner builds with the real three.js, stays cheap,
// lights nothing, keeps off the lanes' hazard space, never covers a hazard, moves, and is disposed cleanly.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const { createDecor, BANNER_DECOR, STAGE_DECOR_IDS, TILE_LEN, TILES, FOG } = await import("../public/js/decor.js");
const { FX_MAX } = await import("../public/js/decor-banners.js");
const { ROAD_X, LAMP_X0, LAMP_X1, CAP_X0, CAP_X1, OVERHEAD_Y } = await import("../public/js/decor-props.js");
const { FLAIR } = await import("../public/js/flair.js");
const { STAGES } = await import("../public/js/stages.js");

const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
const build = (stageId, flairId, o = {}) => {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog("#7ac8ff", 135, 225);
  const procGroup = new THREE.Group(); scene.add(procGroup);
  return { scene, procGroup, decor: createDecor({ THREE, scene, procGroup, stageId, flairId, track: true, ...o }) };
};
const count = (o) => { let meshes = 0, lights = 0; o.traverse((c) => { if (c.isMesh) meshes++; if (c.isLight) lights++; }); return { meshes, lights }; };
const flat = (b) => b[3] - b[2] <= 0.1;
const tileZ = (k) => k.group.position.z + (k.group.parent?.position.z ?? 0); // (a tile is two groups: near the road and the edge of town)
/** Bounds [x0, x1, y0, y1, z0, z1] of the real (moving) meshes, in the parent group's coordinates, at the moment. */
function realBounds(group, root) {
  const out = [], bb = new THREE.Box3(); root.updateMatrixWorld(true);
  group.traverse((o) => { if (o.isMesh && !o.geometry.attributes.color && !o.isInstancedMesh) { bb.setFromObject(o); out.push([bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z]); } });
  return out;
}
/** The rules of the road (decor-props.js): the tarmac only gets flat patches or things 16+ up; the lamps' strip stays empty under 16. */
function checkRoadRules(label, boxes) {
  for (const b of boxes) {
    const s = b.map((v) => v.toFixed(2)).join(",");
    const ax0 = Math.min(Math.abs(b[0]), Math.abs(b[1])), ax1 = Math.max(Math.abs(b[0]), Math.abs(b[1])), crosses = b[0] < 0 && b[1] > 0;
    const onTarmac = crosses || ax0 < ROAD_X - 1e-6;
    if (!flat(b) && b[2] < OVERHEAD_Y - 1e-6) {
      assert.ok(!onTarmac, `${label}: a block stands on the tarmac (${s})`);
      assert.ok(!(ax1 > LAMP_X0 && ax0 < LAMP_X1), `${label}: a block stands in the lamps' strip (${s})`);
      if (b[3] > 14.5) assert.ok(!(ax1 > CAP_X0 && ax0 < CAP_X1), `${label}: a tall block reaches the lamps' caps (${s})`);
    }
    if (!flat(b)) assert.ok(b[4] >= -1.01 && b[5] <= TILE_LEN + 1.01, `${label}: a block is outside its tile (${s})`);
  }
}

test("there is decor for all 5 stages and all 22 banners, by the same ids", () => {
  assert.deepEqual([...STAGE_DECOR_IDS].sort(), STAGES.map((s) => s.id).sort());
  assert.deepEqual(Object.keys(BANNER_DECOR).sort(), FLAIR.map((f) => f.id).sort());
});

for (const stage of STAGE_DECOR_IDS) {
  test(`stage ${stage}: builds, stays cheap, lights nothing, keeps off the hazards' space, and disposes`, () => {
    const { scene, decor, procGroup } = build(stage, "classic");
    const c = count(decor.root);
    assert.equal(c.lights, 0, "decor is never a light");
    assert.ok(c.meshes < 150, `${stage}: ${c.meshes} meshes is a lot for a phone`);
    assert.ok(decor.boxes() / TILES < 1900, `${stage}: ${(decor.boxes() / TILES) | 0} blocks a tile`);
    for (const k of decor.kits) { checkRoadRules(stage, k.seen); assert.ok(k.anims.length < 40, `${stage}: ${k.anims.length} moving things in a tile`); }
    decor.update(1, 0.016, 0);
    for (const k of decor.kits) checkRoadRules(`${stage} (moving)`, realBounds(k.group, scene).map((b) => [b[0], b[1], b[2], b[3], b[4] - tileZ(k), b[5] - tileZ(k)]));
    // each tile is its own (same stage, different details), and the road scrolls: the tiles come back round
    const zs = decor.tiles.map((t) => t.position.z); decor.update(2, 0.016, 10);
    assert.ok(decor.tiles.every((t, i) => Math.abs(t.position.z - zs[i] - 10) < 1e-6 || t.position.z < zs[i]), "tiles scroll with the road");
    decor.update(3, 0.016, TILES * TILE_LEN * 3 + 5);
    assert.ok(decor.tiles.every((t) => t.position.z <= 80 && t.position.z >= -175), "tiles wrap round");
    // dispose: everything freed, the scene empty, the haze back where it was
    const geos = []; decor.root.traverse((o) => { if (o.geometry && !geos.includes(o.geometry)) geos.push(o.geometry); });
    let freed = 0; for (const g of geos) g.addEventListener("dispose", () => freed++);
    decor.dispose();
    assert.equal(freed, geos.length, `${stage}: not every geometry was freed (${freed}/${geos.length})`);
    assert.equal(scene.children.includes(decor.root), false);
    assert.equal(scene.fog.near, 135); assert.equal(scene.fog.far, 225);
    assert.equal(procGroup.children.length, 0, "the procession's group is left clean");
  });
}

test("the haze is pushed back while decor shows (so the roadside is crisp), and the stages differ", () => {
  const { decor, scene } = build("town", "classic");
  assert.equal(scene.fog.near, FOG.near); assert.ok(FOG.far > 225);
  decor.dispose();
  const sig = (id) => { const b = build(id, "classic"); const v = b.decor.boxes(); b.decor.dispose(); return v; };
  assert.equal(new Set(STAGE_DECOR_IDS.map(sig)).size, 5, "five stages, five different roadsides");
});

for (const fl of FLAIR) {
  test(`banner ${fl.id}: builds on the road and with the procession, stays cheap and clear, moves, and disposes`, () => {
    const { scene, decor, procGroup } = build("town", fl.id);
    const c = count(decor.root), spec = BANNER_DECOR[fl.id];
    assert.ok(spec, `${fl.id} has no decor`);
    assert.equal(c.lights, 0, "decor is never a light");
    assert.equal(count(procGroup).lights, 0);
    assert.ok(c.meshes + count(procGroup).meshes < 190, `${fl.id}: ${c.meshes + count(procGroup).meshes} meshes`);
    assert.ok(decor.boxes() / TILES < 1900, `${fl.id}: ${(decor.boxes() / TILES) | 0} blocks a tile`);
    for (const k of decor.kits) checkRoadRules(fl.id, k.seen);
    if (spec.fx) { assert.ok(decor.fx && decor.fx.P.length <= FX_MAX, `${fl.id}: too many falling bits`); assert.ok(spec.fx.count <= FX_MAX); }
    // what the procession carries stays around the column: never in front of it (that is where the hazards come from), never wide
    if (decor.procKit) {
      for (const b of decor.procKit.seen) {
        const s = b.map((v) => v.toFixed(2)).join(",");
        assert.ok(b[4] >= -3.01 && b[5] <= 27, `${fl.id}: procession decor reaches out in front/behind (${s})`);
        assert.ok(b[0] >= -11.7 && b[1] <= 11.7, `${fl.id}: procession decor is too wide (${s})`);
      }
    }
    // the birds and lambs: always above or beside, at times 0 to 8 s
    for (const t of [0, 1.3, 2.9, 5.1, 8]) {
      decor.update(t, 0.016, 0); procGroup.updateMatrixWorld(true);
      for (const b of realBounds(procGroup, scene).map((x) => x)) {
        const wz = b[5], wz0 = b[4]; // procGroup is at z 0 in this test
        assert.ok(wz0 >= -3.5 && wz <= 27, `${fl.id}: something moving strays in front of / behind the column (${b.map((v) => v.toFixed(1))}) at ${t}`);
        if (b[0] < -12.5 || b[1] > 12.5) assert.ok(b[2] >= 16, `${fl.id}: something low moves wide of the column (${b.map((v) => v.toFixed(1))}) at ${t}`);
      }
    }
    // it moves (flags, streamers, lambs, birds, falling bits), and with reduced motion nothing does
    const snap = () => { const p = []; decor.root.traverse((o) => { if (o.isMesh || o.isGroup) p.push(o.position.x + o.position.y * 3 + o.position.z * 7 + o.rotation.x + o.rotation.y * 2 + o.rotation.z * 5 + o.scale.x * 11 + o.scale.y * 13); }); procGroup.traverse((o) => { if (o.isMesh || o.isGroup) p.push(o.position.x + o.position.y * 3 + o.position.z * 7 + o.rotation.x + o.rotation.y * 2 + o.rotation.z * 5); }); return p; };
    decor.update(1, 0.016, 0); const a = snap(), fxA = decor.fx ? decor.fx.mesh.instanceMatrix.array.slice(0, 16) : null;
    for (let i = 0; i < 90; i++) decor.update(1 + i * 0.05, 0.05, 0);
    const b2 = snap();
    assert.ok(a.some((v, i) => Math.abs(v - b2[i]) > 1e-6) || (fxA && decor.fx.mesh.instanceMatrix.array.slice(0, 16).some((v, i) => v !== fxA[i])), `${fl.id}: nothing moves`);
    decor.dispose();
    const r = build("town", fl.id, { reduced: true });
    assert.equal(r.decor.fx, null, "no falling bits with reduced motion");
    assert.equal(r.decor.kits.reduce((s, k) => s + k.anims.length, 0) + (r.decor.procKit?.anims.length ?? 0), 0, "nothing registered to move with reduced motion");
    r.decor.dispose();
  });
}

test("the Advent wreath lights one more candle each week", () => {
  const lit = (week) => { const b = build("town", "advent", { week }); const n = b.decor.procKit.seen.filter((x) => x[2] > 7 && x[3] - x[2] < 1).length; b.decor.dispose(); return n; };
  assert.ok(lit(1) < lit(2) && lit(2) < lit(3) && lit(3) < lit(4));
});

test("road.js has one clearly-marked decor hook (build, update, dispose) and sw.js lists the decor files", () => {
  const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.ok(/DECOR HOOK/.test(road));
  assert.match(road, /import \{ createDecor \} from "\.\/decor\.js"/);
  assert.match(road, /decor\.update\(/); assert.match(road, /decor\?\.dispose\(\)/);
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["decor.js", "decor-kit.js", "decor-props.js", "decor-stages.js", "decor-river.js", "decor-banners.js", "season.js", "flair-img.js"]) assert.ok(sw.includes(`"js/${f}"`), `sw.js is missing js/${f}`);
});
