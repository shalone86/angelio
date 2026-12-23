// His detailed cars, truck and band (his ask, Dec 23: "For procession we need detailed cars, and the marching band"): the shapes
// in js/road-props.js are the diorama's too (a copy in the hub), sit on a quarter grid, never flicker, and fit the old sizes.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const P = await import("../public/js/road-props.js");
const { KINDS: OBSTACLES } = await import("../public/js/procession.js");

const all = {
  car: P.listBoxes((k) => P.carBoxes(k, "car")), "town-car": P.listBoxes((k) => P.carBoxes(k, "town-car")),
  truck: P.listBoxes((k) => P.truckBoxes(k)), band: P.listBoxes((k) => P.bandSetBoxes(k)),
  ...Object.fromEntries(P.INSTRUMENTS.map((n) => [n, P.listBoxes((k) => P.instrumentBoxes(k, n))])),
};
const span = ([w, h, d, x, y, z]) => [[x - w / 2, x + w / 2], [y, y + h], [z - d / 2, z + d / 2]];

test("the hub's copy is the same file", () => {
  const a = fs.readFileSync(new URL("../public/js/road-props.js", import.meta.url), "utf8");
  const b = fs.readFileSync(new URL("../../../hub/public/games/diorama/road-props.js", import.meta.url), "utf8");
  assert.equal(b, a, "copy apps/procession/public/js/road-props.js to hub/public/games/diorama/road-props.js");
});

test("the cars and the truck sit on the quarter grid (the diorama makes a voxel of each quarter; the band fits his people)", () => {
  for (const [n, boxes] of Object.entries(all).filter(([n]) => ["car", "town-car", "truck"].includes(n))) for (const b of boxes) for (const [lo, hi] of span(b)) {
    assert.ok(Math.abs(lo * 4 - Math.round(lo * 4)) < 1e-9 && Math.abs(hi * 4 - Math.round(hi * 4)) < 1e-9, `${n}: ${b.slice(0, 6)} is off the grid`);
  }
});

test("no two boxes of different colors share a face looking the same way (that flickers)", () => {
  for (const [n, boxes] of Object.entries(all)) {
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]; if (a[6] === b[6]) continue;
      const A = span(a), B = span(b);
      for (let ax = 0; ax < 3; ax++) for (const side of [0, 1]) {
        if (Math.abs(A[ax][side] - B[ax][side]) > 1e-9) continue;
        const o = [0, 1, 2].filter((q) => q !== ax).every((q) => Math.min(A[q][1], B[q][1]) - Math.max(A[q][0], B[q][0]) > 1e-9);
        assert.ok(!o, `${n}: ${a.slice(0, 7)} and ${b.slice(0, 7)} share a face`);
      }
    }
  }
});

test("the cars and the truck are about the size of the old stand-ins and fit their places on the road", () => {
  const ext = (boxes, q) => [Math.min(...boxes.map((b) => span(b)[q][0])), Math.max(...boxes.map((b) => span(b)[q][1]))];
  for (const n of ["car", "town-car", "truck"]) {
    const [x0, x1] = ext(all[n], 0), [z0, z1] = ext(all[n], 2), [y0, y1] = ext(all[n], 1), half = OBSTACLES[n === "truck" ? "truck" : "car"].halfW;
    assert.ok(x1 - x0 > 13 && x1 <= half && -x0 <= half, `${n} is ${x1 - x0} long (the road keeps ${half} each side)`);
    assert.ok(z1 - z0 <= 9.75 && y0 === 0 && y1 < 9, `${n} is ${z1 - z0} wide, ${y1} high`);
    assert.ok(all[n].filter((b) => b[7] === "G").length && all[n].filter((b) => b[7] === "L").length >= 4, `${n} has windows and lights`);
    assert.ok(all[n].length > 40, `${n} is detailed (${all[n].length} pieces)`);
  }
});

test("the band's hat covers the top of the head and sticks out on every side", () => {
  const f = P.BAND_FIT, hat = P.listBoxes((k) => P.hatBoxes(k, f))[0], [[x0, x1], [y0, y1], [z0, z1]] = span(hat);
  assert.ok(y0 < f.top && y1 > f.top + 1 && x0 < -f.hw && x1 > f.hw && z0 < -f.hd && z1 > f.hd);
});
