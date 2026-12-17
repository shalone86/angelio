// The Jesse Tree's voxel props: the olive tree, the prize box and the 28 ornaments (jesse-tree.js lists them).
// His rule: characters (people, angels, Mary, Jesus) are only ever made by him, so every ornament is a prop, an animal
// or a building that stands for its story: Noah's ark, Jacob's ladder, David's harp, an empty manger. Each is on his
// Drawings checklist (group "Jesse Tree", slug jesse-<id>) with a .vox download of this very model, and his upload with
// that slug wins (jesse-view.js loads it).
//
// Models are {size: [x, y, z], voxels: [[x, y, z, "#rrggbb"], …]} in MagicaVoxel's numbers: z up, front toward -y.
// Ornaments fit in 16 × 16 × 16 with a gold hanging loop on top; the tree is 48 across. Pure: no DOM.
import { ORNAMENTS } from "./jesse-tree.js";

export const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const shade = (hex, k) => toHex(rgb(hex).map((v) => v * k));
/** A color with a little speckle from place to place. */
export const tex = (hex, amt = 0.07) => (x, y, z) => shade(hex, 1 + (Math.round((hash(x, y, z) - 0.5) * 8) / 4) * amt); // 9 steps, so a palette stays small

export const GOLD = "#e8b84a", WOOD = "#8a5a2e", WHITE = "#f6f3ea";

/** A tiny voxel sculptor (the same idea as course-scenes.js). */
export class V {
  constructor(lim) { this.lim = lim; this.m = new Map(); }
  key(x, y, z) { return (x * 128 + y) * 128 + z; }
  set(x, y, z, c) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (x < 0 || y < 0 || z < 0 || x >= this.lim || y >= this.lim || z >= this.lim) return;
    this.m.set(this.key(x, y, z), [x, y, z, typeof c === "function" ? c(x, y, z) : c]);
  }
  has(x, y, z) { return this.m.has(this.key(x, y, z)); }
  box(x0, y0, z0, x1, y1, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c); }
  ball(cx, cy, cz, r, c) { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) if (x * x + y * y + z * z <= r * r + 0.3) this.set(cx + x, cy + y, cz + z, c); }
  ellipsoid(cx, cy, cz, rx, ry, rz, c) {
    for (let x = -Math.ceil(rx); x <= rx; x++) for (let y = -Math.ceil(ry); y <= ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++) if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1) this.set(cx + x, cy + y, cz + z, c);
  }
  disc(cx, cy, z, r, c, r0 = 0) { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d <= r + 0.2 && d >= r0) this.set(cx + x, cy + y, z, c); } }
  /** A disc standing up, facing the viewer (in the x–z plane) at depth y. */
  upright(cx, y, cz, r, c, r0 = 0) { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && d >= r0) this.set(cx + x, y, cz + z, c); } }
  cone(cx, cy, z0, z1, r0, r1, c) { for (let z = z0; z <= z1; z++) this.disc(cx, cy, z, z1 === z0 ? r0 : r0 + ((r1 - r0) * (z - z0)) / (z1 - z0), c); }
  line(a, b, c, t = 1) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]))) * 2 || 1;
    for (let i = 0; i <= n; i++) {
      const p = a.map((v, k) => v + ((b[k] - v) * i) / n);
      for (let x = 0; x < t; x++) for (let y = 0; y < t; y++) for (let z = 0; z < t; z++) this.set(p[0] + x, p[1] + y, p[2] + z, c);
    }
  }
  /** Paint rows (from the top, "." empty) into the x–z plane at depth y, `t` voxels deep. */
  bitmap(x0, y, zTop, rows, colors, t = 1) {
    rows.forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== ".") for (let d = 0; d < t; d++) this.set(x0 + i, y + d, zTop - r, typeof colors === "function" ? colors(ch, i, r) : colors[ch]); }));
  }
  voxels() { return [...this.m.values()].filter((p) => typeof p[3] === "string" && /^#[0-9a-f]{6}$/i.test(p[3])); }
}

/** A five-pointed-ish star facing the viewer. */
export function star(v, cx, y, cz, c = "#ffd84a") {
  v.bitmap(cx - 2, y, cz + 2, ["..*..", ".***.", "*****", ".***.", "*...*"].map((r, i) => (i === 4 ? ".*.*." : r)), { "*": c });
  v.set(cx, y - 1, cz, "#fff6c0");
}

// ───────── the 28 ornaments (16 × 16 × 16, front toward y = 0) ─────────

const BUILD = {
  creation(v) {
    v.ball(8, 8, 7, 5.2, (x, y, z) => {
      const land = hash(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2)) > 0.55;
      const c = land ? "#4fae5a" : "#3f8fe0";
      return x <= 8 ? shade(c, 1.1) : shade(land ? "#2f5a3a" : "#1f3a78", 1); // day on the left, night on the right
    });
    for (const [x, z] of [[11, 10], [12, 6], [10, 4]]) v.set(x, 2, z, "#fff6c0"); // night stars on the dark side
    v.ball(3, 6, 13, 1.6, "#ffd23a"); v.set(3, 4, 13, "#fff3a0"); // the sun
  },
  "adam-eve"(v) {
    v.ellipsoid(8, 8, 6, 4.6, 4.2, 4.4, (x, y, z) => (z < 4 ? "#a8242a" : hash(x, y, z) > 0.85 ? "#e8503a" : "#c8302e"));
    v.line([8, 8, 10], [8, 8, 12], "#5a3a1e");
    v.box(9, 8, 11, 11, 8, 12, "#4fae4f"); v.set(12, 8, 12, "#3f8f3f");
  },
  noah(v) {
    const bands = ["#e04a3a", "#f2a33a", "#f2d63a", "#4fb85a", "#3f8fe0"];
    bands.forEach((c, i) => v.upright(8, 13, 4, 7.6 - i * 0.9, c, 6.8 - i * 0.9));
    for (let z = 1; z <= 4; z++) v.box(2 + (4 - z) * 0.6 + 1, 6, z, 13 - (4 - z) * 0.6 - 1, 10, z, tex("#8a5a2e", 0.06));
    v.box(2, 6, 4, 13, 10, 4, tex("#7a4c24", 0.06));
    v.box(5, 7, 5, 10, 9, 7, tex("#c08a52", 0.05));
    v.box(4, 7, 8, 11, 9, 8, "#7a3a22");
    v.set(6, 6, 6, "#3a2a1e"); v.set(9, 6, 6, "#3a2a1e"); // windows
    for (let x = 0; x < 16; x++) for (let y = 4; y <= 12; y++) if (!v.has(x, y, 1) && hash(x, y, 0) > 0.5) v.set(x, y, 0, "#4f9ae0"); // water
  },
  abraham(v) {
    v.upright(8, 8, 8, 6.6, tex("#1c2a5a", 0.08)); v.upright(8, 9, 8, 6.6, "#152044");
    v.upright(8, 8, 8, 7.4, GOLD, 6.7); v.upright(8, 9, 8, 7.4, shade(GOLD, 0.8), 6.7);
    for (let i = 0; i < 14; i++) { const x = 3 + Math.floor(hash(i, 1, 2) * 10), z = 3 + Math.floor(hash(2, i, 5) * 10); if (Math.hypot(x - 8, z - 8) < 6) v.set(x, 7, z, hash(i, i, i) > 0.5 ? "#fff6c0" : "#ffe27a"); }
    star(v, 8, 7, 9);
  },
  isaac(v) {
    for (let i = 0; i < 40; i++) { const x = 3 + hash(i, 3, 1) * 10, z = 2 + hash(1, i, 7) * 10; v.set(x, 11 + hash(i, 2, 2) * 2, z, hash(i, 5, 5) > 0.5 ? "#6a4a2a" : "#4f7a3a"); } // the thicket
    v.ellipsoid(7, 8, 6, 4, 2.6, 2.6, tex("#efe6cf", 0.1));
    v.box(11, 7, 6, 13, 9, 9, "#3a302a"); v.set(13, 6, 7, "#1e1a16"); // head and nose
    for (const y of [7, 9]) { v.line([11, y, 10], [10, y, 12], "#8a6a3a"); v.line([10, y, 12], [9, y, 10], "#8a6a3a"); v.set(10, y, 9, "#8a6a3a"); } // curled horns
    for (const [x, y] of [[5, 7], [5, 9], [9, 7], [9, 9]]) v.line([x, y, 1], [x, y, 4], "#3a302a");
  },
  jacob(v) {
    for (const x of [5, 10]) v.line([x, 8, 1], [x, 8, 12], tex(WOOD, 0.08));
    for (let z = 2; z <= 12; z += 2) v.line([6, 8, z], [9, 8, z], "#a87444");
    v.ball(4, 8, 13, 1.8, "#ffffff"); v.ball(8, 8, 14, 2.1, "#f4f8ff"); v.ball(12, 8, 13, 1.8, "#ffffff");
    v.set(8, 6, 15, "#ffe27a");
  },
  "joseph-egypt"(v) {
    const stripes = ["#e04a3a", "#f2a33a", "#f2d63a", "#4fb85a", "#3f8fe0", "#7a4fc0"];
    v.bitmap(0, 7, 13, [
      ".....######.....", "...##########...", ".##############.", "################", "####.######.####", "###..######..###",
      "##...######...##", ".....######.....", ".....######.....", "....########....", "....########....", "...##########...", "...##########...",
    ], (ch, i) => stripes[Math.floor(i / 2.7) % stripes.length], 2);
    v.box(6, 6, 12, 9, 6, 12, "#5a3a1e"); // the collar
  },
  moses(v) {
    for (const [a, b] of [[[8, 8, 1], [6, 8, 5]], [[8, 8, 1], [10, 9, 5]], [[8, 8, 1], [8, 7, 6]]]) v.line(a, b, "#6a4a2a");
    v.ball(8, 8, 6, 3.6, tex("#3f8f48", 0.12));
    for (let i = 0; i < 26; i++) { const x = 4 + hash(i, 9, 1) * 8, y = 5 + hash(3, i, 1) * 6, z = 7 + hash(i, 4, i) * (6 - Math.abs(x - 8) * 0.6); v.set(x, y, z, z > 11 ? "#ffe27a" : z > 9 ? "#ffb43a" : "#ff7a1f"); }
    v.set(8, 7, 13, "#fff3a0"); v.set(8, 7, 14, "#ffe27a");
  },
  israelites(v) { // Manna in the Desert (the id is kept for kids' saved trees): the golden jar of manna (Exodus 16:33)
    for (let z = 1; z <= 9; z++) { const r = z < 2 ? 3 : z < 7 ? 3.6 + Math.sin((z - 1) / 2) * 0.6 : 2.6 - (z - 7) * 0.4; v.disc(8, 8, z, r, tex(GOLD, 0.06)); }
    v.disc(8, 8, 10, 2.8, shade(GOLD, 1.12)); v.disc(8, 8, 10, 1.8, "#fffdf2"); // the rim, full to the top
    for (let i = 0; i < 9; i++) v.set(6 + hash(i, 2, 5) * 4, 7 + hash(5, i, 2) * 2, 11, i % 2 ? "#fffdf2" : "#f2ead0"); // a heap of manna
    for (const [x, z] of [[3, 13], [12, 12], [6, 14], [10, 15], [13, 15]]) v.set(x, 7, z, "#ffffff"); // flakes falling from heaven
  },
  joshua(v) {
    for (let x = 1; x <= 14; x++) { const h = x < 6 ? 9 : x < 9 ? 3 + (x % 2) : 6 + (x % 3); v.box(x, 10, 1, x, 12, h, tex("#d8c49a", 0.1)); } // the fallen wall
    for (let i = 0; i <= 10; i++) { const x = 2 + i, z = 4 + Math.sin(i / 3.2) * 3 + i * 0.25, r = i > 7 ? (i - 6) * 0.7 : 0.6; v.upright(x, 6, z, r, i > 8 ? "#d8b878" : "#e8d4a8"); v.set(x, 7, z, "#c8a868"); }
  },
  ruth(v) {
    for (let i = 0; i < 9; i++) {
      const top = [3 + i * 1.2, 7 + hash(i, 1, 1) * 2, 12 + hash(i, 2, 2) * 2];
      v.line([7 + hash(i, 3, 3) * 2, 8, 1], [8, 8, 5], "#d8b458");
      v.line([8, 8, 5], [top[0], top[1], top[2] - 2], "#e0bc5a");
      v.ellipsoid(top[0], top[1], top[2], 0.8, 0.8, 1.6, "#f2cf6a");
    }
    v.box(7, 7, 5, 9, 9, 5, "#8a5a2e");
  },
  samuel(v) {
    v.ellipsoid(8, 8, 3, 5, 3.4, 2.2, tex("#c06a3a", 0.08));
    v.box(12, 7, 3, 14, 9, 4, "#b05e32"); v.set(7, 8, 5, "#3a2418"); v.set(8, 8, 5, "#3a2418");
    v.line([3, 8, 3], [2, 8, 5], "#a85a30"); v.line([2, 8, 5], [3, 8, 6], "#a85a30");
    v.set(14, 8, 5, "#ff8a1f"); v.set(14, 8, 6, "#ffb43a"); v.set(14, 8, 7, "#ffe27a"); v.set(14, 8, 8, "#fff3a0");
  },
  jesse(v) { // a stump with one green shoot (Isaiah 11:1)
    for (let z = 1; z <= 6; z++) v.disc(8, 8, z, 4.6 - z * 0.15, tex("#6a5440", 0.1));
    v.disc(8, 8, 7, 4, (x, y) => (Math.round(Math.hypot(x - 8, y - 8)) % 2 ? "#c8a878" : "#b08a5a")); // the cut top, with its rings
    for (const [x, y] of [[2, 8], [14, 9], [8, 2]]) v.line([8, 8, 2], [x, y, 1], tex("#6a5440", 0.1)); // roots
    v.line([9, 8, 8], [9, 8, 12], "#3f9a4a"); v.line([9, 8, 12], [8, 8, 14], "#4fae4f"); // the new shoot
    for (const [x, z] of [[11, 11], [7, 12], [10, 14]]) v.ellipsoid(x, 8, z, 1.4, 0.6, 0.7, "#5fc35a"); // its first leaves
  },
  "young-david"(v) {
    v.box(7, 6, 6, 9, 8, 7, "#7a4a28"); // the pouch
    v.line([7, 7, 7], [3, 7, 14], "#a87444"); v.line([9, 7, 7], [13, 7, 14], "#a87444");
    v.set(3, 7, 15, "#5a3a1e"); v.set(13, 7, 15, "#5a3a1e");
    for (let i = 0; i < 5; i++) v.ball(3 + i * 2.5, 8, 1.4, 1, shade("#9a9a92", 0.85 + i * 0.07));
  },
  "king-david"(v) {
    v.line([4, 8, 1], [4, 8, 11], GOLD, 1); v.line([5, 8, 1], [5, 8, 11], shade(GOLD, 0.9));
    for (let i = 0; i <= 8; i++) v.set(4 + i, 8, 11 - Math.round(Math.sin((i / 8) * Math.PI) * -1.5) - Math.round(i * 0.4), GOLD); // the neck
    v.line([4, 8, 1], [12, 8, 7], WOOD, 1); v.line([5, 9, 1], [12, 9, 7], shade(WOOD, 0.85));
    for (let x = 6; x <= 11; x += 1) { const lo = 1 + Math.round((x - 4) * 0.75), hi = 11 - Math.round((x - 4) * 0.4); for (let z = lo + 1; z < hi; z++) v.set(x, 7, z, "#f4efd8"); }
    v.box(9, 7, 13, 14, 9, 13, GOLD); for (const x of [9, 11.5, 14]) v.set(x, 8, 14, GOLD); v.set(11, 6, 13, "#d0283a"); // the crown
  },
  solomon(v) {
    v.box(1, 2, 1, 14, 14, 2, tex("#c8bca0", 0.05));
    v.box(3, 5, 3, 12, 14, 10, tex("#efe4c8", 0.05));
    v.box(3, 5, 11, 12, 14, 11, GOLD);
    for (const x of [4, 11]) v.box(x, 3, 3, x, 3, 10, "#b8783a"); // Jachin and Boaz
    v.box(7, 4, 3, 8, 4, 7, "#d8a838"); v.box(6, 4, 8, 9, 4, 8, GOLD);
    for (let x = 3; x <= 12; x += 3) v.set(x, 5, 12, GOLD);
  },
  elijah(v) {
    v.ellipsoid(7, 8, 9, 4, 2.2, 2.4, tex("#24222c", 0.12));
    v.ball(11, 8, 11, 2, "#2a2832"); v.set(12, 6, 12, "#ffffff");
    v.box(13, 8, 11, 14, 8, 11, "#4a4650"); // the beak
    v.line([3, 8, 9], [1, 8, 10], "#1a1820", 2); // tail
    v.ellipsoid(7, 9, 11, 3, 1, 1.5, "#34323c"); // wing
    for (const x of [6, 8]) v.line([x, 8, 7], [x, 8, 5], "#3a3630");
    v.ellipsoid(7, 8, 4, 2.6, 1.6, 1.3, tex("#d8a058", 0.08)); // the bread
  },
  isaiah(v) {
    v.line([2, 8, 2], [10, 8, 10], "#4a4a52"); v.line([3, 8, 1], [11, 8, 9], "#5a5a62");
    v.ball(3, 8, 2, 1, "#2a2a30");
    v.ball(12, 8, 11, 1.8, (x, y, z) => (Math.hypot(x - 12, y - 8, z - 11) < 1 ? "#fff3a0" : "#ff6a1f"));
    v.set(12, 6, 13, "#ffb43a"); v.set(13, 7, 14, "#ffe27a");
  },
  esther(v) {
    v.line([2, 7, 1], [12, 7, 11], GOLD); v.ball(13, 7, 12, 1.4, "#ffd84a");
    v.disc(8, 9, 6, 3.6, GOLD, 2.6); v.disc(8, 9, 7, 3.6, GOLD, 2.6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; v.set(8 + Math.cos(a) * 3.2, 9 + Math.sin(a) * 3.2, 8, GOLD); v.set(8 + Math.cos(a) * 3.2, 9 + Math.sin(a) * 3.2, 9, i % 2 ? "#d0283a" : "#3a6ad0"); }
  },
  prophecy(v) {
    v.box(4, 8, 3, 12, 8, 10, tex("#f2e2b8", 0.05));
    for (let z = 4; z <= 9; z += 2) for (let x = 5; x <= 11; x++) if (hash(x, z, 1) > 0.25) v.set(x, 7, z, "#6a5a4a");
    for (const x of [3, 13]) { v.box(x, 7, 2, x, 9, 11, WOOD); v.set(x, 8, 1, "#5a3a1e"); v.set(x, 8, 12, "#5a3a1e"); }
    v.upright(8, 7, 13.5, 1.6, "#ffe27a"); v.set(8, 6, 13, "#fff6c0");
    for (const [dx, dz] of [[-3, 0], [3, 0], [0, 2], [-2, 2], [2, 2]]) v.set(8 + dx, 7, 13 + dz, "#ffd23a");
  },
  zechariah(v) {
    v.cone(8, 8, 2, 5, 1.2, 3.6, GOLD);
    v.cone(8, 8, 6, 8, 3.2, 1, shade(GOLD, 0.9)); v.set(8, 8, 9, GOLD);
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3]]) v.line([8 + dx, 8 + dy, 5], [8, 8, 13], "#b89a4a");
    v.disc(8, 8, 13, 1, GOLD);
    v.ball(11, 7, 10, 1.4, "#e8e8ee"); v.ball(12, 7, 12.5, 1.2, "#f2f2f6"); v.ball(10.5, 7, 14, 0.9, "#ffffff");
  },
  gabriel(v) {
    for (let i = 0; i <= 10; i++) { const x = 2 + i, z = 6 + i * 0.5; v.upright(x, 8, z, i > 7 ? (i - 6) * 0.65 : 0.5, i > 7 ? "#ffd84a" : GOLD); }
    v.box(4, 7, 2, 9, 7, 5, WHITE); v.box(4, 7, 1, 9, 7, 1, GOLD); v.line([4, 7, 6], [4, 7, 5], GOLD); v.line([9, 7, 8], [9, 7, 5], GOLD);
    v.set(6, 6, 3, "#3a6ad0"); v.set(7, 6, 3, "#3a6ad0"); v.set(6, 6, 4, "#3a6ad0"); // a blue mark on the banner
  },
  mary(v) {
    v.line([8, 8, 1], [8, 8, 9], "#3f9a4a");
    v.line([8, 8, 3], [5, 8, 6], "#4fae4f"); v.line([8, 8, 4], [11, 8, 7], "#4fae4f");
    const bloom = (x, z) => { v.disc(x, 8, z, 1.1, "#fffdf2"); v.disc(x, 8, z + 1, 2, "#fffdf2", 1); v.disc(x, 8, z + 2, 2.3, WHITE, 1.5); v.set(x, 8, z + 1, "#f2c230"); v.set(x, 8, z + 2, "#f2c230"); };
    bloom(8, 10); bloom(4, 7); bloom(12, 8);
  },
  elizabeth(v) {
    v.ellipsoid(8, 8, 0, 7.5, 6, 2.5, tex("#8aa060", 0.1));
    v.box(4, 6, 2, 11, 11, 8, tex("#e8dcc0", 0.06));
    v.box(4, 6, 9, 11, 11, 9, "#c8b890"); for (let x = 4; x <= 11; x += 7) v.set(x, 6, 10, "#c8b890");
    v.box(7, 5, 2, 8, 5, 5, "#ffd66b"); v.set(7, 5, 6, "#ffe9a0"); v.set(8, 5, 6, "#ffe9a0"); // the lit door
    v.box(10, 5, 6, 10, 5, 7, "#ffd66b");
  },
  "john-baptist"(v) {
    for (let x = -7; x <= 7; x++) for (let z = 0; z <= 7; z++) {
      const r = Math.hypot(x, z), a = Math.atan2(z, x);
      if (r <= 6.8 && a > 0.25 && a < Math.PI - 0.25) { const rib = Math.floor((a / Math.PI) * 9) % 2; v.set(8 + x, 8, 4 + z, rib ? "#f2c9a8" : "#e8a888"); v.set(8 + x, 9, 4 + z, "#d89878"); }
    }
    v.box(7, 7, 2, 9, 9, 4, "#e8a888");
    for (const [x, z] of [[11, 2], [12, 1], [10, 1]]) v.set(x, 6, z, "#6ab4f0");
  },
  joseph(v) {
    v.box(2, 8, 1, 3, 9, 13, "#b8bcc4"); v.box(2, 8, 1, 13, 9, 2, "#b8bcc4");
    for (let x = 5; x <= 13; x += 2) v.set(x, 7, 2, "#6a6e76"); for (let z = 4; z <= 12; z += 2) v.set(3, 7, z, "#6a6e76");
    v.line([7, 6, 4], [11, 6, 11], tex(WOOD, 0.08), 1); v.line([8, 6, 4], [12, 6, 11], shade(WOOD, 0.9));
    v.box(9, 5, 11, 14, 7, 13, "#5a5e66");
  },
  magi(v) {
    v.box(1, 6, 1, 5, 10, 5, "#e8b84a"); v.box(3, 6, 1, 3, 10, 5, "#d0283a");
    v.box(6, 6, 1, 10, 10, 8, "#7a4fc0"); v.box(8, 6, 1, 8, 10, 8, GOLD); v.box(7, 6, 9, 9, 10, 9, shade("#7a4fc0", 0.8));
    v.box(11, 6, 1, 14, 10, 6, "#3f8f5a"); v.box(11, 8, 1, 14, 8, 6, GOLD);
    star(v, 8, 7, 13);
  },
  nativity(v) {
    for (const x of [3, 12]) { v.line([x - 2, 8, 1], [x + 1, 8, 6], tex(WOOD, 0.08)); v.line([x + 2, 8, 1], [x - 1, 8, 6], tex(WOOD, 0.08)); }
    v.box(3, 6, 5, 12, 10, 7, tex("#9a6a3a", 0.06));
    for (let x = 3; x <= 12; x++) for (let y = 6; y <= 10; y++) v.set(x, y, 8, hash(x, y, 8) > 0.4 ? "#f2cf6a" : "#d8b458");
    for (let i = 0; i < 8; i++) v.set(3 + hash(i, 1, 9) * 9, 6 + hash(9, i, 1) * 4, 9, "#e8c45a");
    star(v, 8, 7, 13);
  },
};

/** A gold loop on top, to hang it by. */
function addLoop(v) {
  const top = Math.max(...v.voxels().map((p) => p[2]));
  const near = v.voxels().filter((p) => p[2] === top);
  const cx = Math.round(near.reduce((s, p) => s + p[0], 0) / near.length), cy = Math.round(near.reduce((s, p) => s + p[1], 0) / near.length);
  v.set(cx, cy, top + 1, GOLD); v.set(cx - 1, cy, top + 2, GOLD); v.set(cx + 1, cy, top + 2, GOLD); v.set(cx, cy, top + 3, GOLD);
}

export const done = (v, lim) => {
  const voxels = v.voxels();
  const top = Math.max(...voxels.map((p) => p[2])) + 1;
  return { size: [lim, lim, top], voxels };
};

/** The built-in ornament for an id: {size, voxels} (or null). Without its loop for a verse scene (loop false). */
export function buildOrnament(id, loop = true) {
  const b = BUILD[id];
  if (!b) return null;
  const v = new V(20);
  b(v);
  if (loop) addLoop(v);
  return done(v, 16);
}

/** The prize box: {base, lid} (two models, so the lid can pop off). Advent purple with a gold ribbon. */
export function buildBox() {
  const base = new V(16), lid = new V(16), C = "#6b3fa0", R = "#f2c230";
  base.box(2, 2, 0, 13, 13, 8, (x, y, z) => (x === 7 || x === 8 || y === 7 || y === 8 ? R : shade(C, 0.94 + hash(x, y, z) * 0.12)));
  lid.box(1, 1, 0, 14, 14, 2, (x, y) => (x === 7 || x === 8 || y === 7 || y === 8 ? R : shade(C, 1.12)));
  for (const [x, y] of [[5, 7], [6, 6], [6, 8], [9, 6], [9, 8], [10, 7]]) { lid.set(x, y, 3, R); lid.set(x, y, 4, R); }
  lid.set(7, 7, 3, shade(R, 0.85)); lid.set(8, 8, 3, shade(R, 0.85));
  return { base: done(base, 16), lid: done(lid, 16) };
}

/**
 * The olive tree: an old cut stump with a new olive growing from it (Isaiah 11:1, a shoot from the stump of Jesse), a
 * twisting silver-grey trunk and wide, low branches of grey-green leaves, on a patch of dry ground. 48 across.
 */
export function buildTree() {
  const v = new V(48), C = 24;
  v.disc(C, C, 0, 21, tex("#c8b48a", 0.08)); // dry ground
  for (let i = 0; i < 14; i++) { const a = hash(i, 1, 3) * 6.28, r = 8 + hash(3, i, 1) * 12; v.ball(C + Math.cos(a) * r, C + Math.sin(a) * r, 0.5, 0.8 + hash(i, i, 2), tex("#a89a80", 0.1)); } // stones
  // the old stump, cut flat, with its rings
  const SX = C - 8, SY = C - 6; // in front, to the left, where it shows
  for (let z = 1; z <= 4; z++) v.disc(SX, SY, z, 4.5 - z * 0.15, tex("#6a5440", 0.1));
  v.disc(SX, SY, 5, 4.2, (x, y) => (Math.round(Math.hypot(x - SX, y - SY)) % 2 ? "#c8a878" : "#b08a5a"));
  v.line([SX + 3, SY + 2, 3], [C - 1, C - 1, 2], tex("#6a5440", 0.1), 2); // a root running to the new tree
  // the olive grows from the stump's side: three twisting stems that wind up and part
  const stems = [[0.0, 1.0], [2.1, 0.9], [4.2, 1.1]];
  const BARK = (x, y, z) => shade(hash(x, y, z) > 0.5 ? "#8a8270" : "#6e6858", 0.9 + Math.round(hash(z, x, y) * 4) * 0.05);
  const tips = [];
  stems.forEach(([phase, k], s) => {
    let prev = [C + 1 + Math.cos(phase) * 2, C + Math.sin(phase) * 2, 1];
    for (let z = 2; z <= 16; z++) {
      const a = phase + z * 0.22 * k, r = 2 + z * 0.12;
      const p = [C + 1 + Math.cos(a) * r, C + Math.sin(a) * r, z];
      v.line(prev, p, BARK, z < 8 ? 3 : 2); prev = p;
    }
    // each stem parts into wide, low branches
    for (let b = 0; b < 3; b++) {
      const a = phase + b * 0.9 + s * 0.4, len = 9 + hash(s, b, 1) * 6, rise = 6 + hash(b, s, 2) * 7;
      const end = [prev[0] + Math.cos(a) * len, prev[1] + Math.sin(a) * len * 0.75, prev[2] + rise];
      const mid = [(prev[0] + end[0]) / 2 + Math.cos(a + 1.4) * 2, (prev[1] + end[1]) / 2, prev[2] + rise * 0.4];
      v.line(prev, mid, BARK, 2); v.line(mid, end, BARK, 1);
      tips.push(end, mid);
    }
  });
  // leaves: clusters of narrow grey-green leaves, silver underneath, with a few dark olives
  const LEAF = (x, y, z) => { const h = hash(x, y, z); return h > 0.97 ? "#3a3448" : h > 0.62 ? "#a8b494" : h > 0.3 ? "#7d8f69" : "#6a7a58"; };
  tips.forEach(([x, y, z], i) => {
    const rx = 4 + hash(i, 2, 7) * 2.5, rz = 2.4 + hash(i, 5, 1) * 1.4;
    for (let dx = -Math.ceil(rx); dx <= rx; dx++) for (let dy = -Math.ceil(rx); dy <= rx; dy++) for (let dz = -Math.ceil(rz); dz <= rz; dz++) {
      const d = (dx / rx) ** 2 + (dy / rx) ** 2 + (dz / rz) ** 2;
      if (d <= 1 && (d > 0.45 || hash(x + dx, y + dy, z + dz) > 0.6) && hash(dx + i, dy, dz) > 0.22) v.set(x + dx, y + dy, z + dz, LEAF);
    }
  });
  // the hidden insides don't need drawing
  const all = v.voxels(), out = all.filter(([x, y, z]) => !(v.has(x + 1, y, z) && v.has(x - 1, y, z) && v.has(x, y + 1, z) && v.has(x, y - 1, z) && v.has(x, y, z + 1) && v.has(x, y, z - 1)));
  const top = Math.max(...out.map((p) => p[2])) + 1;
  return { size: [48, 48, top], voxels: out };
}

// ───────── the Drawings checklist ─────────

export const jesseSlug = (id) => `jesse-${id}`;
const NOTE = "Props only. Download mine, change it in MagicaVoxel and upload it with this name: yours replaces mine on the Jesse Tree.";
/** The checklist group's items (art-content.js lists them): the tree, the box (base and lid) and the 28 ornaments. */
export const JESSE_ITEMS = [
  { slug: "jesse-olive-tree", label: "Jesse Tree: the olive tree", size: [48, 48], download: "jesse:olive-tree", note: `An olive growing from an old stump (Isaiah 11:1), 48 across. Ornaments hang where kids drop them on the leaves and branches. ${NOTE}` },
  { slug: "jesse-box", label: "Jesse Tree: prize box", size: [16, 16], download: "jesse:box", note: `The box each day's ornament comes in, without its lid. ${NOTE}` },
  { slug: "jesse-box-lid", label: "Jesse Tree: prize box lid", size: [16, 16], download: "jesse:box-lid", note: `The lid pops off when a kid taps the box. ${NOTE}` },
  ...ORNAMENTS.map((o, i) => ({ slug: jesseSlug(o.id), label: `Jesse Tree ${i + 1}: ${o.name}`, size: [16, 16], download: `jesse:${o.id}`,
    note: `${o.ref}. Up to 16 × 16 × 16, with a loop on top to hang it by. ${NOTE}` })),
];

/** The built-in model for a download id ("olive-tree", "box", "box-lid" or an ornament id). */
export function buildJesse(what) {
  if (what === "olive-tree") return buildTree();
  if (what === "box") return buildBox().base;
  if (what === "box-lid") return buildBox().lid;
  return buildOrnament(what);
}
