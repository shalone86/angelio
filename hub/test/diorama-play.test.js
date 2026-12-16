// Diorama play: two-level stacking, things to hold, emoji bubbles, herd ribbons, the Stage Box, poses and the
// carried props (hub/public/games/diorama/rules.js, store.js, poses.js, items.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { PIECES, BASES, STAGE_BOX_COST, SEASON_PIECES } from "../public/games/diorama/catalog.js";
import {
  defaultDiorama, loadDiorama, saveDiorama, canOpenBox, openPrizeBox, boxesOpened, canOpenStageBox, stageChoices,
  openStageBox, checkRibbon, placePiece, stackPiece, giveItem, letGo, movePiece, moveOnto, rotatePiece, removePiece,
  setPose, setSay, DIORAMA_KEY,
} from "../public/games/diorama/store.js";
import { canStack, canHold, dropOnto, herdsOf, seatHeight, EMOJI, RIBBON_COUNT } from "../public/games/diorama/rules.js";
import { POSE_FRAMES, frameDrawn, poseModel, broughtPoses, posesFor, poseRewards, poseLine, BODIES, PIECE_POSE } from "../public/games/diorama/poses.js";
import { ITEM_KINDS, itemVox, itemModel } from "../public/games/diorama/items.js";
import { prizeBoxStatus } from "../../kit/stickers.js";

const memStore = (init = {}) => {
  const m = { ...init };
  return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } };
};
const ALL = PIECES.map((p) => p.id);
const everything = () => ({ ...defaultDiorama(), welcomeClaimed: true, unlocked: [...ALL], placed: Object.fromEntries(BASES.map((b) => [b.id, []])) });
const on = (d) => d.placed.chapel;

test("stacking rules: holy things stay on the floor, every no is a gentle line", () => {
  const ok = canStack("prop-pew", "parish-boy");
  assert.equal(ok.ok, true); assert.equal(ok.sit, true);
  assert.equal(canStack("prop-wagon", "prop-sheep").ok, true);
  assert.equal(canStack("animal-horse-b", "parish-girl").ok, true);
  assert.equal(canStack("prop-well", "parish-dad").sit, false, "people stand on the well");
  const no = [
    canStack("prop-altar", "parish-boy"), // holy bottom
    canStack("prop-pew", "prop-monstrance"), // holy top
    canStack("parish-boy", "prop-pew"), // a pew is no rider
    canStack("parish-boy", "animal-horse-b"), // too heavy for a person
    canStack("prop-wagon", "prop-pine"), // too big
    canStack("animal-cow-a", "animal-horse-b"), // a cow carries what is lighter
    canStack("prop-lantern", "parish-boy"), // a lantern carries nothing
    canStack("prop-pew", "parish-boy", { bottomHasTop: true }),
  ];
  for (const r of no) { assert.equal(r.ok, false); assert.ok(r.say && r.say.length < 90, r.say); }
  assert.match(canStack("parish-boy", "prop-pew").say, /too big/);
  assert.equal(seatHeight("prop-pew", { h: 10 }), 4.2);
  assert.equal(seatHeight("prop-wagon"), 5);
  assert.equal(seatHeight("prop-pine"), 0);
});

test("who may hold what: everyday things for anyone, liturgical for servers and priests, holy for priests", () => {
  assert.equal(canHold("parish-boy", "item-bread").ok, true);
  assert.equal(canHold("parish-girl", "item-taper").ok, true, "candles: anyone");
  assert.equal(canHold("parish-boy", "prop-sheep").ok, true, "a lamb in your arms");
  assert.equal(canHold("parish-boy", "prop-lantern").ok, true);
  assert.equal(canHold("parish-boy", "item-censer").ok, false);
  assert.equal(canHold("server-candle", "item-censer").ok, true);
  assert.equal(canHold("server-ripidion", "item-ripidion").ok, true);
  assert.equal(canHold("priest-sunday", "prop-monstrance").ok, true);
  assert.equal(canHold("server-cross", "prop-monstrance").ok, false, "monstrance: priests only");
  assert.equal(canHold("parish-boy", "prop-pine").ok, false);
  assert.equal(canHold("prop-sheep", "item-bread").ok, false);
  assert.equal(dropOnto("parish-boy", "item-bread").action, "hold");
  assert.equal(dropOnto("prop-pew", "parish-boy").action, "stack");
  assert.equal(dropOnto("prop-pew", "parish-boy").ok, true);
  assert.equal(dropOnto("parish-boy", "prop-pew").ok, false);
  assert.equal(dropOnto("parish-boy", "prop-pine").ok, false);
});

test("stack, move, turn and remove: what rides along comes along, and nothing is lost", () => {
  let d = everything();
  let r = placePiece(d, "chapel", "prop-pew", 2, 2, 0); d = r.diorama;
  const pew = r.item.uid;
  r = stackPiece(d, "chapel", "parish-boy", pew); assert.equal(r.ok, true); d = r.diorama;
  const boy = r.item.uid;
  assert.equal(r.item.on, pew); assert.deepEqual([r.item.gx, r.item.gz], [2, 2]);
  assert.equal(stackPiece(d, "chapel", "parish-girl", pew).reason, "rule", "one on each");
  assert.equal(stackPiece(d, "chapel", "parish-girl", boy).ok, false, "a person is not lighter than a person");
  r = stackPiece(d, "chapel", "animal-goose-a", boy); assert.equal(r.ok, true, "a goose may sit on a head"); assert.equal(r.item.on, boy);
  d = r.diorama; const goose = r.item.uid;
  assert.equal(placePiece(d, "chapel", "parish-girl", 2, 2, 0).ok, false, "the square is taken");

  r = movePiece(d, "chapel", pew, 5, 5); assert.equal(r.ok, true); d = r.diorama;
  assert.deepEqual(on(d).find((x) => x.uid === boy), { uid: boy, id: "parish-boy", gx: 5, gz: 5, rot: 0, on: pew });
  assert.deepEqual([on(d).find((x) => x.uid === goose).gx, on(d).find((x) => x.uid === goose).on], [5, boy], "the whole stack moves");
  r = rotatePiece(d, "chapel", pew, 1); d = r.diorama;
  assert.equal(on(d).find((x) => x.uid === boy).rot, 1, "the rider turns too");
  assert.equal(on(d).find((x) => x.uid === goose).rot, 1, "and the one above");
  r = movePiece(d, "chapel", boy, 0, 0); d = r.diorama;
  assert.equal(on(d).find((x) => x.uid === boy).on, undefined, "stepping off onto the floor");
  assert.deepEqual([on(d).find((x) => x.uid === goose).gx, on(d).find((x) => x.uid === goose).on], [0, boy], "the goose steps with him");
  r = moveOnto(d, "chapel", boy, pew); assert.equal(r.ok, true); d = r.diorama;
  assert.equal(on(d).find((x) => x.uid === boy).on, pew);
  r = removePiece(d, "chapel", pew); d = r.diorama;
  assert.deepEqual(on(d).map((x) => [x.id, x.gx, x.gz, x.on]).filter((x) => x[0] === "parish-boy"), [["parish-boy", 5, 5, undefined]]);
  r = removePiece(d, "chapel", boy); d = r.diorama;
  assert.deepEqual(on(d).map((x) => [x.id, x.gx, x.gz, x.on]), [["animal-goose-a", 5, 5, undefined]], "the goose lands on the floor");
});

test("holding: from the shelf or the stage, a new item swaps the old one down, let go sets it down", () => {
  let d = everything();
  let r = placePiece(d, "chapel", "parish-boy", 3, 3, 0); d = r.diorama;
  const boy = r.item.uid;
  r = giveItem(d, "chapel", boy, "item-bread"); assert.equal(r.ok, true); d = r.diorama;
  assert.equal(r.item.hold, "item-bread");
  r = placePiece(d, "chapel", "item-bouquet", 6, 6, 0); d = r.diorama;
  r = giveItem(d, "chapel", boy, "item-bouquet", { fromUid: r.item.uid }); assert.equal(r.ok, true); d = r.diorama;
  assert.equal(on(d).find((x) => x.uid === boy).hold, "item-bouquet");
  assert.ok(!on(d).some((x) => x.id === "item-bouquet"), "the flowers left the floor");
  assert.ok(on(d).some((x) => x.id === "item-bread" && Math.abs(x.gx - 3) + Math.abs(x.gz - 3) === 1), "bread set down nearby");
  assert.equal(giveItem(d, "chapel", boy, "item-censer").say, "Only servers and priests carry the Censer. Try the Cross Server!");
  r = letGo(d, "chapel", boy); assert.equal(r.ok, true); d = r.diorama;
  assert.equal(on(d).find((x) => x.uid === boy).hold, undefined);
  assert.ok(on(d).some((x) => x.id === "item-bouquet"));
  r = giveItem(d, "chapel", boy, "item-bread"); d = r.diorama;
  r = removePiece(d, "chapel", boy); d = r.diorama;
  assert.ok(on(d).filter((x) => x.id === "item-bread").length === 2, "taking him away sets his bread down");
});

test("emoji bubbles and poses: only people and animals talk, and only the 12 emoji", () => {
  let d = everything();
  let r = placePiece(d, "chapel", "parish-boy", 1, 1, 0); d = r.diorama;
  const boy = r.item.uid;
  assert.equal(EMOJI.length, 12);
  r = setSay(d, "chapel", boy, "🙏"); assert.equal(r.ok, true); d = r.diorama;
  assert.equal(on(d)[0].say, "🙏");
  assert.equal(setSay(d, "chapel", boy, "🦄").ok, false);
  r = placePiece(d, "chapel", "prop-pine", 4, 4, 0); d = r.diorama;
  assert.equal(setSay(d, "chapel", r.item.uid, "👋").ok, false, "trees don't talk");
  r = setPose(d, "chapel", boy, "wave"); d = r.diorama;
  assert.equal(on(d)[0].pose, "wave");
  r = setPose(d, "chapel", boy, null); d = r.diorama;
  assert.equal(on(d)[0].pose, undefined);
  r = setSay(d, "chapel", boy, null); d = r.diorama;
  assert.equal(on(d)[0].say, undefined);
});

test("old saves still load, and a new save with stacks, items, poses and bubbles comes back the same", () => {
  // An old v2 save: no stacks, no extras
  const old = memStore({ [DIORAMA_KEY]: JSON.stringify({ version: 2, unlocked: ["parish-boy", "prop-pew"], welcomeClaimed: true, opened: 4,
    placed: { chapel: [{ uid: "a", id: "parish-boy", gx: 1, gz: 1, rot: 2 }, { uid: "b", id: "prop-pew", gx: 2, gz: 2, rot: 0 }] } }) });
  const d0 = loadDiorama(old);
  assert.equal(d0.placed.chapel.length, 2);
  assert.equal(d0.stageBoxes, 0); assert.equal(d0.freeBoxes, 0); assert.deepEqual(d0.poses, {});
  assert.equal(boxesOpened(d0), 4);

  const raw = { ...everything(), placed: { chapel: [
    { uid: "pew", id: "prop-pew", gx: 2, gz: 2, rot: 1 },
    { uid: "girl", id: "parish-girl", gx: 2, gz: 2, rot: 1, on: "pew", hold: "item-bouquet", say: "❤️", pose: "sit" },
    { uid: "lost", id: "parish-dad", gx: 4, gz: 4, rot: 0, on: "gone" }, // what he stood on is gone
    { uid: "bad", id: "parish-boy", gx: 6, gz: 6, rot: 0, hold: "prop-pine", say: "🦄", pose: "fly" }, // nonsense dropped
  ] } };
  const st = memStore({ [DIORAMA_KEY]: JSON.stringify(raw) });
  const d = loadDiorama(st);
  const byUid = Object.fromEntries(d.placed.chapel.map((x) => [x.uid, x]));
  assert.deepEqual(byUid.girl, { uid: "girl", id: "parish-girl", gx: 2, gz: 2, rot: 1, on: "pew", hold: "item-bouquet", pose: "sit", say: "❤️" });
  assert.deepEqual(byUid.lost, { uid: "lost", id: "parish-dad", gx: 4, gz: 4, rot: 0 });
  assert.deepEqual(byUid.bad, { uid: "bad", id: "parish-boy", gx: 6, gz: 6, rot: 0 });
});

test("herd ribbon: 20 of one animal on one stage gives one free Mystery Box, once per kind", () => {
  let d = everything();
  for (let i = 0; i < RIBBON_COUNT - 1; i++) d = placePiece(d, "meadow", i % 2 ? "prop-sheep" : "animal-sheep-b", i % 8, Math.floor(i / 8), 0).diorama;
  assert.deepEqual(herdsOf(d.placed.meadow), []);
  assert.equal(checkRibbon(d, "meadow").ribbon, undefined);
  d = placePiece(d, "meadow", "prop-sheep", 7, 7, 0).diorama;
  assert.deepEqual(herdsOf(d.placed.meadow), [{ kind: "sheep", n: 20 }]);
  const r = checkRibbon(d, "meadow");
  assert.equal(r.ribbon, "sheep"); d = r.diorama;
  assert.equal(d.freeBoxes, 1);
  assert.equal(checkRibbon(d, "meadow").ribbon, undefined, "once per kind");

  const bells = { bells: 3, earned: 3, spent: 0 };
  const check = canOpenBox(bells, d);
  assert.equal(check.ok, true); assert.equal(check.free, true); assert.equal(check.reason, "ribbon");
  d = { ...d, unlocked: d.unlocked.filter((id) => id !== "parish-mom") };
  const before = boxesOpened(d);
  const open = openPrizeBox(bells, d, () => 0);
  assert.equal(open.ok, true); assert.equal(open.bells.bells, 3, "free");
  assert.equal(open.diorama.freeBoxes, 0); assert.equal(open.diorama.freeOpened, 1);
  assert.equal(open.piece.id, "parish-mom");
  assert.equal(boxesOpened(open.diorama), before, "a free box doesn't raise the price");
});

test("Stage Box: 120 bells, the same three stages until she picks one, and it doesn't raise the Mystery Box price", () => {
  let d = { ...defaultDiorama(), welcomeClaimed: true, opened: 3 };
  const rich = { bells: 500, earned: 500, spent: 0 };
  assert.equal(canOpenStageBox(rich, defaultDiorama()).reason, "welcome-first");
  assert.equal(canOpenStageBox({ bells: 100 }, d).need, STAGE_BOX_COST - 100);
  const c = stageChoices(d, BASES, () => 0.4);
  assert.equal(c.offer.length, 3);
  assert.equal(new Set(c.offer).size, 3);
  d = c.diorama;
  assert.deepEqual(stageChoices(d, BASES, () => 0.9).offer, c.offer, "closing and reopening shows the same three");
  assert.equal(openStageBox(rich, d, "chapel").ok, false, "only an offered stage");
  const r = openStageBox(rich, d, c.offer[1]);
  assert.equal(r.ok, true);
  assert.equal(r.bells.bells, 500 - STAGE_BOX_COST);
  assert.ok(r.diorama.unlockedBases.includes(c.offer[1]));
  assert.deepEqual(r.diorama.stageOffer, []);
  assert.equal(r.diorama.stageBoxes, 1);
  assert.equal(boxesOpened(r.diorama), 3);
  // a Mystery Box that gives a stage takes it out of a waiting offer
  const left = { ...r.diorama, unlocked: [...ALL] };
  const offer2 = stageChoices(left, BASES, () => 0).diorama;
  const m = openPrizeBox(rich, offer2, () => 0.999);
  if (m.kind === "base") assert.ok(!m.diorama.stageOffer.includes(m.base.id));
});

test("every finish screen reads the price the diorama saved", () => {
  const st = memStore();
  let d = { ...defaultDiorama(), welcomeClaimed: true, opened: 12 };
  d = saveDiorama(d, st);
  assert.equal(d.boxCost, 40);
  assert.deepEqual(prizeBoxStatus(30, st), { free: false, cost: 40, ready: false, need: 10, done: false });
  // everything collected: done, unless he has drawn a pose she can still win
  const all = { ...d, unlocked: [...ALL], unlockedBases: BASES.map((b) => b.id) };
  assert.equal(saveDiorama(all, st).boxCost, 0);
  assert.equal(prizeBoxStatus(999, st).done, true);
  assert.ok(saveDiorama(all, st, { poseRewards: [{ body: "child", pose: "wave" }] }).boxCost > 0);
  assert.equal(prizeBoxStatus(999, st).ready, true);
  // a free ribbon box shows as free everywhere
  saveDiorama({ ...d, freeBoxes: 1 }, st);
  assert.equal(prizeBoxStatus(0, st).free, true);
});

// A fake .vox model with some frames drawn (a "<body>-poses" file); `drawn` lists the frames that have their own shape.
const sheet = (drawn, n = 12) => ({ vox: { frames: Array.from({ length: n }, (_, i) => ({ size: [4, 4, 8], voxels: drawn.includes(i) ? [[1, 1, 1, 3], [0, 0, i, 2]] : [] })) } });

test("poses: one file per body with frames in a fixed order; walk takes two; empty frames aren't drawn yet", () => {
  assert.deepEqual(POSE_FRAMES.walk, [2, 3]);
  assert.equal(Object.keys(BODIES).length, 10);
  for (const [id, [body]] of Object.entries(PIECE_POSE)) { assert.ok(BODIES[body], id); assert.ok(PIECES.some((p) => p.id === id), id); }
  const models = { "child-poses": sheet([0, 2, 6]), "child-kneel": {}, "child-girl-sit": {} };
  assert.deepEqual(poseModel("child", "wave", models), { slug: "child-poses", frames: [6] });
  assert.deepEqual(poseModel("child", "walk", models), { slug: "child-poses", frames: [2] }, "only the drawn walk frame");
  assert.deepEqual(poseModel("child", "kneel", models), { slug: "child-kneel", frames: null }, "his older single drawing");
  assert.deepEqual(poseModel("child-girl", "sit", models), { slug: "child-girl-sit", frames: null }, "one file per pose works too");
  assert.equal(poseModel("child", "peek", models), null);
  assert.equal(poseLine("child", "wave"), "The boy can wave now!");
  // MagicaVoxel shows the last keyframe on frames he hasn't drawn yet: a frame like the one before it, or like frame 1, isn't drawn
  const a = [[1, 1, 1, 3]], b = [[2, 2, 2, 3]], c = [[3, 3, 3, 3]];
  const fr = [a, b, b, c, a].map((voxels) => ({ size: [4, 4, 4], voxels }));
  assert.deepEqual(fr.map((_, i) => frameDrawn(fr, i)), [true, true, false, true, false]);
});

test("poses come from her figures, or from the Mystery Box once he has drawn them", () => {
  // the three Latin servers share their candle, cross and taper only once all three are in
  assert.deepEqual(broughtPoses("server", ["server-candle", "server-cross"]), []);
  assert.deepEqual(broughtPoses("server", ["server-candle", "server-cross", "server-taper"]).sort(), ["candle", "cross", "taper"]);
  assert.deepEqual(broughtPoses("child", ["parish-boy", "praying-boy"]).sort(), ["kneel", "stand"]);

  const models = { "child-poses": sheet([0, 4, 6, 8]), "server-candle-idle": {} };
  const state = { unlocked: ["parish-boy", "praying-boy", "server-candle"], poses: { child: ["peek"] } };
  assert.deepEqual(posesFor("parish-boy", state, models), ["stand", "kneel", "peek"]);
  assert.deepEqual(poseRewards(state, models), [{ body: "child", pose: "wave" }], "drawn and not hers yet");
  // Parish Mom kneels, so standing (his woman-idle drawing) is new for her
  assert.deepEqual(poseRewards({ unlocked: ["parish-mom"] }, { "woman-idle": {}, "woman-kneel": {} }), [{ body: "woman", pose: "stand" }]);
  assert.deepEqual(poseRewards({ unlocked: ["parish-girl"] }, models), [], "only for bodies she owns");

  // the box can hand one out, and it counts toward the price like any prize
  const d = { ...defaultDiorama(), welcomeClaimed: true, unlocked: [...ALL], unlockedBases: BASES.map((b) => b.id) };
  const pr = poseRewards(d, models);
  assert.ok(pr.length > 0);
  const r = openPrizeBox({ bells: 999, earned: 999, spent: 0 }, d, () => 0, BASES, { poseRewards: pr });
  assert.equal(r.kind, "pose");
  assert.deepEqual(r.diorama.poses[r.pose.body], [r.pose.pose]);
  assert.equal(boxesOpened(r.diorama), boxesOpened(d) + 1);
});

const SEASONAL_KINDS = new Set(SEASON_PIECES.map((p) => p.item).filter(Boolean));
test("the carried props: each fits inside its own size and has a model the diorama can draw", () => {
  assert.deepEqual(ITEM_KINDS.filter((k) => !SEASONAL_KINDS.has(k)).sort(), ["banner", "basket", "bouquet", "bread", "censer", "cross", "flower-box", "hanging-lantern", "ripidion", "taper", "votive", "weathervane", "wreath"]);
  for (const kind of ITEM_KINDS) {
    const v = itemVox(kind);
    assert.ok(v.voxels.length > 4, kind);
    for (const [x, y, z, c] of v.voxels) {
      assert.ok(x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2], `${kind} ${x},${y},${z}`);
      assert.match(c, /^#[0-9a-f]{6}$/);
      assert.notEqual(c, "#00ff00", "the hand marker color is his");
    }
    const m = itemModel(kind);
    assert.equal(m.vox.frames[0].voxels.length, v.voxels.length);
    for (const [, , , i] of m.vox.frames[0].voxels) assert.ok(m.vox.palette[i], `${kind} palette ${i}`);
    assert.ok([...PIECES, ...SEASON_PIECES].some((p) => p.item === kind), `${kind} is on the shelf`);
  }
  assert.ok(itemVox("censer").voxels.some((v) => v[3] === "#ccffff"), "the censer smokes");
  assert.equal(itemVox("dragon"), null);
});
