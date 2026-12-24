// His town houses beside the road (his note, Dec 23: "we should put the new houses into procession instead of the stand-in boxy
// houses"): the app's copies match the hub's, they stand past the lamps on every stage, face the road, fit their tile, and stay cheap.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const { createDecor, STAGE_DECOR_IDS, TILE_LEN, TILES } = await import("../public/js/decor.js");
const { BEHIND_X } = await import("../public/js/decor-props.js");
const { EDGE } = await import("../public/js/decor-stages.js");
const { ROAD_HOUSES, HOUSE_SCALE, ROLE, CHURCHES, CHURCH_SCALE, houseFaces, glassIds, isChurchDoor, churchGlass } = await import("../public/js/town-houses.js");
const { readVox } = await import("../public/js/vox.js");

const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
const mine = (n) => new URL(`../public/houses/${n}.vox`, import.meta.url), hub = (n) => new URL(`../../../hub/public/studio/lesson3d/${n}.vox`, import.meta.url);
const HOUSES = Object.fromEntries(ROAD_HOUSES.map((n) => { const b = fs.readFileSync(mine(n)); return [n, houseFaces(readVox(b), { glass: glassIds(b) })]; }));

test("the app's town houses are the hub's (tools/town-houses.mjs makes them there), and the service worker keeps them", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const n of [...ROAD_HOUSES, ...Object.keys(CHURCHES)]) {
    assert.ok(fs.readFileSync(mine(n)).equals(fs.readFileSync(hub(n))), `houses/${n}.vox drifted from the hub's`);
    assert.ok(sw.includes(`"houses/${n}.vox"`), `sw.js keeps ${n}`);
  }
});

test("a door is taller than his people (8 voxels, at about 0.96 on the road), and two houses fit a tile", () => {
  for (const [n, h] of Object.entries(HOUSES)) {
    const door = h.faces.filter((f) => f[4] === ROLE.doorA || f[4] === ROLE.doorB).map((f) => f[1]);
    assert.ok(door.length, `${n} has a door`);
    assert.ok((Math.max(...door) + 1) * HOUSE_SCALE > 8 * 0.96, `${n}'s door is ${((Math.max(...door) + 1) * HOUSE_SCALE).toFixed(1)} high`);
    assert.ok(h.w * HOUSE_SCALE <= 23.5, `${n} is ${(h.w * HOUSE_SCALE).toFixed(1)} along the road`);
  }
});

for (const stage of STAGE_DECOR_IDS) {
  test(`stage ${stage}: his town houses stand past the lamps, inside their tiles, and stay cheap`, () => {
    const scene = new THREE.Scene(), decor = createDecor({ THREE, scene, stageId: stage, track: true, houses: HOUSES });
    assert.ok(decor.quads() / TILES < 14000, `${stage}: ${(decor.quads() / TILES) | 0} house faces a tile`);
    const placed = decor.kits.flatMap((k) => k.placed);
    if (/town|night|endless|market|river/.test(stage)) assert.ok(placed.length, `${stage} has houses`);
    for (const b of placed) {
      assert.ok(Math.min(Math.abs(b[0]), Math.abs(b[1])) >= BEHIND_X - 0.01, `${stage}: a house stands in front of the houses' line (${b.map((v) => v.toFixed(1))})`);
      assert.ok(b[4] >= -1.01 && b[5] <= TILE_LEN + 1.01, `${stage}: a house leaves its tile (${b.map((v) => v.toFixed(1))})`);
    }
    decor.dispose();
  });
}

test("the houses face the road: their doors are on the side toward it", () => {
  const scene = new THREE.Scene(), decor = createDecor({ THREE, scene, stageId: "town", track: true, houses: HOUSES });
  const k = decor.kits[0], n = k.quads();
  assert.ok(n > 1000, `the town's first tile has ${n} house faces`);
  // on a house right of the road, nothing faces away from the road (+x): the camera never sees it
  let away = 0;
  k.group.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.normal) return;
    const pos = o.geometry.attributes.position.array, nor = o.geometry.attributes.normal.array;
    for (let i = 0; i < nor.length; i += 3) if (pos[i] > BEHIND_X && pos[i] < EDGE.fence && pos[i + 1] > 0.5 && nor[i] > 0.5) away++; // (the road's houses: the next street's face away from it, decor-stages.js townEdge)
  });
  assert.equal(away, 0);
  decor.dispose();
  // and each house's door is in its front half (decor-kit.js turns the front, +z, toward the road)
  for (const [n, h] of Object.entries(HOUSES)) {
    const door = h.faces.filter((f) => f[4] === ROLE.doorA || f[4] === ROLE.doorB);
    assert.ok(door.every((f) => f[2] > 0), `${n}'s door is at its front`);
  }
});

test("without the houses (offline, not loaded yet), the boxy ones stand there as before", () => {
  const scene = new THREE.Scene(), decor = createDecor({ THREE, scene, stageId: "town", track: true });
  assert.equal(decor.quads(), 0);
  decor.dispose();
});

test("his churches end the procession, remade big (tools/big-churches.mjs): their gold doors come out to swing open, and their windows are glass", () => {
  assert.deepEqual(Object.keys(CHURCHES), ["church-byzantine-big", "lesson-latin-parish-big"], "the Byzantine one and the Roman one");
  for (const [n, D] of Object.entries(CHURCHES)) {
    const b = fs.readFileSync(mine(n)), vox = readVox(b), skip = isChurchDoor(vox.palette, D), all = vox.frames[0].voxels;
    const door = all.filter(([x, y, z, i]) => skip(x, y, z, i));
    assert.ok(door.length > D.w * D.h, `${n}: the doors and handles come out (${door.length})`);
    const gold = door.filter(([, , , i]) => D.colors.includes(String(vox.palette[i]).toLowerCase()));
    assert.equal(Math.min(...gold.map((v) => v[0])), D.x0, `${n}: the door's left edge`); assert.equal(Math.max(...gold.map((v) => v[0])), D.x0 + D.w - 1, `${n}: its right edge`);
    assert.equal(Math.max(...gold.map((v) => v[2])), D.z0 + D.h - 1, `${n}: its top`);
    // nothing gold is left in the doorway (it would stand in the column's way)
    assert.ok(!all.some(([x, y, z, i]) => !skip(x, y, z, i) && x >= D.x0 && x < D.x0 + D.w && z >= D.z0 && z < D.z0 + D.h && y <= D.y1), `${n}: the doorway is open`);
    const glass = churchGlass(n, glassIds(b), vox.palette); assert.ok(glass.length, `${n}'s glass`);
    const h = houseFaces(vox, { glass, skip });
    assert.ok(h.panes.length > 0 && h.faces.length > 1000);
    assert.ok(D.h * CHURCH_SCALE > 2 * 8 * 0.96 && D.w * CHURCH_SCALE > 2 * (0.5 * 5.5 + 3.5) + 2, `${n}: the column fits through the doors, narrowed (road.js narrowAt) to two by two`);
    assert.ok(h.w * CHURCH_SCALE > 75 && h.w * CHURCH_SCALE < 90, `${n} is ${(h.w * CHURCH_SCALE).toFixed(0)} across`);
    assert.ok(b.length < 600_000, `${n} is ${b.length} bytes`);
  }
});

test("each time the end comes in sight, one of his churches stands there, picked at random", () => {
  const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.match(road, /if \(hasChurch && !churchGroup\.visible\) churchNow = pickChurch\(\)/);
  assert.match(road, /for \(const name of Object\.keys\(CHURCHES\)\)/);
});
