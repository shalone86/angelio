// Where a helper's flair accessories go on his model (cape, sash, pennant, lantern: road.js attachCrewAccessory).
// They used to sit at fixed spots, so on some of his models a cape or a sash sat inside the body, or face to face with it,
// and showed and hid from frame to frame as he walked (his note, Dec 23: "There's some flickering in processions outfits").
// Now they're fitted to the body across every frame of the model: a cape hangs just behind the furthest-back frame, a sash
// wraps just outside the widest one. Pure: no THREE (test/crew-fit.test.js).

/** A stand-in's body (road.js standPerson), until his model exists. */
export const STANDIN_BODY = { hw: 1.45, back: -1.05, front: 1.05, capeBack: -1.05, chestBack: -1.15, chestFront: 1.15 };
/** How far an accessory stays off the body (enough that their faces never share a place). */
export const GAP = 0.12;

/** `frames`: each frame's cells [x, y, z] as road.js meshFor centers them (y up, 1 voxel = 1 unit). Returns the body's half
 * width and its back and front where the belt goes (y 2.35 to 2.9), its back where the cape hangs (y 0.95 to 4.4), and its back
 * and front up the chest where the sash crosses it (y 2.5 to 5.1), over all frames. Cells are voxels: a cell at y spans y ± 0.5. */
export function crewFit(frames) {
  const cells = (frames ?? []).flat(), at = (lo, hi) => cells.filter((c) => c[1] + 0.5 > lo && c[1] - 0.5 < hi);
  const band = at(2.35, 2.9), cape = at(0.95, 4.4), chest = at(2.5, 5.1);
  if (!band.length || !cape.length) return { ...STANDIN_BODY };
  const max = (l, f) => Math.max(...l.map(f)), min = (l, f) => Math.min(...l.map(f));
  return {
    hw: max(band, (c) => Math.abs(c[0])) + 0.5,
    back: min(band, (c) => c[2]) - 0.5,
    front: max(band, (c) => c[2]) + 0.5,
    capeBack: min(cape, (c) => c[2]) - 0.5,
    chestBack: (chest.length ? min(chest, (c) => c[2]) : min(band, (c) => c[2])) - 0.5,
    chestFront: (chest.length ? max(chest, (c) => c[2]) : max(band, (c) => c[2])) + 0.5,
  };
}

/** The boxes [w, h, d, x, y, z] of each accessory, fitted to `fit` (crewFit), with where its flap hangs from. */
export function accessoryBoxes(kind, fit = STANDIN_BODY) {
  const { hw, back, front, capeBack } = fit, deep = front - back, mid = (front + back) / 2;
  const chestDeep = (fit.chestFront ?? front) - (fit.chestBack ?? back), chestMid = ((fit.chestFront ?? front) + (fit.chestBack ?? back)) / 2;
  if (kind === "cape") {
    const z = capeBack - GAP;
    return { fixed: [[Math.min(3.4, hw * 2 - 0.4), 0.52, 0.5, 0, 3.85, z - 0.25, "trim"]],
      flap: { at: [0, 4.05, z - 0.45], boxes: [[3.15, 3.1, 0.34, 0, -3.1, 0, "color"], [3.2, 0.45, 0.38, 0, -3.18, 0, "trim"]] } };
  }
  if (kind === "sash") {
    return { fixed: [[hw * 2 + GAP * 2, 0.55, deep + GAP * 2, 0, 2.35, mid, "color"], [0.75, 2.8, chestDeep + GAP * 3, 0, 2.55, chestMid, "trim", 0.55]],
      flap: { at: [-(hw - 0.75), 2.6, capeBack - GAP - 0.2], boxes: [[0.55, 2.0, 0.28, 0, -2.0, 0, "color"]] } };
  }
  if (kind === "pennant") {
    const z = capeBack - GAP - 0.14;
    return { fixed: [[0.28, 6.2, 0.28, -(hw - 0.35), 2.5, z, "pole"]],
      flap: { at: [-(hw - 0.35), 7.6, z - 0.05], axis: "y", boxes: [[2.1, 1.0, 0.22, -1.05, 0, 0, "color"], [1.2, 0.42, 0.24, -1.5, -0.1, 0, "trim"]] } };
  }
  if (kind === "lantern") {
    const lx = hw + 0.5;
    return { fixed: [[hw * 2 + GAP * 2, 0.42, deep + GAP * 2, 0, 2.35, mid, "trim"], [0.75, 0.95, 0.75, lx, 2.05, mid - 0.5, "lamp"], [0.85, 0.22, 0.85, lx, 1.9, mid - 0.5, "frame"], [0.85, 0.22, 0.85, lx, 2.95, mid - 0.5, "frame"]],
      halo: [lx, 2.5, mid - 0.5] };
  }
  return null;
}
