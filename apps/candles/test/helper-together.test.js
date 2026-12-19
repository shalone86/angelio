// Play together with a chosen helper (Dec 19, 2026): Blue's side is helped by the chosen helper, Red's by the priest; each helps only his
// own side, and the chosen helper's perk is both sides' so neither player is favoured.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/stages.js";
import { newGame, tick, helperLight, lightFree, helperOfSide, sideOfHelper, perkOf, helpsRack, sideOfRack, blockedNeedy, NO_PERK } from "../public/js/game.js";

const sunday = STAGES.find((s) => s.id === "sunday");
const setup = (players, perk) => {
  const g = newGame({ seed: 4, stage: sunday, players, perk });
  g.people = []; g.nextPerson = Infinity;
  for (const c of g.candles) { c.active = true; c.lit = false; c.life = 0; }
  return g;
};
const kneel = (g, rack, slot = 0) => { const p = { id: g.nextPersonId++, rack, slot, came: 0, at: 0, until: 999 }; g.people.push(p); return p; };

test("each side has one helper: Blue the chosen one, Red the priest", () => {
  assert.equal(helperOfSide("blue"), "server"); assert.equal(helperOfSide("red"), "priest");
  assert.equal(sideOfHelper("server"), "blue"); assert.equal(sideOfHelper("priest"), "red");
  for (const side of ["blue", "red"]) assert.equal(sideOfHelper(helperOfSide(side)), side);
});

test("the perk is shared: together both helpers have it, solo only the chosen one", () => {
  const perk = { points: 2, long: 1.4 };
  const two = setup(2, perk), one = setup(1, perk);
  assert.equal(perkOf(two, "server"), perk); assert.equal(perkOf(two, "priest"), perk);
  assert.equal(perkOf(one, "server"), perk); assert.equal(perkOf(one, "priest"), NO_PERK);
});

test("together, a helper lights only on his own side", () => {
  const g = setup(2, NO_PERK);
  assert.ok([0, 1, 2, 3].every((r) => helpsRack(g, helperOfSide(sideOfRack(r)), r)));
  const mine = g.candles.find((c) => c.rack === 0), theirs = g.candles.find((c) => c.rack === 1);
  assert.equal(lightFree(g, theirs.id, "server"), false); assert.equal(g.candles[theirs.id].lit, false);
  assert.equal(lightFree(g, mine.id, "priest"), false); assert.equal(g.candles[mine.id].lit, false);
  assert.equal(lightFree(g, mine.id, "server"), true); assert.equal(lightFree(g, theirs.id, "priest"), true);
});

test("together, behind someone who prays: only the helper of that side lights them", () => {
  const g = setup(2, NO_PERK), blue = kneel(g, 0), red = kneel(g, 1);
  assert.ok(blockedNeedy(g, blue.id).length > 0 && blockedNeedy(g, red.id).length > 0);
  assert.deepEqual(helperLight(g, blue.id, "priest"), []); assert.deepEqual(helperLight(g, red.id, "server"), []);
  assert.equal(g.score, 0);
  assert.ok(helperLight(g, blue.id, "server").length > 0); assert.ok(helperLight(g, red.id, "priest").length > 0);
});

test("fair: the same perk pays the same on both sides", () => {
  const worth = (rack, who) => { const g = setup(2, { points: 2, long: 1.4 }); const p = kneel(g, rack); const n = helperLight(g, p.id, who).length; return { n, score: g.score, long: g.candles[g.candles.findIndex((c) => c.rack === rack)].long }; };
  const blue = worth(0, "server"), red = worth(1, "priest");
  assert.deepEqual(blue, red);
  assert.equal(blue.score, blue.n * 2); assert.equal(blue.long, 1.4);
});

test("solo does not change: the priest has no perk, either helper lights anywhere", () => {
  const g = setup(1, { points: 2 });
  const p = kneel(g, 1), n = helperLight(g, p.id, "priest").length;
  assert.equal(g.score, n); // 1 each, the perk is the chosen helper's
  const q = kneel(g, 0), m = helperLight(g, q.id, "server").length;
  assert.equal(g.score, n + m * 2);
  assert.equal(helpsRack(g, "priest", 0), true);
});

test("the lamp and the door's warning are shared by both players already", () => {
  const g = setup(2, { lamp: 0.5 }); const h = setup(2, NO_PERK);
  for (let i = 0; i < 100; i++) { tick(g, 0.1); tick(h, 0.1); }
  assert.ok(1 - g.lamp < (1 - h.lamp) * 0.6);
});
