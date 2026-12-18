// Garden Givers' scenery props and animals for the diorama and the stickers (pure, no DOM).
// THE SHAPES ARE COPIED BY HAND from apps/garden/public/js/decor.js (and the hourglass from plot.js): same boxes, same
// colors. If the game's look changes, change it here too: nothing keeps the two in step. Each prop is a list of boxes
// [w, h, d, x, y, z, hex] exactly like the game's B(w, h, d, x, y, z, hex): the box's BOTTOM is at y, centered on x and z,
// y up, +z toward the viewer. Each list is turned into voxels by `rasterize` (4 per scene unit; a few props use more or
// fewer, see `ppu`; a box thinner than a voxel still makes one), in MagicaVoxel's axes (x right, y back, z up; the
// front is y = 0), standing on z = 0. His upload with the same slug ("garden-<kind>") wins, here as in the other games.
// Left out because the diorama already has them: pumpkin, hen, duck, lamb, cat, Christmas tree, lantern, candle.

import { hollow } from "./belfry-props.js";

const B = (w, h, d, x, y, z, hex) => [w, h, d, x, y, z, hex];
/** Moves a box list. */
const at = (list, dx = 0, dy = 0, dz = 0) => list.map(([w, h, d, x, y, z, c]) => [w, h, d, x + dx, y + dy, z + dz, c]);
/** Scales a box list (the game's `g.scale.setScalar`). */
const sc = (list, s) => list.map(([w, h, d, x, y, z, c]) => [w * s, h * s, d * s, x * s, y * s, z * s, c]);
/** Turns boxes a quarter turn (k times) around the z axis through the origin: the windmill's sails. */
const quarter = (list, k) => list.map(([w, h, d, x, y, z, c]) => {
  let W = w, H = h, cx = x, cy = y + h / 2;
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) { [cx, cy] = [-cy, cx]; [W, H] = [H, W]; }
  return [W, H, d, cx, cy - H / 2, z, c];
});

// ── the props: boxes copied from decor.js ──
const SKEP = [ // bees(): the straw hive
  B(2.8, 0.5, 2.2, 0, 0, 0, "#7a4f26"), B(2.4, 1.3, 2.0, 0, 0.5, 0, "#e8b848"), B(2.0, 1.1, 1.7, 0, 1.8, 0, "#f0c45a"),
  B(1.3, 0.8, 1.2, 0, 2.9, 0, "#f2cb68"), B(2.44, 0.14, 2.04, 0, 1.1, 0, "#c9972f"), B(2.04, 0.14, 1.74, 0, 2.3, 0, "#c9972f"),
  B(0.7, 0.7, 0.2, 0, 0.6, 1.0, "#3b2410"),
];
const BEE = [ // bee(): wings flat out at its sides (the game hinges them at the body)
  B(0.6, 0.5, 0.9, 0, 0, 0, "#f5c22c"), B(0.64, 0.54, 0.26, 0, -0.02, -0.05, "#2b1d0e"), B(0.64, 0.54, 0.2, 0, -0.02, 0.28, "#2b1d0e"),
  B(0.4, 0.4, 0.3, 0, 0.05, 0.55, "#2b1d0e"),
  B(0.6, 0.1, 0.45, 0.5, 0.5, 0, "#ffffff"), B(0.6, 0.1, 0.45, -0.5, 0.5, 0, "#ffffff"),
];
// butterfly(): in the game its wings flap; here they are open, facing the viewer (a pinned butterfly), with its spots
const BUTTERFLY = [
  B(0.2, 1.1, 0.3, 0, 0, 0, "#3b2410"), B(0.28, 0.28, 0.3, 0, 1.1, 0, "#3b2410"),
  B(0.1, 0.5, 0.1, -0.14, 1.38, 0, "#3b2410"), B(0.1, 0.5, 0.1, 0.14, 1.38, 0, "#3b2410"),
  B(0.9, 0.9, 0.1, 0.55, 0.45, 0, "#f28da2"), B(0.9, 0.9, 0.1, -0.55, 0.45, 0, "#f28da2"),
  B(0.7, 0.6, 0.1, 0.45, -0.1, 0, "#f5a3b5"), B(0.7, 0.6, 0.1, -0.45, -0.1, 0, "#f5a3b5"),
  B(0.3, 0.3, 0.12, 0.6, 0.8, 0, "#ffffff"), B(0.3, 0.3, 0.12, -0.6, 0.8, 0, "#ffffff"),
];
const SONGBIRD = [ // bird("#d8322e"): perched, wings folded at its sides (the game spreads them to fly)
  B(1.0, 0.9, 1.4, 0, 0, 0, "#d8322e"), B(1.04, 0.4, 1.0, 0, -0.02, 0.1, "#f4efe2"),
  B(0.8, 0.8, 0.8, 0, 0.7, 0.55, "#d8322e"), B(0.3, 0.25, 0.35, 0, 0.9, 1.1, "#f29d38"), B(0.5, 0.25, 0.7, 0, 0.5, -0.95, "#d8322e"),
  B(0.2, 0.6, 0.9, 0.58, 0.3, -0.1, "#b3271f"), B(0.2, 0.6, 0.9, -0.58, 0.3, -0.1, "#b3271f"),
  B(0.12, 0.18, 0.12, 0.42, 1.15, 0.95, "#2b1d0e"), B(0.12, 0.18, 0.12, -0.42, 1.15, 0.95, "#2b1d0e"),
  B(0.12, 0.3, 0.12, 0.25, -0.3, 0.1, "#f29d38"), B(0.12, 0.3, 0.12, -0.25, -0.3, 0.1, "#f29d38"),
];
// sunflower(): one tall flower (the first of the row, h = 8.6)
const SUNFLOWER = [
  B(0.6, 8.6, 0.6, 0, 0, 0, "#3d702a"), B(1.6, 0.3, 0.8, 0.9, 8.6 * 0.62, 0, "#4f8f35"), B(1.6, 0.3, 0.8, -0.9, 8.6 * 0.74, 0, "#4f8f35"),
  B(3.0, 3.0, 0.6, 0, 8.0, 0.3, "#f5c22c"), B(1.5, 1.5, 0.75, 0, 8.75, 0.45, "#522f15"),
];
const ROSE_ARCH = [ // cottage(): the rose arch, with its roses
  B(0.4, 3.4, 0.4, -1.7, 0, 0, "#f4efe2"), B(0.4, 3.4, 0.4, 1.7, 0, 0, "#f4efe2"), B(4.2, 0.4, 0.5, 0, 3.4, 0, "#f4efe2"),
  B(4.4, 0.9, 0.8, 0, 3.5, 0, "#38783e"), B(0.7, 2.6, 0.7, -1.7, 0.6, 0, "#38783e"), B(0.7, 2.0, 0.7, 1.7, 1.2, 0, "#38783e"),
  ...[[-1.7, 2.4, "#d83b5c"], [-0.9, 3.9, "#f28da2"], [0.4, 4.1, "#d83b5c"], [1.5, 3.7, "#f28da2"], [1.7, 1.8, "#d83b5c"], [-1.8, 1.0, "#f28da2"]]
    .map(([ox, oy, c]) => B(0.75, 0.75, 0.75, ox, oy, 0.35, c)),
];
const FOUNTAIN = [ // swift(): basin, water, column, bowl, and drops falling from the top
  B(4.6, 0.9, 4.0, 0, 0, 0, "#8d96a3"), B(3.8, 0.3, 3.2, 0, 0.75, 0, "#59a2e8"), B(1.0, 2.2, 1.0, 0, 0.8, 0, "#a6b0bd"),
  B(2.2, 0.5, 2.2, 0, 3.0, 0, "#8d96a3"), B(1.6, 0.3, 1.6, 0, 3.4, 0, "#8ec5f8"),
  ...[[0.6, 4.0, 0], [-0.6, 4.0, 0], [0, 4.0, 0.6], [0, 4.0, -0.6], [1.1, 3.6, 0.6], [-1.1, 3.6, -0.6]].map(([x, y, z]) => B(0.35, 0.35, 0.35, x, y, z, "#c8e6ff")),
];
const BIRDHOUSE = [ // francis(): a bird house on its post
  B(0.5, 1.6, 0.5, 0, 0, 0, "#5c3a1e"), B(2.2, 2.2, 2.0, 0, 1.6, 0, "#a87a4e"), B(2.8, 0.6, 2.6, 0, 3.8, 0, "#5c3a1e"), B(1.8, 0.5, 2.6, 0, 4.4, 0, "#5c3a1e"),
  B(0.8, 0.8, 0.2, 0, 2.4, 1.0, "#2b1d0e"), B(1.2, 0.25, 0.9, 0, 1.9, 1.4, "#5c3a1e"),
];
const BIRD_TABLE = [ // francis(): the bird table with seed
  B(0.6, 2.4, 0.6, 0, 0, 0, "#5c3a1e"), B(3.4, 0.4, 2.6, 0, 2.4, 0, "#a87a4e"), B(1.4, 0.3, 1.0, 0.4, 2.8, 0, "#e8cf8a"),
];
const HAY_BALE = [ // autumn()
  B(3.6, 2.0, 2.4, 0, 0, 0, "#e3b341"), B(3.7, 0.25, 2.5, 0, 0.6, 0, "#b8872a"), B(3.7, 0.25, 2.5, 0, 1.3, 0, "#b8872a"),
];
const HEN_HOUSE = [ // hens(): the red hen house on legs; its ramp (tilted in the game) is four steps
  B(3.6, 2.6, 3.0, 0, 0.8, 0, "#c8483a"), B(4.2, 0.6, 3.6, 0, 3.4, 0, "#7a4a26"), B(3.0, 0.6, 3.6, 0, 4.0, 0, "#7a4a26"),
  ...[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([x, z]) => B(0.4, 0.8, 0.4, x, 0, z, "#5c3a1e")),
  B(1.1, 1.3, 0.2, 0, 1.0, 1.55, "#2b1d0e"),
  B(1.0, 0.2, 0.55, 0, 0.8, 1.9, "#a87a4e"), B(1.0, 0.2, 0.55, 0, 0.6, 2.4, "#a87a4e"), B(1.0, 0.2, 0.55, 0, 0.4, 2.95, "#a87a4e"), B(1.0, 0.2, 0.55, 0, 0.2, 3.5, "#a87a4e"),
  B(0.2, 1.2, 0.2, 0, 4.6, 0, "#5c3a1e"), B(0.9, 0.6, 0.15, 0.4, 5.2, 0, "#c8262f"),
];
const CHICK = [ // hens(): hen("#ffe14d") (the game draws the chicks at 0.42 size; here it is full size and the diorama makes it small)
  B(1.3, 1.2, 1.8, 0, 0.5, 0, "#ffe14d"), B(0.9, 0.9, 0.9, 0, 1.5, 0.8, "#ffe14d"), B(0.3, 0.3, 0.4, 0, 1.7, 1.4, "#f29d38"), B(0.35, 0.4, 0.6, 0, 2.4, 0.8, "#d8322e"),
  B(0.5, 0.9, 0.6, 0, 1.4, -1.0, "#ffe14d"), B(0.2, 0.5, 0.2, -0.35, 0, 0, "#f29d38"), B(0.2, 0.5, 0.2, 0.35, 0, 0, "#f29d38"),
  B(0.18, 0.2, 0.1, 0.3, 2.0, 1.27, "#2b1d0e"), B(0.18, 0.2, 0.1, -0.3, 2.0, 1.27, "#2b1d0e"),
];
const FROG = [ // pond(): the frog (here at twice the size, sitting on its lily pad)
  ...sc([B(0.9, 0.6, 0.9, 0, 0, 0, "#4caf50"), B(0.3, 0.3, 0.3, -0.3, 0.6, 0.3, "#ffffff"), B(0.3, 0.3, 0.3, 0.3, 0.6, 0.3, "#ffffff")], 2),
  B(0.3, 0.3, 0.12, -0.6, 1.4, 1.02, "#2b1d0e"), B(0.3, 0.3, 0.12, 0.6, 1.4, 1.02, "#2b1d0e"),
  B(0.7, 0.5, 0.5, -1.25, 0, 0.1, "#3f9443"), B(0.7, 0.5, 0.5, 1.25, 0, 0.1, "#3f9443"),
];
const FROG_PAD = [B(3.4, 0.12, 3.4, 0, -0.12, 0, "#3d8c40")];
const EASTER_EGG = [ // easter(): a painted egg (the game's is a box; this has a rounded outline, in the same colors)
  B(0.5, 0.15, 0.5, 0, 0, 0, "#f4a6c0"), B(0.8, 0.2, 0.8, 0, 0.15, 0, "#f4a6c0"), B(0.95, 0.25, 0.95, 0, 0.35, 0, "#b9a4f0"),
  B(1.0, 0.25, 1.0, 0, 0.6, 0, "#f4a6c0"), B(0.95, 0.2, 0.95, 0, 0.85, 0, "#ffe14d"), B(0.8, 0.2, 0.8, 0, 1.05, 0, "#f4a6c0"),
  B(0.55, 0.2, 0.55, 0, 1.25, 0, "#f4a6c0"), B(0.3, 0.1, 0.3, 0, 1.45, 0, "#f4a6c0"),
];
const MARY_SHRINE = [ // mary(): the niche with the statue and two candles (flames are plain yellow here)
  B(4.6, 6.2, 1.2, 0, 0, -0.4, "#ebe4d6"), B(1.0, 6.2, 1.8, -2.3, 0, 0, "#ebe4d6"), B(1.0, 6.2, 1.8, 2.3, 0, 0, "#ebe4d6"),
  B(5.6, 0.9, 2.0, 0, 6.2, 0, "#ebe4d6"), B(3.6, 0.8, 1.8, 0, 7.1, 0, "#ebe4d6"),
  B(3.4, 5.4, 0.3, 0, 0.5, 0.2, "#3f6fc0"),
  B(1.6, 3.0, 1.2, 0, 0.4, 0.6, "#ffffff"), B(2.0, 3.2, 0.7, 0, 0.6, 0.25, "#4f86d8"), B(1.5, 1.4, 1.3, 0, 3.4, 0.5, "#4f86d8"),
  B(1.0, 1.0, 0.5, 0, 3.5, 1.1, "#f1d2b0"), B(0.8, 0.5, 0.4, 0, 2.4, 1.25, "#f1d2b0"), B(2.6, 0.4, 1.6, 0, 0, 0.6, "#ebe4d6"),
  ...[-1.6, 1.6].flatMap((dx) => [B(0.4, 1.0, 0.4, dx, 0.4, 1.2, "#ffffff"), B(0.35, 0.5, 0.35, dx, 1.4, 1.2, "#ffd45c")]),
];
const SWORD_STONE = [ // castle(): the sword in the stone (its gem is plain yellow)
  B(3.0, 1.4, 2.4, -0.2, 0, 0, "#8d8a82"), B(2.0, 0.8, 1.8, 0, 1.4, 0, "#9c998f"),
  B(0.35, 2.4, 0.2, 0, 2.2, 0, "#dfe6ee"), B(1.5, 0.3, 0.35, 0, 4.2, 0, "#f0c246"), B(0.35, 0.9, 0.35, 0, 4.5, 0, "#7a4a22"), B(0.45, 0.45, 0.45, 0, 5.4, 0, "#ffe675"),
];
const KNIGHT = [ // castle(): the practice knight
  B(0.4, 3.4, 0.4, 0, 0, 0, "#5c3a1e"), B(1.8, 2.0, 1.0, 0, 1.6, 0, "#e3b341"), B(3.4, 0.35, 0.35, 0, 2.9, 0, "#5c3a1e"), B(1.2, 1.2, 1.2, 0, 3.6, 0, "#9aa3ad"), B(0.3, 0.9, 0.3, 0, 4.8, 0, "#c8262f"),
  B(1.6, 1.8, 0.3, -1.6, 1.7, 0.4, "#2e5fa8"), B(0.5, 1.8, 0.35, -1.6, 1.7, 0.4, "#f0c246"),
];
const WINDMILL = sc([ // windmill(): the tower, door and cap (x0.82 as in the game), and four sails baked as a +
  B(7.0, 6.0, 7.0, 0, 0, 0, "#f1e6cf"), B(6.0, 4.0, 6.0, 0, 6, 0, "#f6eedb"), B(5.0, 3.0, 5.0, 0, 10, 0, "#f1e6cf"),
  B(5.8, 1.2, 5.8, 0, 13, 0, "#9c4a2a"), B(4.0, 1.2, 4.0, 0, 14.2, 0, "#8a3f22"), B(1.4, 2.2, 0.3, 0, 7.4, 3.05, "#5c3a1e"), B(1.6, 1.6, 0.3, 0, 2.0, 3.55, "#5c3a1e"),
  B(1.2, 1.2, 1.0, 0, 12.2 - 0.6, 3.6, "#5c3a1e"),
  ...[0, 1, 2, 3].flatMap((i) => at(quarter([
    B(0.5, 8.2, 0.3, 0, 0.4, 0, "#5c3a1e"), B(2.2, 6.0, 0.2, 1.1, 2.4, 0, "#fff7e2"),
    ...[3.8, 5.4, 7.0].map((yy) => B(2.3, 0.2, 0.25, 1.1, yy, 0, "#c9b78f")),
  ], i), 0, 12.2, 3.9)),
], 0.82);
const SCARECROW = [ // windmill(): the scarecrow
  B(0.4, 4.2, 0.4, 0, 0, 0, "#5c3a1e"), B(4.6, 0.4, 0.4, 0, 3.0, 0, "#5c3a1e"), B(2.0, 2.2, 1.2, 0, 1.6, 0, "#c8262f"), B(2.05, 0.4, 1.25, 0, 2.4, 0, "#f0c246"), B(0.5, 2.2, 1.25, 0, 1.6, 0, "#f0c246"),
  B(1.5, 1.5, 1.4, 0, 3.8, 0, "#e8cfa8"), B(0.25, 0.25, 0.1, -0.35, 4.6, 0.72, "#2b1d0e"), B(0.25, 0.25, 0.1, 0.35, 4.6, 0.72, "#2b1d0e"), B(0.7, 0.2, 0.1, 0, 4.15, 0.72, "#c8262f"),
  B(2.8, 0.3, 2.6, 0, 5.3, 0, "#e2c26b"), B(1.6, 0.9, 1.5, 0, 5.6, 0, "#e2c26b"), B(0.6, 0.9, 0.5, -2.4, 2.4, 0, "#e3b341"), B(0.6, 0.9, 0.5, 2.4, 2.4, 0, "#e3b341"),
];
const WHEAT_SHEAF = [ // windmill(): sheaf()
  B(1.4, 2.4, 1.4, 0, 0, 0, "#e3b341"), B(1.5, 0.3, 1.5, 0, 1.0, 0, "#9c6a2a"), B(1.9, 0.9, 1.9, 0, 2.4, 0, "#f0cf6a"),
  ...[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7], [0, 0]].map(([x, z], i) => B(0.3, i === 4 ? 1.1 : 0.8, 0.3, x, 3.3, z, "#f0cf6a")), // (added) a few ears sticking up
];
const MUSHROOM = [ // mushroom(): shroom() in red
  B(1.0, 1.6, 1.0, 0, 0, 0, "#f4efe2"), B(3.0, 0.7, 3.0, 0, 1.5, 0, "#d8322e"), B(2.2, 0.7, 2.2, 0, 2.2, 0, "#d8322e"), B(1.2, 0.4, 1.2, 0, 2.9, 0, "#d8322e"),
  ...[[-1.0, 1.75, 1.3], [0.9, 1.8, 1.35], [0, 2.5, 0.95], [1.35, 1.8, -0.4], [-1.35, 1.9, -0.3], [0.3, 3.05, 0.2]].map(([dx, dy, dz]) => B(0.5, 0.45, 0.5, dx, dy, dz, "#ffffff")),
];
const SNAIL = [ // mushroom(): the snail, in profile and facing right
  B(2.0, 0.5, 0.7, 0, 0, 0, "#e8cfa8"), // the shell: the game's block, its corners cut round and a swirl on its side
  B(1.0, 1.4, 1.0, -0.3, 0.4, 0, "#c9742a"), B(1.4, 1.0, 1.0, -0.3, 0.6, 0, "#c9742a"),
  B(0.9, 0.9, 1.05, -0.3, 0.65, 0, "#f2c879"), B(0.5, 0.5, 1.1, -0.3, 0.85, 0, "#8a5a36"), B(0.9, 0.2, 1.1, -0.35, 0.65, 0, "#8a5a36"),
  B(0.15, 0.7, 0.15, 0.9, 0.5, -0.2, "#e8cfa8"), B(0.15, 0.7, 0.15, 0.9, 0.5, 0.2, "#e8cfa8"),
  B(0.12, 0.12, 0.12, 0.9, 1.2, -0.2, "#2b1d0e"), B(0.12, 0.12, 0.12, 0.9, 1.2, 0.2, "#2b1d0e"),
];
const SNOWMAN = [ // christmas(): the snowman (arms straight out, two coal buttons)
  B(2.4, 1.9, 2.4, 0, 0, 0, "#ffffff"), B(1.9, 1.6, 1.9, 0, 1.9, 0, "#ffffff"), B(1.4, 1.3, 1.4, 0, 3.5, 0, "#ffffff"),
  B(0.3, 0.3, 0.8, 0, 4.0, 0.9, "#ff7218"), B(0.25, 0.25, 0.1, -0.35, 4.4, 0.72, "#1c1c22"), B(0.25, 0.25, 0.1, 0.35, 4.4, 0.72, "#1c1c22"),
  B(2.0, 0.4, 2.0, 0, 3.3, 0, "#c8262f"), B(1.7, 0.3, 1.7, 0, 4.8, 0, "#1c1c22"), B(1.1, 1.0, 1.1, 0, 5.1, 0, "#1c1c22"),
  B(1.8, 0.2, 0.2, -1.8, 2.9, 0, "#5c391b"), B(1.8, 0.2, 0.2, 1.8, 2.9, 0, "#5c391b"),
  B(0.25, 0.25, 0.1, 0, 2.5, 0.97, "#1c1c22"), B(0.25, 0.25, 0.1, 0, 2.0, 0.97, "#1c1c22"),
];
const PRESENT = [ // christmas(): the red present with its gold ribbon (and a bow)
  B(1.6, 1.6, 1.6, 0, 0, 0, "#c8262f"), B(1.65, 1.65, 0.25, 0, 0, 0, "#ffe14d"), B(0.25, 1.65, 1.65, 0, 0, 0, "#ffe14d"),
  B(0.6, 0.3, 0.3, -0.3, 1.65, 0, "#ffe14d"), B(0.6, 0.3, 0.3, 0.3, 1.65, 0, "#ffe14d"), B(0.25, 0.25, 0.25, 0, 1.65, 0, "#ffe14d"),
];
const HOURGLASS = [ // plot.js: the hourglass ("glass" is solid pale blue here, the sand shows low in each bulb)
  ...[0, 3.6].map((y) => B(2.2, 0.4, 2.2, 0, y, 0, "#7a4a26")),
  ...[[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].map(([x, z]) => B(0.25, 3.2, 0.25, x, 0.4, z, "#7a4a26")),
  B(1.5, 1.3, 1.5, 0, 0.4, 0, "#cfe8f5"), B(0.5, 0.6, 0.5, 0, 1.7, 0, "#cfe8f5"), B(1.5, 1.3, 1.5, 0, 2.3, 0, "#cfe8f5"),
  B(1.5, 0.6, 1.5, 0, 2.3, 0, "#e8c35a"), B(1.5, 0.5, 1.5, 0, 0.4, 0, "#e8c35a"), B(0.55, 0.6, 0.55, 0, 1.7, 0, "#e8c35a"),
];

/** Every prop: its boxes, and `ppu` voxels per scene unit (4 unless it is tiny, or too big for a phone). */
const PROPS = {
  beehive: { boxes: SKEP },
  bee: { boxes: BEE, ppu: 10 },
  butterfly: { boxes: BUTTERFLY, ppu: 8 },
  songbird: { boxes: SONGBIRD, ppu: 8 },
  sunflower: { boxes: SUNFLOWER },
  "rose-arch": { boxes: ROSE_ARCH },
  fountain: { boxes: FOUNTAIN },
  birdhouse: { boxes: BIRDHOUSE },
  "bird-table": { boxes: BIRD_TABLE },
  "hay-bale": { boxes: HAY_BALE },
  "hen-house": { boxes: HEN_HOUSE },
  chick: { boxes: CHICK, ppu: 6 },
  frog: { boxes: [...FROG_PAD, ...FROG], ppu: 6 },
  "easter-egg": { boxes: EASTER_EGG, ppu: 10 },
  "mary-shrine": { boxes: MARY_SHRINE },
  "sword-stone": { boxes: SWORD_STONE },
  "practice-knight": { boxes: KNIGHT },
  windmill: { boxes: WINDMILL, ppu: 3 },
  scarecrow: { boxes: SCARECROW },
  "wheat-sheaf": { boxes: WHEAT_SHEAF },
  mushroom: { boxes: MUSHROOM },
  snail: { boxes: SNAIL, ppu: 8 },
  snowman: { boxes: SNOWMAN },
  present: { boxes: PRESENT, ppu: 8 },
  hourglass: { boxes: HOURGLASS },
};
export const GARDEN_KINDS = Object.keys(PROPS);

/**
 * Boxes to voxels, surface only. Voxel (i, j, k) of the game's x, y, z: boxes are filled in order (a later box covers an
 * earlier one), then the grid is moved to start at 0 and turned into MagicaVoxel's axes (the game's +z, toward the viewer,
 * becomes y = 0; the game's y, up, becomes z).
 */
export function rasterize(boxes, ppu = 4) {
  const cell = new Map();
  for (const [w, h, d, x, y, z, hex] of boxes) {
    const lo = [x - w / 2, y, z - d / 2], hi = [x + w / 2, y + h, z + d / 2];
    const a = lo.map((v) => Math.round(v * ppu + 1e-9)), b = hi.map((v, i) => Math.max(a[i], Math.round(v * ppu - 1e-9) - 1));
    for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) cell.set(`${i},${j},${k}`, hex);
  }
  const keys = [...cell.keys()].map((k) => k.split(",").map(Number));
  const min = [0, 1, 2].map((i) => Math.min(...keys.map((k) => k[i]))), max = [0, 1, 2].map((i) => Math.max(...keys.map((k) => k[i])));
  const voxels = [];
  for (const [k, hex] of cell) {
    const [i, j, l] = k.split(",").map(Number);
    voxels.push([i - min[0], max[2] - l, j - min[1], hex]);
  }
  return hollow({ size: [max[0] - min[0] + 1, max[2] - min[2] + 1, max[1] - min[1] + 1], voxels });
}

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function gardenVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) made.set(kind, rasterize(PROPS[kind].boxes, PROPS[kind].ppu));
  return made.get(kind);
}

/** The same prop as a model like readVox gives ({ vox: { frames, palette } }), for the diorama's voxel renderer. */
export function gardenModel(kind) {
  return voxModel(gardenVox(kind));
}

/** Any { size, voxels: [[x, y, z, "#hex"]] } prop as a model for the voxel renderer (also the carried props, js/carry-props.js). */
export function voxModel(v) {
  if (!v) return null;
  const palette = [], idx = new Map();
  const voxels = v.voxels.map(([x, y, z, c]) => {
    if (!idx.has(c)) { idx.set(c, palette.length + 1); palette[palette.length + 1] = c; }
    return [x, y, z, idx.get(c)];
  });
  return { vox: { frames: [{ size: v.size, voxels }], palette }, fps: 4 };
}
