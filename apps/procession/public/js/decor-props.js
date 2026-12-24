// Small voxel things the stage roadsides (decor-stages.js) and the banners (decor-banners.js) are made of. Each takes the kit
// (decor-kit.js) first. A person on the road is about 6 high; the road is 60 wide (lanes at x -20, 0, 20).
// Where things may stand (tests keep it: test/decor.test.js):
//   the tarmac |x| < 30.2         only flat patches (kit.F), or things 16 and more up in the air
//   the lamps' strip 33.2..36.0   (the street-lamp hazards stand there; their caps reach 32.7..36.3 at height 15)   nothing under 16
//   the verge 30.2..33.2 (low things) and everything past 36.4 is free.

export const ROAD_X = 30.2, LAMP_X0 = 33.2, LAMP_X1 = 36.0, CAP_X0 = 32.7, CAP_X1 = 36.3, OVERHEAD_Y = 16, VERGE_X = 31.7, BEHIND_X = 37.2;

import { ROAD_HOUSES, HOUSE_SCALE, housePalette } from "./town-houses.js";

export const SKIN = ["#f1c9a0", "#d9a074", "#a96f4a", "#7a4a2e", "#f6d5b5"];
export const HAIR = ["#3b2818", "#1d1612", "#7a4a22", "#c9953a", "#d8d0c4", "#8a3b1e"];
export const CLOTH = ["#d9403a", "#2e6fb5", "#e3a52a", "#3b9a5a", "#7b5ca8", "#e87a9a", "#f4efe2", "#e0742a"];

/** A pole from the ground, h high. */
export const pole = (k, x, z, h, hex = "#7a5430", w = 0.6) => k.S(w, h, w, x, 0, z, hex);

/** A person watching, facing +x or -x (`face`), 6.2 high. `wave`: one arm goes up and down. */
export function onlooker(k, x, z, { face = 1, shirt, skin, hair, wave = false, h = 0.9 } = {}) {
  shirt ??= k.pick(CLOTH); skin ??= k.pick(SKIN); hair ??= k.pick(HAIR);
  const s = h;
  k.S(2.2 * s, 2.1 * s, 1.1 * s, x, 0, z - 0.6 * s, "#3a3a46"); // legs, two blocks look like one with a dark seam below
  k.S(2.6 * s, 2.4 * s, 1.6 * s, x, 2.1 * s, z, shirt);
  k.S(1.9 * s, 1.8 * s, 1.8 * s, x, 4.5 * s, z, skin);
  k.S(2.0 * s, 0.7 * s, 1.9 * s, x, 6.0 * s, z, hair);
  k.S(0.4 * s, 0.4 * s, 0.2 * s, x + face * 0.4 * s, 5.2 * s, z + 0.1, "#2b2118"); // an eye, on the side facing the road
  if (wave) {
    const pv = k.G(x + face * 1.1 * s, 4.3 * s, z), ph = k.rnd() * 6;
    k.B(0.7 * s, 2.2 * s, 0.7 * s, 0, -2.2 * s, 0, skin, pv);
    pv.rotation.z = face * (Math.PI + 0.3); // up, leaning away from the road (an arm reaching over the tarmac would break the road rules)
    k.anim((t) => { pv.rotation.z = face * (Math.PI + 0.3 + 0.3 * Math.sin(t * 5 + ph)); });
    k.S(0.7 * s, 2.0 * s, 0.7 * s, x - face * 1.1 * s, 2.3 * s, z, shirt);
  } else { k.S(0.7 * s, 2.0 * s, 0.7 * s, x - face * 1.1 * s, 2.3 * s, z, shirt); k.S(0.7 * s, 2.0 * s, 0.7 * s, x + face * 1.1 * s, 2.3 * s, z, shirt); }
}

/** A house whose wall faces the road: centre x, depth `d` along z. `face` is -1 for a house on the left of the road (looking +x).
 * When his town houses are loaded (k.houses: town-houses.js), one of them stands there instead, in the same colors, its front
 * where this house's road-facing wall would be, no wider along the road than `room`. Returns where its wall facing the road is
 * (x) and how high it is. */
export function house(k, x, z, { face = 1, w = 11, d = 12, h = 12, wall = "#f0e6d2", roof = "#b5433b", door = "#7a4a2a", glass = "#bfe3ff", lit = false, boxes = false, chimney = true, room = HOUSE_ROOM } = {}) {
  const side = x < 0 ? -1 : 1, nearX = side * (Math.abs(x) - w / 2); // the wall nearest the road
  room = Math.min(room, 2 * Math.min(z + 1, TILE + 1 - z)); // (and inside its tile)
  const [lo, hi] = streetFree(k, side); room = Math.min(room, 2 * Math.min(z - lo, hi - z)); // (and out of the side streets)
  const fits = k.houses ? ROAD_HOUSES.map((n) => k.houses[n]).filter((m) => m && m.w * HOUSE_SCALE <= room) : [];
  if (fits.length) {
    const m = k.pick(fits), across = m.d * HOUSE_SCALE;
    const [, , high] = k.townHouse(m, nearX + side * (across / 2 + 0.2), z, { s: HOUSE_SCALE, pal: housePalette(m.palette, { wall, roof, door }), lit });
    return { wallX: nearX + side * 0.2, h: high * 0.62 };
  }
  houseBoxes(k, x, z, { face, w, d, h, wall, roof, door, glass, lit, boxes, chimney });
  return { wallX: nearX, h };
}
/** How wide (along the road) a town house may be: two to a tile (decor-stages.js houseRow). */
export const HOUSE_ROOM = 23.5;
const TILE = 48; // (decor-stages.js TILE_LEN: a tile's length along the road)
/** A row of houses down one side of a tile: his town houses two to a tile (they're his people's size), else the three boxy ones. */
export function houseRow(k, s, rows, opts) {
  const town = !!k.houses && ROAD_HOUSES.some((n) => k.houses[n]), [lo, hi] = streetFree(k, s);
  let spots = town ? [[12, rows[0][1]], [36, rows[2]?.[1] ?? rows[0][1]]] : rows;
  if (lo > 0 || hi < TILE) spots = town ? [[(lo + hi) / 2, rows[1]?.[1] ?? rows[0][1]]] // a side street: one house between them
    : [[lo + 6.5, rows[0][1]], [hi - 6.5, rows[2]?.[1] ?? rows[0][1]]];
  return spots.map(([z, h], i) => opts(z, h, i, town));
}
/** The stretch of this tile (z) clear of side streets on side `s` (streets.js): [from, to]. */
export function streetFree(k, s) {
  const st = (k.streets ?? []).filter((t) => t.side === s);
  return [st.some((t) => t.z0 < 1) ? Math.max(...st.filter((t) => t.z0 < 1).map((t) => t.z1)) + 0.5 : 0, st.some((t) => t.z1 > TILE - 1) ? Math.min(...st.filter((t) => t.z1 > TILE - 1).map((t) => t.z0)) - 0.5 : TILE];
}
/** Is z (give or take r) in a side street on side s? */
export const inStreetZ = (k, s, z, r = 1) => { const [lo, hi] = streetFree(k, s); return z - r < lo || z + r > hi; };

/** The stand-in house of boxes (until his town houses load). */
function houseBoxes(k, x, z, { face, w, d, h, wall, roof, door, glass, lit, boxes, chimney }) {
  const fx = x - face * w / 2; // the wall facing the road
  k.S(w, h, d, x, 0, z, wall);
  // gable roof, three steps
  for (let i = 0; i < 3; i++) k.S(w + 1.2 - i * (w * 0.28), 1.4, d + 1.4, x, h + i * 1.4, z, roof);
  if (chimney) k.S(1.6, 3.4, 1.6, x + face * w * 0.25, h + 1, z - d * 0.25, "#8a4a3a");
  k.S(0.5, 3.8, 2.4, fx - face * 0.2, 0, z + 0.0, door); // door
  k.S(0.7, 0.4, 3.0, fx - face * 0.3, 3.8, z, "#d9c9a8");
  for (const wy of [h * 0.55]) for (const wz of [-d * 0.28, d * 0.28]) {
    (lit ? k.L : k.S)(0.4, 2.4, 2.4, fx - face * 0.1, wy, z + wz, lit ? "#ffd070" : glass);
    k.S(0.6, 0.35, 3.0, fx - face * 0.3, wy - 0.4, z + wz, "#d9c9a8");
    if (boxes) { k.S(1.0, 0.9, 3.0, fx - face * 0.8, wy - 1.3, z + wz, "#7a4a2a"); for (let i = -1; i <= 1; i++) k.S(0.5, 0.6, 0.6, fx - face * 0.8, wy - 0.4, z + wz + i, k.pick(["#e8527a", "#ffd24c", "#ffffff", "#e8527a"])); }
  }
}

/** A tree: trunk and two round-ish blocks of leaves. */
export function tree(k, x, z, { h = 9, leaf = "#3d8742", leaf2 = "#4c9c50", trunk = "#6b4426" } = {}) {
  k.S(1.6, h * 0.45, 1.6, x, 0, z, trunk);
  k.S(h * 0.7, h * 0.4, h * 0.7, x, h * 0.4, z, leaf);
  k.S(h * 0.48, h * 0.3, h * 0.48, x, h * 0.72, z, leaf2);
}

/** A string of pennants hung from (x0, y, z) to (x1, y, z), sagging a little. `colors`: the flags in turn. Cord and flags only, nothing below `y - sag - 1.4`. */
export function bunting(k, x0, x1, y, z, colors, { sag = 1.2, step = 2.2, flagH = 1.4, cord = "#fff5db" } = {}) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / step)), dx = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + dx * (i + 0.5), u = (i + 0.5) / n, yy = y - sag * 4 * u * (1 - u);
    k.S(Math.abs(dx) + 0.05, 0.22, 0.22, cx, yy, z, cord);
    const c = colors[i % colors.length];
    k.S(1.5, flagH * 0.4, 0.2, cx, yy - flagH * 0.4, z, c); k.S(1.0, flagH * 0.35, 0.2, cx, yy - flagH * 0.75, z, c); k.S(0.5, flagH * 0.3, 0.2, cx, yy - flagH, z, c);
  }
}

/** A hanging paper or glass lantern (self-lit body) on a short cord from (x, y, z). */
export function lantern(k, x, y, z, hex = "#ffd070", { size = 1.4, cap = "#7a5a2a", cord = 1.2 } = {}) {
  k.S(0.14, cord, 0.14, x, y - cord, z, "#5a4a3a");
  k.S(size * 0.8, size * 0.28, size * 0.8, x, y - cord - 0.28 * size, z, cap);
  k.L(size, size * 1.1, size, x, y - cord - size * 1.38, z, hex);
  k.S(size * 0.8, size * 0.28, size * 0.8, x, y - cord - size * 1.66, z, cap);
}

/** An eight-ray star (flat, facing along z), centre x, y. */
export function star(k, x, y, z, s, hex, { glow = false, core = "#fff7c0" } = {}) {
  const f = glow ? k.L : k.S;
  f(s * 0.34, s, 0.5, x, y - s / 2, z, hex); f(s, s * 0.34, 0.5, x, y - s * 0.17, z, hex);
  f(s * 0.22, s * 0.8, 0.45, x, y - s * 0.4, z, hex); f(s * 0.8, s * 0.22, 0.45, x, y - s * 0.11, z, hex);
  f(s * 0.4, s * 0.4, 0.6, x, y - s * 0.2, z, core);
}

/** A little boat on the water (or on poles): hull, mast and sail. */
export function boat(k, x, y, z, { hull = "#7a4a2a", trim = "#e3d3a8", sail = "#f4efe2", len = 9, mast = true, along = "z" } = {}) {
  const a = along === "z" ? [2.8, 1.4, len] : [len, 1.4, 2.8];
  k.S(a[0], a[1], a[2], x, y, z, hull);
  k.S(a[0] + 0.3, 0.3, a[2] * 0.8, x, y + a[1], z, trim);
  if (along === "z") { k.S(2.0, 1.0, 2.0, x, y + 1.4, z - len / 2 - 0.4, hull); k.S(1.4, 0.8, 1.4, x, y + 1.4, z + len / 2 + 0.4, hull); }
  if (mast) { k.S(0.3, 6.5, 0.3, x, y + 1.4, z, "#5a3a22"); k.S(0.2, 4.4, 3.4, x + 0.3, y + 2.2, z, sail); k.S(0.2, 1.8, 2.0, x + 0.3, y + 4.0, z - 0.6, sail); }
}

/** A flag on a staff: fixed pole, a cloth that waves (a real, thin block). `h` the height of the top. */
export function flagPole(k, x, z, h, cloth, trim = "#f0c246", { w = 3.6, ch = 2.2, dir = 1 } = {}) {
  k.S(0.4, h, 0.4, x, 0, z, "#8a6a3a");
  k.S(0.7, 0.7, 0.7, x, h, z, trim);
  const pv = k.G(x, h - ch - 0.2, z), cl = k.B(0.2, ch, w, 0, 0, dir * w / 2, cloth, pv), ph = k.rnd() * 6;
  k.S(0.25, 0.3, 0.25, x, h - 0.2, z, trim);
  k.anim((t) => { pv.rotation.y = 0.12 * Math.sin(t * 3 + ph); });
  return cl;
}

/** A pot or box of flowers: `colors` are the blooms. */
export function flowerBox(k, x, y, z, w, d, colors, { box = "#7a4a2a", leaf = "#3d8742" } = {}) {
  k.S(w, 1.0, d, x, y, z, box); k.S(w - 0.2, 0.5, d - 0.2, x, y + 1.0, z, leaf);
  const n = Math.max(2, Math.round(Math.max(w, d) / 0.9));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n - 0.5, px = w > d ? x + t * (w - 0.6) : x, pz = w > d ? z : z + t * (d - 0.6);
    k.S(0.65, 0.65, 0.65, px, y + 1.3 + (i % 2) * 0.3, pz, colors[i % colors.length]);
  }
}
