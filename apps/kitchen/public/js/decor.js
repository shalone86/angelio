// The kitchen's decor for each style (Convent Kitchen): a style used to only recolor the room, now it dresses the kitchen too
// (the way Candle Rack's decor.js dresses the church): things on the back wall, the shelf, the windows' view, the sills, the
// awning and the canopy, and a little life (fire, steam, snow, a cat's tail, a bird at the window).
// `buildDecor(THREE, scene, { style })` is called once by scene.js and gives back { group, update(time, dt), dispose, boxes() ... }.
// Rules it keeps (his, for the kitchen): nothing in front of the counter, over the stations, the food, the trays, the cook or
// anything you tap (the camera looks from the front and above, so only the back wall's strip, the windows, the shelf, the awning's
// front and the canopy's top show); matching on the two sides where it makes sense; nothing is a light (glowing bits are unlit).
// The floor under the counter is left alone on purpose: in play the wash box, the measuring box and the served-dish toast open there.
import { makeKit } from "./decor-kit.js";
import * as P from "./decor-props.js";
import { WZ, WIN } from "./decor-props.js";

export const DECOR_STYLES = ["classic", "herb", "chop", "kettle", "streak", "citrus", "marian", "terracotta", "banquet", "jubilee",
  "christmas", "easter", "advent", "lent", "joseph", "harvest", "monastery", "nonna", "honey", "snowy"];

// the lanes the camera looks along: blocks nearer than this to the counter must hang high (see test/decor.test.js)
export const ZONES = { wallFront: -3.3, hangMinY: 3.3, canopyFront: -1.4, canopyTop: 6.6 };
const L = -5.1, R = 5.1; // the two sides (the wall shows about x -5.4 to 5.4 on a phone held upright)
const { loaf, round, braid } = P;
const hang = (k, x, y, kind, o = {}) => P.hangPot(k, x, y, -2.2, { kind, ...o }); // hung from the awning's underside, high above the stations

// ── small pieces used by several styles ──
/** A hanging cloth with a gold trim and an emblem (kitchen-size). */
function banner(k, x, yTop, { col = "#7a1c30", trim = "#e3b341", emblem = "cross", w = 0.8, h = 1.5, z = WZ + 0.08 } = {}) {
  const p = P.pen(k, x, yTop, z, { move: 0.03, speed: 0.8 });
  p.b(w + 0.2, 0.06, 0.08, 0, -0.06, 0, trim); p.b(w, h, 0.05, 0, -h - 0.06, 0, col); p.b(w * 0.5, 0.14, 0.05, 0, -h - 0.2, 0, col); p.b(w * 0.16, 0.14, 0.05, 0, -h - 0.34, 0, col);
  p.b(0.04, h, 0.06, -w / 2, -h - 0.06, 0, trim); p.b(0.04, h, 0.06, w / 2, -h - 0.06, 0, trim);
  const e = (bw, bh, bx, by, c = trim) => p.b(bw, bh, 0.07, bx, -h * 0.5 + by, 0.01, c);
  if (emblem === "cross") { e(0.07, 0.5, 0, -0.25); e(0.3, 0.07, 0, 0.08); }
  else if (emblem === "crown") { e(0.5, 0.1, 0, -0.1); for (const dx of [-0.2, 0, 0.2]) e(0.1, 0.18, dx, 0); }
  else if (emblem === "star") { e(0.08, 0.4, 0, -0.2); e(0.4, 0.08, 0, -0.04); e(0.14, 0.14, 0, -0.07, "#fff2b0"); }
  else if (emblem === "lily") { e(0.05, 0.45, 0, -0.45, "#5aa860"); e(0.2, 0.14, 0, 0.0, "#ffffff"); e(0.09, 0.2, -0.12, -0.04, "#ffffff"); e(0.09, 0.2, 0.12, -0.04, "#ffffff"); }
  else if (emblem === "wheat") { e(0.04, 0.55, 0, -0.35, "#d9b64a"); for (let i = 0; i < 3; i++) { e(0.12, 0.07, -0.08, i * 0.12 - 0.12, "#e8c85a"); e(0.12, 0.07, 0.08, i * 0.12 - 0.12, "#e8c85a"); } }
}
/** A curtain across the top of a window and its two side drapes. */
function curtain(k, win, c1, c2 = c1, { h = 0.22 } = {}) {
  const [x0, x1, y0, y1] = WIN[win], n = Math.round((x1 - x0) / 0.2);
  for (let i = 0; i < n; i++) k.S((x1 - x0) / n, h, 0.05, x0 + ((i + 0.5) / n) * (x1 - x0), y1 - h, -3.668, i % 2 ? c2 : c1);
  for (const sx of [x0 + 0.06, x1 - 0.06]) k.S(0.12, y1 - y0 - h, 0.05, sx, y0, -3.668, c1);
}
/** A matching pair on the two sides of the kitchen. */
const pair = (k, f) => { f(L, -1); f(R, 1); };
/** A flat plank (a shelf or a board) on the wall. */
const plank = (k, x, y, w, c = "#8b5a2b", d = 0.34) => { k.S(w, 0.07, d, x, y, WZ + 0.1, c); k.S(0.07, 0.16, 0.08, x - w / 2 + 0.12, y - 0.14, WZ + 0.0, c); k.S(0.07, 0.16, 0.08, x + w / 2 - 0.12, y - 0.14, WZ + 0.0, c); };
/** A small Christmas tree for a sill. */
function miniTree(k, x, y, z, { h = 0.9 } = {}) {
  k.S(0.1, 0.12, 0.1, x, y, z, "#5e3a22");
  for (let i = 0; i < 3; i++) k.S((0.52 - i * 0.14), h / 3, 0.3 - i * 0.07, x, y + 0.12 + i * (h / 3.4), z, i % 2 ? "#2f7a3c" : "#1f5e2c");
  k.S(0.08, 0.08, 0.08, x, y + 0.12 + h * 0.88, z, "#ffe9a0");
  const cols = ["#ff5a4a", "#ffd75e", "#5ad0ff"], bulbs = cols.map((c, i) => ({ o: k.BL(0.07, 0.07, 0.07, x + (i - 1) * 0.16, y + 0.2 + i * 0.22, z + 0.14, c), ph: i * 2 }));
  k.anims.push((t) => { for (const b of bulbs) b.o.scale.setScalar(0.07 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + b.ph)))); });
}
/** A pot of leaves and flowers for a sill (blooms are colors). */
function potPlant(k, x, y, z, { leaf = "#3f9a48", bloom = null, pot = "#c25a38", tall = 0.4, n = 1 } = {}) {
  k.S(0.36, 0.22, 0.26, x, y, z, pot); k.S(0.4, 0.05, 0.3, x, y + 0.2, z, pot);
  for (let i = 0; i < 3; i++) k.S(0.18, tall + (i % 2) * 0.1, 0.14, x + (i - 1) * 0.12, y + 0.25, z, i % 2 ? leaf : "#2f7a3c");
  if (bloom) for (let i = 0; i < n * 3; i++) k.S(0.1, 0.1, 0.1, x + ((i % 3) - 1) * 0.12, y + 0.3 + tall + (i % 2) * 0.1, z + 0.04, bloom[i % bloom.length]);
}
/** A lily in a pot (white bells on green stems). */
const lilyPot = (k, x, y, z, pot = "#d8c9a8") => { k.S(0.3, 0.2, 0.24, x, y, z, pot); for (const dx of [-0.1, 0.1]) { k.S(0.04, 0.5, 0.04, x + dx, y + 0.2, z, "#4c9a55"); k.S(0.16, 0.12, 0.16, x + dx, y + 0.65, z, "#ffffff"); k.S(0.07, 0.08, 0.07, x + dx, y + 0.72, z, "#f2c64d"); } };
/** A snow cap along the top of the canopy and on the sill. */
function snowCap(k, { sillSnow = true, patchy = false } = {}) {
  for (let i = 0; i < 15; i++) { if (patchy && i % 3 === 1) continue; k.S(0.96, 0.1 + (i % 3) * 0.04, patchy ? 0.9 : 2.5 - (i % 2) * 0.3, (i - 7) * 0.99, 6.62, patchy ? -4.0 : -3.25, "#f4f8fc"); }
  if (!patchy) k.S(14.8, 0.06, 2.8, 0, 6.62, -3.2, "#e8f0f8");
  if (sillSnow) for (const w of ["left", "right"]) { const [a, b] = w === "left" ? [-5.15, -3.65] : [1.1, 4.5]; k.S(b - a - 0.1, 0.1, 0.44, (a + b) / 2, 2.43 + (w === "left" ? 0.35 : 0), -3.75, "#f6fafc"); }
}
/** Icicles under the awning. */
function icicles(k, { y = 5.12, n = 14, c = "#cfe6f7" } = {}) { for (let i = 0; i < n; i++) { const x = -6.6 + (i + 0.5) * (13.2 / n); k.S(0.1, 0.16 + (i % 3) * 0.1, 0.1, x, y - 0.16 - (i % 3) * 0.1, -1.72, c); } }
/** Dried-flower or herb sprigs hanging under the awning at the given x. */
const sprigs = (k, xs, o = {}) => xs.forEach((x, i) => P.sprig(k, x, 5.05, -2.2, { ...o, h: 0.5 + (i % 2) * 0.1 }));
/** A gold plate with a cross, on the wall, between two candles. */
function plate(k, x, y, { c = "#e3b341", c2 = "#fff3c4" } = {}) { for (const [w, h, dx, dy] of [[0.5, 0.2, 0, 0], [0.7, 0.4, 0, 0.1], [0.5, 0.2, 0, 0.5]]) k.S(w, h, 0.08, x + dx, y + dy, WZ + 0.1, c); k.S(0.06, 0.4, 0.1, x, y + 0.1, WZ + 0.14, c2); k.S(0.28, 0.06, 0.1, x, y + 0.28, WZ + 0.14, c2); }
/** A statue niche with Mary (white, in a blue mantle, a halo of little stars). */
function niche(k, x, y, { blue = "#2a66bf", edge = "#e3b341" } = {}) {
  const z = WZ + 0.08;
  k.S(0.9, 0.95, 0.1, x, y, z, blue); k.S(0.74, 0.2, 0.1, x, y + 0.95, z, blue); k.S(0.48, 0.14, 0.1, x, y + 1.15, z, blue); // the arched niche
  k.S(0.07, 1.0, 0.12, x - 0.48, y, z, edge); k.S(0.07, 1.0, 0.12, x + 0.48, y, z, edge); k.S(0.9, 0.06, 0.14, x, y - 0.04, z, edge);
  const zz = z + 0.1; // Mary
  k.S(0.3, 0.46, 0.1, x, y + 0.08, zz, "#f6f1e6"); k.S(0.36, 0.42, 0.05, x, y + 0.1, zz - 0.03, "#3d6fc4"); k.S(0.16, 0.16, 0.1, x, y + 0.54, zz, "#f6f1e6"); k.S(0.22, 0.08, 0.08, x, y + 0.68, zz - 0.01, "#3d6fc4"); k.S(0.12, 0.08, 0.04, x, y + 0.22, zz + 0.06, "#6a9ae0");
  const stars = [];
  for (let i = 0; i < 6; i++) { const a = Math.PI * (0.1 + (i / 5) * 0.8); stars.push({ o: k.BL(0.06, 0.06, 0.03, x + Math.cos(a) * 0.3, y + 0.62 + Math.sin(a) * 0.3, zz + 0.07, "#fff2b0"), ph: i * 1.1 }); }
  k.anims.push((t) => { for (const s of stars) s.o.scale.setScalar(0.06 * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + s.ph)))); });
}
/** The pretty arch for a dome oven: bricks around a dark mouth (Tuscan and monastery ovens). */
function domeOven(k, x, { brick = "#c2603a", brick2 = "#a24a2e", w = 1.5 } = {}) {
  const z = WZ + 0.1;
  k.S(w, 0.6, 0.4, x, 1.3, z, brick); k.S(w * 0.85, 0.45, 0.38, x, 1.9, z, brick2); k.S(w * 0.62, 0.4, 0.36, x, 2.35, z, brick); k.S(w * 0.34, 0.3, 0.34, x, 2.75, z, brick2);
  for (let i = 0; i < 5; i++) k.S(w - i * 0.05, 0.02, 0.41, x, 1.45 + i * 0.35, z, "#7a3a24");
  k.S(w * 0.5, 0.52, 0.1, x, 1.38, z + 0.22, "#1e1410"); k.S(w * 0.38, 0.14, 0.1, x, 1.9, z + 0.22, "#1e1410"); k.S(w * 0.54, 0.07, 0.1, x, 1.3, z + 0.22, "#6a4a38");
  k.L(w * 0.34, 0.05, 0.06, x, 1.4, z + 0.28, "#ff6a22"); P.fire(k, x, 1.42, z + 0.27, { w: w * 0.34, s: 0.9 });
  k.S(w * 0.2, 1.0, 0.3, x, 3.05, z - 0.02, brick); k.S(w * 0.26, 0.08, 0.34, x, 4.05, z - 0.02, brick2); // the flue
}

// ── the view out of the windows (each is a list of flat colored rects, so it costs a few blocks) ──
const VIEWS = {
  garden: (p) => { p.rect(0, 1, 0, 1, "#8fd0f5"); p.rect(0.1, 0.38, 0.74, 0.84, "#ffffff"); p.dot(0.82, 0.78, 0.16, "#ffe27a"); p.rect(0, 1, 0, 0.3, "#5fb04e"); p.rect(0, 0.6, 0.3, 0.38, "#6fc25c"); p.tree(0.78, 0.28, 0.5, "#3f9a48", "#2f7a3c"); for (const [fx, c] of [[0.15, "#f7a1c4"], [0.32, "#ffe27a"], [0.5, "#ffffff"], [0.62, "#f7a1c4"]]) p.dot(fx, 0.12, 0.07, c); },
  herbgarden: (p) => { p.rect(0, 1, 0, 1, "#cdeaf5"); p.dot(0.18, 0.78, 0.15, "#fff3b0"); p.rect(0, 1, 0, 0.42, "#6fa85a"); for (let i = 0; i < 4; i++) p.rect(0.04, 0.96, 0.05 + i * 0.1, 0.09 + i * 0.1, i % 2 ? "#3e7a48" : "#7fb285"); p.rect(0, 1, 0.44, 0.5, "#8a6a3a"); for (const fx of [0.2, 0.45, 0.7, 0.9]) p.dot(fx, 0.52, 0.06, "#f4efe2"); },
  barn: (p) => { p.rect(0, 1, 0, 1, "#a8d8f2"); p.rect(0.1, 0.4, 0.74, 0.84, "#ffffff"); p.rect(0, 1, 0, 0.3, "#7cae4a"); p.rect(0.46, 0.84, 0.28, 0.62, "#b8302a"); p.rect(0.42, 0.88, 0.62, 0.7, "#6a2a22"); p.rect(0.58, 0.72, 0.28, 0.5, "#ffffff"); p.rect(0.62, 0.68, 0.28, 0.5, "#b8302a"); for (let i = 0; i < 5; i++) p.rect(0.04 + i * 0.07, 0.07 + i * 0.07, 0.2, 0.36, "#f1e2c8"); p.rect(0.02, 0.4, 0.3, 0.33, "#f1e2c8"); },
  dusk: (p) => { p.rect(0, 1, 0, 1, "#f08a4b"); p.rect(0, 1, 0.45, 1, "#e56a5a"); p.rect(0, 1, 0.75, 1, "#7a4a8a"); p.dot(0.3, 0.45, 0.2, "#ffd27a"); p.rect(0, 1, 0, 0.28, "#3a2a3a"); p.rect(0.5, 0.9, 0.28, 0.4, "#2a1c2a"); p.rect(0.62, 0.8, 0.4, 0.52, "#2a1c2a"); p.rect(0.66, 0.72, 0.5, 0.62, "#2a1c2a"); p.dot(0.72, 0.36, 0.07, "#ffd75e"); },
  abbey: (p) => { p.rect(0, 1, 0, 1, "#a9d6f0"); p.dot(0.15, 0.8, 0.15, "#fff3b0"); p.rect(0, 1, 0, 0.3, "#6aa84f"); p.rect(0, 0.5, 0.3, 0.38, "#7cc05f"); p.rect(0.5, 0.72, 0.2, 0.78, "#c4bba8"); p.rect(0.46, 0.76, 0.78, 0.84, "#8a4a38"); p.rect(0.56, 0.66, 0.84, 0.9, "#8a4a38"); p.rect(0.58, 0.64, 0.5, 0.64, "#2a2a40"); p.rect(0.6, 0.62, 0.64, 0.7, "#2a2a40"); p.rect(0.58, 0.64, 0.2, 0.3, "#6a5a40"); p.rect(0.2, 0.46, 0.2, 0.5, "#d8cfba"); p.rect(0.16, 0.5, 0.5, 0.56, "#9a5a40"); },
  cloister: (p) => { p.rect(0, 1, 0, 1, "#bfe3f5"); p.rect(0, 1, 0, 0.4, "#7cae5a"); p.rect(0.08, 0.92, 0.4, 0.5, "#6aa04c"); for (const fx of [0.05, 0.5, 0.95]) p.rect(fx - 0.06, fx + 0.06, 0, 1, "#d6cdb8"); p.rect(0, 1, 0.9, 1, "#cfc6b0"); for (const fx of [0.28, 0.72]) { p.dot(fx, 0.14, 0.07, "#f7a1c4"); p.dot(fx + 0.06, 0.1, 0.06, "#ffffff"); } },
  sea: (p) => { p.rect(0, 1, 0, 1, "#9bd3f0"); p.dot(0.82, 0.8, 0.2, "#fff0a0"); p.rect(0.1, 0.4, 0.78, 0.86, "#ffffff"); p.rect(0, 1, 0, 0.42, "#2b6cb0"); p.rect(0, 1, 0.3, 0.34, "#4a8fd0"); p.rect(0.42, 0.5, 0.42, 0.74, "#fffaf0"); p.rect(0.5, 0.58, 0.42, 0.62, "#f6e3a0"); p.rect(0.36, 0.64, 0.38, 0.43, "#8a5a2a"); p.rect(0.06, 0.2, 0.18, 0.2, "#7cc0ee"); },
  tuscan: (p) => { p.rect(0, 1, 0, 1, "#fcd9a0"); p.dot(0.78, 0.7, 0.2, "#fff0b0"); p.rect(0, 1, 0, 0.35, "#b99a5a"); p.rect(0, 1, 0, 0.22, "#8aa04a"); for (const [fx, h] of [[0.18, 0.62], [0.26, 0.54], [0.9, 0.6]]) p.rect(fx - 0.03, fx + 0.03, 0.15, h, "#2f4a2a"); p.rect(0.42, 0.7, 0.2, 0.4, "#f1dfb8"); p.rect(0.4, 0.72, 0.4, 0.48, "#c25a38"); p.rect(0.5, 0.56, 0.24, 0.34, "#7a4a30"); },
  night: (p) => { p.rect(0, 1, 0, 1, "#101a3c"); p.dot(0.78, 0.76, 0.2, "#f4efd0"); p.dot(0.85, 0.8, 0.17, "#101a3c"); p.rect(0, 1, 0, 0.24, "#1a2750"); p.rect(0.1, 0.4, 0.24, 0.4, "#1a2750"); p.rect(0.18, 0.32, 0.18, 0.3, "#3a3a58"); p.dot(0.25, 0.22, 0.06, "#ffd75e"); },
  fireworks: (p) => { p.rect(0, 1, 0, 1, "#150f33"); p.rect(0, 1, 0.2, 0.5, "#1d1442"); p.rect(0, 1, 0, 0.18, "#27194a"); for (const [a, b, h] of [[0.04, 0.2, 0.3], [0.24, 0.36, 0.38], [0.4, 0.62, 0.3], [0.66, 0.78, 0.36], [0.82, 0.96, 0.26]]) { p.rect(a, b, 0.14, h, "#0e0a24"); p.dot((a + b) / 2, 0.2, 0.05, "#ffd75e"); } p.rect(0.5, 0.52, 0.3, 0.46, "#0e0a24"); p.rect(0.5, 0.58, 0.44, 0.48, "#c8262f"); },
  snow: (p) => { p.rect(0, 1, 0, 1, "#5c7fb5"); p.rect(0, 1, 0.5, 1, "#8aa8d4"); p.dot(0.8, 0.8, 0.14, "#fff8d8"); p.rect(0, 1, 0, 0.3, "#f2f6fb"); p.rect(0, 0.45, 0.3, 0.34, "#f2f6fb"); p.pine(0.2, 0.26, 0.55, "#1f5e3c", "#2f7a4c"); p.pine(0.76, 0.28, 0.45, "#1f5e3c", "#2f7a4c"); p.pine(0.55, 0.24, 0.3, "#2f7a4c", "#1f5e3c"); },
  snownight: (p) => { p.rect(0, 1, 0, 1, "#0c1636"); p.rect(0, 1, 0.55, 1, "#142252"); p.dot(0.78, 0.78, 0.18, "#f4efd0"); p.dot(0.85, 0.82, 0.15, "#142252"); p.rect(0, 1, 0, 0.28, "#dbe6f4"); p.pine(0.2, 0.24, 0.5, "#173f2e", "#1f5e3c"); p.pine(0.72, 0.26, 0.42, "#173f2e", "#1f5e3c"); p.rect(0.46, 0.6, 0.24, 0.4, "#6a4a38"); p.rect(0.44, 0.62, 0.4, 0.46, "#c8d4e4"); p.dot(0.53, 0.32, 0.07, "#ffd75e"); },
  star: (p) => { p.rect(0, 1, 0, 1, "#1c1646"); p.rect(0, 1, 0, 0.35, "#2a1a5a"); p.rect(0, 1, 0, 0.2, "#150f33"); p.rect(0.3, 0.7, 0.12, 0.3, "#150f33"); p.dot(0.5, 0.72, 0.22, "#fff2b0"); p.rect(0.49, 0.51, 0.55, 0.9, "#fff2b0"); p.rect(0.38, 0.62, 0.7, 0.74, "#fff2b0"); p.dot(0.5, 0.72, 0.09, "#ffffff"); },
  bare: (p) => { p.rect(0, 1, 0, 1, "#cfc8dc"); p.rect(0, 1, 0, 0.3, "#8a7a68"); p.rect(0, 1, 0.3, 0.36, "#7a6a5a"); p.rect(0.5, 0.54, 0.3, 0.7, "#4a3a2e"); p.rect(0.4, 0.5, 0.52, 0.56, "#4a3a2e"); p.rect(0.54, 0.66, 0.58, 0.62, "#4a3a2e"); p.rect(0.36, 0.42, 0.56, 0.68, "#4a3a2e"); p.rect(0.62, 0.68, 0.62, 0.76, "#4a3a2e"); p.dot(0.2, 0.7, 0.14, "#e8e2f0"); },
  lemons: (p) => { p.rect(0, 1, 0, 1, "#9fd8f0"); p.dot(0.2, 0.8, 0.16, "#fff0a0"); p.rect(0, 1, 0, 0.4, "#5aa850"); p.rect(0, 1, 0.4, 0.44, "#2b6cb0"); for (const fx of [0.3, 0.7]) { p.rect(fx - 0.04, fx + 0.04, 0.2, 0.34, "#6a4528"); p.rect(fx - 0.2, fx + 0.2, 0.34, 0.66, "#3f9a48"); for (const [dx, dy] of [[-0.1, 0.4], [0.1, 0.5], [0, 0.6], [0.14, 0.38]]) p.dot(fx + dx, dy, 0.06, "#f2cf3d"); } },
  easter: (p) => { p.rect(0, 1, 0, 1, "#fbd5c0"); p.rect(0, 1, 0.5, 1, "#fdeab8"); p.dot(0.5, 0.42, 0.32, "#ffe27a"); p.rect(0, 1, 0, 0.34, "#7ccf6a"); p.rect(0.5, 1, 0.34, 0.4, "#6fc25c"); p.rect(0.76, 0.8, 0.38, 0.7, "#6a4a38"); p.rect(0.68, 0.88, 0.56, 0.62, "#6a4a38"); p.rect(0.14, 0.4, 0.2, 0.32, "#ffffff"); p.rect(0.36, 0.46, 0.3, 0.4, "#ffffff"); p.dot(0.2, 0.18, 0.06, "#ffffff"); p.dot(0.55, 0.12, 0.06, "#ffffff"); p.dot(0.64, 0.14, 0.05, "#f7a1c4"); },
  harvest: (p) => { p.rect(0, 1, 0, 1, "#f7c27a"); p.rect(0, 1, 0.6, 1, "#f4a85a"); p.dot(0.3, 0.5, 0.3, "#ffe08a"); p.rect(0, 1, 0, 0.42, "#d9a83a"); for (let i = 0; i < 4; i++) p.rect(0, 1, 0.04 + i * 0.1, 0.07 + i * 0.1, "#c8942a"); for (const fx of [0.2, 0.5, 0.82]) p.dot(fx, 0.08, 0.1, "#e8832a"); p.tree(0.82, 0.4, 0.45, "#d8742a", "#b8382a"); },
  bees: (p) => { p.rect(0, 1, 0, 1, "#bfe8ff"); p.rect(0.1, 0.4, 0.74, 0.84, "#ffffff"); p.rect(0, 1, 0, 0.34, "#7ccf5a"); for (const [fx, c] of [[0.1, "#ffd23a"], [0.25, "#f7a1c4"], [0.4, "#ffffff"], [0.85, "#ffd23a"], [0.95, "#f7a1c4"]]) p.dot(fx, 0.18, 0.07, c); for (let i = 0; i < 5; i++) p.rect(0.56, 0.84, 0.34 + i * 0.05, 0.39 + i * 0.05, i % 2 ? "#b8862a" : "#d9a940"); p.rect(0.66, 0.74, 0.35, 0.4, "#3a2a14"); },
  village: (p) => { p.rect(0, 1, 0, 1, "#ffd9a8"); p.dot(0.84, 0.82, 0.16, "#fff0b0"); for (const [a, b, h, c, r] of [[0.02, 0.32, 0.5, "#f1dfb8", "#c25a38"], [0.34, 0.62, 0.62, "#e8c890", "#b8482e"], [0.64, 0.98, 0.46, "#f6e8c8", "#c25a38"]]) { p.rect(a, b, 0, h, c); p.rect(a - 0.02, b + 0.02, h, h + 0.1, r); p.rect(a + (b - a) * 0.35, a + (b - a) * 0.6, 0.12, 0.3, "#6a4528"); } p.dot(0.2, 0.3, 0.06, "#7a4a30"); p.dot(0.78, 0.26, 0.06, "#7a4a30"); },
  lilies: (p) => { p.rect(0, 1, 0, 1, "#b8dcf8"); p.rect(0.1, 0.45, 0.72, 0.82, "#ffffff"); p.dot(0.8, 0.78, 0.14, "#fffbe0"); p.rect(0, 1, 0, 0.3, "#5fb04e"); for (const fx of [0.12, 0.3, 0.5, 0.7, 0.88]) { p.rect(fx - 0.01, fx + 0.01, 0.06, 0.2, "#3a8a48"); p.dot(fx, 0.2, 0.08, "#ffffff"); } },
};
/** Twinkling stars or a few bursts, for the views that need them. */
const LIFE = {
  stars: (k) => { P.twinkle(k, "right", { n: 9 }); P.twinkle(k, "left", { n: 4 }); },
  fire: (k) => { // fireworks: a few bursts that swell and fade in the right window (and one in the left)
    const cols = ["#ff5a7a", "#ffd75e", "#6ad0ff", "#9aff8a"], bursts = [];
    const [x0, x1, y0, y1] = WIN.right, W = x1 - x0, H = y1 - y0;
    for (let b = 0; b < 3; b++) { const cx = x0 + (0.22 + b * 0.28) * W, cy = y0 + (0.62 - (b % 2) * 0.15) * H, c = cols[b % cols.length], dots = []; for (let i = 0; i < 8; i++) dots.push({ o: k.BL(0.06, 0.06, 0.01, cx, cy, -3.656, i % 3 ? c : "#ffffff"), a: (i / 8) * 6.283 }); bursts.push({ cx, cy, dots, ph: b * 2.3 }); }
    k.anims.push((t) => { for (const b of bursts) { const u = ((t * 0.55 + b.ph) % 3) / 3, r = u < 0.5 ? u * 0.5 : 0.25, fade = u < 0.5 ? 1 : Math.max(0, 1 - (u - 0.5) * 2.6); for (const d of b.dots) { d.o.position.set(b.cx + Math.cos(d.a) * r * W * 0.5, b.cy + Math.sin(d.a) * r * H * 0.8 - (u > 0.5 ? (u - 0.5) * 0.3 : 0), -3.656); d.o.scale.setScalar(0.06 * fade * (u < 0.04 ? 0 : 1) + 0.0001); } } });
  },
};
/** Both windows get the same view (the left one is narrow, so it shows a slice of it). */
function windows(k, view, { snow = 0, snowCols = ["#ffffff"], stars = false, fire = false, birds = null, flit = null } = {}) {
  for (const w of ["right", "left"]) VIEWS[view](P.paint(k, w));
  if (stars) LIFE.stars(k);
  if (fire) LIFE.fire(k);
  if (snow) { P.falling(k, "right", { n: snow, cols: snowCols, speed: 0.1 }); P.falling(k, "left", { n: Math.ceil(snow / 2), cols: snowCols, speed: 0.09 }); }
  if (birds) P.bird(k, "right", birds);
  if (flit) P.flutter(k, "right", flit);
}

// ── the things that stand along the front edge of the canopy's top (the biggest thing you see of a kitchen on a phone: a
// row of them across the top of the screen) and the pattern on the canopy's front ──
const TOPY = 6.625, TOPZ = -2.3;
const TOP = {
  plates: (k, x, c = "#7d2953") => { for (let i = 0; i < 3; i++) { k.S(0.8, 0.07, 0.5, x, TOPY + i * 0.1, TOPZ, "#fcfbf7"); k.S(0.84, 0.03, 0.54, x, TOPY + i * 0.1 + 0.07, TOPZ, c); } k.S(0.3, 0.2, 0.2, x + 0.5, TOPY, TOPZ, "#fcfbf7"); },
  herbPot: (k, x, leaf = "#3e8a4a", bloom = null) => { k.S(0.55, 0.36, 0.4, x, TOPY, TOPZ, "#c25a38"); k.S(0.62, 0.07, 0.46, x, TOPY + 0.34, TOPZ, "#a24a2e"); for (let i = 0; i < 5; i++) k.S(0.26, 0.32 + (i % 2) * 0.16, 0.2, x - 0.28 + i * 0.14, TOPY + 0.4, TOPZ, i % 2 ? leaf : "#5ca365"); if (bloom) for (let i = 0; i < 3; i++) k.S(0.14, 0.14, 0.12, x - 0.2 + i * 0.2, TOPY + 0.78, TOPZ + 0.05, bloom); },
  copperPot: (k, x, s = 1, c = "#c8773a") => { k.S(0.8 * s, 0.55 * s, 0.5 * s, x, TOPY, TOPZ, c); k.S(0.9 * s, 0.08 * s, 0.56 * s, x, TOPY + 0.5 * s, TOPZ, "#e8a35c"); k.S(0.34 * s, 0.14 * s, 0.3 * s, x, TOPY + 0.58 * s, TOPZ, "#e8a35c"); k.S(0.16 * s, 0.16 * s, 0.12, x - 0.5 * s, TOPY + 0.3 * s, TOPZ, "#e8a35c"); k.S(0.16 * s, 0.16 * s, 0.12, x + 0.5 * s, TOPY + 0.3 * s, TOPZ, "#e8a35c"); },
  kettle: (k, x, c = "#c8773a") => { k.S(0.7, 0.5, 0.5, x, TOPY, TOPZ, c); k.S(0.4, 0.08, 0.34, x, TOPY + 0.5, TOPZ, "#e8a35c"); k.S(0.1, 0.12, 0.1, x, TOPY + 0.58, TOPZ, "#3a2c20"); k.S(0.34, 0.12, 0.12, x + 0.5, TOPY + 0.3, TOPZ, "#e8a35c"); k.S(0.5, 0.07, 0.1, x, TOPY + 0.7, TOPZ, "#3a2c20"); },
  candlestick: (k, x, c = "#e3b341", h = 0.4) => { k.S(0.4, 0.07, 0.3, x, TOPY, TOPZ, c); k.S(0.08, 0.5, 0.08, x, TOPY + 0.07, TOPZ, c); k.S(0.3, 0.06, 0.24, x, TOPY + 0.55, TOPZ, c); k.S(0.18, h, 0.18, x, TOPY + 0.61, TOPZ, "#f7ecd2"); k.flame(x, TOPY + 0.61 + h, TOPZ, { size: 1.5 }); },
  lemons: (k, x, c = "#f2cf3d", c2 = "#f7a825") => { k.S(0.9, 0.22, 0.5, x, TOPY, TOPZ, "#fcfbf7"); k.S(0.7, 0.06, 0.4, x, TOPY + 0.22, TOPZ, "#e8e0d0"); for (let i = 0; i < 5; i++) k.S(0.28, 0.24, 0.24, x - 0.32 + i * 0.16, TOPY + 0.26 + (i % 2) * 0.12, TOPZ, i % 2 ? c : c2); },
  lilyVase: (k, x, vase = "#e8e2d2") => { k.S(0.4, 0.42, 0.3, x, TOPY, TOPZ, vase); for (const [dx, h] of [[-0.14, 0.6], [0.0, 0.8], [0.14, 0.55]]) { k.S(0.05, h, 0.05, x + dx, TOPY + 0.42, TOPZ, "#4c9a55"); k.S(0.24, 0.2, 0.2, x + dx, TOPY + 0.42 + h - 0.1, TOPZ, "#ffffff"); k.S(0.1, 0.1, 0.1, x + dx, TOPY + 0.42 + h + 0.08, TOPZ, "#f2c64d"); } },
  loaves: (k, x) => { P.loaf(k, x - 0.2, TOPY, TOPZ, 1.7); P.loaf(k, x + 0.25, TOPY, TOPZ, 1.5, "#c98a4a", "#e0b070"); P.round(k, x, TOPY + 0.34, TOPZ, 1.7); },
  pumpkins: (k, x, s = 1) => { P.pumpkin(k, x - 0.35 * s, TOPY, TOPZ, 1.8 * s); P.pumpkin(k, x + 0.4 * s, TOPY, TOPZ, 1.3 * s, "#d8742a"); P.pumpkin(k, x, TOPY, TOPZ + 0.3, 1.0 * s, "#f0a040"); },
  eggs: (k, x) => { k.S(0.9, 0.3, 0.5, x, TOPY, TOPZ, "#c9a06a"); k.S(0.96, 0.06, 0.54, x, TOPY + 0.3, TOPZ, "#e3b341"); ["#e8453f", "#f2c64d", "#8bd0e8", "#f7a1c4", "#e8453f"].forEach((c, i) => P.egg(k, x - 0.34 + i * 0.17, TOPY + 0.34, TOPZ, c, 1.6)); },
  tomatoes: (k, x) => { k.S(0.9, 0.3, 0.5, x, TOPY, TOPZ, "#a8794a"); for (let i = 0; i < 5; i++) P.tomato(k, x - 0.34 + i * 0.17, TOPY + 0.3 + (i % 2) * 0.1, TOPZ, 1.5); },
  jars: (k, x) => { for (let i = 0; i < 3; i++) P.jar(k, x - 0.3 + i * 0.3, TOPY, TOPZ, ["#e8a722", "#f2c230", "#d98a1a"][i], { s: 1.5 - (i === 1 ? 0 : 0.2) }); },
  lantern: (k, x, c = "#ffd27a") => { k.S(0.4, 0.07, 0.4, x, TOPY, TOPZ, "#2a2a30"); k.L(0.3, 0.46, 0.3, x, TOPY + 0.07, TOPZ, c); k.S(0.42, 0.07, 0.42, x, TOPY + 0.53, TOPZ, "#2a2a30"); k.S(0.12, 0.1, 0.12, x, TOPY + 0.6, TOPZ, "#2a2a30"); },
  goblets: (k, x) => { for (const dx of [-0.25, 0.25]) { k.S(0.3, 0.05, 0.3, x + dx, TOPY, TOPZ, "#e3b341"); k.S(0.06, 0.26, 0.06, x + dx, TOPY + 0.05, TOPZ, "#e3b341"); k.S(0.28, 0.24, 0.28, x + dx, TOPY + 0.31, TOPZ, "#e3b341"); k.L(0.2, 0.06, 0.2, x + dx, TOPY + 0.5, TOPZ, "#a81c3a"); } },
  tree: (k, x) => miniTree(k, x, TOPY, TOPZ, { h: 1.1 }),
  star: (k, x, c = "#fff2b0") => { for (const [w, h, y] of [[0.14, 0.9, 0], [0.9, 0.14, 0.38]]) k.L(w, h, 0.1, x, TOPY + 0.05 + y, TOPZ, c); k.L(0.34, 0.34, 0.1, x, TOPY + 0.33, TOPZ, "#ffffff"); k.S(0.2, 0.1, 0.2, x, TOPY, TOPZ, "#8a6a2a"); },
  cross: (k, x, c = "#4a2e1a") => { k.S(0.5, 0.08, 0.3, x, TOPY, TOPZ, "#6a4a2a"); k.S(0.14, 0.9, 0.12, x, TOPY + 0.08, TOPZ, c); k.S(0.5, 0.14, 0.12, x, TOPY + 0.6, TOPZ, c); },
  crown: (k, x, c = "#f5c946") => { k.S(0.9, 0.22, 0.3, x, TOPY, TOPZ, c); for (const dx of [-0.34, 0, 0.34]) k.S(0.2, 0.36, 0.26, x + dx, TOPY + 0.22, TOPZ, c); for (const [dx, cc] of [[-0.34, "#ff5a7a"], [0, "#6ad0ff"], [0.34, "#ff5a7a"]]) k.L(0.12, 0.12, 0.1, x + dx, TOPY + 0.6, TOPZ + 0.1, cc); k.S(0.9, 0.08, 0.34, x, TOPY + 0.06, TOPZ, "#b52b4c"); },
  sheaf: (k, x) => { for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) k.S(0.07, 0.4, 0.07, x + i * 0.1 * (0.5 + j * 0.45), TOPY + j * 0.34, TOPZ, j === 2 ? "#e8c24a" : "#c9a23a"); k.S(0.5, 0.1, 0.14, x, TOPY + 0.3, TOPZ + 0.04, "#c8262f"); },
  skeps: (k, x, s = 1) => { P.skep(k, x, TOPY, TOPZ, 1.1 * s); },
  bell: (k, x) => { k.S(0.5, 0.06, 0.4, x, TOPY, TOPZ, "#6a4a2a"); k.S(0.46, 0.4, 0.3, x, TOPY + 0.06, TOPZ, "#c49532"); k.S(0.3, 0.2, 0.22, x, TOPY + 0.46, TOPZ, "#e3b341"); k.S(0.1, 0.1, 0.1, x, TOPY + 0.66, TOPZ, "#6a4a2a"); },
  bowls: (k, x, soup = "#e8a24a") => { for (const dx of [-0.3, 0.3]) { k.S(0.5, 0.2, 0.4, x + dx, TOPY, TOPZ, "#a8794a"); k.S(0.56, 0.05, 0.44, x + dx, TOPY + 0.18, TOPZ, "#c9a06a"); k.L(0.38, 0.04, 0.3, x + dx, TOPY + 0.2, TOPZ, soup); } },
  pasta: (k, x) => { k.S(0.9, 0.3, 0.5, x, TOPY, TOPZ, "#fcfbf7"); k.S(0.9, 0.05, 0.5, x, TOPY + 0.3, TOPZ, "#d8332a"); for (let i = 0; i < 7; i++) k.S(0.1, 0.22, 0.1, x - 0.36 + i * 0.12, TOPY + 0.35, TOPZ, i % 2 ? "#f4e6a8" : "#f1dd9a"); },
  checker: (k, x) => { for (let i = 0; i < 6; i++) k.S(0.16, 0.08, 0.5, x - 0.4 + i * 0.16, TOPY, TOPZ, i % 2 ? "#ffffff" : "#d8332a"); },
};
/** A row across the top of the canopy: `center` in the middle, `a` at 2 and 5.8 each side, `b` at 4. */
function crest(k, { center, a, b }) {
  if (center) center(k, 0);
  for (const sgn of [-1, 1]) { if (a) { a(k, sgn * 2.1, sgn); a(k, sgn * 5.9, sgn); } if (b) b(k, sgn * 4.0, sgn); }
}
/** A pattern along the canopy's front face. */
function trimFront(k, kind, c1, c2 = c1) {
  const z = -1.775, y = 6.05;
  for (let i = 0; i < 16; i++) {
    const x = -7 + i * 0.93, c = i % 2 ? c1 : c2;
    if (kind === "cross") { k.S(0.1, 0.4, 0.04, x, y, z, c); k.S(0.3, 0.1, 0.04, x, y + 0.16, z, c); }
    else if (kind === "star") { k.S(0.08, 0.36, 0.04, x, y, z, c); k.S(0.36, 0.08, 0.04, x, y + 0.14, z, c); k.S(0.14, 0.14, 0.05, x, y + 0.11, z, c2 === c ? "#ffffff" : c2); }
    else if (kind === "diamond") { k.S(0.1, 0.1, 0.04, x, y, z, c); k.S(0.3, 0.12, 0.04, x, y + 0.1, z, c); k.S(0.1, 0.1, 0.04, x, y + 0.22, z, c); }
    else if (kind === "dot") { k.S(0.26, 0.26, 0.04, x, y + 0.07, z, c); }
    else if (kind === "flake") { k.S(0.06, 0.4, 0.04, x, y, z, c); k.S(0.4, 0.06, 0.04, x, y + 0.17, z, c); k.S(0.22, 0.22, 0.04, x, y + 0.09, z, c2); }
    else if (kind === "leaf") { k.S(0.34, 0.2, 0.04, x, y + (i % 2) * 0.1, z, c); k.S(0.12, 0.12, 0.05, x + 0.1, y + 0.2 + (i % 2) * 0.1, z, c2); }
    else if (kind === "check") { for (let j = 0; j < 2; j++) k.S(0.46, 0.2, 0.04, x - 0.2 + (j * 0.46), y + (((i + j) % 2) ? 0 : 0.2), z, ((i + j) % 2) ? c : c2); }
  }
}

// ── the twenty kitchens ──
const STYLE = {
  // Convent Classic: a convent's plain, tidy kitchen: hanging utensils, a crucifix with its lamp, a garden outside
  classic(k) {
    windows(k, "garden", { birds: { c: "#4a4a58" } });
    crest(k, { center: (k, x) => TOP.cross(k, x), a: (k, x) => TOP.plates(k, x, "#7d2953"), b: (k, x) => TOP.herbPot(k, x, "#487a52", "#f7a1c4") });
    trimFront(k, "cross", "#fff0e7", "#fff0e7");
    for (const x of [L, R]) { rail(k, x, "#6a4a2a"); }
    hang(k, L - 0.3, 4.45, "ladle"); hang(k, L, 4.45, "whisk"); hang(k, L + 0.3, 4.45, "spoon");
    hang(k, R - 0.3, 4.45, "spoon"); hang(k, R, 4.45, "pan", { size: 0.8 }); hang(k, R + 0.3, 4.45, "ladle");
    P.cross(k, -2.2, 3.62, WZ + 0.1, { h: 0.95 }); P.oilLamp(k, -2.65, 3.72, WZ + 0.12);
    P.sill(k, "left"); potPlant(k, -4.4, 2.78, -3.75, { bloom: ["#f7a1c4", "#ffffff"], tall: 0.3 });
  },
  // Herb & Sage: ivy along the awning, herb bundles drying, pots of basil on the sill and the roof, a butterfly over the herb beds
  herb(k) {
    windows(k, "herbgarden", { flit: { c: "#f7a1c4", fx: 0.35, fy: 0.5 } });
    crest(k, { center: (k) => TOP.herbPot(k, 0, "#3e8a4a", "#f4efe2"), a: (k, x) => TOP.herbPot(k, x, "#5ca365"), b: (k, x) => TOP.herbPot(k, x, "#3e7a48", "#f2c64d") });
    trimFront(k, "leaf", "#7fb285", "#f4efe2");
    P.swag(k, -6.6, 5.74, 0, 5.74, -1.66, { sag: 0.3, dots: ["#f4efe2", "#f2c64d"], n: 14 }); P.swag(k, 0, 5.74, 6.6, 5.74, -1.66, { sag: 0.3, dots: ["#f4efe2", "#f2c64d"], n: 14 });
    rail(k, L, "#6a4a2a", 1.2); rail(k, R, "#6a4a2a", 1.2);
    sprigs(k, [L - 0.4, L, L + 0.4, R - 0.4, R, R + 0.4], { c1: "#3e7a48", c2: "#7fb285", c3: "#b8d8a0" });
    sprigs(k, [-3.2, -2.7, -2.2, -1.7], { c1: "#487a52", c2: "#a8c880", c3: "#c9a0d8" });
    const s = P.sill(k, "left"); potPlant(k, -4.7, s.y, -3.75, { leaf: "#3e8a4a" }); potPlant(k, -4.1, s.y, -3.75, { leaf: "#5ca365" });
    const r = P.sill(k, "right"); for (const x of [1.6, 2.2, 3.5, 4.1]) potPlant(k, x, r.y, -3.75, { leaf: x < 3 ? "#3e8a4a" : "#6cb86e", bloom: x > 3 ? ["#f4efe2"] : null, tall: 0.3 });
  },
  // Country Butcher: the butcher's rail (hams, sausages, knives), gingham curtains, a barn and hens outside
  chop(k) {
    windows(k, "barn", { birds: { c: "#222222" } });
    crest(k, { center: (k, x) => TOP.checker(k, x), a: (k, x) => TOP.checker(k, x), b: (k, x) => TOP.bowls(k, x, "#b82e38") });
    trimFront(k, "check", "#ffffff", "#b82e38");
    curtain(k, "right", "#b82e38", "#ffffff"); curtain(k, "left", "#b82e38", "#ffffff");
    rail(k, R, "#4a2e20", 1.3);
    for (const x of [R - 0.1, R + 0.25, R + 0.6]) P.strand(k, x, 4.45, -2.2, { n: 4, col: "#b5503a", col2: "#8f3a2a", size: 0.2, pitch: 0.2, cord: "#d8c8a0" });
    P.strand(k, R + 0.95, 4.45, -2.2, { n: 3, col: "#f4d8c8", col2: "#d89a8a", size: 0.26, pitch: 0.26 });
    rail(k, L, "#4a2e20", 1.3); hang(k, L - 0.5, 4.45, "knife"); hang(k, L - 0.2, 4.45, "cleaver"); hang(k, L + 0.1, 4.45, "knife", { size: 0.9 }); hang(k, L + 0.35, 4.45, "ladle", { col: "#cfd6dc", rim: "#4a2e1a" });
    P.cross(k, -2.2, 3.7, WZ + 0.1, { h: 0.8, col: "#6a4a2a" });
    k.S(0.55, 0.4, 0.3, -3.1, 2.89, -3.7, "#c46a5a"); k.S(0.12, 0.12, 0.12, -3.38, 3.1, -3.7, "#f4efe2"); // a ham on the shelf
    P.sill(k, "right", "#a8896a");
  },
  // Copper Hearth: a hearth with a fire and a pot of soup, copper pots hanging and on the roof, a cat on the sill, dusk outside
  kettle(k) {
    windows(k, "dusk", { stars: true });
    crest(k, { center: (k) => TOP.kettle(k, 0), a: (k, x) => TOP.copperPot(k, x, 1.0), b: (k, x) => TOP.copperPot(k, x, 0.8, "#b8622a") });
    P.steam(k, 0, TOPY + 0.78, TOPZ, { n: 3 });
    trimFront(k, "diamond", "#f5c894", "#b8622a");
    P.hearth(k, R - 0.1, { brick: "#8a4a32", brick2: "#6a3622", w: 1.3, y0: 1.75 });
    k.S(0.5, 0.36, 0.3, R - 0.35, 4.25, WZ + 0.2, "#c8773a"); k.S(0.56, 0.06, 0.34, R - 0.35, 4.59, WZ + 0.2, "#e8a35c"); P.steam(k, R - 0.35, 4.7, WZ + 0.2, { n: 3 });
    k.S(0.36, 0.26, 0.26, R + 0.3, 4.25, WZ + 0.2, "#d47a3b");
    rail(k, L, "#4a3020", 1.2); hang(k, L - 0.35, 4.45, "pot", { size: 0.8 }); hang(k, L + 0.15, 4.45, "pan", { size: 0.7 }); hang(k, L + 0.5, 4.45, "ladle", { col: "#c8773a", size: 0.8 });
    for (const [x, kind, s] of [[-3.0, "pot", 0.85], [-2.4, "kettle", 0.85], [-1.8, "pot", 0.7]]) hang(k, x, 4.45, kind, { size: s });
    const s = P.sill(k, "right"); P.cat(k, 3.6, s.y, -3.72, { c: "#e08a3a", c2: "#f6d3a2" });
  },
  // Abbey Gold: gold candlesticks and a gold plate, the abbey tower and the sun, a golden bird across the window
  streak(k) {
    windows(k, "abbey", { birds: { c: "#8a6a20" } });
    crest(k, { center: (k, x) => TOP.bell(k, x), a: (k, x) => TOP.candlestick(k, x), b: (k, x) => TOP.goblets(k, x) });
    trimFront(k, "star", "#fff8e6", "#f7d66d");
    for (const x of [L, R]) { k.S(0.5, 0.6, 0.08, x, 3.3, WZ + 0.1, "#e3b341"); k.S(0.34, 0.5, 0.08, x, 3.35, WZ + 0.14, "#f7d66d"); k.S(0.3, 0.05, 0.3, x, 3.2, WZ + 0.28, "#e3b341"); P.candle(k, x, 3.25, WZ + 0.32, { size: 1.2, h: 0.45 }); }
    plate(k, -2.2, 3.62); P.candle(k, -2.9, 3.51, -3.72, { h: 0.22 }); P.candle(k, -1.5, 3.51, -3.72, { h: 0.22 });
    const s = P.sill(k, "left", "#e3b341"); P.candle(k, -4.4, s.y, -3.72, { h: 0.3, size: 1.2 });
    const r = P.sill(k, "right", "#e3b341"); P.candle(k, 1.7, r.y, -3.72, { h: 0.3, size: 1.2 }); P.candle(k, 3.9, r.y, -3.72, { h: 0.3, size: 1.2 });
    P.swag(k, -6.6, 5.7, 6.6, 5.7, -1.66, { sag: 0.5, col: "#f7d66d", col2: "#e3b341", dots: ["#fff8e6"], n: 20, size: 0.2 });
  },
  // Sunlit Citrus: lemon strings and crates, blue-and-white curtains, the sea and the sun outside, a gull
  citrus(k) {
    windows(k, "sea", { birds: { c: "#ffffff", y: 0.7 } });
    crest(k, { center: (k) => TOP.lemons(k, 0, "#f2cf3d", "#f7a825"), a: (k, x) => TOP.lemons(k, x, "#f2cf3d", "#f7e06a"), b: (k, x) => TOP.lemons(k, x, "#f7a825", "#f2cf3d") });
    trimFront(k, "dot", "#f2cf3d", "#ffffff");
    curtain(k, "right", "#2b6cb0", "#ffffff"); curtain(k, "left", "#2b6cb0", "#ffffff");
    P.swag(k, -6.6, 5.7, 0, 5.7, -1.66, { sag: 0.4, dots: ["#f2cf3d", "#f7a825"], n: 14 }); P.swag(k, 0, 5.7, 6.6, 5.7, -1.66, { sag: 0.4, dots: ["#f2cf3d", "#f7a825"], n: 14 });
    rail(k, L, "#8a5a2a", 1.2); for (const x of [L - 0.35, L, L + 0.35]) P.strand(k, x, 4.45, -2.2, { n: 4, col: "#f2cf3d", col2: "#f7e06a", size: 0.2, pitch: 0.22, cord: "#4a7a3a" });
    rail(k, R, "#8a5a2a", 1.2); for (const x of [R - 0.35, R, R + 0.35]) P.strand(k, x, 4.45, -2.2, { n: 4, col: "#f7a825", col2: "#f2cf3d", size: 0.2, pitch: 0.22, cord: "#4a7a3a" });
    for (let i = 0; i < 3; i++) P.lemon(k, -3.1 + i * 0.22, 2.89, -3.7, "#f2cf3d", 1.3);
    P.sill(k, "left", "#e8e0c8"); const r = P.sill(k, "right", "#e8e0c8"); P.crate(k, 3.0, r.y, -3.72, 1.0, 0.3, "#c9a06a"); for (let i = 0; i < 5; i++) P.lemon(k, 2.6 + i * 0.2, r.y + 0.28, -3.7, i % 2 ? "#f2cf3d" : "#f7a825", 1.3);
  },
  // Marian Blue Tile: Our Lady's niche with a lamp and lilies, blue tile bands, lace, a dove
  marian(k) {
    windows(k, "lilies", { birds: { c: "#ffffff", y: 0.75 } });
    crest(k, { center: (k) => TOP.lilyVase(k, 0, "#dbe9fb"), a: (k, x) => TOP.lilyVase(k, x, "#8bc6ff"), b: (k, x) => TOP.candlestick(k, x, "#8bc6ff") });
    trimFront(k, "star", "#f5f9ff", "#8bc6ff");
    niche(k, -2.2, 3.6); P.oilLamp(k, -3.05, 3.62, WZ + 0.12, { glass: "#5ab0ff", size: 0.8 });
    for (const x of [-5.25, 5.25]) for (let i = 0; i < 6; i++) k.S(0.42, 0.42, 0.06, x, 2.25 + i * 0.44, WZ + 0.08, (i + (x > 0 ? 1 : 0)) % 2 ? "#3c6eb5" : "#f5f9ff");
    curtain(k, "right", "#ffffff", "#dbe9fb", { h: 0.2 }); curtain(k, "left", "#ffffff", "#dbe9fb", { h: 0.2 });
    const s = P.sill(k, "left", "#f5f9ff"); lilyPot(k, -4.4, s.y, -3.72); const r = P.sill(k, "right", "#f5f9ff"); lilyPot(k, 1.7, r.y, -3.72); lilyPot(k, 4.0, r.y, -3.72);
    k.S(0.3, 0.2, 0.24, -3.1, 2.89, -3.72, "#f5f9ff"); k.S(0.04, 0.4, 0.04, -3.1, 3.09, -3.72, "#4c9a55"); k.S(0.16, 0.12, 0.16, -3.1, 3.45, -3.72, "#ffffff");
  },
  // Tuscan Terracotta: a wood-fired dome oven, garlic and tomato strings, the Tuscan hills, a swallow
  terracotta(k) {
    windows(k, "tuscan", { birds: { c: "#2a2a3a", y: 0.78 } });
    crest(k, { center: (k) => TOP.loaves(k, 0), a: (k, x) => TOP.herbPot(k, x, "#4a8a3a", "#d8332a"), b: (k, x) => TOP.tomatoes(k, x) });
    trimFront(k, "diamond", "#f7eadb", "#e07b54");
    domeOven(k, R - 0.1, { w: 1.4 });
    rail(k, L, "#5a3a22", 1.2); P.strand(k, L - 0.35, 4.45, -2.2, { n: 5, col: "#f1ead6", size: 0.2, pitch: 0.2 }); P.strand(k, L, 4.45, -2.2, { n: 5, col: "#d8332a", size: 0.2, pitch: 0.2, cord: "#4a7a3a" }); P.strand(k, L + 0.35, 4.45, -2.2, { n: 4, col: "#e8532a", col2: "#c8262f", size: 0.18, pitch: 0.2 });
    rail(k, -2.6, "#5a3a22", 1.9); hang(k, -3.2, 4.45, "pan", { size: 0.8, col: "#2a2a30", rim: "#b8b0a0" }); hang(k, -2.6, 4.45, "colander", { size: 0.9, col: "#c8773a" }); hang(k, -2.0, 4.45, "pan", { size: 0.8, col: "#2a2a30", rim: "#b8b0a0" });
    const s = P.sill(k, "left", "#e8c8a0"); potPlant(k, -4.4, s.y, -3.72, { leaf: "#4a8a3a", pot: "#c25a38" });
    const r = P.sill(k, "right", "#e8c8a0"); for (const x of [1.7, 2.3]) potPlant(k, x, r.y, -3.72, { leaf: "#4a8a3a", bloom: ["#d8332a"], tall: 0.3 });
  },
  // Abbey Banquet: burgundy banners, candelabras, goblets, a feast-night window with the moon
  banquet(k) {
    windows(k, "night", { stars: true });
    crest(k, { center: (k) => TOP.goblets(k, 0), a: (k, x) => TOP.candlestick(k, x, "#e3b341", 0.45), b: (k, x) => TOP.goblets(k, x) });
    trimFront(k, "diamond", "#f0c246", "#a8284a");
    pair(k, (x) => banner(k, x, 4.6, { col: "#7a1c30", trim: "#e3b341", emblem: "crown", w: 0.9, h: 1.7 }));
    k.S(0.4, 0.05, 0.3, -3.1, 2.89, -3.72, "#e3b341"); k.S(0.07, 0.4, 0.07, -3.1, 2.94, -3.72, "#e3b341"); k.S(0.4, 0.05, 0.07, -3.1, 3.34, -3.72, "#e3b341");
    for (const dx of [-0.17, 0, 0.17]) P.candle(k, -3.1 + dx, 3.39, -3.72, { h: 0.22, size: 0.7 });
    const r = P.sill(k, "right", "#6a3a28"); k.S(0.4, 0.05, 0.3, 4.0, r.y, -3.72, "#e3b341"); k.S(0.07, 0.4, 0.07, 4.0, r.y + 0.05, -3.72, "#e3b341"); k.S(0.4, 0.05, 0.07, 4.0, r.y + 0.45, -3.72, "#e3b341");
    for (const dx of [-0.17, 0, 0.17]) P.candle(k, 4.0 + dx, r.y + 0.5, -3.72, { h: 0.22, size: 0.7 });
    for (const x of [1.7, 2.1]) { k.L(0.14, 0.2, 0.14, x, r.y, -3.72, "#c8262f"); k.S(0.18, 0.04, 0.18, x, r.y, -3.72, "#e3b341"); }
    P.sill(k, "left", "#6a3a28"); P.strand(k, -3.4, 4.6, -2.2, { n: 3, col: "#6a2a4a", col2: "#8a3a5a", size: 0.2 });
    P.swag(k, -6.6, 5.7, 6.6, 5.7, -1.66, { sag: 0.5, col: "#e3b341", col2: "#b8862a", dots: ["#7a1c30"], n: 22, size: 0.18 });
  },
  // Royal Jubilee: a golden crown, banners, bunting, fireworks outside and confetti
  jubilee(k) {
    windows(k, "fireworks", { fire: true });
    P.falling(k, "right", { n: 8, cols: ["#ff5a7a", "#ffd75e", "#6ad0ff", "#9aff8a"], size: 0.06, speed: 0.15, z: -3.652 });
    crest(k, { center: (k) => TOP.crown(k, 0), a: (k, x) => TOP.star(k, x, "#ffd75e"), b: (k, x) => TOP.crown(k, x, "#d9a832") });
    trimFront(k, "star", "#f5c946", "#ffffff");
    pair(k, (x) => banner(k, x, 4.6, { col: "#5c2478", trim: "#f5c946", emblem: "crown", w: 0.9, h: 1.7 }));
    P.bunting(k, -6.6, 5.7, -0.4, 5.7, -1.64, ["#f5c946", "#b52b4c", "#5c2478", "#ffffff"], { n: 12, sag: 0.35 }); P.bunting(k, 0.4, 5.7, 6.6, 5.7, -1.64, ["#f5c946", "#b52b4c", "#5c2478", "#ffffff"], { n: 12, sag: 0.35 });
    P.sill(k, "right", "#f5c946"); P.sill(k, "left", "#f5c946");
  },
  // Christmas Baking: a hearth with stockings, a wreath, a lit garland, a gingerbread house, snow outside and on the roof
  christmas(k) {
    windows(k, "snow", { snow: 10, snowCols: ["#ffffff", "#e8f0ff"] });
    snowCap(k, { sillSnow: false, patchy: true });
    crest(k, { center: (k) => TOP.star(k, 0), a: (k, x) => TOP.tree(k, x), b: (k, x) => TOP.candlestick(k, x, "#d62828", 0.5) });
    trimFront(k, "flake", "#ffffff", "#d62828");
    P.hearth(k, R - 0.1, { brick: "#9a4a38", brick2: "#74392a", w: 1.3, y0: 1.75 });
    for (const [dx, c] of [[-0.4, "#d62828"], [0.0, "#2f7a3c"], [0.4, "#d62828"]]) { const x = R - 0.1 + dx; k.S(0.14, 0.34, 0.08, x, 4.0, WZ + 0.3, c); k.S(0.22, 0.12, 0.08, x + 0.04, 4.0, WZ + 0.3, c); k.S(0.16, 0.06, 0.1, x, 4.28, WZ + 0.3, "#ffffff"); }
    P.wreath(k, L, 3.6, WZ + 0.1, { r: 0.42, lights: ["#ffd75e", "#ff5a4a", "#5ad0ff"] });
    P.swag(k, -6.6, 5.74, 0, 5.74, -1.64, { sag: 0.3, n: 14, lights: ["#ff5a4a", "#ffd75e", "#5ad0ff", "#8aff7a"] }); P.swag(k, 0, 5.74, 6.6, 5.74, -1.64, { sag: 0.3, n: 14, lights: ["#ffd75e", "#ff5a4a", "#8aff7a", "#5ad0ff"] });
    for (const x of [-3.3, -0.05, 3.3]) { k.S(0.3, 0.3, 0.06, x, 5.45, -1.62, "#d62828"); k.S(0.1, 0.5, 0.05, x - 0.13, 5.0, -1.62, "#d62828"); k.S(0.1, 0.5, 0.05, x + 0.13, 5.0, -1.62, "#d62828"); }
    const gx = -3.1, gy = 2.89; k.S(0.4, 0.28, 0.3, gx, gy, -3.7, "#9a5a2a"); k.S(0.46, 0.08, 0.34, gx, gy + 0.28, -3.7, "#ffffff"); k.S(0.34, 0.08, 0.28, gx, gy + 0.36, -3.7, "#ffffff"); k.S(0.08, 0.14, 0.04, gx, gy, -3.54, "#5a3a1a"); k.S(0.06, 0.06, 0.04, gx - 0.12, gy + 0.14, -3.54, "#d62828"); k.S(0.06, 0.06, 0.04, gx + 0.12, gy + 0.14, -3.54, "#3aa84a");
    const r = P.sill(k, "right", "#e8dccc", true); miniTree(k, 1.7, r.y + 0.1, -3.72); k.S(0.3, 0.3, 0.2, 3.9, r.y + 0.1, -3.74, "#d62828"); k.S(0.3, 0.06, 0.2, 3.9, r.y + 0.23, -3.74, "#f5c946"); k.S(0.06, 0.3, 0.2, 3.9, r.y + 0.1, -3.74, "#f5c946");
    const s = P.sill(k, "left", "#e8dccc", true); P.candle(k, -4.4, s.y + 0.1, -3.72, { h: 0.3, wax: "#d62828" });
  },
  // Easter Breads: braided breads and red eggs, lilies, pastel garlands, an Easter morning
  easter(k) {
    windows(k, "easter", { birds: { c: "#ffffff", y: 0.75 }, flit: { c: "#ffe27a", fx: 0.3, fy: 0.45 } });
    crest(k, { center: (k) => TOP.eggs(k, 0), a: (k, x) => TOP.lilyVase(k, x, "#f4efe2"), b: (k, x) => TOP.loaves(k, x) });
    trimFront(k, "dot", "#f7a1c4", "#b8dcf8");
    P.swag(k, -6.6, 5.74, 0, 5.74, -1.66, { sag: 0.35, col: "#7ccf6a", col2: "#5fb04e", dots: ["#f7a1c4", "#ffe27a", "#b8dcf8", "#ffffff"], n: 15 }); P.swag(k, 0, 5.74, 6.6, 5.74, -1.66, { sag: 0.35, col: "#7ccf6a", col2: "#5fb04e", dots: ["#f7a1c4", "#ffe27a", "#b8dcf8", "#ffffff"], n: 15 });
    pair(k, (x) => banner(k, x, 4.55, { col: "#ffffff", trim: "#e3b341", emblem: "cross", w: 0.9, h: 1.7 }));
    plank(k, -2.45, 3.62, 1.8, "#c9a06a"); braid(k, -3.0, 3.69, WZ + 0.12, 1.0); loaf(k, -2.4, 3.69, WZ + 0.12, 1.0, "#d9a24e", "#efc680"); round(k, -1.9, 3.69, WZ + 0.12, 1.0);
    for (const [dx, c] of [[-3.1, "#e8453f"], [-3.0, "#f2c64d"], [-0.9, "#e8453f"]]) P.egg(k, dx, 2.89, -3.72, c);
    const r = P.sill(k, "right", "#f4efe2"); lilyPot(k, 1.7, r.y, -3.72); lilyPot(k, 4.0, r.y, -3.72);
    k.S(0.8, 0.12, 0.34, 2.9, r.y, -3.72, "#c9a06a"); for (let i = 0; i < 5; i++) P.egg(k, 2.62 + i * 0.14, r.y + 0.12, -3.7, ["#e8453f", "#f2c64d", "#8bd0e8", "#f7a1c4", "#e8453f"][i]);
    const s = P.sill(k, "left", "#f4efe2"); lilyPot(k, -4.4, s.y, -3.72);
  },
  // Advent Kitchen: a wreath of four candles, an Advent calendar, a paper star, violet, the star over Bethlehem
  advent(k) {
    windows(k, "star", { stars: true });
    crest(k, { center: (k) => TOP.star(k, 0), a: (k, x) => TOP.candlestick(k, x, "#8a4ac8", 0.45), b: (k, x) => TOP.candlestick(k, x, "#e58fb3", 0.4) });
    trimFront(k, "star", "#f5c946", "#e58fb3");
    const r = P.sill(k, "right", "#4a2a6a"), cx = 3.0, cy = r.y;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.S(0.18, 0.1, 0.16, cx + Math.cos(a) * 0.55, cy + 0.02, -3.72 + Math.sin(a) * 0.1, i % 2 ? "#2f7a3c" : "#1f5e2c"); }
    k.S(1.3, 0.1, 0.3, cx, cy, -3.72, "#2f7a3c"); k.S(1.1, 0.05, 0.34, cx, cy + 0.08, -3.72, "#1f5e2c");
    [["#8a4ac8", -0.5], ["#8a4ac8", -0.17], ["#e58fb3", 0.17], ["#8a4ac8", 0.5]].forEach(([c, dx]) => { k.S(0.1, 0.4, 0.1, cx + dx, cy + 0.1, -3.72, c); k.flame(cx + dx, cy + 0.5, -3.72, { size: 1.2 }); });
    const gx = L, gy = 2.4; k.S(1.1, 1.8, 0.06, gx, gy, WZ + 0.08, "#4a2a6a");
    for (let rr = 0; rr < 5; rr++) for (let cc = 0; cc < 4; cc++) k.S(0.2, 0.28, 0.05, gx - 0.4 + cc * 0.265, gy + 0.1 + rr * 0.33, WZ + 0.13, (rr * 4 + cc) % 3 === 0 ? "#f5c946" : (rr + cc) % 2 ? "#e58fb3" : "#8a6ad8");
    P.swag(k, -6.6, 5.74, 0, 5.74, -1.66, { sag: 0.3, col: "#6b3fa0", col2: "#4a2a80", dots: ["#e58fb3", "#f5c946"], n: 14 }); P.swag(k, 0, 5.74, 6.6, 5.74, -1.66, { sag: 0.3, col: "#6b3fa0", col2: "#4a2a80", dots: ["#e58fb3", "#f5c946"], n: 14 });
    const g = k.G(R, 4.4, -2.2), star = (w, h, c) => k.BL(w, h, 0.05, 0, -h / 2, 0, c, g);
    star(0.1, 0.8, "#ffe27a"); star(0.8, 0.1, "#ffe27a"); const d1 = star(0.1, 0.65, "#ffd75e"), d2 = star(0.65, 0.1, "#ffd75e"); d1.rotation.z = d2.rotation.z = 0.78; k.BL(0.16, 0.16, 0.07, 0, -0.08, 0, "#ffffff", g);
    k.anims.push((t) => { g.rotation.y = 0.5 * Math.sin(t * 0.8); g.position.y = 4.55 + 0.03 * Math.sin(t * 1.3); });
    const s = P.sill(k, "left", "#4a2a6a"); P.candle(k, -4.4, s.y, -3.72, { h: 0.3, wax: "#8a4ac8" });
  },
  // Lenten Soup Kitchen: plain, a pot of soup over the fire, pretzels, a bare tree, a simple cross
  lent(k) {
    windows(k, "bare", { birds: { c: "#5a4a40", y: 0.45 } });
    crest(k, { center: (k) => TOP.cross(k, 0, "#4a3a2e"), a: (k, x) => TOP.bowls(k, x, "#e8a24a"), b: (k, x) => TOP.loaves(k, x) });
    trimFront(k, "cross", "#b8a8d8", "#b8a8d8");
    P.hearth(k, R - 0.1, { brick: "#8a8a92", brick2: "#6a6a74", w: 1.3, y0: 1.75 });
    k.S(0.6, 0.4, 0.34, R - 0.1, 4.25, WZ + 0.2, "#2a2a32"); k.S(0.68, 0.07, 0.38, R - 0.1, 4.59, WZ + 0.2, "#4a4a54"); k.L(0.5, 0.05, 0.28, R - 0.1, 4.57, WZ + 0.22, "#e8a24a"); P.steam(k, R - 0.1, 4.7, WZ + 0.2, { n: 3 });
    rail(k, L, "#6a5a4a", 1.2); for (const x of [L - 0.3, L + 0.3]) P.strand(k, x, 4.45, -2.2, { n: 3, col: "#a9622c", size: 0.3, pitch: 0.3, cord: "#8a7a6a" });
    k.S(0.12, 1.2, 0.08, -2.2, 3.5, WZ + 0.1, "#4a3a2e"); k.S(0.7, 0.12, 0.08, -2.2, 4.1, WZ + 0.1, "#4a3a2e"); k.S(1.2, 0.5, 0.05, -2.2, 3.1, WZ + 0.08, "#6b3fa0");
    P.sill(k, "right", "#a8a0b0"); const s = P.sill(k, "left", "#a8a0b0"); k.S(0.3, 0.32, 0.24, -4.4, s.y, -3.72, "#8a6a4a"); k.S(0.12, 0.1, 0.1, -4.4, s.y + 0.32, -3.72, "#8a6a4a");
    for (let i = 0; i < 3; i++) P.pretzel(k, 1.7 + i * 0.5, 2.43, -3.72, 1);
    k.S(0.4, 0.14, 0.3, -3.1, 2.89, -3.72, "#c9b8a0");
  },
  // St. Joseph's Table: the three-tier table of breads and lemons with candles and the saint, carpenter's tools
  joseph(k) {
    windows(k, "lemons");
    crest(k, { center: (k) => TOP.lemons(k, 0), a: (k, x) => TOP.lilyVase(k, x, "#f5efe0"), b: (k, x) => TOP.loaves(k, x) });
    trimFront(k, "diamond", "#faf6ea", "#f2cf3d");
    P.stepTable(k, R - 0.05, { y0: 1.75 });
    rail(k, L, "#8a5a2a", 1.2); hang(k, L - 0.35, 4.45, "saw"); hang(k, L, 4.45, "hammer"); hang(k, L + 0.35, 4.45, "ladle", { col: "#cfd6dc", rim: "#8a5a2a" });
    for (const [x, y] of [[-3.1, 2.89], [-0.9, 2.89]]) lilyPot(k, x, y, -3.72);
    P.cross(k, -2.2, 3.62, WZ + 0.1, { h: 0.9, col: "#6a4a2a" }); P.oilLamp(k, -2.7, 3.7, WZ + 0.12, { glass: "#f2c64d" });
    const s = P.sill(k, "left", "#f5efe0"); lilyPot(k, -4.4, s.y, -3.72); const r = P.sill(k, "right", "#f5efe0"); lilyPot(k, 1.7, r.y, -3.72);
    for (let i = 0; i < 4; i++) P.lemon(k, 3.0 + i * 0.22, r.y, -3.72, "#f2cf3d", 1.3);
    P.swag(k, -6.6, 5.74, 6.6, 5.74, -1.66, { sag: 0.5, col: "#4c9a55", col2: "#2f7a3c", dots: ["#f2cf3d", "#ffffff"], n: 22, size: 0.22 });
  },
  // Harvest Home: sheaves of wheat, pumpkins, apples, hanging corn, golden fields and falling leaves
  harvest(k) {
    windows(k, "harvest", { birds: { c: "#222222", y: 0.7 } });
    P.falling(k, "right", { n: 8, cols: ["#e8832a", "#b8382a", "#e3b341"], size: 0.07, speed: 0.1, drift: 0.07, z: -3.652 });
    P.falling(k, "left", { n: 4, cols: ["#e8832a", "#b8382a"], size: 0.07, speed: 0.1, z: -3.652 });
    crest(k, { center: (k) => TOP.pumpkins(k, 0, 1.2), a: (k, x) => TOP.sheaf(k, x), b: (k, x) => TOP.pumpkins(k, x, 0.9) });
    trimFront(k, "leaf", "#e8832a", "#b8382a");
    pair(k, (x) => { for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) k.S(0.07, 0.4, 0.07, x + i * 0.09 * (0.6 + j * 0.3), 1.5 + j * 0.38, WZ + 0.12, j === 3 ? "#e8c24a" : "#c9a23a"); k.S(0.4, 0.1, 0.1, x, 2.0, WZ + 0.22, "#8a5a2a"); k.S(0.1, 0.1, 0.1, x + 0.18, 1.9, WZ + 0.26, "#c8262f"); });
    P.swag(k, -6.6, 5.74, 0, 5.74, -1.66, { sag: 0.35, col: "#d8742a", col2: "#b8382a", dots: ["#e3b341", "#c8262f"], n: 15 }); P.swag(k, 0, 5.74, 6.6, 5.74, -1.66, { sag: 0.35, col: "#d8742a", col2: "#b8382a", dots: ["#e3b341", "#c8262f"], n: 15 });
    rail(k, L, "#6a4a2a", 1.2); P.strand(k, L - 0.3, 4.45, -2.2, { n: 4, col: "#e3b341", col2: "#c9a23a", size: 0.2, pitch: 0.22, cord: "#4a7a3a" }); P.strand(k, L + 0.3, 4.45, -2.2, { n: 4, col: "#a8642a", size: 0.2, pitch: 0.22 });
    rail(k, R, "#6a4a2a", 1.2); P.strand(k, R - 0.3, 4.45, -2.2, { n: 4, col: "#c8742a", size: 0.2, pitch: 0.22 }); P.strand(k, R + 0.3, 4.45, -2.2, { n: 4, col: "#e3b341", col2: "#c9a23a", size: 0.2, pitch: 0.22, cord: "#4a7a3a" });
    const r = P.sill(k, "right", "#a8794a"); P.pumpkin(k, 1.9, r.y, -3.72, 1.2); P.pumpkin(k, 2.6, r.y, -3.72, 0.9, "#d8742a"); P.pumpkin(k, 3.4, r.y, -3.72, 1.3);
    const s = P.sill(k, "left", "#a8794a"); P.pumpkin(k, -4.4, s.y, -3.72, 1.0);
    for (let i = 0; i < 3; i++) P.apple(k, -3.15 + i * 0.2, 2.89, -3.72, "#c8262f", 1.2);
  },
  // Monastery Bakery: a stone bread oven, bread on racks, a small bell, the cloister garden, a cross
  monastery(k) {
    windows(k, "cloister", { birds: { c: "#6a6a70" } });
    crest(k, { center: (k) => TOP.cross(k, 0, "#3a2c20"), a: (k, x) => TOP.loaves(k, x), b: (k, x) => TOP.bell(k, x) });
    trimFront(k, "cross", "#e8e0cc", "#9a9aa0");
    domeOven(k, R - 0.1, { brick: "#9a9aa0", brick2: "#7a7a82", w: 1.5 });
    for (const y of [2.55, 3.35]) plank(k, L, y, 1.2, "#8a6a4a");
    for (let i = 0; i < 3; i++) { loaf(k, L - 0.38 + i * 0.38, 2.62, WZ + 0.12, 1.1); round(k, L - 0.38 + i * 0.38, 3.42, WZ + 0.12, 1.1); }
    P.cross(k, -2.2, 3.5, WZ + 0.1, { h: 1.0, col: "#3a2c20" });
    const g = k.G(-3.0, 4.45, -2.2); k.B(0.04, 0.3, 0.04, 0, -0.3, 0, "#3a2c20", g); k.B(0.36, 0.3, 0.3, 0, -0.62, 0, "#c49532", g); k.B(0.5, 0.06, 0.4, 0, -0.66, 0, "#e3b341", g); k.B(0.07, 0.1, 0.07, 0, -0.76, 0, "#6a4a2a", g);
    k.anims.push((t) => { g.rotation.z = 0.09 * Math.sin(t * 1.4) * Math.max(0, Math.sin(t * 0.3)); });
    const s = P.sill(k, "left", "#cfc6b0"); loaf(k, -4.55, s.y, -3.72); round(k, -4.15, s.y, -3.72); const r = P.sill(k, "right", "#cfc6b0"); braid(k, 2.0, r.y, -3.72); loaf(k, 2.7, r.y, -3.72, 1.1);
    P.candle(k, 3.7, r.y, -3.72, { h: 0.3 });
  },
  // Nonna's Kitchen: tomatoes, garlic and chilies on strings, pasta drying, basil, a checkered cloth, an old village
  nonna(k) {
    windows(k, "village", { birds: { c: "#3a3a46", y: 0.8 }, flit: { c: "#ffffff", fx: 0.3, fy: 0.4 } });
    crest(k, { center: (k) => TOP.pasta(k, 0), a: (k, x) => TOP.tomatoes(k, x), b: (k, x) => TOP.herbPot(k, x, "#3f9a48") });
    trimFront(k, "check", "#ffffff", "#d8332a");
    curtain(k, "right", "#d8332a", "#ffffff"); curtain(k, "left", "#d8332a", "#ffffff");
    rail(k, L, "#6a4a2a", 1.3); P.strand(k, L - 0.45, 4.45, -2.2, { n: 5, col: "#d8332a", size: 0.2, pitch: 0.2, cord: "#4a7a3a" }); P.strand(k, L - 0.05, 4.45, -2.2, { n: 5, col: "#f1ead6", size: 0.2, pitch: 0.2 }); P.strand(k, L + 0.35, 4.45, -2.2, { n: 4, col: "#c8262f", col2: "#e8532a", size: 0.18, pitch: 0.22 });
    rail(k, R, "#6a4a2a", 1.3); P.strand(k, R - 0.45, 4.45, -2.2, { n: 4, col: "#f1ead6", size: 0.2, pitch: 0.22 }); P.strand(k, R - 0.05, 4.45, -2.2, { n: 5, col: "#d8332a", size: 0.2, pitch: 0.2, cord: "#4a7a3a" }); P.strand(k, R + 0.35, 4.45, -2.2, { n: 4, col: "#e8832a", col2: "#d8332a", size: 0.18, pitch: 0.22 });
    P.pastaRack(k, -2.4, 3.0, WZ + 0.1, { w: 1.0, h: 0.8, pasta: "#f4e6a8" });
    const s = P.sill(k, "left", "#c9a06a"); potPlant(k, -4.7, s.y, -3.72, { leaf: "#3f9a48" }); potPlant(k, -4.1, s.y, -3.72, { leaf: "#5ca365" });
    const r = P.sill(k, "right", "#c9a06a"); k.S(0.6, 0.4, 0.34, 3.7, r.y, -3.72, "#d8332a"); k.S(0.7, 0.07, 0.4, 3.7, r.y + 0.36, -3.72, "#e8e0d0"); P.steam(k, 3.7, r.y + 0.5, -3.72, { n: 3 });
    for (let i = 0; i < 3; i++) P.tomato(k, 1.7 + i * 0.25, r.y, -3.72, 1.2);
    P.swag(k, -6.6, 5.74, 6.6, 5.74, -1.66, { sag: 0.5, col: "#3f9a48", col2: "#2f7a3c", dots: ["#d8332a", "#ffffff"], n: 22, size: 0.2 });
  },
  // Honey & Bees: honey jars glowing amber, a skep with bees, honeycomb on the wall, a meadow outside
  honey(k) {
    windows(k, "bees");
    P.flutter(k, "right", { c: "#ffffff", body: "#f2c230", fx: 0.3, fy: 0.55, r: 0.12, sp: 1.3 }); P.flutter(k, "right", { c: "#ffffff", body: "#f2c230", fx: 0.7, fy: 0.5, r: 0.14, sp: 1.6 }); P.flutter(k, "left", { c: "#ffffff", body: "#f2c230", fx: 0.5, fy: 0.5, r: 0.2, sp: 1.5 });
    crest(k, { center: (k) => TOP.skeps(k, 0, 1.3), a: (k, x) => TOP.jars(k, x), b: (k, x) => TOP.skeps(k, x) });
    trimFront(k, "diamond", "#f2c230", "#fff3c4");
    const r = P.sill(k, "right", "#c9a06a"); P.skep(k, 3.5, r.y, -3.72, 0.9); for (let i = 0; i < 3; i++) P.jar(k, 1.8 + i * 0.3, r.y, -3.72, ["#e8a722", "#f2c230", "#d98a1a"][i]);
    const bg = k.G(3.0, r.y + 0.8, -3.5), bb = k.BL(0.1, 0.07, 0.07, 0, 0, 0, "#f2c230", bg), bw = k.BL(0.12, 0.03, 0.05, 0, 0.06, 0, "#ffffff", bg); bb.scale.set(0.1, 0.07, 0.07);
    k.anims.push((t) => { bg.position.set(3.0 + 0.8 * Math.sin(t * 0.8), r.y + 0.9 + 0.2 * Math.sin(t * 2.1), -3.5); bw.scale.y = 0.03 * (0.4 + Math.abs(Math.sin(t * 30))); });
    plank(k, -2.4, 3.62, 1.9, "#8a5a2a"); for (let i = 0; i < 6; i++) P.jar(k, -3.2 + i * 0.3, 3.69, WZ + 0.1, ["#e8a722", "#f2c230", "#d98a1a"][i % 3], { s: 1 });
    for (let rr = 0; rr < 4; rr++) for (let cc = 0; cc < 3 + (rr % 2); cc++) k.S(0.22, 0.2, 0.06, L - 0.33 + cc * 0.3 + (rr % 2 ? -0.15 : 0), 2.5 + rr * 0.3, WZ + 0.1, (rr + cc) % 3 === 0 ? "#f2c230" : "#e8a722");
    rail(k, R, "#8a5a2a", 1.0); hang(k, R - 0.2, 4.45, "spoon"); hang(k, R + 0.2, 4.45, "spoon", { size: 0.9 });
    const s = P.sill(k, "left", "#c9a06a"); potPlant(k, -4.4, s.y, -3.72, { leaf: "#4a8a3a", bloom: ["#ffd23a", "#ffffff"], tall: 0.3, n: 2 });
    P.swag(k, -6.6, 5.74, 6.6, 5.74, -1.66, { sag: 0.5, col: "#6fc25c", col2: "#4a9a3a", dots: ["#ffd23a", "#f2c230"], n: 22, size: 0.2 });
  },
  // Snowy Night: lanterns, snow on the roof and sills, stars and the moon over the snow, a cat asleep by the window
  snowy(k) {
    windows(k, "snownight", { snow: 12, stars: true });
    snowCap(k); icicles(k);
    crest(k, { center: (k) => TOP.lantern(k, 0), a: (k, x) => TOP.lantern(k, x, "#ffd27a"), b: (k, x) => TOP.candlestick(k, x, "#8a8aa0", 0.5) });
    trimFront(k, "flake", "#dbe6f4", "#8aa8d4");
    for (const x of [-4.6, -2.2, 2.2, 4.6]) {
      const g = k.G(x, 5.05, -2.2), ph = x; k.B(0.03, 0.3, 0.03, 0, -0.3, 0, "#2a2a30", g); k.B(0.3, 0.06, 0.3, 0, -0.34, 0, "#2a2a30", g); k.BL(0.22, 0.34, 0.22, 0, -0.68, 0, "#ffd27a", g); k.B(0.3, 0.05, 0.3, 0, -0.73, 0, "#2a2a30", g);
      k.anims.push((t) => { g.rotation.z = 0.05 * Math.sin(t * 0.9 + ph); });
    }
    const s = P.sill(k, "left", "#8a8a98", true); P.candle(k, -4.4, s.y + 0.1, -3.72, { h: 0.3 });
    const r = P.sill(k, "right", "#8a8a98", true); P.cat(k, 3.7, r.y + 0.1, -3.72, { c: "#7a7e8a", c2: "#c8ccd6" }); P.cat(k, 1.8, r.y + 0.1, -3.72, { c: "#2a2a30", c2: "#5a5a66", s: 0.8 });
  },
};
/** A bar with hooks for hanging things, centered at x (with its brackets). */
function rail(k, x, col = "#6a4a2a", w = 1.2) { P.rail(k, x - w / 2, x + w / 2, 4.42, -2.2, col); k.S(0.06, 0.8, 0.06, x - w / 2, 4.42, -2.2, col); k.S(0.06, 0.8, 0.06, x + w / 2, 4.42, -2.2, col); }

/**
 * The decor of one style. `style`: a style id. Returns { group, update(t, dt), dispose(), boxes(), blocks, ... }.
 *   `track: true` remembers every block's box (for the tests).
 */
export function buildDecor(THREE, scene, { style = "classic", track = false } = {}) {
  const group = new THREE.Group(); group.name = `decor:${style}`; scene.add(group);
  const k = makeKit({ THREE, group, id: style, track });
  (STYLE[style] ?? STYLE.classic)(k);
  k.finish();
  return { group, update: k.update, dispose: () => { scene.remove(group); k.dispose(); }, boxes: k.boxes, blocks: k.seen, anims: k.anims.length, kit: k };
}
