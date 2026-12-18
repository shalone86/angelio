// The Roman entrance: the cross, two candles and the priest walk up and stand at the altar without walking into each
// other or the altar (his phone check, Dec 18: "when they come up for mass in Roman, they clip thru each other").
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { SPOTS, LAYOUT, romanRoom, romanProcession, spotsFor } = await import("../public/js/church.js");

// half width and half depth of each (his models: 5 wide; the priest 4 deep, a server 6 with the cross or candle)
const SIZE = { cross: [2.5, 3], candleL: [2.5, 3], candleR: [2.5, 3], priest: [2.5, 2] };
const ALTAR = { x: 5.3, front: -9.8 }; // the altar: 10.6 wide, its front at z -9.8

/** Where each one is at time t, walking his legs at his speed. */
function at(leg, t) {
  let [x, z] = leg.from, left = t * leg.speed;
  for (const [nx, nz] of leg.legs) {
    const d = Math.hypot(nx - x, nz - z);
    if (left <= d) return [x + ((nx - x) * left) / (d || 1), z + ((nz - z) * left) / (d || 1)];
    left -= d; [x, z] = [nx, nz];
  }
  return [x, z];
}
const touching = (plan) => {
  const out = [], names = Object.keys(plan);
  for (let t = 0; t <= 30; t += 0.05) {
    const pos = Object.fromEntries(names.map((n) => [n, at(plan[n], t)]));
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = names[i], b = names[j], [ax, az] = pos[a], [bx, bz] = pos[b];
      if (Math.abs(ax - bx) < SIZE[a][0] + SIZE[b][0] - 0.01 && Math.abs(az - bz) < SIZE[a][1] + SIZE[b][1] - 0.01) out.push(`${a} and ${b} at ${t.toFixed(2)}s`);
    }
    for (const n of names) {
      const [x, z] = pos[n];
      if (Math.abs(x) < ALTAR.x + SIZE[n][0] - 0.01 && z - SIZE[n][1] < ALTAR.front - 0.01) out.push(`${n} in the altar at ${t.toFixed(2)}s`);
    }
    if (out.length) break;
  }
  return out;
};

test("the game's Roman entrance: nobody walks into anybody or the altar", () => {
  assert.deepEqual(touching(romanProcession(SPOTS.roman)), []);
  assert.deepEqual(romanRoom(SPOTS.roman), SPOTS.roman, "the defaults need no moving");
});

test("spots saved in the Studio before this fix are kept clear", () => {
  const old = { roman: { endPriest: { x: 0, z: -8.6 }, endCross: { x: -8.5, z: -9.2 }, endCandleL: { x: -5, z: -9 }, endCandleR: { x: 5, z: -9 } } };
  assert.deepEqual(touching(romanProcession(romanRoom(spotsFor("roman", old)))), []);
  const right = { roman: { endCross: { x: 9, z: -12 } } };
  assert.deepEqual(touching(romanProcession(romanRoom(spotsFor("roman", right)))), []);
});

test("everyone ends where the plan says, and the cross bearer is off the platform", () => {
  const plan = romanProcession(SPOTS.roman);
  assert.deepEqual(at(plan.priest, 60), [SPOTS.roman.endPriest.x, SPOTS.roman.endPriest.z]);
  assert.ok(Math.abs(SPOTS.roman.endCross.x) - 2.5 > 11, "past the platform's end");
  assert.ok(Math.abs(SPOTS.roman.endCross.x) + 2.5 < 24, "inside the walls");
  assert.ok(LAYOUT.behindRacks < -4.6 + 2, "the walk in front of the steps");
});
