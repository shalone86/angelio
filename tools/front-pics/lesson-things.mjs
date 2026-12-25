// The things Fractions, Maps, Measure, Doubles and Grammar ask about that the voxel library didn't have. Same kind of pieces as things.mjs:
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

// ───────── Measure and Doubles ─────────
const ball = (g, cx, cy, cz, rx, ry, rz, c) => { for (let x = -Math.ceil(rx); x <= rx; x++) for (let y = -Math.ceil(ry); y <= ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 + (z / (rz + 0.3)) ** 2 <= 1) { const k = typeof c === "function" ? c(x, y, z) : c; if (k) g.put(cx + x, cy + y, cz + z, k); } };
/** A pineapple with a crown of leaves. */
A.pineapple = make((g) => {
  ball(g, 0, 18, 0, 13, 18, 13, (x, y, z) => { const a = Math.round((Math.atan2(x, z) + 4) * 6); return (a + y + 40) % 6 === 0 || (a - y + 80) % 6 === 0 ? "#b9742a" : (a + y + 40) % 6 === 3 && (a - y + 80) % 6 === 3 ? "#fff0a8" : x < -5 ? "#ffdc7a" : "#f6b52c"; });
  for (let k = 0; k < 11; k++) { const a = k * 2.4, far = 2 + (k % 3) * 4.5, tall = 24 - (k % 3) * 5; for (let t = 0; t < tall; t++) { const r = 2 + far * (t / tall) ** 1.6, w = t > tall - 4 ? 0 : 1; for (let i = -w; i <= w; i++) for (let j = 0; j < 2; j++) g.put(Math.round(Math.cos(a) * r + Math.sin(a) * i), 34 + t, Math.round(Math.sin(a) * r - Math.cos(a) * i) + j, k % 3 === 0 ? "#6cc284" : i < 0 ? "#2f8146" : "#3fa35a"); } }
});
/** A ladybug seen from the side and a little above. */
A.ladybug = make((g) => {
  const spots = [[-7, 7], [6, 8], [-12, -4], [1, -7], [12, -3], [-3, 1]];
  ball(g, 0, 5, 0, 19, 17, 15, (x, y, z) => (y < 0 ? null : y < 2 ? "#2a2a33" : Math.abs(z) < 1 && y > 8 ? "#2a2a33" : spots.some(([a, b], i) => Math.hypot(x - a, (i % 2 ? z : z) - (b > 0 ? b : b - 2)) < 3.4 && y > 3) ? "#2a2a33" : x < -6 && y > 11 ? "#f07a6e" : z < -8 ? "#b8322c" : "#e0453c"));
  ball(g, 20, 9, 0, 8, 8, 9, (x, y, z) => (z > 4 && z < 8 && x > 2 && y > 0 ? "#ffffff" : z < -4 && x > 3 && y > 0 ? "#ffffff" : "#2a2a33"));
  for (const z of [-4, 4]) for (let t = 0; t < 9; t++) g.box(22 + Math.round(t * 0.7), 15 + t, z, 2, 1, 2, t > 6 ? "#e0453c" : "#2a2a33");
  for (const x of [-11, 0, 11]) for (const s of [-1, 1]) for (let t = 0; t < 6; t++) g.box(x - 1, 5 - t, s * (12 + t) - 1, 3, 1, 3, "#2a2a33");
});
/** A blue couch with two cushions and a gold pillow. */
A.couch = make((g) => {
  const soft = (x0, y0, z0, w, h, d, [a, b, c]) => g.box(x0, y0, z0, w, h, d, (x, y, z) => ((x === 0 || x === w - 1) + (y === h - 1) + (z === d - 1 || z === 0) > 1 ? null : y === h - 1 ? b : z === d - 1 ? (x < 2 || y < 1 ? c : a) : c));
  const B = ["#1d7fe0", "#4b9df0", "#1767bb"], L = ["#4b9df0", "#7db9f5", "#1d7fe0"];
  for (const x of [3, 56]) for (const z of [3, 21]) g.box(x, 0, z, 4, 5, 4, "#7a4a28");
  soft(0, 5, 0, 63, 9, 28, B); soft(5, 14, 0, 53, 23, 9, B); soft(0, 14, 0, 9, 14, 28, B); soft(54, 14, 0, 9, 14, 28, B);
  soft(9, 14, 8, 23, 7, 20, L); soft(32, 14, 8, 22, 7, 20, L);
  g.box(12, 21, 9, 14, 13, 5, (x, y, z) => ((x === 0 || x === 13) && (y === 0 || y === 12) ? null : (x + y) % 7 === 0 && z === 4 ? "#fff0a8" : z === 4 ? "#ffc93c" : "#e2a818"));
});
/** A little gray mouse with round ears and a long pink tail. */
A.mouse = make((g) => {
  const [a, b, d] = ["#a9b1bb", "#c6ccd4", "#87909b"];
  ball(g, 0, 13, 0, 17, 13, 12, (x, y, z) => (y < -9 ? b : z < -7 ? d : x < -4 && y > 6 ? b : a));
  ball(g, 17, 17, 0, 11, 9, 9, (x, y, z) => (z > 5 && x > 0 && x < 4 && y > 0 && y < 4 || z < -5 && x > 0 && x < 4 && y > 0 && y < 4 ? "#1f2329" : y < -4 ? b : a));
  ball(g, 28, 16, 0, 2, 2, 2, "#f08bb0");
  for (const z of [-7, 7]) ball(g, 12, 28, z, 2, 7, 6, (x, y, q) => (x > 0 && Math.hypot(y, q) < 4.4 ? "#f8b3cc" : a));
  for (const x of [-9, 8]) for (const z of [-7, 5]) g.box(x, 0, z, 6, 3, 4, "#f8b3cc");
  for (let t = 0; t < 22; t++) g.box(-17 - Math.round(t * 0.7), 7 + Math.round(Math.sin(t / 5) * 4 + t * 0.35), -1, 2, 2, 2, t % 5 === 4 ? "#d06a92" : "#f08bb0");
  for (const s of [-1, 1]) for (let t = 0; t < 6; t++) g.put(26, 15 + (t >> 1), s * (4 + t), "#59626d");
});
/** A shopping cart with a loaf, a carton and an apple in it. */
A["shopping-cart"] = make((g) => {
  const wire = ["#d6dee6", "#a9b5c0"];
  for (let y = 0; y < 20; y++) { const o = Math.round((19 - y) * 0.28), x0 = o, w = 44 - o * 2, d = 26 - Math.round(o * 0.8); g.box(x0, 18 + y, Math.round(o * 0.4), w, 1, d, (x, _, z) => { const side = x === 0 || x === w - 1 || z === 0 || z === d - 1; if (!side) return y === 0 ? wire[1] : null; return y > 17 ? "#e0453c" : y % 5 === 0 || (x + (x === 0 || x === w - 1 ? z : 0)) % 5 === 0 ? wire[z === d - 1 ? 0 : 1] : null; }); }
  g.box(6, 8, 4, 36, 2, 2, wire[1]); g.box(6, 8, 19, 36, 2, 2, wire[0]); for (const z of [4, 19]) for (let t = 0; t < 10; t++) g.box(38 + Math.round(t * 0.3), 8 + t, z, 2, 1, 2, wire[0]);
  for (const x of [6, 38]) for (const z of [4, 19]) { g.flat(8, 8, 2, (u, v) => (Math.hypot(u - 3.5, v - 3.5) < 4.2 ? (Math.hypot(u - 3.5, v - 3.5) < 1.6 ? "#d6dee6" : "#2a3340") : null)); }
  for (const [k, c] of [...g.m]) { const [x, y, z] = k.split(",").map(Number); if (y < 8 && z < 2 && x < 8) { g.m.delete(k); for (const a of [4, 38]) for (const q of [3, 20]) g.put(a + x, y, q + z, c); } }
  for (let t = 0; t < 12; t++) for (const z of [2, 22]) g.box(-Math.round(t * 0.8), 37 + Math.round(t * 0.6), z, 2, 2, 2, wire[0]); g.box(-11, 43, 0, 4, 4, 26, (x, y) => (y > 2 ? "#f07a6e" : "#e0453c"));
  g.box(5, 24, 4, 12, 26, 12, (x, y, z) => (y > 21 && (z < y - 21 || z > 32 - y) ? null : y > 6 && y < 13 ? "#1d7fe0" : z > 10 ? "#ffffff" : "#e2d8c2"));
  ball(g, 27, 38, 11, 9, 7, 6, (x, y) => ((x + 30) % 6 === 0 && y > 2 ? "#ffe0a8" : y > 2 ? "#d9973f" : "#b97434")); ball(g, 37, 40, 17, 5, 5, 5, (x, y) => (x < -1 && y > 0 ? "#f07a6e" : "#e0453c")); g.box(37, 45, 17, 1, 3, 1, "#5a341c");
});
/** A big blue paper clip. */
A.paperclip = make((g) => {
  const S1 = [[6, 14, 6, 46], [30, 8, 30, 50], [13, 14, 13, 42], [24, 20, 24, 44]], arcs = [[18, 50, 12, 1], [18, 14, 12, -1], [18.5, 42, 5.5, 1]];
  g.flat(38, 64, 5, (x, y, z) => { let d = Math.min(seg(x, y, 6, 14, 6, 50), seg(x, y, 30, 14, 30, 50), seg(x, y, 24, 20, 24, 42), seg(x, y, 13, 22, 13, 42)); for (const [cx, cy, r, up] of [arcs[0], arcs[2]]) if ((y - cy) * up >= 0) d = Math.min(d, Math.abs(Math.hypot(x - cx, y - cy) - r)); if (y <= 14) d = Math.min(d, Math.abs(Math.hypot(x - 18, y - 14) - 12)); return d > 2.3 || (d > 1.4 && (z === 0 || z === 4)) ? null : z > 3 ? "#7db9f5" : d > 1.4 ? "#1767bb" : "#1d7fe0"; });
});
/** A wrapped candy, red and white. */
A.candy = make((g) => {
  ball(g, 0, 15, 0, 13, 13, 9, (x, y, z) => { const a = (Math.atan2(y, x) + Math.hypot(x, y) * 0.13 + 6.3) * 1.2732; return Math.floor(a) % 2 ? "#ffffff" : x < -3 && y > 3 ? "#f07a6e" : "#e0453c"; });
  for (const s of [-1, 1]) for (let t = 0; t < 14; t++) { const h = 2 + t * 0.75; for (let y = -Math.round(h); y <= h; y++) { if (t > 11 && (y + 40) % 4 < 2) continue; const z = (y + 40) % 4 < 2 ? 1 : 0; for (let k = 0; k < 3; k++) g.put(s * (13 + t), 15 + y, z + k - 1, (y + 40) % 6 < 3 ? "#f8b3cc" : "#ffe3ec"); } }
});
/** A red alarm clock with two bells, at 7 o'clock. */
A["alarm-clock"] = make((g) => {
  for (const s of [-1, 1]) for (let t = 0; t < 9; t++) g.box(22 + s * (12 + Math.round(t * 0.6)) - 2, 9 - t, 3, 4, 1, 5, "#7c8794");
  g.flat(45, 45, 12, (x, y, z) => { const u = x - 22, v = y - 22, r = Math.hypot(u, v); if (r > 21.6) return null; if (r > 17) return z > 9 && r > 20.4 ? null : z > 9 ? (u + v < -8 ? "#b8322c" : v > 8 && u < 4 ? "#f07a6e" : "#e0453c") : "#b8322c"; if (z > 9) return null; if (z < 9) return "#e2d8c2";
    const a = Math.atan2(u, v), k = Math.round(a / 0.5236) * 0.5236; if (seg(u, v, 0, 0, 0, 12) < 1.1) return "#183153"; if (seg(u, v, 0, 0, -4, -7) < 1.5) return "#183153"; if (r < 2.4) return "#e0453c"; return Math.hypot(u - Math.sin(k) * 14, v - Math.cos(k) * 14) < 1.2 ? "#1d7fe0" : "#fffdf6"; });
  const up = [...g.m]; g.m.clear(); for (const [k, c] of up) { const [x, y, z] = k.split(",").map(Number); g.put(x, c === "#7c8794" ? y : y + 5, z, c); }
  for (const s of [-1, 1]) { ball(g, 22 + s * 13, 47, 6, 9, 7, 6, (x, y) => (y < -1 ? null : y > 4 ? "#fff0a8" : x < -2 ? "#ffdc7a" : "#ffc93c")); g.box(22 + s * 13 - 1, 54, 5, 3, 3, 3, "#e2a818"); }
  g.box(21, 48, 5, 3, 8, 3, "#7c8794"); g.box(18, 55, 4, 9, 4, 5, "#94a1ae");
});
/** A stopwatch, a slice of its minute already gone. */
A.stopwatch = make((g) => {
  g.flat(46, 60, 9, (x, y, z) => { const u = x - 23, v = y - 22, r = Math.hypot(u, v), a = Math.atan2(u, v);
    if (r <= 22) { if (r > 18) return z > 7 && r > 21 ? null : v > 6 && u < 6 ? "#7db9f5" : "#1d7fe0"; if (z > 7) return null; if (seg(u, v, 0, 0, 10, 8) < 1.2) return "#e0453c"; if (r < 2.4) return "#183153"; if (a > 0 && a < 0.9 && r < 15) return "#ffdc7a"; const k = Math.round(a / 0.5236) * 0.5236; return r > 13 && Math.hypot(u - Math.sin(k) * 15, v - Math.cos(k) * 15) < 1.1 ? "#183153" : "#fffdf6"; }
    if (Math.abs(u) < 4 && y > 42 && y < 50) return z > 1 && z < 7 ? "#94a1ae" : null; if (Math.abs(u) < 7.5 && y >= 50 && y < 57) return z > 0 && z < 8 ? (y > 54 ? "#f07a6e" : x % 3 ? "#e0453c" : "#b8322c") : null;
    return seg(u, v, 15, 17, 20, 22) < 2.6 && z > 1 && z < 7 ? "#94a1ae" : null; });
});
/** A long shop receipt with its lines and total, curling at the foot. */
A.receipt = make((g) => {
  for (let y = 0; y < 60; y++) { const curl = y < 9 ? Math.round((9 - y) ** 2 / 9) : 0; for (let x = 0; x < 32; x++) { if (y > 57 && x % 4 < 2) continue; const row = (54 - y) % 6, line = y > 18 && y < 50 && row < 2, sum = y > 9 && y < 14; for (let k = 0; k < 2; k++) g.put(x, y, curl + k, k ? (y > 51 && y < 56 && x > 7 && x < 24 ? "#1d7fe0" : line && (x > 3 && x < 16 + (y * 7) % 5 || x > 22 && x < 28) ? "#7c8794" : y === 16 && x > 2 && x < 29 ? "#b8c2cc" : sum && (x > 3 && x < 13) ? "#183153" : sum && x > 18 && x < 28 ? "#3fa35a" : "#fffdf6") : "#e2d8c2"); } }
});
/** A glass measuring cup, half full, with red marks. */
A["measuring-cup"] = make((g) => {
  for (let y = 0; y < 42; y++) { const r = 16 + y * 0.09; disc(g, y, r, (x, z) => { const e = Math.hypot(x, z) > r - 1.3; if (y < 2) return "#cfe9f7"; const mark = z > 0 && Math.abs(x) < r * 0.75 && y % 6 === 4 && y > 5 && y < 38 && x > -9 && x < (y % 12 === 4 ? 3 : -2); if (e) return mark ? "#e0453c" : y > 39 ? "#ffffff" : y < 23 ? (x < -r * 0.5 && z > 0 ? "#8fcdf0" : "#4b9df0") : x < -r * 0.5 && z > 0 ? "#ffffff" : "#dff2fb"; return y < 22 ? "#4b9df0" : y === 22 ? "#a9dcf7" : null; }); }
  for (let t = 0; t <= 40; t++) { const a = -1.45 + (t / 40) * 2.9; for (let i = 0; i < 3; i++) for (let k = -2; k <= 2; k++) g.put(18 + Math.round(Math.cos(a) * (10 + i)), 22 + Math.round(Math.sin(a) * 13), k, i > 1 ? "#ffffff" : "#b9dff2"); }
  for (let t = 0; t < 5; t++) g.box(-20 - t, 38 + t, -4 + t, 3, 3, 9 - t * 2, "#dff2fb");
});
/** A cardboard box, open, with tape on its side. */
A["cardboard-box"] = make((g) => {
  g.box(0, 0, 0, 44, 32, 34, (x, y, z) => { const wall = x < 2 || x > 41 || z < 2 || z > 31; if (!wall) return y < 2 ? "#a8763e" : null; if (z === 33 && x > 18 && x < 26) return "#e9c48c"; if (z === 33 && x > 31 && x < 39 && y > 3 && y < 12) return (x + y) % 3 ? "#8a5a2e" : "#c99a5b"; return z > 31 ? (speck(x, y) < 1 ? "#d3a566" : "#c99a5b") : x > 41 ? "#a8763e" : "#b9894c"; });
  for (let t = 0; t < 9; t++) { g.box(2, 31 + Math.round(t * 0.3), 34 + t, 40, 2, 1, "#dcb378"); g.box(2, 31 + Math.round(t * 0.8), -1 - t, 40, 2, 1, "#c99a5b"); g.box(-1 - t, 31 + Math.round(t * 0.45), 1, 1, 2, 32, "#d3a566"); g.box(44 + t, 31 + Math.round(t * 0.45), 1, 1, 2, 32, "#d3a566"); }
});
/** A plate with a fork and a knife beside it, standing up to be seen. */
A["place-setting"] = make((g) => {
  g.flat(64, 44, 5, (x, y, z) => { const r = Math.hypot(x - 32, y - 22); if (r < 19.4) return z > 3 && r < 13 ? null : z === 0 && r > 16 ? null : r > 17.6 ? "#4b9df0" : r > 15 && z > 3 ? "#ffffff" : r > 12 ? "#e8edf2" : "#fbfdff";
    if (z > 2) return null; const f = x - 6, metal = z > 1 ? "#d6dee6" : "#94a1ae";
    if (Math.abs(f) < 1.6 && y < 27 && y > 2) return metal; if (y >= 24 && y < 29 && Math.abs(f) < 5.2) return metal; if (y >= 29 && y < 42 && [-4, 0, 4].some((k) => Math.abs(f - k) < 1.2)) return metal;
    const k = x - 57; if (y < 20 && y > 2 && Math.abs(k) < 2.2) return z > 1 ? "#a9b5c0" : "#7c8794"; return y >= 20 && y < 42 && k > -3.4 + Math.max(0, y - 36) * 0.7 && k < 2.2 ? metal : null; });
});
/** A nest of twigs with three blue eggs. */
A.nest = make((g) => {
  for (let y = 0; y < 17; y++) { const r = 18 + y * 0.6, hole = y > 6 ? r - 7 : 0; disc(g, y, r, (x, z) => { const d = Math.hypot(x, z), rough = speck(Math.round(Math.atan2(z, x) * 9), y >> 1); if (d < hole || (d > r - 1.2 && rough < 4)) return null; return ["#8a5a2e", "#a8763e", "#6f4522", "#c49a5e"][(rough + (y >> 1)) % 4]; }); }
  for (let k = 0; k < 14; k++) { const a = k * 0.45 + 0.2, y = 5 + (k * 5) % 11; for (let t = 0; t < 12; t++) g.put(Math.round(Math.cos(a) * (18 + y * 0.6) - Math.sin(a) * (t - 5)), y + ((t * (k % 3)) >> 3), Math.round(Math.sin(a) * (18 + y * 0.6) + Math.cos(a) * (t - 5)), k % 2 ? "#d9b27a" : "#6f4522"); }
  for (const [x, z, lean] of [[-8, 3, -1], [8, 4, 1], [0, -8, 0]]) ball(g, x, 17, z, 7, 9, 7, (u, v, w) => (speck(u, v, w) === 2 ? "#5aa9cf" : u < -2 && v > 2 ? "#d3f0fb" : "#8fd3ee"));
});
/** A gold lightning bolt. */
A.lightning = make((g) => {
  const P = [[26, 62], [6, 28], [19, 28], [12, 0], [40, 36], [26, 36], [40, 62]], inside = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  g.flat(46, 63, 9, (x, y, z) => (!inside(x + 0.5, y + 0.5) ? null : z < 7 ? "#e2a818" : !inside(x - 2, y + 1) ? "#fff0a8" : !inside(x + 3, y - 1) ? "#e2a818" : "#ffc93c"));
});
/** An abacus: five wires of beads in a wooden frame. */
A.abacus = make((g) => {
  g.box(0, 0, 0, 56, 48, 7, (x, y) => (x < 4 || x > 51 || y < 4 || y > 43 ? (y > 45 || x < 1 ? "#c48a55" : "#a56c40") : null)); g.box(-3, 0, -5, 6, 4, 17, "#7a4a28"); g.box(53, 0, -5, 6, 4, 17, "#7a4a28");
  const C = [["#e0453c", "#f07a6e"], ["#ffc93c", "#fff0a8"], ["#3fa35a", "#6cc284"], ["#1d7fe0", "#7db9f5"], ["#8a4ab0", "#b98ad6"]];
  C.forEach(([a, b], r) => { const y = 39 - r * 8, left = [6, 3, 5, 2, 4][r]; g.box(4, y, 3, 48, 1, 1, "#7c8794"); for (let k = 0; k < 8; k++) { const x = k < left ? 7 + k * 5 : 51 - (7 - k) * 5 - 3; g.box(x - 1, y - 3, 0, 4, 7, 7, (u, v, w) => ((v === 0 || v === 6) && (w === 0 || w === 6) ? null : v > 4 ? b : a)); } });
});
/** A holy card: the Chi Rho in gold on blue, with a gold edge. */
A["holy-card"] = make((g) => {
  g.flat(40, 56, 4, (x, y, z) => { const e = Math.min(x, 39 - x, y, 55 - y); if (e === 0 && (x < 1 || x > 38) && (y < 1 || y > 54)) return null; if (z < 3) return "#e2d8c2"; if (e < 2) return "#ffc93c"; if (e < 4) return "#fffdf6"; if (y < 13) return y > 6 && y < 10 && x > 9 && x < 30 ? "#7c8794" : "#fffdf6";
    const u = x - 19.5, v = y - 31; if (Math.abs(u) < 1.6 && v > -14 && v < 16) return "#ffdc7a"; if (Math.abs(Math.hypot(u - 3.5, v - 10) - 5) < 1.5 && u > 0) return "#ffdc7a"; if (Math.abs(Math.abs(u) - Math.abs(v + 3)) < 1.7 && Math.abs(u) < 10) return "#ffdc7a"; return Math.hypot(u, v) < 17 && Math.hypot(u, v) > 15.6 ? "#7db9f5" : "#1767bb"; });
});
/** A bowling ball and three pins. */
A.bowling = make((g) => {
  const pin = (cx, cz) => { for (let y = 0; y < 44; y++) { const r = y < 16 ? 3.6 + Math.sin((y / 16) * 1.7) * 3.6 : y < 29 ? 7.1 - ((y - 16) / 13) * 4.2 : y < 32 ? 2.9 : 4.6 * Math.sqrt(Math.max(0, 1 - ((y - 37.5) / 6.8) ** 2)); disc(g, y, r, (x) => (y === 28 || y === 29 || y === 32 ? "#e0453c" : x < -r * 0.4 ? "#ffffff" : x > r * 0.5 ? "#e2d8c2" : "#fbf6ea"), cx, cz); } };
  pin(24, -10); pin(40, -10); pin(32, 3);
  ball(g, 6, 13, 8, 13, 13, 13, (x, y, z) => (z > 7 && [[-1, 6], [4, 6], [1.5, 1.5]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.7) ? "#183153" : x < -5 && y > 5 ? "#7db9f5" : speck(x >> 1, y >> 1, z >> 1) === 3 ? "#4b9df0" : "#1d7fe0"));
});
/** A lit beeswax candle in a brass dish with a ring to hold. */
A["beeswax-candle"] = make((g) => {
  for (let y = 0; y < 5; y++) disc(g, y, 13 + y, (x, z) => (y > 1 && Math.hypot(x, z) < 11 + y ? null : y > 3 ? "#ffdc7a" : x < -6 ? "#ffc93c" : "#e2a818")); disc(g, 2, 12, "#c98f12");
  for (let t = 0; t < 26; t++) { const a = (t / 26) * 6.283; g.box(22 + Math.round(Math.cos(a) * 5), 6 + Math.round(Math.sin(a) * 5), -1, 2, 2, 3, "#ffc93c"); }
  for (let y = 3; y < 42; y++) disc(g, y, 7, (x, z) => (y > 40 && Math.hypot(x, z) < 5 ? "#fff0a8" : y < 41 && (x + 2 * z + 40) % 9 === 0 && y > 40 - ((x * 7 + z * 5 + 70) % 13) && Math.hypot(x, z) > 6 ? "#fff0a8" : x < -3 ? "#ffd97a" : x > 4 ? "#dd9f35" : "#f2bb52"));
  g.box(0, 42, 0, 1, 4, 1, "#3a2a20");
  for (let y = 0; y < 17; y++) { const r = y < 5 ? 2 + y * 0.7 : 5.2 * (1 - (y - 5) / 12.5); disc(g, 45 + y, r, (x, z) => (y > 1 && y < 9 && z > r * 0.4 && Math.abs(x) < r * 0.55 ? "#fff6c8" : y > 11 ? "#f08a2c" : "#ffb52e")); }
});

// ───── Grammar ─────
/** A cream envelope, its flap down, sealed with red wax, a stamp in the corner. */
A.envelope = make((g) => {
  g.flat(60, 40, 5, (x, y, z) => {
    if ((x === 0 || x === 59) && (y === 0 || y === 39)) return null;
    if (z < 4) return x === 0 || x === 59 || y === 0 ? "#cdb98f" : "#e6d6b0";
    const flap = 39 - (x < 30 ? x : 59 - x) * 0.72, low = (x < 30 ? x : 59 - x) * 0.6;
    if (Math.abs(y - flap) < 0.75) return "#b9a273";
    if (y > flap) return y > 37 ? "#fffaf0" : "#fbf0d8";
    if (Math.abs(y - low) < 0.6 && y < 17) return "#d8c69c";
    return y < low ? "#efe0bd" : "#f6e9c9";
  });
  g.flat(60, 40, 3, (x, y, z) => { const r = Math.hypot(x - 29.5, y - 18); return r > 6.4 + ((x * 3 + y) % 4 ? 0 : 0.5) ? null : z < 2 ? "#a3271f" : Math.abs(x - 29.5) < 1.1 && Math.abs(y - 18) < 4 || Math.abs(y - 19) < 1.1 && Math.abs(x - 29.5) < 3 ? "#ff9a8c" : r > 5 ? "#c23a30" : "#dc4a3f"; }, 5);
});
/** A blue mailbox on a wooden post, its flag up and a letter peeking out. */
A.mailbox = make((g) => {
  g.box(13, 0, 14, 7, 27, 7, (x, y) => ((y * 3 + x) % 9 === 0 ? "#6e4526" : x < 2 ? "#a5713f" : "#8d5b31"));
  g.box(8, 0, 9, 17, 2, 17, (x, y, z) => ((x * 5 + z * 3) % 7 < 2 ? "#4f9a3f" : "#63b34f"));
  for (let z = 0; z < 42; z++) for (let x = 0; x < 26; x++) for (let y = 0; y < 27; y++) {
    const cx = x - 12.5, r = Math.hypot(cx, Math.max(0, y - 13)); if (r > 12.8) continue;
    const front = z === 41, rim = r > 11.2 || y < 2 || Math.abs(cx) > 11.2;
    g.put(4 + x, 27 + y, -4 + z, front ? (rim ? "#1b5fae" : Math.abs(cx) < 7 && y > 12 && y < 15 ? "#183153" : "#3f97ea") : z === 40 ? "#1b5fae" : y > 21 ? "#5aabf5" : y < 2 ? "#174f91" : "#2f7fd8");
  }
  g.box(10, 38, 37, 13, 8, 4, (x, y) => (y > 6 || x < 1 ? "#fffaf0" : "#f6e9c9")); g.box(9, 39, 38, 15, 7, 5, (x, y, z) => (z === 4 && x > 10 && y > 3 ? "#e0453c" : "#fffaf0"));
  g.box(30, 38, 14, 2, 20, 3, "#c9342b"); g.box(30, 50, 17, 2, 9, 10, (x, y) => (y > 7 ? "#ff7a6e" : "#e8473d"));
});
/** A sand timer in a wooden frame, half run through. */
A.hourglass = make((g) => {
  const wood = (x, z) => (((x * 7 + z * 3) % 13 + 13) % 13 < 3 ? "#8d5b31" : "#b27a44");
  for (const y0 of [0, 53]) { for (let y = 0; y < 5; y++) disc(g, y0 + y, y === 0 || y === 4 ? 15 : 16, (x, z) => (y === 4 ? "#cf9658" : wood(x, z))); }
  for (const a of [0.5, 2.6, 4.71]) for (let y = 5; y < 53; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.put(Math.cos(a) * 13.5 + dx, y, -Math.sin(a) * 13.5 + dz, dx ? "#8d5b31" : "#a5713f");
  for (let y = 5; y < 53; y++) {
    const t = Math.abs(y - 29) / 24, r = 1.6 + 9.4 * Math.min(1, t * 1.55) ** 0.8, top = y > 29, sand = top ? y < 41 : y < 18;
    for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) {
      const d = Math.hypot(x, z); if (d > r + 0.3) continue;
      const pile = !top && d < (18 - y) * 1.6 + 1;
      if (sand && (top || pile) || d < 1.1 && y < 41) g.put(x, y, z, speck(x, y, z) < 2 ? "#d99a2b" : y === 40 ? "#ffdf80" : "#f5bd45");
      else if (d > r - 1) g.put(x, y, z, x < -r * 0.45 && z > 0 && t > 0.3 ? "#ffffff" : y % 48 === 5 ? "#a9d4ea" : "#cfeaf7");
    }
  }
});
/** A striped road barrier on two legs, with a lamp at each end. */
A["road-barrier"] = make((g) => {
  for (const x of [9, 47]) { g.box(x, 0, 5, 5, 34, 4, (a) => (a < 1 ? "#c9d2da" : "#8a97a5")); g.box(x - 2, 0, -3, 9, 3, 20, "#5d6878"); }
  for (const [y0, k] of [[27, 0], [11, 6]]) g.box(0, y0, 9, 61, 11, 4, (x, y, z) => (z < 3 ? "#d9d2c4" : y === 0 || y === 10 || x === 0 || x === 60 ? "#e8e0d0" : (x + y + k) % 16 < 8 ? (y > 8 ? "#ff7a5e" : "#ee4b36") : "#fffaf0"));
  for (const x of [11, 49]) { g.box(x - 2, 38, 8, 6, 2, 6, "#3a4654"); for (let y = 0; y < 8; y++) disc(g, 40 + y, y > 6 ? 2 : 3.4, (a, b) => (a < 0 && b > 0 && y > 3 ? "#fff0b0" : y > 5 ? "#ffd75a" : "#ffb52e"), x + 0.5, 10.5); }
});
/** An ear. */
A.ear = make((g) => {
  const at = (x, y) => { // how deep inside the edge
    const top = 19 - Math.hypot((x - 21) * 1.0, y - 38), low = 10.5 - Math.hypot(x - 17, y - 12), mid = y > 10 && y < 40 ? Math.min(x - (6 - (y - 10) * 0.12), (27 + (y - 10) * 0.42) - x) : -9;
    return Math.max(top, low, mid);
  };
  g.flat(42, 58, 12, (x, y, z) => {
    const d = at(x, y); if (d < 0) return null;
    const rim = 4.6 - Math.abs(Math.min(d, 9) - 3.4), h = d < 1 ? 5 : d < 7 ? 8 + Math.max(0, Math.min(3, rim)) : 6; // a raised rim, a hollow inside
    const lobe = Math.hypot(x - 17, y - 12) < 9, hole = Math.hypot((x - 17) * 0.9, y - 27) < 5.5, fold = Math.abs(Math.hypot(x - 18, y - 33) - 10) < 1.8 && x > 17 && y > 24;
    if (z >= (hole ? 3 : fold ? 9 : lobe ? 9 : h)) return null;
    return hole ? "#a85f45" : z < 4 ? "#c98a62" : fold ? "#f3bd94" : lobe ? (d < 2 ? "#e0a47c" : "#f3bd94") : d < 7 ? (d < 1.5 ? "#dd9f76" : "#f7c8a2") : "#d98f6c";
  });
});
/** A name tag: "Hello" in white on blue, a name written below. */
A["name-tag"] = make((g) => {
  const ink = (x, y) => { const s = 6 * Math.sin((x - 8) * 0.55) * (0.6 + 0.4 * Math.cos(x * 0.21)); return x > 10 && x < 48 && Math.abs(y - 12 - s * 0.62) < 1.5; };
  const H = ["1.1.111.1..1..111", "1.1.1...1..1..1.1", "111.11..1..1..1.1", "1.1.1...1..1..1.1", "1.1.111.11.11.111"];
  g.flat(58, 40, 4, (x, y, z) => {
    if ((x < 2 || x > 55) && (y < 2 || y > 37) && (x < 1 || x > 56 || y < 1 || y > 38)) return null;
    if (z < 3) return "#1b5fae";
    if (x < 2 || x > 55 || y < 2 || y > 37) return "#1b5fae";
    if (y > 23) { const c = H[Math.floor((35 - y) / 2)]?.[Math.floor((x - 12) / 2)]; return y < 36 && y > 25 && c === "1" ? "#ffffff" : y > 35 ? "#4f9ff0" : "#2f7fd8"; }
    return ink(x, y) ? "#183153" : "#fffaf0";
  });
  g.box(25, 40, 0, 8, 3, 3, "#8a97a5"); g.box(23, 43, 0, 12, 5, 4, (x, y) => (y > 3 ? "#eef3f7" : "#b9c4ce"));
});
/** The theater's two masks: a gold one that laughs, a blue one that cries. */
A["theater-masks"] = make((g) => {
  const mask = (x0, y0, z0, c, sad) => { for (let x = -15; x <= 15; x++) for (let y = -20; y <= 17; y++) {
    const w = y > 0 ? 15 : 15 * Math.sqrt(Math.max(0, 1 - (y / 20.5) ** 2)); if (Math.abs(x) > w || y > 15 && Math.abs(x) > 12) continue;
    const eye = Math.hypot((Math.abs(x) - 6.5) * 0.8, y - 5 - (sad ? (6.5 - Math.abs(x)) * 0.35 : 0)) < 3 && (sad || y > 4), brow = Math.abs(y - 11 - (sad ? (6 - Math.abs(x)) * 0.35 : -Math.abs(Math.abs(x) - 6.5) * 0.3)) < 1 && Math.abs(x) > 2 && Math.abs(x) < 12;
    const bend = sad ? -10 - x * x * 0.075 : -11.5 + x * x * 0.085, mouth = Math.abs(x) < 9 && (sad ? y > bend - 1.6 && y < bend + 2.4 : y > bend && y < -5.2), cheek = !sad && Math.hypot(Math.abs(x) - 10, y + 3) < 2.4, tear = sad && Math.hypot(x - 7.5, (y + 4) * 0.7) < 1.8;
    const bulge = Math.round(6 * Math.sqrt(Math.max(0, 1 - (x / 16) ** 2)));
    for (let z = Math.max(0, bulge - 3); z <= bulge; z++) if (!(eye || mouth) || z < bulge - 1) g.put(x0 + x, y0 + y, z0 + z, eye || mouth ? "#2a1a24" : z < bulge ? c[2] : brow ? c[3] : cheek ? "#ff9a6b" : tear ? "#e8f7ff" : Math.abs(x) > w - 1.5 || y > 14 ? c[1] : x < -5 && y > 8 ? c[4] : c[0]);
    if (Math.abs(x) < 2 && y > -4 && y < 5) g.put(x0 + x, y0 + y, z0 + bulge + 1, c[4]);
  } };
  mask(41, 22, 0, ["#5a9fe6", "#3c7fc8", "#2f66a5", "#234f86", "#86bdf3"], true);
  mask(16, 32, 8, ["#ffc93c", "#eba820", "#c98a14", "#b87210", "#ffe48c"], false);
});
/** Three steel links of a chain, hooked together. */
A["chain-links"] = make((g) => {
  const link = (cx, flat) => { for (let x = -13; x <= 13; x++) for (let k = -9; k <= 9; k++) for (let t = -2; t <= 2; t++) {
    const d = Math.abs(Math.hypot(Math.max(0, Math.abs(x) - 5), k) - 6.4); if (Math.hypot(d, t) > 2.5) continue;
    const lit = flat ? t > 0 : k > 0; g[flat ? "put" : "put"](cx + x, flat ? 12 + t : 12 + k, flat ? k : t, lit ? (Math.hypot(d, t) < 1.6 && !flat ? "#8a97a5" : "#dfe6ec") : speck(x, k, t) < 1 ? "#a9b5c0" : "#8a97a5");
  } };
  link(13, false); link(31, true); link(49, false);
});
/** A hand pointing the way. */
A["pointing-hand"] = make((g) => {
  const skin = (x, y, z) => (z === 0 ? "#c98a62" : y < 1 ? "#dd9f76" : "#f3bd94"), roll = (x0, y0, z0, w, h, d) => g.box(x0, y0, z0, w, h, d, (x, y, z) => ((y === 0 || y === h - 1) && (z === 0 || z === d - 1) || (x === w - 1 && (y === 0 || y === h - 1 || z === 0 || z === d - 1)) ? null : y === 0 ? "#d39569" : y > h - 3 ? "#fbd0ab" : z < 2 ? "#d99c72" : "#f3bd94"));
  g.box(0, 4, 0, 11, 25, 13, (x, y, z) => (x > 8 ? "#fffaf0" : y > 22 ? "#5aabf5" : y < 2 ? "#1b5fae" : "#2f7fd8"));
  roll(11, 5, 1, 22, 23, 11); roll(28, 20, 2, 29, 8, 9); // the palm, and the finger that points
  for (const y of [5, 12.500]) roll(24, Math.floor(y), 5, 15, 8, 10);
  roll(17, 23, 6, 20, 8, 8); g.box(54, 22, 10, 2, 4, 1, "#ffe3cc");
});

export const LESSON_THINGS = A;
