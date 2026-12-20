// Mass Usher's church things for the diorama and the stickers (pure, no DOM): the candelabra and votives of Adoration, a pew with bows,
// three feast banner poles, pots of flowers, poinsettias, the rough Lent cross, bare branches with a bowl of sand, the risen Easter
// cross, the tetrapod of Pascha and the rose bushes of Mary's month.
// THE SHAPES ARE MADE BY HAND to look like what dresses the church (apps/usher/public/js/church-dress.js and decor-props.js): the same
// colors, but free-standing, bigger, and without the swaying and the flames' flicker (a flame is a little yellow block here).
// If the game's dressing changes, change it here too. Same recipe as belltower-props.js: boxes (bottom at y, centered on x and z, +z
// toward the viewer) become voxels by `rasterize`; his upload with the same slug ("usher-<kind>") wins.
// Left out because the diorama already has them: the crib (`prop-church-crib`), the Christmas tree (`season-christmas-tree`), the paschal
// candle (`season-paschal-candle`), the Advent wreath (`season-advent-wreath`), the veiled cross (`season-veiled-cross`), Easter lilies
// (`season-lilies`), the statue of Mary and the Lourdes grotto (`prop-church-mary`, `prop-church-grotto`), Mary's shrine
// (`prop-garden-mary-shrine`), wreaths and feast banners that hang (`decor-wreath`, `decor-banner`), Alleluia banner (`season-easter-banner`),
// the Pascha basket and egg basket (`season-pascha-basket`, `prop-match-egg-basket`), pumpkins and wheat sheaves (`prop-match-pumpkins`,
// `prop-garden-wheat-sheaf`), the Marian star banners (`prop-belltower-marian-banners`), the candle rack, the icon lamp, the canopy
// (`prop-procession-canopy`), the flower carpet, the oak pew (`prop-pew`), the bowl of ashes, sconces and lamps.
// Left out because they don't stand alone or are weak: the garlands and drapes on the walls (they hang), the wall wreaths and banners,
// the sanctuary pools of light, falling petals and leaves, the rug and the bread (too flat or too plain to read as a sticker), the
// Christmas night glass and the dimming (they are light, not things).

import { rasterize } from "./garden-props.js";

/** A recorder with box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box };
}

const GOLD = "#d4a63a", GREEN = "#2f7a3c", GREEN_DK = "#1f5e2c", WHITE = "#f6f1e6", RED = "#c8262f", VIOLET = "#6b3fa0", IRON = "#2b2f38", WAX = "#f7ecd2";
const BRASS = "#c49532";
/** A candle flame: a warm block with a pale tip. */
const flame = (k, x, y, z, s = 1) => { k.L(0.55 * s, 0.9 * s, 0.55 * s, x, y, z, "#ffb73a"); k.L(0.3 * s, 0.5 * s, 0.3 * s, x, y + 0.6 * s, z, "#fff2b0"); };
/** A pot of flowers: a round mound of petals. */
function mound(k, x, z, { w = 3.8, h = 3.4, cols, pot = "#d8c9a8", n = 24, leaf = GREEN, cell = 1.0 } = {}) {
  k.S(w * 0.62, 1.5, w * 0.62, x, 0, z, pot); k.S(w * 0.8, 0.35, w * 0.8, x, 1.5, z, leaf);
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, r = (w / 2) * Math.sqrt((i + 0.5) / n) * 0.92;
    k.S(cell, cell, cell, x + Math.cos(a) * r, 1.8 + (1 - r / (w / 2)) * h * 0.7 + (i % 3) * 0.3, z + Math.sin(a) * r * 0.9, cols[i % cols.length]);
  }
}
/** A bow along a pew end (x is the end's middle; the bow lies along the pew). */
function bow(k, x, z, col, trim, greens = true, y = 3.6) {
  if (greens) { k.S(0.6, 0.6, 3.8, x, y, z, GREEN); k.S(0.5, 0.4, 2.8, x, y + 0.6, z, GREEN_DK); }
  k.S(0.62, 2.2, 2.2, x, y + 0.5, z - 1.5, col); k.S(0.62, 2.2, 2.2, x, y + 0.5, z + 1.5, col);
  k.S(0.64, 1.4, 1.4, x, y + 0.7, z, trim ?? col); k.S(0.5, 1.8, 0.8, x, y - 0.1, z + 0.4, col);
}
/** A tall banner on a pole with a gold ball on top, on a little foot: cloth, trim, emblem. */
function poleBanner(k, x, { h = 15, cloth = RED, trim = GOLD, emblem = "cross", ecol = "#fff2b0", w = 3.6 } = {}) {
  k.S(2.4, 0.5, 2.4, x, 0, 0, "#4a3220"); k.S(0.45, h, 0.45, x, 0.5, 0, "#6a4a2a"); k.S(1.2, 1.2, 1.2, x, h + 0.5, 0, trim);
  k.S(w + 0.8, 0.4, 0.5, x, h - 0.2, 0, trim); // the bar the cloth hangs from
  const bh = Math.min(9.5, h - 3), top = h - 0.4, y0 = top - bh;
  k.S(w, bh, 0.35, x, y0, 0.3, cloth); k.S(w, 0.45, 0.4, x, top - 0.45, 0.3, trim); k.S(w, 0.4, 0.4, x, y0, 0.3, trim);
  k.S(w * 0.34, 0.9, 0.35, x - w * 0.33, y0 - 0.9, 0.3, cloth); k.S(w * 0.34, 0.9, 0.35, x + w * 0.33, y0 - 0.9, 0.3, cloth); // a swallowtail
  const ey = y0 + bh * 0.5;
  if (emblem === "cross") { k.S(0.7, 3.4, 0.4, x, ey - 1.5, 0.5, ecol); k.S(2.4, 0.7, 0.4, x, ey, 0.5, ecol); }
  else if (emblem === "star") { k.S(0.6, 3.0, 0.4, x, ey - 1.5, 0.5, ecol); k.S(3.0, 0.6, 0.4, x, ey - 0.3, 0.5, ecol); for (const [dx, dy] of [[-0.8, 0.8], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]]) k.S(0.55, 0.55, 0.4, x + dx, ey + dy - 0.3, 0.5, ecol); }
  else { k.S(2.8, 1.0, 0.4, x, ey - 1.0, 0.5, ecol); for (const dx of [-1.1, 0, 1.1]) k.S(0.6, 1.5, 0.4, x + dx, ey - 0.2, 0.5, ecol); for (const dx of [-1.1, 0, 1.1]) k.S(0.5, 0.5, 0.4, x + dx, ey + 1.4, 0.5, ecol); } // a crown
}

// adoration-candles: a tall iron candelabrum with gold, two shorter ones beside it and a row of little votives on the floor (Adoration at Night, Candlelit)
function candelabrum(k, x, { h = 11, arms = 2 } = {}) {
  k.S(3, 0.7, 3, x, 0, 0, IRON); k.S(2, 0.9, 2, x, 0.7, 0, IRON); k.S(0.55, h - 2, 0.55, x, 1.6, 0, IRON); k.S(1.0, 0.9, 1.0, x, h * 0.45, 0, GOLD);
  const top = h - 0.4;
  for (let a = 1; a <= arms; a++) for (const s of [-1, 1]) {
    const ax = s * a * 1.3, ay = top - 2.2 + a * 0.9, by = top - 2.6 + a * 0.6;
    k.S(Math.abs(ax) + 0.4, 0.3, 0.3, x + ax / 2, by, 0, IRON); k.S(0.3, ay - by, 0.3, x + ax, by, 0, IRON);
    k.S(0.9, 0.3, 0.9, x + ax, ay, 0, GOLD); k.S(0.7, 1.5, 0.7, x + ax, ay + 0.3, 0, WAX); flame(k, x + ax, ay + 1.8, 0);
  }
  k.S(0.9, 0.3, 0.9, x, top, 0, GOLD); k.S(0.7, 1.7, 0.7, x, top + 0.3, 0, WAX); flame(k, x, top + 2.0, 0, 1.1);
}
function adorationCandles(k) {
  k.S(18, 0.3, 6.4, 0, 0, 0.6, "#7a2a2a"); k.S(17.2, 0.1, 5.6, 0, 0.3, 0.6, "#8f3535"); // a red mat
  candelabrum(k, 0, { h: 12, arms: 2 });
  candelabrum(k, -6.3, { h: 8.5, arms: 1 }); candelabrum(k, 6.3, { h: 8.5, arms: 1 });
  for (let i = 0; i < 5; i++) { const x = -6.4 + i * 3.2, z = 2.4; k.S(1.0, 0.9, 1.0, x, 0.4, z, BRASS); k.S(0.65, 1.2, 0.65, x, 1.3, z, WAX); flame(k, x, 2.5, z, 0.7); }
}

// pew-bows: a plain oak pew with a red bow and greens on each end and a gold ribbon along the back (Christmas)
function pewBows(k) {
  const OAK = "#8a5a2e", OAK2 = "#6e4522";
  k.S(13, 0.7, 3.6, 0, 2.4, 0.2, OAK); for (const s of [-1, 1]) k.S(0.5, 2.4, 3.2, s * 5.7, 0, 0.2, OAK2); k.S(12.4, 0.5, 0.5, 0, 0.8, -1.2, OAK2); // the seat and its rail
  k.S(13, 4.2, 0.6, 0, 3.1, -1.8, OAK); k.S(13.4, 0.6, 0.9, 0, 7.3, -1.8, OAK2); // the back
  for (const s of [-1, 1]) {
    k.S(1.1, 7.6, 4.4, s * 6.7, 0, 0, OAK2); k.S(1.4, 0.6, 4.8, s * 6.7, 7.6, 0, OAK); // the pew ends
    bow(k, s * 6.7, 0.1, RED, GOLD, true, 8.2);
  }
  k.S(12.4, 0.3, 0.25, 0, 5.6, -1.4, GOLD);
  for (let i = 0; i < 4; i++) k.S(1.2, 0.9, 0.4, -4.5 + i * 3, 4.6, -1.35, i % 2 ? GREEN : GREEN_DK);
}

// feast-banner-poles: three tall poles with a red banner and a gold cross, a blue one with a white star and a green one with a gold crown (Feast Day Banners)
function feastBannerPoles(k) {
  poleBanner(k, -5.6, { h: 13, cloth: RED, trim: GOLD, emblem: "cross" });
  poleBanner(k, 0, { h: 15, cloth: "#3d6fc4", trim: WHITE, emblem: "star", ecol: WHITE });
  poleBanner(k, 5.6, { h: 13, cloth: "#237a45", trim: GOLD, emblem: "crown" });
}

// flower-pots: three pots heaped with every color of the garden (Flower Sunday)
function flowerPots(k) {
  const cols = ["#f06a9a", "#f6d44a", "#4a8ae8", "#f28a30", "#a86ae0", "#e0453f", "#f6f1e6"], rev = [...cols].reverse();
  mound(k, -4.6, 0.6, { w: 4.6, h: 4.2, cols: rev, n: 34, pot: "#c8a458", cell: 1.2 });
  mound(k, 4.6, 0.6, { w: 4.6, h: 4.6, cols, n: 34, cell: 1.2 });
  mound(k, 0, -0.4, { w: 5.4, h: 5.6, cols, n: 48, pot: "#e8b84a", cell: 1.3 });
}

// poinsettias: a gold-foil tub of red poinsettias and a little white one beside it, among green leaves (Christmas)
function poinsettias(k) {
  const tub = (x, z, w, h, cols, foil) => {
    k.S(w * 0.64, 1.8, w * 0.64, x, 0, z, foil); k.S(w * 0.78, 0.4, w * 0.78, x, 1.8, z, "#5a3a22");
    for (let i = 0; i < 10; i++) { const a = i * 2.4, r = (w / 2) * 0.8 * Math.sqrt((i + 0.5) / 10); k.S(1.7, 0.5, 1.3, x + Math.cos(a) * r, 2.3 + (i % 3) * 0.25, z + Math.sin(a) * r, i % 2 ? GREEN : GREEN_DK); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (w / 2) * 0.75 * Math.sqrt((i + 0.5) / 9); k.S(1.4, 0.7, 1.4, x + Math.cos(a) * r, 2.9 + (i % 3) * 0.45 + h * 0.2, z + Math.sin(a) * r, cols[i % cols.length]); k.S(0.45, 0.45, 0.45, x + Math.cos(a) * r, 3.7 + (i % 3) * 0.45 + h * 0.2, z + Math.sin(a) * r, "#f2c64d"); }
  };
  tub(-2.6, 0, 6.2, 3.4, [RED, "#e8453f", RED, RED], GOLD);
  tub(3.8, 1.2, 4.2, 2.6, [WHITE, "#f4efe4", WHITE], "#c8262f");
}

// rough-cross: a big rough wooden cross with a violet cloth over its arm and stones round the foot (Lent)
function roughCross(k) {
  const h = 16;
  for (const [dx, dz, w] of [[-2, 0.3, 1.6], [0.4, -1.4, 1.2], [2, 0.6, 1.4], [3.4, 1.4, 1.0]]) k.S(w, 0.9, w, dx, 0, dz, "#8a8782");
  k.S(1.6, h, 1.3, 0, 0.6, 0, "#7a5a3a"); k.S(0.6, h * 0.7, 1.35, -0.4, 2, 0.05, "#5e4328"); k.S(8, 1.5, 1.3, 0, h - 5.4, 0, "#7a5a3a"); k.S(7.4, 0.4, 1.35, 0, h - 4.4, 0.04, "#5e4328");
  k.S(2.6, 6, 1.9, 2.6, h - 10.8, 0.1, VIOLET); k.S(2.9, 0.8, 2.0, 2.6, h - 4.9, 0.1, "#4b2c70");
  k.S(2.4, 0.5, 1.2, -2.6, h - 4.9, 0.1, "#4b2c70");
}

// lent-branches: a jar of bare branches and a bowl of sand with stones and a dry twig on a violet cloth (Lent)
function lentBranches(k) {
  const BARK = "#6a5038";
  k.S(13, 0.3, 6.6, 0, 0, 0, "#6b3fa0"); k.S(13.4, 0.2, 7.0, 0, 0.3, 0, "#4b2c70"); // a violet cloth
  const branch = (x, z, h, lean) => {
    k.S(0.4, h, 0.4, x, 0.5, z, BARK);
    for (const [t, dx, len] of [[0.45, -1.1, 0.34], [0.62, 1.2, 0.3], [0.8, -0.9, 0.2], [0.3, 1.3, 0.22]]) {
      const y = 0.5 + h * t; k.S(Math.abs(dx) + 0.4, 0.3, 0.3, x + dx * 0.5 * lean, y, z, BARK); k.S(0.3, h * len, 0.3, x + dx * lean, y, z, BARK);
      k.S(0.3, 0.3, 0.3, x + dx * lean - 0.4, y + h * len, z, BARK);
    }
  };
  k.S(3.2, 2.6, 3.2, -3.4, 0.5, 0, "#8a7a62"); k.S(3.4, 0.4, 3.4, -3.4, 3.1, 0, "#76674f");
  branch(-3.9, 0, 11, 1); branch(-2.8, 0.2, 9, -1); branch(-3.4, -0.4, 12.5, 1);
  k.S(4.4, 1.4, 4.4, 3.6, 0.5, 0.8, "#6a5a4a"); k.S(3.8, 0.4, 3.8, 3.6, 1.9, 0.8, "#d9c79a");
  for (const [dx, dz, s] of [[-0.8, 0.5, 1.2], [0.7, -0.3, 1.0], [1.1, 0.9, 0.8], [-0.2, -0.8, 0.8]]) k.S(s, s * 0.7, s, 3.6 + dx, 2.3, 0.8 + dz, "#8a8782");
  k.S(0.3, 4, 0.3, 3.3, 2.3, 0.4, "#5a4030"); k.S(1.6, 0.3, 0.3, 3.9, 6.2, 0.4, "#5a4030"); k.S(1.0, 0.3, 0.3, 2.9, 5.2, 0.4, "#5a4030");
}

// risen-cross: a tall gold cross with a white cloth over its arm, a gold band and white lilies at its foot (Easter)
function risenCross(k) {
  const h = 17;
  k.S(5, 1, 4, 0, 0, 0, "#f3e3b8"); k.S(3.6, 0.5, 3, 0, 1, 0, "#b8862a");
  k.S(1.5, h, 1.2, 0, 1.5, 0, "#e8b82e"); k.S(8, 1.5, 1.2, 0, h - 5, 0, "#e8b82e"); k.S(4.4, 1.0, 0.5, 0, h - 4.8, 0.55, "#fff2b0");
  k.S(2.8, 7, 1.8, 2.8, h - 11.6, 0.2, WHITE); k.S(3, 0.5, 1.9, 2.8, h - 4.6, 0.2, GOLD); k.S(1.6, 4, 1.8, -2.8, h - 9.4, 0.2, WHITE);
  for (const dx of [-3.4, 3.4]) { k.S(0.3, 4, 0.3, dx, 1.5, 1.5, GREEN); k.S(1.2, 1.2, 1.2, dx, 5.3, 1.5, "#ffffff"); k.S(1.7, 0.45, 1.7, dx, 6.5, 1.5, "#ffffff"); k.S(0.45, 0.6, 0.45, dx, 5.7, 1.5, "#f2c64d"); }
}

// tetrapod: a little table with a white and gold cloth, the icon of the Resurrection, two candles and flowers (Pascha)
function tetrapod(k) {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.S(0.6, 4.4, 0.6, dx * 2.2, 0, dz * 1.3, "#6a4528");
  k.S(5.8, 0.5, 3.8, 0, 4.4, 0, WHITE); k.S(6.2, 0.25, 4.2, 0, 4.4, 0, GOLD); k.S(5.8, 1.6, 0.35, 0, 2.8, 2.0, WHITE); k.S(5.8, 0.35, 0.4, 0, 2.6, 2.0, GOLD);
  k.S(3.8, 4.8, 0.5, 0, 4.9, -0.6, GOLD); k.S(3.2, 4.2, 0.6, 0, 5.2, -0.55, "#e8d8a8"); k.S(2.4, 2.4, 0.6, 0, 6.4, -0.5, "#fff6d0"); k.S(1.0, 2.0, 0.7, 0, 5.4, -0.45, WHITE); // the icon
  k.S(1.2, 0.8, 0.7, 0, 7.9, -0.45, GOLD); // a halo's shine on top of it
  for (const s of [-1, 1]) { k.S(0.7, 2.4, 0.7, s * 2.4, 4.9, 0.8, WAX); flame(k, s * 2.4, 7.4, 0.8, 0.9); }
  for (let i = 0; i < 6; i++) k.S(0.8, 0.8, 0.8, -1.5 + (i % 3) * 1.5, 4.95, 1.0 + (i > 2 ? 0.4 : 0), ["#e0453f", WHITE, "#f2c64d"][i % 3]);
}

// rose-bushes: two bushes of pink and red roses in tubs and a white one between them, with a blue ribbon on each tub (Mary's month)
function roseBushes(k) {
  const bush = (x, z, w, h, cols, n) => {
    const d = w * 0.8, fz = z + d / 2; // fz: the front face of the bush
    k.S(w * 0.8, 1.6, w * 0.8, x, 0, z, "#c9b48a"); k.S(w * 0.86, 0.35, w * 0.86, x, 1.6, z, "#3d6fc4");
    k.S(w, h, d, x, 1.95, z, GREEN_DK); k.S(w * 0.8, 0.6, d * 0.8, x, 1.95 + h, z, GREEN);
    const cols3 = Math.max(2, Math.round(n / 3)); // roses sit all over the front and on top
    for (let i = 0; i < n; i++) { const c = i % cols3, r = Math.floor(i / cols3); k.S(1.0, 1.0, 0.8, x - w * 0.36 + (c + (r % 2) * 0.5) * (w * 0.72 / (cols3 - 0.5)), 2.5 + r * (h - 1.6) / 2, fz - 0.1, cols[i % cols.length]); }
    for (let i = 0; i < 3; i++) k.S(0.9, 0.7, 0.9, x - w * 0.25 + i * w * 0.25, 1.95 + h + 0.6, z + (i % 2) * 0.4, cols[(i + 1) % cols.length]);
  };
  const rosy = ["#d83b5c", "#f08da2", "#f4c6cf"];
  bush(-4.8, 0, 4.4, 4.2, rosy, 9); bush(4.8, 0, 4.4, 4.2, rosy, 9); bush(0, 0.6, 3.6, 3.0, [WHITE, "#f4efe4", "#fbe0ea"], 6);
}

const PROPS = {
  "adoration-candles": { build: adorationCandles, ppu: 3 },
  "pew-bows": { build: pewBows, ppu: 3 },
  "feast-banner-poles": { build: feastBannerPoles, ppu: 3 },
  "flower-pots": { build: flowerPots, ppu: 3 },
  "poinsettias": { build: poinsettias, ppu: 3 },
  "rough-cross": { build: roughCross, ppu: 3 },
  "lent-branches": { build: lentBranches, ppu: 3 },
  "risen-cross": { build: risenCross, ppu: 3 },
  "tetrapod": { build: tetrapod, ppu: 3 },
  "rose-bushes": { build: roseBushes, ppu: 3 },
};
export const USHER_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function usherVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  return made.get(kind);
}
