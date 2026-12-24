// His two churches made big for Procession!'s end (his note, Dec 23, 2026: "The churches have to be slightly redesigned to be
// bigger. Instead of just using code to increase the size."): hub/public/studio/lesson3d/<name>-big.vox, and a copy in
// apps/procession/public/houses/. The small ones stay as they are (the lessons use them).
// Each of his voxels becomes 2.5 across (5 voxels for every 2), at the same block size as the town houses beside the road,
// and the big building gets the detail that a big building has, in his colors:
//   - stone: cut stones in courses, 3 voxels high and 4 to 7 long, every other course shifted; each stone one of his two
//     shades (or a third close one), the joints a shade darker. A darker plinth of two courses at the ground.
//   - roofs: his roof colors in rows of tiles, every other row the second shade
//   - glass: set one voxel back into the wall (his rule for windows), with lead lines in his trim color every 4 voxels, so
//     each window becomes panes; a stone sill under each window, one voxel proud
//   - gold (crosses, the bell, the doors) and trim stay his colors
//   - hollow: walls 3 voxels thick, so the file stays small
// Run: node tools/big-churches.mjs   (then node tools/asset-list.mjs)
import fs from "node:fs";
import path from "node:path";
import { readVox } from "../apps/procession/public/js/vox.js";

const root = path.join(import.meta.dirname, "..");
const LESSON = path.join(root, "hub", "public", "studio", "lesson3d"), GAME = path.join(root, "apps", "procession", "public", "houses");
export const BIG = 2.5;
export const CHURCH_NAMES = ["church-byzantine", "lesson-latin-parish"];

const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexOf = (c) => "#" + c.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => hexOf(rgb(a).map((n, i) => n + (rgb(b)[i] - n) * t));
const dark = (h, k) => hexOf(rgb(h).map((n) => n * k));

const STONE = ["#b2b2b2", "#c2c1c7"], GLASS = "#c7d7ff", TRIM = "#222e53", GOLD = "#f0c85a";
const ROOFS = { "church-byzantine": ["#7d2953", "#602042"], "lesson-latin-parish": ["#2f6b62", "#28584f"] };

/** His church, big: { size, voxels: [[x, y, z, "#hex"]], glass: "#hex" } in MagicaVoxel's axes (z up, y from the front). */
export function bigChurch(name) {
  const v = readVox(fs.readFileSync(path.join(LESSON, `${name}.vox`))), f = v.frames[0], [SX, SY, SZ] = v.size ?? f.size;
  const src = new Map(f.voxels.map(([x, y, z, i]) => [`${x},${y},${z}`, String(v.palette[i]).toLowerCase()]));
  const at = (x, y, z) => src.get(`${x},${y},${z}`);
  const NX = Math.round(SX * BIG), NY = Math.round(SY * BIG), NZ = Math.round(SZ * BIG);
  const cell = new Map(), key = (x, y, z) => `${x},${y},${z}`;
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) {
    const c = at(Math.floor(x / BIG), Math.floor(y / BIG), Math.floor(z / BIG)); if (c) cell.set(key(x, y, z), c);
  }
  const has = (x, y, z) => cell.has(key(x, y, z)), DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const open = (x, y, z) => DIRS.filter(([a, b, c]) => !has(x + a, y + b, z + c));
  // hollow: keep what is within 3 of the outside
  const keep = new Set();
  for (const [k] of cell) { const [x, y, z] = k.split(",").map(Number); let near = false; for (let d = 1; d <= 3 && !near; d++) for (const [a, b, c] of DIRS) if (!has(x + a * d, y + b * d, z + c * d)) { near = true; break; } if (near) keep.add(k); }
  for (const k of [...cell.keys()]) if (!keep.has(k)) cell.delete(k);
  // glass one voxel back, with lead lines; a sill under each window
  const out = new Map(cell);
  for (const [k, c] of cell) {
    if (c !== GLASS) continue;
    const [x, y, z] = k.split(",").map(Number), outs = open(x, y, z).filter(([, , c3]) => c3 === 0);
    if (!outs.length) continue;
    out.delete(k);
    for (const [a, b] of outs) {
      const bx = x - a, by = y - b; if (!out.has(key(bx, by, z)) || out.get(key(bx, by, z)) !== TRIM) out.set(key(bx, by, z), GLASS);
      const u = a ? y : x; if (u % 4 === 0 || z % 5 === 0) out.set(key(bx, by, z), TRIM); // lead lines: panes 3 wide, 4 high
      const under = cell.get(key(x, y, z - 1)); if (under !== GLASS && under !== GOLD && under !== "#d2a53c") out.set(key(x + a, y + b, z - 1), dark(STONE[1], 0.92)); // the sill (not over a door)
    }
  }
  // stone in courses, roofs in rows of tiles
  const roof = ROOFS[name] ?? [];
  for (const [k, c] of out) {
    const [x, y, z] = k.split(",").map(Number);
    if (STONE.includes(c)) {
      const course = Math.floor(z / 3), shift = course % 2 ? 3 : 0, u = (open(x, y, z).some(([a]) => a) ? y : x) + shift;
      const len = 4 + Math.floor(hash(course, Math.floor(u / 5), 3) * 3), stone = Math.floor(u / len), joint = z % 3 === 0 || u % len === 0;
      const r = hash(stone, course, name.length), base = r < 0.45 ? STONE[0] : r < 0.9 ? STONE[1] : mix(STONE[0], STONE[1], 0.5);
      let hex = joint ? dark(base, 0.86) : hash(x, y, z) < 0.25 ? mix(base, "#ffffff", 0.06) : base;
      if (z < 6) hex = dark(hex, 0.9); // the plinth
      out.set(k, hex);
    } else if (roof.includes(c)) {
      out.set(k, (Math.floor(z / 2) % 2 ? roof[1] : roof[0]) === c ? (hash(x, y, z) < 0.2 ? mix(c, "#ffffff", 0.07) : c) : (Math.floor(z / 2) % 2 ? roof[1] : roof[0]));
    }
  }
  const voxels = [...out].map(([k, c]) => [...k.split(",").map(Number), c]);
  return { size: [NX, NY, NZ], voxels, glass: GLASS };
}

/** A .vox file with its own palette; `glass`: the color whose palette number gets a glass material. */
export function writeVox({ size, voxels, glass }) {
  const colors = [...new Set(voxels.map((q) => q[3]))];
  if (colors.length > 255) throw new Error(`${colors.length} colors`);
  const idx = new Map(colors.map((c, i) => [c, i + 1]));
  const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const txt = (s) => [...u32(s.length), ...[...s].map((c) => c.charCodeAt(0))];
  const dict = (d) => [...u32(Object.keys(d).length), ...Object.entries(d).flatMap(([k, v]) => [...txt(k), ...txt(v)])];
  const chunk = (id, body) => [...[...id].map((c) => c.charCodeAt(0)), ...u32(body.length), ...u32(0), ...body];
  const rgba = []; for (let i = 1; i <= 256; i++) rgba.push(...(colors[i - 1] ? [...rgb(colors[i - 1]), 255] : [0, 0, 0, 255]));
  const body = [];
  for (const [x, y, z, c] of voxels) body.push(x, y, z, idx.get(c));
  const mat = idx.has(glass) ? chunk("MATL", [...u32(idx.get(glass)), ...dict({ _type: "_glass", _alpha: "0.75", _trans: "0.75", _rough: "0.1", _ior: "1.5" })]) : [];
  const kids = [...chunk("SIZE", size.flatMap(u32)), ...chunk("XYZI", [...u32(voxels.length), ...body]), ...chunk("RGBA", rgba), ...mat];
  const head = [..."VOX "].map((c) => c.charCodeAt(0)).concat(u32(150), [..."MAIN"].map((c) => c.charCodeAt(0)), u32(0), u32(kids.length));
  const bytes = new Uint8Array(head.length + kids.length); bytes.set(head); bytes.set(kids, head.length); return bytes;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const n of CHURCH_NAMES) {
    const m = bigChurch(n), bytes = writeVox(m);
    for (const dir of [LESSON, GAME]) fs.writeFileSync(path.join(dir, `${n}-big.vox`), bytes);
    console.log(`${n}-big.vox  ${m.size.join(" × ")}, ${m.voxels.length} voxels, ${(bytes.length / 1024) | 0} KB`);
  }
}
