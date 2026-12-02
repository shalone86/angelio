// Write a MagicaVoxel (.vox) file: one model, its voxels and a palette. Used by the Studio's Drawings page to hand
// the owner a game's own pieces (Mass Usher's pew) to open in MagicaVoxel beside his people. vox.js reads them back.

/** voxels: [[x, y, z, "#rrggbb"], …] (z up, y toward the back: MagicaVoxel's front is -y, the way his people face). */
export function writeVox(size, voxels) {
  const colors = [...new Set(voxels.map((v) => v[3].toLowerCase()))].slice(0, 255);
  const idx = new Map(colors.map((c, i) => [c, i + 1]));
  const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const chunk = (id, body) => [...[...id].map((c) => c.charCodeAt(0)), ...u32(body.length), ...u32(0), ...body];
  const sizeC = chunk("SIZE", [...u32(size[0]), ...u32(size[1]), ...u32(size[2])]);
  const xyzi = chunk("XYZI", [...u32(voxels.length), ...voxels.flatMap(([x, y, z, c]) => [x, y, z, idx.get(c.toLowerCase()) ?? 1])]);
  const rgba = [];
  for (let i = 0; i < 256; i++) { const c = colors[i]; rgba.push(...(c ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255] : [0, 0, 0, 255])); }
  const kids = [...sizeC, ...xyzi, ...chunk("RGBA", rgba)];
  const main = [..."MAIN"].map((c) => c.charCodeAt(0)).concat(u32(0), u32(kids.length), kids);
  return new Uint8Array([..."VOX ".split("").map((c) => c.charCodeAt(0)), ...u32(150), ...main]);
}

/** Mass Usher's pew, as the game draws it (apps/usher/public/js/nave.js), in his voxels: five seats, each 5 voxels wide
 * (the game's spacing beside his 8 × 8 × 8 people), a seat 2 high, a low back behind it (people's clothes show above),
 * and the carved end on the right (by the aisle, for a pew left of the aisle). A sitting person sits at height 1. */
export function pewVox() {
  const SEAT = "#8a5a2e", BACK = "#7a4c24", END = "#6a4020", L = 25, v = [];
  for (let x = 0; x < L; x++) {
    for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) v.push([x, y, z, SEAT]);
    for (let z = 0; z < 3; z++) v.push([x, 3, z, BACK]);
  }
  for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) v.push([L, y, z, END]);
  return writeVox([L + 1, 4, 4], v);
}

/** Starter 80 × 12 × 28 Voxel Diorama backdrop guide: 8 tiles of 10 voxels across X, facing -Y like his people. */
export function dioramaBackdropVox() {
  const W = 80, D = 12, H = 28, v = [];
  for (let x = 0; x < W; x++) {
    v.push([x, 0, 0, Math.floor(x / 10) % 2 ? "#b9aa8e" : "#d8ccb4"]); // 8-tile ruler along front edge
    v.push([x, D - 1, 0, "#c9bda6"]); // back base sill
    v.push([x, D - 1, 24, "#d9d0be"]); // top guideline bar
  }
  for (let y = 1; y < D - 1; y++) {
    v.push([0, y, 0, "#c9bda6"]);
    v.push([W - 1, y, 0, "#c9bda6"]);
  }
  for (let z = 1; z < 25; z++) {
    v.push([0, D - 1, z, "#d9d0be"]);
    v.push([W - 1, D - 1, z, "#d9d0be"]);
  }
  for (let z = 25; z < H; z++) {
    v.push([0, D - 1, z, "#e4b23c"]);
    v.push([W - 1, D - 1, z, "#e4b23c"]);
  }
  return writeVox([W, D, H], v);
}

/** How many voxels a game unit becomes for each animal kind (Monastery Porter's and Voxel Diorama's animals, Garden Givers'
 * critters): the big ones about 18 to 22 voxels long, the small ones more, so their details survive in MagicaVoxel. */
export const ANIMAL_VOX_SCALE = { goat: 2, sheep: 3, cow: 2, pig: 3, dog: 3, cat: 3, chicken: 3, duck: 3, goose: 3, rabbit: 3, horse: 2, bug: 6, bird: 5, squirrel: 5, raccoon: 4 };

/** Fill boxes [w, h, d, x, y, z, color, emissive?] (the games' sculpts: a box spans x ± w/2, y to y + h with the feet on y = 0,
 * z ± d/2, and the animal faces +z) into whole voxels, `scale` voxels to a game unit, later boxes painting over earlier ones.
 * Returns {size, voxels} for writeVox: the animal faces MagicaVoxel's front (-y), stands on z = 0, and x stays on the right
 * (game x → x, game z → -y, game y → z). */
export function rasterBoxes(boxes, { scale = 2 } = {}) {
  const cells = (c, len) => { // the whole voxels a box covers along one axis (at least one, so a thin plate doesn't vanish)
    const lo = (c - len / 2) * scale, hi = (c + len / 2) * scale;
    let a = Math.round(lo - 1e-9), b = Math.round(hi - 1e-9) - 1;
    if (b < a) a = b = Math.floor((lo + hi) / 2);
    return [a, b];
  };
  const ranges = boxes.map(([w, h, d, x, y, z, color]) => ({ x: cells(x, w), y: cells(y + h / 2, h), z: cells(z, d), color: String(color).toLowerCase() }));
  if (!ranges.length) return { size: [1, 1, 1], voxels: [] };
  const lo = (k) => Math.min(...ranges.map((r) => r[k][0])), hi = (k) => Math.max(...ranges.map((r) => r[k][1]));
  const [x0, y0, z0, z1] = [lo("x"), lo("y"), lo("z"), hi("z")];
  const size = [hi("x") - x0 + 1, hi("z") - z0 + 1, hi("y") - y0 + 1]; // vox x, y (front to back), z (up)
  if (size.some((n) => n > 256)) throw new Error(`That animal is ${size.join(" × ")} voxels: too big for MagicaVoxel (256 at most); use a smaller scale`);
  const at = new Map();
  for (const r of ranges) for (let gx = r.x[0]; gx <= r.x[1]; gx++) for (let gy = r.y[0]; gy <= r.y[1]; gy++) for (let gz = r.z[0]; gz <= r.z[1]; gz++) {
    at.set(((gx - x0) * 256 + (z1 - gz)) * 256 + (gy - y0), [gx - x0, z1 - gz, gy - y0, r.color]);
  }
  return { size, voxels: [...at.values()] };
}

/** A sculpt's boxes as the bytes of a .vox file (see rasterBoxes). More than 255 colors would lose the extra ones, so it says so. */
export function boxesToVox(boxes, { scale = 2 } = {}) {
  const { size, voxels } = rasterBoxes(boxes, { scale });
  if (new Set(voxels.map((v) => v[3])).size > 255) throw new Error("More than 255 colors: MagicaVoxel's palette holds 255");
  return writeVox(size, voxels);
}
