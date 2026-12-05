// Copy of hub/public/js/belfry.js — verified by test/copies.test.js.
// Bell Tower's voxel towers: the Stone spire, the Clock tower, the Eastern belfry and the Night tower, with the town at
// their foot, the bells, the doves and the wooden board. All props, made in code; the ringers are always his drawings.
// Pure (no three.js, no page): the game (apps/belltower tower.js) turns it into a 3D scene, the Drawings page into
// .vox downloads, and the tests try every screen size. Voxels: x right, y up, z toward the viewer; the tower's front
// face is z = -1, the town stands in front of it (z > 0) and behind it (z < -td).

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hexN = (s) => parseInt(String(s).slice(1), 16);
export const hexS = (c) => `#${(c & 0xffffff).toString(16).padStart(6, "0")}`;
export function shadeN(c, f) {
  const r = clamp(Math.round(((c >> 16) & 255) * f), 0, 255), g = clamp(Math.round(((c >> 8) & 255) * f), 0, 255), b = clamp(Math.round((c & 255) * f), 0, 255);
  return (r << 16) | (g << 8) | b;
}
export function mixN(a, b, t) {
  const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
export function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function interp(p, t) {
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [t0, v0] = p[i - 1], [t1, v1] = p[i]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); }
  return p[p.length - 1][1];
}

/** A box of voxels: -1 is empty, anything else a color (0xRRGGBB). */
export class Grid {
  constructor(x0, x1, y0, y1, z0, z1) {
    Object.assign(this, { x0, x1, y0, y1, z0, z1 });
    this.nx = x1 - x0 + 1; this.ny = y1 - y0 + 1; this.nz = z1 - z0 + 1;
    this.c = new Int32Array(this.nx * this.ny * this.nz).fill(-1);
  }
  idx(x, y, z) {
    if (x < this.x0 || x > this.x1 || y < this.y0 || y > this.y1 || z < this.z0 || z > this.z1) return -1;
    return ((y - this.y0) * this.nz + (z - this.z0)) * this.nx + (x - this.x0);
  }
  get(x, y, z) { const i = this.idx(x, y, z); return i < 0 ? -1 : this.c[i]; }
  set(x, y, z, c) { const i = this.idx(x, y, z); if (i >= 0) this.c[i] = c; }
  box(xa, xb, ya, yb, za, zb, c) {
    for (let y = ya; y <= yb; y++) for (let z = za; z <= zb; z++) for (let x = xa; x <= xb; x++) this.set(x, y, z, typeof c === "function" ? c(x, y, z) : c);
  }
}

// The faces a mesh shows, with their baked light (no lamps in the scene: flat colors, like the other voxel games).
const FACES = [
  { s: 0.74, v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] }, // +x
  { s: 0.8, v: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] }, // -x
  { s: 1.0, v: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] }, // +y
  { s: 0.52, v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] }, // -y
  { s: 0.87, v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, // +z
  { s: 0.6, v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }, // -z
];
const TRI = [0, 1, 2, 0, 2, 3];
/** The faces of a grid nothing covers, as triangles: { pos, col } (Float32Arrays, 3 per vertex). `other` (same bounds) hides faces too. */
export function meshGrid(g, other = null, scale = 1) {
  const { nx, ny, nz, c } = g, oc = other ? other.c : null, sy = nx * nz;
  const full = (i) => c[i] >= 0 || (oc !== null && oc[i] >= 0);
  const open = (i, lx, ly, lz, f) =>
    f === 0 ? lx + 1 >= nx || !full(i + 1) : f === 1 ? lx === 0 || !full(i - 1) : f === 2 ? ly + 1 >= ny || !full(i + sy)
      : f === 3 ? ly === 0 || !full(i - sy) : f === 4 ? lz + 1 >= nz || !full(i + nx) : lz === 0 || !full(i - nx);
  let count = 0;
  for (let ly = 0, i = 0; ly < ny; ly++) for (let lz = 0; lz < nz; lz++) for (let lx = 0; lx < nx; lx++, i++) {
    if (c[i] < 0) continue;
    for (let f = 0; f < 6; f++) if (open(i, lx, ly, lz, f)) count++;
  }
  const pos = new Float32Array(count * 18), col = new Float32Array(count * 18);
  let k = 0;
  for (let ly = 0, i = 0; ly < ny; ly++) for (let lz = 0; lz < nz; lz++) for (let lx = 0; lx < nx; lx++, i++) {
    const v = c[i];
    if (v < 0) continue;
    const r = ((v >> 16) & 255) / 255, gg = ((v >> 8) & 255) / 255, b = (v & 255) / 255, x = g.x0 + lx, y = g.y0 + ly, z = g.z0 + lz;
    for (let f = 0; f < 6; f++) {
      if (!open(i, lx, ly, lz, f)) continue;
      const F = FACES[f];
      for (const t of TRI) {
        const q = F.v[t];
        pos[k] = (x + q[0]) * scale; pos[k + 1] = (y + q[1]) * scale; pos[k + 2] = (z + q[2]) * scale;
        col[k] = r * F.s; col[k + 1] = gg * F.s; col[k + 2] = b * F.s;
        k += 3;
      }
    }
  }
  return { pos, col };
}

const CLOUDS = "radial-gradient(70px 20px at 20% 26%,rgb(255 255 255 / .9),transparent 70%),radial-gradient(90px 24px at 78% 16%,rgb(255 255 255 / .85),transparent 70%),radial-gradient(60px 16px at 60% 40%,rgb(255 255 255 / .6),transparent 70%),";
const STARS = [[8, 10], [18, 28], [27, 8], [36, 20], [48, 6], [58, 24], [66, 12], [88, 30], [92, 8], [14, 44], [80, 46], [42, 38], [70, 36], [5, 56], [95, 58]]
  .map(([x, y], i) => `radial-gradient(${i % 3 ? 1.2 : 1.8}px ${i % 3 ? 1.2 : 1.8}px at ${x}% ${y}%,#fff 60%,transparent 100%)`).join(",");

/** The four towers. Windows: `unlit` until people come to church, then `lit`. */
export const TOWERS = {
  spire: {
    id: "spire", name: "Stone spire", sky: CLOUDS + "linear-gradient(#78b7e6,#bfe0f5 60%,#e6f3fa)", ground: "#79a259",
    wall: "stone", wallC: "#a7a294", trimC: "#cbc4b4", inside: "#3a2d22", belfryIn: "#2b2420", beam: "#6b4a2b", ledgeC: "#d3ccbc",
    roof: "spire", roofRows: [19, 12], roofC: "#566683", roofC2: "#48566f", gold: "#e8b93c", opening: "pointed", quoins: true,
    fill: [0.94, 0.56], pitch: 0.2, yaw: 0, haze: "#bfe0f5", rope: "#d8bf8c", ringer: "left", unlit: "#3f6079", lit: "#ffd27a",
    town: { walls: ["#efe3c8", "#e5d1aa", "#f4ecda", "#dac7a0"], roofs: ["#b5533c", "#a3462f", "#c0623f"], trees: true },
  },
  clock: {
    id: "clock", name: "Clock tower", sky: CLOUDS + "linear-gradient(#8cc3ea,#cfe5f2 55%,#fbe0b6)", ground: "#86a85e",
    wall: "brick", wallC: "#a44f3a", trimC: "#e8dec8", inside: "#30261f", beam: "#6b4a2b", ledgeC: "#ece3cf",
    roof: "pyramid", roofC: "#5ba690", roofC2: "#4b927d", gold: "#e8b93c", bells: "window", quoins: true,
    fill: [0.94, 0.56], pitch: 0.2, yaw: 0, haze: "#d9ebf3", rope: "#d8bf8c", ringer: "left", unlit: "#3f6079", lit: "#ffd27a",
    town: { walls: ["#f4efe2", "#eadfc7", "#f7f2e8"], roofs: ["#4f6d8f", "#5b7ea3", "#46627f"], trees: true },
  },
  eastern: {
    id: "eastern", name: "Eastern belfry", sky: "linear-gradient(#5f66b0,#b77bb0 45%,#f19d6a 80%,#f7c48c)", ground: "#9a8f6a",
    wall: "plaster", wallC: "#f1ece1", trimC: "#4b7cc0", inside: "#3a3150", belfryIn: "#2f2840", beam: "#6b4a2b", ledgeC: "#e9e2d4",
    roof: "onion", roofRows: [19, 12], roofC: "#2f6fb5", roofC2: "#2a62a1", hipC: "#5679ad", gold: "#f0c24a", opening: "round", quoins: false,
    fill: [0.94, 0.56], pitch: 0.2, yaw: 0, haze: "#e7a888", rope: "#d8bf8c", ringer: "center", unlit: "#41507a", lit: "#ffd27a",
    town: { walls: ["#f3d1a8", "#cfe3c4", "#f6e7a6", "#d8cdee"], roofs: ["#8a5a44", "#5a8f6a", "#7a6a9a"], domes: true },
  },
  night: {
    id: "night", name: "Night tower", ground: "#3a4a3a",
    sky: "radial-gradient(circle at 80% 12%,#fff6d6 0 18px,rgb(255 246 214 / .25) 22px,transparent 46px)," + STARS + ",linear-gradient(#0b1230,#1d2752 60%,#2f3a66)",
    wall: "sandstone", wallC: "#bba07a", trimC: "#d6c09a", inside: "#7a4a20", belfryIn: "#5a3818", beam: "#4a301a", ledgeC: "#d9c6a3",
    roof: "gable", roofC: "#6e4136", roofC2: "#603830", gold: "#f0c24a", opening: "wide", quoins: true, night: true,
    fill: [0.86, 0.5], pitch: 0, yaw: 0.42, haze: "#2a3460", rope: "#cdb07a", ringer: "left", unlit: "#2a3156", lit: "#ffcf6b",
    town: { walls: ["#7a8098", "#6c7290", "#8a8ea6"], roofs: ["#4a4260", "#55486a"], trees: true },
  },
};
export const TOWER_IDS = Object.keys(TOWERS);

/** Which tower a floor rings in: the Clock tower for the Carillon, the Eastern belfry for the Eastern floor, the Night
 * tower at Christmas and in the evening (7 pm to 6 am on the player's clock), the Stone spire the rest of the time. */
export function towerFor(floorId, { christmas = false, hour = 12 } = {}) {
  if (floorId === "carillon") return "clock";
  if (floorId === "eastern") return "eastern";
  return christmas || hour >= 19 || hour < 6 ? "night" : "spire";
}

/**
 * The screen in voxels, bottom to top: the town, the window's ledge, the ringer (upright phones; sideways the ringer
 * stands on a balcony beside the tower), the rope grips, the lanes, then the bells (in the window for the Clock tower,
 * with a clock above) or a wall and the belfry, then the roof and room for the score at the top. Upright, a voxel is
 * about 6 px whatever the phone, so taller phones get longer lanes; the tower is never wider than 64 voxels.
 */
export function layout(take, W, H, { topV = 0 } = {}) {
  const sideways = W > H, aspect = W / H;
  const P = take.pitch || 0, Y = take.yaw || 0;
  const cosP = Math.cos(P), sinP = Math.sin(P), cosY = Math.cos(Y), sinY = Math.sin(Y);
  const inWin = take.bells === "window";
  const b = sideways
    ? { town: 5, ledge: 1, ringer: 0, grips: 6, wall: 1, belfry: 11, roof: 9, top: 1, zone: 9, clock: 6 }
    : { town: 11, ledge: 2, ringer: 9, grips: 8, wall: 2, belfry: 14, roof: 15, top: 8 + topV, zone: 11, clock: 9 };
  if (take.roofRows) b.roof = take.roofRows[sideways ? 1 : 0];
  const Hv = sideways ? clamp(Math.round(H / 6.4), 54, 84) : clamp(Math.round(H / 6), 100, 160);
  const upper = inWin ? b.zone + b.clock : b.wall + b.belfry;
  const rest = () => Hv - (b.town + b.ledge + b.ringer + b.grips + upper + b.roof + b.top);
  // A short phone keeps its lanes tall enough to read: the roof gives up rows first (down to 10; the onion dome 15).
  if (!sideways) b.roof -= clamp(34 - rest(), 0, Math.max(0, b.roof - (take.roof === "onion" ? 15 : 10)));
  const lanes = rest();
  const td = sideways ? 10 : 12;
  const Fh = Hv * cosP, Fw = Fh * aspect;
  let tw = Math.floor((Math.min(Fw * take.fill[sideways ? 1 : 0], sideways ? 84 : 64) - td * sinY) / cosY);
  tw -= tw % 2;
  const half = tw / 2, side = 3;
  const y = {};
  let at = b.town;
  y.ledge = [at, (at += b.ledge)];
  y.ringer = [at, (at += b.ringer)];
  y.grips = [at, (at += b.grips)];
  y.lanes = [at, (at += lanes)];
  if (inWin) { y.zone = [at, (at += b.zone)]; y.win = [y.ringer[0], at]; y.clock = [at, (at += b.clock)]; }
  else { y.win = [y.ringer[0], at]; at += b.wall; y.belfry = [at, (at += b.belfry)]; }
  y.roof = [at, Hv - b.top];
  const left = -Fw / 2 + (td * sinY) / 2, bottom = -3 * sinP;
  // Sideways, the ringer steps out onto a little balcony left of the tower.
  const balcony = sideways ? { x0: -half - clamp(Math.floor(-half - left / cosY - 3), 8, 16), x1: -half } : null;
  return {
    take, sideways, aspect, W, H, Hv, Fw, Fh, P, Y, cosP, sinP, cosY, sinY, td, tw, half, rd: inWin ? 6 : 3, lanes,
    win: { x0: -half + side, x1: half - side, y0: y.win[0], y1: y.win[1] }, y, town: b.town, balcony,
    left, right: left + Fw, bottom, top: bottom + Fh,
  };
}
/** A world point to screen pixels (the camera looks straight on, tipped down a little or turned a little to the side). */
export function proj(L, x, y, z) {
  const cx = x * L.cosY - z * L.sinY;
  const cy = y * L.cosP - x * L.sinY * L.sinP - z * L.cosY * L.sinP;
  return [((cx - L.left) / L.Fw) * L.W, ((L.top - cy) / L.Fh) * L.H];
}
/** Where the page's overlays go, in screen pixels: the lanes, the rope grips, and the ringer's spot. */
export function overlayRects(L) {
  const P = (x, y, z) => proj(L, x, y, z);
  const [lx0, ly0] = P(L.win.x0, L.y.lanes[1], 0), [lx1, ly1] = P(L.win.x1, L.y.lanes[0], 0);
  const [, gy0] = P(0, L.y.grips[1], 0), [, gy1] = P(0, L.y.grips[0], 0);
  const lanes = { x: lx0, y: ly0, w: lx1 - lx0, h: ly1 - ly0 }, grips = { x: lx0, y: gy0, w: lx1 - lx0, h: gy1 - gy0 };
  let ringer, bubble;
  if (L.balcony) {
    const [bx0] = P(L.balcony.x0, 0, 1), [bx1] = P(L.balcony.x1, 0, 1), [, by] = P(0, L.y.ledge[1], 1);
    const h = clamp(grips.h * 1.5, 30, by - 70), w = h * 0.8, x = Math.max(4, (bx0 + bx1) / 2 - w / 2);
    ringer = { x, y: by - h, w, h };
    const bw = clamp(lx0 - 14, 96, 230);
    bubble = { x: Math.max(4, Math.min(x - 6, lx0 - 8 - bw)), bottom: by - h - 8, w: bw, up: true };
  } else {
    const [, ry0] = P(0, L.y.ringer[1], 0), [, ry1] = P(0, L.y.ringer[0], 1);
    const h = Math.max(24, ry1 - ry0 - 2), w = h * 0.8;
    const x = L.take.ringer === "center" ? (lx0 + lx1) / 2 - w / 2 : lx0 + 6;
    ringer = { x, y: ry1 - h, w, h };
    const bx = x + w + 10;
    bubble = { x: bx, y: ry0 + 2, w: Math.max(60, lx1 - 6 - bx), h: ry1 - ry0 - 6, up: false };
  }
  return { lanes, grips, ringer, bubble };
}

function wallTex(T, base, x, y, z) {
  const u = x + z;
  switch (T.wall) {
    case "stone": {
      const row = Math.floor(y / 2), bx = Math.floor((u + (row % 2) * 2) / 4);
      let f = 0.88 + hash3(bx, row, 1) * 0.2;
      if (y % 2 === 0) f *= 0.95;
      return shadeN(base, f + hash3(x, y, z) * 0.04);
    }
    case "brick": return shadeN(base, 0.85 + hash3(Math.floor((u + (y % 2)) / 2), y, 2) * 0.26);
    case "plaster": return shadeN(base, 0.95 + hash3(x, y, z) * 0.06);
    default: {
      const row = Math.floor(y / 3), bx = Math.floor((u + (row % 2) * 3) / 6);
      let f = 0.88 + hash3(bx, row, 3) * 0.16;
      if (y % 3 === 0) f *= 0.92;
      return shadeN(base, f + hash3(x, y, z) * 0.03);
    }
  }
}

// The belfry's openings: one arch per bell (pointed or round), or one wide opening (the Night tower).
function openingFn(L, n, oy0, oyTop) {
  const T = L.take, { x0, x1 } = L.win, lw = (x1 - x0) / n;
  if (T.opening === "wide" || n < 2 && T.opening !== "round") {
    const rise = Math.min(L.sideways ? 2 : 3, Math.floor((oyTop - oy0) / 3)), ys = oyTop - rise, mid = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    return { spring: ys, fn: (x, y) => {
      const cx = x + 0.5, cy = y + 0.5;
      if (cx < x0 || cx > x1) return false;
      if (cy < ys) return true;
      const u = (cx - mid) / hw, v = (cy - ys) / rise;
      return u * u + v * v <= 1;
    } };
  }
  const bayW = lw - 1, rise = clamp(Math.ceil(bayW * 0.5), 1, L.sideways ? 2 : 3), ys = oyTop - rise;
  return { spring: ys, fn: (x, y) => {
    const cx = x + 0.5, cy = y + 0.5;
    if (cx <= x0 || cx >= x1) return false;
    const i = Math.floor((cx - x0) / lw), l = x0 + lw * i, r = l + lw;
    if (cx < l + 0.5 || cx > r - 0.5) return false;
    if (cy < ys) return true;
    const u = Math.abs(cx - (l + r) / 2) / (bayW / 2), v = (cy - ys) / rise;
    return T.opening === "round" ? u * u + v * v <= 1 : (u + 1) ** 2 + 3 * v * v <= 4;
  } };
}

/** Bell widths in voxels, the biggest (lowest) on the left. */
export function sizeBells(n, lw, hAvail, wMax) {
  const top = Math.min(lw - 1.1, wMax, (hAvail - 1.3) / 1.1);
  return Array.from({ length: n }, (_, i) => Math.max(2, Math.floor(top * (n > 1 ? 1 - 0.28 * (i / (n - 1)) : 1) * 2) / 2));
}
const bellSubW = (w) => Math.max(4, Math.round(w * 2));
const bellSubH = (w) => Math.round(bellSubW(w) * 0.95);
/** A bell's height in voxels: canopy, body and clapper. */
export const bellHeight = (w) => (bellSubH(w) + 2) / 2;

export const BAND = 0xff00ff; // a bell's band: painted this color, it takes each bell's note color in the game
const BELL_PROFILE = [[0, 0.34], [0.08, 0.5], [0.2, 0.56], [0.45, 0.58], [0.68, 0.66], [0.84, 0.82], [0.94, 1], [1, 1.02]];
/** A bell w voxels wide, in half-size voxels (show it at scale 0.5). The top of its canopy is at y = 1; it hangs from y = 0. */
export function bellGrid(w, band = BAND) {
  const W = bellSubW(w), H = bellSubH(w), R = W / 2, cr = Math.ceil(R);
  const g = new Grid(-cr - 1, cr + 1, -H - 2, 1, -cr - 1, cr + 1);
  const bronze = 0xb8862f, hi = 0xdcb059, lip = 0x8a6322;
  for (let j = 0; j < H; j++) {
    const t = (j + 0.5) / H, r = R * interp(BELL_PROFILE, t), isBand = t > 0.5 && t < 0.66;
    for (let z = -cr; z < cr; z++) for (let x = -cr; x < cr; x++) {
      if ((x + 0.5) ** 2 + (z + 0.5) ** 2 > r * r) continue;
      if (isBand) { g.set(x, -1 - j, z, band); continue; }
      const c = t < 0.14 ? hi : t > 0.92 ? lip : bronze;
      g.set(x, -1 - j, z, shadeN(c, 0.92 + hash3(x, j, z) * 0.12 + (x < 0 ? 0.06 : 0)));
    }
  }
  g.box(-1, 0, 0, 0, -1, 0, 0x6b5a3a);
  g.box(-1, 0, -H - 1, -H - 1, -1, 0, 0x3b3530);
  return g;
}

/** A dove in half-size voxels, facing +x: its body and two wings (the game flaps them). */
export function doveGrids() {
  const body = new Grid(-6, 5, 0, 4, -1, 0), wingL = new Grid(-3, 2, 0, 0, 1, 6), wingR = new Grid(-3, 2, 0, 0, -7, -2);
  const white = 0xf3f3ed;
  body.box(-3, 2, 0, 2, -1, 0, white);
  body.box(2, 3, 2, 3, -1, 0, white);
  body.box(4, 4, 2, 2, -1, 0, 0xf0a030);
  body.set(3, 3, 0, 0x222222);
  body.box(-5, -4, 1, 2, -1, 0, 0xd9d9d1);
  wingL.box(-2, 1, 0, 0, 1, 4, 0xe8e8e0); wingL.box(-2, -1, 0, 0, 5, 5, 0xcfcfc7);
  wingR.box(-2, 1, 0, 0, -5, -2, 0xe8e8e0); wingR.box(-2, -1, 0, 0, -6, -6, 0xcfcfc7);
  return { body, wingL, wingR };
}

/** The Eastern floor's wooden board (a semantron) w voxels long, hung from two cords; it hangs from y = 0. */
export function boardGrid(w) {
  const L = Math.max(6, Math.round(w)), hl = Math.floor(L / 2), g = new Grid(-hl - 1, hl + 1, -6, 0, -2, 1);
  for (const x of [-hl + 1, hl - 2]) for (let y = -3; y <= 0; y++) g.set(x, y, 0, 0xcdb07a);
  for (let x = -hl; x < hl; x++) for (let y = -5; y <= -4; y++) for (let z = -1; z <= 0; z++) {
    const end = x === -hl || x === hl - 1;
    g.set(x, y, z, shadeN(end ? 0x7a4c24 : 0x9c6a36, 0.92 + hash3(Math.floor((x + 40) / 3), y, z) * 0.14));
  }
  g.set(0, -4, 1, 0x5a3a1a); // where the mallet strikes
  return g;
}

/**
 * The tower, its town and the belfry for n bells (or the wooden board): { g, lights, bells, ropes, launch, houses }.
 * `lights` holds the windows that light up as people come (their color's low byte is their group, 1 to 20).
 * Options: season (a hex color: the cloth hung over the ledge), town: false (the tower alone), houses: false (leave
 * the houses out and only list their spots, for his own house to stand in).
 */
export function buildScene(L, n, { board = false, season = null, town = true, houses: drawHouses = true } = {}) {
  const T = L.take, night = !!T.night, sw = L.sideways;
  n = Math.max(1, n || 1);
  const { half, td, win, y: Y } = L;
  const dim = night ? (c) => (Math.round(((c >> 16) & 255) * 0.5) << 16) | (Math.round(((c >> 8) & 255) * 0.56) << 8) | Math.round((c & 255) * 0.78) : (c) => c;
  const pad = 22;
  const xs0 = Math.floor(L.left / L.cosY) - pad, xs1 = Math.ceil(L.right / L.cosY) + pad;
  const g = new Grid(xs0, xs1, -1, L.Hv + 6, -34, 16);
  const lights = new Grid(xs0, xs1, -1, L.Hv + 6, -34, 16);
  let nWin = 0;
  const lamp = (x, y, z, group = null) => { g.set(x, y, z, -1); lights.set(x, y, z, 0xff0000 | (1 + (group ?? Math.floor(hash3(nWin++, 5, 7) * 20)))); };
  const put = (x, y, z, c) => g.set(x, y, z, dim(c));
  const raw = (x, y, z, c) => g.set(x, y, z, c);
  const wallC = hexN(T.wallC), trimC = hexN(T.trimC), inC = hexN(T.inside), beamC = hexN(T.beam);
  const wall = (x, y, z) => wallTex(T, wallC, x, y, z);
  const trim = (x, y, z) => shadeN(trimC, 0.95 + hash3(x, y, z) * 0.1);
  const tanP = Math.tan(L.P), tanY = Math.tan(L.Y);
  const rnd = rng(T.id.charCodeAt(0) * 7919 + T.id.length * 31 + (sw ? 13 : 0));

  if (town) {
    const groundC = hexN(T.ground);
    g.box(xs0, xs1, -1, -1, -34, 16, (x, y, z) => dim(shadeN(groundC, 0.9 + hash3(x, 7, z) * 0.16)));
  }

  // the tower
  const bodyTop = Y.roof[0] - 1;
  for (let y = 0; y <= bodyTop; y++) for (let z = -td; z <= -1; z++) for (let x = -half; x < half; x++) put(x, y, z, wall(x, y, z));
  if (T.quoins) for (let y = 0; y <= bodyTop; y++) {
    const w = Math.floor(y / 2) % 2 === 0 ? 2 : 1;
    for (let k = 0; k < w; k++) for (const x of [-half + k, half - 1 - k]) put(x, y, -1, trim(x, y, -1));
    for (let k = 0; k < 3 - w; k++) put(half - 1, y, -1 - k, trim(half, y, k));
  }
  const course = (y) => { for (let z = -td - 1; z <= 0; z++) for (let x = -half - 1; x <= half; x++) put(x, y, z, trim(x, y, z)); };

  // the door at its foot
  const doorH = sw ? 3 : 6;
  for (let y = 0; y < doorH; y++) for (let x = -2; x <= 1; x++) if (y < doorH - 1 || (x >= -1 && x <= 0)) put(x, y, -1, shadeN(0x4a3020, 0.9 + hash3(x, y, 5) * 0.15));

  // the game's window: lanes, grips and the ringer are drawn over it by the page
  for (let y = win.y0; y <= win.y1; y++) { put(win.x0 - 1, y, -1, trim(win.x0 - 1, y, -1)); put(win.x1, y, -1, trim(win.x1, y, -1)); }
  for (let x = win.x0 - 1; x <= win.x1; x++) put(x, win.y1, -1, trim(x, win.y1, -1));
  g.box(win.x0, win.x1 - 1, win.y0, win.y1 - 1, -L.rd, -1, -1);
  const inside = (x, y) => shadeN(inC, 0.9 + (Math.floor((x + 100) / 2) % 2) * 0.1 + hash3(x, y, 9) * 0.05);
  for (let y = win.y0; y < win.y1; y++) for (let x = win.x0; x < win.x1; x++) (night ? raw : put)(x, y, -L.rd - 1, inside(x, y));
  const ledgeC = hexN(T.ledgeC);
  for (let y = Y.ledge[0]; y < Y.ledge[1]; y++) for (let z = -L.rd; z <= 1; z++) for (let x = win.x0 - 2; x <= win.x1 + 1; x++) put(x, y, z, shadeN(ledgeC, 0.93 + hash3(x, y, z) * 0.1));
  for (let x = win.x0; x < win.x1; x += 4) for (let z = -1; z <= 0; z++) put(x, Y.ledge[0] - 1, z, trim(x, 0, z));
  if (L.balcony) {
    const B = L.balcony, by = Y.ledge[1] - 1;
    for (let x = B.x0; x < B.x1; x++) for (let z = -3; z <= 1; z++) put(x, by, z, shadeN(ledgeC, 0.9 + hash3(x, by, z) * 0.1));
    for (let x = B.x0 + 1; x < B.x1; x += 3) { put(x, by - 1, 0, trim(x, 0, 0)); put(x, by - 1, -1, trim(x, 0, -1)); }
    for (let x = B.x0; x < B.x1; x += 2) put(x, by + 1, 1, trim(x, 1, 1));
    for (let x = B.x0; x < B.x1; x++) put(x, by + 2, 1, trim(x, 2, 1));
    for (let z = -3; z <= 1; z++) { put(B.x0, by + 1, z, trim(B.x0, 1, z)); put(B.x0, by + 2, z, trim(B.x0, 2, z)); }
  }
  if (season) {
    // the season's cloth, hung over the front of the ledge, with a gold fringe
    const sc = hexN(season), gold = hexN(T.gold), cw = Math.min(win.x1 - win.x0 - 4, sw ? 14 : 18), c0 = -Math.floor(cw / 2);
    for (let x = c0; x < c0 + cw; x++) {
      for (let y = Y.ledge[0] - 1; y < Y.ledge[1]; y++) put(x, y, 2, shadeN(sc, 0.92 + hash3(x, y, 4) * 0.1));
      if ((x - c0) % 2 === 0) put(x, Y.ledge[0] - 2, 2, gold);
    }
  }

  const lw = (win.x1 - win.x0) / n;
  const bells = [], ropes = [];
  let launch;
  const hangBells = (beamY, bz, hAvail, wMax) => {
    if (board) {
      const x = (win.x0 + win.x1) / 2 + bz * tanY;
      bells.push({ i: 0, x, y: beamY, z: bz, w: Math.min(win.x1 - win.x0 - 4, 16), board: true });
      return;
    }
    const widths = sizeBells(n, lw, hAvail, wMax);
    for (let i = 0; i < n; i++) {
      const x = win.x0 + lw * (i + 0.5) + bz * tanY;
      bells.push({ i, x, y: beamY, z: bz, w: widths[i] });
      ropes.push({ i, x, z: bz, y1: beamY - bellHeight(widths[i]) + 0.4 });
    }
  };

  if (Y.zone) {
    // the Clock tower: the bells hang from a beam at the top of the window, each over its own lane
    const bz = -3.5, shift = Math.round(-bz * tanP), beamY = Y.zone[1] - 1 - shift;
    for (let x = win.x0; x < win.x1; x++) for (const z of [-4, -3]) put(x, beamY, z, shadeN(beamC, 0.92 + hash3(x, 1, z) * 0.12));
    hangBells(beamY, bz, beamY - Y.zone[0], 6.5);
    for (const r of ropes) r.y0 = Y.zone[0] - shift;
    // and a clock above the window, showing the hour it is
    course(Y.clock[0]);
    const cy = (Y.clock[0] + 1 + Y.clock[1]) / 2, rc = Math.min((Y.clock[1] - Y.clock[0] - 1) / 2 - 0.3, 5.5);
    for (let y = Y.clock[0] + 1; y < Y.clock[1]; y++) for (let x = -7; x <= 6; x++) {
      const dd = Math.hypot(x + 0.5, y + 0.5 - cy);
      if (dd <= rc) put(x, y, 0, dd > rc - 1 ? hexN(T.gold) : 0xf4efe2);
    }
    const hand = (ang, len) => { for (let t = 0; t <= len; t += 0.4) put(Math.floor(Math.cos(ang) * t), Math.floor(cy + Math.sin(ang) * t), 0, 0x2b2622); };
    hand(Math.PI / 2, rc - 1.2); hand((Math.PI * 5) / 6, rc * 0.55);
    launch = { x: 0, y: Y.clock[1], z: 2 };
  } else {
    // the open belfry under the roof
    const [b0, b1] = Y.belfry;
    course(b0);
    const cx0 = -half + 2, cx1 = half - 3, cz0 = -td + 2, cz1 = -1, oy0 = b0 + 1, oyTop = b1 - 1;
    g.box(cx0, cx1, oy0, oyTop - 1, cz0, cz1, -1);
    const bIn = hexN(T.belfryIn || T.inside);
    const belIn = (x, y, z) => shadeN(bIn, 0.9 + hash3(x, y, z) * 0.12);
    const rawOrPut = night ? raw : put;
    for (let y = oy0; y < oyTop; y++) {
      for (let x = cx0; x <= cx1; x++) rawOrPut(x, y, cz0 - 1, belIn(x, y, cz0));
      for (let z = cz0; z <= cz1; z++) { rawOrPut(cx0 - 1, y, z, belIn(cx0, y, z)); rawOrPut(cx1 + 1, y, z, belIn(cx1, y, z)); }
    }
    for (let x = cx0; x <= cx1; x++) for (let z = cz0; z <= cz1; z++) rawOrPut(x, b0, z, dim(shadeN(beamC, 1.1 + hash3(x, 2, z) * 0.15)));
    const op = openingFn(L, board ? 1 : n, oy0, oyTop);
    for (let y = oy0; y < oyTop; y++) for (let x = cx0; x <= cx1; x++) if (!op.fn(x, y)) for (let z = -2; z <= -1; z++) put(x, y, z, wall(x, y, z));
    const bz = -Math.round(td / 2), shift = Math.round(-bz * tanP), beamY = op.spring - shift;
    for (let x = cx0; x <= cx1; x++) for (const z of [bz - 1, bz]) put(x, beamY, z, shadeN(beamC, 0.92 + hash3(x, 3, z) * 0.12));
    hangBells(beamY, bz, beamY - oy0, Math.min(2 * (td / 2 - 2), sw ? 7 : 9));
    for (const r of ropes) r.y0 = oy0;
    launch = { x: 0, y: b1, z: 2 };
  }

  // the roof
  const y0 = Y.roof[0], topY = Y.roof[1] - Math.round((td / 2) * tanP);
  const roofA = hexN(T.roofC), roofB = hexN(T.roofC2), gold = hexN(T.gold), cz = -td / 2;
  const inSq = (x, z, hx, hz) => Math.abs(x + 0.5) < hx && Math.abs(z + 0.5 - cz) < hz;
  const cross = (yTop, eastern) => {
    const zc = Math.floor(cz);
    if (!eastern) {
      for (let y = yTop - 3; y <= yTop; y++) for (let x = -1; x <= 0; x++) put(x, y, zc, gold);
      for (let x = -2; x <= 1; x++) put(x, yTop - 1, zc, gold);
      return;
    }
    for (let y = yTop - 6; y <= yTop; y++) put(-1, y, zc, gold);
    for (let x = -2; x <= 0; x++) put(x, yTop - 1, zc, gold);
    for (let x = -3; x <= 1; x++) put(x, yTop - 3, zc, gold);
    put(-2, yTop - 4, zc, gold); put(0, yTop - 6, zc, gold);
  };
  if (T.roof === "spire") {
    course(y0);
    for (let z = -td; z <= -1; z++) for (let x = -half; x < half; x++) if (x === -half || x === half - 1 || z === -td || z === -1) {
      put(x, y0 + 1, z, wall(x, y0 + 1, z));
      if (Math.floor((x + z + 200) / 2) % 2 === 0) put(x, y0 + 2, z, wall(x, y0 + 2, z));
    }
    for (const [px, pz] of [[-half, -2], [half - 2, -2], [-half, -td], [half - 2, -td]]) {
      g.box(px, px + 1, y0 + 1, y0 + 4, pz, pz + 1, () => dim(roofB));
      put(px, y0 + 5, pz + 1, roofA); put(px + 1, y0 + 5, pz + 1, roofA); put(px, y0 + 6, pz + 1, gold);
    }
    const hb = Math.max(3, Math.round(half * 0.26)), base = y0 + 1, H = topY - 3 - base;
    for (let k = 0; k < H; k++) {
      const hw = hb * (1 - k / H) + 0.05;
      for (let z = -td; z <= -1; z++) for (let x = -half; x < half; x++) if (inSq(x, z, hw, hw)) put(x, base + k, z, shadeN(k % 2 ? roofB : roofA, 0.94 + hash3(x, k, z) * 0.1));
    }
    cross(topY, false);
  } else if (T.roof === "pyramid") {
    course(y0);
    const hb = half + 1, hz = td / 2 + 1, base = y0 + 1, H = topY - 2 - base;
    for (let k = 0; k < H; k++) {
      const f = 1 - k / H;
      for (let z = -td - 2; z <= 1; z++) for (let x = -half - 2; x <= half + 1; x++) if (inSq(x, z, hb * f + 0.05, hz * f + 0.05)) put(x, base + k, z, shadeN(Math.floor((x + 100) / 2) % 2 ? roofA : roofB, 0.95 + hash3(x, k, z) * 0.08));
    }
    g.box(-1, 0, topY - 2, topY - 1, Math.floor(cz) - 1, Math.floor(cz), () => dim(gold));
    put(-1, topY, Math.floor(cz), gold);
  } else if (T.roof === "onion") {
    course(y0);
    const R = topY - y0, hipH = R < 16 ? 1 : 2, drumH = R < 16 ? 1 : Math.max(2, Math.round(R * 0.18)), onH = R - hipH - drumH - 4;
    const hipC = hexN(T.hipC);
    for (let k = 0; k < hipH; k++) {
      const hw = half - k * half * 0.22, hz = td / 2 - k * (td / 2) * 0.22;
      for (let z = -td; z <= -1; z++) for (let x = -half; x < half; x++) if (inSq(x, z, hw, hz)) put(x, y0 + 1 + k, z, shadeN(hipC, 0.94 + hash3(x, k, z) * 0.1));
    }
    const rdm = Math.max(2.6, Math.min(half * 0.19, td / 2 - 1));
    const disc = (y, r, color) => { for (let z = -td - 4; z <= 3; z++) for (let x = -half; x < half; x++) if ((x + 0.5) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) put(x, y, z, color(x, y, z)); };
    const drum0 = y0 + 1 + hipH;
    for (let k = 0; k < drumH; k++) disc(drum0 + k, rdm, (x, y, z) => (k === drumH - 1 ? trim(x, y, z) : wall(x, y, z)));
    const on0 = drum0 + drumH, ONION = [[0, 0.95], [0.2, 1.22], [0.4, 1.25], [0.62, 0.95], [0.8, 0.5], [0.92, 0.25], [1, 0.12]];
    for (let k = 0; k < onH; k++) disc(on0 + k, rdm * interp(ONION, (k + 0.5) / onH), (x, y, z) => (hash3(x, y, z) < 0.07 ? gold : shadeN(k % 2 ? roofA : roofB, 0.95 + hash3(x, y, z) * 0.08)));
    cross(topY, true);
  } else {
    const H = topY - 2 - y0;
    for (let k = 0; k < H; k++) {
      const hw = (half + 1) * (1 - k / H);
      for (let x = -half - 1; x <= half; x++) {
        const ax = Math.abs(x + 0.5);
        if (ax >= hw) continue;
        if (ax > hw - 1.6) { for (let z = -td - 1; z <= 0; z++) put(x, y0 + k, z, shadeN(k % 2 ? roofA : roofB, 0.94 + hash3(x, k, z) * 0.1)); }
        else for (let z = -td; z <= -1; z++) put(x, y0 + k, z, wall(x, y0 + k, z));
      }
    }
    const oc = y0 + Math.round(H * 0.32);
    for (let y = oc - 2; y <= oc + 1; y++) for (let x = -2; x <= 1; x++) if (Math.hypot(x + 0.5, y + 0.5 - oc) < 2.1) lamp(x, y, -1, 0);
    cross(topY, false);
  }

  // the town: houses in front of the tower's foot (low, under the ledge) and either side, and a hazy far row
  const houses = [];
  if (town) {
    const tc = T.town, walls = tc.walls.map(hexN), roofs = tc.roofs.map(hexN), haze = hexN(T.haze);
    const house = (xa, w, zf, d, wallH, roofH, wc, rc, far) => {
      houses.push({ x: xa, w, z: zf, d, h: wallH + roofH, far });
      if (!drawHouses) return;
      const k0 = far ? 0.4 : 0;
      const c = (base, x, y, z) => mixN(shadeN(base, 0.93 + hash3(x, y, z) * 0.1), haze, k0);
      for (let y = 0; y < wallH; y++) for (let z = zf - d + 1; z <= zf; z++) for (let x = xa; x < xa + w; x++) put(x, y, z, c(wc, x, y, z));
      for (let k = 0; k < roofH; k++) {
        const xl = xa + k, xr = xa + w - 1 - k;
        if (xl > xr) break;
        for (let x = xl; x <= xr; x++) {
          const edge = x === xl || x === xr || xr - xl <= 1;
          if (edge) for (let z = zf - d; z <= zf + 1; z++) put(x, wallH + k, z, c(rc, x, wallH + k, z));
          else for (let z = zf - d + 1; z <= zf; z++) put(x, wallH + k, z, c(wc, x, wallH + k, z));
        }
      }
      if (!far) {
        const dx = xa + Math.floor(w / 2);
        for (let y = 0; y < Math.min(2, wallH - 1); y++) put(dx, y, zf, 0x5a3c26);
        const wy = Math.max(1, Math.min(wallH - 1, 1 + Math.floor((wallH - 1) / 2)));
        for (const wx of [xa + 1, xa + w - 2]) if (wx !== dx && (Math.abs(wx - dx) > 1 || w <= 4)) lamp(wx, wy, zf);
      }
      if (tc.domes && !far && rnd() < 0.45) {
        const mx = xa + Math.floor((w - 1) / 2), ty = wallH + roofH, mz = zf - Math.floor(d / 2);
        put(mx, ty, mz, c(wc, mx, ty, mz)); put(mx, ty + 1, mz, gold); put(mx, ty + 2, mz, gold);
      }
    };
    const tree = (x, z, s) => {
      for (let y = 0; y < 2; y++) put(x, y, z, 0x6b4a2b);
      for (let y = 1; y <= 4 + s; y++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, (y - 3) * 1.1, dz) <= 2.2 + s * 0.4) put(x + dx, y, z + dz, shadeN(0x4f9a4a, 0.8 + hash3(x + dx, y, z + dz) * 0.3));
      }
    };
    const overlaps = (xa, w) => xa + w > -half - 1 && xa < half + 1;
    let x = xs0 + 2;
    while (x < xs1 - 2) {
      let w = 5 + Math.floor(rnd() * 4);
      if (x + w > -5 && x < 5) { x = 5; continue; }
      if (overlaps(x, w)) {
        if (tc.trees && rnd() < 0.18 && !(x + 5 > -5 && x < 5)) { tree(x + 2, 4 + Math.floor(rnd() * 3), 0); x += 5; continue; }
        const maxH = L.town - 1, d = 4, zf = d + 1 + Math.floor(rnd() * 3);
        let wallH = (sw ? 2 : 3) + Math.floor(rnd() * (sw ? 2 : 3));
        while (wallH + Math.ceil(w / 2) > maxH && w > 4) w--;
        while (wallH + Math.ceil(w / 2) > maxH && wallH > 2) wallH--;
        house(x, w, zf, d, wallH, Math.ceil(w / 2), walls[Math.floor(rnd() * walls.length)], roofs[Math.floor(rnd() * roofs.length)], false);
      } else {
        w += 1;
        const under = L.balcony && x + w > L.balcony.x0 - 2 && x < L.balcony.x1;
        if (under) w = Math.min(w, 6);
        const maxH = under ? Y.ledge[0] - 1 : L.town + (sw ? 12 : 7), d = 6, zf = (under ? -5 : -1) - Math.floor(rnd() * 4);
        const wallH = Math.max(1, Math.min(maxH - Math.ceil(w / 2), (sw ? 4 : 5) + Math.floor(rnd() * 4)));
        house(x, w, zf, d, wallH, Math.ceil(w / 2), walls[Math.floor(rnd() * walls.length)], roofs[Math.floor(rnd() * roofs.length)], false);
        if (tc.trees && !under && rnd() < 0.5) tree(x + w + 1, zf + 3, 1);
      }
      x += w + (rnd() < 0.35 ? 1 : 0);
    }
    if (sw || L.Fw - L.tw > 12) {
      let fx = xs0 + 2;
      while (fx < xs1 - 2) {
        const w = 6 + Math.floor(rnd() * 4);
        if (!overlaps(fx, w)) {
          const wallH = (sw ? 7 : 6) + Math.floor(rnd() * 6), zf = -16 - Math.floor(rnd() * 4);
          house(fx, w, zf, 6, wallH, Math.ceil(w / 2), walls[Math.floor(rnd() * walls.length)], roofs[Math.floor(rnd() * roofs.length)], true);
          if (drawHouses && rnd() < 0.25) for (let y = wallH; y < wallH + Math.ceil(w / 2) + 5; y++) put(fx + 1, y, zf - 2, mixN(roofs[0], haze, 0.4));
        }
        fx += w;
      }
    }
  }

  return { g, lights, bells, ropes, launch, night, dim, houses };
}

// ───────── .vox: for the Drawings page (downloads) and his uploads ─────────

/** A .vox palette holds 255 colors: shades are rounded to coarser steps until they fit. */
function quantize(voxels) {
  const distinct = (vs) => new Set(vs.map((p) => p[3])).size;
  let out = voxels;
  for (let step = 2; distinct(out) > 255 && step < 64; step++) {
    out = voxels.map(([x, y, z, c]) => {
      const n = hexN(c), q = (v) => clamp(Math.round(v / step) * step, 0, 255);
      return [x, y, z, hexS((q((n >> 16) & 255) << 16) | (q((n >> 8) & 255) << 8) | q(n & 255))];
    });
  }
  return out;
}
/** A grid's voxels as a .vox model: { size, voxels: [[x, y, z, "#rrggbb"]] } (z up, front -y, as MagicaVoxel has it). */
export function gridToVox(...grids) {
  const pts = [];
  for (const g of grids) for (let y = g.y0; y <= g.y1; y++) for (let z = g.z0; z <= g.z1; z++) for (let x = g.x0; x <= g.x1; x++) {
    const c = g.get(x, y, z);
    if (c >= 0) pts.push([x, y, z, c]);
  }
  if (!pts.length) return { size: [1, 1, 1], voxels: [] };
  const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i])));
  return {
    size: [hi[0] - lo[0] + 1, hi[2] - lo[2] + 1, hi[1] - lo[1] + 1],
    voxels: quantize(pts.map(([x, y, z, c]) => [x - lo[0], hi[2] - z, y - lo[1], hexS(c)])),
  };
}
/** His model (a .vox's first frame as [[x, y, z, "#rrggbb"]], z up, front -y) as a grid standing on y = 0, centered on x and z. */
export function gridFromVox({ size, voxels }, recolor = null) {
  const [sx, sy, sz] = size, hx = Math.floor(sx / 2), hz = Math.floor(sy / 2);
  const g = new Grid(-hx, sx - hx - 1, 0, sz - 1, -hz, sy - hz - 1);
  for (const [x, y, z, c] of voxels) {
    const n = hexN(c);
    g.set(x - hx, z, sy - 1 - y - hz, recolor ? recolor(n) : n);
  }
  return g;
}

/** A phone-sized tower (390 × 760) for n bells, as built in the game. */
const SAMPLE = { W: 390, H: 760 };
/** The tower alone (no town, no bells), ready to download. */
export function towerVox(id, n = 3) {
  const T = TOWERS[id];
  if (!T) return null;
  const L = layout(T, SAMPLE.W, SAMPLE.H), S = buildScene(L, n, { town: false });
  // its windows as the town sees them before anyone comes
  const unlit = hexN(T.unlit), lights = new Grid(S.lights.x0, S.lights.x1, S.lights.y0, S.lights.y1, S.lights.z0, S.lights.z1);
  for (let i = 0; i < S.lights.c.length; i++) if (S.lights.c[i] >= 0) lights.c[i] = unlit;
  return gridToVox(S.g, lights);
}
/** The props, as the game makes them until he uploads his: a bell (its band painted #ff00ff), a dove, the board, a house. */
export function propVox(kind) {
  if (kind === "bell") return gridToVox(bellGrid(8));
  if (kind === "dove") {
    const { body, wingL, wingR } = doveGrids(), g = new Grid(-6, 5, 0, 4, -7, 6);
    for (const [part, dy] of [[body, 0], [wingL, 1], [wingR, 1]]) for (let y = part.y0; y <= part.y1; y++) for (let z = part.z0; z <= part.z1; z++) for (let x = part.x0; x <= part.x1; x++) {
      const c = part.get(x, y, z);
      if (c >= 0) g.set(x, y + dy, z, c);
    }
    return gridToVox(g);
  }
  if (kind === "board") return gridToVox(boardGrid(14));
  if (kind === "house") {
    const T = TOWERS.spire, g = new Grid(0, 8, 0, 9, -5, 1), w = 7, d = 5, wallH = 5, roofH = 4, wc = hexN(T.town.walls[0]), rc = hexN(T.town.roofs[0]);
    for (let y = 0; y < wallH; y++) for (let z = -d + 1; z <= 0; z++) for (let x = 1; x < 1 + w; x++) g.set(x, y, z, shadeN(wc, 0.93 + hash3(x, y, z) * 0.1));
    for (let k = 0; k < roofH; k++) for (let x = 1 + k; x <= w - k; x++) {
      const edge = x === 1 + k || x === w - k;
      if (edge) for (let z = -d; z <= 1; z++) g.set(x, wallH + k, z, shadeN(rc, 0.93 + hash3(x, k, z) * 0.1));
      else for (let z = -d + 1; z <= 0; z++) g.set(x, wallH + k, z, shadeN(wc, 0.93 + hash3(x, k, z) * 0.1));
    }
    for (let y = 0; y < 2; y++) g.set(4, y, 0, 0x5a3c26);
    for (const x of [2, 6]) g.set(x, 2, 0, hexN(T.unlit));
    return gridToVox(g);
  }
  return null;
}
/** His uploads that the game uses, by slug, and what each replaces. */
export const PROP_SLUGS = { bell: "bell-tower-bell", dove: "bell-tower-dove", board: "bell-tower-board", house: "bell-tower-house" };
