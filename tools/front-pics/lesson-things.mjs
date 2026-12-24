// The things Fractions and Maps ask about that the voxel library didn't have. Same kind of pieces as things.mjs:
// [x, y(up), z(front), color], no side longer than 64.
import { Grid } from "./things.mjs";

const make = (f) => () => { const g = new Grid(); f(g); return g.cells(); };
const disc = (g, y, r, c, cx = 0, cz = 0) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) if (Math.hypot(x, z) <= r + 0.2) g.put(cx + x, y, cz + z, typeof c === "function" ? c(x, z) : c); };
const speck = (x, y, z = 0) => ((x * 73 + y * 151 + z * 37) % 11 + 11) % 11; // the same crumbs every time
const seg = (px, py, ax, ay, bx, by) => { const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)); };
const A = {};

/** Three by four squares, half out of its red wrapper and gold foil. */
A["chocolate-bar"] = make((g) => {
  g.flat(38, 58, 7, (x, y, z) => {
    if (y < 24 + (x % 6 < 3 ? 1 : 0)) return null;
    const a = x % 13, b = (y - 6) % 13; if (a === 12 || b === 12) return z < 5 ? "#4a2715" : null;
    return z === 6 ? (a < 2 || b > 9 ? "#8f5a36" : a > 9 || b < 2 ? "#55301c" : a > 3 && a < 8 && b > 3 && b < 8 ? "#7d4b2b" : "#6f4126") : "#5e3520";
  });
  g.flat(40, 29, 9, (x, y, z) => y > 23 + (x % 8 < 4 ? x % 4 : 4 - (x % 4)) ? null : y > 20 ? (x % 3 ? "#ffdc7a" : "#e2a818") : z < 8 ? "#b8322c" : y > 7 && y < 15 && x > 5 && x < 34 ? "#fbf6ea" : y === 6 || y === 16 ? "#ffc93c" : x < 2 ? "#f07a6e" : "#e0453c", -1);
});
/** A tray of twelve brownies, one with a nut on it. */
A.brownies = make((g) => {
  g.box(0, 0, 0, 60, 2, 44, "#8a97a5");
  g.box(0, 2, 0, 60, 7, 44, (x, y, z) => (x < 2 || x > 57 || z < 2 || z > 41 ? (y === 6 ? "#d6dee6" : "#a9b5c0") : null));
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) g.box(3 + c * 14, 2, 3 + r * 13, 12, 13, 12, (x, y, z) => ((x === 0 || x === 11) && (z === 0 || z === 11) ? null : y === 12 ? (speck(x + c * 5, z + r * 3) < 2 ? "#a86f45" : speck(x, z, c) > 8 ? "#5a321d" : "#7a4729") : y > 9 ? "#6b3d23" : speck(x + c, y, z) < 2 ? "#5a321d" : "#4c2a18"));
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) if ((c + r) % 2 === 0) g.box(8 + c * 14, 15, 7 + r * 13, 3, 2, 3, (x, y) => (y ? "#f0cf9a" : "#d9ab6b"));
});
/** A slice of strawberry layer cake, its point to the left. */
A["cake-slice"] = make((g) => {
  for (let x = 0; x < 50; x++) {
    const d = 2 + x * 0.32;
    for (let z = Math.round(-d); z <= d; z++) for (let y = 0; y < 34; y++) {
      const back = x > 45, top = y > 29;
      g.put(x, y, z, back || top ? (y > 31 && x < 46 ? "#ffe3ec" : "#f8b3cc") : y > 13 && y < 17 ? (speck(x, y) < 4 ? "#e0453c" : "#fff3f0") : speck(x, y, z) < 2 ? "#e9b65f" : y < 2 ? "#d99a45" : "#ffdc8a");
    }
  }
  for (const x of [22, 32, 42]) for (const s of [-1, 1]) for (let y = 0; y < 3; y++) disc(g, 34 + y, 2.4 - y * 0.8, "#ffffff", x, Math.round(s * (x * 0.32 - 2)));
  for (let y = 0; y < 11; y++) disc(g, 34 + y, y < 3 ? 3 + y : 5.6 * Math.sqrt(1 - (y - 2.5) / 9), (x, z) => (speck(x, y, z) === 3 ? "#ffdc7a" : x < -2 ? "#f07a6e" : "#e0453c"), 36, 0);
  disc(g, 45, 3, "#3fa35a", 36, 0); g.put(36, 46, 0, "#2f8146");
});
/** Bread, lettuce, tomato, cheese and ham, with an olive on a pick. */
A.sandwich = make((g) => {
  const slice = (y0, h, top) => g.box(0, y0, 0, 48, h, 36, (x, y, z) => { const e = Math.min(x, 47 - x) + Math.min(z, 35 - z); if (e < 3) return null; const crust = x < 2 || x > 45 || z < 2 || z > 33; return crust ? (y === h - 1 && top ? "#d08a45" : "#b97434") : top && y === h - 1 ? (speck(x, z) < 1 ? "#fff3d6" : "#e3a55c") : "#f6dfb0"; });
  const layer = (y0, h, c, o, f = () => true) => g.box(-o, y0, -o, 48 + o * 2, h, 36 + o * 2, (x, y, z) => (f(x, y, z) ? (typeof c === "function" ? c(x, y, z) : c) : null));
  slice(0, 8, false);
  layer(8, 3, (x, y) => (y ? "#f3a0a8" : "#e57f8b"), 0);
  layer(11, 2, "#ffc93c", 1, (x, y, z) => y || (x + z) % 13 < 7);
  layer(13, 3, (x, y) => (y === 1 ? "#f07a6e" : "#e0453c"), 0, (x) => x % 16 > 1);
  layer(16, 3, (x, y, z) => ((x + z) % 5 < 2 ? "#8ad89c" : "#58b96d"), 2, (x, y, z) => y !== ((x + z) >> 2) % 3);
  slice(19, 9, true);
  g.box(23, 28, 17, 2, 16, 2, "#e9c48c");
  for (let y = 0; y < 8; y++) disc(g, 32 + y, 4 * Math.sqrt(1 - ((y - 3.5) / 4.6) ** 2) + 0.4, (x) => (x < -1 ? "#a8bf5a" : "#86a03c"), 24, 18);
  g.box(23, 40, 17, 2, 3, 2, "#e0453c");
});
/** Oats and chocolate chips, one end still in its green wrapper. */
A["granola-bar"] = make((g) => {
  g.box(0, 0, 0, 44, 15, 20, (x, y, z) => { const lump = speck(x >> 1, y >> 1, z >> 1), edge = (y > 13 || z > 18) && lump < 4; return edge ? null : lump === 5 ? "#5a321d" : lump === 7 ? "#c0392f" : lump < 3 ? "#f0cf9a" : lump < 6 ? "#d9a35c" : "#c48a42"; });
  g.box(34, -1, -1, 24, 17, 22, (x, y, z) => { const tear = 2 + ((y + z) % 5); if (x < tear) return null; if (x > 20 && (y < 5 || y > 11)) return null; return x < tear + 2 ? "#d6dee6" : x > 20 ? (z % 3 ? "#6cc284" : "#2f8146") : y > 5 && y < 11 && z === 21 ? "#fbf6ea" : y === 16 ? "#6cc284" : "#3fa35a"; });
});
/** A pink bow with two long tails. */
A.ribbon = make((g) => {
  for (const s of [-1, 1]) {
    for (let y = 0; y < 30; y++) for (let w = 0; w < 9; w++) { if (y < 4 && Math.abs(w - 4) < 4 - y) continue; g.box(Math.round(s * (4 + (30 - y) * 0.5) + (w - 4)), y, 0, 1, 1, 4, w < 2 ? "#f8b3cc" : w > 6 ? "#d06a92" : "#f08bb0"); }
    for (let x = 2; x < 30; x++) { const h = 4 + Math.sin(Math.min(1, x / 24) * 1.7) * 10; for (let y = -Math.round(h); y <= h; y++) {
      if (x > 27 && Math.abs(y) > h - 3) continue;
      const hole = x > 11 && x < 25 && Math.abs(y) < (x - 10) * 0.42 && Math.abs(y) < 5, deep = 4 + Math.round(Math.sin(x / 30 * 3.14) * 4);
      for (let z = -deep; z <= deep; z++) { if (hole && z > -2) continue; g.put(s * x, 34 + y, z, hole ? "#b9527b" : y > h - 3 ? "#ffd0e0" : y < -h + 3 ? "#d06a92" : (x + 40) % 9 === 0 && Math.abs(y) < h * 0.7 ? "#e07aa2" : "#f08bb0"); }
    } }
  }
  g.box(-5, 28, -6, 11, 13, 14, (x, y) => (y > 10 ? "#ffd0e0" : x > 8 || y < 2 ? "#c95c86" : "#e67aa4"));
});
/** A tall glass of strawberry smoothie with a striped straw. */
A.smoothie = make((g) => {
  for (let y = 0; y < 44; y++) { const r = 10 + y * 0.13; disc(g, y, r, (x, z) => { const e = Math.hypot(x, z) > r - 1.2; if (y < 3) return e ? "#cfe9f7" : "#e6f5fc"; if (y > 38) return e ? "#dff2fb" : null; return x < -r * 0.45 && x > -r * 0.7 && z > 0 ? "#ffe3ec" : y > 36 ? (speck(x, z) < 3 ? "#ffffff" : "#ffc4d6") : speck(x, y, z) === 2 ? "#e0527a" : e && x > r * 0.5 ? "#e67aa4" : "#f595b8"; }); }
  for (let y = 30; y < 64; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) g.put(4 + Math.round((y - 30) * 0.22) + x, y, -2 + z, Math.floor(y / 4) % 2 ? "#ffffff" : "#e0453c");
  for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) { const r = Math.hypot(x, y); if (r < 7.4) for (let z = 0; z < 3; z++) g.put(-12 + x, 43 + y, 3 + z, r > 6 ? "#f08a2c" : r > 5 ? "#fff3d6" : Math.min(Math.abs(x), Math.abs(y), Math.abs(Math.abs(x) - Math.abs(y))) < 0.6 ? "#ffe0a8" : "#ffb347"); }
});
/** An open book with lines of writing, a picture and a red ribbon. */
A["open-book"] = make((g) => {
  for (const s of [-1, 1]) for (let x = 0; x < 30; x++) { const z = Math.round(Math.sin((x / 29) * 2.6) * 4); for (let y = 0; y < 40; y++) {
    g.box(s * x, y, z - 5, 1, 1, 2, "#1d7fe0"); if (x > 27 || y < 2 || y > 37) continue;
    const line = (36 - y) % 5, text = x > 3 && x < 25 && y > 5 && y < 35 && line < 2, pic = s > 0 && y > 20 && x > 4 && x < 24 && y < 34;
    for (let k = -3; k <= 1; k++) g.put(s * x, y, z + k, k < 1 ? (k % 2 ? "#e2d8c2" : "#fbf6ea") : x < 2 ? "#e2d8c2" : pic ? (y < 25 + Math.sin(x / 3) * 2 ? "#58b96d" : Math.hypot(x - 19, y - 30) < 2.6 ? "#ffc93c" : "#a9dcf7") : text && (x * s + y * 3 + 90) % 8 > 1 ? "#7c8794" : "#fffdf6");
  } }
  g.box(-1, -5, 0, 2, 42, 2, (x, y) => (y < 2 && x ? null : "#e0453c"));
});
/** Three library books lying in a stack, one leaning on them. */
A["book-stack"] = make((g) => {
  const book = (x0, y0, w, d, h, [a, b]) => g.box(x0, y0, 0, w, h, d, (x, y, z) => { const cover = y < 2 || y >= h - 2 || x < 2; return cover ? (x < 2 && (y === 3 || y === h - 4) ? "#ffc93c" : z === d - 1 && x > 1 ? b : y === h - 1 ? a : b) : x > w - 3 || z > d - 3 ? (x > w - 2 || z > d - 2 ? null : y % 2 ? "#fbf6ea" : "#e2d8c2") : "#fbf6ea"; });
  book(0, 0, 44, 32, 10, ["#4b9df0", "#1d7fe0"]); book(4, 10, 40, 30, 9, ["#f07a6e", "#e0453c"]); book(1, 19, 38, 30, 11, ["#6cc284", "#3fa35a"]);
  for (let y = 0; y < 40; y++) for (let t = 0; t < 8; t++) for (let z = 3; z < 29; z++) { const x = 56 - Math.round(y * 0.26) + t, cover = t < 2 || t > 5; if (!cover && (y < 1 || y > 38 || z > 27)) continue; g.put(x, y, z, cover ? ((y === 5 || y === 34) ? "#ffc93c" : t > 5 ? "#8a4ab0" : "#a873cb") : y % 2 ? "#fbf6ea" : "#e2d8c2"); }
});
/** A dog's bone. */
A.bone = make((g) => {
  g.flat(60, 44, 10, (x, y, z) => {
    const d = Math.min(seg(x, y, 14, 12, 46, 32) - 5.5, ...[[8, 14], [15, 6], [45, 38], [52, 30]].map(([a, b]) => Math.hypot(x - a, y - b) - 7)), round = z === 0 || z === 9 ? 2 : z === 1 || z === 8 ? 1 : 0;
    return d > -round ? null : d > -1.6 ? "#c9b48a" : z > 7 && d > -3 ? "#e6d6b2" : speck(x, y) === 4 && z === 9 ? "#f1e6cf" : (y - x * 0.62 > 6) ? "#ffffff" : "#fbf3e0";
  });
});
/** Two dice, red and white. */
A.dice = make((g) => {
  const pips = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 5: [[-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]], 4: [[-1, -1], [-1, 1], [1, -1], [1, 1]] };
  const die = (x0, y0, z0, N, [a, b, d], dot, front, top, side) => { const m = (N - 1) / 2, on = (n, u, v) => pips[n].some(([p, q]) => Math.hypot(u - m - p * N * 0.27, v - m - q * N * 0.27) < N * 0.105);
    g.box(x0, y0, z0, N, N, N, (x, y, z) => { const e = [x, y, z].filter((k) => k === 0 || k === N - 1).length, near = [x, y, z].filter((k) => k < 2 || k > N - 3).length; if (e > 1 && near > 2 || e > 2) return null; return z === N - 1 && on(front, x, y) || y === N - 1 && on(top, x, z) || x === N - 1 && on(side, z, y) || x === 0 && on(side, z, y) ? dot : e > 1 ? b : y === N - 1 ? b : x === N - 1 ? d : a; }); };
  die(0, 0, 0, 28, ["#e0453c", "#f07a6e", "#b8322c"], "#ffffff", 5, 3, 6); die(33, 0, 8, 24, ["#fbf6ea", "#ffffff", "#e2d8c2"], "#183153", 2, 4, 1);
});
/** A magnifying glass, its handle down to the right. */
A["magnifying-glass"] = make((g) => {
  g.flat(58, 60, 8, (x, y, z) => {
    const r = Math.hypot(x - 22, y - 38), h = seg(x, y, 37, 21, 52, 5);
    if (r <= 21 && r > 16.5) return z < 1 && r > 20 ? null : z > 6 ? (y - x > 18 ? "#ffdc7a" : r > 19.6 ? "#e2a818" : "#ffc93c") : "#e2a818";
    if (r <= 16.5) return z < 3 || z > 4 ? null : Math.abs(x - y + 24) < 2.5 && r < 13 && x < 23 || Math.abs(x - y + 31) < 1.2 && r < 13 ? "#ffffff" : r > 14 ? "#8fcdf0" : "#c4e8fa";
    if (h < 4.4) return x < 40 ? (z > 5 ? "#d6dee6" : "#94a1ae") : z > 6 && h > 3 ? "#5a341c" : y > 24 - (x - 34) + 1.5 ? "#a56c40" : "#7a4a28";
    return null;
  });
});
/** Two footprints walking up. */
A.footprints = make((g) => {
  const foot = (x0, y0, s, [a, b, d]) => g.flat(26, 40, 5, (px, py, z) => { const x = s > 0 ? px : 25 - px, y = py;
    const sole = Math.min(Math.hypot((x - 12) / 0.95, y - 7) - 6.5, seg(x, y, 12, 8, 14, 20) - 5, Math.hypot(x - 14, (y - 22) / 0.95) - 8);
    const toes = Math.min(...[[8, 33.5, 3.6], [14.5, 34.5, 2.7], [19.2, 32.4, 2.4], [22.4, 28.6, 2.1]].map(([a1, b1, r]) => Math.hypot(x - a1, y - b1) - r)), k = Math.min(sole, toes);
    return k > 0 ? null : z < 4 ? d : k > -1.2 ? b : a; }).m;
  const at = (x0, y0, s, t) => { const h = new Grid(); const keep = g.m; g.m = h.m; foot(0, 0, s, t); g.m = keep; for (const [k, c] of h.m) { const [x, y, z] = k.split(",").map(Number); g.put(x + x0, y + y0, z, c); } };
  at(0, 0, -1, ["#1d7fe0", "#4b9df0", "#1767bb"]); at(28, 18, 1, ["#1d7fe0", "#4b9df0", "#1767bb"]);
});
/** A round red map pin with a white eye, standing on its point. */
A["map-pin"] = make((g) => {
  for (let y = 0; y < 50; y++) { const r = y < 24 ? 0.8 + (y / 24) ** 0.8 * 13.4 : 16 * Math.sqrt(Math.max(0, 1 - ((y - 33) / 16.6) ** 2)); disc(g, y, y < 24 ? Math.min(r, 14.4) : r, (x, z) => { const e = Math.hypot(x, y - 33); return z > 0 && e < 6.6 ? (e > 5.4 ? "#e2d8c2" : "#ffffff") : x < -r * 0.45 && z > 0 && y > 26 ? "#f07a6e" : x > r * 0.55 ? "#b8322c" : "#e0453c"; }); }
});

export const LESSON_THINGS = A;
