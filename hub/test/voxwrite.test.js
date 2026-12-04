import { test } from "node:test";
import assert from "node:assert/strict";
import { writeVox, pewVox, dioramaBackdropVox } from "../public/js/voxwrite.js";
import { readVox } from "../public/js/vox.js";

test("a written .vox reads back the same (size, voxels, colors)", () => {
  const vox = readVox(writeVox([3, 2, 2], [[0, 0, 0, "#ff0000"], [2, 1, 1, "#00ff88"], [1, 0, 1, "#FF0000"]]));
  assert.deepEqual(vox.frames[0].size, [3, 2, 2]);
  assert.deepEqual(vox.frames[0].voxels.map(([x, y, z, c]) => [x, y, z, vox.palette[c]]), [[0, 0, 0, "#ff0000"], [2, 1, 1, "#00ff88"], [1, 0, 1, "#ff0000"]]);
});

test("Mass Usher's pew: five seats of 5, the game's colors, the back behind the seat", () => {
  const vox = readVox(pewVox()), f = vox.frames[0];
  assert.deepEqual(f.size, [26, 4, 4]);
  const at = (x, y, z) => f.voxels.find((v) => v[0] === x && v[1] === y && v[2] === z);
  assert.equal(vox.palette[at(12, 0, 1)[3]], "#8a5a2e", "the seat");
  assert.equal(vox.palette[at(12, 3, 2)[3]], "#7a4c24", "the back, behind it");
  assert.equal(at(12, 0, 2), undefined, "nothing above the seat");
  assert.equal(vox.palette[at(25, 0, 3)[3]], "#6a4020", "the end by the aisle");
});

test("Voxel Diorama backdrop starter guide: 80 × 12 × 28 with 10-voxel tile ruler along front", () => {
  const vox = readVox(dioramaBackdropVox()), f = vox.frames[0];
  assert.deepEqual(f.size, [80, 12, 28]);
  const at = (x, y, z) => f.voxels.find((v) => v[0] === x && v[1] === y && v[2] === z);
  assert.notEqual(vox.palette[at(0, 0, 0)[3]], vox.palette[at(10, 0, 0)[3]], "tile ruler alternates every 10 voxels");
  assert.equal(vox.palette[at(0, 11, 27)[3]], "#e4b23c", "top corner height marker");
});

import { boxesToVox, rasterBoxes, ANIMAL_VOX_SCALE } from "../public/js/voxwrite.js";
import { ANIMAL_VARIANTS } from "../public/games/diorama/animals.js";
import { GARDEN_CRITTERS } from "../public/js/critters.js";

test("boxesToVox: a 1 × 1 × 1 box at the origin is one voxel at the corner, in its color", () => {
  const vox = readVox(boxesToVox([[1, 1, 1, 0, 0, 0, "#AA5500"]], { scale: 1 }));
  assert.deepEqual(vox.frames[0].size, [1, 1, 1]);
  assert.deepEqual(vox.frames[0].voxels.map(([x, y, z, c]) => [x, y, z, vox.palette[c]]), [[0, 0, 0, "#aa5500"]]);
});

test("boxesToVox: scale, the feet on z = 0, the animal facing the front (-y), later boxes paint over earlier ones", () => {
  // a body 2 wide, 2 tall, 4 long (z ± 2), a 1-cube head at the front (+z, y 2 to 3), a red patch on top of the body
  const boxes = [[2, 2, 4, 0, 0, 0, "#111111"], [1, 1, 1, 0, 2, 2.5, "#222222"], [1, 1, 1, 0, 1, 0, "#ff0000"]];
  const { size, voxels } = rasterBoxes(boxes, { scale: 2 });
  assert.deepEqual(size, [4, 10, 6]); // x 2 wide × 2, z from -2 to 3 (the head) → 10 deep, y 0 to 3 → 6 high
  const at = (x, y, z) => voxels.find((v) => v[0] === x && v[1] === y && v[2] === z);
  assert.equal(at(1, 0, 5)?.[3], "#222222", "the head is highest and at the front (y 0)");
  assert.equal(at(1, 9, 0)?.[3], "#111111", "the tail end is at the back, on the ground");
  assert.equal(voxels.filter((v) => v[2] === 0).length > 0, true);
  assert.equal(voxels.filter((v) => v[3] === "#ff0000").length, 8, "the patch painted over the body (2 × 2 × 2)");
  assert.equal(new Set(voxels.map((v) => v.slice(0, 3).join())).size, voxels.length, "no voxel twice");
});

test("boxesToVox: a real goat round-trips through the reader at a sensible size", () => {
  const goat = ANIMAL_VARIANTS.find((a) => a.id === "goat-a");
  const vox = readVox(boxesToVox(goat.boxes, { scale: ANIMAL_VOX_SCALE.goat })), f = vox.frames[0];
  const [sx, sy, sz] = f.size;
  assert.ok(sx >= 6 && sx <= 12 && sy >= 12 && sy <= 18 && sz >= 15 && sz <= 22, f.size.join("×")); // about 3.8 × 7.2 × 8.8 units, twice over
  assert.ok(f.voxels.length > 400);
  assert.ok(f.voxels.every(([x, y, z]) => x < sx && y < sy && z < sz));
  assert.ok(f.voxels.some((v) => v[2] === 0), "standing on the ground");
});

test("every variant of every animal and critter converts, in 256 voxels and 255 colors", () => {
  for (const a of [...ANIMAL_VARIANTS.map((v) => [v.kind, v]), ...GARDEN_CRITTERS.map((v) => [v.species, v])]) {
    const [kind, v] = a;
    assert.ok(ANIMAL_VOX_SCALE[kind], `a scale for ${kind}`);
    const vox = readVox(boxesToVox(v.boxes, { scale: ANIMAL_VOX_SCALE[kind] }));
    assert.ok(vox.frames[0].size.every((n) => n >= 1 && n <= 256), v.id);
    assert.ok(vox.frames[0].voxels.length > 20, v.id);
    assert.ok(vox.palette.length <= 256);
  }
});

test("the four geese round-trip as .vox at 3 voxels a unit, each a different look, standing and facing the front", () => {
  const geese = ANIMAL_VARIANTS.filter((a) => a.kind === "goose");
  assert.deepEqual(geese.map((g) => g.id), ["goose-a", "goose-b", "goose-c", "goose-d"]);
  assert.equal(ANIMAL_VOX_SCALE.goose, 3);
  const looks = new Set();
  for (const goose of geese) {
    const vox = readVox(boxesToVox(goose.boxes, { scale: ANIMAL_VOX_SCALE.goose })), f = vox.frames[0];
    assert.ok(f.size.every((n) => n >= 8 && n <= 40), `${goose.id} ${f.size.join("×")}`);
    assert.ok(f.voxels.length > 300, goose.id);
    assert.ok(f.voxels.every(([x, y, z]) => x < f.size[0] && y < f.size[1] && z < f.size[2]));
    assert.ok(f.voxels.some((v) => v[2] === 0), `${goose.id} stands on the ground`);
    const top = Math.max(...f.voxels.map((v) => v[2]));
    assert.ok(f.voxels.filter((v) => v[2] === top).every((v) => v[1] < f.size[1] * 0.5), `${goose.id}: the head is high and at the front`);
    looks.add([...new Set(f.voxels.map((v) => vox.palette[v[3]]))].sort().join());
  }
  assert.equal(looks.size, 4);
});
