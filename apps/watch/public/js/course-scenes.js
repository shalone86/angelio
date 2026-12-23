// A copy of hub/public/js/course-scenes.js, the master (apps/watch/test/course-scenes.test.js keeps them the same).
// Watch & Sing course scenes: a small voxel picture of props for each course (an Advent wreath, a veiled Lenten cross,
// the empty tomb…), drawn at the top of the course page. MASTER COPY: apps/watch/public/js/course-scenes.js is a copy
// (apps/watch/test/course-scenes.test.js keeps them the same).
//
// His rule: characters (people, priests, saints, Mary, Jesus, shepherds, angels) are only ever made by him, so these are
// props only: wreaths, trees, crosses, buildings, flowers. Each scene is on his Drawings checklist ("Watch & Sing course
// scenes", slug course-<name>) with a downloadable .vox of this very model. If he uploads a model with that slug, his wins
// (loadScene). A course with no scene falls back to the blurred picture of its first lesson.
//
// Models are {size: [x, y, z], voxels: [[x, y, z, "#rrggbb"], …]} in MagicaVoxel's numbers: z up, front toward -y, at
// most 32 × 32 voxels across so they paint fast. Pure: no DOM, used by the page, the Drawings page and the tests.
import { readVox } from "./vox.js";

// ───────── a tiny voxel sculptor ─────────

const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** A color brighter (k > 1) or darker (k < 1). */
export const shade = (hex, k) => toHex(rgb(hex).map((v) => v * k));
/** The same color with a little speckle from place to place, so flat surfaces don't look like plastic. */
const tex = (hex, amt = 0.07) => (x, y, z) => shade(hex, 1 + (hash(x, y, z) - 0.5) * 2 * amt);
const LIM = 32;

class V {
  constructor() { this.m = new Map(); }
  key(x, y, z) { return (x * 64 + y) * 64 + z; }
  set(x, y, z, c) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (x < 0 || y < 0 || z < 0 || x >= LIM || y >= LIM || z >= LIM) return;
    this.m.set(this.key(x, y, z), [x, y, z, typeof c === "function" ? c(x, y, z) : c]);
  }
  get(x, y, z) { return this.m.get(this.key(Math.round(x), Math.round(y), Math.round(z))); }
  del(x, y, z) { this.m.delete(this.key(Math.round(x), Math.round(y), Math.round(z))); }
  box(x0, y0, z0, x1, y1, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c); }
  ball(cx, cy, cz, r, c) { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) if (x * x + y * y + z * z <= r * r + 0.3) this.set(cx + x, cy + y, cz + z, c); }
  ellipsoid(cx, cy, cz, rx, ry, rz, c) {
    for (let x = -Math.ceil(rx); x <= rx; x++) for (let y = -Math.ceil(ry); y <= ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++) if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1) this.set(cx + x, cy + y, cz + z, c);
  }
  /** A flat disc (or a ring, with r0 > 0) lying on level z. */
  disc(cx, cy, z, r, c, r0 = 0) { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d <= r + 0.2 && d >= r0) this.set(cx + x, cy + y, z, c); } }
  /** An upright cylinder, or a cone: the radius runs from r0 at z0 to r1 at z1. */
  cone(cx, cy, z0, z1, r0, r1, c) { for (let z = z0; z <= z1; z++) this.disc(cx, cy, z, z1 === z0 ? r0 : r0 + ((r1 - r0) * (z - z0)) / (z1 - z0), c); }
  /** A round-ish line between two points (thick voxels across). */
  line(a, b, c, t = 1) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]))) * 2 || 1;
    for (let i = 0; i <= n; i++) {
      const p = a.map((v, k) => v + ((b[k] - v) * i) / n);
      for (let x = 0; x < t; x++) for (let y = 0; y < t; y++) for (let z = 0; z < t; z++) this.set(p[0] + x, p[1] + y, p[2] + z, c);
    }
  }
  /** Paint a bitmap (rows from the top, "." empty) into the x–z plane (facing the viewer) at depth y, `t` voxels deep. */
  bitmap(x0, y, zTop, rows, colors, t = 1) {
    rows.forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== ".") for (let d = 0; d < t; d++) this.set(x0 + i, y + d, zTop - r, colors[ch] ?? colors["*"]); }));
  }
  /** Replace the colors of the top-facing voxels of everything built so far that passes `test`. */
  topPaint(c, test) { for (const [x, y, z] of [...this.m.values()]) if (!this.m.has(this.key(x, y, z + 1)) && (!test || test(x, y, z))) this.set(x, y, z, c); }
  voxels() { return [...this.m.values()]; }
}

/** The round table-top every scene stands on: radius 14, two thick, a darker edge. */
function plate(v, color, { r = 14, edge } = {}) {
  v.disc(16, 16, 0, r, shade(edge ?? color, 0.7));
  v.disc(16, 16, 1, r, tex(color, 0.06));
}
const ring = (cx, cy, R, n, fn, phase = 0) => { for (let i = 0; i < n; i++) { const a = phase + (i / n) * Math.PI * 2; fn(cx + Math.cos(a) * R, cy + Math.sin(a) * R, i, a); } };

// ───────── props ─────────

function candle(v, x, y, z, h, color, lit = true) {
  v.box(x - 1, y - 1, z, x + 1, y + 1, z + h, tex(color, 0.04));
  v.set(x, y, z + h + 1, "#3a2a1e");
  if (lit) { v.set(x, y, z + h + 2, "#ffe27a"); v.set(x, y, z + h + 3, "#ffb43a"); v.set(x, y, z + h + 4, "#ff8a1f"); }
}
function gift(v, x, y, w, d, h, color, ribbon) {
  const mx = x + Math.floor(w / 2), my = y + Math.floor(d / 2);
  v.box(x, y, 2, x + w - 1, y + d - 1, 1 + h, (X, Y) => (X === mx || Y === my ? ribbon : shade(color, 1 + (hash(X, Y, h) - 0.5) * 0.1)));
  v.set(mx - 1, my, 2 + h, ribbon); v.set(mx + 1, my, 2 + h, ribbon); v.set(mx, my, 3 + h, ribbon);
}
function lily(v, x, y, z = 2, h = 6) {
  v.line([x, y, z], [x, y, z + h], "#3f9a4a");
  v.line([x, y, z + 2], [x - 2, y, z + 5], "#3f9a4a"); v.line([x, y, z + 3], [x + 2, y, z + 6], "#3f9a4a");
  const t = z + h;
  v.disc(x, y, t, 1.1, "#fffdf2"); v.disc(x, y, t + 1, 2, "#fffdf2", 1); v.disc(x, y, t + 2, 2.2, "#ffffff", 1.5);
  v.set(x, y, t + 1, "#f2c230"); v.set(x, y, t + 2, "#f2c230");
}
function rose(v, x, y, z, h, color) {
  v.line([x, y, z], [x, y, z + h], "#3f8f3f");
  v.set(x + 1, y, z + 2, "#4fae4f"); v.set(x - 1, y, z + 3, "#4fae4f");
  v.box(x - 1, y - 1, z + h, x + 1, y + 1, z + h + 1, tex(color, 0.08));
  v.set(x, y, z + h + 2, shade(color, 0.8)); v.set(x, y, z + h + 1, shade(color, 0.7));
}
function crossFlat(v, x, y, z0, h, w, c) { v.box(x, y, z0, x, y, z0 + h, c); v.box(x - Math.floor(w / 2), y, z0 + Math.floor(h * 0.65), x + Math.floor(w / 2), y, z0 + Math.floor(h * 0.65), c); }
function bush(v, x, y, r, flowers) {
  v.ball(x, y, 2 + r - 0.5, r, tex("#3f8f48", 0.12));
  v.topPaint(null);
  for (let i = 0; i < flowers.count; i++) { const a = hash(i, x, y) * 6.28, e = 0.4 + hash(y, i, x) * 0.9; v.set(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95 - 0.3, 2 + r * (0.5 + e * 0.5), flowers.color(i)); }
}

/** A parish church: a front bell tower, a gabled nave behind it, windows and a door, with its colors. */
function church(v, { wall, roof, spire, door = "#5a3a22", glass = "#ffd66b", trim = "#e8e0cc" }) {
  const W = tex(wall, 0.05), R = tex(roof, 0.07);
  // the nave: walls, then a gable roof whose ridge runs front to back
  const top = 9;
  v.box(10, 14, 2, 22, 26, top, W);
  // the gable roof, ridge running front to back, overhanging a little; its front and back ends are wall
  for (let z = top + 1; z <= top + 7; z++) {
    const half = 7.6 - (z - top - 1) * 1.05;
    for (let x = Math.ceil(16 - half); x <= Math.floor(16 + half); x++) for (let y = 13; y <= 27; y++) {
      if (y >= 14 && y <= 26 && Math.abs(x - 16) < half - 1.4) continue; // inside (hidden)
      if (y === 14 || y === 26) { if (Math.abs(x - 16) < half - 1.4) v.set(x, y, z, W); else v.set(x, y, z, R); } else v.set(x, y, z, R);
    }
  }
  // side windows with a warm glow
  for (const y of [17, 21, 24]) for (const x of [10, 22]) { v.box(x, y, 5, x, y + 1, 7, glass); v.set(x, y, 8, glass); v.set(x, y + 1, 8, shade(glass, 0.9)); }
  // the tower in front
  v.box(13, 8, 2, 19, 14, 18, W);
  v.box(13, 8, 11, 19, 14, 11, shade(trim, 0.95)); // a band
  for (let z = 19; z <= 27; z++) {
    const half = 3.9 - (z - 19) * 0.5;
    if (half < 0) break;
    v.box(Math.round(16 - half), Math.round(11 - half), z, Math.round(16 + half), Math.round(11 + half), z, tex(spire, 0.07));
  }
  v.box(16, 11, 28, 16, 11, 31, "#f2c230"); v.box(15, 11, 30, 17, 11, 30, "#f2c230");
  // door (arched), a window above it, the belfry opening
  v.box(15, 8, 2, 17, 8, 6, door); v.set(16, 8, 7, door);
  v.box(14, 8, 2, 14, 8, 7, trim); v.box(18, 8, 2, 18, 8, 7, trim); v.box(14, 8, 8, 18, 8, 8, trim);
  v.box(15, 8, 12, 17, 8, 13, glass); v.set(16, 8, 14, glass);
  v.box(15, 8, 15, 17, 8, 16, "#2a2030");
  v.set(16, 8, 17, "#2a2030"); v.set(16, 8, 15, "#f2c230"); // the bell
  // steps
  v.box(14, 5, 2, 18, 7, 2, tex("#bfb8a8", 0.05)); v.box(15, 6, 3, 17, 7, 3, tex("#cfc8b8", 0.05));
}

// ───────── the scenes ─────────

/** id → {label, note, sky: [top, bottom], props, build}. The slug on the Drawings checklist is `course-<id>`. */
export const SCENES = {
  advent: {
    label: "Advent", note: "An Advent wreath: fir ring with a bow and berries, three purple candles and one rose one, all lit.",
    sky: ["#241a5c", "#6a4cb4"], props: ["wreath", "candles", "table"],
    build(v) {
      plate(v, "#cda46b", { edge: "#8a6238" });
      const cz = 4, R = 8.6, r = 2.5;
      for (let x = 2; x < 30; x++) for (let y = 2; y < 30; y++) for (let z = 2; z <= 8; z++) {
        if (Math.hypot(Math.hypot(x - 16, y - 16) - R, z - cz) <= r) {
          const h = hash(x, y, z);
          v.set(x, y, z, h < 0.07 ? "#d63a3a" : h < 0.4 ? "#1f6b34" : h < 0.7 ? "#2b8741" : "#175a2a");
        }
      }
      ring(16, 16, R, 10, (x, y, i) => { v.set(x, y - 1.5, 7, i % 2 ? "#cf2f2f" : "#e65454"); });
      // a red bow at the front
      v.box(13, 4, 4, 15, 5, 6, "#c92b36"); v.box(17, 4, 4, 19, 5, 6, "#c92b36"); v.box(15, 4, 4, 17, 4, 5, "#a01e29");
      v.line([14, 4, 3], [12, 3, 2], "#c92b36"); v.line([18, 4, 3], [20, 3, 2], "#c92b36");
      const spots = [[10, 10, "#7a4fc0"], [22, 10, "#ff8fb8"], [10, 22, "#7a4fc0"], [22, 22, "#7a4fc0"]];
      for (const [x, y, c] of spots) candle(v, x, y, 6, 8, c);
    },
  },
  christmas: {
    label: "Christmas", note: "A Christmas tree with a golden star and ornaments, and three wrapped gifts, standing in snow.",
    sky: ["#0f2250", "#34619f"], props: ["tree", "star", "gifts", "snow"],
    build(v) {
      plate(v, "#f3f7ff", { edge: "#9db4d4" });
      v.box(15, 18, 2, 17, 20, 5, tex("#6b4423", 0.08));
      const orn = (x, y, z) => { const h = hash(x, y, z); return h < 0.06 ? "#e23b3b" : h < 0.1 ? "#f2c230" : h < 0.13 ? "#4a8be6" : null; };
      const tier = (z0, z1, r0, r1) => {
        for (let z = z0; z <= z1; z++) {
          const r = r0 + ((r1 - r0) * (z - z0)) / (z1 - z0);
          for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) {
            const d = Math.hypot(x - 16, y - 19);
            if (d <= r) v.set(x, y, z, (d > r - 1.2 && orn(x, y, z)) || tex(z % 2 ? "#1f7a3a" : "#278a45", 0.1)(x, y, z));
          }
        }
      };
      tier(5, 12, 11, 4.5); tier(11, 19, 8.5, 3); tier(18, 26, 6, 0.8);
      v.bitmap(13, 19, 31, ["...X...", "...X...", ".XXXXX.", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX."], { "*": "#ffd23a" }, 2);
      gift(v, 7, 7, 6, 6, 5, "#d8363a", "#ffd23a");
      gift(v, 19, 6, 5, 5, 4, "#2f6fd6", "#f5f5f5");
      gift(v, 14, 5, 4, 4, 7, "#f2b925", "#cf2f2f");
    },
  },
  celebrate: {
    label: "How We Celebrate",
    note: "A celebration of the Church year: a festive archway with liturgical banners, an evergreen with a golden star, an Advent wreath with lit candles, gifts, and a warm lantern.",
    sky: ["#1b2560", "#4f6ec4"], props: ["arch", "banners", "wreath", "tree", "star", "gifts"],
    build(v) {
      plate(v, "#d8c3a0", { edge: "#8a6d48" });
      // festive celebration arch with liturgical-color bunting (purple, gold, white, green, red)
      v.box(6, 18, 2, 7, 19, 18, tex("#7a4b28", 0.06));
      v.box(25, 18, 2, 26, 19, 18, tex("#7a4b28", 0.06));
      const cols = ["#7a4fc0", "#f2c230", "#f7f4ec", "#2f8a48", "#d8363a"];
      for (let x = 6; x <= 26; x++) {
        const az = Math.round(22 - ((x - 16) ** 2) / 36);
        v.box(x, 18, az, x, 19, az + 1, "#d8a840");
        if (x >= 9 && x <= 24 && (x - 9) % 3 === 0) {
          const c = cols[((x - 9) / 3) % cols.length];
          v.box(x - 1, 18, az - 1, x + 1, 18, az - 1, c);
          v.set(x, 18, az - 2, c);
        }
      }
      // evergreen tree at the back-center with golden star
      v.box(15, 22, 2, 17, 23, 5, tex("#6b4423", 0.08));
      const orn = (x, y, z) => { const h = hash(x, y, z); return h < 0.06 ? "#e23b3b" : h < 0.11 ? "#f2c230" : null; };
      const tier = (z0, z1, r0, r1) => {
        for (let z = z0; z <= z1; z++) {
          const r = r0 + ((r1 - r0) * (z - z0)) / (z1 - z0);
          for (let x = 9; x <= 23; x++) for (let y = 16; y <= 29; y++) {
            const d = Math.hypot(x - 16, y - 22.5);
            if (d <= r) v.set(x, y, z, (d > r - 1.1 && orn(x, y, z)) || tex(z % 2 ? "#1f7a3a" : "#278a45", 0.1)(x, y, z));
          }
        }
      };
      tier(5, 10, 6.2, 2.8); tier(10, 15, 4.8, 1.8); tier(15, 19, 3.0, 0.8);
      v.bitmap(13, 22, 25, ["...X...", ".XXXXX.", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX."], { "*": "#ffd23a" }, 1);
      // front-left festive wreath with three lit candles
      for (let x = 5; x <= 13; x++) for (let y = 7; y <= 15; y++) {
        const d = Math.hypot(x - 9, y - 11);
        if (d <= 3.6 && d >= 1.7) v.box(x, y, 2, x, y, 3, tex("#1f7a3a", 0.09));
      }
      for (const [cx, cy, col] of [[7, 10, "#7a4fc0"], [11, 10, "#ff8fb8"], [9, 13, "#f2c230"]]) {
        v.box(cx, cy, 4, cx, cy, 7, col); v.set(cx, cy, 8, "#ffe27a"); v.set(cx, cy, 9, "#ff9a2a");
      }
      // front-right gifts and a warm lantern stand
      gift(v, 20, 9, 5, 5, 4, "#d8363a", "#ffd23a");
      gift(v, 18, 14, 4, 4, 5, "#7a4fc0", "#f5f5f5");
      v.box(24, 15, 2, 24, 15, 7, "#c9a24a");
      v.box(23, 14, 8, 25, 16, 10, "#ffe27a");
      v.box(23, 14, 11, 25, 16, 11, "#c9a24a");
    },
  },
  lent: {
    label: "Lent", note: "A wooden cross on a hill, draped in purple cloth, as it is kept in Lent.",
    sky: ["#34244f", "#8664ad"], props: ["cross", "cloth", "hill", "stones"],
    build(v) {
      plate(v, "#d6bd8b", { edge: "#9a7e4e" });
      [[12, 8], [10, 7], [8, 6], [6, 5]].forEach(([r, z], i) => v.disc(16, 17, 2 + i, r - 0.5 * i, tex(i < 3 ? "#a9834f" : "#8f9a5a", 0.09)));
      v.disc(16, 17, 6, 5, tex("#8f9a5a", 0.1));
      for (const [x, y, r] of [[6, 10, 1.7], [24, 12, 1.4], [9, 24, 1.2], [26, 20, 1.6]]) v.ball(x, y, 2 + r - 0.8, r, tex("#9a9a9a", 0.1));
      const wood = tex("#8a5a30", 0.09);
      v.box(15, 16, 7, 17, 18, 30, wood);
      v.box(6, 16, 22, 26, 18, 24, wood);
      // the purple cloth over the middle of the crossbar, hanging in folds down both sides
      for (let x = 11; x <= 21; x++) {
        const len = 7 + Math.round(2 * Math.sin(x * 1.7)) + (Math.abs(x - 16) > 3 ? 1 : 0);
        const c = (X, Y, Z) => shade(X % 3 === 0 ? "#7a3fa8" : X % 3 === 1 ? "#9a5cc8" : "#6a3496", 1 + (hash(X, Y, Z) - 0.5) * 0.08);
        v.box(x, 15, 25, x, 19, 25, c);
        v.box(x, 15, 25 - len, x, 15, 24, c); v.box(x, 19, 25 - len, x, 19, 24, c);
      }
    },
  },
  easter: {
    label: "Easter", note: "The empty tomb in a green hill, the stone rolled away, white lilies, and the morning sun.",
    sky: ["#3f3a8c", "#f08a6a"], props: ["tomb", "stone", "lilies", "sun"],
    build(v) {
      plate(v, "#6fbf5a", { edge: "#3d7f35" });
      v.ellipsoid(16, 18, 2, 12, 9, 13, (x, y, z) => tex("#9b968c", 0.08)(x, y, z));
      v.topPaint(tex("#5aa84a", 0.09), (x, y, z) => z > 4);
      // the doorway: cut an arch in the front and paint the inside dark
      const arch = (x, z, grow = 0) => Math.abs(x - 16) <= 4.5 + grow && (z <= 7 + grow || Math.hypot(x - 16, z - 7) <= 4.6 + grow);
      for (const [x, y, z] of v.voxels()) {
        if (y > 17 || z < 2) continue;
        if (arch(x, z) && y <= 14) v.del(x, y, z);
        else if (arch(x, z) && y <= 17) v.set(x, y, z, "#241f2a");
        else if (arch(x, z, 1.2) && y <= 12 && z >= 2) v.set(x, y, z, tex("#c9c3b2", 0.05));
      }
      // the stone rolled away
      for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= 5.2) for (let y = 7; y <= 9; y++) v.set(25 + x, y, 7 + z, Math.hypot(x, z) > 4.1 ? "#6f6c68" : tex("#8d8a86", 0.07)(x, y, z));
      for (const [x, y] of [[4, 13], [5, 9], [28, 11]]) lily(v, x, y, 2, 5 + ((x + y) % 3));
      v.ball(25, 29, 25, 4, "#ffd45a"); v.ball(25, 29, 25, 3, "#ffe58a");
    },
  },
  prayer: {
    label: "Prayer", note: "A rosary lying on a cloth, a lit candle and red roses.",
    sky: ["#1f3a78", "#6f9be0"], props: ["rosary", "candle", "roses"],
    build(v) {
      plate(v, "#ece4d0", { edge: "#b8ab8c" });
      const bead = (x, y, c) => { v.box(Math.round(x), Math.round(y), 2, Math.round(x) + 1, Math.round(y) + 1, 3, c); v.set(Math.round(x), Math.round(y), 3, shade(typeof c === "string" ? c : "#fff", 1.3)); };
      ring(16, 21, 1, 30, (_, __, i, a) => {
        const gold = i % 6 === 0;
        bead(16 + Math.cos(a) * 9 - 0.5, 21 + Math.sin(a) * 6.5 - 0.5, gold ? "#e8b73a" : "#3b6fd8");
      }, 0.1);
      bead(15.5, 12, "#3b6fd8"); bead(15.5, 10, "#3b6fd8"); bead(15.5, 8, "#e8b73a");
      v.box(16, 3, 2, 17, 7, 2, "#e8b73a"); v.box(14, 5, 2, 19, 6, 2, "#e8b73a"); v.box(16, 3, 3, 17, 7, 3, "#f4cf5e"); v.box(14, 5, 3, 19, 6, 3, "#f4cf5e");
      candle(v, 6, 24, 2, 9, "#fff4dc");
      rose(v, 25, 24, 2, 7, "#d92b3a"); rose(v, 27, 20, 2, 5, "#e8465f"); rose(v, 22, 27, 2, 9, "#c4222f");
    },
  },
  angels: {
    label: "Angels", note: "A golden harp on a cloud with floating stars. (No angel figures: he makes characters himself.)",
    sky: ["#2f6fd0", "#8cc4f4"], props: ["harp", "cloud", "stars"],
    build(v) {
      plate(v, "#f6f9ff", { edge: "#bcd0ec" });
      for (const [x, y, r] of [[5, 12, 4], [9, 24, 4.5], [26, 11, 4], [24, 25, 4.2], [16, 28, 3.5], [27, 18, 3.2]]) v.ball(x, y, 2.2, r, tex("#fdfeff", 0.04));
      const gold = tex("#f0c040", 0.07);
      v.box(9, 15, 2, 25, 16, 3, gold);
      v.box(9, 15, 2, 10, 16, 24, gold);
      v.line([9, 15, 24], [25, 15, 12], gold, 2); v.line([25, 15, 12], [25, 15, 3], gold, 2);
      for (let x = 12; x <= 24; x += 2) { const top = 24 - Math.round(((x - 9) / 16) * 12); v.line([x, 15, 4], [x, 15, top - 1], "#fff5c8"); }
      v.ball(21, 20, 28, 1.2, "#ffe066");
      for (const [x, y, z] of [[7, 17, 22], [27, 17, 24], [18, 12, 29]]) { v.set(x, y, z, "#ffe066"); v.set(x + 1, y, z, "#ffe066"); v.set(x - 1, y, z, "#ffe066"); v.set(x, y, z + 1, "#ffe066"); v.set(x, y, z - 1, "#ffe066"); }
    },
  },
  byzantine: {
    label: "Byzantine Rite", note: "A domed church with a blue onion dome, two small domes and a three-bar cross.",
    sky: ["#3a1c55", "#d4783e"], props: ["church", "domes", "three-bar cross"],
    build(v) {
      plate(v, "#7dbf5e", { edge: "#3d7f35" });
      const W = tex("#f3ecdc", 0.04);
      v.box(9, 11, 2, 23, 25, 9, W);
      v.box(9, 11, 8, 23, 25, 8, tex("#b3322c", 0.05));
      const gold = tex("#f2c230", 0.05), blue = (x, y, z) => { const a = Math.atan2(y - 19, x - 16); return Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 1 === 0 && Math.abs(Math.sin(a * 4)) < 0.16 ? gold(x, y, z) : tex("#2b68c4", 0.07)(x, y, z); };
      v.cone(16, 19, 10, 13, 4.6, 4.6, W);
      for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) v.set(16 + Math.cos((a * Math.PI) / 4) * 4.6, 19 + Math.sin((a * Math.PI) / 4) * 4.6 - 0.1, 12, "#2a2a4a");
      const bulb = [4.4, 5.3, 5.8, 5.6, 4.8, 3.8, 2.8, 1.9, 1.2, 0.7];
      bulb.forEach((r, i) => v.disc(16, 19, 14 + i, r, blue));
      v.box(16, 19, 24, 16, 19, 31, gold); v.box(14, 19, 29, 18, 19, 29, gold); v.box(15, 19, 27, 17, 19, 27, gold); v.set(15, 19, 25, gold); v.set(17, 19, 26, gold);
      for (const x of [10, 22]) {
        v.cone(x, 13, 10, 11, 1.8, 1.8, W);
        [2.2, 2.8, 2.6, 1.9, 1.1, 0.6].forEach((r, i) => v.disc(x, 13, 12 + i, r, tex("#2b68c4", 0.07)));
        v.box(x, 13, 18, x, 13, 20, gold); v.box(x - 1, 13, 19, x + 1, 13, 19, gold);
      }
      v.box(14, 11, 2, 18, 11, 6, "#5a3a22"); v.box(15, 11, 7, 17, 11, 7, "#5a3a22");
      v.box(13, 11, 2, 13, 11, 8, "#e8e0cc"); v.box(19, 11, 2, 19, 11, 8, "#e8e0cc"); v.box(13, 11, 9, 19, 11, 9, "#e8e0cc");
      for (const y of [14, 18, 22]) for (const x of [9, 23]) v.box(x, y, 4, x, y + 1, 6, "#ffd66b");
      for (const x of [11, 21]) v.box(x, 11, 4, x + 1, 11, 6, "#6aa8e8");
      v.box(13, 8, 2, 19, 10, 2, tex("#cfc8b8", 0.05)); v.box(14, 9, 3, 18, 10, 3, tex("#d9d2c2", 0.05));
    },
  },
  popes: {
    label: "Popes", note: "The two keys of Saint Peter, one gold and one silver, upright on a red cushion on a marble stand.",
    sky: ["#7a5a14", "#e8c864"], props: ["keys", "plinth", "cushion", "trees"],
    build(v) {
      plate(v, "#ece7da", { edge: "#b3a98e" });
      v.box(8, 10, 2, 24, 22, 4, tex("#f4efe2", 0.04));
      v.box(7, 9, 2, 25, 23, 2, tex("#d8d0bc", 0.04));
      v.box(9, 11, 5, 23, 21, 6, tex("#b3222c", 0.05));
      // a key: a round bow at the top, a long shaft and a toothed bit near the bottom; 2 voxels thick; the two stand side by side, teeth turned in
      const key = (bx, ex, y, color, side) => {
        const bz = 26, ez = 7, lean = (z) => bx + ((ex - bx) * (bz - z)) / (bz - ez);
        v.line([bx, y, bz - 4], [ex, y, ez], color, 2);
        for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, z); if (d <= 4.6 && d >= 2.5) v.box(bx + x, y, bz + z, bx + x, y + 1, bz + z, color); }
        for (const [dz, len] of [[0, 4], [2, 3], [4, 4]]) { const x0 = Math.round(lean(ez + dz)) + (side > 0 ? 2 : -len); v.box(x0, y, ez + dz, x0 + len - 1, y + 1, ez + dz, color); }
        v.box(Math.round(lean(ez + 3)) + (side > 0 ? 2 : -4), y, ez, Math.round(lean(ez + 3)) + (side > 0 ? 5 : -1), y + 1, ez + 4, color);
      };
      key(23, 22, 16, tex("#cfd6e0", 0.04), -1);
      key(10, 11, 16, tex("#f2c230", 0.05), 1);
      for (const [x, y] of [[4, 17], [28, 17]]) { v.cone(x, y, 2, 3, 1, 1, "#6b4423"); v.cone(x, y, 4, 14, 2.4, 0.4, tex("#2a7a3a", 0.1)); }
    },
  },
  "saints-boys": {
    label: "Saints (boys)", note: "A stone chapel with a blue shield, a white cross on it, and a banner.",
    sky: ["#173a73", "#5aa0e0"], props: ["chapel", "shield", "banner"],
    build(v) {
      plate(v, "#7dbf5e", { edge: "#3d7f35" });
      church(v, { wall: "#aeb1b6", roof: "#9a3e2a", spire: "#7a3a2a" });
      const shield = ["XXXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", ".XXXXX.", "..XXX..", "..XXX..", "...X..."];
      v.line([24, 6, 2], [24, 6, 10], "#6b4423");
      v.bitmap(21, 5, 15, shield, { "*": "#2a5dd0" }, 1);
      v.box(24, 5, 8, 24, 5, 15, "#f5f5f5"); v.box(22, 5, 13, 26, 5, 13, "#f5f5f5");
      v.line([6, 7, 2], [6, 7, 28], "#6b4423"); v.set(6, 7, 29, "#f2c230");
      for (let i = 0; i < 6; i++) v.box(7, 7, 27 - i, 13 - i, 7, 27 - i, i % 2 ? "#d83a3a" : "#e45454");
    },
  },
  "saints-girls": {
    label: "Saints (girls)", note: "A pink and cream chapel with rose bushes and white lilies.",
    sky: ["#8a3a78", "#f0a0a8"], props: ["chapel", "rose bushes", "lilies"],
    build(v) {
      plate(v, "#8ccf6a", { edge: "#4a8a3a" });
      church(v, { wall: "#f6dcd6", roof: "#a56cb4", spire: "#8a52a0", glass: "#ffe9a0" });
      bush(v, 8, 8, 3.2, { count: 14, color: (i) => (i % 2 ? "#f06a8a" : "#ffb6c9") });
      bush(v, 25, 8, 3.2, { count: 14, color: (i) => (i % 2 ? "#e8465f" : "#ffc8d6") });
      lily(v, 11, 4, 2, 6); lily(v, 21, 4, 2, 7); lily(v, 5, 20, 2, 6); lily(v, 27, 20, 2, 5);
    },
  },
  saints: {
    label: "Saints", note: "A stone chapel with a golden window glow and two lanterns by the path.",
    sky: ["#2a2f6b", "#7e8fdc"], props: ["chapel", "lanterns"],
    build(v) {
      plate(v, "#7dbf5e", { edge: "#3d7f35" });
      church(v, { wall: "#e1d1ab", roof: "#4f6b8e", spire: "#3f5878" });
      for (const x of [9, 23]) { v.line([x, 5, 2], [x, 5, 12], "#3b2a1c"); v.box(x - 1, 4, 13, x + 1, 6, 15, "#fff0a8"); v.box(x - 1, 4, 16, x + 1, 6, 16, "#3b2a1c"); v.set(x, 5, 17, "#3b2a1c"); }
    },
  },
  comics: {
    label: "Comics", note: "A speech bubble over an open book, a stack of books and a pencil.",
    sky: ["#a0304c", "#ff9a6a"], props: ["speech bubble", "open book", "books", "pencil"],
    build(v) {
      plate(v, "#ffd84d", { edge: "#c99a1a" });
      // the speech bubble, standing at the back
      for (let x = 8; x <= 24; x++) for (let z = 15; z <= 25; z++) {
        const cx = Math.max(10, Math.min(22, x)), cz = Math.max(17, Math.min(23, z));
        if (Math.hypot(x - cx, z - cz) <= 2.2) { const edge = Math.hypot(x - cx, z - cz) > 1.1 && (x < 10 || x > 22 || z < 17 || z > 23 || true) && Math.hypot(x - cx, z - cz) > 1.3; v.set(x, 22, z, edge ? "#2a2433" : "#ffffff"); v.set(x, 23, z, edge ? "#2a2433" : "#ffffff"); }
      }
      for (let i = 0; i < 5; i++) { v.set(11 + i, 22, 15 - i, "#ffffff"); v.set(11 + i, 23, 15 - i, "#ffffff"); }
      v.bitmap(12, 21, 21, ["XX..XX..XX", "XX..XX..XX"], { "*": "#e23b3b" }, 3);
      // an open book in front
      v.box(8, 6, 2, 24, 16, 2, "#3b6fd8");
      for (let x = 9; x <= 23; x++) { const h = 1 + Math.round(Math.min(Math.abs(x - 16), 6) / 3); for (let y = 7; y <= 15; y++) for (let z = 3; z <= 2 + h; z++) v.set(x, y, z, z === 2 + h && y % 2 === 1 && x !== 16 && Math.abs(x - 16) > 1 && x > 9 && x < 23 ? "#9aa0b8" : "#fffdf2"); }
      v.box(16, 7, 3, 16, 15, 3, "#d4cdb8");
      // books and a pencil
      v.box(4, 14, 2, 10, 19, 4, "#d8363a"); v.box(4, 14, 3, 10, 14, 3, "#fffdf2");
      v.box(5, 14, 5, 10, 19, 6, "#2f9a5a"); v.box(5, 14, 5, 10, 14, 5, "#fffdf2");
      v.box(5, 15, 7, 9, 18, 8, "#f2b925");
      v.box(24, 8, 2, 25, 9, 12, "#ffd23a"); v.box(24, 8, 13, 25, 9, 13, "#aab"); v.box(24, 8, 14, 25, 9, 15, "#f58aa0");
    },
  },
  sacraments: {
    label: "Sacraments", note: "A gold chalice with a host, a stone baptismal font with water, and a tall white candle.",
    sky: ["#2a2150", "#9a6ac0"], props: ["chalice", "host", "baptismal font", "paschal candle"],
    build(v) {
      plate(v, "#ece4d0", { edge: "#b8ab8c" });
      const gold = tex("#f0c040", 0.06);
      v.disc(16, 12, 2, 3.5, gold); v.disc(16, 12, 3, 2.5, gold); v.cone(16, 12, 4, 7, 1, 1, gold); v.ball(16, 12, 6, 1.8, gold);
      v.cone(16, 12, 8, 13, 1.5, 4, gold); v.disc(16, 12, 13, 4, "#a8142a"); v.disc(16, 12, 13, 4, gold, 3.2);
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= 3.2) v.set(16 + x, 12, 20 + z, Math.hypot(x, z) > 2.4 ? "#f2c230" : "#fffdf2");
      v.box(16, 12, 18, 16, 12, 22, "#e0c9a0"); v.box(14, 12, 20, 18, 12, 20, "#e0c9a0");
      const stone = tex("#a9a79f", 0.06);
      v.cone(7, 20, 2, 7, 2.3, 2.3, stone); v.cone(7, 20, 8, 11, 4.5, 5.5, stone); v.disc(7, 20, 12, 5.5, stone, 4.3); v.disc(7, 20, 11, 4.4, "#4fa8e8");
      v.cone(25, 20, 2, 3, 3.5, 3.5, "#6b4423");
      v.box(24, 19, 4, 26, 21, 22, tex("#fffdf2", 0.03));
      v.box(25, 18, 13, 25, 18, 19, "#c92b36"); v.box(24, 18, 16, 26, 18, 16, "#c92b36");
      v.set(25, 20, 23, "#3a2a1e"); v.set(25, 20, 24, "#ffe27a"); v.set(25, 20, 25, "#ffb43a"); v.set(25, 20, 26, "#ff8a1f");
    },
  },
  live: {
    label: "How We Live",
    note: "The two stone tablets of the Ten Commandments, a big heart and a small one (love God, love your neighbor), a basket of bread to share, and a sprout growing.",
    sky: ["#123f5c", "#6fc3a6"], props: ["commandment tablets", "two hearts", "bread basket", "sprout"],
    build(v) {
      plate(v, "#93c26a", { edge: "#5d8a44" });
      // the two tablets of the Ten Commandments on a stone step, five lines of writing cut into each
      const stone = tex("#c4bfb0", 0.07), cut = "#6c675b";
      v.box(6, 20, 2, 25, 24, 2, tex("#9c978a", 0.06)); v.box(7, 21, 3, 24, 23, 3, tex("#aaa598", 0.06));
      for (const cx of [11, 20]) {
        for (let x = cx - 3; x <= cx + 3; x++) for (let z = 4; z <= 19; z++) if (z <= 15 || Math.hypot(x - cx, z - 15) <= 3.6) v.box(x, 21, z, x, 22, z, stone);
        [5, 4, 5, 3, 5].forEach((n, i) => v.box(cx - 2, 21, 15 - i * 2, cx - 3 + n, 21, 15 - i * 2, cut));
      }
      // love God, love your neighbor: a big heart and a small one, plump in the middle, a glint on the left lobe
      const heart = (cx, y, cz, s) => {
        const R = Math.ceil(s * 1.3), red = tex("#d6252f", 0.07), gx = -Math.round(s * 0.4), gz = Math.round(s * 0.55), inside = (x, z, k) => { const X = x / (s * k), Z = (z + 0.5) / (s * k); return (X * X + Z * Z - 1) ** 3 - X * X * Z ** 3 <= 0; };
        for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) if (inside(x, z, 1)) {
          const plump = inside(x, z, 0.7) ? 1 : 0;
          v.box(cx + x, y - plump, cz + z, cx + x, y + 1 + plump, cz + z, red);
          if ((x === gx && z === gz) || (s > 3 && x === gx - 1 && z === gz - 1)) v.set(cx + x, y - plump, cz + z, "#f9aaa3");
        }
      };
      v.box(7, 12, 2, 9, 14, 2, tex("#c9a24a", 0.05)); heart(8, 13, 7, 4.3);
      heart(15, 8, 5, 2.6);
      // bread to share: a wicker basket with a handle, a white cloth and three loaves
      const wicker = (x, y, z) => shade("#b9803f", (x + y + z) % 2 ? 1 : 0.84), crust = tex("#d99c4c", 0.08);
      v.cone(23, 14, 2, 5, 3.2, 4.2, wicker); v.disc(23, 14, 6, 4.4, "#8f5f2b", 3.3); v.disc(23, 14, 6, 3.2, "#f7f2e4");
      v.ellipsoid(22, 13, 7, 2.4, 1.6, 1.4, crust); v.ellipsoid(25, 15, 7, 1.7, 2.2, 1.3, crust); v.ball(22, 16, 7, 1.5, crust);
      for (const [x, y, z] of [[21, 13, 8], [23, 13, 8], [25, 14, 8], [25, 16, 8], [22, 16, 8]]) v.set(x, y, z, "#a86a2a");
      for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI; v.set(23 + Math.cos(t) * 4.3, 14, 6 + Math.sin(t) * 6, "#8f5f2b"); }
      // a sprout: living the faith is growing
      v.disc(20, 6, 2, 2.1, tex("#6b4a2e", 0.1)); v.set(20, 6, 3, "#5a3d25");
      v.line([20, 6, 3], [20, 6, 8], "#4c9a3f");
      const leaf = tex("#5cb84a", 0.08);
      v.ellipsoid(18, 6, 9, 1.6, 0.8, 1.1, leaf); v.ellipsoid(22, 6, 8, 1.6, 0.8, 1.1, leaf); v.set(19, 6, 8, "#4c9a3f"); v.set(21, 6, 7, "#4c9a3f"); v.set(20, 6, 9, "#7ed05e");
    },
  },
};

/** The checklist slug of a scene. */
export const sceneSlug = (id) => `course-${id}`;
export const SCENE_SLUGS = Object.keys(SCENES).map(sceneSlug);
const idOfSlug = (slug) => String(slug).replace(/^course-/, "");

/** The Drawings checklist group for the scenes (art-content.js lists it). */
export const COURSE_SCENE_ITEMS = Object.entries(SCENES).map(([id, s]) => ({
  slug: sceneSlug(id), label: `Scene: ${s.label}`, size: [32, 32], download: `course:${id}`,
  note: `${s.note} Props only. Download mine, change it in MagicaVoxel and upload it with this name: yours replaces mine on the course page.`,
}));

// Which course gets which scene: by its id, else by words in its id and title.
const BY_ID = { advent: "advent", celebrate: "celebrate", lent: "lent", easter: "easter", prayer: "prayer", angels: "angels", "intro-to-byzantine-rite": "byzantine", "all-about-popes": "popes",
  "catholic-saints-for-boys": "saints-boys", "catholic-saints-for-girls": "saints-girls", "catholic-comics": "comics", believe: "sacraments", live: "live" };
const WORDS = [[/celebrate|feast|liturgical year/, "celebrate"], [/advent/, "advent"], [/christmas|nativity/, "christmas"], [/lent\b|ash wednesday/, "lent"], [/easter|holy week|resurrection|tomb/, "easter"],
  [/pray|rosary|mary|marian/, "prayer"], [/angel/, "angels"], [/byzantine|eastern|iconostasis|liturgy/, "byzantine"], [/pope|papacy|peter/, "popes"],
  [/saint.*(girl|women|sister)|(girl|women|sister).*saint/, "saints-girls"], [/saint.*(boy|men|brother)|(boy|men|brother).*saint/, "saints-boys"], [/saint/, "saints"],
  [/comic/, "comics"], [/sacrament|baptism|eucharist|confession|mass\b/, "sacraments"], [/how we live|commandment|beatitude|virtue|works of mercy/, "live"]];
/** The scene id for a course {id, title}, or null (the page then shows the blurred picture of the first lesson). */
export function sceneIdForCourse(course) {
  if (BY_ID[course?.id]) return BY_ID[course.id];
  const text = `${course?.id ?? ""} ${course?.title ?? ""}`.toLowerCase().replace(/-/g, " ");
  return WORDS.find(([re]) => re.test(text))?.[1] ?? null;
}

/** A .vox palette holds 255 colors: the speckle is rounded to coarser steps until the scene fits. */
function quantize(voxels) {
  const distinct = (vs) => new Set(vs.map((p) => p[3])).size;
  let out = voxels;
  for (let step = 2; distinct(out) > 255 && step < 64; step++) out = voxels.map(([x, y, z, c]) => [x, y, z, toHex(rgb(c).map((v) => Math.round(v / step) * step))]);
  return out;
}

/** The built-in model for a scene id or checklist slug: {size, voxels: [[x, y, z, "#rrggbb"]], sky, props} (or null). */
export function buildScene(idOrSlug) {
  const id = SCENES[idOrSlug] ? idOrSlug : idOfSlug(idOrSlug), s = SCENES[id];
  if (!s) return null;
  const v = new V();
  s.build(v);
  const voxels = v.voxels().filter((p) => typeof p[3] === "string" && /^#[0-9a-f]{6}$/i.test(p[3]));
  const top = Math.max(...voxels.map((p) => p[2])) + 1;
  return { id, size: [LIM, LIM, top], voxels: quantize(voxels), sky: s.sky, props: s.props, label: s.label };
}

/** A .vox file's first frame as a model (his upload). */
export function modelFromVox(vox) {
  const f = vox.frames[0];
  return { size: f.size, voxels: f.voxels.map(([x, y, z, c]) => [x, y, z, vox.palette[c] ?? "#ff00ff"]) };
}

// ───────── his characters in the scenes ─────────
// His own voxel characters (never generated) may stand in a scene. A scene names the character it WANTS (a slug on his
// Drawings checklist, or one he has yet to make) and stand-ins he already has; the first one that exists is used, so
// when he makes the wanted one it simply takes over. Placed where `at` says (x, y of the feet), standing on the table-top.
// If he uploads a whole scene, his scene wins as it is (no characters are added to it).
export const SCENE_PEOPLE = {
  celebrate: [{ want: "child-idle", fallback: [], at: [13, 6], note: "A child celebrating the feasts of the Church year." }, { want: "child-girl-idle", fallback: [], at: [20, 6] }],
  christmas: [{ want: "child-idle", fallback: [], at: [9, 9], note: "A child by the gifts." }, { want: "child-girl-idle", fallback: [], at: [22, 10] }],
  lent: [{ want: "penitent-kneel", fallback: ["man-kneel"], at: [10, 11], note: "Someone kneeling at the foot of the cross." }],
  easter: [{ want: "mary-magdalene-idle", fallback: ["woman-idle"], at: [11, 6], note: "Mary Magdalene, early on Easter morning, near the tomb." }],
  prayer: [{ want: "child-girl-kneel", fallback: ["child-kneel"], at: [8, 8], note: "A child kneeling at the rosary." }],
  byzantine: [{ want: "east-priest-idle", fallback: ["priest-idle"], at: [16, 6], note: "The priest by the church door." }],
  popes: [{ want: "pope-idle", fallback: ["priest-idle"], at: [16, 5], note: "A pope in white, in front of the keys." }],
  "saints-boys": [{ want: "saint-george-idle", fallback: ["child-idle"], at: [12, 5], note: "A saint boys know, beside the shield." }],
  "saints-girls": [{ want: "saint-therese-idle", fallback: ["child-girl-idle"], at: [16, 4], note: "A saint girls know, among the roses." }],
  saints: [{ want: "saint-francis-idle", fallback: ["man-idle"], at: [16, 4], note: "A saint by the chapel path." }],
  sacraments: [{ want: "priest-idle", fallback: [], at: [16, 5], note: "The priest by the chalice." }],
};
// His marker colors (the same as Candle Rack's looks.js) become ordinary clothes, hair and skin here.
const MARK_COLORS = { "#255359": "#4a2f1c", "#0066ff": "#2a3a6a", "#0b346e": "#2a3a6a", "#cccc99": "#e8b98a", "#fad689": "#f0c89a", "#ffcc99": "#4f7fd0", "#ff9966": "#b8508a", "#ff9999": "#6b4423", "#ffcccc": "#3a2a22", "#ff77a8": "#e8e8f0", "#ffcc66": "#e0b040" };
/** A character's first frame as voxels standing at `at` on the table-top (z = 2), centered on its feet. */
function placeCharacter(vox, at) {
  const vs = vox.frames[0].voxels;
  if (!vs.length) return [];
  const lo = [0, 1, 2].map((i) => Math.min(...vs.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...vs.map((p) => p[i])));
  const ox = Math.round(at[0] - (lo[0] + hi[0]) / 2), oy = Math.round(at[1] - (lo[1] + hi[1]) / 2), oz = 2 - lo[2];
  return vs.map(([x, y, z, c]) => { const hex = (vox.palette[c] ?? "#ff00ff").toLowerCase(); return [x + ox, y + oy, z + oz, MARK_COLORS[hex] ?? hex]; });
}

/**
 * The model for a scene: his uploaded .vox with the same slug if there is one (his wins, as he made it), else the built-in
 * props with his characters standing in (SCENE_PEOPLE).
 * `get(path, "json" | "bytes")` fetches from angelio.org ("/api/art" → the list, "/api/art/vox?slug=…" → the file);
 * any failure keeps what can be shown. Returns {model, source: "his" | "built-in", id, people: [{want, used}]}.
 */
export async function loadScene(id, get) {
  const base = buildScene(id);
  if (!base) return null;
  const slug = sceneSlug(base.id);
  let art = null;
  try { art = await get("/api/art", "json"); } catch { /* built-in props only */ }
  const entry = art?.voxels?.[slug];
  if (entry) {
    try {
      const bytes = await get(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(entry.saved ?? "")}`, "bytes");
      return { model: { ...base, ...modelFromVox(readVox(bytes)) }, source: "his", id: base.id, people: [] };
    } catch { /* fall through to the built-in one */ }
  }
  const voxels = [...base.voxels], people = [];
  for (const p of SCENE_PEOPLE[base.id] ?? []) {
    const used = [p.want, ...p.fallback].find((s) => art?.voxels?.[s]);
    people.push({ want: p.want, used: used ?? null });
    if (!used) continue;
    try {
      const bytes = await get(`/api/art/vox?slug=${encodeURIComponent(used)}&v=${encodeURIComponent(art.voxels[used].saved ?? "")}`, "bytes");
      voxels.push(...placeCharacter(readVox(bytes), p.at));
    } catch { /* that one stays out */ }
  }
  const top = Math.max(base.size[2], ...voxels.map((v) => v[2] + 1));
  return { model: { ...base, voxels, size: [LIM, LIM, top] }, source: "built-in", id: base.id, people };
}
