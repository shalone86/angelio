// How Mass Usher's church is DRESSED (feast dressing + the "Your church" looks). It only ADDS things to the church nave.js builds
// (never the pews, aisle, doors, camera, people or the church's own designs) and it keeps the places the game needs clear:
//   the aisle, the pews and the standing room, the strip by the pew ends (the tap buttons), the doors and the queue, the fonts,
//   the altar and the sanctuary furniture, and (Byzantine) the solea where the servers walk. test/dress.test.js checks every look.
// Things go only where nothing else is: a few named SPOTS, filled by a feast (always on for that stage) first, then by the look:
//   P1 P2 P3  the sanctuary floor, nearest the altar to the wall (both sides), on the platform
//   W1 W2     the back wall (Roman only), by the window and in the corner
//   D1 D2     the floor by the doors, off to the sides
//   ends      the aisle end of every pew        side   the side walls' garlands     floor   flat things on the floor
// Add an `L` or `R` to a spot for one side only ("P2L"). A spot a feast has taken is skipped by the look (the feast wins).
// Built once: still things are merged into a few meshes (decor-kit.js, Candle Rack's), nothing is a light, nothing is allocated per frame.
import { makeKit } from "./decor-kit.js";
import * as P from "./decor-props.js";
import { AISLE, SEAT_W, FRONT_Z, DOORS_Z, ROW_GAP, naveW } from "./nave.js";
import { ROWS } from "./usher.js";
import { adventWeek } from "./style-season.js";

/** Where things stand for a church of this rite and width (`seats`: how many sit in a pew; two players' church is wider). */
export function geoOf(rite = "roman", seats = 5) {
  const W = naveW(seats), byz = rite === "byzantine";
  return {
    W, byz, seats, y0: byz ? 1.2 : 1.6, pz: byz ? -39.2 : -41.6, wallZ: FRONT_Z - 19,
    xs: [29, (29 + W - 5.6) / 2, W - 5.6], wx: [29.7, W - 6.6], dz: DOORS_Z + 6, dx: [22, W - 4.6],
    endX: AISLE + 0.1, seatEnd: AISLE + SEAT_W * seats,
  };
}

const GREEN = "#2f7a3c", GREEN_DK = "#1f5e2c", GOLD = "#d4a63a", WHITE = "#f6f1e6", RED = "#c8262f", VIOLET = "#6b3fa0";

// ───────── new little props (the shared ones are decor-props.js) ─────────
/** The kit drawing everything `s` times bigger around the spot (x, z) (the church is seen from far away: things must read at phone size). */
const at = (k, x0, z0, s) => Object.assign(Object.create(k), {
  S: (w, h, d, x, y, z, hex, ry) => k.S(w * s, h * s, d * s, x0 + (x - x0) * s, y * s, z0 + (z - z0) * s, hex, ry),
  L: (w, h, d, x, y, z, hex, ry) => k.L(w * s, h * s, d * s, x0 + (x - x0) * s, y * s, z0 + (z - z0) * s, hex, ry),
  // (what sits in a group G is placed inside the group, which is itself placed and scaled here)
  G: (x, y, z, par) => k.G(x0 + (x - x0) * s, y * s, z0 + (z - z0) * s, par),
  B: (w, h, d, x, y, z, hex, par) => (par && par !== k.group ? k.B(w * s, h * s, d * s, x * s, y * s, z * s, hex, par) : k.B(w * s, h * s, d * s, x0 + (x - x0) * s, y * s, z0 + (z - z0) * s, hex, par)),
  BL: (w, h, d, x, y, z, hex, par) => (par && par !== k.group ? k.BL(w * s, h * s, d * s, x * s, y * s, z * s, hex, par) : k.BL(w * s, h * s, d * s, x0 + (x - x0) * s, y * s, z0 + (z - z0) * s, hex, par)),
  flame: (x, y, z, o = {}) => k.flame(...(o.parent && o.parent !== k.group ? [x * s, y * s, z * s] : [x0 + (x - x0) * s, y * s, z0 + (z - z0) * s]), { ...o, size: (o.size ?? 1) * s }),
  halo: (x, y, z, size, hex, o = {}) => k.halo(...(o.parent && o.parent !== k.group ? [x * s, y * s, z * s] : [x0 + (x - x0) * s, y * s, z0 + (z - z0) * s]), size * s, hex, o),
  wall: (x, z, w, d, name) => k.wall(x0 + (x - x0) * s, z0 + (z - z0) * s, w * s, d * s, name),
});
const SCALE = { P: 1.8, D: 1.5, A: 1.4 };
/** A big mound of flowers in a pot: reads from far away. */
const mass = (k, x, z, { w = 3.8, h = 3.4, cols = ["#e0453f", "#f6f1e6", "#f2c64d", "#e87a9a"], pot = "#d8c9a8", n = 24, leaf = GREEN } = {}) => {
  k.S(w * 0.62, 1.5, w * 0.62, x, 0, z, pot); k.S(w * 0.8, 0.35, w * 0.8, x, 1.5, z, leaf);
  for (let i = 0; i < n; i++) { const a = i * 2.399, r = (w / 2) * Math.sqrt((i + 0.5) / n) * 0.92; k.S(1.0, 1.0, 1.0, x + Math.cos(a) * r, 1.8 + (1 - r / (w / 2)) * h * 0.7 + (i % 3) * 0.3, z + Math.sin(a) * r * 0.9, cols[i % cols.length]); }
  k.wall(x, z, w + 0.4, w + 0.4, "flowers");
};
/** A bow along a pew end (x is the end's middle; the bow lies along the pew, so it stays on top of the end). */
const bow = (k, x, z, col, trim = null, greens = true) => {
  const y = 3.6;
  if (greens) { k.S(0.6, 0.6, 3.8, x, y, z, GREEN); k.S(0.5, 0.4, 2.8, x, y + 0.6, z, GREEN_DK); }
  k.S(0.62, 2.2, 2.2, x, y + 0.5, z - 1.5, col); k.S(0.62, 2.2, 2.2, x, y + 0.5, z + 1.5, col);
  k.S(0.64, 1.4, 1.4, x, y + 0.7, z, trim ?? col); k.S(0.5, 1.8, 0.8, x, y - 0.1, z + 0.4, col);
};
/** A garland along a side wall (x, between z0 and z1, at height y), with beads and, every so often, a bow. */
const swagZ = (k, x, z0, z1, y, { sag = 1.2, col = GREEN, dots = ["#d62828", GOLD], n = 22, bows = null } = {}) => {
  for (let i = 0; i <= n; i++) {
    const u = i / n, z = z0 + (z1 - z0) * u, yy = y - Math.sin(((i % 11) / 11) * Math.PI) * sag; // (a swag between every window)
    k.S(0.9, 1.1, 1.1, x, yy - 0.5, z, i % 2 ? col : GREEN_DK);
    if (i % 3 === 1) k.S(1.1, 0.7, 0.7, x, yy - 0.2, z, dots[(i / 3 | 0) % dots.length]);
    if (bows && i % 11 === 0) { k.S(1.1, 1.5, 1.7, x, yy - 1.4, z - 0.9, bows); k.S(1.1, 1.5, 1.7, x, yy - 1.4, z + 0.9, bows); }
  }
};
/** A tall banner on a pole, standing on the floor. */
const poleBanner = (k, x, z, { h = 15, cloth = RED, trim = GOLD, emblem = "cross", ecol = "#fff2b0", w = 3.6 } = {}) => {
  k.S(0.45, h, 0.45, x, 0, z, "#6a4a2a"); k.S(1.2, 1.2, 1.2, x, h, z, trim); k.S(2.4, 0.5, 2.4, x, 0, z, "#4a3220");
  P.banner(k, x, h - 0.4, z + 0.5, { w, h: Math.min(9.5, h - 3), col: cloth, trim, emblem, ecol, sway: 0.05 });
  k.wall(x, z, 2.6, 2.6, "a banner pole");
};
/** The Advent wreath on a stand (violet candles and the rose one): the first `week` of them lit. */
const adventStand = (k, x, z, week, q = 1.15) => {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.S(0.5, 4.8, 0.5, x + dx * q, 0, z + dz * q, "#5a4030");
  k.S(4 * q, 0.4, 4 * q, x, 4.8, z, "#7a5230");
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; k.S(1.0, 0.9, 1.0, x + Math.cos(a) * 1.9 * q, 5.2, z + Math.sin(a) * 1.9 * q, i % 2 ? GREEN : GREEN_DK); }
  [["#6b3fa0", -1.4, 0], ["#6b3fa0", 0, -1.4], ["#e58fb3", 1.4, 0], ["#6b3fa0", 0, 1.4]].forEach(([c, dx, dz], i) => {
    k.S(0.8, 3.4, 0.8, x + dx * q, 5.2, z + dz * q, c); if (i < week) k.flame(x + dx * q, 8.7, z + dz * q, { size: 0.85 }); else k.S(0.15, 0.35, 0.15, x + dx * q, 8.6, z + dz * q, "#2b2420");
  });
  k.S(0.9, 0.9, 0.9, x, 5.6, z + 1.5 * q, RED); k.wall(x, z, 4.6 * q, 4.6 * q, "an Advent wreath");
};
/** The tetrapod: a little table with a white and gold cloth, the icon of the Resurrection on it, two candles and flowers. */
const tetrapod = (k, x, z) => {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.S(0.6, 4.4, 0.6, x + dx * 2, 0, z + dz * 1.2, "#6a4528");
  k.S(5.4, 0.5, 3.6, x, 4.4, z, WHITE); k.S(5.8, 0.25, 4, x, 4.4, z, GOLD); k.S(5.4, 1.6, 0.35, x, 2.8, z + 1.9, WHITE); k.S(5.4, 0.35, 0.4, x, 2.6, z + 1.9, GOLD);
  k.S(3.6, 4.6, 0.5, x, 4.9, z - 0.6, GOLD); k.S(3, 4, 0.6, x, 5.2, z - 0.55, "#e8d8a8"); k.L(2.2, 2.2, 0.6, x, 6.4, z - 0.5, "#fff6d0"); k.S(0.9, 1.9, 0.7, x, 5.4, z - 0.45, WHITE);
  for (const s of [-1, 1]) { k.S(0.7, 2.4, 0.7, x + s * 2.2, 4.9, z + 0.7, "#f7ecd2"); k.flame(x + s * 2.2, 7.5, z + 0.7, { size: 0.7, glow: false }); }
  for (let i = 0; i < 6; i++) k.S(0.8, 0.8, 0.8, x - 1.5 + (i % 3) * 1.5, 4.95, z + 0.9 + (i > 2 ? 0.4 : 0), ["#e0453f", "#f6f1e6", "#f2c64d"][i % 3]);
  k.wall(x, z, 6, 4, "a tetrapod");
};
/** The paschal candle: a very tall candle, red and gold, on a standing stand with flowers round its foot. */
const paschal = (k, x, z) => {
  k.S(3.4, 0.7, 3.4, x, 0, z, "#4a3220"); k.S(2.2, 1.2, 2.2, x, 0.7, z, "#c49532"); k.S(0.6, 3.2, 0.6, x, 1.9, z, "#c49532"); k.S(2.4, 0.4, 2.4, x, 5, z, "#c49532");
  k.S(1.5, 8, 1.5, x, 5.4, z, "#fbf6ea"); k.S(1.6, 0.8, 1.6, x, 12.6, z, RED); k.S(1.6, 0.8, 1.6, x, 6.4, z, RED);
  k.S(0.45, 3.4, 0.2, x, 7.8, z + 0.8, GOLD); k.S(2, 0.45, 0.2, x, 9, z + 0.8, GOLD); k.flame(x, 14.6, z, { size: 1.2 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; k.S(0.9, 0.9, 0.9, x + Math.cos(a) * 1.9, 0.2 + (i % 2) * 0.4, z + Math.sin(a) * 1.8, ["#f6f1e6", "#f2c64d", "#e87a9a"][i % 3]); }
  k.wall(x, z, 3.4, 3.4, "the paschal candle");
};
/** A wall bracket with a candle (self-lit glow). */
const sconce = (k, x, y, z) => { k.S(1.6, 0.4, 1.0, x, y, z, "#c49532"); k.S(0.35, 1.6, 0.35, x, y - 1.2, z, "#c49532"); k.S(0.7, 1.5, 0.7, x, y + 0.4, z + 0.1, "#f7ecd2"); k.flame(x, y + 1.9, z + 0.1, { size: 0.8 }); };
/** A paper-bag lantern (a luminaria): a tan bag with a warm light in it. */
const luminaria = (k, x, z) => { k.S(1.5, 1.6, 1.5, x, 0, z, "#cfa86a"); k.S(1.1, 0.25, 1.1, x, 1.6, z, "#e8c88a"); k.L(0.9, 0.7, 0.9, x, 1.0, z, "#ffb347"); };
/** A string of red chiles hung on the wall. */
const ristra = (k, x, yTop, z) => { k.S(0.3, 0.3, 0.3, x, yTop, z, "#6a4528"); for (let i = 0; i < 9; i++) { const dx = (i % 2) * 0.5 - 0.25; k.S(0.8, 1.6, 0.6, x + dx, yTop - 1.8 - i * 1.5, z, i % 3 === 2 ? "#a81c2c" : RED); k.S(0.5, 0.4, 0.5, x + dx, yTop - 0.4 - i * 1.5, z, GREEN); } };
/** A flat pool of warm light on the floor (not a light: a see-through disc). */
const pool = (c, k, x, z, r, hex = "#ffb347", op = 0.17) => {
  const m = new c.THREE.Mesh(c.disc, c.basic(hex, op)); m.rotation.x = -Math.PI / 2; m.scale.set(r, r, 1); m.position.set(x, 0.05 + (k === c.Pk ? 0 : 0), z); k.group.add(m);
};
/** A flat patch of colored floor (sunlight through glass, petals): `cells` is a grid of colors, each cell `t` big. */
const patch = (k, x, z, cols, t, nx, nz, y = 0.02, h = 0.05) => {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const col = cols[(i * 7 + j * 3 + (i >> 1)) % cols.length]; k.L(t * 0.94, h, t * 0.94, x + (i - (nx - 1) / 2) * t, y, z + (j - (nz - 1) / 2) * t, col); }
};
const cross = (k, x, y, z, hex = GOLD, s = 1) => { k.S(0.7 * s, 4 * s, 0.4, x, y, z, hex); k.S(2.6 * s, 0.7 * s, 0.4, x, y + 2.4 * s, z, hex); };

// ───────── what a feast adds (always, for that stage) ─────────
const FEASTS = {
  christmas(c) { // Christmas Midnight Mass: the crib, trees, greens and red bows on the pew ends, a star, windows dark with night
    const { F } = c;
    c.put("P2L", (x, z, s, k) => P.crib(k, x, z, { s: 0.62 }));
    c.put("P3", (x, z, s, k) => P.tree(k, x, z, { h: 14, wf: 0.55 }));
    c.put("P2R", (x, z, s, k) => P.tree(k, x, z, { h: 10, wf: 0.5 }));
    c.put("P1", (x, z, s, k) => mass(k, x, z, { w: 3.2, h: 3, cols: [RED, "#e8453f", RED, WHITE, GREEN] })); // poinsettias
    c.put("W1", (x, z, s, k) => { P.wreath(k, x, 19.5, z, { r: 4.4, size: 1.7 }); P.star(k, x, 27.4, z, { s: 1.5, hex: "#fff2b0" }); });
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#a81c2c", trim: GOLD, emblem: "star", ecol: "#fff2b0" }));
    c.put("D1", (x, z, s, k) => P.tree(k, x, z, { h: 10, wf: 0.55 }));
    c.put("D2", (x, z, s, k) => mass(k, x, z, { w: 4.2, h: 3.4, cols: [RED, WHITE, RED, GREEN] }));
    c.ends((x, z, k) => bow(k, x, z, RED, GOLD));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { bows: RED }));
    c.nightGlass("#0a1030", 0.62, true);
    c.dim(0.62, "#ffe2b8");
  },
  pascha(c) { // Pascha: flowers everywhere, white and gold cloths, the tetrapod with the icon of the Resurrection, the paschal candle
    c.put("P1L", (x, z, s, k) => tetrapod(k, x, z));
    c.put("P1R", (x, z, s, k) => paschal(k, x, z));
    c.put("P2", (x, z, s, k) => P.lilies(k, x, z, { h: 11, n: 8, pot: "#e8e2d2" }));
    c.put("P3", (x, z, s, k) => { mass(k, x - s * 3.4, z, { w: 4, h: 4, cols: ["#f6f1e6", "#f2c64d", "#e87a9a", "#e0453f"] }); P.lilies(k, x, z, { h: 8, n: 6, pot: "#e8e2d2" }); });
    c.put("W1", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: WHITE, trim: GOLD, emblem: "cross", ecol: RED }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#b81d2a", trim: GOLD, emblem: "sun", ecol: "#fff2b0" }));
    c.put("D1", (x, z, s, k) => P.eggs(k, x, z));
    c.put("D2", (x, z, s, k) => mass(k, x, z, { w: 4.4, h: 3.8, cols: ["#f6f1e6", "#f2c64d", "#e87a9a", "#e0453f"] }));
    c.ends((x, z, k) => bow(k, x, z, WHITE, GOLD, false));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: WHITE, dots: [GOLD, "#e87a9a", "#f2c64d"], bows: GOLD }));
  },
  adoration(c) { // Adoration at night: candles round the altar, dim and warm
    const { Pk } = c;
    c.put("A", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 11, arms: 1, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 6.6); });
    c.put("P1", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 9, arms: 1, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 5); });
    c.put("P3", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 8, arms: 1, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 4.4); });
    c.put("ROW", (x, z, s, k, i) => { k.S(0.9, 0.9, 0.9, x, 0, z, "#c49532"); k.S(0.55, 1.1, 0.55, x, 0.9, z, "#f7ecd2"); k.flame(x, 2.1, z, { size: 0.6, glow: false }); if (i % 2 === 0) pool(c, k, x, z, 2.6); });
    c.dim(0.5, "#ffcf94");
    void Pk;
  },
};

// ───────── the looks ─────────
const LOOKS = {
  plain() {}, // today's church, nothing added
  flowers(c) { // Flower Sunday
    const cols = ["#e0453f", "#f2c64d", "#e87a9a", "#f6f1e6", "#5a8de8"];
    c.put("P1", (x, z, s, k) => mass(k, x, z, { w: 4.4, h: 4.4, cols, n: 34 }));
    c.put("P2", (x, z, s, k) => mass(k, x, z, { w: 4.4, h: 4, cols: [...cols].reverse(), n: 28, pot: "#c8a458" }));
    c.put("P3", (x, z, s, k) => { mass(k, x, z, { w: 4.4, h: 5, cols, n: 40 }); P.lilies(k, x - s * 3, z, { h: 9, n: 5 }); });
    c.put("W1", (x, z, s, k) => P.wreath(k, x, 19.5, z, { r: 4.4, col: "#4c9a55", dots: ["#e87a9a", "#f2c64d", WHITE], ribbon: "#e87a9a", size: 1.7 }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#e87a9a", trim: "#f6f1e6", emblem: "rose", ecol: WHITE }));
    c.put("D1", (x, z, s, k) => mass(k, x, z, { w: 5, h: 4, cols, n: 30 }));
    c.put("D2", (x, z, s, k) => mass(k, x, z, { w: 4.4, h: 3.6, cols: [...cols].reverse() }));
    c.ends((x, z, k) => bow(k, x, z, "#e87a9a", "#f2c64d"));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: "#4c9a55", dots: ["#e87a9a", "#f2c64d", WHITE, "#e0453f"] }));
    c.fall(["#f4a6c0", "#ffffff", "#f6d44a"]);
  },
  harvest(c) { // Harvest Thanksgiving
    c.put("P1", (x, z, s, k) => { P.sheaf(k, x + s * 0.8, z, { h: 12 }); P.pumpkin(k, x + s * 1.6, z + 0.2, 1.2); P.pumpkin(k, x + s * 3, z - 0.4, 0.8, "#d86a1a"); });
    c.put("P2", (x, z, s, k) => { P.bread(k, x, z - 0.4); P.pumpkin(k, x + 2.8, z, 0.9); P.pumpkin(k, x - 2.8, z, 0.85, "#c8591a"); });
    c.put("P3", (x, z, s, k) => { P.sheaf(k, x - s * 2.4, z, { h: 13 }); P.sheaf(k, x - s * 0.8, z + 0.4, { h: 10 }); P.pumpkin(k, x - s * 3.6, z, 1.0); });
    c.put("W1", (x, z, s, k) => P.wreath(k, x, 19.5, z, { r: 4.4, col: "#b8782a", dots: ["#e8832a", "#8a2a1a", "#e8c85a"], ribbon: "#8a2a1a", size: 1.7 }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#9a472a", trim: "#e8c85a", emblem: "wheat" }));
    c.put("D1", (x, z, s, k) => { P.pumpkin(k, x, z, 1.5); P.pumpkin(k, x + s * 3, z + 1, 1); P.pumpkin(k, x, z + 3, 0.8, "#d86a1a"); });
    c.put("D2", (x, z, s, k) => P.sheaf(k, x, z, { h: 10 }));
    c.ends((x, z, k) => bow(k, x, z, "#e8832a", "#8a2a1a"));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: "#b8782a", dots: ["#e8832a", "#e8c85a", "#8a2a1a"] }));
    c.fall(["#e8832a", "#c8262f", "#e8c85a"]);
  },
  marian(c) { // blue and white, roses
    const blue = "#3d6fc4";
    c.put("P1L", (x, z, s, k) => (c.byz ? P.iconStand(k, x, z, { frame: "#e87a9a", robe: blue }) : P.mary(k, x, z, { s: 1.0, base: 3 })));
    c.put("P1R", (x, z, s, k) => (c.byz ? P.iconStand(k, x, z, { frame: GOLD, robe: blue }) : P.angel(k, x, z, 1.0)));
    c.put("P2", (x, z, s, k) => P.roseBush(k, x, z, { w: 4.2, h: 4 }));
    c.put("P3", (x, z, s, k) => { P.lilies(k, x, z, { h: 11, n: 7, pot: "#dfeaff" }); P.roseBush(k, x - s * 3, z + 0.2, { w: 3, h: 2.4 }); });
    c.put("W1", (x, z, s, k) => P.wreath(k, x, 19.5, z, { r: 4.4, col: WHITE, dots: ["#d83b5c", "#f4a6c0"], ribbon: blue, size: 1.7 }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: blue, trim: WHITE, emblem: "lily", ecol: WHITE }));
    c.put("D1", (x, z, s, k) => P.roseBush(k, x, z, { w: 4.2, h: 3.6 }));
    c.put("D2", (x, z, s, k) => P.lilies(k, x, z, { h: 8, n: 5, pot: "#dfeaff" }));
    c.ends((x, z, k) => bow(k, x, z, blue, WHITE, false));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: WHITE, dots: [blue, "#d83b5c", "#f4a6c0"] }));
  },
  banners(c) { // Feast Day banners
    const sets = [[RED, GOLD, "cross"], ["#3d6fc4", WHITE, "star"], ["#237a45", GOLD, "crown"], ["#6b3fa0", GOLD, "sun"]];
    c.put("P1", (x, z, s, k) => poleBanner(k, x, z, { h: 12, cloth: sets[0][0], trim: sets[0][1], emblem: "cross" }));
    c.put("P2", (x, z, s, k) => poleBanner(k, x, z, { h: 14, cloth: sets[1][0], trim: sets[1][1], emblem: "star" }));
    c.put("P3", (x, z, s, k) => poleBanner(k, x, z, { h: 12, cloth: sets[2][0], trim: sets[2][1], emblem: "crown" }));
    c.put("W1", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6.2, h: 14.5, col: "#d6362f", trim: GOLD, emblem: "sun", ecol: "#fff2b0" }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6.2, h: 14.5, col: "#2c5fb8", trim: GOLD, emblem: "crown", ecol: "#fff2b0" }));
    c.put("D1", (x, z, s, k) => poleBanner(k, x, z, { h: 12, cloth: sets[3][0], trim: sets[3][1], emblem: "sun", w: 3.2 }));
    c.put("D2", (x, z, s, k) => poleBanner(k, x, z, { h: 12, cloth: sets[0][0], trim: sets[0][1], emblem: "cross", w: 3.2 }));
    c.ends((x, z, k, i) => { const [cl, tr] = sets[i % 4]; k.S(0.4, 3.0, 0.4, x, 3.6, z - 1.2, "#6a4a2a"); k.S(0.3, 0.3, 0.3, x, 6.6, z - 1.2, tr); k.S(0.35, 1.5, 2.2, x, 5.1, z - 0.1, cl); });
    c.side((k, x, z0, z1, y) => { const cs = [RED, "#2c5fb8", GOLD, "#237a45", WHITE]; for (let i = 0; i < 30; i++) { const z = z0 + ((z1 - z0) * i) / 29; k.S(0.4, 1.9, 1.5, x, y - 1.8 - Math.sin((i % 10) / 10 * Math.PI) * 0.9, z, cs[i % 5]); } k.S(0.3, 0.3, z1 - z0, x, y, (z0 + z1) / 2, "#6a6a70"); });
  },
  candlelit(c) { // lots of candles, a warm glow
    c.put("P1", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 13, arms: 2, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 6.4); });
    c.put("P2", (x, z, s, k) => { P.candleBasket(k, x - 2, z); P.candleBasket(k, x + 2, z + 0.4); pool(c, k, x, z, 6.4); });
    c.put("P3", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 13, arms: 2, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 6.4); });
    c.put("W1", (x, z, s, k) => { sconce(k, x - 2.6, 14, z); sconce(k, x + 2.6, 14, z); sconce(k, x, 20, z); });
    c.put("W2", (x, z, s, k) => { sconce(k, x - 2.6, 14, z); sconce(k, x + 2.6, 14, z); sconce(k, x, 20, z); });
    c.put("D1", (x, z, s, k) => { P.candelabrum(k, x, z, { h: 8, arms: 1, col: "#2b2f38", trim: GOLD }); pool(c, k, x, z, 5); });
    c.put("D2", (x, z, s, k) => { P.candleBasket(k, x, z); pool(c, k, x, z, 4.4); });
    c.ends((x, z, k) => { k.S(0.7, 0.8, 0.7, x, 3.6, z, "#c49532"); k.S(0.45, 1.2, 0.45, x, 4.4, z, "#f7ecd2"); k.L(0.55, 0.7, 0.55, x, 5.6, z, "#ffd27a"); });
    c.dim(0.8, "#ffe0b0");
  },
  wedding(c) { // white and pink, bows everywhere, petals on the aisle
    const pink = "#f4a6c0";
    c.put("P1", (x, z, s, k) => mass(k, x, z, { w: 4.8, h: 4.4, cols: [WHITE, pink, WHITE, "#fbe0ea"], pot: "#f6f1e6", n: 34 }));
    c.put("P2", (x, z, s, k) => { P.lilies(k, x, z, { h: 11, n: 8, pot: "#f6f1e6" }); k.S(1.2, 0.8, 0.8, x - 2.3, 1.4, z + 1.2, pink); });
    c.put("P3", (x, z, s, k) => { P.canopy(k, x, z, { w: 4.4, d: 3.2, h: 12 }); mass(k, x, z + 0.4, { w: 3.6, h: 3, cols: [WHITE, pink], pot: "#f6f1e6" }); });
    c.put("W1", (x, z, s, k) => { P.wreath(k, x, 19.5, z, { r: 4.4, col: WHITE, dots: [pink, WHITE], ribbon: pink, size: 1.7 }); });
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#fbf3f5", trim: pink, emblem: "rose", ecol: "#e0536a" }));
    c.put("D1", (x, z, s, k) => mass(k, x, z, { w: 5, h: 4, cols: [WHITE, pink, "#fbe0ea"], pot: "#f6f1e6" }));
    c.put("D2", (x, z, s, k) => P.lilies(k, x, z, { h: 8, n: 5, pot: "#f6f1e6" }));
    c.ends((x, z, k) => { k.S(0.55, 1.5, 1.6, x, 3.9, z - 1.2, WHITE); k.S(0.55, 1.5, 1.6, x, 3.9, z + 1.2, WHITE); k.S(0.65, 1.1, 1.1, x, 4.0, z, pink); k.S(0.5, 2.2, 0.5, x, 2.0, z + 1.3, "#fbe0ea"); k.S(0.5, 2.2, 0.5, x, 2.0, z - 1.3, "#fbe0ea"); });
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: WHITE, dots: [pink, WHITE, "#fbe0ea"], bows: pink }));
    c.floor((k) => { for (let z = FRONT_Z + 2; z < DOORS_Z - 2; z += 2.3) for (const dx of [-1.9, 0.3, 1.6]) k.S(0.7, 0.05, 0.5, dx + Math.sin(z) * 0.4, 0.13, z, ((z * 3) | 0) % 2 ? pink : WHITE); });
  },
  mission(c) { // wood and adobe
    const ad = "#c9744a", wood = "#7a5230";
    c.put("P1", (x, z, s, k) => { k.S(1.0, 12, 1.0, x, 0, z, wood); k.S(5, 1.0, 1.0, x, 7.4, z, wood); k.S(1.6, 1.6, 0.6, x, 7.1, z + 0.6, "#a8222a"); k.S(3.4, 0.7, 3, x, 0, z, "#5a4030"); k.wall(x, z, 3.4, 3, "a wooden cross"); });
    c.put("P2", (x, z, s, k) => { k.S(4, 3.8, 3.2, x, 0, z, ad); k.S(2.6, 1.2, 2.4, x, 3.8, z, "#3f9a4a"); k.S(0.5, 3.2, 0.5, x - 0.5, 4.8, z, "#3f9a4a"); k.S(0.5, 2.2, 0.5, x + 0.8, 4.8, z, "#4aa856"); k.S(2.4, 0.8, 0.4, x, 0.4, z + 1.7, "#e8b948"); k.wall(x, z, 4.2, 3.4, "a clay pot"); });
    c.put("P3", (x, z, s, k) => { k.S(0.9, 10, 0.9, x, 0, z, "#6e8a52"); k.S(0.8, 3.4, 0.8, x - 1.5, 3, z, "#6e8a52"); k.S(1.7, 0.8, 0.8, x - 0.8, 3, z, "#6e8a52"); k.S(0.8, 3, 0.8, x + 1.5, 4.6, z, "#6e8a52"); k.S(1.7, 0.8, 0.8, x + 0.8, 4.6, z, "#6e8a52"); k.S(4, 1.6, 3.2, x, 0, z, ad); k.wall(x, z, 4, 3.2, "a cactus"); });
    c.put("W1", (x, z, s, k) => { ristra(k, x - 2.4, 28, z); ristra(k, x + 2.4, 27, z); });
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#b8532f", trim: "#e8b948", emblem: "cross", ecol: "#f6e6c0" }));
    c.put("D1", (x, z, s, k) => { k.S(4.6, 5.2, 3.6, x, 0, z, ad); k.S(3.4, 1.4, 2.8, x, 5.2, z, "#3f9a4a"); k.S(0.5, 3.4, 0.5, x - 1, 6.6, z, "#4aa856"); k.S(0.5, 2.6, 0.5, x + 1, 6.6, z, "#3f9a4a"); k.wall(x, z, 4.8, 3.8, "a big clay pot"); });
    c.put("D2", (x, z, s, k) => { for (let i = 0; i < 2; i++) luminaria(k, x - 1.4 + i * 2.8, z + i * 0.8); });
    c.ends((x, z, k) => { k.S(0.7, 0.9, 3.3, x, 3.6, z, wood); k.S(0.55, 0.6, 0.9, x, 4.5, z - 1, "#e8b948"); k.S(0.55, 0.6, 0.9, x, 4.5, z + 1, RED); });
    c.row((x, z, s, k) => luminaria(k, x, z));
    c.side((k, x, z0, z1, y) => { for (let z = z0; z < z1; z += 2.4) { k.S(0.7, 0.7, 1.7, x, y - 0.4, z, wood); k.S(0.5, 0.9, 1.2, x, y - 1.3, z + 0.2, z % 4.8 < 2.4 ? "#c9744a" : "#e8b948"); } });
  },
  glass(c) { // sunlight through stained glass falls on the floor
    const cols = ["#e86a6a", "#5a8de8", "#f2cd4a", "#5fc27a", "#b06ae0"];
    c.floor((k) => {
      const g = c.g, L = [];
      for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { // each gap between the pews gets a streak, tilted so each row's light is a little further along
        const z = FRONT_Z + r * ROW_GAP + 5.3, x0 = s * (11 + r * 2);
        patch(k, x0 + s * 8, z, cols.slice(r % 3, r % 3 + 3).concat(cols), 3.3, 5, 1, 0.02, 0.05);
        L.push(z);
      }
      for (const s of [-1, 1]) for (let r = 4; r < 5; r++) patch(k, s * (14 + 8), FRONT_Z + r * ROW_GAP + 5.3, cols, 3.3, 6, 1, 0.02, 0.05);
      void g;
    });
    c.floorPlat((k) => { for (const s of [-1, 1]) patch(k, s * 17.5, c.g.byz ? -37.6 : -39.2, cols, 3.4, 4, 2, 0.02, 0.05); });
    c.put("P3", (x, z, s, k) => { for (let i = 0; i < 5; i++) { k.S(1.2, 6 - i * 0.5, 1.2, x + (i - 2) * 1.3, 0, z + (i % 2) * 0.5, "#8a8d88"); k.L(0.9, 0.9, 0.5, x + (i - 2) * 1.3, 6 - i * 0.5, z + 0.2, cols[i % 5]); } });
    c.put("P2", (x, z, s, k) => { for (let i = 0; i < 4; i++) { k.S(1.2, 4 + (i % 2), 1.2, x + (i - 1.5) * 1.3, 0, z, "#8a8d88"); k.L(0.9, 0.9, 0.5, x + (i - 1.5) * 1.3, 4.4 + (i % 2), z + 0.2, cols[(i + 2) % 5]); } });
    c.put("W1", (x, z, s, k) => { for (let i = 0; i < 6; i++) k.L(1.6, 1.6, 0.4, x - 4 + (i % 3) * 3.2, 16 + ((i / 3) | 0) * 3.2, z, cols[i % 5]); });
    c.put("W2", (x, z, s, k) => { for (let i = 0; i < 6; i++) k.L(1.6, 1.6, 0.4, x - 4 + (i % 3) * 3.2, 16 + ((i / 3) | 0) * 3.2, z, cols[(i + 2) % 5]); });
    c.ends((x, z, k, i) => { k.S(0.5, 0.5, 0.5, x, 3.6, z, "#d9d2c0"); k.L(0.6, 1.1, 0.9, x, 4.1, z, cols[i % 5]); });
  },
  advent(c) { // violet, a wreath whose candles follow the weeks
    const wk = c.week;
    c.put("P1L", (x, z, s, k) => adventStand(k, x, z, wk, 0.85));
    c.put("P1R", (x, z, s, k) => P.vase(k, x, z, { h: 3.6, width: 3.2, col: VIOLET, flowers: ["#e58fb3", VIOLET, WHITE] }));
    c.put("P2", (x, z, s, k) => mass(k, x, z, { w: 4.2, h: 3.6, cols: [VIOLET, "#b894e8", "#e58fb3", WHITE], pot: "#4a2c70" }));
    c.put("P3", (x, z, s, k) => { P.roseBush(k, x, z, { cols: [VIOLET, "#b894e8", "#e58fb3"], w: 5, h: 4.4 }); P.vase(k, x - s * 3.2, z, { h: 2.4, width: 2.4, col: VIOLET }); });
    c.put("W1", (x, z, s, k) => P.wreath(k, x, 19.5, z, { r: 4.4, col: GREEN, dots: ["#e58fb3", VIOLET], ribbon: VIOLET, size: 1.7 }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: VIOLET, trim: "#e58fb3", emblem: "candle", ecol: "#fff2b0" }));
    c.put("D1", (x, z, s, k) => P.vase(k, x, z, { h: 4, width: 3.6, col: VIOLET, flowers: ["#e58fb3", VIOLET, WHITE], leaf: GREEN }));
    c.put("D2", (x, z, s, k) => P.vase(k, x, z, { h: 3, width: 3, col: "#4a2c70", flowers: [VIOLET, "#b894e8"] }));
    c.ends((x, z, k) => bow(k, x, z, VIOLET, "#e58fb3"));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: VIOLET, dots: ["#e58fb3", "#b894e8"], bows: "#e58fb3" }));
  },
  christmas(c) { // the Christmas season
    FEASTS.christmas({ ...c, nightGlass() {}, dim() {} });
  },
  lent(c) { // violet veils, bare
    c.put("P1", (x, z, s, k) => (c.byz ? P.bareCross(k, x, z, { h: 12 }) : P.mary(k, x, z, { veil: VIOLET, s: 0.95, base: 3.4 })));
    c.put("P2", (x, z, s, k) => P.bareCross(k, x, z, { h: 12 }));
    c.put("P3", (x, z, s, k) => { P.lentBowl(k, x - s * 2, z); P.lentBowl(k, x + s * 0.6, z + 0.6); k.S(0.3, 6, 0.3, x, 0, z - 1.4, "#5a4030"); k.S(2.2, 0.3, 0.3, x, 4.4, z - 1.4, "#5a4030"); k.S(1.2, 0.3, 0.3, x - 0.9, 3.2, z - 1.4, "#5a4030"); });
    c.put("W1", (x, z, s, k) => { k.S(7, 10, 0.4, x, 14, z, VIOLET); cross(k, x, 16.4, z + 0.3, "#d8c8e8", 1.4); }); // a veiled panel with a bare cross
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#4b2c70", trim: "#9a8aa8", emblem: "cross", ecol: "#d8c8e8" }));
    c.put("D1", (x, z, s, k) => P.lentBowl(k, x, z));
    c.put("D2", (x, z, s, k) => { P.lentBowl(k, x, z); });
    c.ends((x, z, k) => { k.S(0.6, 0.35, 3.6, x, 3.6, z, VIOLET); k.S(0.6, 0.9, 0.5, x, 3.95, z, "#9a8aa8"); });
    c.side((k, x, z0, z1, y) => { for (let z = z0; z < z1; z += 5.2) { k.S(0.5, 8, 4.2, x, y - 8, z + 2.2, VIOLET); k.S(0.6, 0.5, 4.4, x, y - 0.4, z + 2.2, "#9a8aa8"); } });
  },
  easter(c) { // white and gold, lilies
    c.put("P1", (x, z, s, k) => (s < 0 ? paschal(k, x, z) : P.lilies(k, x, z, { h: 12, n: 9, pot: "#e8e2d2" })));
    c.put("P2", (x, z, s, k) => P.lilies(k, x, z, { h: 10, n: 8, pot: "#e8e2d2" }));
    c.put("P3", (x, z, s, k) => { P.lilies(k, x, z, { h: 13, n: 9, pot: "#e8e2d2" }); mass(k, x - s * 3.2, z, { w: 3.4, h: 2.6, cols: [WHITE, "#f2c64d"], pot: "#e8e2d2" }); });
    c.put("W1", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: WHITE, trim: GOLD, emblem: "lily", ecol: "#5aa860" }));
    c.put("W2", (x, z, s, k) => P.banner(k, x, 28.5, z, { w: 6, h: 14, col: "#faf6ec", trim: GOLD, emblem: "sun", ecol: "#e0a826" }));
    c.put("D1", (x, z, s, k) => P.lilies(k, x, z, { h: 9, n: 7, pot: "#e8e2d2" }));
    c.put("D2", (x, z, s, k) => P.eggs(k, x, z));
    c.ends((x, z, k) => bow(k, x, z, WHITE, GOLD, false));
    c.side((k, x, z0, z1, y) => swagZ(k, x, z0, z1, y, { col: WHITE, dots: [GOLD, "#f6f1e6", "#f2c64d"], bows: GOLD }));
    c.fall(["#ffffff", "#f6f1e6", "#f2c64d"]);
  },
};

export const FEAST_IDS = Object.keys(FEASTS);
export const LOOK_IDS = Object.keys(LOOKS);

/**
 * Dress the church `scene` holds. `feast`: "christmas" | "pascha" | "adoration" | null (always on for that stage); `style`: a church look id.
 * `lights: { hemi, sun }` (the church's own two lights, dimmed a little at night; no light is ever added).
 * Gives back `{ update(time, dt), dispose(), boxes(), blocks, group, feast, style }`; `blocks` (with `track`) are the static boxes
 * `[x0, x1, y0, y1, z0, z1]` in the church's own units (for test/dress.test.js).
 */
export function dressChurch(THREE, scene, { rite = "roman", seats = 5, feast = null, style = "plain", lights = null, track = false, week = null, now = new Date() } = {}) {
  const g = geoOf(rite, seats), group = new THREE.Group(), byz = g.byz;
  scene.add(group);
  const feastId = FEASTS[feast] ? feast : null, lookId = LOOKS[style] ? style : "plain";
  const gF = new THREE.Group(), gP = new THREE.Group(); gP.position.y = g.y0; group.add(gF, gP);
  const mk = (grp) => makeKit({ THREE, group: grp, id: `${feastId}-${lookId}`, rite, track, dark: feastId === "adoration" });
  const F = mk(gF), Pk = mk(gP);
  const disc = new THREE.CircleGeometry(1, 20), mats = new Map();
  const basic = (hex, op) => { const key = hex + op; if (!mats.has(key)) mats.set(key, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false })); return mats.get(key); };
  const taken = new Set(), extras = [];
  const wk = week ?? adventWeek(now);
  const spot = (name, s, n) => {
    const t = name[0];
    if (t === "P") return { x: s * g.xs[n - 1], z: g.pz, k: Pk };
    if (t === "W") return byz ? null : { x: s * g.wx[n - 1], z: g.wallZ + 0.35, k: F };
    if (t === "D") return { x: s * g.dx[n - 1], z: g.dz, k: F };
    if (t === "A") return byz ? null : { x: s * 12.6, z: -37.6, k: Pk };
    return null;
  };
  const c = {
    THREE, F, Pk, g, byz, disc, basic, week: wk,
    /** Fill a spot ("P1", "W2L"…) on one or both sides: `fn(x, z, side, kit, i)`; a spot a feast took is left alone. */
    put(names, fn) {
      for (const nm of [].concat(names)) {
        if (nm === "ROW") { // a row of little things along the front of the sanctuary (on the platform, clear of the altar and the steps' walkers)
          if (taken.has("ROW")) continue; taken.add("ROW");
          const x0 = byz ? 22 : 13.5, x1 = g.W - 3, z = byz ? -36.5 : -36.6;
          for (const s of [-1, 1]) for (let x = x0, i = 0; x <= x1; x += 3.6, i++) fn(s * x, z, s, at(Pk, s * x, z, 1.25), i);
          continue;
        }
        const m = /^([PWDA])(\d?)([LR]?)$/.exec(nm); if (!m) continue;
        const n = +m[2] || 1;
        for (const s of m[3] ? [m[3] === "L" ? -1 : 1] : [-1, 1]) {
          const key = `${m[1]}${m[2]}${s}`; if (taken.has(key)) continue;
          const sp = spot(m[1], s, n); if (!sp) continue;
          taken.add(key); fn(sp.x, sp.z, s, SCALE[m[1]] ? at(sp.k, sp.x, sp.z, SCALE[m[1]]) : sp.k, 0);
        }
      }
    },
    row(fn) { c.put("ROW", fn); },
    ends(fn) { // the aisle end of each pew, both sides
      if (taken.has("ends")) return; taken.add("ends");
      let i = 0;
      for (let r = 0; r < ROWS; r++) for (const s of [-1, 1]) fn(s * g.endX, FRONT_Z + r * ROW_GAP + 0.3, F, i++);
    },
    side(fn) { if (taken.has("side")) return; taken.add("side"); for (const s of [-1, 1]) for (const [z0, z1] of [[-42, -14], [-14, 14], [14, 42]]) fn(F, s * (g.W - 0.6), z0, z1, 24.5); },
    floor(fn) { if (taken.has("floor")) return; taken.add("floor"); fn(F); },
    floorPlat(fn) { fn(Pk); },
    fall(cols) { if (taken.has("fall")) return; taken.add("fall"); P.falling(Pk, 8, [0, g.pz], [g.W - 6, 3], [10, 26], cols, { speed: 0.7, size: 0.5 }); },
    /** Dim windows with the night (flat see-through panels over the glass, a few stars). */
    nightGlass(hex, op, stars) {
      if (taken.has("night") || byz) return; taken.add("night");
      const m = basic(hex, op), geo = new THREE.PlaneGeometry(1, 1), dots = [];
      const panel = (w, h, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.scale.set(w, h, 1); o.position.set(x, y + h / 2, z); o.rotation.y = ry; group.add(o); if (stars) for (let i = 0; i < 5; i++) dots.push({ w, h, x, y, z, ry, i }); };
      for (const s of [-1, 1]) panel(14.88, 21.08, s * 15.5, 7.5, g.wallZ + 0.04, 0);
      for (const s of [-1, 1]) for (const z of [-14, 6, 24]) panel(6.72, 14.56, s * (g.W - 0.04), 7, z, s < 0 ? Math.PI / 2 : -Math.PI / 2);
      extras.push(() => geo.dispose());
      for (const d of dots) if (d.ry === 0) F.BL(0.5, 0.5, 0.2, d.x + ((d.i * 37) % 11 - 5) * 1.1, d.y + 4 + ((d.i * 53) % 13) * 1.2, g.wallZ + 0.1, d.i % 2 ? "#fff6c0" : "#ffffff");
    },
    /** The church's own two lights, a little lower and warmer (the room is not lit more, only less). */
    dim(k, hex) { if (lights?.hemi && !taken.has("dim")) { taken.add("dim"); lights.hemi.intensity *= k; lights.hemi.color.set(hex); if (lights.sun) lights.sun.intensity *= Math.max(0.5, k); } },
  };
  if (feastId) FEASTS[feastId](c);
  LOOKS[lookId](c);
  F.finish(); Pk.finish();
  const update = (t, dt) => { F.update(t, dt); Pk.update(t, dt); };
  const blocks = track ? [...F.seen, ...Pk.seen.map((b) => [b[0], b[1], b[2] + g.y0, b[3] + g.y0, b[4], b[5]])] : null;
  return {
    id: `${feastId ?? "-"}/${lookId}`, feast: feastId, style: lookId, group, update, blocks, geo: g,
    boxes: () => F.boxes() + Pk.boxes(), anims: F.anims.length + Pk.anims.length,
    dispose() { scene.remove(group); group.traverse((o) => { o.geometry?.dispose?.(); }); disc.dispose(); for (const m of mats.values()) m.dispose(); for (const f of extras) f(); },
  };
}
