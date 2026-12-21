import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CARRY, CARRY_SLUGS, carryVoxels, carrySpot, carrySide } from "../public/js/carry.js";
import { VISITORS, OUTGOING } from "../public/js/visitors.js";
import { MODELS, SHARED_MODELS } from "../public/js/gate.js";
import { CHECKLISTS } from "../../../hub/public/js/art-content.js";

test("people carry what they bring: bread, a box of candles, flowers, a basket to and from the garden", () => {
  const by = (id) => VISITORS.find((v) => v.id === id).carry;
  assert.equal(by("bread"), "bread");
  assert.equal(by("delivery"), "candle-box");
  assert.equal(by("flowers"), "flowers");
  assert.equal(by("monk"), "basket");
  assert.equal(OUTGOING.find((o) => o.id === "garden").carry, "empty-basket");
  assert.equal(OUTGOING.find((o) => o.id === "library").carry, "book");
  assert.equal(OUTGOING.find((o) => o.id === "bakery").carry, "flour-sack");
  for (const v of [...VISITORS, ...OUTGOING]) if (v.carry) assert.ok(CARRY[v.carry], `${v.id} carries ${v.carry}`);
});

test("each prop has voxels that fit, is held in front at hand height, and his upload replaces it", () => {
  for (const kind of Object.keys(CARRY)) {
    const v = carryVoxels(kind);
    assert.ok(v.voxels.length > 4 && !v.mine, kind);
    for (const [x, y, z, c] of v.voxels) {
      assert.ok(x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2], `${kind} ${x},${y},${z}`);
      assert.match(c, /^#[0-9a-f]{6}$/);
    }
    const s = carrySpot(kind, v.size);
    assert.ok(s.z - (v.size[1] * s.scale) / 2 >= 1, `${kind} sits in front of the body`);
    assert.ok(s.y + v.size[2] * s.scale <= 8.2, `${kind} stays below the top of the head`);
  }
  assert.ok(carryVoxels("empty-basket").voxels.length < carryVoxels("basket").voxels.length, "no fruit on the way out");
  const his = { vox: { frames: [{ size: [8, 8, 8], voxels: [[0, 0, 0, 1], [7, 7, 7, 1]] }], palette: [null, "#123456"] } };
  const mine = carryVoxels("candle-box", { "porter-candle-box": his });
  assert.ok(mine.mine);
  assert.deepEqual(mine.voxels[0], [0, 0, 0, "#123456"]);
  assert.ok(carrySpot("candle-box", mine.size).scale < 1, "a big upload shrinks to fit the hands");
});

// Props made in this game that the hub's Drawings checklist (hub/public/js/art-content.js) doesn't list yet: add each there, then take it off this list.
const NOT_ON_CHECKLIST_YET = [];

test("the game loads his uploads, and every prop is on his Drawings checklist", () => {
  for (const s of CARRY_SLUGS) {
    assert.ok(MODELS.includes(s), `MODELS asks for ${s}`);
    assert.ok(CHECKLISTS.some((c) => c.items.some((it) => it.slug === s)) || NOT_ON_CHECKLIST_YET.includes(s), `${s} is on the checklist`);
  }
  const gate = fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8");
  assert.match(gate, /attachCarry\(a\.g, v\.carry\)/);
  assert.match(gate, /attachCarry\(a\.g, b\.carry, true\)/);
});

test("an outgoing brother walks away from the camera, so his errand is held at his side, clear of his body and in view", () => {
  for (const kind of Object.keys(CARRY)) {
    const v = carryVoxels(kind), s = carrySide(kind, v.size);
    assert.ok(s.x - (v.size[0] * s.scale) / 2 >= 2, `${kind} is beside him, not inside him (${s.x})`);
    assert.ok(s.y >= 1.5 && s.y + v.size[2] * s.scale <= 9, `${kind} at hand height`);
  }
  const gate = fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8");
  assert.match(gate, /attachCarry\(a\.g, b\.carry, true\)/);
  assert.ok(OUTGOING.every((o) => !o.carry || CARRY[o.carry]));
});

test("robes everyone wears don't hide what a visitor carries: only a character of their own does (his phone check, Dec 18)", () => {
  for (const m of ["monk", "nun", "man-beard"]) assert.ok(SHARED_MODELS.includes(m), m);
  const gate = fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8");
  assert.match(gate, /v\.carry && !ownCharacter\(v\)/);
  assert.doesNotMatch(gate, /v\.carry && !extra\.some/);
});
