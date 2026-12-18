import { test } from "node:test";
import assert from "node:assert/strict";
import { dress, headOf } from "../public/js/outfits.js";
import { STYLES, styleById } from "../public/js/styles.js";

// His monk, as the game sees one frame: [x, y, z, color], eyes on the front of the head. `drop` 1 is idle frame 2
// (the head one voxel lower).
function monk(drop = 0) {
  const cells = [];
  for (let x = -2.5; x <= 1.5; x++) for (let z = -1.5; z <= 1.5; z++) for (let y = 4.5; y <= 6.5; y++) cells.push([x, y - drop, z, "#255359"]);
  for (let x = -1.5; x <= 1.5; x++) for (let z = -0.5; z <= 1.5; z++) cells.push([x, 7.5 - drop, z, "#255359"]);
  const eyes = cells.filter((c) => c[1] === 5.5 - drop && c[2] === 1.5 && (c[0] === -1.5 || c[0] === 0.5));
  eyes.forEach((c) => { c[3] = "#0066ff"; });
  cells.push([-0.5, 0.5, 0.5, "#ff9966"]);
  return cells;
}
const top = (cells) => Math.max(...cells.map((c) => c[1]));

test("the head is found from the eyes", () => {
  assert.deepEqual(headOf(monk()), { x: -0.5, y: 5.5, z: 1.5 });
  assert.deepEqual(headOf(monk(1)), { x: -0.5, y: 4.5, z: 1.5 });
  assert.equal(headOf([[0, 0.5, 0, "#ff9966"]]), null);
});

test("a hat follows the head when it drops on idle frame 2 (it used to stay behind)", () => {
  for (const st of STYLES.slice(1)) {
    const up = dress(monk(), st), down = dress(monk(1), st);
    assert.ok(up.length > monk().length, `${st.id} adds nothing`);
    assert.equal(top(up) - top(down), 1, `${st.id}: the hat must drop one voxel with the head`);
    const key = (c, d) => `${c[0]},${c[1] + d},${c[2]},${c[3]}`;
    const upHead = new Set(up.filter((c) => c[1] >= 3).map((c) => key(c, 0)));
    for (const c of down.filter((c) => c[1] >= 2)) assert.ok(upHead.has(key(c, 1)), `${st.id}: frame 2 differs from frame 1 above the body`);
  }
});

test("his face stays: no outfit covers the eyes or the skin between them", () => {
  for (const st of STYLES.slice(1)) {
    const eyes = dress(monk(), st).filter((c) => c[3] === "#0066ff");
    assert.equal(eyes.length, 2, `${st.id} covers an eye`);
  }
});

test("Abbey Classic and unknown styles change nothing; a gardener with his own hat keeps it", () => {
  assert.equal(dress(monk(), styleById("classic")).length, monk().length);
  const hatted = [...monk(), [-0.5, 8.5, 0.5, "#e2c26b"]];
  const worn = dress(hatted, styleById("mushroom"));
  assert.equal(top(worn), 8.5, "no second hat on top of his own");
});

test("an outfit voxel replaces what was there (no two voxels in one place)", () => {
  for (const st of STYLES.slice(1)) {
    const cells = dress(monk(), st);
    assert.equal(new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`)).size, cells.length, st.id);
  }
});
