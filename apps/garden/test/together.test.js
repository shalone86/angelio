import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/stages.js";
import { newGame, tick, tapSpot, tapPest, starsFor, sideOfPoint, sideOfSpot, sideOfPest, twoStage, TOGETHER_STARS, GARDEN_X, CART_POS } from "../public/js/garden.js";
import { readFileSync } from "node:fs";
import { PLAYERS, sideOfX, newTally, addTally, tallyTotal, togetherSummary, armTogether, takeTogether } from "../public/js/kit/together.js";

const stage = (id) => STAGES.find((s) => s.id === id);
const two = (id, seed = 3) => newGame({ seed, stage: stage(id), players: 2 });
const mine = (g, side) => g.spots.filter((s) => s.side === side);

test("two independent gardens: half the plants each, Blue on the left, Red on the right, the cart between", () => {
  for (const id of ["garden", "orchard", "herbs", "vigil", "endless"]) {
    const g = two(id), solo = newGame({ seed: 3, stage: stage(id) });
    const b = mine(g, "blue"), r = mine(g, "red");
    assert.equal(b.length, r.length, id);
    assert.equal(b.length + r.length, solo.spots.length, `${id}: same number of plants as solo, shared out`);
    assert.ok(b.every((s) => s.x < CART_POS.x - 6) && r.every((s) => s.x > CART_POS.x + 6), `${id}: the cart is in the middle`);
    assert.ok(b.every((s) => Math.abs(s.x - GARDEN_X.blue) < 11) && r.every((s) => Math.abs(s.x - GARDEN_X.red) < 11));
    assert.equal(new Set(g.spots.map((s) => s.id)).size, g.spots.length); // every plant is its own
  }
  assert.equal(newGame({ seed: 1 }).players, 1);
  assert.ok(newGame({ seed: 1 }).spots.every((s) => s.side === undefined)); // solo is untouched
});

test("critters come to both gardens, each with its own set (the garden with fewer goes next)", () => {
  const g = two("herbs", 9), spawned = { blue: 0, red: 0 };
  for (let i = 0; i < 300 && !g.over; i++) {
    for (const ev of tick(g, 0.1)) if (ev.type === "pest-spawn") spawned[ev.spot.side]++;
    assert.equal(new Set(g.pests.map((p) => p.spotId)).size, g.pests.length); // one critter per plant
  }
  assert.ok(spawned.blue >= 5 && spawned.red >= 5 && Math.abs(spawned.blue - spawned.red) <= 3, JSON.stringify(spawned));
  // with Red already busy, the next critter goes to Blue
  const h = two("garden", 4); h.pests = []; h.nextPestIn = 0;
  const red = mine(h, "red")[0];
  h.pests.push({ id: 90, type: "bug", name: "b", emoji: "🐛", isBug: true, points: 5, hp: 1, maxHp: 1, spotId: red.id, x: red.x, z: red.z, age: 0, left: 99, max: 99 });
  const ev = tick(h, 0.01).find((e) => e.type === "pest-spawn");
  assert.equal(ev.spot.side, "blue");
});

test("taps: your own garden works, the other garden does nothing (quietly)", () => {
  const g = two("garden"); g.orders = []; g.nextOrderIn = 99;
  g.pests = []; g.nextPestIn = 99;
  const bs = mine(g, "blue")[0], rs = mine(g, "red")[0];
  g.pests.push({ id: 1, type: "bug", name: "Beetle", emoji: "🐛", isBug: true, points: 5, hp: 1, maxHp: 1, spotId: rs.id, x: rs.x, z: rs.z, age: 0, left: 9, max: 9 });
  assert.deepEqual(tapPest(g, 1, "blue"), []);
  assert.deepEqual(tapSpot(g, rs.id, "blue"), []);
  assert.equal(g.pests.length, 1); assert.equal(g.score, 0);
  const ev = tapPest(g, 1, "red");
  assert.equal(ev[0].type, "shoo"); assert.equal(ev[0].player, "red");
  assert.equal(g.by.red.shooed, 1); assert.equal(g.by.blue.shooed, 0);
  assert.deepEqual(tapSpot(g, bs.id, "red"), []); // nothing, not even a "wrong crop"
  assert.equal(g.wrong, 0);
});

test("one shared cart: orders are filled from either garden, one shared score and combo; the basket counts for who finished it", () => {
  const g = two("garden"); g.pests = []; g.nextPestIn = 99; g.nextOrderIn = 99;
  g.orders = [{ id: 1, items: [{ crop: "carrot", done: false }, { crop: "carrot", done: false }], age: 0, fresh: 18, basePoints: 20, penalized: 0 }];
  const carrot = (side) => mine(g, side).find((s) => s.crop === "carrot");
  const a = tapSpot(g, carrot("blue").id, "blue");
  assert.equal(a[0].type, "pick"); assert.equal(g.by.blue.picked, 1); assert.equal(g.orders.length, 1);
  const b = tapSpot(g, carrot("red").id, "red");
  assert.deepEqual(b.map((e) => e.type), ["pick", "deliver"]);
  assert.equal(b[1].player, "red");
  assert.equal(g.delivered, 1); assert.equal(g.by.red.delivered, 1); assert.equal(g.by.blue.delivered, 0);
  assert.ok(g.score > 0);
  assert.equal(g.streak, 1);
});

test("a round for two is busier, the stars scale with it, and a quiet round still earns 1 star", () => {
  const solo = stage("herbs"), t = twoStage(solo);
  assert.ok(t.pestEvery[0] < solo.pestEvery[0] && t.maxOrders === solo.maxOrders + 1 && t.star3 > t.star2);
  assert.equal(twoStage(stage("vigil")).maxOrders, 0); // Night Vigil stays order-free
  assert.equal(twoStage(stage("endless")).maxEaten, 15);
  const g = two("garden");
  while (!g.over) tick(g, 0.1);
  assert.equal(starsFor(g), 1);
});

test("tap ownership follows the layout: left of the cart is Blue (landscape), above it is Blue (upright)", () => {
  const wide = { vertical: false, split: 600 }, tall = { vertical: true, split: 420 };
  assert.equal(sideOfPoint({ x: 100, y: 700 }, wide), "blue"); assert.equal(sideOfPoint({ x: 900, y: 10 }, wide), "red");
  assert.equal(sideOfPoint({ x: 700, y: 100 }, tall), "blue"); assert.equal(sideOfPoint({ x: 10, y: 800 }, tall), "red");
  assert.equal(sideOfPoint({ x: 600, y: 5 }, wide), "red"); // on the line: Red; Blue is strictly before the cart
  assert.equal(sideOfSpot(two("orchard"), "blue-t1"), "blue");
  assert.equal(sideOfX(100, 1180), "blue"); // the kit's halves still work for any other game
});

test("tallies and the summary: never ranks, solo again next round", () => {
  const g = two("garden"); g.by.blue.delivered = 5; g.by.red.delivered = 4;
  const t = newTally(); addTally(t, "blue", g.by.blue.delivered); addTally(t, "red", g.by.red.delivered);
  assert.equal(tallyTotal(t), 9);
  const s = togetherSummary(t, { verb: "filled", thing: "basket" });
  assert.equal(s.line, "Together you filled 9 baskets!"); assert.equal(s.split, "Blue 5 · Red 4");
  assert.equal(togetherSummary({ blue: 1, red: 0 }, { verb: "filled", thing: "basket" }).line, "Together you filled 1 basket!");
  assert.equal(PLAYERS.blue.side, "left");
  assert.equal(takeTogether(), false); armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});

// ── his playtest (Dec 2026): 3 stars was too hard for two; the end screen shows the score; Play together again; every stage in the setup ──
function pair(stage, pause, seed, pestFirst = false) { // two pretend gardeners, each in their own garden, tapping every `pause` s
  const g = newGame({ seed, stage, players: 2 }), wait = { blue: 0.5, red: 0.7 };
  while (!g.over && g.t < 600) {
    tick(g, 0.1);
    for (const side of ["blue", "red"]) {
      wait[side] -= 0.1; if (wait[side] > 0) continue; wait[side] = pause;
      const mySpot = (id) => g.spots.find((sp) => sp.id === id)?.side === side, pests = g.pests.filter((p) => mySpot(p.spotId));
      if (pests.length && (pestFirst || pests.some((p) => p.left < 2.2))) { tapPest(g, [...pests].sort((a, b) => a.left - b.left)[0].id, side); continue; }
      if (!stage.vigil && g.orders.length) {
        const ord = [...g.orders].sort((a, b) => b.age / b.fresh - a.age / a.fresh)[0], need = new Set(ord.items.filter((x) => !x.done).map((x) => x.crop));
        const ripe = g.spots.find((sp) => mySpot(sp.id) && sp.ripe && need.has(sp.crop));
        if (ripe) { tapSpot(g, ripe.id, side); continue; }
      }
      if (pests.length) tapPest(g, pests[0].id, side);
    }
  }
  return g;
}
test("two players: 3 stars within reach of a pair (each taps about every 1.8 s), 2 for a slower pair, 1 for an idle one", () => {
  for (const solo of STAGES) {
    const t = twoStage(solo), [s2, s3] = TOGETHER_STARS[solo.id];
    assert.deepEqual([t.star2, t.star3], [s2, s3]);
    assert.ok(s3 <= solo.star3 * 1.1 || solo.endless, `${solo.id}: 3 stars for two ${s3}, solo ${solo.star3}`);
    const seeds = [1, 2, 3, 7, 42], three = seeds.filter((sd) => starsFor(pair(solo, 1.8, sd)) === 3).length, slow = seeds.filter((sd) => starsFor(pair(solo, 2.5, sd)) >= 2).length;
    assert.ok(three >= 4, `${solo.id}: a pair at 1.8 s gets 3 stars on ${three} of 5`);
    assert.ok(slow >= 4, `${solo.id}: a pair at 2.5 s gets 2+ stars on ${slow} of 5`);
    assert.equal(starsFor(pair(solo, 999, 1)), 1, `${solo.id}: idle`);
  }
});
test("the setup offers every stage and a gardener; the end screen shows the shared score and Play together again", () => {
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /stageChoices\(STAGES/); assert.match(src, /playerRows\(\{ items: gardenerItems\(\)[^;]*pick: both, thing: "gardener"/); assert.match(src, /category: "gardenStyle"[^}]*preview: previewGarden, pick: shared, key: "style"/);
  assert.match(src, /addPlayTogetherAgain\(app/); assert.match(src, /cheer, score, stars, need/);
  assert.match(src, /const pair = two \? \{ blue: pick\("blue"\), red: pick\("red"\) \}/, "each player's pick is used for the round for two");
});

test("each player has their own gardener: a perk works only in that player's garden", async () => {
  const { gardenerById } = await import("../public/js/gardeners.js");
  const { gardenerOfSide } = await import("../public/js/garden.js");
  const mk = (blue, red, id = "garden", seed = 3) => newGame({ seed, stage: stage(id), players: 2, gardeners: { blue: gardenerById(blue), red: gardenerById(red) } });
  // green thumb (grows 1.6x faster) on Blue only: Blue's plants regrow faster, Red's don't
  const g = mk("green", "brother");
  assert.equal(gardenerOfSide(g, "blue").id, "green"); assert.equal(gardenerOfSide(g, "red").id, "brother");
  assert.ok(mine(g, "blue").every((s) => s.growTime < mine(g, "red")[0].growTime));
  assert.ok(Math.abs(mine(g, "blue")[0].growTime * 1.6 - mine(g, "red").find((s) => s.crop === mine(g, "blue")[0].crop).growTime) < 1e-9);
  // bug-shooer on Red only: a beetle in Red's garden is shooed by itself, one in Blue's is not
  const h = mk("brother", "bugs"); h.orders = []; h.nextOrderIn = 99; h.nextPestIn = 99; h.pests = [];
  const bug = (sp, id) => ({ id, type: "bug", name: "Beetle", emoji: "🐛", isBug: true, points: 5, hp: 1, maxHp: 1, spotId: sp.id, x: sp.x, z: sp.z, age: 0, left: 99, max: 99 });
  h.pests.push(bug(mine(h, "blue")[0], 1), bug(mine(h, "red")[0], 2));
  const ev = tick(h, 1);
  assert.deepEqual(ev.filter((e) => e.type === "auto-shoo").map((e) => e.pest.id), [2]);
  assert.deepEqual(h.pests.map((p) => p.id), [1]);
  assert.equal(h.score, Math.round(3 * 0.9)); // and only Red's gardener's scale applies
  // double harvest on Blue only: one tap fills two slots of an order in Blue's garden; Red takes one
  const d = mk("double", "sister"); d.pests = []; d.nextPestIn = 99; d.nextOrderIn = 99;
  const crop = mine(d, "blue")[0].crop;
  d.orders = [{ id: 1, items: [{ crop, done: false }, { crop, done: false }], age: 0, fresh: 18, basePoints: 20, penalized: 0 }];
  tapSpot(d, mine(d, "red").find((s) => s.crop === crop).id, "red");
  assert.equal(d.orders[0].items.filter((i) => i.done).length, 1);
  d.orders[0].items.forEach((i) => { i.done = false; });
  tapSpot(d, mine(d, "blue")[0].id, "blue");
  assert.equal(d.orders.length === 0 || d.orders[0].items.filter((i) => i.done).length === 2, true);
  // a critter that comes to a Green Thumb garden stays longer there than in the other garden
  const { pestById } = await import("../public/js/crops.js");
  const z = mk("green", "brother", "herbs", 5), stays = { blue: [], red: [] };
  for (let i = 0; i < 300 && !z.over; i++) for (const e of tick(z, 0.1)) if (e.type === "pest-spawn") stays[e.spot.side].push(e.pest.max / pestById(e.pest.type).eatTime);
  const avg = (a) => a.reduce((t, x) => t + x, 0) / a.length;
  assert.ok(stays.blue.length > 5 && stays.red.length > 5 && avg(stays.blue) > avg(stays.red) * 1.1, JSON.stringify([avg(stays.blue), avg(stays.red)]));
  // the shared orders use the average of both perks; solo and a plain pair are unchanged
  const o1 = mk("patient", "brother"), o2 = mk("brother", "brother");
  assert.ok(o1.orders[0].fresh > o2.orders[0].fresh && o1.orders[0].fresh < o2.orders[0].fresh * 1.65);
  assert.equal(newGame({ seed: 3, stage: stage("garden"), players: 2 }).gardeners.red.id, "brother"); // no picks: both use the default
  // the app and the world draw each side with its own pick
  assert.match(readFileSync(new URL("../public/js/plot.js", import.meta.url), "utf8"), /picks\?\.\[side\]/);
  assert.match(readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8"), /thing: "gardener"/);
});
