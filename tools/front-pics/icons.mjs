#!/usr/bin/env node
// The voxel icons of the homepage's sections and of every app: icon.svg, icon-maskable.svg and the PNGs, all from one list.
//   PLAYWRIGHT=<path> node tools/front-pics/icons.mjs [name …] [--sheet out.png]     (--sheet only draws a page to look at)
// Each icon keeps the idea and the color of the flat one it replaced. A piece is [words, x, y, size, tilt]:
// words as in draw.mjs; x, y its middle and size its longer side, in hundredths of the icon; tilt in degrees.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { scene } from "./draw.mjs";
import { piece } from "./library.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
/** A color along a list of [where, color] stops. */
const ramp = (stops, x) => { for (let i = 1; i < stops.length; i++) if (x <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], Math.max(0, (x - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]))); return stops.at(-1)[1]; };
// Polished bronze, left to right across a round thing: dark edge, a bright streak of light, deep gold, a second thin reflection.
const BRONZE = [[-1, "#5e3208"], [-0.8, "#a8640f"], [-0.6, "#ffd257"], [-0.44, "#fffbe0"], [-0.28, "#ffd860"], [0.1, "#e39a1c"], [0.5, "#a9640e"], [0.72, "#7a430a"], [0.86, "#d9962c"], [1, "#6b3a08"]];
const SILVER = [[-1, "#6d7986"], [-0.5, "#f4f8fb"], [0, "#c6d0d9"], [0.6, "#8e9aa6"], [1, "#d5dde4"]];
/** Fine voxels of something flat and rounded: on(x, y) → [color, thickness] or null. */
const plate = (w, h, on) => { const o = []; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const q = on(x, y); if (q) for (let z = 0; z < q[1]; z++) o.push([x, y, z, q[0]]); } return o; };
/** The same shape in blocks n times bigger, so its blocks show like the other icons'. */
const chunky = (cells, n) => { const at = new Map(); for (const [x, y, z, c] of cells) { const k = [x, y, z].map((q) => Math.floor(q / n)).join(), m = at.get(k) ?? {}; m[c] = (m[c] ?? 0) + 1; at.set(k, m); } return [...at].map(([k, m]) => [...k.split(",").map(Number), Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]]); };
const MADE = {
  /** A big polished bell, turned on a lathe from very small voxels so it is smooth, with two raised bands, a clapper and its yoke. */
  "bronze-bell": () => {
    const o = [], H = 104, R = (y) => { const t = y / H; return t < 0.05 ? 55 : t < 0.32 ? 55 - 22 * Math.sin(((t - 0.05) / 0.27) * (Math.PI / 2)) : t < 0.78 ? 33 - 5 * ((t - 0.32) / 0.46) : 28 * Math.sqrt(Math.max(0, 1 - ((t - 0.78) / 0.22) ** 2)); };
    for (let y = 0; y <= H; y++) { const band = (y > 7 && y < 12) || (y > 36 && y < 40) || (y > 74 && y < 78), r = R(y) + (band ? 2 : 0); // round, seen from the front
      for (let x = -Math.ceil(r); x <= r; x++) { const zf = Math.sqrt(Math.max(0, r * r - x * x)); if (r * r < x * x) continue;
        for (let z = -Math.round(zf); z <= zf; z++) if (Math.hypot(x, z) > r - 5 || y > H - 8) o.push([x, y, z, mix(ramp(BRONZE, Math.max(-1, Math.min(1, (x * 0.88 - z * 0.48) / r))), y < 4 ? "#fff0a8" : band ? "#ffe07a" : "#8a4b0a", y < 4 ? 0.35 : band ? 0.3 : 0.12 * (1 - y / H))]); } }
    for (let x = -12; x <= 12; x++) for (let y = -19; y <= 5; y++) for (let z = -12; z <= 12; z++) if (Math.hypot(x, y + 7, z) <= 12) o.push([x, y, z, ramp(BRONZE, x / 12)]);
    for (let x = -11; x <= 11; x++) for (let y = 0; y < 20; y++) { const r = Math.hypot(x, y - 8); if (r > 5 && r < 11) for (let z = -4; z <= 4; z++) o.push([x, H + y - 2, z, ramp(BRONZE, x / 11)]); }
    for (let x = -44; x <= 44; x++) for (let y = 0; y < 13; y++) for (let z = -8; z <= 8; z++) if (Math.abs(x) < 43 || (y > 1 && y < 11)) o.push([x, H + 16 + y, z, Math.abs(Math.abs(x) - 30) < 4 ? "#cfd8e0" : y % 5 === 2 ? "#8a5528" : "#a9713c"]);
    return chunky(o, 3.2); },
  /** A cook's tall white hat: a pleated band and a puffy top. */
  "chef-hat": () => {
    const o = new Map(), put = (x, y, z, c) => o.set(`${x},${y},${z}`, [x, y, z, c]), puffs = [[-27, 62, 0, 23], [27, 62, 0, 23], [0, 72, -4, 27], [-13, 62, 15, 22], [14, 62, 15, 22], [0, 52, 6, 28]];
    for (const [a, b, c, r] of puffs) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, y, z); if (d <= r && d > r - 2.5) put(a + x, b + y, c + z, mix("#c9d3e4", "#ffffff", Math.min(1, Math.max(0, 0.62 + y / r * 0.5 - x / r * 0.25)))); }
    for (let y = 0; y < 42; y++) for (let x = -28; x <= 28; x++) { const z = Math.round(Math.sqrt(28 * 28 - x * x)), fold = Math.round((Math.asin(x / 28) * 180) / Math.PI) % 18; for (const q of [z, z - 1, z - 2, -z]) put(x, y, q, y < 13 ? (y > 10 ? "#d3dbe8" : "#f7f9fd") : Math.abs(fold) < 3 ? "#cdd7e6" : "#fdfeff"); }
    return chunky([...o.values()], 3); },
  /** A cook's knife, point up. */
  "cook-knife": () => chunky(plate(34, 150, (x, y) => {
    if (y < 52) { if (x < 9 || x > 24 || (y < 3 && (x < 12 || x > 21))) return null; return [[12, 28, 43].some((q) => Math.hypot(x - 16.5, y - q) < 2.6) ? "#ffd75e" : x < 12 ? "#5a3a2a" : "#3a2620", 14]; }
    if (y < 59) return x > 7 && x < 27 ? ["#ffc93c", 17] : null;
    const t = (y - 59) / 91, edge = 4 + 21 * Math.pow(t, 2.6); if (x < edge || x > 26) return null; // the blade curves up to its point
    return [x < edge + 4 ? "#ffffff" : ramp(SILVER, -0.5 + (x - edge) / 22), x < edge + 4 ? 4 : 8]; }), 3),
  /** A turner with three slots, flat end up. */
  spatula: () => chunky(plate(48, 150, (x, y) => {
    const c = x - 23.5; if (y < 58) return Math.abs(c) < (y < 3 ? 5 : 7.5) ? [Math.hypot(c, y - 9) < 2.6 ? "#7a2350" : c < -3 ? "#ff7d6b" : "#e0453c", 14] : null;
    if (y < 98) return Math.abs(c) < 3.6 ? [ramp(SILVER, c / 3.6), 8] : null;
    const w = Math.min(22, 12 + (y - 98) * 0.9); if (Math.abs(c) > w || (y > 146 && Math.abs(c) > 19)) return null;
    if (y > 109 && y < 139 && [-11, 0, 11].some((q) => Math.abs(c - q) < 2.6)) return null; return [ramp(SILVER, c / 22), 6]; }), 3),
  /** A domino with three dots on each side, for Doubles. */
  domino: () => { const o = []; for (let x = 0; x < 45; x++) for (let y = 0; y < 31; y++) for (let z = 0; z < 6; z++) {
    const rim = x < 2 || x > 42 || y < 2 || y > 28, dot = [9, 35].findIndex((c) => [7, 15, 23].some((q) => Math.hypot(x - c, y - q) < 3.4)), row = Math.round((y - 7) / 8);
    if ((x === 0 || x === 44) && (y === 0 || y === 30)) continue;
    o.push([x, y, z, rim ? "#2f343d" : z < 5 ? "#e6ddc8" : dot >= 0 ? ["#3fa35a", "#1d7fe0", "#e0453c"][row] : x === 22 && y % 4 < 2 ? "#ff8a00" : "#fffaf0"]); } return o; },
  /** Which Way, Lord?: a wooden post under a white cross, with a yellow sign to the left (a ring) and a coral one to the right (a house). */
  "way-sign": () => {
    const o = [], box = (x0, x1, y0, y1, z0, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) o.push([x, y, z, typeof c === "function" ? c(x, y, z) : c]); };
    box(-2, 2, 2, 40, -2, 2, (x, y) => ((y * 7 + x * 3) % 11 < 2 ? "#6b4020" : x < 0 ? "#a06a3a" : "#8a5530"));
    box(-3, 3, 40, 41, -3, 3, "#6b4020");
    box(-1, 1, 42, 52, -1, 1, "#ffffff"); box(-4, 4, 47, 49, -1, 1, "#ffffff");
    // dir: which way the arrow points; x runs from the back edge (0) to the tip
    const sign = (dir, y0, back, face, edge, mark) => { const L = 29, H = 13, mid = 6; for (let i = 0; i < L; i++) for (let j = 0; j < H; j++) {
      const tip = L - 1 - i, half = tip < 7 ? tip : mid; if (Math.abs(j - mid) > half) continue;
      const rim = i === 0 || Math.abs(j - mid) === half; for (let z = 3; z <= 6; z++) o.push([back + dir * i, y0 + j, z, rim ? edge : z === 6 ? mark(i, j - mid) ?? face : face]); } };
    sign(-1, 25, 8, "#ffcf3f", "#cf8f12", (i, j) => { const r = Math.hypot(i - 12, j); return r > 1.6 && r < 4.2 ? "#7a4a12" : null; });
    sign(1, 10, -8, "#ff8468", "#c4492f", (i, j) => (j >= -4 && j < 0 && Math.abs(i - 14) <= 3 && !(j < -1 && i === 14) ? "#ffffff" : j >= 0 && Math.abs(i - 14) <= 4 - j ? "#ffffff" : null));
    for (let x = -11; x <= 11; x++) for (let z = -8; z <= 8; z++) { const r = Math.hypot(x / 11, z / 8); if (r <= 1) { box(x, x, 0, 1, z, z, (q, y) => (y === 1 ? ((x * 5 + z * 3) % 7 < 2 ? "#7fd060" : "#69bd4c") : "#8a6238")); if (r < 0.95 && (x * 13 + z * 7) % 17 === 0) box(x, x, 2, 3, z, z, "#8fe06c"); } }
    return o; },
  /** The pew without its Christmas bows. */
  "plain-pew": () => piece("pew-bows").filter(([, , , c]) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r > g && g > b && r < 190 && g > r * 0.45; }),
};
// How each made piece is turned: [voxel size, turn, how high the camera looks from]
const POSE = { "way-sign": [0.045, -0.42, 1.9], "plain-pew": [0.03, -0.45, 1.6], domino: [0.03, -0.3, 1.6], "bronze-bell": [0.036, -0.5, 2.6], "chef-hat": [0.036, -0.45, 2.4], "cook-knife": [0.036, -0.6, 1.8], spatula: [0.036, -0.6, 1.8] };
const made = (name) => { const [v, ry, up] = POSE[name]; return { items: [{ cells: MADE[name](), v, ry, at: [0, 0, 0] }], cam: [0, up, 5.4], look: [0, 0.4, 0] }; };
const at = (dir) => (dir === "hub" ? "hub/public" : dir === "which-way" ? "apps/watch/public/which-way" : ["math", "reading", "games", "stickers", "read-together"].includes(dir) ? `hub/public/${dir}` : `apps/${dir}/public`);

// Math, Reading, Watch, Games and Stickers keep their drawn icons with the feather: he likes those better (Dec 26, 2026).
export const ICONS = {
  "read-together": { bg: ["#1d6fd0", "#5bb4ff"], put: [["book-stack", 50, 70, 62, 0], ["open-book", 50, 38, 66, 0]] },

  snap: { bg: ["#ff8a00", "#ffb347"], put: [["block(blue,3)", 31, 51, 68, 0], ["block(gold,2)", 55, 62, 46, 0], ["chick", 76, 68, 36, 0]] },
  regroup: { bg: ["#ff8a00", "#ffb347"], put: [["cubes(10,10,1,red)", 38, 42, 62, 0], ["cubes(1,10,1,blue)", 76, 45, 66, 0], ["cubes(1,1,1,gold)", 28, 80, 21, 0], ["cubes(1,1,1,gold)", 52, 80, 21, 0]] },
  doubles: { bg: ["#ff8a00", "#ffb347"], put: [["domino", 50, 51, 84, 0]] },
  fractions: { bg: ["#ff8a00", "#ffb347"], put: [["pie(4,3,red)", 50, 50, 78, 0]] },
  maps: { bg: ["#e96a00", "#ffa133"], put: [["old-sea-map", 48, 56, 76, 0], ["map-pin", 68, 36, 48, 0]] },
  measure: { bg: ["#e96a00", "#ffa133"], put: [["ruler(6)", 50, 24, 84, -12], ["clock(3,0,blue)", 42, 56, 58, 0], ["coin(25)", 77, 74, 32, 0]] },

  grammar: { bg: ["#ff8a00", "#ffb347"], put: [["shape(triangle,black)", 71, 31, 46, 0], ["shape(circle,red)", 28, 31, 42, 0], ["shape(triangle,blue)", 29, 72, 42, 0], ['"!"/green', 71, 73, 38, 0]] },
  articulate: { bg: ["#ff9a3d", "#f45aa8"], put: [["bubble(Aa)", 44, 42, 66, 0], ["lips", 71, 77, 40, 0]] },
  letters: { bg: ["#ffb300", "#ffd54a"], put: [['"C"/green', 50, 30, 42, 0], ['"A"/red', 29, 70, 42, 0], ['"B"/blue', 71, 70, 42, 0]] },
  read: { bg: ["#1366c4", "#4aa3ff"], put: [["open-book", 50, 58, 82, 0], ["frog", 50, 29, 32, 0]] },
  spell: { bg: ["#0f8f6c", "#35c79d"], put: [['"c"/red', 22, 66, 31, 0], ['"a"/orange', 50, 66, 31, 0], ['"t"/blue', 78, 66, 31, 0], ["cat", 50, 32, 42, 0]] },
  write: { bg: ["#0f8f6c", "#35c79d"], put: [["page(5,1,blue)", 42, 50, 74, 0], ["pencil()", 70, 55, 66, 24]] },

  belltower: { bg: ["#4a3c86", "#9d8cdb"], put: [["bronze-bell", 50, 51, 86, 9]] },
  candles: { bg: ["#a8324a", "#ef7d6b"], put: [["beeswax-candle", 50, 50, 80, 0]] },
  garden: { bg: ["#3f7f3b", "#7cc26a"], put: [["market-crates", 50, 66, 62, 0], ["carrot", 32, 36, 40, 0], ["tomato", 68, 36, 30, 0]] },
  kitchen: { bg: ["#7a2350", "#c24f86"], put: [["cook-knife", 20, 53, 76, -12], ["spatula", 80, 53, 76, 8], ["chef-hat", 50, 50, 54, 0]] },
  match: { bg: ["#1e3566", "#4a78c8"], put: [["holy-card", 37, 50, 66, -10], ["holy-card%0", 64, 52, 66, 9]] },
  porter: { bg: ["#8a7a5c", "#e3d8bd"], put: [["heaven-gate", 50, 51, 84, 0]] },
  procession: { bg: ["#2a5fa8", "#7fb8f0"], put: [["canopy", 50, 54, 82, 0]] },
  "which-way": { bg: ["#1f86c4", "#8fd8f7"], put: [["way-sign", 50, 49, 92, 0]] },
  usher: { bg: ["#0d7480", "#4dbcb4"], put: [["plain-pew", 50, 51, 84, 0]] },
};

/** In the page: draw each piece alone, cut its empty edges away, and lay it on a 512 square with a soft shadow. */
const lay = async ([list, bg, scale]) => {
  const c = Object.assign(document.createElement("canvas"), { width: 512, height: 512 }), g = c.getContext("2d");
  if (bg) { const f = g.createLinearGradient(0, 0, 512, 512); f.addColorStop(0, bg[0]); f.addColorStop(1, bg[1]); g.fillStyle = f; g.fillRect(0, 0, 512, 512); }
  g.imageSmoothingQuality = "high";
  for (const [sc, x, y, size, tilt] of list) {
    const im = new Image(); im.src = window.draw(sc, 700, 700); await im.decode();
    const t = Object.assign(document.createElement("canvas"), { width: 700, height: 700 }), h = t.getContext("2d"); h.drawImage(im, 0, 0);
    const d = h.getImageData(0, 0, 700, 700).data; let x0 = 700, x1 = 0, y0 = 700, y1 = 0;
    for (let q = 0; q < 700; q++) for (let p = 0; p < 700; p++) if (d[(q * 700 + p) * 4 + 3] > 20) { x0 = Math.min(x0, p); x1 = Math.max(x1, p); y0 = Math.min(y0, q); y1 = Math.max(y1, q); }
    const w = x1 - x0 + 1, k = y1 - y0 + 1, s = (size * 5.12 * scale) / Math.max(w, k);
    g.save(); g.translate(256 + (x * 5.12 - 256) * scale, 256 + (y * 5.12 - 256) * scale); g.rotate(((tilt ?? 0) * Math.PI) / 180);
    Object.assign(g, { shadowColor: "rgba(20,10,40,.38)", shadowBlur: 14, shadowOffsetY: 9 });
    g.drawImage(t, x0, y0, w, k, (-w * s) / 2, (-k * s) / 2, w * s, k * s); g.restore();
  }
  return c.toDataURL("image/webp", 0.9);
};
const scenes = (put) => put.map(([w, ...r]) => [{ ...(MADE[w] ? made(w) : scene(w)), shadow: false }, ...r]);
const small = async ([u, n, round]) => { const im = new Image(); im.src = u; await im.decode(); const c = Object.assign(document.createElement("canvas"), { width: n, height: n }), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; if (round) { g.beginPath(); g.roundRect(0, 0, n, n, n / 4); g.clip(); } g.drawImage(im, 0, 0, n, n); return c.toDataURL("image/png"); };
const webp = async ([u, n]) => { const im = new Image(); im.src = u; await im.decode(); const c = Object.assign(document.createElement("canvas"), { width: n, height: n }), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, n, n); return c.toDataURL("image/webp", 0.88); };

if (process.argv[1]?.endsWith("icons.mjs")) {
  const args = process.argv.slice(2), k = args.indexOf("--sheet"), sheet = k >= 0 ? args.splice(k, 2)[1] : null;
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage(), seen = [];
  await p.goto(`file://${path.join(HERE, "draw.html")}`);
  for (const [name, { bg, put }] of Object.entries(ICONS)) {
    if (args.length && !args.includes(name)) continue;
    let u; try { u = await p.evaluate(lay, [scenes(put), bg, 1]); } catch (e) { console.log(`not drawn: ${name}: ${e.message.split("\n")[0]}`); process.exitCode = 1; continue; }
    seen.push([name, u]); if (sheet) continue;
    const dir = path.join(ROOT, at(name)), wide = await p.evaluate(lay, [scenes(put), bg, 0.8]), svg = (w, r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="r"><rect width="64" height="64" rx="${r}"/></clipPath></defs><rect width="64" height="64" rx="${r}" fill="${bg[0]}"/><image width="64" height="64" clip-path="url(#r)" href="${w}"/></svg>\n`;
    fs.writeFileSync(path.join(dir, "icon.svg"), svg(await p.evaluate(webp, [u, 256]), 16));
    if (fs.existsSync(path.join(dir, "icon-maskable.svg"))) fs.writeFileSync(path.join(dir, "icon-maskable.svg"), svg(await p.evaluate(webp, [wide, 256]), 0));
    const png = path.join(dir, "icons");
    if (fs.existsSync(png)) for (const f of fs.readdirSync(png)) {
      const m = f.match(/^(icon|maskable)-(\d+)\.png$/), n = m ? +m[2] : f === "apple-touch-icon.png" ? 180 : 0; if (!n) { console.log(`left alone: ${name}/icons/${f}`); continue; }
      fs.writeFileSync(path.join(png, f), Buffer.from((await p.evaluate(small, [m?.[1] === "maskable" ? wide : u, n, m?.[1] === "icon"])).split(",")[1], "base64"));
    }
  }
  if (sheet) { const q = await b.newPage({ viewport: { width: 1290, height: 100 } }); await q.setContent(`<style>body{margin:8px;display:grid;grid-template-columns:repeat(7,1fr);gap:10px;font:13px sans-serif}img{border-radius:25%}</style>${seen.map(([n, u]) => `<div><img src="${u}" width=130> <img src="${u}" width=36><br>${n}</div>`).join("")}`); await q.screenshot({ path: sheet, fullPage: true }); }
  console.log(`${seen.length} icons`);
  await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit();
}
