// Side streets (his notes, Dec 23: "cars go thru the houses when they drive off and there's no road or side street for them,
// people also walk off through the houses"; River Crossing: "the cats and dogs and people just walk across the water to get away").
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const S = await import("../public/js/streets.js");
const { leaveByStreet, stepLeaving, KINDS } = await import("../public/js/procession.js");
const { createDecor, STAGE_DECOR_IDS, TILES } = await import("../public/js/decor.js");
const { OVERHEAD_Y } = await import("../public/js/decor-props.js");
const { EDGE } = await import("../public/js/decor-stages.js");
const { ROAD_HOUSES, houseFaces, glassIds } = await import("../public/js/town-houses.js");
const { readVox } = await import("../public/js/vox.js");
const HOUSES = Object.fromEntries(ROAD_HOUSES.map((n) => { const b = fs.readFileSync(new URL(`../public/houses/${n}.vox`, import.meta.url)); return [n, houseFaces(readVox(b), { glass: glassIds(b) })]; }));
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();

const LEAVERS = Object.entries(KINDS).filter(([, q]) => q.moveOut).map(([k]) => k);

test("everything that gets out of the way leaves down a side street: off the road only inside one, never across the river", () => {
  assert.deepEqual(LEAVERS.sort(), ["bossBand", "car", "cat", "dog", "goose", "person", "truck", "wanderer"]);
  for (const stage of STAGE_DECOR_IDS) for (const kind of LEAVERS) for (const x of [-20, -8, 0, 8, 20]) for (const z0 of [-90, -40, -7, 12]) {
    const g = { stage: { id: stage }, dist: 37 + z0 * 3 }, q = KINDS[kind];
    const o = { kind, id: 3, x, z: z0, moveOut: q.moveOut, halfZ: q.halfZ, done: true };
    leaveByStreet(g, o);
    for (let t = 0; t < 600 && Math.abs(o.x) < 62; t++) {
      const v = 18 * 0.05; o.z += v; g.dist += v; // the road carries it along
      stepLeaving(g, o, 0.05);
      if (Math.abs(o.x) > S.STREET_FROM) {
        const zs = S.nearestStreet(stage, g.dist, o.z);
        assert.ok(Math.abs(o.z - zs) < 1e-6, `${stage} ${kind} from x ${x}: off the road at z ${o.z.toFixed(1)}, not in the street at ${zs.toFixed(1)}`);
        if (stage === "river") assert.ok(o.x > 0, `${kind} on River Crossing walks onto the water`);
      }
    }
    assert.ok(Math.abs(o.x) >= 62, `${stage} ${kind} from x ${x} got away`);
  }
});

test("the streets in the game are where the roadside draws them, and nothing beside the road stands in one", () => {
  for (const stage of STAGE_DECOR_IDS) for (const houses of [null, HOUSES]) {
    const scene = new THREE.Scene(), decor = createDecor({ THREE, scene, stageId: stage, track: true, houses });
    for (const dist of [0, 77, 500]) {
      decor.update(1, 0.016, dist);
      const seams = S.streetSeams(stage).map((i) => decor.tiles[i].position.z);
      const zs = S.streetZs(stage, dist);
      assert.deepEqual(zs.map((z) => z.toFixed(3)), seams.map((z) => z.toFixed(3)), `${stage}: the streets at dist ${dist}`);
    }
    decor.kits.forEach((k, j) => {
      const strips = S.tileStreets(stage, decor.kitTile[j]);
      assert.deepEqual(k.streets, strips);
      for (const [x0, x1, y0, y1, z0, z1] of k.seen) {
        if (y1 - y0 <= 0.1 || y0 >= OVERHEAD_Y) continue; // flat patches (the street itself) and things high over it
        for (const st of strips) {
          const beside = st.side > 0 ? x0 >= S.STREET_FROM - 1e-6 && x0 < EDGE.lane[0] : x1 <= -S.STREET_FROM + 1e-6 && x1 > -EDGE.lane[0]; // (to the back lane, decor-stages.js EDGE)
          assert.ok(!(beside && z1 > Math.max(st.z0, 0) + 1e-6 && z0 < Math.min(st.z1, 48) - 1e-6), `${stage} tile ${decor.kitTile[j]}: a block stands in the side street (${[x0, x1, y0, y1, z0, z1].map((v) => v.toFixed(1))})`);
        }
      }
    });
    decor.dispose();
  }
});

test("River Crossing's streets are on the town's side only, and none at the canal", () => {
  assert.deepEqual(S.streetSides("river"), [1]);
  for (const i of [0]) assert.deepEqual(S.tileStreets("river", i), []);
  assert.deepEqual(S.streetSides("town"), [-1, 1]);
});
