// The Byzantine church: the priest and the servers stand on the solea in front of the iconostasis, clear of the icons,
// the solea's edge and each other (his phone check, Dec 18: they clipped into each other and into the iconostasis).
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { SPOTS, BYZ_ROOM, byzantineRoom, spotsFor } = await import("../public/js/church.js");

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
