// Diorama stacking by weight and by real standing height (hub/public/games/diorama/rules.js, stand.js, catalog.js weights).
// The height checks build the real three.js pieces in node (global THREE from the vendor file, a stub canvas).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import vm from "node:vm";
import fs from "node:fs";
import { PIECES, pieceById, weightOf, maxLoadOf, weightRank, WEIGHT_CLASSES } from "../public/games/diorama/catalog.js";
import { canStack, dropOnto } from "../public/games/diorama/rules.js";
import { defaultDiorama, loadDiorama, DIORAMA_KEY, stackPiece, placePiece, removePiece } from "../public/games/diorama/store.js";
import { standHeight, footprintHalf, collectBoxes } from "../public/games/diorama/stand.js";

const pub = new URL("../public/", import.meta.url);
register("data:text/javascript," + encodeURIComponent(
    `export async function resolve(s,c,n){ if (s.startsWith("/") && !s.startsWith("//")) return n(${JSON.stringify(pub.href)} + s.slice(1), c); return n(s,c); }`));
vm.runInThisContext(fs.readFileSync(new URL("vendor/three-r128.min.js", pub), "utf8"));
const ctx = new Proxy({}, { get: (t, k) => (k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const scene = await import(new URL("games/diorama/scene.js", pub).href);

const memStore = (init = {}) => { const m = { ...init }; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };

test("the weight table covers every piece with a real class and a max load", () => {
  for (const p of PIECES) {
    assert.ok(WEIGHT_CLASSES.includes(weightOf(p)), `${p.id} has a weight`);
    const load = maxLoadOf(p);
    assert.ok(load === "none" || WEIGHT_CLASSES.includes(load), `${p.id} has a max load`);
  }
  const w = (id) => weightOf(id);
  assert.deepEqual([w("animal-goose-d"), w("animal-goose-a"), w("parish-boy"), w("animal-horse-b"), w("prop-dove")], ["tiny", "small", "medium", "large", "tiny"]);
  assert.equal(maxLoadOf("prop-apple-tree"), "medium");
  assert.equal(maxLoadOf("prop-pew"), "large");
  assert.equal(maxLoadOf("prop-lantern"), "none");
});

test("who may stand on whom: lighter on heavier, props by max load", () => {
  const ok = (b, t) => canStack(b, t).ok;
  assert.equal(ok("parish-boy", "animal-horse-b"), false, "horse on a person");
  assert.match(canStack("parish-boy", "animal-horse-b").say, /heavy|squashed/);
  assert.equal(ok("animal-goose-b", "animal-horse-b"), false, "horse on a goose");
  assert.match(canStack("animal-goose-b", "parish-boy").say, /heavy|squashed/, "a person on a goose");
  assert.equal(ok("parish-boy", "animal-goose-a"), true, "goose on a person's head");
  assert.equal(ok("parish-boy", "animal-goose-d"), true);
  assert.equal(ok("prop-apple-tree", "animal-dog-b"), true, "a dog in a tree");
  assert.equal(ok("prop-pine", "parish-boy"), true, "a person in a tree");
  assert.equal(ok("prop-pine", "animal-horse-b"), false, "a horse is too heavy for branches");
  assert.equal(ok("prop-pew", "parish-boy"), true);
  assert.equal(ok("prop-pew", "animal-horse-b"), true, "a pew carries up to large");
  for (const p of PIECES.filter((x) => x.animal)) assert.equal(ok("prop-pew", p.id), true, `${p.id} on the pew`);
  assert.equal(ok("parish-boy", "parish-girl"), false, "same weight");
  assert.equal(ok("animal-cow-a", "animal-horse-b"), false);
  assert.equal(ok("animal-horse-b", "animal-cow-a"), false);
  assert.equal(ok("animal-horse-b", "parish-boy"), true);
  assert.equal(ok("prop-lantern", "animal-goose-d"), false, "a lantern carries nothing");
  assert.equal(ok("prop-altar", "animal-goose-d"), false, "holy stays on the floor");
  assert.equal(canStack("prop-pew", "parish-boy", { bottomHasTop: true }).ok, false);
  assert.equal(canStack("prop-pine", "animal-horse-b", { lenient: true }).ok, true, "an old save is left as it is");
  assert.equal(dropOnto("parish-boy", "animal-goose-a").action, "stack");
  assert.equal(dropOnto("parish-boy", "item-basket").action, "hold");
});

test("stacks go several high, and what is above drops down when a piece below is removed", () => {
  let d = { ...defaultDiorama(), welcomeClaimed: true, unlocked: PIECES.map((p) => p.id), placed: { chapel: [] } };
  let r = placePiece(d, "chapel", "prop-pew", 3, 3); d = r.diorama; const pew = r.item.uid;
  r = stackPiece(d, "chapel", "animal-horse-b", pew); d = r.diorama; const horse = r.item.uid;
  r = stackPiece(d, "chapel", "parish-boy", horse); d = r.diorama; const boy = r.item.uid;
  r = stackPiece(d, "chapel", "animal-goose-d", boy); assert.equal(r.ok, true); d = r.diorama; const goose = r.item.uid;
  assert.equal(stackPiece(d, "chapel", "animal-goose-a", boy).reason, "rule", "one on each");
  const kept = loadDiorama(memStore({ [DIORAMA_KEY]: JSON.stringify(d) }));
  assert.deepEqual(kept.placed.chapel.map((x) => x.on), [undefined, pew, horse, boy], "a four-high stack saves and loads");
  r = removePiece(d, "chapel", horse); d = r.diorama;
  const by = Object.fromEntries(d.placed.chapel.map((x) => [x.id, x]));
  assert.equal(by["parish-boy"].on, pew, "the boy drops down to the pew");
  assert.equal(by["animal-goose-d"].on, boy);
  r = removePiece(d, "chapel", pew); d = r.diorama;
  assert.equal(d.placed.chapel.find((x) => x.uid === boy).on, undefined, "then to the floor");
  assert.equal(d.placed.chapel.find((x) => x.uid === goose).on, boy);
});

test("old saves load; a saved stack that now breaks the weight rule is left as it is", () => {
  const raw = { ...defaultDiorama(), welcomeClaimed: true, unlocked: PIECES.map((p) => p.id), placed: { chapel: [
    { uid: "t", id: "prop-pine", gx: 1, gz: 1, rot: 0 },
    { uid: "h", id: "animal-horse-b", gx: 1, gz: 1, rot: 0, on: "t" }, // too heavy for a tree now
    { uid: "p", id: "prop-pew", gx: 2, gz: 2, rot: 0 },
    { uid: "b", id: "parish-boy", gx: 2, gz: 2, rot: 0, on: "p" },
  ] } };
  const d = loadDiorama(memStore({ [DIORAMA_KEY]: JSON.stringify(raw) }));
  assert.deepEqual(d.placed.chapel.map((x) => [x.uid, x.on]), [["t", undefined], ["p", undefined], ["h", "t"], ["b", "p"]]);
});

// ── standing heights, from the real drawn pieces ──
const boxesOf = (id) => collectBoxes(scene.buildPieceObject(pieceById(id), {}, new Map()));
const topOf = (boxes) => Math.max(...boxes.map((b) => b.y1));
const personHalf = footprintHalf(boxesOf("parish-boy"));

test("a figure on the bell arch stands on the roof beam, not up on the little cross", () => {
  const arch = boxesOf("prop-bell-tower");
  const y = standHeight(arch, personHalf);
  assert.ok(Math.abs(y - 10.3) <= 1, `roof top is 10.3, got ${y}`);
  assert.ok(topOf(arch) - y > 1, "the cross sticks up above where he stands");
});

test("on a pew a rider sits on the cushion, and on a wagon, well and animals on their own tops", () => {
  const pew = boxesOf("prop-pew");
  assert.ok(Math.abs(standHeight(pew, personHalf) - 2.5) <= 1);
  assert.ok(Math.abs(standHeight(boxesOf("prop-well"), personHalf) - 8) <= 1);
  const horse = boxesOf("animal-horse-b");
  const hy = standHeight(horse, personHalf);
  assert.ok(hy > 3 && hy < topOf(horse), `on the horse's back (${hy}), below its raised head (${topOf(horse)})`);
});

test("in a tree a figure stands in the branches, below the tip; and on a head it stands on the head", () => {
  for (const id of ["prop-pine", "prop-apple-tree"]) {
    const tree = boxesOf(id);
    const y = standHeight(tree, footprintHalf(boxesOf("animal-dog-b")));
    assert.ok(y > 3 && y <= topOf(tree) + 0.01, `${id}: ${y} of ${topOf(tree)}`);
  }
  const boy = boxesOf("parish-boy");
  const head = standHeight(boy, footprintHalf(boxesOf("animal-goose-d")));
  assert.ok(Math.abs(head - topOf(boy)) <= 1.2, `head ${head} vs top ${topOf(boy)}`);
});

test("every piece gives a finite standing height, and the scene's pieces carry their solid boxes", () => {
  for (const p of PIECES) {
    const b = boxesOf(p.id);
    assert.ok(b.length > 0, `${p.id} has boxes`);
    const y = standHeight(b, personHalf);
    assert.ok(Number.isFinite(y) && y >= 0 && y <= topOf(b) + 0.01, `${p.id}: ${y}`);
  }
});
