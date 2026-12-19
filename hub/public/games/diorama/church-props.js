// Candle Rack's church decor for the diorama and the stickers (pure, no DOM): the Christmas crib, the statue of Mary and the
// Lourdes grotto. THE SHAPES ARE COPIED BY HAND from apps/candles/public/js/decor-props.js (`crib`, `mary`, `grotto`): the
// same boxes and colors, only the lights (halos, flames) and the walking-around box are left out. If the game's look changes,
// change it here too: nothing keeps the two in step. Same recipe as garden-props.js: boxes (bottom at y, centered on x and z,
// +z toward the viewer) become voxels by `rasterize`; his upload with the same slug wins.
// Left out because the diorama already has them: the Christmas tree (season-christmas-tree), the Advent wreath (season-advent-wreath),
// the manger (season-manger) and Mary's niche with candles (prop-garden-mary-shrine).

import { rasterize } from "./garden-props.js";

const GOLD = "#d9b64a";
/** A recorder with the game's box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box };
}

// crib(k, 0, 0): a stable, a manger with a glowing bundle, a lamb and an ox, a star over the roof
function crib(k, x = 0, z = 0, s = 1) {
  const w = 6.4 * s, d = 3.6 * s, ht = 5.4 * s;
  k.S(w + 0.6, 0.35, d + 0.6, x, 0, z, "#8a6a3a");
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.S(0.5, ht, 0.5, x + (px * w) / 2, 0.35, z + (pz * d) / 2, "#6a4528");
  k.S(w + 1, 0.5, d + 0.8, x, ht + 0.3, z, "#d9b64a"); k.S(w - 0.6, 0.6, d - 0.4, x, ht + 0.8, z, "#c9a23a"); k.S(w * 0.5, 0.5, d * 0.7, x, ht + 1.4, z, "#b98f2e");
  k.S(w - 0.8, 3.2 * s, 0.3, x, 0.35, z - d / 2 + 0.2, "#7a5a32");
  k.S(2.2 * s, 0.9 * s, 1.2 * s, x, 0.35, z + 0.2, "#7a5230"); k.S(1.9 * s, 0.5 * s, 0.9 * s, x, 1.25 * s, z + 0.2, "#e8c85a"); k.L(1.2 * s, 0.7 * s, 0.7 * s, x, 1.7 * s, z + 0.2, "#fff6d8");
  k.S(1.4 * s, 1.0 * s, 2 * s, x + w * 0.32, 0.35, z + 0.6, "#f4efe4"); k.S(0.9 * s, 0.9 * s, 0.9 * s, x + w * 0.32, 1.3 * s, z + 1.5 * s, "#f4efe4");
  k.S(1.4 * s, 1.0 * s, 2 * s, x - w * 0.32, 0.35, z + 0.6, "#7a6248"); k.S(0.9 * s, 0.9 * s, 0.9 * s, x - w * 0.32, 1.3 * s, z + 1.5 * s, "#7a6248");
  k.L(1.2 * s, 1.2 * s, 0.3, x, ht + 3 * s, z + 0.4, "#fff2b0"); k.L(0.4 * s, 3 * s, 0.3, x, ht + 2 * s, z + 0.4, "#fff2b0"); k.L(3 * s, 0.4 * s, 0.3, x, ht + 3.4 * s, z + 0.4, "#fff2b0");
}

// mary(k, x, z, { s, base, y, stand }): a white statue in a blue mantle on a pedestal (no crown, no veil: the Roman one)
function mary(k, x, z, { s = 1, mantle = "#3d6fc4", stand = "#e8e2d2", base = 2.2, y = 0 } = {}) {
  if (base) { k.S(3.6, base * 0.5, 3.2, x, 0, z, stand); k.S(3, base * 0.5, 2.6, x, base * 0.5, z, "#d9d2c0"); k.S(3.9, 0.3, 3.4, x, base, z, GOLD); }
  const y0 = base ? base + 0.3 : y;
  k.S(2.8 * s, 5.4 * s, 2.2 * s, x, y0, z, "#f4efe4"); k.S(3.2 * s, 4.6 * s, 0.9 * s, x, y0 + 0.4, z - 0.9 * s, mantle); k.S(0.8 * s, 4.2 * s, 2 * s, x - 1.7 * s, y0 + 0.6, z + 0.1, mantle); k.S(0.8 * s, 4.2 * s, 2 * s, x + 1.7 * s, y0 + 0.6, z + 0.1, mantle);
  k.S(2.8 * s, 0.5 * s, 2.3 * s, x, y0 + 2.6 * s, z, "#6a9ae0");
  k.S(2.2 * s, 2.2 * s, 2.0 * s, x, y0 + 5.4 * s, z, "#f4efe4"); k.S(2.6 * s, 1.0 * s, 2.2 * s, x, y0 + 6.7 * s, z - 0.1, mantle); k.S(0.7, 0.7, 0.5, x, y0 + 3.8 * s, z + 1.2 * s, "#f4efe4");
  k.L(3.4 * s, 0.35, 0.3, x, y0 + 8.1 * s, z - 0.4, "#fff2b0");
}

// grotto(k, 0, 0, { niche: true }): grey rock, a dark back, ferns, Mary in her niche with flowers at her feet (the game's water is left out)
function grotto(k, x = 0, z = 0, s = 1) {
  const rock = ["#8a8d88", "#7a7d78", "#9a9d96", "#6e716c"], r = (i) => rock[(i * 3 + 1) % 4];
  const W = 5.8 * s, H = 12.5 * s;
  for (const sd of [-1, 1]) for (let j = 0; j < 5; j++) k.S((1.7 - j * 0.12) * s, 2.5 * s, (3.2 - j * 0.15) * s, x + sd * (W / 2 - 0.85 * s - j * 0.08), j * 2.5 * s, z - 0.1 * j, r(j + (sd > 0 ? 2 : 0)));
  k.S(W + 0.4, 2.2 * s, 3 * s, x, H - 3.2 * s, z - 0.3, r(1)); k.S(W - 1.2 * s, 1.8 * s, 2.6 * s, x, H - 1.0 * s, z - 0.4, r(2)); k.S(2 * s, 1.4 * s, 2 * s, x + 0.8, H + 0.8 * s, z - 0.5, r(3));
  k.S(W - 1.4 * s, H - 3.2 * s, 0.9, x, 0, z - 1.4, "#555853");
  for (let i = 0; i < 5; i++) k.S(0.7, 0.5, 0.7, x + (i - 2) * (W / 5.4), 0.1 + (i % 2) * 0.4, z + 1.7 * s, "#4c9a55");
  k.S(2.4 * s, 0.5, 2, x, 1.6 * s, z - 0.3, "#9a9d96"); mary(k, x, z - 0.3, { s: 0.62 * s, base: 0, y: 2.1 * s, stand: "#9a9d96" });
  for (let i = 0; i < 4; i++) k.S(0.5, 0.5, 0.5, x + (i - 1.5) * 0.7, 2.1 * s, z + 0.9, i % 2 ? "#d83b5c" : "#ffffff");
}

const PROPS = {
  crib: { build: (k) => crib(k) },
  mary: { build: (k) => mary(k, 0, 0) },
  grotto: { build: (k) => grotto(k), ppu: 3 }, // big, so three voxels to a block (light on phones)
};
export const CHURCH_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function churchVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  return made.get(kind);
}
