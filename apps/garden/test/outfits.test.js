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

test("Abbey Classic and unknown styles change nothing; a gardener keeps his own hat there", () => {
  assert.equal(dress(monk(), styleById("classic")).length, monk().length);
  const hatted = [...monk(), [-0.5, 8.5, 0.5, "#e2c26b"]];
  assert.equal(dress(hatted, styleById("classic"), { who: "bugs" }).length, hatted.length);
});

test("the style's hat takes the place of a gardener's own hat (Brother Bug-Shooer's straw hat)", () => {
  const hatted = [...monk(), ...[-3.5, 2.5].map((x) => [x, 7.5, 0.5, "#e2c26b"]), [-0.5, 8.5, 0.5, "#4a3"]];
  const worn = dress(hatted, styleById("cottage"), { who: "bugs" }); // a wreath: his hair shows inside it
  assert.ok(!worn.some((c) => c[3] === "#e2c26b" || c[3] === "#4a3"), "his straw hat is gone");
  assert.ok(worn.some((c) => c[1] === 7.5 && c[3] === "#255359"), "his hair is back on the crown");
  assert.deepEqual(dress(hatted, styleById("mushroom"), { who: "bugs" }).filter((c) => c[1] >= 7.5).map(String).sort(),
    dress(monk(), styleById("mushroom")).filter((c) => c[1] >= 7.5).map(String).sort(), "and he wears the same hat as Brother Gardener");
});

test("Sister Green Thumb's sprout sits on top of whatever hat she wears", () => {
  const green = [...monk(), [1.5, 7.5, 2.5, "#50b058"], [2.5, 7.5, 1.5, "#73cf58"]]; // her sprout, by the crown
  for (const st of STYLES.slice(1)) {
    const worn = dress(green, st, { who: "green" }), hatTop = top(dress(monk(), st));
    const sprout = worn.filter((c) => c[3] === "#50b058" || c[3] === "#73cf58");
    assert.equal(sprout.length, 3, `${st.id}: a stem and two leaves`);
    assert.ok(Math.min(...sprout.map((c) => c[1])) >= 8.5, `${st.id}: the sprout is not left under the hat`);
    assert.ok(top(worn) >= hatTop, st.id);
  }
  assert.equal(dress(green, styleById("classic"), { who: "green" }).length, green.length, "untouched in Abbey Classic");
});

test("Brother Patient has his beard and hourglass in every style, and the hourglass stays in his hand", () => {
  const hand = [1.5, 1.5, 0.5, "#cccc99"];
  for (const id of ["classic", "bees"]) {
    const up = dress([...monk(), hand], styleById(id), { who: "patient" }), down = dress([...monk(1), hand], styleById(id), { who: "patient" });
    assert.ok(up.some((c) => c[1] === 4.5 && c[2] === 1.5 && c[0] === -0.5), `${id}: a beard under the face`);
    const glass = (cells) => cells.filter((c) => c[3] === "#e8c35a").map((c) => c[1]);
    assert.deepEqual(glass(up), [1.5], `${id}: sand at hand height`);
    assert.deepEqual(glass(down), [1.5], `${id}: and it does not sink when the head drops`);
  }
});

test("the helpers wear the hat without the clothes", () => {
  const all = dress(monk(), styleById("swift")), hat = dress(monk(), styleById("swift"), { hatOnly: true });
  assert.ok(hat.length > monk().length && hat.length < all.length);
});

test("an outfit voxel replaces what was there (no two voxels in one place)", () => {
  for (const st of STYLES.slice(1)) {
    const cells = dress(monk(), st);
    assert.equal(new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`)).size, cells.length, st.id);
  }
});
