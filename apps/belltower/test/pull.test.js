// The ringer's rope pull: when each picture shows (pull.js), how the pictures are posed from his model (portraits.js posedCells), and reduced motion.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pullPlan, isBig, makeActor, PULL_MS } from "../public/js/pull.js";
import { POSES, posedCells } from "../public/js/portraits.js";

test("a pull takes about 0.4 s: arms reach up, the body pulls down and bends, then it stands again", () => {
  const p = pullPlan();
  assert.ok(PULL_MS >= 350 && PULL_MS <= 450);
  assert.deepEqual(p.map((x) => x.pose), ["reach", "pull", "reach", null]);
  assert.equal(p.at(-1).at, PULL_MS); assert.ok(p.every((x, i) => i === 0 || x.at > p[i - 1].at));
  assert.equal(pullPlan({ big: true })[1].pose, "pullBig", "the big, low bells pull deeper");
});

test("the low third of the hung bells are the big ones", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((d) => isBig(d, [0, 1, 2, 3, 4])), [true, false, false, false, false]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((d) => isBig(d, [0, 1, 2, 3, 4, 5, 6, 7])).filter(Boolean).length, 2);
  assert.equal(isBig(9, [0, 1, 2]), false);
});

// a little figure: legs, a robe, a face of skin with eyes and hair above (his marker colors), as toScene gives cells
const fig = () => {
  const c = [];
  for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const y of [0.5, 1.5, 2.5, 3.5]) c.push([x, y, 0.5, "#6b4226"]); // robe
  for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const y of [4.5, 5.5, 6.5]) c.push([x, y, 0.5, "#cccc99"]); // face
  for (const x of [-1.5, -0.5, 0.5, 1.5]) c.push([x, 7.5, 0.5, "#255359"]); // hair
  return c;
};
const head = (cells) => cells.filter((c) => c[1] > 4);

test("poses squash and stretch the body but carry his head, face and hair rigidly (never stretched)", () => {
  const base = fig(), baseHead = base.filter((c) => c[1] >= 4.5);
  for (const [name, pose] of Object.entries(POSES)) {
    const out = posedCells(base, pose), faces = out.filter((c) => c[3] === "#cccc99" && c[4] === 1 && c[5] === 1), hair = out.filter((c) => c[3] === "#255359");
    assert.equal(hair.length, 4, name); assert.ok(hair.every((c) => c[4] === 1 && c[5] === 1), `${name}: hair keeps its size`);
    // every head cell moved by the same amount, up or down, and not sideways
    const dys = new Set(baseHead.map((b, i) => +(out[base.indexOf(b)][1] - b[1]).toFixed(6)));
    assert.equal(dys.size, 1, `${name}: the head moves as one piece`);
    assert.ok(baseHead.every((b) => out[base.indexOf(b)][0] === b[0] && out[base.indexOf(b)][2] === b[2]), `${name}: no sideways or depth change`);
    assert.ok(faces.length >= 12, `${name}: the face is whole`);
  }
  const dy = (pose) => { const o = posedCells(fig(), pose); return o[fig().findIndex((c) => c[1] === 7.5)][1] - 7.5; };
  assert.ok(dy(POSES.reach) > 0, "the stretch lifts him"); assert.ok(dy(POSES.pull) < 0, "the pull lowers him"); assert.ok(dy(POSES.pullBig) < dy(POSES.pull), "a big bell pulls deeper");
});

test("poses add two arms, hands up on the rope, lower for the pull", () => {
  const base = fig();
  const hands = (pose) => posedCells(base, pose).slice(base.length).filter((c) => c[3] === "#cccc99").map((c) => c[1]);
  for (const pose of Object.values(POSES)) assert.equal(hands(pose).length, 2, "two hands");
  assert.ok(hands(POSES.pull)[0] < hands(POSES.reach)[0] && hands(POSES.pullBig)[0] < hands(POSES.pull)[0], "the hands come down with the pull");
  assert.equal(posedCells([], POSES.pull).length, 0);
});

// a pretend ringer on the page
const fake = () => {
  const pic = { img: null, set innerHTML(v) { this.img = { src: v.match(/src="([^"]*)"/)[1], dataset: {} }; }, get firstChild() { return this.img; } };
  const cls = new Set(), el = { querySelector: () => pic, classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) }, offsetWidth: 0 };
  return { el, pic, cls };
};
const POSES_P = { frames: ["idle0", "idle1"], fps: 2, poses: { reach: "R", pull: "P", pullBig: "B" } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("the actor swaps the pictures in time, and ends on his idle picture", async () => {
  const { el, pic } = fake(), a = makeActor(el);
  a.set(POSES_P); assert.equal(pic.img.src, "idle0");
  a.pull({ big: true }); await sleep(10); assert.equal(pic.img.src, "R");
  await sleep(150); assert.equal(pic.img.src, "B");
  await sleep(200); assert.equal(pic.img.src, "R");
  await sleep(120); assert.equal(pic.img.src, "idle0");
  a.stop();
});

test("reduced motion: no pull, no cycling; a ringer with no baked poses keeps the small dip", async () => {
  const f = fake(), still = makeActor(f.el, { still: () => true });
  still.set(POSES_P); still.pull(); await sleep(30); assert.equal(f.pic.img.src, "idle0"); assert.ok(!f.cls.has("tug") && !f.cls.has("cheer"));
  still.cheer(); assert.ok(!f.cls.has("cheer"));
  const g = fake(), plain = makeActor(g.el); plain.set({ frames: ["only"], fps: 1 }); plain.pull(); assert.ok(g.cls.has("tug"), "the dip stands in"); plain.stop();
});
