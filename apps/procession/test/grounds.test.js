// His church's grounds (his note, Dec 23: "Give the church a parking lot or grounds area that covers a large area around the
// church"): the procession's way to the doors stays clear, the cars park in the lots, and the town's houses keep back from it.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
const { makeKit } = await import("../public/js/decor-kit.js");
const { buildGrounds, GROUNDS } = await import("../public/js/church-grounds.js");
const { createDecor, CHURCH_DEEP, CHURCH_FRONT, TILE_LEN } = await import("../public/js/decor.js");
const { CHURCH } = await import("../public/js/procession.js");

const k = makeKit({ THREE, group: new THREE.Group(), id: "grounds-test", track: true });
const { cars } = buildGrounds(k); k.finish();

test("nothing stands on the way up to the doors, or inside the church", () => {
  for (const [x0, x1, y0, y1, z0, z1] of k.seen) {
    if (y1 - y0 <= 0.1) continue; // (paving and lines)
    const onWay = x1 > -CHURCH.halfW + 10 && x0 < CHURCH.halfW - 10 && z1 > -1 && z0 < GROUNDS.front - 1 && Math.abs(x0) < GROUNDS.court && Math.abs(x1) < GROUNDS.court;
    assert.ok(!onWay, `a block stands on the forecourt (${[x0, x1, z0, z1].map((v) => v.toFixed(1))})`);
    const inChurch = x1 > -CHURCH.halfW && x0 < CHURCH.halfW && z1 > -CHURCH.back && z0 < 0;
    assert.ok(!inChurch || y0 > 0.4, `a block stands inside the church (${[x0, x1, z0, z1].map((v) => v.toFixed(1))})`);
  }
});

test("the cars are parked in the lots, inside the wall", () => {
  assert.ok(cars.length >= 8, `${cars.length} cars`);
  for (const [x, z] of cars) assert.ok(Math.abs(x) > GROUNDS.lot[0] && Math.abs(x) < GROUNDS.lot[1] && z > GROUNDS.lotZ[0] && z < GROUNDS.lotZ[1]);
  for (const [x0, x1] of k.seen) assert.ok(Math.abs(x0) <= GROUNDS.x + 1.5 && Math.abs(x1) <= GROUNDS.x + 1.5, "inside the wall");
});

test("at the end the road's houses and the next street's are hidden where the grounds are; the street beyond stays", () => {
  assert.ok(CHURCH_DEEP >= -GROUNDS.back && CHURCH_FRONT >= GROUNDS.front);
  const decor = createDecor({ THREE, scene: new THREE.Scene(), stageId: "town", track: true });
  const churchZ = -20;
  decor.update(1, 0.016, 0, churchZ);
  decor.tiles.forEach((t, i) => {
    const z = t.position.z, overlaps = z + TILE_LEN > churchZ + GROUNDS.back && z < churchZ + GROUNDS.front;
    if (overlaps) { assert.equal(decor.near[2 * i].visible, false); assert.equal(decor.near[2 * i + 1].visible, false); }
    assert.equal(t.children[2].visible, true, "the next street and the fields beyond stay");
  });
  decor.dispose();
});
