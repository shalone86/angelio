// The cats and dogs are one design in the lessons and the games (tools/pets.mjs), light enough for a phone or a TV.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { petsBlock, withPets } from "../../tools/pets.mjs";
import { ANIMAL_VARIANTS, buildAnimalGroup } from "../public/games/diorama/animals.js";

test("the games' cats and dogs are the lessons' ones (run node tools/pets.mjs)", () => {
  const src = fs.readFileSync(new URL("../public/games/diorama/animals.js", import.meta.url), "utf8");
  assert.equal(withPets(src, petsBlock()), src);
});

test("24 cats and 3 dogs stand on the ground, with a name of their own and few enough pieces", () => {
  const pets = ANIMAL_VARIANTS.filter((v) => v.sculpt);
  assert.deepEqual(["cat", "dog"].map((k) => pets.filter((v) => v.kind === k).length), [24, 3]);
  assert.equal(new Set(pets.map((v) => v.name)).size, pets.length);
  for (const v of pets) {
    assert.equal(Math.min(...v.boxes.map((b) => b[4])), 0, `${v.id} on its feet`);
    assert.ok(v.boxes.length < 200, v.id);
    assert.ok(new Set(v.boxes.map((b) => b[6])).size <= 13, `${v.id}: one drawing a color`);
  }
});

test("a pet is drawn one color at a time", () => {
  class G { constructor() { this.children = []; this.userData = {}; this.position = { set() {} }; this.scale = { setScalar() {} }; } add(c) { this.children.push(c); } }
  const THREE = { Group: G, Matrix4: class { makeScale() {} setPosition() {} }, InstancedMesh: class { constructor(g, m, n) { this.count = n; } setMatrixAt() {} } };
  const cat = ANIMAL_VARIANTS.find((v) => v.id === "cat-a"), g = buildAnimalGroup(THREE, cat, { box: {}, mat: (c) => c });
  assert.equal(g.children[0].children.reduce((n, m) => n + m.count, 0), cat.boxes.length);
  assert.ok(g.children[0].children.length < 12 && g.userData.bounds.h > 4);
});
