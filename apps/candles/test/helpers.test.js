// The priest and the server never walk through each other behind the racks (his phone check, Dec 18).
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { helperStand, HELPER_GAP, LAYOUT, SPOTS } = await import("../public/js/church.js");

test("with the other one at home, he goes straight there", () => {
  assert.deepEqual(helperStand(-16, 9, null), [9, false]);
});

test("he waits rather than walk past the other one", () => {
  // the server (from the left) is asked for a candle on the right while the priest lights one in the middle
  assert.deepEqual(helperStand(-16, 9, { x: 2, aim: 2 }), [9, true]);
  // the priest is still on his way over
  assert.deepEqual(helperStand(16, -9, { x: -3, aim: 6 }), [-9, true]);
});

test("the same candle: he stands beside the other one on his own side", () => {
  const [x, wait] = helperStand(-16, -5, { x: -4.5, aim: -4.5 });
  assert.equal(wait, false);
  assert.ok(x < -4.5 && Math.abs(x + 4.5) >= HELPER_GAP - 1e-9, `${x}`);
});

test("far apart on his own side, nobody waits", () => {
  assert.deepEqual(helperStand(-16, -12, { x: 10, aim: 10 }), [-12, false]);
  assert.ok(HELPER_GAP >= 5, "his people are 5 wide");
  for (const rite of ["roman", "byzantine"]) assert.ok(Math.sign(SPOTS[rite].serverHome.x) !== Math.sign(SPOTS[rite].priestHome.x), `${rite}: they wait on opposite sides`);
  assert.ok(LAYOUT.behindRacks < -4.6);
});
