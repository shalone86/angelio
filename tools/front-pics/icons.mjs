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
/** The angel's feather of the old icons as a solid voxel feather in white, with a gold halo over it. */
const LEAF = [[14, 50], [19, 36], [30, 23], [46, 18], [41, 25], [34, 32], [38, 32], [45, 29], [40, 37], [28, 43], [33, 44], [38, 43], [30, 49], [14, 50]]; // the old feather's outline
const inside = (x, y) => { let k = false; for (let i = 0, j = LEAF.length - 1; i < LEAF.length; j = i++) { const [a, b] = LEAF[i], [c, d] = LEAF[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) k = !k; } return k; };
const MADE = {
  "white-feather": () => { const o = []; for (let y = 17; y < 58; y += 0.75) for (let x = 8; x < 48; x += 0.75) {
    const u = (x - 8) / 36, spine = Math.abs(y - (57 - 38 * Math.pow(Math.max(0, u), 0.92))) < 1; // the quill runs from the tip of the pen up the middle
    if (!inside(x, y) && !(spine && x < 17)) continue;
    const cell = [Math.round(x / 0.75), Math.round(-y / 0.75)], low = !inside(x, y + 1.6);
    for (let z = 0; z < (spine ? 5 : 4); z++) o.push([...cell, z, spine ? "#a9bccd" : low ? "#d3dee8" : "#ffffff"]); } return o; },
  /** A domino with three dots on each side, for Doubles. */
  domino: () => { const o = []; for (let x = 0; x < 45; x++) for (let y = 0; y < 31; y++) for (let z = 0; z < 6; z++) {
    const rim = x < 2 || x > 42 || y < 2 || y > 28, dot = [9, 35].findIndex((c) => [7, 15, 23].some((q) => Math.hypot(x - c, y - q) < 3.4)), row = Math.round((y - 7) / 8);
    if ((x === 0 || x === 44) && (y === 0 || y === 30)) continue;
    o.push([x, y, z, rim ? "#2f343d" : z < 5 ? "#e6ddc8" : dot >= 0 ? ["#3fa35a", "#1d7fe0", "#e0453c"][row] : x === 22 && y % 4 < 2 ? "#ff8a00" : "#fffaf0"]); } return o; },
  /** The pew without its Christmas bows. */
  "plain-pew": () => piece("pew-bows").filter(([, , , c]) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r > g && g > b && r < 190 && g > r * 0.45; }),
  halo: () => { const o = []; for (let x = -15; x <= 15; x++) for (let z = -15; z <= 15; z++) for (let y = 0; y < 3; y++) { const r = Math.hypot(x, z); if (r > 11 && r < 15) o.push([x, y, z, r > 13.6 ? "#ffd75e" : y === 2 ? "#ffe58f" : "#ffc93c"]); } return o; },
};
const made = (name) => ({ items: [{ cells: MADE[name](), v: name === "halo" ? 0.04 : 0.03, ry: name === "halo" ? 0 : name === "plain-pew" ? -0.45 : -0.3, at: [0, 0, 0] }], cam: [0, name === "halo" ? 2.2 : 1.6, 5.4], look: [0, 0.4, 0] });
const FEATHER = [["halo", 55, 15, 34, 0], ["white-feather", 38, 52, 64, 0]];
const at = (dir) => (dir === "hub" ? "hub/public" : ["math", "reading", "games", "stickers", "read-together"].includes(dir) ? `hub/public/${dir}` : `apps/${dir}/public`);

export const ICONS = {
  math: { bg: ["#b3261e", "#ff6f61"], put: [...FEATHER, ["cubes(1,3,1,blue)", 62, 74, 40, 0], [":+/gold", 82, 76, 26, 0]] },
  reading: { bg: ["#0a7a5f", "#3dbd97"], put: [...FEATHER, ["open-book", 70, 74, 48, 0]] },
  watch: { bg: ["#ff7a59", "#ffb36b"], put: [...FEATHER, ["movie-projector", 71, 71, 46, 0]] },
  games: { bg: ["#7b4fd6", "#b58cff"], put: [...FEATHER, ["game-controller", 69, 75, 48, 0]] },
  stickers: { bg: ["#e2457f", "#ff9dc4"], put: [...FEATHER, ["shape(star,gold)", 72, 72, 42, 0]] },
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

  belltower: { bg: ["#4a3c86", "#9d8cdb"], put: [["bell", 50, 52, 80, 0]] },
  candles: { bg: ["#1d1838", "#4a3a78"], put: [["beeswax-candle", 50, 50, 80, 0]] },
  garden: { bg: ["#3f7f3b", "#7cc26a"], put: [["market-crates", 50, 66, 62, 0], ["carrot", 32, 36, 40, 0], ["tomato", 68, 36, 30, 0]] },
  kitchen: { bg: ["#7a2350", "#c24f86"], put: [["soup-pot", 50, 54, 78, 0]] },
  match: { bg: ["#1e3566", "#4a78c8"], put: [["holy-card", 37, 50, 66, -10], ["holy-card%0", 64, 52, 66, 9]] },
  porter: { bg: ["#8a7a5c", "#e3d8bd"], put: [["heaven-gate", 50, 51, 84, 0]] },
  procession: { bg: ["#2a5fa8", "#7fb8f0"], put: [["canopy", 50, 54, 82, 0]] },
  usher: { bg: ["#a78f6a", "#eadfca"], put: [["plain-pew", 50, 51, 84, 0]] },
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
