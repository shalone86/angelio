// A copy of Candle Rack's decor props (apps/candles/public/js/decor-props.js): dresses Mass Usher's church (church-dress.js). Change it there; test/copies.test.js checks.
// The props the church's decor (decor.js) is dressed with: made of blocks, standing where decor.js puts them.
// `k` is the kit from decor-kit.js. Every prop faces the player (+z); `y` of a block is its bottom.
// Anything solid on the floor tells the kit with `k.wall(…)` so nobody walks through it.

const WHITE = "#f6f1e6", GOLD = "#d4a63a", IRON = "#2b2f38", GREEN = "#2f7a3c", GREEN_DK = "#1f5e2c";
const wallTop = 24; // the church's walls are 24 high (hanging things reach up to there)

/** A vase or pot of flowers, low enough to sit by the racks. */
export function vase(k, x, z, { h = 2.2, col = "#e8e2d2", flowers = ["#e0453f", "#f6f1e6", "#f2c64d"], leaf = GREEN, width = 1.7 } = {}) {
  k.S(width, h * 0.5, width, x, 0, z, col); k.S(width * 0.7, h * 0.5, width * 0.7, x, h * 0.5, z, col);
  k.S(width * 1.15, 0.3, width * 1.15, x, h, z, leaf);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.55 : 0, y = h + 0.3 + (i % 3) * 0.55; k.S(0.7, 0.7, 0.7, x + Math.cos(a) * r, y, z + Math.sin(a) * r, flowers[i % flowers.length]); }
  k.wall(x, z, width + 0.4, width + 0.4, "a vase");
}
/** Tall lilies in a pot. */
export function lilies(k, x, z, { h = 7, n = 5, pot = "#c8b48a", bloom = "#ffffff" } = {}) {
  k.S(2.2, 1.6, 2.2, x, 0, z, pot); k.S(2.5, 0.35, 2.5, x, 1.6, z, GOLD);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, r = 0.45 + (i % 2) * 0.35, hh = h * (0.62 + 0.38 * ((i * 7) % 5) / 4), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    k.S(0.22, hh - 1.8, 0.22, px, 1.9, pz, GREEN); k.S(0.9, 0.9, 0.9, px, hh - 0.2, pz, bloom); k.S(1.3, 0.35, 1.3, px, hh + 0.65, pz, bloom); k.S(0.3, 0.5, 0.3, px, hh + 0.2, pz, "#f2c64d");
  }
  k.wall(x, z, 2.4, 2.4, "lilies");
}
/** A hanging cloth with a trim and a little emblem; it sways. Hung from `yTop` on the wall at `z`. */
export function banner(k, x, yTop, z, { w = 3.6, h = 11, col = "#6b3fa0", trim = GOLD, emblem = "cross", ecol = GOLD, sway = 0.04 } = {}) {
  const g = k.G(x, yTop, z);
  k.B(w + 0.8, 0.45, 0.4, 0, -0.45, 0, trim, g); // the rod
  k.B(w, h, 0.2, 0, -h - 0.4, 0, col, g); k.B(w * 0.66, 0.9, 0.2, 0, -h - 1.3, 0, col, g); k.B(w * 0.3, 0.9, 0.2, 0, -h - 2.2, 0, col, g);
  k.B(0.3, h, 0.24, -w / 2 + 0.2, -h - 0.4, 0, trim, g); k.B(0.3, h, 0.24, w / 2 - 0.2, -h - 0.4, 0, trim, g);
  const cy = -h * 0.5 - 0.4, E = (bw, bh, bx, by, hex = ecol) => k.BL(bw, bh, 0.12, bx, cy + by, 0.14, hex, g);
  if (emblem === "cross") { E(0.7, 4.2, 0, -2.1); E(2.6, 0.7, 0, 0.3); }
  else if (emblem === "star") { E(0.8, 3.2, 0, -1.6); E(3.2, 0.8, 0, -0.4); E(0.9, 0.9, 0, -0.5, "#fff2b0"); E(2, 0.6, 0, 0.7); }
  else if (emblem === "candle") { E(0.9, 4, 0, -2, "#fbf6ea"); E(0.5, 0.9, 0, 2.1, "#ffb02e"); E(2, 0.4, 0, -2.2); }
  else if (emblem === "sun") { E(1.6, 1.6, 0, -0.8, "#fff2b0"); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; E(0.5, 0.5, Math.cos(a) * 1.5, Math.sin(a) * 1.5 - 0.8); } E(0.5, 0.5, 0, 0.9); }
  else if (emblem === "lily") { E(0.4, 3.6, 0, -2.2, "#5aa860"); E(1.5, 1.0, 0, 0.2, "#ffffff"); E(0.6, 1.6, -1, -0.4, "#ffffff"); E(0.6, 1.6, 1, -0.4, "#ffffff"); }
  else if (emblem === "shamrock") { for (const [dx, dy] of [[-0.9, 0.5], [0.9, 0.5], [0, 1.4]]) E(1.3, 1.3, dx, dy, "#e8f5d8"); E(0.4, 1.6, 0, -1.4, "#e8f5d8"); }
  else if (emblem === "rose") { E(1.8, 1.8, 0, -0.6, "#e0536a"); E(0.9, 0.9, 0, -0.1, "#f4a6b4"); E(0.4, 2.2, 0, -2.5, "#4c9a55"); }
  else if (emblem === "crown") { E(2.8, 0.7, 0, -0.4); for (const dx of [-1.2, 0, 1.2]) E(0.6, 1.1, dx, 0.3); }
  else if (emblem === "fleur") { E(0.8, 3, 0, -1.6); E(2.4, 0.6, 0, -0.2); E(0.7, 1.7, -1.1, 0); E(0.7, 1.7, 1.1, 0); E(0.9, 1.6, 0, 0.5); }
  else if (emblem === "wheat") { E(0.3, 4.2, 0, -2.4, "#d9b64a"); for (let i = 0; i < 4; i++) { E(0.8, 0.5, -0.5, i * 0.8 - 0.9, "#e8c85a"); E(0.8, 0.5, 0.5, i * 0.8 - 0.9, "#e8c85a"); } }
  const ph = k.rnd() * 6; k.anims.push((t) => { g.rotation.x = sway * Math.sin(t * 0.9 + ph) + sway * 0.4 * Math.sin(t * 1.7 + ph); });
  return g;
}
/** A lamp hanging on a chain from the roof: kind "bowl" (brass), "ring" (iron, with candles), "lampada" (gold, red glass), "lantern" (silver). */
export function hangLamp(k, x, y, z, { kind = "bowl", hex = "#ffb347", metal = "#c49532", glass = "#d92638", size = 1 } = {}) {
  const g = k.G(x, y, z), top = wallTop + 2 - y;
  k.B(0.14, top, 0.14, 0, 0, 0, "#6a6a70", g);
  if (kind === "ring") {
    for (const [w, d, px, pz] of [[4.4, 0.35, 0, 1.95], [4.4, 0.35, 0, -1.95], [0.35, 4.4, 1.95, 0], [0.35, 4.4, -1.95, 0]]) k.B(w, 0.35, d, px, -0.1, pz, metal, g);
    k.B(0.5, 1.6, 0.5, 0, -1.4, 0, metal, g); k.B(1, 0.6, 1, 0, -1.9, 0, metal, g);
    for (const [px, pz] of [[1.95, 1.95], [-1.95, 1.95], [1.95, -1.95], [-1.95, -1.95]]) { k.B(0.6, 0.9, 0.6, px, 0.2, pz, "#f7ecd2", g); k.flame(px, 1.1, pz, { size: 0.8, parent: g, glow: false }); }
    k.halo(0, 0.8, 0, 7, hex, { parent: g });
  } else if (kind === "lampada") {
    for (const [px, pz] of [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]]) k.B(0.12, 1.3, 0.12, px * 0.9, -0.9, pz * 0.9, metal, g);
    k.B(2.6, 0.4, 2.6, 0, -1.25, 0, metal, g); k.BL(1.7, 1.9, 1.7, 0, -3.1, 0, glass, g); k.B(2.1, 0.35, 2.1, 0, -3.4, 0, metal, g); k.B(1.2, 0.5, 1.2, 0, -3.8, 0, metal, g);
    k.flame(0, -2.6, 0, { hex: "#ffd75e", size: 0.7, parent: g, glow: false }); k.halo(0, -2.4, 0.2, 4.2 * size, "#ff7a4a", { parent: g });
  } else if (kind === "lantern") {
    k.B(1.6, 0.4, 1.6, 0, -0.5, 0, metal, g); k.BL(1.3, 2.6, 1.3, 0, -3.1, 0, glass, g);
    for (const [px, pz] of [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) k.B(0.18, 2.8, 0.18, px, -3.2, pz, metal, g);
    k.B(1.9, 0.35, 1.9, 0, -3.5, 0, metal, g); k.B(1.5, 0.3, 1.5, 0, -0.1, 0, metal, g);
    k.halo(0, -2, 0.2, 5 * size, hex, { parent: g });
  } else { // a brass bowl
    k.B(3.4, 0.4, 3.4, 0, -1.3, 0, metal, g); k.B(2.6, 0.6, 2.6, 0, -1.85, 0, metal, g); k.B(1.4, 0.5, 1.4, 0, -2.3, 0, metal, g);
    k.B(0.3, 0.9, 0.3, 0, -0.9, 0, metal, g);
    k.BL(1, 0.5, 1, 0, -1.0, 0, "#fff2b0", g); k.flame(0, -0.6, 0, { size: 0.9, parent: g, glow: false });
    k.halo(0, -0.5, 0, 6.5 * size, hex, { parent: g });
  }
  const ph = k.rnd() * 6; k.anims.push((t) => { g.rotation.z = 0.012 * Math.sin(t * 0.8 + ph); });
  return g;
}
/** A standing candlestick with arms (iron or brass), flames flickering. */
export function candelabrum(k, x, z, { h = 11, col = IRON, trim = GOLD, arms = 2, wax = "#f7ecd2" } = {}) {
  k.S(3, 0.7, 3, x, 0, z, col); k.S(2, 0.9, 2, x, 0.7, z, col); k.S(0.55, h - 2, 0.55, x, 1.6, z, col); k.S(1.0, 0.9, 1.0, x, h * 0.45, z, trim);
  const top = h - 0.4;
  for (let a = 1; a <= arms; a++) for (const s of [-1, 1]) {
    const ax = s * a * 1.15, ay = top - 2.2 + a * 0.9;
    k.S(Math.abs(ax) + 0.4, 0.3, 0.3, x + ax / 2, top - 2.6 + a * 0.6, z, col); k.S(0.3, ay - (top - 2.6 + a * 0.6), 0.3, x + ax, top - 2.6 + a * 0.6, z, col);
    k.S(0.9, 0.3, 0.9, x + ax, ay, z, trim); k.S(0.6, 1.4, 0.6, x + ax, ay + 0.3, z, wax); k.flame(x + ax, ay + 1.7, z, { size: 0.8 });
  }
  k.S(0.9, 0.3, 0.9, x, top, z, trim); k.S(0.6, 1.6, 0.6, x, top + 0.3, z, wax); k.flame(x, top + 1.9, z, { size: 0.9 });
  k.wall(x, z, 3.2, 3.2, "a candlestick");
}
/** A Christmas tree with lights that twinkle and a star. */
export function tree(k, x, z, { h = 15, wf = 1, lights = ["#ff4a4a", "#ffd75e", "#5ad0ff", "#8aff7a"], ornament = "#e8ba42", star = "#fff2b0", cnt = 12 } = {}) {
  k.S(1.2, 2.2, 1.2, x, 0, z, "#5e3a22"); k.S(3.2, 1.2, 3.2, x, 0, z, "#8a2a2a");
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const w = (7.2 - i * 1.35) * wf, y = 1.6 + (i * (h - 4)) / tiers, hh = (h - 4) / tiers + 1.1;
    k.S(w, hh, w, x, y, z, i % 2 ? GREEN_DK : "#2a7a3a"); k.S(w * 0.72, 0.5, w * 0.72, x, y + hh, z, "#3a8a48");
  }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, lv = i % tiers, r = ((7.2 - lv * 1.35) * wf) / 2 + 0.1; k.S(0.7, 0.7, 0.7, x + Math.cos(a) * r * 0.85, 2.2 + lv * ((h - 4) / tiers) + 0.5, z + Math.sin(a) * r * 0.85 + (Math.sin(a) > 0 ? 0.3 : 0), i % 2 ? ornament : "#d62828"); }
  k.L(1.5, 1.5, 0.4, x, h - 0.4, z + 0.1, star); k.L(0.5, 3, 0.4, x, h - 1.1, z + 0.1, star); k.L(3, 0.5, 0.4, x, h - 0.1, z + 0.1, star);
  k.halo(x, h + 0.4, z + 0.5, 4.5, "#fff2b0", { fl: 0.1 });
  // twinkling lights: each one swells and shrinks on its own beat
  const bulbs = [];
  for (let i = 0; i < cnt; i++) {
    const lv = i % tiers, r = (((7.2 - lv * 1.35) * wf) / 2) * 0.92, a = i * 2.1 + 0.4, y = 2.0 + lv * ((h - 4) / tiers) + 0.9;
    bulbs.push({ o: k.BL(0.55, 0.55, 0.55, x + Math.cos(a) * r, y, z + Math.abs(Math.sin(a)) * r + 0.2, lights[i % lights.length]), ph: i * 1.3 });
  }
  k.anims.push((t) => { for (const b of bulbs) { const f = 0.5 + 0.5 * Math.max(0, Math.sin(t * 3.1 + b.ph)); b.o.scale.setScalar(0.28 + 0.6 * f); } });
  k.wall(x, z, 4.4 * wf, 3.4, "a tree");
}
/** The Christmas crib: a little stable, a manger with a glowing bundle, a lamb and a star. */
export function crib(k, x, z, { s = 1 } = {}) {
  const w = 6.4 * s, d = 3.6 * s, ht = 5.4 * s;
  k.S(w + 0.6, 0.35, d + 0.6, x, 0, z, "#8a6a3a");
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.S(0.5, ht, 0.5, x + (px * w) / 2, 0.35, z + (pz * d) / 2, "#6a4528");
  k.S(w + 1, 0.5, d + 0.8, x, ht + 0.3, z, "#d9b64a"); k.S(w - 0.6, 0.6, d - 0.4, x, ht + 0.8, z, "#c9a23a"); k.S(w * 0.5, 0.5, d * 0.7, x, ht + 1.4, z, "#b98f2e");
  k.S(w - 0.8, 3.2 * s, 0.3, x, 0.35, z - d / 2 + 0.2, "#7a5a32");
  k.S(2.2 * s, 0.9 * s, 1.2 * s, x, 0.35, z + 0.2, "#7a5230"); k.S(1.9 * s, 0.5 * s, 0.9 * s, x, 1.25 * s, z + 0.2, "#e8c85a"); k.L(1.2 * s, 0.7 * s, 0.7 * s, x, 1.7 * s, z + 0.2, "#fff6d8");
  k.S(1.4 * s, 1.0 * s, 2 * s, x + w * 0.32, 0.35, z + 0.6, "#f4efe4"); k.S(0.9 * s, 0.9 * s, 0.9 * s, x + w * 0.32, 1.3 * s, z + 1.5 * s, "#f4efe4"); // a lamb
  k.S(1.4 * s, 1.0 * s, 2 * s, x - w * 0.32, 0.35, z + 0.6, "#7a6248"); k.S(0.9 * s, 0.9 * s, 0.9 * s, x - w * 0.32, 1.3 * s, z + 1.5 * s, "#7a6248"); // an ox
  k.L(1.2 * s, 1.2 * s, 0.3, x, ht + 3 * s, z + 0.4, "#fff2b0"); k.L(0.4 * s, 3 * s, 0.3, x, ht + 2 * s, z + 0.4, "#fff2b0"); k.L(3 * s, 0.4 * s, 0.3, x, ht + 3.4 * s, z + 0.4, "#fff2b0");
  k.halo(x, ht + 3.6 * s, z + 0.7, 4 * s, "#fff2b0", { fl: 0.15 }); k.halo(x, 2.1 * s, z + 0.9, 3.4, "#ffe9a0", { fl: 0.06 });
  k.wall(x, z, w + 0.8, d + 0.8, "the crib");
}
/** A white statue of Mary on a pedestal in a blue mantle (Roman). `crown`: flowers round her head; `veil`: covered in violet. */
export function mary(k, x, z, { s = 1, crown = null, veil = null, mantle = "#3d6fc4", stand = "#e8e2d2", base = 2.2, y = 0 } = {}) {
  if (base) { k.S(3.6, base * 0.5, 3.2, x, 0, z, stand); k.S(3, base * 0.5, 2.6, x, base * 0.5, z, "#d9d2c0"); k.S(3.9, 0.3, 3.4, x, base, z, GOLD); }
  const y0 = base ? base + 0.3 : y;
  if (veil) {
    k.S(3.2 * s, 6.6 * s, 2.6 * s, x, y0, z, veil); k.S(2.4 * s, 2.2 * s, 2.2 * s, x, y0 + 6.6 * s, z, veil); k.S(0.6, 2.4, 0.4, x, y0 + 4.2 * s, z + 1.4 * s, GOLD); k.S(1.8, 0.6, 0.4, x, y0 + 5.2 * s, z + 1.4 * s, GOLD);
  } else {
    k.S(2.8 * s, 5.4 * s, 2.2 * s, x, y0, z, "#f4efe4"); k.S(3.2 * s, 4.6 * s, 0.9 * s, x, y0 + 0.4, z - 0.9 * s, mantle); k.S(0.8 * s, 4.2 * s, 2 * s, x - 1.7 * s, y0 + 0.6, z + 0.1, mantle); k.S(0.8 * s, 4.2 * s, 2 * s, x + 1.7 * s, y0 + 0.6, z + 0.1, mantle);
    k.S(2.8 * s, 0.5 * s, 2.3 * s, x, y0 + 2.6 * s, z, "#6a9ae0"); // her sash
    k.S(2.2 * s, 2.2 * s, 2.0 * s, x, y0 + 5.4 * s, z, "#f4efe4"); k.S(2.6 * s, 1.0 * s, 2.2 * s, x, y0 + 6.7 * s, z - 0.1, mantle); k.S(0.7, 0.7, 0.5, x, y0 + 3.8 * s, z + 1.2 * s, "#f4efe4");
    k.L(3.4 * s, 0.35, 0.3, x, y0 + 8.1 * s, z - 0.4, "#fff2b0");
  }
  if (crown) for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; k.S(0.55, 0.55, 0.55, x + Math.cos(a) * 1.5 * s, y0 + 7.2 * s, z + Math.sin(a) * 1.3 * s, crown[i % crown.length]); }
  if (base) k.wall(x, z, 4, 3.6, "a statue");
}
/** A kneeling-angel statue in white marble (wings, hands joined). */
export function angel(k, x, z, sc = 1) {
  if (sc !== 1) { const g = k; k = Object.assign(Object.create(g), { S: (w, h, d, px, py, pz, hex, ry) => g.S(w * sc, h * sc, d * sc, x + (px - x) * sc, py * sc, z + (pz - z) * sc, hex, ry), L: (w, h, d, px, py, pz, hex, ry) => g.L(w * sc, h * sc, d * sc, x + (px - x) * sc, py * sc, z + (pz - z) * sc, hex, ry) }); }
  k.S(3.6, 1.1, 3.2, x, 0, z, "#e8e2d2"); k.S(3.9, 0.3, 3.4, x, 1.1, z, GOLD);
  k.S(2.6, 3.8, 2.2, x, 1.4, z, "#f4efe4"); k.S(2.2, 2, 2, x, 5.2, z, "#f4efe4"); k.S(1.1, 1.3, 0.6, x, 3.2, z + 1.3, "#f4efe4");
  for (const s of [-1, 1]) { k.S(0.9, 5.6, 0.5, x + s * 1.6, 2.4, z - 1.3, "#ece6d6"); k.S(0.8, 3.6, 0.5, x + s * 2.4, 3.9, z - 1.4, "#ece6d6"); k.S(0.6, 2, 0.5, x + s * 3, 5.2, z - 1.5, "#ece6d6"); }
  k.L(2.8, 0.3, 0.3, x, 7.9, z - 0.2, "#fff2b0");
  k.wall(x, z, 4.4 * sc, 3.6 * sc, "an angel");
}
/** The Byzantine icon stand (analogion): a sloped board with a framed icon of the Mother of God, and a candle. */
export function iconStand(k, x, z, { frame = GOLD, robe = "#9a1f2c", h = 5 } = {}) {
  k.S(0.6, h, 0.6, x - 1.2, 0, z - 0.8, "#6a4528"); k.S(0.6, h, 0.6, x + 1.2, 0, z - 0.8, "#6a4528"); k.S(0.6, h - 0.4, 0.6, x - 1.2, 0, z + 0.8, "#6a4528"); k.S(0.6, h - 0.4, 0.6, x + 1.2, 0, z + 0.8, "#6a4528");
  k.S(3.5, 0.5, 3.2, x, h, z, "#7a5230"); k.S(3.8, 0.4, 0.5, x, h, z + 1.7, frame);
  k.S(3.2, 4.2, 0.35, x, h + 0.5, z - 0.3, frame); k.S(2.6, 3.6, 0.4, x, h + 0.8, z - 0.25, "#3b2a1a");
  k.L(1.4, 1.4, 0.4, x, h + 3.0, z - 0.2, "#f2d9a8"); k.S(1.8, 0.4, 0.4, x, h + 4.2, z - 0.2, frame); // a gold halo over her head
  k.S(1.8, 2.0, 0.45, x, h + 1.0, z - 0.2, robe); k.S(0.9, 1.1, 0.5, x, h + 1.0, z - 0.15, "#3d6fc4");
  const cx = x + (x < 0 ? -1 : 1) * 2.1; k.S(0.9, 1.6, 0.9, cx, h, z + 0.4, "#c49532"); k.S(0.5, 1.0, 0.5, cx, h + 1.6, z + 0.4, "#f7ecd2"); k.flame(cx, h + 2.6, z + 0.4, { size: 0.7 });
  k.wall(x, z, 4.6, 3.6, "an icon stand");
}
/** A tall standing stone Celtic cross, a ring at the crossing. */
export function celtic(k, x, z, { h = 11, stone = "#8d9188", moss = "#4a7a4a" } = {}) {
  k.S(3.2, 0.8, 3, x, 0, z, "#6e7168"); k.S(2.4, 0.8, 2.2, x, 0.8, z, stone);
  k.S(1.2, h - 1.6, 1, x, 1.6, z, stone); k.S(5.2, 1.1, 1, x, h - 4.4, z, stone); k.S(1.2, 2.4, 1, x, h - 1.4, z, stone);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.S(0.7, 0.7, 0.9, x + Math.cos(a) * 2.2, h - 3.9 + Math.sin(a) * 2.2, z, stone); }
  for (const [dx, dy] of [[0, 3], [0.1, 6], [-0.1, 1.2]]) k.S(0.7, 0.7, 0.2, x + dx, 2 + dy, z + 0.55, moss);
  k.S(0.7, 0.7, 0.2, x, h - 3.9, z + 0.55, "#5aa860");
  k.wall(x, z, 3.4, 3.2, "a stone cross");
}
/** A wreath of greenery on the wall (or any flat ring facing the player). */
export function wreath(k, x, y, z, { r = 2.4, col = GREEN, dots = ["#d62828"], ribbon = "#d62828", n = 16, depth = 0.7, size = 0.95, unlit = false } = {}) {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; (unlit ? k.L : k.S)(size, size, depth, px, py - size / 2, z, i % 5 === 4 ? dots[(i / 5 | 0) % dots.length] : (i % 2 ? col : GREEN_DK)); }
  if (ribbon) { k.S(1.6, 0.8, 0.5, x, y - r - 0.5, z + 0.2, ribbon); k.S(0.5, 1.8, 0.4, x - 0.5, y - r - 2.1, z + 0.2, ribbon); k.S(0.5, 1.8, 0.4, x + 0.5, y - r - 2.1, z + 0.2, ribbon); }
}
/** A garland draped between two points (a gentle sag); `dots` are berries, flowers or beads. */
export function swag(k, x1, y1, x2, y2, z, { sag = 1.6, col = GREEN, dots = ["#d62828", GOLD], n = 14, size = 0.8, depth = 0.8 } = {}) {
  for (let i = 0; i <= n; i++) { const u = i / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u - Math.sin(u * Math.PI) * sag; k.S(size * 1.15, size * 1.15, depth, x, y - size / 2, z, i % 2 ? col : GREEN_DK); if (i % 3 === 1) k.S(size * 0.6, size * 0.6, depth + 0.3, x, y - size * 0.1, z + 0.1, dots[(i / 3 | 0) % dots.length]); }
}
/** A sheaf of wheat: stalks fanning out, tied in the middle. */
export function sheaf(k, x, z, { h = 6.5 } = {}) {
  for (let i = -3; i <= 3; i++) { const lean = i * 0.32; for (let j = 0; j < 5; j++) { const f = j / 4; k.S(0.32, h / 5 + 0.1, 0.32, x + lean * (0.4 + f * 2.2) - 0.16, 0.2 + f * (h - 0.4), z + (i % 2) * 0.35, j === 4 ? "#e8c24a" : "#c9a23a"); } }
  k.S(2.4, 0.7, 1.3, x, h * 0.28, z, "#8a5a2a"); k.S(0.5, 0.5, 0.5, x + 1.2, h * 0.25, z + 0.7, "#c8262f");
  k.wall(x, z, 2.6, 1.8, "a sheaf");
}
export const pumpkin = (k, x, z, s = 1, col = "#e8832a") => { k.S(2.4 * s, 1.7 * s, 2.4 * s, x, 0, z, col); k.S(1.7 * s, 0.5 * s, 1.7 * s, x, 1.7 * s, z, col); k.S(0.5 * s, 0.8 * s, 0.5 * s, x, 2.1 * s, z, "#4a6a2a"); k.wall(x, z, 2.5 * s, 2.5 * s, "a pumpkin"); };
/** A basket of loaves. */
export function bread(k, x, z) {
  k.S(3.6, 1.2, 2.4, x, 0, z, "#8a5a2a"); k.S(3.8, 0.3, 2.6, x, 1.2, z, "#a8743a");
  for (const [dx, dz, s] of [[-1, 0.2, 1], [0.6, -0.1, 1.1], [1.4, 0.5, 0.8], [-0.2, 0.7, 0.8]]) { k.S(1.5 * s, 0.9 * s, 0.9 * s, x + dx, 1.4, z + dz, "#d9a35a"); k.S(1.2 * s, 0.4 * s, 0.7 * s, x + dx, 2.1 * s + 0.2, z + dz, "#e8c07a"); }
  k.wall(x, z, 3.8, 2.6, "bread");
}
/** A basket of red Easter eggs with gold ribbon. */
export function eggs(k, x, z) {
  k.S(3.6, 1.2, 2.6, x, 0, z, "#9a7234"); k.S(3.8, 0.3, 2.8, x, 1.2, z, GOLD);
  const cols = ["#c8262f", "#e8453f", "#a81c2c", "#f2c64d"];
  for (let i = 0; i < 8; i++) { const dx = (i % 4) * 0.85 - 1.3, dz = i < 4 ? -0.5 : 0.55; k.S(0.8, 1.1, 0.8, x + dx, 1.4 + (i % 2) * 0.1, z + dz, cols[i % 4]); }
  k.wall(x, z, 3.8, 2.8, "eggs");
}
/** A palm: a trunk of blocks with fronds that arch over. */
export function palm(k, x, z, { h = 8, fronds = 7, reach = 1 } = {}) {
  k.S(0.9, 1.6, 0.9, x, 0, z, "#6a4528"); k.S(0.6, h - 1.6, 0.6, x, 1.6, z, "#8a6a3a");
  for (let f = 0; f < fronds; f++) {
    const a = (f / fronds) * 6.283 + 0.3;
    for (let i = 1; i <= 6; i++) { const r = i * 0.85 * reach, y = h - 0.4 + Math.sin(i * 0.55) * 1.6 - i * 0.22; k.S(0.7, 0.4, 0.7, x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.7, i % 2 ? "#3f9a48" : "#2f7a3c"); }
  }
  k.wall(x, z, 1.4, 1.4, "a palm");
}
/** A bush of roses. */
export function roseBush(k, x, z, { cols = ["#d83b5c", "#f08da2", "#f4c6cf"], w = 3.4, h = 3 } = {}) {
  k.S(w, h * 0.7, w * 0.8, x, 0, z, GREEN_DK); k.S(w * 0.7, h * 0.45, w * 0.6, x, h * 0.7, z, GREEN);
  for (let i = 0; i < 8; i++) k.S(0.7, 0.7, 0.7, x + (((i * 5) % 7) - 3) * (w / 8), h * 0.35 + (i % 4) * 0.55, z + w * 0.4 * 0.9, cols[i % cols.length]);
  k.wall(x, z, w + 0.2, w * 0.8 + 0.2, "roses");
}
/** A pot of chrysanthemums: a round mound of petals. */
export function mums(k, x, z, cols = ["#f4efe4", "#e8b948", "#b8782a"]) {
  k.S(2.2, 1.5, 2.2, x, 0, z, "#6a4a38"); k.S(2.6, 0.3, 2.6, x, 1.5, z, GOLD);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.4 + (i % 4) * 0.35; k.S(0.85, 0.85, 0.85, x + Math.cos(a) * r, 1.8 + (i % 3) * 0.55 + (r < 0.9 ? 0.5 : 0), z + Math.sin(a) * r, cols[i % cols.length]); }
  k.wall(x, z, 2.6, 2.6, "mums");
}
/** A bundle of tall blessed candles in a basket with a blue ribbon. */
export function candleBasket(k, x, z) {
  k.S(3.4, 1.2, 2.4, x, 0, z, "#9a7234"); k.S(3.6, 0.3, 2.6, x, 1.2, z, "#c8a458");
  for (let i = 0; i < 6; i++) { const dx = (i % 3 - 1) * 0.95, dz = i < 3 ? -0.35 : 0.45, hh = 3.2 + (i * 7 % 3) * 0.7; k.S(0.6, hh, 0.6, x + dx, 1.4, z + dz, "#fbf6ea"); k.flame(x + dx, 1.4 + hh + 0.1, z + dz, { size: 0.55, glow: false }); }
  k.S(3.4, 0.5, 0.3, x, 2.2, z + 1.3, "#3d6fc4");
  k.halo(x, 5.2, z + 0.5, 5, "#ffb347", { fl: 0.1 });
  k.wall(x, z, 3.6, 2.6, "candles");
}
/** A grotto of grey rocks with an arch; `niche`: Mary stands in it; `water`: a little spring runs down beside it. */
export function grotto(k, x, z, { niche = true, s = 1, flip = 1, water = false } = {}) {
  const rock = ["#8a8d88", "#7a7d78", "#9a9d96", "#6e716c"], r = (i) => rock[(i * 3 + 1) % 4];
  const W = 5.8 * s, H = 12.5 * s;
  for (const sd of [-1, 1]) for (let j = 0; j < 5; j++) k.S((1.7 - j * 0.12) * s, 2.5 * s, (3.2 - j * 0.15) * s, x + sd * (W / 2 - 0.85 * s - j * 0.08), j * 2.5 * s, z - 0.1 * j, r(j + (sd > 0 ? 2 : 0)));
  k.S(W + 0.4, 2.2 * s, 3 * s, x, H - 3.2 * s, z - 0.3, r(1)); k.S(W - 1.2 * s, 1.8 * s, 2.6 * s, x, H - 1.0 * s, z - 0.4, r(2)); k.S(2 * s, 1.4 * s, 2 * s, x + 0.8, H + 0.8 * s, z - 0.5, r(3));
  k.S(W - 1.4 * s, H - 3.2 * s, 0.9, x, 0, z - 1.4, "#555853"); // the dark back of the cave
  for (let i = 0; i < 5; i++) k.S(0.7, 0.5, 0.7, x + (i - 2) * (W / 5.4), 0.1 + (i % 2) * 0.4, z + 1.7 * s, "#4c9a55"); // ferns at its foot
  if (niche) { k.S(2.4 * s, 0.5, 2, x, 1.6 * s, z - 0.3, "#9a9d96"); mary(k, x, z - 0.3, { s: 0.62 * s, base: 0, y: 2.1 * s, stand: "#9a9d96" }); for (let i = 0; i < 4; i++) k.S(0.5, 0.5, 0.5, x + (i - 1.5) * 0.7, 2.1 * s, z + 0.9, i % 2 ? "#d83b5c" : "#ffffff"); }
  if (water) {
    const wx = x, ws = [];
    for (let i = 0; i < 7; i++) ws.push(k.BL(0.5, 0.9, 0.5, wx, 4, z + 1.4, "#9fd4ff"));
    k.anims.push((t) => { ws.forEach((o, i) => { const u = (t * 0.9 + i / 7) % 1; o.position.y = 5 - u * 4.6; o.scale.y = 0.6 + 0.4 * (1 - u); }); });
    k.S(2.6, 0.5, 1.8, wx, 0, z + 1.9, "#6aa8e8"); k.S(2.9, 0.3, 2.1, wx, 0, z + 1.9, "#9a9d96");
  }
  k.wall(x, z + (water ? 0.5 : 0), W + 0.6, water ? 4.6 : 3.6, "a grotto");
}
/** A flat rug or runner on the floor: nobody trips on it. */
export function rug(k, x, z, w, d, col, trim = null, y = 0) {
  if (trim) k.S(w + 0.7, 0.05, d + 0.7, x, y, z, trim);
  k.S(w, 0.07, d, x, y, z, col);
}
/** A carpet of flower petals (Corpus Christi): coloured squares in a pattern, flat on the floor. */
export function petalCarpet(k, x, z, w, d, cols = ["#e0453f", "#f6f1e6", "#f2c64d", "#e87a9a", "#4a8a50"]) {
  const t = 1.2;
  for (let i = 0; i < Math.floor(w / t); i++) for (let j = 0; j < Math.floor(d / t); j++) {
    const cx = x - w / 2 + t * (i + 0.5), cz = z - d / 2 + t * (j + 0.5), edge = i === 0 || j === 0 || i === Math.floor(w / t) - 1 || j === Math.floor(d / t) - 1;
    k.S(t * 0.92, 0.08, t * 0.92, cx, 0, cz, edge ? cols[1] : cols[(i * 2 + j * 3 + (i % 3 === 1 ? 1 : 0)) % cols.length]);
  }
}
/** A big rosary swagged across the wall: pearls and red roses, a cross hanging at the bottom. */
export function rosaryHang(k, x1, x2, y, z) {
  const n = 22, sag = 3.6;
  for (let i = 0; i <= n; i++) { const u = i / n, x = x1 + (x2 - x1) * u, yy = y - Math.sin(u * Math.PI) * sag, rose = i % 5 === 2; k.S(rose ? 1.0 : 0.8, rose ? 1.0 : 0.8, rose ? 0.9 : 0.7, x - 0.5, yy - 0.5, z, rose ? "#c8262f" : "#f6f1e6"); }
  const mx = (x1 + x2) / 2, my = y - sag;
  for (let i = 0; i < 4; i++) k.S(0.7, 0.7, 0.6, mx, my - 1.2 - i * 0.9, z, "#f6f1e6");
  k.S(0.7, 3.2, 0.5, mx - 0.35, my - 8.0, z, GOLD); k.S(2.2, 0.7, 0.5, mx - 1.1, my - 6.4, z, GOLD);
}
/** A canopy on four thin posts (a white and gold tester) over a corner; open at the front so nothing is hidden. */
export function canopy(k, x, z, { w = 4.2, d = 4.2, h = 12.5, col = "#f6f1e6", trim = GOLD } = {}) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.S(0.4, h, 0.4, x + (sx * w) / 2, 0, z + (sz * d) / 2, trim);
  k.S(w + 0.9, 0.5, d + 0.9, x, h, z, trim); k.S(w + 0.3, 0.7, d + 0.3, x, h + 0.5, z, col); k.S(w * 0.6, 0.7, d * 0.6, x, h + 1.2, z, col); k.S(0.4, 1.4, 0.4, x, h + 1.9, z, trim);
  for (let i = 0; i < 6; i++) k.S(0.7, 0.9, 0.2, x - w / 2 + (i + 0.5) * (w / 6), h - 0.9, z + d / 2 + 0.55, i % 2 ? col : trim);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.wall(x + (sx * w) / 2, z + (sz * d) / 2, 0.8, 0.8, "a canopy post");
}
/** A bare wooden cross on a stand, a violet stole over the arm (Lent). */
export function bareCross(k, x, z, { h = 11 } = {}) {
  const aw = 3.4;
  k.S(3, 0.7, 3, x, 0, z, "#5a4030"); k.S(1, h - 0.7, 0.9, x, 0.7, z, "#7a5a3a"); k.S(aw, 1, 0.9, x, h - 4.2, z, "#7a5a3a");
  k.S(1.0, 3.4, 1.1, x + 1.1, h - 7.6, z + 0.1, "#6b3fa0"); k.S(1.0, 3.4, 1.1, x - 1.1, h - 7.6, z + 0.1, "#6b3fa0");
  k.wall(x, z, 3.2, 3.2, "a cross");
}
/** A small Lenten bowl: stones, sand and a dry branch. */
export function lentBowl(k, x, z) {
  k.S(3.4, 1.1, 3.4, x, 0, z, "#6a5a4a"); k.S(2.9, 0.3, 2.9, x, 1.1, z, "#d9c79a");
  for (const [dx, dz, s] of [[-0.8, 0.5, 1], [0.7, -0.3, 0.8], [0.9, 0.8, 0.6]]) k.S(s, s * 0.7, s, x + dx, 1.3, z + dz, "#8a8782");
  k.S(0.25, 3.2, 0.25, x - 0.2, 1.3, z - 0.4, "#5a4030"); k.S(1.3, 0.25, 0.25, x + 0.3, 3.3, z - 0.4, "#5a4030"); k.S(0.9, 0.25, 0.25, x - 0.6, 2.5, z - 0.4, "#5a4030");
  k.wall(x, z, 3.6, 3.6, "a bowl");
}
/** Silver stars twinkling in the roof (unlit blocks that swell and shrink) and, optionally, behind the wall in the sky. */
export function twinkles(k, list, { hex = "#e8f0ff", size = 0.9 } = {}) {
  const st = list.map(([x, y, z], i) => ({ o: k.BL(size, size, size, x, y, z, i % 4 === 0 ? "#ffe9a0" : hex), ph: i * 1.7 + k.rnd() * 3, s: size * (0.7 + 0.6 * k.rnd()) }));
  k.anims.push((t) => { for (const s of st) s.o.scale.setScalar(s.s * (0.35 + 0.65 * Math.max(0, 0.5 + 0.5 * Math.sin(t * 1.6 + s.ph)))); });
}
/** A star with arms (unlit), hung up. */
export function star(k, x, y, z, { s = 1, hex = "#e8f0ff" } = {}) {
  k.L(1.3 * s, 1.3 * s, 0.3, x, y - 0.65 * s, z, "#ffffff"); k.L(0.5 * s, 3.4 * s, 0.3, x, y - 1.7 * s, z, hex); k.L(3.4 * s, 0.5 * s, 0.3, x, y - 0.25 * s, z, hex);
  k.L(0.4 * s, 2.2 * s, 0.25, x, y - 1.1 * s, z, hex, 0.785); k.L(2.2 * s, 0.4 * s, 0.25, x, y - 0.2 * s, z, hex, 0.785);
}
/** A few specks of dust drifting in a sunbeam. */
export function motes(k, [cx, cy, cz], [rx, ry, rz], n = 4) {
  const ms = []; for (let i = 0; i < n; i++) {
    const o = k.BL(0.11, 0.11, 0.11, cx, cy, cz, i % 3 ? "#ffe9b0" : "#ffffff");
    o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.4; // quiet: few, tiny, faint (his note: "dust is too much")
    ms.push({ o, a: k.rnd() * 6, b: k.rnd() * 6, s: 0.2 + k.rnd() * 0.3 });
  }
  k.anims.push((t) => { for (const m of ms) m.o.position.set(cx + Math.sin(t * m.s + m.a) * rx, cy + Math.sin(t * m.s * 0.7 + m.b) * ry, cz + Math.cos(t * m.s * 0.8 + m.a) * rz); });
}
/** Petals, leaves or snow falling slowly through a box of air; they restart at the top. */
export function falling(k, n, [cx, cz], [rx, rz], [y0, y1], cols, { speed = 0.9, size = 0.4 } = {}) {
  const ps = []; for (let i = 0; i < n; i++) ps.push({ o: k.BL(size, size * 0.35, size, cx, y1, cz, cols[i % cols.length]), x: k.R(-rx, rx), z: k.R(-rz, rz), ph: k.rnd() * 9, sp: speed * (0.6 + k.rnd() * 0.8) });
  k.anims.push((t) => { for (const p of ps) { const u = (((t * p.sp * 0.1 + p.ph) % 1) + 1) % 1; p.o.position.set(cx + p.x + Math.sin(t * 0.9 + p.ph) * 1.1, y1 - (y1 - y0) * u, cz + p.z + Math.cos(t * 0.7 + p.ph) * 0.8); p.o.rotation.set(t * 1.3 + p.ph, t * 0.8, t * 1.1); } });
}
/** A sparrow that crosses the roof every so often (a few seconds out of twenty). */
export function sparrow(k, { y = 20.5, z = -7, x0 = -27, x1 = 27, every = 22, color = "#8a6a48" } = {}) {
  const g = k.G(x0, y, z); k.B(1.3, 0.8, 0.7, 0, 0, 0, color, g); k.B(0.6, 0.6, 0.6, 0.8, 0.3, 0, "#6a4a30", g); k.B(0.3, 0.2, 0.2, 1.2, 0.4, 0, "#e8b04a", g); k.B(0.8, 0.2, 0.4, -0.9, 0.3, 0, "#6a4a30", g);
  const wl = k.B(0.6, 0.1, 1.3, 0, 0.6, 0, "#a88a62", g), wr = wl; g.visible = false;
  const ph = k.rnd() * every;
  k.anims.push((t) => { const u = ((t + ph) % every) / 4.5; if (u > 1) { g.visible = false; return; } g.visible = true; g.position.set(x0 + (x1 - x0) * u, y + Math.sin(u * 11) * 0.5 + Math.sin(u * 3) * 1.2, z); wr.scale.z = 1.3 * (0.4 + 0.6 * Math.abs(Math.sin(t * 22))); });
}
