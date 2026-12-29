// Procession's dogs and cats are Porter's sculpted ones: every variant builds, is picked by rarity, and fits the road.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAnimalGroup, variantsOf } from "../public/js/animals.js";
import { pickVariant, roadScale, ROAD_LENGTH } from "../public/js/critters.js";

const lcg = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
// a tiny stand-in for three.js: enough for buildAnimalGroup to run
const THREE = {
  Group: class { constructor() { this.children = []; this.userData = {}; this.position = { set() {} }; this.scale = { setScalar() {} }; } add(c) { this.children.push(c); } },
  Mesh: class { constructor(g, m) { this.g = g; this.m = m; this.scale = { set() {} }; this.position = { set() {} }; } },
};

test("Porter's three dogs and 24 cats are all there", () => {
  assert.deepEqual(variantsOf("dog").map((v) => v.id), ["dog-a", "dog-b", "dog-c"]);
  assert.deepEqual(variantsOf("cat").map((v) => v.id).slice(0, 2), ["cat-a", "cat-b"]);
  assert.equal(variantsOf("cat").length, 24);
});

test("every dog and cat variant builds and fits the road, cats smaller than dogs", () => {
  for (const kind of ["dog", "cat"]) for (const v of variantsOf(kind)) {
    const g = buildAnimalGroup(THREE, v, { box: {}, mat: (c) => c, basicMat: (c) => c });
    const b = g.userData.bounds;
    assert.ok(b.w > 0 && b.d > 0 && b.h > 0, v.id);
    const k = roadScale(kind, b);
    assert.ok(Math.abs(b.d * k - ROAD_LENGTH[kind]) < 1e-9, `${v.id} fits its road length`);
    assert.ok(b.h * k < 9, `${v.id} is not taller than the road's other things`);
  }
  assert.ok(ROAD_LENGTH.cat < ROAD_LENGTH.dog);
});

test("commons are picked most often and every variant shows up", () => {
  for (const kind of ["dog", "cat"]) {
    const rand = lcg(7), n = {};
    for (let i = 0; i < 4000; i++) { const v = pickVariant(kind, rand); n[v.id] = (n[v.id] ?? 0) + 1; }
    const list = variantsOf(kind);
    assert.equal(Object.keys(n).length, list.length);
    const common = list.find((v) => v.rarity === "common");
    for (const v of list) if (v !== common) assert.ok(n[common.id] > n[v.id], `${common.id} beats ${v.id}`);
  }
  assert.equal(pickVariant("unicorn"), null);
});
