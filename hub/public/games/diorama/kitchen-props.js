// Convent Kitchen's kitchen things for the diorama and the stickers (pure, no DOM): the brick hearth, the dome oven, the pot rack
// with its hanging pots, the gingerbread house and St. Joseph's stepped table. THE SHAPES ARE LOOSELY COPIED BY HAND from
// apps/kitchen/public/js/decor-props.js (`hearth`, `stepTable`, `hangPot`) and decor.js (`domeOven`, the gingerbread house on the
// Christmas Baking shelf): the same bricks, cloth, copper and colors, bigger, free-standing (the game's are flat to the wall),
// and without the flames' flicker. If the game's look changes, change it here too: nothing keeps the two in step.
// Same recipe as church-props.js: boxes (bottom at y, centered on x and z, +z toward the viewer) become voxels by `rasterize`;
// his upload with the same slug wins.
// Left out because the diorama already has them: the kitchen cat (Ginger Tabby, `cat-a`), the Advent wreath (`season-advent-wreath`)
// and the bee skep (Straw Beehive, `prop-garden-beehive`).

import { rasterize } from "./garden-props.js";

/** A recorder with the game's box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box };
}

const WOOD = "#6a4a38", DARK_WOOD = "#4a3020", CLOTH = "#faf6ea", GOLD = "#c9a23a";

// hearth: a brick fireplace with a dark mouth, logs and flames, a wooden mantel with two candles and a chimney
function hearth(k) {
  const brick = "#a9523a", brick2 = "#8f432f", W = 7, D = 2.4, y0 = 0.5, top = 7.5, mh = 4; // mh: the mouth's height
  k.S(8, 0.5, 3.4, 0, 0, 0.5, "#8a8a92"); // the hearthstone, out in front
  for (const x of [-2.6, 2.6]) k.S(1.8, top - y0, D, x, y0, 0, brick); // the two piers
  k.S(W, top - y0 - mh, D, 0, y0 + mh, 0, brick); // above the mouth
  k.S(W - 0.4, top - y0, 0.8, 0, y0, -0.8, brick); // behind the fire
  k.S(3.4, mh, 0.8, 0, y0, -0.8, "#1e1410"); // the dark back of the mouth
  k.S(0.3, mh, 0.5, -1.85, y0, 0.95, "#6a4a38"); k.S(0.3, mh, 0.5, 1.85, y0, 0.95, "#6a4a38"); k.S(4.0, 0.35, 0.5, 0, y0 + mh - 0.35, 0.95, "#6a4a38"); // the frame round the mouth
  for (let y = y0 + 0.75; y < top - 0.2; y += 0.75) { // mortar lines
    k.S(1.8, 0.12, D + 0.05, -2.6, y, 0, brick2); k.S(1.8, 0.12, D + 0.05, 2.6, y, 0, brick2);
    if (y > y0 + mh) k.S(W, 0.12, D + 0.05, 0, y, 0, brick2);
  }
  k.S(2.8, 0.45, 0.55, 0, y0, 0.1, "#4a2c1a"); k.S(2.3, 0.45, 0.55, 0, y0 + 0.45, 0.2, "#5a3820"); // the logs
  k.L(2.4, 0.3, 0.5, 0, y0 + 0.9, 0.15, "#ff7a2a");
  k.L(0.9, 1.7, 0.5, -0.8, y0 + 1.1, 0.15, "#ff9a2e"); k.L(1.0, 2.4, 0.5, 0, y0 + 1.1, 0.2, "#ffd75e"); k.L(0.9, 1.5, 0.5, 0.85, y0 + 1.1, 0.15, "#ff9a2e");
  k.S(W + 1, 0.4, 2.9, 0, top, 0.15, WOOD); k.S(W + 0.6, 0.3, 2.5, 0, top - 0.3, 0.1, DARK_WOOD); // the mantel
  for (const x of [-2.8, 2.8]) { k.S(0.4, 0.15, 0.4, x, top + 0.4, 0.2, "#c49532"); k.S(0.3, 0.9, 0.3, x, top + 0.55, 0.2, "#f7ecd2"); k.L(0.2, 0.4, 0.2, x, top + 1.45, 0.2, "#ffb02e"); }
  k.S(3.8, 3.4, 1.8, 0, top + 0.4, -0.2, brick); k.S(4.4, 0.4, 2.2, 0, top + 3.8, -0.2, brick2); // the chimney
  for (let y = top + 1.1; y < top + 3.7; y += 0.75) k.S(3.8, 0.12, 1.85, 0, y, -0.2, brick2);
}

// dome-oven: a wood-fired bread oven, a brick dome on a stone ledge with an arched mouth and a flue (Tuscan Terracotta, Monastery Bakery)
function domeOven(k) {
  const brick = "#c2603a", brick2 = "#a24a2e", stone = "#9a9aa0";
  k.S(7, 1.2, 5, 0, 0, 0, stone); k.S(7.2, 0.25, 5.2, 0, 1.2, 0, "#7a7a82");
  const Wd = 3.1, Dd = 2.2, H = 3.4, cy = 1.45, cz = -0.5;
  for (let i = 0; i * 0.25 < H; i++) { // the dome, a layer at a time
    const t = (i + 0.5) * 0.25 / H, f = Math.sqrt(Math.max(0, 1 - t * t));
    if (f < 0.2) break;
    k.S(2 * Wd * f, 0.25, 2 * Dd * f, 0, cy + i * 0.25, cz, Math.floor(i / 3) % 2 ? brick2 : brick);
  }
  k.S(3.6, 3.2, 1.3, 0, cy, 1.55, brick); k.S(2.8, 0.4, 1.3, 0, cy + 3.2, 1.55, brick2); // the front of the arch
  k.S(2.4, 2.0, 0.5, 0, cy, 2.3, "#1e1410"); k.S(1.6, 0.4, 0.5, 0, cy + 2.0, 2.3, "#1e1410"); // the mouth
  k.S(3.0, 0.2, 0.7, 0, cy - 0.05, 2.3, "#6a4a38");
  k.L(1.6, 0.35, 0.4, 0, cy + 0.2, 2.35, "#ff6a22"); k.L(0.5, 1.0, 0.3, -0.3, cy + 0.5, 2.4, "#ffd75e"); k.L(0.5, 0.7, 0.3, 0.5, cy + 0.5, 2.4, "#ff9a2e");
  k.S(1.2, 2.4, 1.2, 0, cy + 2.6, cz - 0.5, brick); k.S(1.6, 0.3, 1.6, 0, cy + 5.0, cz - 0.5, brick2); // the flue
  k.S(0.9, 0.5, 0.9, 2.4, 1.45, 1.9, "#d29a52"); k.S(0.7, 0.3, 0.7, 2.4, 1.95, 1.9, "#e8bb74"); // a loaf waiting on the ledge
}

// hanging-pots: a wooden rack on two posts with a copper pot, a ladle, a frying pan and a kettle hanging from it
function hangingPots(k) {
  const col = "#c8773a", rim = "#e8a35c", dk = "#5a3a22", wood = "#6a4a2a", iron = "#3a2c20", yBar = 8;
  for (const x of [-6, 6]) { k.S(0.6, yBar, 0.6, x, 0.4, 0, wood); k.S(1.6, 0.4, 2.0, x, 0, 0, DARK_WOOD); }
  k.S(13, 0.5, 0.7, 0, yBar, 0, wood); k.S(0.9, 0.35, 0.9, -6, yBar + 0.5, 0, "#8a5a2a"); k.S(0.9, 0.35, 0.9, 6, yBar + 0.5, 0, "#8a5a2a");
  const hook = (x, len) => k.S(0.2, len, 0.2, x, yBar - len, 0, iron);
  // the pot: a rounded copper body, a bright rim with a dark inside, two handles and a lid knob
  { const x = -4.0, t = yBar - 1.0; hook(x, 1.0);
    k.S(2.4, 0.3, 1.6, x, t - 0.5, 0, rim); k.S(0.5, 0.3, 0.5, x, t - 0.2, 0, rim);
    k.S(2.4, 0.6, 1.5, x, t - 1.1, 0, col); k.S(2.6, 0.7, 1.55, x, t - 1.8, 0, col); k.S(2.2, 0.6, 1.4, x, t - 2.4, 0, col); k.S(1.8, 0.3, 1.2, x, t - 2.7, 0, dk);
    k.S(0.6, 0.35, 0.4, x - 1.5, t - 1.5, 0, rim); k.S(0.6, 0.35, 0.4, x + 1.5, t - 1.5, 0, rim); }
  // the ladle: a long handle and a deep bowl
  { const x = -1.7; hook(x, 1.0); k.S(0.35, 3.8, 0.3, x, yBar - 4.8, 0, rim); k.S(0.35, 0.3, 0.3, x, yBar - 1.15, 0, rim);
    k.S(1.4, 0.4, 0.8, x, yBar - 5.2, 0, col); k.S(1.0, 0.4, 0.8, x, yBar - 5.6, 0, col); }
  // the frying pan, hung by its handle: a round dark pan with a copper rim
  { const x = 0.6, c = yBar - 4.4; hook(x, 1.0); k.S(0.4, 1.9, 0.3, x, yBar - 2.9, 0, iron);
    k.S(2.4, 1.4, 0.45, x, c - 0.7, 0, rim); k.S(1.4, 2.4, 0.45, x, c - 1.2, 0, rim); k.S(2.0, 2.0, 0.45, x, c - 1.0, 0, rim);
    k.S(1.9, 1.0, 0.5, x, c - 0.5, 0, "#4a4650"); k.S(1.0, 1.9, 0.5, x, c - 0.95, 0, "#4a4650"); k.S(1.5, 1.5, 0.5, x, c - 0.75, 0, "#4a4650"); }
  // the kettle: a round copper body, a lid with a knob, a spout and a bail handle
  { const x = 4.3, t = yBar - 1.0; hook(x, 1.0); k.S(0.3, 0.2, 0.3, x, t - 0.2, 0, rim); k.S(1.8, 0.2, 0.2, x, t - 0.55, 0, iron); // (the bail)
    k.S(1.0, 0.3, 0.8, x, t - 0.75, 0, rim); k.S(1.7, 0.4, 1.2, x, t - 1.1, 0, col);
    k.S(2.2, 0.6, 1.5, x, t - 1.7, 0, col); k.S(2.4, 0.8, 1.6, x, t - 2.5, 0, col); k.S(2.0, 0.4, 1.4, x, t - 2.9, 0, dk);
    k.S(0.7, 0.35, 0.4, x - 1.4, t - 2.1, 0, rim); k.S(0.45, 0.35, 0.4, x - 1.8, t - 1.8, 0, rim); }
}

// gingerbread-house: ginger walls with white icing, a snow roof, gumdrops, a candy-cane pair, a door and lit windows (Christmas Baking)
function gingerbread(k) {
  const ginger = "#9a5a2a", ginger2 = "#7a4420", icing = "#fbf7f0";
  k.S(8, 0.4, 6.4, 0, 0, 0, "#f6fafc"); // a sheet of snow
  k.S(5, 3, 4, 0, 0.4, 0, ginger); k.S(5.2, 0.3, 4.2, 0, 0.4, 0, icing); // the walls and their icing foot
  for (let i = 0; i < 4; i++) k.S(4.6 - i * 1.1, 0.5, 3.6, 0, 3.4 + i * 0.5, 0, ginger2); // the gable behind the roof
  for (let i = 0; i < 4; i++) { const o = 2.2 - i * 0.6; for (const sd of [-1, 1]) k.S(1.6, 0.5, 4.6, sd * o, 3.2 + i * 0.5, 0, icing); } // the two snowy roof slopes
  k.S(1.0, 0.5, 4.6, 0, 5.1, 0, icing);
  for (let i = 0; i < 6; i++) k.S(0.5, 0.35, 0.35, -2.3 + i * 0.92, 3.1, 2.15, icing); // icing drips under the eaves
  k.S(1.2, 2.2, 0.3, 0, 0.4, 2.05, "#5a3418"); k.S(1.5, 0.3, 0.35, 0, 2.6, 2.05, icing); k.S(0.25, 0.25, 0.2, 0.35, 1.3, 2.3, "#d62828"); // the door
  for (const x of [-1.7, 1.7]) { k.S(1.1, 1.1, 0.3, x, 1.2, 2.05, icing); k.L(0.8, 0.8, 0.2, x, 1.35, 2.2, "#ffd75e"); }
  k.S(0.9, 1.3, 0.9, 1.2, 5.0, -1.2, ginger); k.S(1.1, 0.25, 1.1, 1.2, 6.3, -1.2, icing); // the chimney
  const drops = [["#d62828", -2.0, 2.4], ["#2f9a4c", 0.0, 5.45], ["#f5c946", 2.0, 2.4], ["#d62828", -1.15, 3.9], ["#2f9a4c", 1.2, 4.0], ["#f5c946", -0.55, 4.4], ["#d62828", 0.6, 4.8]];
  for (const [c, x, y] of drops) k.S(0.45, 0.45, 0.45, x, y, y > 5 ? 0.3 : 2.4, c);
  for (let i = 0; i < 6; i++) k.S(0.3, 0.5, 0.3, -3.2, 0.4 + i * 0.5, 2.5, i % 2 ? "#ffffff" : "#d62828"); k.S(0.9, 0.3, 0.3, -2.9, 3.4, 2.5, "#d62828"); // a candy cane
  k.S(0.7, 0.7, 0.7, 3.0, 0.4, 2.2, "#d62828"); k.S(0.12, 0.7, 0.72, 3.0, 0.4, 2.2, "#f5c946"); k.S(0.7, 0.12, 0.72, 3.0, 0.8, 2.2, "#f5c946"); // a wrapped present at the door
}

// joseph-table: three tiers of white cloth with gold trim, breads and lemons, candles, and St. Joseph with his lily and a halo at the top
function josephTable(k) {
  const tiers = [[8.4, 4, 0, 0], [6.2, 2.8, -0.6, 2.05], [4, 1.6, -1.2, 4.1]]; // [width, depth, z, y]
  for (const [w, d, z, y] of tiers) {
    k.S(w, 1.8, d, 0, y, z, CLOTH); k.S(w + 0.15, 0.25, d + 0.15, 0, y + 1.8, z, GOLD);
    for (let x = -w / 2 + 0.5; x < w / 2 - 0.2; x += 1.0) k.S(0.25, 1.5, d + 0.1, x, y + 0.2, z, "#e4dcc4"); // the folds of the cloth
  }
  k.S(8.55, 0.25, 4.15, 0, 0, 0, GOLD); // a fringe at the foot
  const loaf = (x, y, z, s = 1) => { k.S(2.0 * s, 0.8 * s, 1.1 * s, x, y, z, "#d29a52"); k.S(1.7 * s, 0.45 * s, 0.95 * s, x, y + 0.8 * s, z, "#e8bb74"); k.S(0.1, 0.5 * s, 1.0 * s, x, y + 0.8 * s, z, "#a8702e"); };
  const round = (x, y, z, s = 1) => { k.S(1.6 * s, 0.7 * s, 1.2 * s, x, y, z, "#d29a52"); k.S(1.2 * s, 0.45 * s, 0.9 * s, x, y + 0.7 * s, z, "#e8bb74"); };
  const braid = (x, y, z, s = 1) => { for (let i = 0; i < 4; i++) k.S(0.6 * s, 0.6 * s, 1.0 * s, x + (i - 1.5) * 0.5 * s, y + (i % 2) * 0.25 * s, z, i % 2 ? "#efc680" : "#d9a24e"); };
  const lemon = (x, y, z) => { k.S(0.9, 0.7, 0.7, x, y, z, "#f2cf3d"); k.S(0.3, 0.25, 0.3, x + 0.55, y + 0.25, z, "#f2cf3d"); k.S(0.3, 0.15, 0.3, x - 0.1, y + 0.7, z, "#3f8a3a"); };
  const yA = 2.05, yB = 4.1, yC = 6.15;
  loaf(-2.9, yA, 1.4); round(-0.7, yA, 1.4); braid(1.5, yA, 1.4); lemon(3.2, yA, 1.4); lemon(-3.8, yA, 1.3); lemon(0.5, yA, 1.55);
  loaf(-1.5, yB, 0.1, 0.9); round(1.2, yB, 0.1, 0.9); lemon(-2.6, yB, 0.2); lemon(2.6, yB, 0.2); lemon(0, yB, 0.4);
  for (const x of [-2.2, 2.2]) { k.S(0.4, 0.2, 0.4, x, yB, -0.6, "#c49532"); k.S(0.3, 1.2, 0.3, x, yB + 0.2, -0.6, "#f7ecd2"); k.L(0.22, 0.45, 0.22, x, yB + 1.4, -0.6, "#ffb02e"); } // tall candles on the middle tier
  // St. Joseph: a brown robe with a lighter cloak, a head with dark hair and beard, a gold halo, a lily
  k.S(1.3, 2.2, 0.9, 0, yC, -1.2, "#7a4a2a"); k.S(1.5, 0.35, 1.0, 0, yC + 1.1, -1.2, "#5a3418"); k.S(0.45, 1.6, 0.95, 0, yC + 0.2, -1.2, "#e0cfa4");
  k.S(0.9, 0.9, 0.8, 0, yC + 2.2, -1.2, "#f0c8a0"); k.S(1.0, 0.4, 0.85, 0, yC + 3.0, -1.2, "#4a2a18"); k.S(0.6, 0.4, 0.2, 0, yC + 2.0, -0.78, "#4a2a18");
  k.L(1.4, 0.25, 0.2, 0, yC + 3.55, -1.35, "#ffe27a"); k.L(0.25, 0.4, 0.2, -0.6, yC + 3.4, -1.35, "#ffe27a"); k.L(0.25, 0.4, 0.2, 0.6, yC + 3.4, -1.35, "#ffe27a");
  k.S(0.2, 2.8, 0.2, 1.0, yC, -0.8, "#2f7a3c"); k.S(0.65, 0.65, 0.65, 1.0, yC + 2.8, -0.8, "#ffffff"); k.S(0.2, 0.2, 0.2, 1.0, yC + 3.05, -0.45, "#f2cf3d");
  for (const x of [-1.4, 1.5]) { k.S(0.4, 0.2, 0.4, x, yC, -0.4, "#c49532"); k.S(0.3, 1.0, 0.3, x, yC + 0.2, -0.4, "#f7ecd2"); k.L(0.2, 0.4, 0.2, x, yC + 1.2, -0.4, "#ffb02e"); }
}

const PROPS = {
  hearth: { build: hearth, ppu: 3 }, // tall, so three voxels to a block (light on phones)
  "dome-oven": { build: domeOven },
  "hanging-pots": { build: hangingPots },
  "gingerbread-house": { build: gingerbread },
  "joseph-table": { build: josephTable },
};
export const KITCHEN_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function kitchenVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  return made.get(kind);
}
