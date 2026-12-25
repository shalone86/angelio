// The learning things drawn from cubes: snap blocks, shapes, letter tiles, signs, fraction pies and bars, clocks, rulers…
export const T = { black: ["#2f343d", "#555d6b", "#1b1e24"], blue: ["#1d7fe0", "#4b9df0", "#1767bb"], gold: ["#ffc93c", "#ffdc7a", "#e2a818"], red: ["#e0453c", "#f07a6e", "#b8322c"], green: ["#3fa35a", "#6cc284", "#2f8146"], purple: ["#8a4ab0", "#a873cb", "#6c3790"], orange: ["#f08a2c", "#f8ab62", "#cb6d17"], white: ["#fbf6ea", "#ffffff", "#e2d8c2"], pink: ["#f08bb0", "#f8b3cc", "#d06a92"], gray: ["#b9c4cf", "#d6dee6", "#94a1ae"] };
export const lay = (c) => c.map(([x, y, z, k]) => [y, x, z, k]);
/** n snap blocks in a tower, with a stud on top (his toy blocks' look). */
export function block(t, n = 1, N = 8) {
  const o = [], [a, b, d] = T[t];
  for (let q = 0; q < n; q++) for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    if (x > 0 && x < N - 1 && y > 0 && y < N - 1 && z > 0 && z < N - 1) continue;
    const e = (x === 0 || x === N - 1) + (y === 0 || y === N - 1) + (z === 0 || z === N - 1);
    if (e !== 3) o.push([x, y + q * N, z, e === 2 ? (y === N - 1 ? b : d) : a]);
  }
  for (let x = 2; x < N - 2; x++) for (let z = 2; z < N - 2; z++) if (!((x === 2 || x === N - 3) && (z === 2 || z === N - 3))) for (let y = 0; y < 2; y++) o.push([x, n * N + y, z, y ? b : a]);
  return o;
}
const TEST = {
  circle: (x, y) => x * x + y * y < 1, square: () => true, triangle: (x, y) => Math.abs(x) < (1 - y) / 2 + 0.03,
  star: (x, y) => { const r = Math.hypot(x, y + 0.05), a = Math.atan2(x, y + 0.05), k = ((a * 5 / 6.2832) % 1 + 1) % 1, m = Math.abs(k > 0.5 ? k - 1 : k) * 2; return r < 1.02 - m * 0.58; },
  heart: (x, y) => { const X = x * 1.18, Y = y * 1.15 + 0.12; return (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y < 0; },
  pentagon: (x, y) => poly(5, x, y), hexagon: (x, y) => poly(6, x, y), octagon: (x, y) => poly(8, x, y), rhombus: (x, y) => Math.abs(x) + Math.abs(y) < 1,
  trapezoid: (x, y) => y > -0.7 && y < 0.7 && Math.abs(x) < 0.78 - y * 0.32, rectangle: (x, y) => Math.abs(y) < 0.6, right: (x, y) => x < -y,
  crescent: (x, y) => x * x + y * y < 1 && (x - 0) ** 2 + (y - 0.62) ** 2 > 0.75, moon: (x, y) => x * x + y * y < 1 && (x - 0.55) ** 2 + (y - 0.22) ** 2 > 0.62, sock: (x, y) => (x > -0.5 && x < 0.2 && y > -0.3) || (x > -0.5 && x < 0.85 && y <= -0.3 && y > -0.95 && (x < 0.2 || y < -0.35)),
  bar: (x, y) => Math.abs(y) < 0.3, oval: (x, y) => x * x + (y / 0.66) ** 2 < 1, diamond: (x, y) => Math.abs(x) / 0.84 + Math.abs(y) < 1,
};
const poly = (n, x, y) => { const a = Math.atan2(x, y), s = 6.28318 / n, k = ((a + s / 2) % s + s) % s - s / 2; return Math.hypot(x, y) * Math.cos(k) < Math.cos(s / 2); };
/** A flat standing piece: kind from TEST, painted with a lighter rim. fill(x, y) may give a face color of its own. */
export function slab(kind, t, { N = 24, D = 6, fill } = {}) {
  const o = [], [a, b, d] = T[t], f = TEST[kind], IN = (x, y) => x >= 0 && y >= 0 && x < N && y < N && f((x + 0.5) / N * 2 - 1, (y + 0.5) / N * 2 - 1);
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (IN(x, y)) {
    const rim = !IN(x - 1, y) || !IN(x + 1, y) || !IN(x, y - 1) || !IN(x, y + 1), r2 = !rim && (!IN(x - 2, y) || !IN(x + 2, y) || !IN(x, y - 2) || !IN(x, y + 2));
    const own = fill?.((x + 0.5) / N * 2 - 1, (y + 0.5) / N * 2 - 1, rim);
    for (let z = 0; z < D; z++) if (rim || z === 0 || z === D - 1) o.push([x, y, z, z === D - 1 && own ? own : rim ? (z === 0 || z === D - 1 ? b : d) : r2 ? b : a]);
  }
  return o;
}
/** A round pie cut in n equal parts, k of them colored. */
export const pie = (n, k, t = "red") => slab("circle", "white", { N: 34, fill: (x, y, rim) => {
  const a = ((Math.atan2(x, y) / 6.28318) % 1 + 1) % 1, r = Math.hypot(x, y), near = Math.min((a * n) % 1, 1 - ((a * n) % 1)) / n * 6.28318 * r;
  return rim ? "#8a5a34" : n > 1 && near < 0.045 ? "#8a5a34" : Math.floor(a * n) < k ? T[t][0] : "#fff3d6";
} });
/** A bar of n equal parts, k colored. */
export function parts(n, k, t = "blue", w = 40, h = 9) {
  const o = [], c = Math.max(3, Math.round(w / n));
  for (let i = 0; i < n; i++) for (let x = 0; x < c; x++) for (let y = 0; y < h; y++) for (let z = 0; z < 5; z++) {
    if (z > 0 && z < 4 && y > 0 && y < h - 1 && !(i === 0 && x === 0) && !(i === n - 1 && x === c - 1)) continue;
    const line = y === 0 || y === h - 1 || x === 0 || (i === n - 1 && x === c - 1);
    o.push([i * c + x, y, z, line ? "#183153" : i < k ? T[t][0] : "#fff8e8"]);
  }
  return o;
}
/** rows × cols of little cubes standing up (an array), or a floor of them; color(r, c) picks each one. */
export function grid(rows, cols, color = () => "blue", S = 5) {
  const o = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [a, b, d] = T[color(r, c)] ?? T.blue; for (let x = 0; x < S - 1; x++) for (let y = 0; y < S - 1; y++) for (let z = 0; z < 4; z++) o.push([c * S + x, r * S + y, z, z === 3 ? (y === S - 2 ? b : a) : d]); }
  return o;
}
/** A solid box of unit cubes w × h × d (volume), every cube with its own edges. */
export function cubes(w, h, d, t = "blue", S = 6) {
  const o = [], [a, b, e] = T[t], W = w * S, H = h * S, D = d * S;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) { if (x && y && z && x < W - 1 && y < H - 1 && z < D - 1) continue; const n = [x, y, z].filter((v) => v % S === 0 || v % S === S - 1).length; o.push([x, y, z, n > 1 ? e : y === H - 1 ? b : a]); }
  return o;
}
const FONT = { A: "0e11111f111111", B: "1e11111e11111e", C: "0f10101010100f", D: "1e11111111111e", E: "1f10101e10101f", F: "1f10101e101010", G: "0f10101711110f", H: "1111111f111111", I: "0e04040404040e", J: "0701010101110e", K: "11121418141211", L: "1010101010101f", M: "111b1515111111", N: "11191513111111", O: "0e11111111110e", P: "1e11111e101010", Q: "0e11111115120d", R: "1e11111e141211", S: "0f10100e01011e", T: "1f040404040404", U: "1111111111110e", V: "11111111110a04", W: "1111111515150a", X: "11110a040a1111", Y: "11110a04040404", Z: "1f01020408101f",
  a: "00000e010f110f", b: "10101e1111111e", c: "00000f1010100f", d: "01010f1111110f", e: "00000e111f100e", f: "0609081c080808", g: "000f11110f010e", h: "10101e11111111", i: "04000c0404040e", j: "0200060202120c", k: "10101214181412", l: "0c04040404040e", m: "00001a15151515", n: "00001e11111111", o: "00000e1111110e", p: "001e11111e1010", q: "000f11110f0101", r: "00001619101010", s: "00000f100e011e", t: "08081c08080906", u: "0000111111130d", v: "00001111110a04", w: "0000111515150a", x: "0000110a040a11", y: "001111110f010e", z: "00001f0204081f",
  0: "0e11131519110e", 1: "040c040404040e", 2: "0e11010204081f", 3: "1e01010e01011e", 4: "02060a121f0202", 5: "1f101e0101110e", 6: "0608101e11110e", 7: "1f010204080808", 8: "0e11110e11110e", 9: "0e11110f01020c",
  "+": "0004041f040400", "-": "0000001f000000", "×": "00110a040a1100", "÷": "0004001f000400", "=": "00001f001f0000", "?": "0e110102040004", "!": "04040404040004", ".": "00000000000c0c", ",": "000000000c0408", "'": "0c040800000000", ">": "08040201020408", "<": "02040810080402", "%": "18190204081303", "$": "040f140e051e04", "¢": "00040f14140f04", "/": "01010204081010", "→": "0004021f020400", "←": "0004081f080400", "“": "09121b00000000", "✓": "00010112140800", "□": "1f11111111111f", ":": "000c0c000c0c00", " ": "00000000000000" };
const lit = (ch, x, y) => { const g = FONT[ch]; if (!g) throw new Error(`front-pics: no letter "${ch}"`); return (parseInt(g.slice(y * 2, y * 2 + 2), 16) >> (4 - x)) & 1; };
// Pale colors are hard to read on a cream tile, so their letters are darker.
const INKS = { gold: "#b87a00", gray: "#5d6b79", pink: "#c2477a", orange: "#cb6d17" };
/** Letters as wooden tiles standing side by side, one tile a letter ("sh"), or with join one long tile. */
export function tiles(text, t = "blue", { join = false, M = 2 } = {}) {
  const o = [], N = 9 * M, D = 5, chars = [...text], [, , dark] = T[t], ink = INKS[t] ?? T[t][0];
  const w = join ? 6 * chars.length + 3 : 9;
  const one = (x0, w, letters) => { const W = w * M; for (let x = 0; x < W; x++) for (let y = 0; y < N + M * 2; y++) for (let z = 0; z < D; z++) {
    const H = N + M * 2, rim = x === 0 || y === 0 || x === W - 1 || y === H - 1; if (!rim && z && z < D - 1) continue; if ((x === 0 || x === W - 1) && (y === 0 || y === H - 1)) continue;
    const cx = Math.floor(x / M) - 2, cy = 8 - Math.floor(y / M), i = Math.floor(cx / 6), lx = cx - i * 6;
    const on = z === D - 1 && i >= 0 && i < letters.length && lx < 5 && cy >= 0 && cy < 7 && lit(letters[i], lx, cy);
    o.push([x0 + x, y, z, on ? ink : rim ? (z === D - 1 ? ink : dark) : "#fffaf0"]);
  } };
  if (join) one(0, w, chars); else chars.forEach((c, i) => one(i * (N + 1), 9, [c]));
  return o;
}
/** One big sign or letter with no tile, thick like a toy. */
export function sign(text, t = "orange", M = 3) {
  const o = [], [a, b, d] = T[t];
  [...text].forEach((ch, i) => { for (let x = 0; x < 5 * M; x++) for (let y = 0; y < 7 * M; y++) if (lit(ch, Math.floor(x / M), 6 - Math.floor(y / M))) for (let z = 0; z < 5; z++) o.push([i * 6 * M + x, y, z, z === 4 ? a : z === 0 ? d : b]); });
  return o;
}
const INK = "#183153";
const strokes = (list, half) => (x, y) => { for (const [x1, y1, x2, y2, c, w = half] of list) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, k = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (L * L))); if (Math.hypot(x - x1 - k * (x2 - x1), y - y1 - k * (y2 - y1)) < w) return c; } };
/** A clock face at h:m. */
export function clock(h, m, t = "red") {
  const hand = (turn, len, c, w) => [0, 0, Math.sin(turn * 6.28318) * len, Math.cos(turn * 6.28318) * len, c, w];
  const hands = strokes([hand((h % 12 + m / 60) / 12, 0.45, INK, 0.075), hand(m / 60, 0.72, T.red[0], 0.055)]);
  const ticks = strokes(Array.from({ length: 12 }, (_, i) => { const s = Math.sin(i / 12 * 6.28318), c = Math.cos(i / 12 * 6.28318), r = i % 3 ? 0.8 : 0.72; return [s * r, c * r, s * 0.85, c * 0.85, INK, 0.04]; }));
  return slab("circle", t, { N: 44, D: 7, fill: (x, y) => Math.hypot(x, y) > 0.92 ? null : hands(x, y) ?? ticks(x, y) ?? "#fffaf0" });
}
/** A card with a drawing on it: lines [[x1, y1, x2, y2, color, half-width]] in −1…1, on white or squared paper. */
export function card(list, { t = "blue", squares = 0, N = 44, fill } = {}) {
  const s = strokes(list, 0.05);
  return slab("square", t, { N, D: 4, fill: (x, y) => Math.max(Math.abs(x), Math.abs(y)) > 0.93 ? null : s(x, y) ?? fill?.(x, y) ?? (squares && [x, y].some((v) => Math.abs(((v + 1) / 2 * squares) % 1) < squares / N) ? "#c3d9ee" : "#fffaf0") });
}
/** A yellow ruler with n marks. */
export function ruler(n = 6, S = 9) {
  const o = []; for (let x = 0; x < n * S + 1; x++) for (let y = 0; y < 12; y++) for (let z = 0; z < 2; z++) o.push([x, y, z, z && y > (x % S === 0 ? 5 : x % S === Math.round(S / 2) ? 7 : 11) ? INK : y === 0 || y === 11 ? T.gold[2] : T.gold[0]]);
  return o;
}
/** Bars of a graph on a base line. */
export function bars(...hs) {
  const C = ["red", "blue", "green", "gold", "purple"], o = [];
  for (let x = -2; x < hs.length * 8; x++) for (let z = 0; z < 8; z++) o.push([x, 0, z, INK]);
  hs.forEach((h, i) => { const [a, b, d] = T[C[i % 5]]; for (let x = 0; x < 6; x++) for (let y = 1; y <= h * 5; y++) for (let z = 1; z < 7; z++) if (!x || x === 5 || z === 1 || z === 6 || y === h * 5) o.push([i * 8 + x, y, z, y === h * 5 ? b : x === 5 ? d : a]); });
  return o;
}
/** A coin standing up with its value: 1¢ copper, others silver. */
export const coin = (v) => { const txt = String(v), copper = v === 1, w = txt.length * 6 - 1; const base = slab("circle", copper ? "orange" : "gray", { N: 30, D: 5, fill: (x, y, rim) => { if (rim) return null; const px = Math.floor((x + 1) * 15 - (30 - w * 2) / 2) / 2, py = Math.floor((1 - (y + 1) / 2) * 30 - 8) / 2, i = Math.floor(px / 6), lx = Math.floor(px - i * 6), ly = Math.floor(py); return i >= 0 && i < txt.length && lx < 5 && ly >= 0 && ly < 7 && lit(txt[i], lx, ly) ? INK : null; } }); return base; };
/** A dollar bill. */
export const bill = (v = 1) => { const o = [], W = 46, H = 22, txt = "$" + v; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < 2; z++) { const rim = x < 2 || y < 2 || x > W - 3 || y > H - 3, px = Math.floor((x - (W - txt.length * 12) / 2) / 2), py = Math.floor((H - 1 - y - 4) / 2), i = Math.floor(px / 6), lx = px - i * 6; o.push([x, y, z, rim ? "#4f8f5f" : i >= 0 && i < txt.length && lx < 5 && py >= 0 && py < 7 && lit(txt[i], lx, py) ? "#2f6b40" : "#bfe0b8"]); } return o; };
/** A sheet of writing: n lines, some words colored, with an optional pencil mark color. */
export const page = (n = 5, { hot = [], t = "blue", indent = false } = {}) => { const o = [], W = 30, H = 38; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < 2; z++) { const line = Math.floor((H - 5 - y) / 6), r = (H - 5 - y) % 6, on = z && r < 2 && y < H - 4 && line >= 0 && line < n && x > (indent && !line ? 8 : 3) && x < (line === n - 1 ? 18 : W - 4) && x % 7 !== 3; o.push([x, y, z, on ? (hot.includes(line) ? T[t][0] : "#7c8794") : x === 0 || y === 0 || x === W - 1 || y === H - 1 ? "#cdbf9f" : "#fffaf0"]); } return o; };
/** A pencil standing on its point. */
export const pencil = (t = "gold") => { const o = [], [a, b, d] = T[t]; for (let y = 0; y < 34; y++) { const r = y < 2 ? 0.6 : y < 7 ? 0.6 + (y - 1) * 0.42 : 3; for (let x = -3; x < 4; x++) for (let z = -3; z < 4; z++) if (Math.hypot(x, z) <= r + 0.2) o.push([x, y, z, y < 2 ? INK : y < 7 ? "#efcf9c" : y > 30 ? "#f08bb0" : y > 28 ? "#b9c4cf" : x < -1 ? b : x > 1 ? d : a]); } return o; };
/** A pencil lying down, L cubes long, point on the left: every length is just as thick, so a longer one really is longer. */
export function longPencil(L, t = "gold") {
  const o = [], [a, b, d] = T[t];
  for (let x = 0; x < L; x++) { const r = x < 7 ? 0.7 + x * 0.42 : 3.4; for (let y = -3; y < 4; y++) for (let z = -3; z < 4; z++) if (Math.hypot(y, z) <= r) o.push([x, y + 3, z, x < 2 ? "#3a4654" : x < 7 ? "#f4d9b0" : x >= L - 4 ? "#f08bb0" : x >= L - 6 ? "#b9c4cf" : y > 1 ? b : y < -1 ? d : a]); }
  return o;
}
/** A snake lying straight, L cubes long, head on the right, as thick at every length. */
export function longSnake(L, t = "green") {
  const o = [], [a, b, d] = T[t];
  for (let x = 0; x < L; x++) {
    const head = x >= L - 9, r = head ? (x >= L - 2 ? 2.7 : 3.7) : Math.min(2.6, 1 + x * 0.25), w = head ? 0 : Math.round(Math.sin(x / 2.6) * 1.2 * Math.min(1, (L - 9 - x) / 5));
    for (let y = -4; y < 5; y++) for (let z = -4; z < 5; z++) if (Math.hypot(y, z) <= r) {
      const eye = x >= L - 5 && x < L - 3 && y >= 1 && y < 3 && z >= 2;
      o.push([x, y + 4 + (head ? 0 : w), z, eye ? (x === L - 4 && y === 1 ? "#183153" : "#ffffff") : !head && x % 8 < 2 ? "#ffc93c" : y > 1 ? b : y < -1 ? d : a]);
    }
  }
  for (let x = 0; x < 3; x++) o.push([L + x, 3, 0, "#e0453c"]);
  return o;
}
/** A speech bubble with text in it. */
export const bubble = (text = "…", t = "blue") => { const chars = [...text], M = 2, w = Math.max(22, chars.length * 6 * M + 8), h = 24, o = []; const inside = (x, y) => { const rx = Math.min(x, w - 1 - x), ry = Math.min(y, h - 1 - y); return rx >= 0 && ry >= 0 && !(rx + ry < 4); }; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (inside(x, y)) for (let z = 0; z < 3; z++) { const rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1), px = Math.floor((x - (w - chars.length * 12 + 2) / 2) / 2), py = Math.floor((h - 1 - y - 5) / 2), i = Math.floor(px / 6), lx = px - i * 6; o.push([x, y + 7, z, rim ? T[t][0] : z === 2 && chars[i] && chars[i] !== "…" && lx >= 0 && lx < 5 && py >= 0 && py < 7 && lit(chars[i], lx, py) ? INK : z === 2 && text === "…" && y > 9 && y < 14 && [5, 10, 15].some((k) => x > k && x < k + 4) ? INK : "#ffffff"]); } for (let y = 0; y < 7; y++) for (let x = 5; x < 5 + y; x++) for (let z = 0; z < 3; z++) o.push([x, y, z, x === 5 || x === 4 + y ? T[t][0] : "#ffffff"]); return o; };
