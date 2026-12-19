// The props a kitchen's decor (decor.js) is dressed with: made of blocks, built from the kit (decor-kit.js).
// Everything is small and flat to the wall, because the camera looks at the kitchen from the front and above: what shows is a
// strip of back wall between the awning and the counter, the two windows, the shelf, the awning's front and the canopy's top.
// Still blocks go into the kit's merged meshes (S lit, L self-lit); a prop with `move` is made of real meshes on a pivot, so it can swing.
// Never in front of the counter, the stations, the food, the cook or anything tappable (decor.js says where, test/decor.test.js checks).

export const WZ = -3.8;          // the middle of things hung on the back wall (its face is z -3.9)
export const WIN = {             // the two windows' glass (scene.js): [x0, x1, y0, y1]
  right: [1.45, 4.15, 2.65, 4.55],
  left: [-4.89, -3.91, 2.975, 4.625],
};
const SILL = { right: [1.1, 4.5, 2.33], left: [-5.15, -3.65, 2.68] }; // [x0, x1, y] of the frame's bottom

const hex = (n) => n; // (colors are CSS strings)

/** Where to paint: still blocks into the kit's batches, or (with `move`) real blocks on a pivot that sways. */
export function pen(k, ox, oy, oz, { move = 0, unlit = false, speed = 0.9, axis = "z" } = {}) {
  if (move) {
    const g = k.G(ox, oy, oz), ph = k.rnd() * 6, sp = speed * (0.8 + k.rnd() * 0.5), mk = unlit ? k.BL : k.B;
    k.anims.push((t) => { g.rotation[axis] = move * Math.sin(t * sp + ph) + move * 0.35 * Math.sin(t * sp * 1.9 + ph); });
    return { b: (w, h, d, x, y, z, c) => mk(w, h, d, x, y, z, c, g), g };
  }
  const mk = unlit ? k.L : k.S;
  return { b: (w, h, d, x, y, z, c) => mk(w, h, d, ox + x, oy + y, oz + z, c), g: null };
}

// ── things that hang ──
/** A pot, pan, ladle, whisk, spoon or kettle hanging from a hook at (x, yTop, z). */
export function hangPot(k, x, yTop, z, { kind = "pot", col = "#c8773a", rim = "#e8a35c", size = 1, move = 0.05 } = {}) {
  const s = size, p = pen(k, x, yTop, z, { move });
  p.b(0.04, 0.3 * s, 0.04, 0, -0.3 * s, 0, "#3a2c20");
  const t = -0.3 * s;
  if (kind === "pot") { p.b(0.6 * s, 0.44 * s, 0.34 * s, 0, t - 0.44 * s, 0, col); p.b(0.7 * s, 0.07 * s, 0.4 * s, 0, t - 0.09 * s, 0, rim); p.b(0.12 * s, 0.1 * s, 0.1 * s, -0.4 * s, t - 0.22 * s, 0, rim); p.b(0.12 * s, 0.1 * s, 0.1 * s, 0.4 * s, t - 0.22 * s, 0, rim); }
  else if (kind === "pan") { p.b(0.07 * s, 0.5 * s, 0.06 * s, 0, t - 0.5 * s, 0, "#3a2c20"); p.b(0.64 * s, 0.64 * s, 0.07 * s, 0, t - 1.12 * s, 0, rim); p.b(0.48 * s, 0.48 * s, 0.08 * s, 0, t - 1.04 * s, 0, col); }
  else if (kind === "ladle") { p.b(0.07 * s, 0.85 * s, 0.05 * s, 0, t - 0.85 * s, 0, rim); p.b(0.3 * s, 0.26 * s, 0.14 * s, 0, t - 1.1 * s, 0, col); }
  else if (kind === "spoon") { p.b(0.07 * s, 0.8 * s, 0.05 * s, 0, t - 0.8 * s, 0, "#b98a52"); p.b(0.22 * s, 0.3 * s, 0.05 * s, 0, t - 1.1 * s, 0, "#d2a46a"); }
  else if (kind === "whisk") { p.b(0.08 * s, 0.4 * s, 0.06 * s, 0, t - 0.4 * s, 0, rim); for (const dx of [-0.12, 0, 0.12]) p.b(0.03 * s, 0.4 * s, 0.05 * s, dx * s, t - 0.8 * s, 0, col); p.b(0.3 * s, 0.04 * s, 0.05 * s, 0, t - 0.8 * s, 0, rim); }
  else if (kind === "kettle") { p.b(0.55 * s, 0.4 * s, 0.4 * s, 0, t - 0.5 * s, 0, col); p.b(0.3 * s, 0.07 * s, 0.26 * s, 0, t - 0.12 * s, 0, rim); p.b(0.22 * s, 0.1 * s, 0.1 * s, 0.36 * s, t - 0.35 * s, 0, rim); p.b(0.4 * s, 0.05 * s, 0.05 * s, 0, t - 0.05 * s, 0, "#3a2c20"); }
  else if (kind === "knife") { p.b(0.08 * s, 0.3 * s, 0.05 * s, 0, t - 0.3 * s, 0, "#4a2e1a"); p.b(0.15 * s, 0.55 * s, 0.04 * s, 0, t - 0.85 * s, 0, "#cfd6dc"); }
  else if (kind === "cleaver") { p.b(0.08 * s, 0.26 * s, 0.05 * s, 0, t - 0.26 * s, 0, "#4a2e1a"); p.b(0.42 * s, 0.34 * s, 0.04 * s, 0, t - 0.6 * s, 0, "#cfd6dc"); p.b(0.05 * s, 0.05 * s, 0.05 * s, 0, t - 0.5 * s, 0, "#6a7480"); }
  else if (kind === "saw") { p.b(0.1 * s, 0.22 * s, 0.05 * s, 0, t - 0.22 * s, 0, "#7a4a2a"); p.b(0.22 * s, 0.7 * s, 0.03 * s, 0, t - 0.92 * s, 0, "#bfc6cc"); p.b(0.04 * s, 0.7 * s, 0.04 * s, 0.12 * s, t - 0.92 * s, 0, "#8a929a"); }
  else if (kind === "hammer") { p.b(0.07 * s, 0.6 * s, 0.05 * s, 0, t - 0.6 * s, 0, "#8a5a2a"); p.b(0.36 * s, 0.14 * s, 0.1 * s, 0, t - 0.74 * s, 0, "#6a7480"); }
  else if (kind === "colander") { p.b(0.6 * s, 0.36 * s, 0.34 * s, 0, t - 0.4 * s, 0, col); for (const dx of [-0.16, 0, 0.16]) p.b(0.05 * s, 0.05 * s, 0.36 * s, dx * s, t - 0.28 * s, 0, rim); }
  return p.g;
}
/** A bar on the wall with hooks. */
export function rail(k, x0, x1, y, z = WZ, col = "#6a4a2a") {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  k.S(w, 0.07, 0.07, cx, y, z, col); k.S(0.1, 0.22, 0.12, x0, y - 0.1, z, col); k.S(0.1, 0.22, 0.12, x1, y - 0.1, z, col);
}
/** A hanging string of round things (garlic, onions, chilies, tomatoes, lemons, sausages): alternating left and right. */
export function strand(k, x, yTop, z, { n = 5, col = "#f1ead6", col2 = null, size = 0.2, pitch = 0.2, cord = "#8a6a3a", zig = 0.07, move = 0.05, tail = null } = {}) {
  const p = pen(k, x, yTop, z, { move }), len = n * pitch;
  p.b(0.03, len + 0.1, 0.03, 0, -len - 0.08, 0, cord);
  for (let i = 0; i < n; i++) { const c = col2 && i % 2 ? col2 : col, wide = i === 0 ? 0.8 : 1; p.b(size * wide, size * 0.95, size * 0.85, (i % 2 ? zig : -zig), -(i + 1) * pitch - 0.02, 0, c); }
  if (tail) p.b(size * 0.5, size * 0.4, size * 0.5, 0, -len - 0.2, 0, tail);
  return p.g;
}
/** A bunch hung upside down (herbs, lavender, wheat, dried flowers): thin at the top. */
export function sprig(k, x, yTop, z, { c1 = "#3e7a48", c2 = "#5ca365", c3 = null, h = 0.55, w = 0.4, move = 0.05 } = {}) {
  const p = pen(k, x, yTop, z, { move });
  p.b(0.04, 0.2, 0.04, 0, -0.2, 0, "#6a4a2a"); p.b(0.12, 0.08, 0.1, 0, -0.3, 0, "#b98a52");
  const rows = [[0.5, c1], [0.8, c2], [1, c1], [0.7, c3 ?? c2]];
  rows.forEach(([f, c], i) => p.b(w * f, h / 4, 0.2, 0, -0.3 - (i + 1) * (h / 4), 0, c));
  return p.g;
}

/** A garland draped between two points. `dots` are berries, flowers or beads (every third block); `lights` twinkle. */
export function swag(k, x1, y1, x2, y2, z, { sag = 0.35, col = "#2f7a3c", col2 = "#1f5e2c", dots = ["#d62828", "#e3b341"], n = 14, size = 0.26, depth = 0.22, lights = null } = {}) {
  const bulbs = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u - Math.sin(u * Math.PI) * sag;
    k.S(size * 1.2, size * 1.2, depth, x, y - size / 2, z, i % 2 ? col : col2);
    if (dots && i % 3 === 1) k.S(size * 0.6, size * 0.6, depth + 0.1, x, y - size * 0.4, z + 0.06, dots[((i / 3) | 0) % dots.length]);
    if (lights && i % 2 === 0) bulbs.push({ o: k.BL(size * 0.55, size * 0.55, size * 0.55, x, y - size * 0.7, z + 0.12, lights[(i / 2 | 0) % lights.length]), ph: i * 1.3 });
  }
  if (bulbs.length) k.anims.push((t) => { for (const b of bulbs) b.o.scale.setScalar(size * 0.55 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + b.ph)))); });
}
/** A string of little flags between two points (every one a lit block pair), a few of them waving. */
export function bunting(k, x1, y1, x2, y2, z, cols, { n = 10, sag = 0.3, size = 0.34, wave = 3 } = {}) {
  k.S(Math.abs(x2 - x1), 0.04, 0.04, (x1 + x2) / 2, Math.min(y1, y2) - sag * 0.5, z, "#8a6a3a");
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u - Math.sin(u * Math.PI) * sag, c = cols[i % cols.length];
    const p = pen(k, x, y, z, { move: i % Math.max(1, Math.round(n / wave)) === 1 ? 0.12 : 0, speed: 2.2 });
    p.b(size, size * 0.55, 0.05, 0, -size * 0.55, 0, c); p.b(size * 0.55, size * 0.4, 0.05, 0, -size * 0.95, 0, c);
  }
}
/** A wreath on the wall (a ring of leaf blocks, berries, a bow). */
export function wreath(k, x, y, z, { r = 0.45, col = "#2f7a3c", col2 = "#1f5e2c", dots = ["#d62828"], ribbon = "#d62828", n = 14, size = 0.22, lights = null } = {}) {
  const bulbs = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    k.S(size, size, 0.2, px, py - size / 2, z, i % 2 ? col : col2);
    if (i % 4 === 2 && dots) k.S(size * 0.55, size * 0.55, 0.28, px, py - size * 0.3, z + 0.04, dots[(i / 4 | 0) % dots.length]);
    if (lights && i % 3 === 0) bulbs.push({ o: k.BL(size * 0.45, size * 0.45, size * 0.45, px, py - size * 0.2, z + 0.15, lights[(i / 3 | 0) % lights.length]), ph: i });
  }
  if (ribbon) { k.S(0.32, 0.16, 0.1, x, y - r - 0.12, z + 0.1, ribbon); k.S(0.1, 0.3, 0.08, x - 0.12, y - r - 0.4, z + 0.1, ribbon); k.S(0.1, 0.3, 0.08, x + 0.12, y - r - 0.4, z + 0.1, ribbon); }
  if (bulbs.length) k.anims.push((t) => { for (const b of bulbs) b.o.scale.setScalar(size * 0.45 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 2.6 + b.ph)))); });
}
/** A small cross, flat on the wall. */
export function cross(k, x, y, z, { h = 0.9, col = "#4a2e1a", edge = null } = {}) {
  const w = h * 0.22; k.S(w, h, 0.1, x, y, z, col); k.S(h * 0.58, w, 0.1, x, y + h * 0.58, z, col);
  if (edge) { k.S(w * 0.35, h * 0.9, 0.12, x, y + h * 0.04, z + 0.01, edge); }
}
/** A lamp that hangs (or sits): a little glass and a flame that flickers. */
export function oilLamp(k, x, y, z, { glass = "#d92638", metal = "#c49532", size = 1 } = {}) {
  const s = size;
  k.S(0.28 * s, 0.05 * s, 0.2 * s, x, y + 0.34 * s, z, metal); k.L(0.2 * s, 0.26 * s, 0.14 * s, x, y + 0.08 * s, z, glass); k.S(0.24 * s, 0.07 * s, 0.18 * s, x, y, z, metal);
  k.flame(x, y + 0.14 * s, z + 0.02, { size: 0.7 * s, hex: "#ffd75e" });
}
/** A candle in a holder (wall sconce or shelf): wax and a flame. */
export function candle(k, x, y, z, { h = 0.34, wax = "#f7ecd2", metal = "#c49532", size = 1, hexFlame = "#ffb02e" } = {}) {
  k.S(0.3 * size, 0.06 * size, 0.2 * size, x, y, z, metal); k.S(0.12 * size, h, 0.12 * size, x, y + 0.06 * size, z, wax);
  k.flame(x, y + 0.06 * size + h, z, { size: 0.8 * size, hex: hexFlame });
}

// ── food and things to cook with (small; they sit on shelves and tables, or hang) ──
export const loaf = (k, x, y, z, s = 1, c = "#d29a52", top = "#e8bb74") => { k.S(0.5 * s, 0.18 * s, 0.3 * s, x, y, z, c); k.S(0.4 * s, 0.1 * s, 0.26 * s, x, y + 0.18 * s, z, top); };
export const round = (k, x, y, z, s = 1, c = "#d29a52", top = "#e8bb74") => { k.S(0.36 * s, 0.14 * s, 0.3 * s, x, y, z, c); k.S(0.26 * s, 0.1 * s, 0.22 * s, x, y + 0.14 * s, z, top); };
export function braid(k, x, y, z, s = 1, c = "#d9a24e", top = "#efc680") {
  for (let i = 0; i < 4; i++) { k.S(0.2 * s, 0.14 * s, 0.26 * s, x + (i - 1.5) * 0.17 * s, y + (i % 2) * 0.06 * s, z, i % 2 ? top : c); }
}
export function pretzel(k, x, y, z, s = 1, c = "#a9622c") { k.S(0.34 * s, 0.07 * s, 0.07, x, y + 0.2 * s, z, c); for (const dx of [-0.12, 0.12]) { k.S(0.07 * s, 0.26 * s, 0.07, x + dx * s, y, z, c); k.S(0.07 * s, 0.07 * s, 0.07, x + dx * 2 * s, y + 0.1 * s, z, c); } k.S(0.1 * s, 0.07 * s, 0.07, x, y + 0.04 * s, z, c); }
export const egg = (k, x, y, z, c = "#e8453f", s = 1) => { k.S(0.14 * s, 0.2 * s, 0.14 * s, x, y, z, c); k.S(0.1 * s, 0.06 * s, 0.1 * s, x, y + 0.2 * s, z, c); };
export const lemon = (k, x, y, z, c = "#f2cf3d", s = 1) => { k.S(0.2 * s, 0.16 * s, 0.16 * s, x, y, z, c); k.S(0.06 * s, 0.05 * s, 0.06, x + 0.12 * s, y + 0.05 * s, z, c); };
export const apple = (k, x, y, z, c = "#c8262f", s = 1) => { k.S(0.2 * s, 0.18 * s, 0.2 * s, x, y, z, c); k.S(0.03, 0.07 * s, 0.03, x, y + 0.18 * s, z, "#5a3a1a"); };
export const pumpkin = (k, x, y, z, s = 1, c = "#e8832a") => { k.S(0.4 * s, 0.26 * s, 0.3 * s, x, y, z, c); k.S(0.28 * s, 0.07 * s, 0.24 * s, x, y + 0.26 * s, z, c); k.S(0.07 * s, 0.1 * s, 0.07, x, y + 0.3 * s, z, "#4a6a2a"); k.S(0.05 * s, 0.26 * s, 0.31 * s, x, y, z, "#cf6c1d"); };
export const tomato = (k, x, y, z, s = 1, c = "#d8332a") => { k.S(0.2 * s, 0.17 * s, 0.18 * s, x, y, z, c); k.S(0.1 * s, 0.04 * s, 0.1, x, y + 0.17 * s, z, "#3f8a3a"); };
export const jar = (k, x, y, z, c = "#e8a722", { lid = "#8a5a2a", s = 1, glass = true } = {}) => { (glass ? k.L : k.S)(0.26 * s, 0.34 * s, 0.2 * s, x, y, z, c); k.S(0.3 * s, 0.07 * s, 0.24 * s, x, y + 0.34 * s, z, lid); };
export function skep(k, x, y, z, s = 1, c = "#d9a940", dark = "#b8862a") { // a straw beehive
  for (let i = 0; i < 5; i++) { const w = (0.9 - i * 0.16) * s; k.S(w, 0.14 * s, w * 0.8, x, y + i * 0.14 * s, z, i % 2 ? dark : c); }
  k.S(0.18 * s, 0.14 * s, 0.1, x, y + 0.05 * s, z + 0.3 * s, "#3a2a14");
}
export function crate(k, x, y, z, w = 0.8, h = 0.3, c = "#9a6a3a") { k.S(w, h, 0.34, x, y, z, c); k.S(w + 0.04, 0.05, 0.36, x, y + h - 0.03, z, "#b98a52"); }
export function pastaRack(k, x, y, z, { w = 1.1, h = 0.9, col = "#8a5a2a", pasta = "#f1dd9a", rods = 3 } = {}) { // pasta drying on a wooden stand
  k.S(0.07, h, 0.08, x - w / 2, y, z, col); k.S(0.07, h, 0.08, x + w / 2, y, z, col); k.S(w + 0.1, 0.06, 0.1, x, y + h, z, col);
  for (let r = 0; r < rods; r++) { const yy = y + h - 0.16 - r * ((h - 0.2) / rods); k.S(w, 0.04, 0.05, x, yy, z, col); for (let i = 0; i < 9; i++) k.S(0.04, 0.2 + (i % 2) * 0.05, 0.04, x - w / 2 + 0.1 + i * ((w - 0.2) / 8), yy - 0.2 - (i % 2) * 0.05, z + 0.03, pasta); }
}

// ── the view out of a window: painted flat on the glass (behind the window bars), so it never lies outside the wall ──
/** `paint(k, win)` gives rect() and dot() that draw into the glass in fractions (0..1) of its width and height. */
export function paint(k, win) {
  const [x0, x1, y0, y1] = WIN[win], W = x1 - x0, H = y1 - y0; let layer = 0;
  const z = () => -3.7 + 0.002 * layer++;
  return {
    W, H, x0, y0, x1, y1,
    rect: (fx0, fx1, fy0, fy1, c) => k.L((fx1 - fx0) * W, (fy1 - fy0) * H, 0.01, x0 + ((fx0 + fx1) / 2) * W, y0 + fy0 * H, z(), c),
    dot: (fx, fy, s, c) => k.L(s, s, 0.01, x0 + fx * W, y0 + fy * H, z(), c),
    at: (fx, fy) => [x0 + fx * W, y0 + fy * H],
    /** a pine or tree: layered blocks (fx, fy base, height in fractions) */
    pine: (fx, fy, h, c1, c2, trunk = "#4a3320") => { const w = Math.min(W * 0.2, h * H * 0.55); k.L(0.05, h * H * 0.2, 0.01, x0 + fx * W, y0 + fy * H, z(), trunk); for (let i = 0; i < 3; i++) k.L(w * (1 - i * 0.3), h * H * 0.27, 0.01, x0 + fx * W, y0 + fy * H + h * H * (0.18 + i * 0.27), z(), i % 2 ? c2 : c1); },
    tree: (fx, fy, h, c1, c2, trunk = "#6a4528") => { const w = Math.min(W * 0.28, h * H * 0.9); k.L(0.06, h * H * 0.45, 0.01, x0 + fx * W, y0 + fy * H, z(), trunk); k.L(w, h * H * 0.38, 0.01, x0 + fx * W, y0 + fy * H + h * H * 0.4, z(), c1); k.L(w * 0.62, h * H * 0.2, 0.01, x0 + fx * W - w * 0.1, y0 + fy * H + h * H * 0.75, z(), c2); },
  };
}
/** Little unlit cubes drifting down through a window (snow, petals, leaves, confetti), each looping on its own beat. */
export function falling(k, win, { n = 6, cols = ["#ffffff"], size = 0.05, speed = 0.12, drift = 0.04, z = -3.655 } = {}) {
  const [x0, x1, y0, y1] = WIN[win], W = x1 - x0, H = y1 - y0, items = [];
  for (let i = 0; i < n; i++) items.push({ o: k.BL(size, size, size * 0.4, x0 + k.R(0.08, 0.92) * W, y0, z, cols[i % cols.length]), fx: k.R(0.08, 0.92), ph: k.rnd(), sp: speed * k.R(0.7, 1.3), wob: k.R(0, 6) });
  k.anims.push((t) => { for (const f of items) { const u = (t * f.sp + f.ph) % 1; f.o.position.set(x0 + f.fx * W + Math.sin(t * 1.3 + f.wob) * drift * W, y1 - u * (H - size) - size / 2, z); } });
}
/** Stars (or lights) that twinkle in a window. */
export function twinkle(k, win, { n = 8, cols = ["#fff6c8", "#ffffff"], size = 0.06, z = -3.658, top = 0.45 } = {}) {
  const [x0, x1, y0, y1] = WIN[win], W = x1 - x0, H = y1 - y0, items = [];
  for (let i = 0; i < n; i++) items.push({ o: k.BL(size, size, 0.01, x0 + k.R(0.06, 0.94) * W, y0 + k.R(top, 0.95) * H, z, cols[i % cols.length]), ph: k.R(0, 6), sp: k.R(1.4, 3) });
  k.anims.push((t) => { for (const s of items) s.o.scale.set(size * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph))), size * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph))), 0.01); });
}
/** A bird that crosses a window now and then (flapping), hidden between. */
export function bird(k, win, { c = "#3a3a46", every = 18, y = 0.62, size = 0.08, phase = 0 } = {}) {
  const [x0, x1, y0, y1] = WIN[win], W = x1 - x0, H = y1 - y0, g = k.G(x0, y0 + y * H, -3.656);
  k.BL(size * 1.6, size * 0.7, 0.02, 0, 0, 0, c, g);
  const wl = k.BL(size * 1.2, size * 0.2, 0.02, -size * 0.6, size * 0.55, 0, c, g), wr = k.BL(size * 1.2, size * 0.2, 0.02, size * 0.6, size * 0.55, 0, c, g);
  g.visible = false;
  k.anims.push((t) => {
    const u = ((t + phase) % every) / 3.2; // crosses in 3.2 s
    if (u > 1) { g.visible = false; return; }
    g.visible = true; g.position.set(x0 + 0.04 * W + u * 0.92 * W, y0 + (y + 0.05 * Math.sin(u * 6)) * H, -3.656);
    const f = Math.sin(t * 16); wl.rotation.z = 0.5 * f; wr.rotation.z = -0.5 * f;
  });
}
/** A butterfly or a bee: a pair of tiny wings circling a flower patch in a window. */
export function flutter(k, win, { c = "#f7a1c4", fx = 0.5, fy = 0.4, r = 0.18, size = 0.07, sp = 0.9, body = null } = {}) {
  const [x0, x1, y0, y1] = WIN[win], W = x1 - x0, H = y1 - y0, g = k.G(x0, y0, -3.656);
  if (body) k.BL(size * 0.5, size * 0.9, 0.02, 0, 0, 0, body, g);
  const wl = k.BL(size, size * 0.8, 0.02, -size * 0.55, 0, 0, c, g), wr = k.BL(size, size * 0.8, 0.02, size * 0.55, 0, 0, c, g), ph = k.rnd() * 6;
  k.anims.push((t) => { g.position.set(x0 + (fx + r * Math.sin(t * sp + ph)) * W, y0 + (fy + r * 0.5 * Math.sin(t * sp * 1.7 + ph)) * H, -3.656); const f = Math.abs(Math.sin(t * 14 + ph)); wl.scale.x = wr.scale.x = size * (0.3 + f); });
}
/** A sill under a window: a small ledge. */
export function sill(k, win, c = "#c9b28e", snow = false) {
  const [a, b, y] = SILL[win], w = b - a;
  k.S(w, 0.1, 0.5, (a + b) / 2, y, -3.75, c);
  if (snow) { k.S(w - 0.1, 0.08, 0.44, (a + b) / 2, y + 0.1, -3.75, "#f6fafc"); }
  return { x: (a + b) / 2, y: y + 0.1, a, b };
}
/** A cat sitting on a sill, the tip of its tail swishing. */
export function cat(k, x, y, z, { c = "#d98b3a", c2 = "#f2c58f", eye = "#2a2a2a", s = 1 } = {}) {
  k.S(0.5 * s, 0.34 * s, 0.3 * s, x, y, z, c); k.S(0.36 * s, 0.3 * s, 0.28 * s, x + 0.02 * s, y + 0.3 * s, z + 0.04, c);
  k.S(0.1 * s, 0.1 * s, 0.08, x - 0.1 * s, y + 0.58 * s, z + 0.04, c); k.S(0.1 * s, 0.1 * s, 0.08, x + 0.14 * s, y + 0.58 * s, z + 0.04, c); // ears
  k.S(0.2 * s, 0.14 * s, 0.05, x + 0.02 * s, y, z + 0.16, c2); k.L(0.05 * s, 0.05 * s, 0.03, x - 0.05 * s, y + 0.45 * s, z + 0.19, eye); k.L(0.05 * s, 0.05 * s, 0.03, x + 0.1 * s, y + 0.45 * s, z + 0.19, eye);
  const tail = k.G(x + 0.27 * s, y + 0.1 * s, z - 0.02); k.B(0.1 * s, 0.34 * s, 0.1 * s, 0.04 * s, 0, 0, c, tail); const ph = k.rnd() * 3;
  k.anims.push((t) => { tail.rotation.z = -0.5 + 0.5 * Math.sin(t * 1.8 + ph); });
}
/** Steam rising from (x, y, z): a few soft white puffs that grow and fade (they never touch the cook). */
export function steam(k, x, y, z, { n = 3, rise = 0.55, size = 0.13, c = "#ffffff" } = {}) {
  const items = [];
  for (let i = 0; i < n; i++) { const o = new k.THREE.Mesh(k.box, new k.THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false })); k.group.add(o); items.push({ o, ph: i / n, dx: k.R(-0.05, 0.05) }); }
  k.anims.push((t) => { for (const s of items) { const u = (t * 0.3 + s.ph) % 1; s.o.position.set(x + s.dx + Math.sin(u * 6 + s.ph * 9) * 0.04, y + u * rise, z); s.o.scale.setScalar(size * (0.6 + u)); s.o.material.opacity = 0.55 * (1 - u); } });
}
/** A flickering fire: logs, ember glow and three flames. */
export function fire(k, x, y, z, { w = 0.7, s = 1 } = {}) {
  k.S(w, 0.1 * s, 0.14, x, y, z, "#4a2c1a"); k.S(w * 0.8, 0.1 * s, 0.14, x, y + 0.1 * s, z + 0.06, "#5a3820"); k.L(w * 0.8, 0.06 * s, 0.1, x, y + 0.2 * s, z + 0.02, "#ff7a2a");
  for (let i = 0; i < 3; i++) { const o = k.BL(0.2 * s, 0.4 * s, 0.1, x + (i - 1) * w * 0.28, y + 0.22 * s, z + 0.02, i === 1 ? "#ffd75e" : "#ff9a2e"), ph = i * 2.1, h0 = (i === 1 ? 0.5 : 0.36) * s; o.scale.set(0.2 * s, h0, 0.1); k.anims.push((t) => { const f = 0.8 + 0.25 * Math.sin(t * 9 + ph) + 0.12 * Math.sin(t * 15 + ph * 2); o.scale.set(0.2 * s * (1.1 - 0.2 * f), h0 * f, 0.1); o.position.y = y + 0.22 * s + (h0 * f) / 2; }); }
}
/** A brick hearth or oven on the wall: a breast of brick with a dark mouth, a fire and a mantel. */
export function hearth(k, x, { w = 1.5, brick = "#a9523a", brick2 = "#8f432f", mouth = "#1e1410", arch = false, chimney = true, y0 = 1.75, mantel = true, s = 1 } = {}) {
  const z = WZ + 0.12, hh = 2.4 * s;
  k.S(w, hh, 0.4, x, y0, z, brick);
  for (let r = 0; r < 6; r++) k.S(w + 0.01, 0.025, 0.41, x, y0 + 0.25 + r * 0.38 * s, z, brick2);
  for (let c = -2; c <= 2; c++) k.S(0.025, hh, 0.41, x + c * (w / 5) * 0.9 + (c % 2) * 0.1, y0 + 0.05, z + 0.0, brick2);
  const mw = w * 0.56, mh = 0.95 * s;
  k.S(mw + 0.14, mh + 0.12, 0.1, x, y0 + 0.08, z + 0.2, "#6a4a38");
  k.S(mw, mh, 0.1, x, y0 + 0.14, z + 0.22, mouth);
  if (arch) k.S(mw * 0.7, 0.14, 0.1, x, y0 + 0.14 + mh, z + 0.22, mouth);
  k.L(mw * 0.8, 0.05, 0.08, x, y0 + 0.15, z + 0.26, "#ff6a22");
  fire(k, x, y0 + 0.18, z + 0.2, { w: mw * 0.8, s: 1.1 * s });
  if (mantel) { k.S(w + 0.3, 0.1, 0.5, x, y0 + hh, z + 0.03, "#6a4a38"); k.S(w + 0.3, 0.06, 0.46, x, y0 + hh - 0.06, z + 0.03, "#4a3020"); }
  if (chimney) { k.S(w * 0.62, 1.1, 0.34, x, y0 + hh + 0.1, z - 0.02, brick); k.S(w * 0.7, 0.08, 0.38, x, y0 + hh + 1.2, z - 0.02, brick2); }
  return { top: y0 + hh + 0.1, z };
}
/** A stepped table (St. Joseph's): three tiers covered in white cloth, a statue at the top, breads, lemons and candles. */
export function stepTable(k, x, { y0 = 1.3, cloth = "#faf6ea", trim = "#c9a23a" } = {}) {
  const z = WZ + 0.18;
  k.S(2.0, 0.5, 0.5, x, y0, z, cloth); k.S(2.04, 0.05, 0.52, x, y0 + 0.5, z, trim);
  k.S(1.5, 0.5, 0.4, x, y0 + 0.55, z - 0.02, cloth); k.S(1.54, 0.05, 0.42, x, y0 + 1.05, z - 0.02, trim);
  k.S(1.0, 0.5, 0.34, x, y0 + 1.1, z - 0.04, cloth); k.S(1.04, 0.05, 0.36, x, y0 + 1.6, z - 0.04, trim);
  const yb = y0 + 0.55, yl = y0 + 1.1, yt = y0 + 1.65;
  loaf(k, x - 0.7, yb, z + 0.08, 0.9); braid(k, x + 0.55, yb, z + 0.08, 0.8); round(k, x - 0.15, yb, z + 0.1, 0.9); lemon(k, x + 0.9, yb, z + 0.1); lemon(k, x - 0.95, yb, z + 0.1, "#f2cf3d");
  loaf(k, x - 0.4, yl, z + 0.04, 0.8); round(k, x + 0.4, yl, z + 0.04, 0.8); lemon(k, x + 0.05, yl, z + 0.06); lemon(k, x - 0.75, yl, z + 0.04); lemon(k, x + 0.75, yl, z + 0.04);
  // St. Joseph (a small figure in brown with a lily) at the top
  k.S(0.22, 0.4, 0.14, x, yt, z, "#7a4a2a"); k.S(0.16, 0.14, 0.12, x, yt + 0.4, z, "#f0c8a0"); k.S(0.2, 0.05, 0.14, x, yt + 0.52, z, "#4a2a18"); k.S(0.03, 0.4, 0.03, x + 0.17, yt, z + 0.02, "#2f7a3c"); k.S(0.08, 0.08, 0.08, x + 0.17, yt + 0.4, z + 0.02, "#ffffff");
  candle(k, x - 0.35, yt, z + 0.02, { h: 0.2 }); candle(k, x + 0.35, yt, z + 0.02, { h: 0.2 });
}
