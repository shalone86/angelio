// The everyday things the learning apps ask about that the voxel library didn't have (PreK Math's sixteen).
// Each returns [x, y(up), z(front), color] cells, no side longer than 64.
import { rasterize } from "../../hub/public/games/diorama/garden-props.js";

export class Grid {
  m = new Map();
  put(x, y, z, c) { const k = `${Math.round(x)},${Math.round(y)},${Math.round(z)}`; if (c) this.m.set(k, c); else this.m.delete(k); return this; }
  box(x0, y0, z0, w, h, d, c) { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) this.put(x0 + x, y0 + y, z0 + z, typeof c === "function" ? c(x, y, z) : c); return this; }
  /** Every (x, y) where f gives a color, d thick. f(x, y, z) may shade the front (z = d - 1) apart from the sides. */
  flat(w, h, d, f, z0 = 0) { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) { const c = f(x, y, z); if (c) this.put(x, y, z0 + z, c); } return this; }
  /** Only what can be seen. */
  cells() { const has = (x, y, z) => this.m.has(`${x},${y},${z}`); return [...this.m].map(([k, c]) => [...k.split(",").map(Number), c]).filter(([x, y, z]) => !(has(x - 1, y, z) && has(x + 1, y, z) && has(x, y - 1, z) && has(x, y + 1, z) && has(x, y, z - 1) && has(x, y, z + 1))); }
}
const seg = (px, py, ax, ay, bx, by) => { const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)); };
export const boxes = (list, ppu) => { const v = rasterize(list, ppu); return v.voxels.map(([x, y, z, c]) => [x - v.size[0] / 2 + 0.5, z + 0.5, -(y - v.size[1] / 2 + 0.5), c]); };
export const pair = (f) => [-1, 1].flatMap(f);
export const eye = (x, y, z) => pair((s) => [[0.75, 0.75, 0.25, s * x, y, z, "#1d1e24"], [0.25, 0.25, 0.25, s * x + 0.25, y + 0.5, z + 0.05, "#ffffff"]]);

export const bear = () => boxes([
  ...pair((s) => [[1.0, 1.6, 1.1, s * 1.0, 0, 1.4, "#7a4a28"], [1.0, 1.6, 1.1, s * 1.0, 0, -1.6, "#7a4a28"], [1.1, 0.5, 1.3, s * 1.0, 0, 1.5, "#5a341c"], [1.1, 0.5, 1.2, s * 1.0, 0, -1.6, "#5a341c"]]),
  [3.4, 2.9, 4.8, 0, 1.5, -0.2, "#8a5530"], [2.8, 0.5, 4.0, 0, 4.25, -0.3, "#8a5530"], [2.4, 0.5, 3.6, 0, 1.25, -0.1, "#a56c40"], [0.75, 0.75, 0.5, 0, 3.4, -2.8, "#7a4a28"],
  [3.0, 2.6, 2.4, 0, 3.0, 2.3, "#96603a"], [2.5, 0.25, 2.0, 0, 5.6, 2.3, "#96603a"],
  ...pair((s) => [[1.0, 1.0, 0.6, s * 1.25, 5.2, 2.2, "#8a5530"], [0.5, 0.5, 0.25, s * 1.25, 5.4, 2.55, "#d9a77a"]]),
  [1.5, 1.25, 1.0, 0, 3.0, 3.8, "#e2bd95"], [0.75, 0.5, 0.25, 0, 3.9, 4.35, "#2a1c16"], [0.25, 0.25, 0.25, 0, 3.5, 4.3, "#5a341c"], [0.75, 0.25, 0.25, 0, 3.25, 4.3, "#5a341c"], ...pair((s) => [[0.25, 0.25, 0.25, s * 0.5, 3.5, 4.3, "#5a341c"]]),
  ...eye(0.9, 4.5, 3.4),
], 4);

export const elephant = () => boxes([
  ...pair((s) => [[1.3, 2.3, 1.3, s * 1.25, 0, 1.5, "#8794a6"], [1.3, 2.3, 1.3, s * 1.25, 0, -1.7, "#8794a6"], [1.4, 0.35, 0.3, s * 1.25, 0, 2.15, "#e9e2d4"], [1.4, 0.35, 0.3, s * 1.25, 0, -1.05, "#e9e2d4"]]),
  [4.2, 3.4, 5.2, 0, 2.0, -0.2, "#9aa7b8"], [3.4, 0.5, 4.4, 0, 5.4, -0.3, "#a5b1c1"], [0.3, 1.8, 0.3, 0, 3.0, -3.0, "#8794a6"], [0.55, 0.5, 0.5, 0, 2.6, -3.0, "#5d6878"],
  [3.2, 3.0, 2.4, 0, 3.5, 2.9, "#a5b1c1"], [2.5, 0.35, 1.9, 0, 6.5, 2.8, "#a5b1c1"],
  ...pair((s) => [[2.2, 2.9, 0.5, s * 2.6, 3.7, 2.3, "#8f9cae"], [1.6, 3.4, 0.5, s * 2.5, 3.4, 2.3, "#8f9cae"], [1.5, 2.1, 0.25, s * 2.5, 4.1, 2.65, "#e3a9b4"]]),
  [1.5, 1.5, 1.0, 0, 3.75, 4.4, "#a5b1c1"], [1.25, 1.75, 1.0, 0, 2.0, 4.6, "#a5b1c1"], [1.0, 1.25, 1.0, 0, 0.75, 4.75, "#a5b1c1"], [1.0, 0.75, 1.75, 0, 0.5, 5.1, "#a5b1c1"], [1.0, 0.75, 0.75, 0, 1.25, 5.6, "#a5b1c1"], [0.5, 0.25, 0.25, 0, 1.75, 5.6, "#e3a9b4"],
  ...[2.5, 3.25].map((y) => [1.25, 0.25, 0.25, 0, y, 5.0, "#8f9cae"]), [1.5, 0.25, 0.25, 0, 4.25, 4.8, "#8f9cae"],
  ...pair((s) => [[0.45, 0.7, 0.5, s * 1.1, 3.1, 4.3, "#fff8e8"], [0.45, 0.45, 0.9, s * 1.1, 2.8, 4.6, "#fff8e8"]]),
  ...eye(1.1, 5.0, 4.15),
], 4);

/** A glass jar packed with round candies: clear glass above them and one long shine, a red lid. */
export const jar = () => {
  const g = new Grid(), R = 13, C = [["#e0453c", "#f58a80"], ["#ffc93c", "#ffe9a0"], ["#3fa35a", "#86d39c"], ["#2f7fd8", "#84bdf5"], ["#f2994a", "#ffc894"], ["#a65cc8", "#d3a0ea"]];
  const disc = (y, r, c) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r + 0.3) g.put(x, y, z, typeof c === "function" ? c(x, z) : c); };
  for (let y = 0; y < 34; y++) disc(y, y < 1 ? R - 1 : y > 31 ? R - 2 : y > 30 ? R - 1 : R, y < 1 || y > 26 ? (y === 27 ? "#c3e2f2" : "#dff1fa") : "#b9d6e6");
  for (let row = 0; row < 5; row++) for (let k = 0; k < 14; k++) { // candies five voxels across, pressed against the glass
    const a = ((k + (row % 2) / 2) / 14) * 6.28318, cx = Math.sin(a) * 11.4, cz = Math.cos(a) * 11.4, cy = 3.5 + row * 5, [c, l] = C[(k * 5 + row * 2 + ((k * row) % 4)) % 6];
    for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, y, z) < 2.75) g.put(Math.round(cx) + x, Math.round(cy) + y, Math.round(cz) + z, x === -1 && y === 1 && z > 0 ? l : c);
  }
  for (let y = 34; y < 41; y++) disc(y, y === 40 ? 12 : 13, y === 34 ? "#a8302b" : y === 40 ? "#ec6c60" : y === 37 ? "#c43a33" : "#e0453c");
  return g.cells();
};

/** A panel door in its frame, a brass knob, a step below. */
export const door = () => {
  const g = new Grid(), W = 30, H = 52;
  g.box(-2, 0, 0, W + 4, 2, 10, "#b8ad94").box(0, 2, 0, W, H, 5, (x, y) => (x < 3 || x >= W - 3 || y >= H - 3 ? (x === 0 || x === W - 1 || y === H - 1 ? "#fff8e8" : "#efe4cc") : "#2f7fa8"));
  g.box(-1, H + 2, 0, W + 2, 2, 6, "#fff8e8");
  for (const [px, py, h] of [[6, 6, 18], [17, 6, 18], [6, 29, 18], [17, 29, 18]]) for (let x = 0; x < 8; x++) for (let y = 0; y < h; y++) {
    const e = x === 0 || y === h - 1, d = x === 7 || y === 0;
    g.put(px + x, py + y + 2, 4, e ? "#1d5f84" : d ? "#6db4d6" : "#3b8fba");
  }
  g.box(23, 25, 5, 3, 3, 2, "#ffc93c").box(24, 26, 7, 1, 1, 1, "#ffe9a0").box(23, 21, 5, 3, 3, 1, "#e2a818");
  for (const y of [10, 28, 46]) g.box(3, y, 5, 2, 3, 1, "#e2a818");
  return g.cells();
};

/** Open scissors: two steel blades crossing at a screw, two red handles. */
export const scissors = () => {
  const g = new Grid(), W = 46, H = 56, cx = 23, cy = 27;
  const half = (s, z0) => g.flat(W, H, 3, (x, y, z) => {
    const a = s * 0.33, dx = x - cx, dy = y - cy, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
    const hx = u + s * 3.5, hy = v + 17, r = Math.hypot(hx / 8, hy / 9.6);
    if (r < 1 && r > 0.5) return z === 2 && r > 0.66 && r < 0.84 ? "#ec6c60" : z < 2 && r > 0.8 ? "#b8322c" : "#e0453c";
    if (v > -10 && v < 0 && Math.abs(u + s * 1) < 2.6) return v < -5 ? "#e0453c" : "#aab7c4";
    const w = 5 * Math.min(1, (29 - v) / 20);
    if (v >= 0 && v < 29 && Math.abs(u) < w) return z === 2 && s * u > w - 1.8 ? "#f4f8fb" : z === 2 ? "#cdd7e0" : "#aab7c4";
    return null;
  }, z0);
  half(1, 0); half(-1, 3);
  g.flat(W, H, 1, (x, y) => (Math.hypot(x - cx, y - cy) < 2.4 ? (x === cx ? "#8a6a1c" : "#ffc93c") : null), 6);
  return g.cells();
};

/** A square window: white frame, four panes of sky, a sill with a flower box. */
export const windowPane = () => {
  const g = new Grid(), N = 38;
  g.box(0, 0, 0, N, N, 5, (x, y, z) => {
    const f = x < 4 || x >= N - 4 || y < 4 || y >= N - 4, bar = Math.abs(x - 18.5) < 1.6 || Math.abs(y - 18.5) < 1.6;
    if (f) return x === 0 || y === 0 || x === N - 1 || y === N - 1 ? "#d9cbb0" : x === 3 || x === N - 4 || y === 3 || y === N - 4 ? "#efe4cc" : "#fffaf0";
    if (bar) return z < 4 ? "#fffaf0" : "#fff8e8";
    if (z > 2) return null;
    const cloud = (a, b, r) => Math.hypot((x - a) * 0.7, y - b) < r;
    if (cloud(9, 26, 2.6) || cloud(12, 28, 2.6) || cloud(27, 13, 2.6) || cloud(30, 11, 2.4)) return "#ffffff";
    return (x + y) % 38 > 33 ? "#c4e6fa" : y > 22 ? "#7cc4f0" : "#98d3f5";
  });
  return g.cells();
};

/** A wide TV: thin dark frame, a sunny hill on the screen, two feet. */
export const tv = () => {
  const g = new Grid(), W = 58, H = 34;
  g.box(0, 5, 0, W, H, 4, (x, y, z) => {
    if (x < 2 || x >= W - 2 || y < 3 || y >= H - 2) return x === W - 6 && y === 1 && z === 3 ? "#58d07a" : y === H - 1 || x === 0 ? "#4a5666" : "#2c3542";
    if (z < 3) return "#2c3542";
    if (Math.hypot(x - 45, y - 24) < 4.4) return "#ffd34d"; if (Math.hypot(x - 45, y - 24) < 5.8) return "#ffe99a";
    if (Math.hypot((x - 14) * 0.6, y - 25) < 2.8 || Math.hypot((x - 19) * 0.6, y - 26.5) < 2.8) return "#ffffff";
    const h1 = 9 + 5 * Math.sin(x / 9 + 0.6), h2 = 12 + 4 * Math.sin(x / 7 + 3.4);
    if (x > 27 && x < 34 && y >= 11 && y < 17) return x > 29 && x < 32 && y < 15 ? "#7a4c24" : "#fff3d6"; if (y >= 17 && y < 22 && Math.abs(x - 30.5) < 22 - y) return "#e0453c";
    return y < h1 ? "#4fb566" : y < h2 ? "#7cc97f" : "#8ed0f5";
  });
  for (const x of [10, W - 16]) g.box(x, 0, -2, 6, 2, 8, "#2c3542").box(x + 2, 2, 0, 2, 3, 3, "#4a5666");
  return g.cells();
};

/** A horseshoe magnet, silver tips up. */
export const magnet = () => {
  const g = new Grid(), W = 38;
  g.flat(W, 44, 9, (x, y, z) => {
    const dx = x - 18.5, r = y < 19 ? Math.hypot(dx, y - 19) : Math.abs(dx);
    if (r > 18.8 || r < 8.2) return null;
    const rim = r > 17.6 || r < 9.4, front = z === 8;
    if (y > 32) return front && !rim ? "#eef3f7" : y === 33 ? "#94a2b0" : "#c4ced8";
    return front ? (rim ? "#ec6c60" : r > 11 && r < 13 && dx < 0 && y > 12 ? "#f59a90" : "#e0453c") : "#b8322c";
  });
  return g.cells();
};

/** A balance scale: three snap cubes weigh down one, so "more" is easy to see. */
export const scale = () => {
  const g = new Grid(), gold = "#ffc93c", dk = "#e2a818", lt = "#ffe9a0";
  for (const [r, y] of [[12, 0], [12, 1], [9, 2], [5, 3]]) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r + 0.3) g.put(x, y, z, y === 1 && Math.hypot(x, z) > r - 1 ? lt : y < 1 ? dk : gold);
  g.box(-1, 4, -1, 3, 38, 3, (x) => (x === 0 ? lt : gold)).box(-2, 20, -2, 5, 2, 5, dk).box(-2, 41, -2, 5, 5, 5, gold).box(-1, 46, -1, 3, 2, 3, lt);
  for (let x = -21; x <= 21; x++) for (let z = -1; z <= 1; z++) for (let k = 0; k < 3; k++) g.put(x, 42 + Math.round(x * 0.2) + k, z, k === 2 ? lt : gold);
  const pan = (cx, top, py, blocks) => {
    for (let y = py + 2; y <= top; y++) { const w = Math.round((top - y) / (top - py - 2) * 8); for (const s of [-1, 1]) { g.put(cx + s * w, y, 0, dk); g.put(cx, y, s * w, dk); } }
    for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const r = Math.hypot(x, z); if (r <= 9.3) g.put(cx + x, py + 1, z, r > 8.2 ? lt : dk); if (r <= 7) g.put(cx + x, py, z, dk); }
    for (const [x, y, z, a, b] of blocks) g.box(cx + x, py + 2 + y, z, 5, 5, 5, (i, j, k) => (j === 4 ? b : a));
  };
  pan(-21, 38, 11, [[-5, 0, -1, "#e0453c", "#f07a6e"], [1, 0, -1, "#e0453c", "#f07a6e"], [-2, 5, -1, "#e0453c", "#f07a6e"]]);
  pan(21, 46, 20, [[-2, 0, -1, "#1d7fe0", "#4b9df0"]]);
  return g.cells();
};

/** A painter's palette with six blobs of paint and a brush. */
export const palette = () => {
  const g = new Grid(), W = 50, H = 36, P = [[11, 22, "#e0453c", "#f07a6e"], [19, 29, "#f2994a", "#ffb978"], [29, 30, "#ffc93c", "#ffe08a"], [38, 25, "#3fa35a", "#6cc284"], [40, 15, "#2f7fd8", "#62a5ee"], [31, 8, "#8a4ab0", "#ad74cd"]];
  const IN = (x, y) => Math.hypot((x - 25) / 25, (y - 18) / 18) < 1 && Math.hypot((x - 12) / 4.2, (y - 11) / 3.6) > 1 && Math.hypot((x - 18) / 7, (y + 1) / 5) > 1;
  g.flat(W, H, 4, (x, y, z) => { if (!IN(x, y)) return null; const e = !IN(x - 1, y) || !IN(x + 1, y) || !IN(x, y - 1) || !IN(x, y + 1); return z < 3 ? "#b57f47" : e ? "#efc78d" : (y * 3 + Math.round(Math.sin(x / 6) * 3)) % 17 === 0 ? "#d29a5c" : "#dcaa6c"; });
  for (const [a, b, c, l] of P) g.flat(W, H, 2, (x, y, z) => { const r = Math.hypot(x - a, y - b); return r < (z ? 2.9 : 4.2) ? (z && x < a && y > b ? l : c) : null; }, 4);
  const B = (x, y) => { const ax = 14, ay = 9, bx = 47, by = 45, L = Math.hypot(bx - ax, by - ay), t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L, d = seg(x, y, ax, ay, bx, by); return [t, d]; };
  g.flat(52, 50, 3, (x, y, z) => { const [t, d] = B(x, y); if (t < 0 || t > 48) return null; if (t < 8) return d < 0.8 + t * 0.28 ? (t < 5 ? "#e0453c" : "#7a4a28") : null; if (t < 14) return d < 2.2 ? (z === 2 ? "#dfe7ee" : "#aab7c4") : null; return d < 2.1 - (t - 14) * 0.022 ? (z === 2 && d < 0.8 ? "#5fa8e8" : "#1d63ad") : null; }, 6);
  return g.cells();
};

/** One jigsaw piece: a knob on top and right, a notch on the left and below. */
export const puzzle = () => {
  const g = new Grid(), S = 28;
  const IN = (x, y) => {
    const knob = (a, b) => Math.hypot(x - a, y - b) < 5.4;
    if (knob(13.5, S + 2.5) || knob(S + 2.5, 13.5)) return true;
    if (knob(13.5, 2.5) || knob(2.5, 13.5)) return false;
    return x >= 0 && y >= 0 && x < S && y < S;
  };
  g.flat(40, 40, 7, (x, y, z) => { if (!IN(x, y)) return null; const up = !IN(x, y + 1) || !IN(x - 1, y), dn = !IN(x, y - 1) || !IN(x + 1, y); return z < 6 ? "#2f8146" : up ? "#8fd6a3" : dn ? "#2f8146" : "#46b066"; });
  return g.cells();
};

/** A soccer ball: twelve black patches, gray seams between the white ones. */
export const ball = () => {
  const g = new Grid(), R = 15, p = (1 + Math.sqrt(5)) / 2, unit = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); };
  const five = [], six = [], q = 1 / p, spin = ([x, y, z]) => { const a = 0.5535743588970452, Y = y * Math.cos(a) - z * Math.sin(a), Z = y * Math.sin(a) + z * Math.cos(a); return [x, Y, Z]; };
  for (const a of [-1, 1]) for (const b of [-1, 1]) { five.push([0, a, b * p], [a, b * p, 0], [b * p, 0, a]); six.push([0, a * q, b * p], [a * q, b * p, 0], [b * p, 0, a * q]); for (const c of [-1, 1]) six.push([a, b, c]); }
  const F = five.map((v) => unit(spin(v))), H = six.map((v) => unit(spin(v)));
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
    const r = Math.hypot(x, y, z); if (r > R + 0.2 || r < R - 1.6) continue;
    const dot = (v) => (v[0] * x + v[1] * y + v[2] * z) / r, f = Math.max(...F.map(dot)), h = H.map(dot).sort((a, b) => b - a);
    g.put(x, y, z, f > 0.935 ? "#262d38" : h[0] - h[1] < 0.035 ? "#a9b4c0" : "#ffffff");
  }
  return g.cells();
};

/** A diamond kite in four colors with a tail of bows. */
export const kite = () => {
  const g = new Grid(), y0 = 24, C = ["#e0453c", "#ffc93c", "#2f7fd8", "#3fa35a"];
  g.flat(37, 61, 2, (x, y, z) => { const dx = x - 18, dy = y - y0 - 18; if (y < y0 || Math.abs(dx) + Math.abs(dy) > 18.4) return null; const rim = Math.abs(dx) + Math.abs(dy) > 16.6; if (dx === 0 || dy === 0) return "#8a5a34"; return rim ? "#fff8e8" : C[(dx > 0 ? 1 : 0) + (dy < 0 ? 2 : 0)]; });
  const X = (y) => 18 + Math.round(Math.sin((y0 - y) / 4.2) * 4);
  for (let y = 0; y < y0; y++) { const a = X(y), b = X(y + 1); for (let x = Math.min(a, b); x <= Math.max(a, b); x++) g.box(x, y, 0, 1, 1, 2, "#8a5a34"); }
  [[18, 0], [10, 1], [2, 2]].forEach(([y, i]) => { const c = C[i], x = X(y); for (const s of [-1, 1]) for (let k = 1; k <= 4; k++) for (let j = -Math.ceil(k * 0.6); j <= Math.ceil(k * 0.6); j++) g.box(x + s * k, y + j, 0, 1, 1, 3, c); g.box(x, y - 1, 0, 1, 3, 3, "#fff8e8"); });
  return g.cells();
};

/** A target with an arrow in the middle. */
export const target = () => {
  const g = new Grid(), R = 21;
  g.flat(R * 2 + 1, R * 2 + 1, 5, (x, y, z) => { const r = Math.hypot(x - R, y - R); if (r > R + 0.2) return null; if (z < 4) return "#b8322c"; const k = Math.floor(r / 4.3); return r > R - 1 ? "#b8322c" : k === 0 ? "#ffc93c" : k % 2 ? "#e0453c" : "#fffaf0"; });
  for (let t = 0; t < 22; t++) { const x = R + t * 0.62, y = R + t * 0.5, z = 5 + t; g.box(x, y, z, 2, 2, 1, "#c98a4a"); if (t > 14) { const h = Math.min(4, t - 13); g.box(x, y - h, z, 1, h * 2 + 2, 1, "#2f7fd8").box(x - h, y, z, h * 2 + 2, 1, 1, "#62a5ee"); } }
  return g.cells();
};

/** A rainbow standing on two clouds. */
export const rainbow = () => {
  const g = new Grid(), C = ["#8a4ab0", "#2f7fd8", "#3fa35a", "#ffc93c", "#f2994a", "#e0453c"];
  g.flat(57, 34, 5, (x, y) => { const r = Math.hypot(x - 28, y - 5); return y < 5 || r < 10 || r >= 28 ? null : C[Math.floor((r - 10) / 3)]; }, 3);
  for (const s of [-1, 1]) for (const [a, b, c, r] of [[-7, 5, 5, 5.2], [0, 6.5, 5, 6.6], [7, 5, 5, 5], [-3, 4, 9, 4.4], [4, 4, 9, 4.2]]) {
    const cx = 28 + s * 19 + a; for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) for (let z = -7; z <= 7; z++) if (Math.hypot(x, y, z) < r && b + y >= 0) g.put(cx + x, b + y, c + z, b + y < 2 ? "#cfe0ee" : "#ffffff");
  }
  return g.cells();
};

/** One of each, for counting and for shape questions: a red apple, */
export const apple = () => {
  const g = new Grid(), R = 13;
  for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
    const h = Math.hypot(x, z), wide = R * (y < 0 ? 1 - ((-y / R) ** 2) * 0.32 : 1), top = 11 - 5 * Math.exp(-((h / 4.2) ** 2)), low = -12 + 3 * Math.exp(-((h / 3.4) ** 2));
    if (h > wide || y > top || y < low || Math.hypot(h / wide, y / 13.4) > 1.02) continue;
    g.put(x, y, z, Math.hypot(x + 6, y - 5, z - 9) < 3 ? "#f79a8c" : y < -9 ? "#b8322c" : h < 3 && y > 4 ? "#c9a23a" : "#e0453c");
  }
  for (let y = 5; y < 17; y++) g.box(Math.round((y - 5) / 6), y, 0, 2, 1, 2, "#6b4423");
  for (let x = 0; x < 11; x++) { const w = Math.round(Math.sin(((x + 0.5) / 11) * 3.14159) * 3); for (let z = -w; z <= w; z++) g.box(3 + x, 13 + Math.round(x * 0.35) + Math.round((z + 3) * 0.5), z, 1, 2, 1, z === 0 ? "#2f8146" : "#58b86f"); }
  return g.cells();
};
/** a round cookie, */
export const cookie = () => {
  const g = new Grid(), R = 17, chips = [[-7, 7], [5, 9], [0, 1], [-10, -4], [9, -1], [-3, -10], [7, -9], [12, 6], [-13, 3]];
  g.flat(35, 35, 6, (x, y, z) => { const a = x - R, b = y - R, r = Math.hypot(a, b); if (r > (z === 0 || z === 5 ? 16.2 : 17.2)) return null; if (z < 5) return "#b9783c"; return r > 14.6 ? "#c98a4a" : (a * 7 + b * 13 + 400) % 29 === 0 ? "#eec286" : "#dfa562"; });
  for (const [a, b] of chips) for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (Math.hypot(x, y) < 2.3) g.box(R + a + x, R + b + y, 5, 1, 1, Math.hypot(x, y) < 1.5 ? 3 : 2, x === -1 && y === 1 ? "#8a5a3c" : "#54301c");
  return g.cells();
};
/** a slice of pizza, point down, */
export const pizzaSlice = () => {
  const g = new Grid(), W = 40, H = 42, P = [[10, 30], [28, 30], [19, 25], [23, 16], [19, 7]];
  g.flat(W, H, 5, (x, y, z) => {
    const w = (y + 1.5) / 36 * 19.5, dx = Math.abs(x - 19.5); if (dx > Math.min(w, 19.5) || (y > 39 && dx > 18)) return null;
    if (y > 35) return z === 4 && y > 39 ? "#e8b56c" : z === 4 ? "#d99a4e" : "#c0803a";
    if (z < 3) return "#d99a4e"; if (z === 3) return "#c8402f";
    if (P.some(([a, b]) => Math.hypot(x - a, y - b) < 3.4)) return P.some(([a, b]) => Math.hypot(x - a + 1, y - b - 1) < 1.2) ? "#e0705c" : "#c0392b";
    if (dx > w - 1.2) return "#e8b040"; if ((x * 5 + y * 11) % 41 === 0) return "#4f9a4a"; return "#ffd566";
  });
  g.box(1, 36, 5, 38, 4, 2, (x, y) => (y === 3 ? "#e8b56c" : "#d99a4e"));
  return g.cells();
};
/** a plain egg, */
export const egg = () => {
  const g = new Grid();
  for (let x = -12; x <= 12; x++) for (let y = -14; y <= 18; y++) for (let z = -12; z <= 12; z++) { const h = Math.hypot(x, z) / 12.2, v = y < 0 ? y / 14.2 : y / 18.2; if (h * h + v * v <= 1) g.put(x, y, z, Math.hypot(x + 5, y - 6, z - 9) < 2.6 ? "#ffffff" : y < -10 ? "#e6d6bd" : "#fbf1df"); }
  return g.cells();
};
/** one flower facing you, */
export const flower = () => {
  const g = new Grid(), cy = 34;
  g.box(18, 0, 2, 3, 24, 3, (x) => (x === 0 ? "#58b86f" : "#3fa35a"));
  g.flat(39, 20, 2, (x, y) => { const s = x < 19 ? -1 : 1, u = Math.abs(x - 19), d = y - 3 - u * 0.7; return u > 0 && u < 13 && Math.abs(d) < Math.sin((u / 13) * 3.14159) * 3.2 ? (Math.abs(d) < 0.7 ? "#2f8146" : s < 0 ? "#58b86f" : "#46b066") : null; }, 3);
  g.flat(39, 54, 4, (x, y, z) => {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28318, px = 19 + Math.sin(a) * 10, py = cy + Math.cos(a) * 10, r = Math.hypot(x - px, y - py); if (r < 7.4) return z === 3 ? (r > 6.2 ? "#ffd3e2" : Math.hypot(x - 19, y - cy) < 8.5 ? "#e8739c" : "#f7a3c0") : "#e8739c"; }
    return Math.hypot(x - 19, y - cy) < 6 ? "#e8739c" : null;
  }, 3);
  g.flat(39, 54, 3, (x, y, z) => { const r = Math.hypot(x - 19, y - cy); return r < (z === 2 ? 3.6 : 5) ? (z === 2 ? "#ffe08a" : "#ffc93c") : null; }, 7);
  return g.cells();
};
/** and a pointed tent, its front a triangle. */
export const tent = () => {
  const g = new Grid(), W = 48, H = 40, D = 34;
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const dx = Math.abs(x - 23.5), w = 23.8 * (1 - y / H); if (dx > w) continue;
    const skin = dx > w - 2, door = 11 * (1 - y / 30), front = z === D - 1;
    if (front && !skin) { if (dx < door) continue; g.put(x, y, z, dx < door + 1.6 ? "#fff3d6" : "#f2994a"); }
    else if (skin) g.put(x, y, z, front ? "#fff3d6" : Math.floor(z / 6) % 2 ? "#f2994a" : "#e0803a");
    else if (y === 0) g.put(x, y, z, "#8a5a34"); else if (z === 0) g.put(x, y, z, "#5a3a24");
  }
  g.box(23, H - 1, D - 1, 2, 7, 1, "#6b4423").box(25, H + 2, D - 1, 7, 4, 1, (x) => (x < 5 ? "#e0453c" : "#f07a6e"));
  return g.cells();
};

/** A bumblebee that still reads when it's small: yellow first, two stripes, blue wings. (The garden's bee is made to be seen from above.) */
export const bumblebee = () => boxes([
  [3.2, 3.0, 4.4, 0, 0.75, -0.6, "#ffc93c"], [2.6, 3.5, 3.8, 0, 0.5, -0.6, "#ffc93c"], [2.6, 0.25, 3.8, 0, 3.75, -0.6, "#ffdc7a"],
  ...[-0.4, -2.2].flatMap((z) => [[3.25, 3.05, 0.8, 0, 0.72, z, "#33241c"], [2.65, 3.6, 0.8, 0, 0.45, z, "#33241c"]]), [0.75, 0.75, 0.75, 0, 1.75, -3.1, "#33241c"],
  [2.75, 2.5, 1.75, 0, 1.1, 2.3, "#ffd75e"], ...pair((s) => [[0.25, 1.0, 0.25, s * 0.75, 3.5, 2.6, "#33241c"], [0.5, 0.5, 0.5, s * 0.75, 4.4, 2.75, "#33241c"]]),
  ...pair((s) => [[1.75, 0.35, 2.0, s * 1.6, 3.9, -0.6, "#bfe3fa"], [1.25, 0.35, 2.4, s * 2.6, 4.3, -0.8, "#d6eefc"], [0.5, 0.25, 0.25, s * 0.85, 1.6, 3.15, "#f59a8a"]]),
  [0.75, 0.25, 0.25, 0, 1.6, 3.15, "#5a341c"], ...eye(0.8, 2.1, 3.15),
], 4);

/** By the name a picture's scene line uses. The thinking boy is a pose of his own child (child-think.vox), not a thing. */
export const THINGS = { bear, elephant, jar, door, scissors, window: windowPane, tv, magnet, scale, palette, "puzzle-piece": puzzle, "soccer-ball": ball, kite, target, rainbow, apple, cookie, "pizza-slice": pizzaSlice, "plain-egg": egg, flower, "pointed-tent": tent, bumblebee };
