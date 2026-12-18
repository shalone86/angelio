// The Byzantine church: the priest and the servers stand on the solea in front of the iconostasis, clear of the icons,
// the solea's edge and each other (his phone check, Dec 18: they clipped into each other and into the iconostasis).
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { SPOTS, BYZ_ROOM, byzantineRoom, spotsFor, byzantineProcession, ICONOSTASIS } = await import("../public/js/church.js");
const { iconostasisDoors, iconostasisWalls } = await import("../public/js/church-kit.js");
const { planClashes } = await import("../public/js/kit/steer.js");

const ICON_FRONT = -10.95, SOLEA_EDGE = -6;
// each model's depth behind and in front of its middle (facing the people), and half its width
const PRIEST_CENSE = { back: 3.5, front: 0.5, hw: 2.5 }, SERVER = { back: 3, front: 1, hw: 2.5 }, STANDING = { back: 2, front: 2, hw: 2.5 };

const clear = (sp) => {
  const out = [];
  const on = (name, s, m) => {
    if (s.z - m.back < ICON_FRONT - 0.01) out.push(`${name} stands in the iconostasis`);
    if (s.z + m.front > SOLEA_EDGE + 0.01) out.push(`${name} hangs off the solea`);
  };
  on("priest home", sp.priestHome, STANDING); on("server home", sp.serverHome, STANDING);
  on("priest", sp.endPriest, PRIEST_CENSE); on("left server", sp.endCandleL, SERVER); on("right server", sp.endCandleR, SERVER);
  for (const k of ["endCandleL", "endCandleR"]) if (Math.abs(sp[k].x - sp.endPriest.x) < PRIEST_CENSE.hw + SERVER.hw) out.push(`${k} touches the priest`);
  return out;
};

test("the game's own Byzantine spots are clear", () => {
  assert.deepEqual(clear(SPOTS.byzantine), []);
  assert.deepEqual(byzantineRoom(SPOTS.byzantine), SPOTS.byzantine, "the defaults need no moving");
});

test("spots saved in the Studio before this fix are moved clear", () => {
  const old = { byzantine: { priestHome: { z: -10 }, serverHome: { z: -10 }, endPriest: { x: 0, z: -8.4 }, endCandleL: { x: -3.4, z: -8.7 }, endCandleR: { x: 3.4, z: -8.7 } } };
  assert.deepEqual(clear(byzantineRoom(spotsFor("byzantine", old))), []);
  const off = { byzantine: { endPriest: { x: 4, z: -3 }, endCandleL: { x: 6, z: -12 } } };
  assert.deepEqual(clear(byzantineRoom(spotsFor("byzantine", off))), []);
});

test("the big candle and the lamp are out of everyone's way", () => {
  const sp = SPOTS.byzantine, big = sp.big;
  // the server walks from his home to his spot; the big candle stand (1.6 wide) is not on that way
  const a = sp.serverHome, b = sp.endCandleL;
  for (let k = 0; k <= 1; k += 0.02) {
    const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k;
    assert.ok(Math.abs(x - big.x) > 0.8 + SERVER.hw || Math.abs(z - big.z) > 0.8 + SERVER.back, `the server walks through the big candle at ${x.toFixed(1)}`);
  }
  assert.ok(Math.abs(big.x) + 0.8 < 24, "the big candle is inside the walls");
  assert.ok(sp.lamp.y - 0.3 > 1 + 8 + 1, "the lamp hangs well above everyone's heads (the solea is 1 up, people are 8 tall)");
  assert.ok(BYZ_ROOM.gap >= PRIEST_CENSE.hw + SERVER.hw);
});

// His note, Dec 18: "altar server appear out of wall in candle rack, have them come out the deacons doors".
const walkers = (sp) => {
  const plan = byzantineProcession(sp), mk = (name, w, r) => ({ name, r, at: w.at ?? 0, x: w.from[0], z: w.from[1], legs: w.legs.map(([x, z]) => ({ x, z, speed: w.speed })) });
  return [mk("the priest", plan.priest, 2.5), mk("the left server", plan.candleL, 2.5), mk("the right server", plan.candleR, 2.1)];
};
test("the second server comes out of the deacon's door, not out of the side wall", () => {
  const w = byzantineProcession(SPOTS.byzantine).candleR, D = iconostasisDoors(ICONOSTASIS);
  assert.ok(w.from[1] < ICONOSTASIS.z - 3, "he starts behind the iconostasis");
  assert.ok(Math.abs(w.from[0] - D.deaconX) < 0.5, "in line with the deacon's door");
  assert.ok(Math.abs(w.from[0]) < 24 - 5, "nowhere near the side wall");
  assert.deepEqual([w.legs[0][0], w.legs[0][1] > ICONOSTASIS.z + 2], [w.from[0], true], "and walks straight out through it onto the solea");
});
test("nobody walks through the iconostasis or each other in the entrance, wherever he put the spots", () => {
  const walls = iconostasisWalls(ICONOSTASIS).map((w) => ({ ...w, d: 0.9 }));
  // (the walls are checked for the one who comes through the door: the others stand on the solea, kept clear by byzantineRoom)
  for (const saved of [{}, { byzantine: { priestHome: { x: 21 }, endCandleR: { x: 9 } } }, { byzantine: { priestHome: { x: 14 }, endPriest: { x: 2 } } }]) {
    const all = walkers(byzantineRoom(spotsFor("byzantine", saved)));
    assert.deepEqual(planClashes(all), [], "each other");
    assert.deepEqual(planClashes([{ ...all[2], r: 1.1 }], { walls }), [], "the door");
  }
});
