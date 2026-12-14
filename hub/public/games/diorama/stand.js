// Where a figure's feet touch what it stands on. The scene lists the solid boxes of every drawn piece (collectBoxes);
// a rider stands at the highest level that at least half of its footprint rests on (so it stands on an arch's beam or a pew's
// seat, not on the thin cross above it, and in a tree's branches, not at the very tip).
// Boxes are { x0, x1, y0, y1, z0, z1 } in the piece's own space: x and z centered on the square, y = 0 at its feet.

/** Every visible solid box of a drawn piece, in the piece's own space. `skip`: objects to leave out (a held item, a bubble). */
export function collectBoxes(root, skip = []) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const boxes = [];
  const leave = new Set(skip);
  const add = (geo, m) => {
    if (!geo.boundingBox) geo.computeBoundingBox();
    const b = geo.boundingBox;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const e = m.elements;
      const px = e[0] * x + e[4] * y + e[8] * z + e[12];
      const py = e[1] * x + e[5] * y + e[9] * z + e[13];
      const pz = e[2] * x + e[6] * y + e[10] * z + e[14];
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); z0 = Math.min(z0, pz); z1 = Math.max(z1, pz); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    boxes.push({ x0, x1, y0, y1, z0, z1 });
  };
  const walk = (o) => {
    if (!o.visible || leave.has(o)) return;
    if ((o.isMesh || o.isInstancedMesh) && o.geometry && o.geometry.type !== "CircleGeometry") {
      const m = inv.clone().multiply(o.matrixWorld);
      if (o.isInstancedMesh) {
        const im = new o.matrix.constructor();
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); add(o.geometry, m.clone().multiply(im)); }
      } else add(o.geometry, m);
    }
    for (const c of o.children) walk(c);
  };
  walk(root);
  return boxes;
}

/** How far a figure's feet spread from its middle (a share of its narrower side), so a goose fits on a head. */
export function footprintHalf(boxes) {
  if (!boxes?.length) return 1;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const b of boxes) { x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1); }
  return Math.min(2.2, Math.max(0.6, Math.min(x1 - x0, z1 - z0) * 0.3));
}

/** The height a rider's feet rest at on a piece drawn as `boxes`: the highest level that `coverage` of a square footprint
 *  (half-width `half`, around the middle) rests on. 0 when nothing is under it. */
export function standHeight(boxes, half = 1, coverage = 0.5) {
  if (!boxes?.length) return 0;
  const N = 7, tops = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = ((i + 0.5) / N * 2 - 1) * half, z = ((j + 0.5) / N * 2 - 1) * half;
    let top = 0;
    for (const b of boxes) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y1 > top) top = b.y1;
    tops.push(top);
  }
  tops.sort((a, b) => b - a);
  // A thin or hollow piece (a board, a ring) has no level half the footprint rests on: settle for what is there.
  for (const c of [coverage, coverage * 0.6, coverage * 0.3, 0.02]) {
    const y = tops[Math.max(0, Math.ceil(tops.length * c) - 1)];
    if (y > 0.5) return y;
  }
  return 0;
}
