// The voxel toolbox a tower look dresses a built tower with (tower-styles.js): vines, banners, bunting, snow, a crib, a wreath...
// Everything is put into the same grid the tower is made of (merged into one mesh by belfry.js's meshGrid), once, when the tower
// is built: nothing here runs while you play and nothing here is a light. Pure (no DOM, no three.js), tested in Node.
// THE RULE: a look never covers what a child must read to play. `put` refuses any voxel whose picture on the screen would fall
// on the game's window (lanes, ropes, ringer), the belfry's openings (the bells), the clock face or the ringer's balcony.
import * as B from "./belfry.js";

const { hexN, shadeN, mixN, hash3 } = B;

/** The screen rectangles (in the camera's x and y, voxels) a look keeps clear. */
export function clearRects(L, S) {
  const { cosY, sinY, cosP, sinP, win, y: Y, half } = L, out = [];
  const add = (xa, xb, ya, yb, pad = 0.55) => {
    const cs = [[xa, ya], [xa, yb], [xb, ya], [xb, yb]].map(([x, y]) => [x * cosY, y * cosP - x * sinY * sinP]);
    out.push([Math.min(...cs.map((c) => c[0])) - pad, Math.max(...cs.map((c) => c[0])) + pad, Math.min(...cs.map((c) => c[1])) - pad, Math.max(...cs.map((c) => c[1])) + pad]);
  };
  add(win.x0, win.x1, win.y0, win.y1 + 1); // the game's window: lanes, ropes, grips and the ringer stand here
  if (Y.zone) add(-8, 7, Y.clock[0], Y.clock[1], 0.4); // the clock face
  else if (Y.belfry) add(-half + 2, half - 2, Y.belfry[0], Y.belfry[1], 0.4); // the belfry's openings and the bells in them
  if (L.balcony) add(L.balcony.x0 - 1, L.balcony.x1 + 1, Y.ledge[1] - 1, Y.ledge[1] + 17, 0.8); // the ringer on the balcony and the words over their head
  return out;
}
/** Is a voxel's picture on one of the kept-clear rectangles? */
export function isClear(L, rects, x, y, z) {
  const cx = (x + 0.5) * L.cosY - (z + 0.5) * L.sinY, cy = (y + 0.5) * L.cosP - (x + 0.5) * L.sinY * L.sinP - (z + 0.5) * L.cosY * L.sinP;
  for (const r of rects) if (cx >= r[0] && cx <= r[1] && cy >= r[2] && cy <= r[3]) return false;
  return true;
}

const num = (c) => (typeof c === "string" ? hexN(c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c) : c);

/**
 * The toolbox for one built tower. `S` is buildScene's result, `L` its layout. Returns the anchors (where things can go)
 * and the tools; every tool writes through `put`, which keeps the game's window and the bells clear.
 */
export function makeDress(S, L, { now = new Date(), week = 4 } = {}) {
  const g = S.g, night = !!L.take.night, { half, td, win, y: Y, sw } = L;
  const rects = clearRects(L, S);
  const tanP = Math.tan(L.P), y0 = Y.roof[0], topY = Y.roof[1] - Math.round((td / 2) * tanP);
  const hb = Math.max(3, Math.round(half * 0.26)); // the spire's half width at its foot
  const roof = L.take.roof, cz = -td / 2;
  const d = {
    g, S, L, now, week, night, half, td, win, Y, sw, y0, topY, hb, roof, cz, rects,
    // the strips of wall either side of the window (2 voxels wide), from the ledge up to the roof
    stripL: [-half, win.x0 - 2], stripR: [win.x1 + 1, half - 1], stripY: [Y.ledge[1] + 1, y0 - 1],
    rnd: (a, b = 0, c = 0) => hash3(a, b, c + 71),
  };
  const inGrid = (x, y, z) => g.idx(x, y, z) >= 0;
  /** One voxel of `c` (a hex string or number), unless it would cover what must stay readable. Night towers see it dimmed. */
  d.put = (x, y, z, c) => {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (!inGrid(x, y, z) || !isClear(L, rects, x, y, z) || S.lights.get(x, y, z) >= 0) return false;
    c = num(c);
    g.set(x, y, z, night ? S.dim(c) : c);
    return true;
  };
  /** A voxel that glows by itself (stars, flames): it isn't dimmed at night. */
  d.glow = (x, y, z, c) => {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (!inGrid(x, y, z) || !isClear(L, rects, x, y, z) || S.lights.get(x, y, z) >= 0) return false;
    g.set(x, y, z, num(c));
    return true;
  };
  d.shade = (c, x, y, z, s = 0.1) => shadeN(num(c), 0.95 - s / 2 + hash3(x, y, z) * s);
  d.rect = (x, y, w, h, z, c, fn = d.put) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fn(x + i, y + j, z, typeof c === "function" ? c(i, j) : c); };
  d.line = (x0, y0_, x1, y1, z, c, fn = d.put) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0_), 1);
    for (let i = 0; i <= n; i++) fn(x0 + ((x1 - x0) * i) / n, y0_ + ((y1 - y0_) * i) / n, z, c);
  };
  d.disc = (cx, cy, r, z, c, fn = d.put) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) fn(x, y, z, typeof c === "function" ? c(x, y) : c);
  };
  d.ring = (cx, cy, r, w, z, c, fn = d.put) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dd = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (dd <= r && dd > r - w) fn(x, y, z, typeof c === "function" ? c(x, y) : c);
    }
  };
  /** A little four-point star (a plus with a bright middle) or a 3x3 one. */
  d.star = (cx, cy, z, c, big = false, fn = d.glow) => {
    fn(cx, cy, z, c); fn(cx - 1, cy, z, c); fn(cx + 1, cy, z, c); fn(cx, cy - 1, z, c); fn(cx, cy + 1, z, c);
    if (big) { fn(cx - 2, cy, z, c); fn(cx + 2, cy, z, c); fn(cx, cy - 2, z, c); fn(cx, cy + 2, z, c); fn(cx - 1, cy + 1, z, c); fn(cx + 1, cy + 1, z, c); fn(cx - 1, cy - 1, z, c); fn(cx + 1, cy - 1, z, c); }
  };
  /** A hanging cloth banner: x..x+w-1, top at yTop, h tall, a swallowtail end, a trim line at the top and a mark. */
  d.banner = (x, yTop, w, h, z, cloth, trim, mark = null, markC = trim) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (j === h - 1 && w >= 3 && i === (w >> 1)) continue; // the swallowtail
      d.put(x + i, yTop - j, z, j === 0 ? trim : d.shade(cloth, x + i, yTop - j, z, 0.1));
    }
    d.put(x - 1, yTop + 1, z, trim); for (let i = 0; i < w; i++) d.put(x + i, yTop + 1, z, trim); d.put(x + w, yTop + 1, z, trim); // the rod
    if (mark === "star") d.star(x + (w >> 1), yTop - 3, z, markC, false, d.put);
    else if (mark === "cross") { for (let j = -1; j <= 2; j++) d.put(x + (w >> 1), yTop - 3 - j, z, markC); d.put(x + (w >> 1) - 1, yTop - 3, z, markC); if (w > 2) d.put(x + (w >> 1) + 1, yTop - 3, z, markC); }
    else if (mark === "dot") d.put(x + (w >> 1), yTop - 3, z, markC);
  };
  /** A string of little flags between two points, sagging in the middle. */
  d.festoon = (xa, ya, xb, yb, sag, z, colors, { drop = 2, every = 2, rope = "#8a6a3a" } = {}) => {
    const n = Math.max(2, Math.round(Math.hypot(xb - xa, yb - ya)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t - Math.sin(Math.PI * t) * sag;
      d.put(x, y, z, rope);
      if (i % every === 1) { const c = colors[(i / every | 0) % colors.length]; for (let k = 1; k <= drop; k++) d.put(x, y - k, z, c); }
    }
  };
  /** A drape or garland: a band `th` thick along a sagging curve between two points (with optional round beads on it). */
  d.swag = (xa, ya, xb, yb, sag, z, colors, th = 2, beads = null) => {
    const n = Math.max(2, Math.round(Math.abs(xb - xa) + Math.abs(yb - ya)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t - Math.sin(Math.PI * t) * sag;
      for (let k = 0; k < th; k++) d.put(x, y - k, z, d.shade(colors[(i + k) % colors.length], i, k, z, 0.2));
      if (beads && i % 4 === 2) d.put(x, y - th, z, beads[(i >> 2) % beads.length]);
    }
  };
  /** Snow on top of everything that has an open top: only voxels in `from..to` height are touched. */
  d.snow = (fromY, toY, color = 0xf4f8fc, { skip = null } = {}) => {
    for (let z = g.z0; z <= g.z1; z++) for (let x = g.x0; x <= g.x1; x++) {
      for (let y = Math.min(toY, g.y1); y >= Math.max(0, fromY); y--) {
        const v = g.get(x, y, z);
        if (v < 0) continue;
        if (g.get(x, y + 1, z) >= 0) break; // covered: not a top
        if (skip?.(x, y, z)) break;
        if (isClear(L, rects, x, y, z) && S.lights.get(x, y, z) < 0) g.set(x, y, z, night ? S.dim(shadeN(color, 0.97 + hash3(x, y, z) * 0.05)) : shadeN(color, 0.97 + hash3(x, y, z) * 0.05));
        break;
      }
    }
  };
  /** The trees in the town in another color (they are a fixed green in belfry.js; every shade of it is found and swapped). */
  d.trees = (hex) => {
    const base = night ? S.dim(0x4f9a4a) : 0x4f9a4a, br = (base >> 16) & 255, bg = (base >> 8) & 255, bb = base & 255, to = night ? S.dim(num(hex)) : num(hex);
    for (let y = 0; y <= 14; y++) for (let z = g.z0; z <= g.z1; z++) for (let x = g.x0; x <= g.x1; x++) {
      const v = g.get(x, y, z);
      if (v < 0) continue;
      const r = (v >> 16) & 255, gg = (v >> 8) & 255, b = v & 255;
      if (gg < 60 || Math.abs(r / gg - br / bg) > 0.05 || Math.abs(b / gg - bb / bg) > 0.05) continue;
      if (isClear(L, rects, x, y, z)) g.set(x, y, z, shadeN(to, gg / bg));
    }
  };
  /** A pumpkin (s = 1 small, 2 big) standing on the ground at x, z. */
  d.pumpkin = (x, z, s = 1, c = "#e8801e") => {
    for (let yy = 0; yy < s + 1; yy++) for (let zz = 0; zz < s + 1; zz++) for (let xx = 0; xx < s + 2; xx++) d.put(x + xx, yy, z + zz, d.shade(c, xx, yy, zz, 0.25));
    d.put(x + 1, s + 1, z, "#4a7a2a");
  };
  /** A sheaf of wheat. */
  d.sheaf = (x, z, h = 5) => {
    for (let y = 0; y < h; y++) { const w = y < 2 ? 3 : 2; for (let k = 0; k < w; k++) d.put(x + k + (y < 2 ? 0 : 0.5), y, z, d.shade(y < h - 2 ? "#d9b04a" : "#f0cf6a", k, y, z, 0.2)); }
    d.put(x, 2, z, "#8a5a2a"); d.put(x + 1, 2, z, "#8a5a2a"); d.put(x + 2, 2, z, "#8a5a2a");
    d.put(x, h, z, "#f0cf6a"); d.put(x + 2, h - 1, z, "#f0cf6a");
  };
  /** A flower on a stem standing at x, y up (a lily is white with a yellow heart). */
  d.flower = (x, y, z, petal, heart = "#ffd24c", stem = "#3d8a3d", h = 3) => {
    for (let k = 0; k < h; k++) d.put(x, y + k, z, stem);
    const t = y + h; d.put(x, t, z, heart); d.put(x - 1, t, z, petal); d.put(x + 1, t, z, petal); d.put(x, t + 1, z, petal); d.put(x - 1, t + 1, z, petal); d.put(x + 1, t + 1, z, petal);
  };
  /** A candle with a flame (`lit`) on top: x, y (its foot), z. */
  d.candle = (x, y, z, c, lit, h = 3) => {
    for (let k = 0; k < h; k++) d.put(x, y + k, z, c);
    if (lit) { d.glow(x, y + h, z, "#ffe27a"); d.glow(x, y + h + 1, z, "#ffb03a"); } else d.put(x, y + h, z, "#6a5a4a");
  };
  d.cactus = (x, z, h = 6) => {
    for (let y = 0; y < h; y++) for (const k of [0, 1]) d.put(x + k, y, z, d.shade("#3f9a4a", k, y, z, 0.2));
    for (let y = 2; y < 4; y++) d.put(x - 2, y, z, "#3f9a4a"); d.put(x - 1, 2, z, "#3f9a4a"); d.put(x - 2, 4, z, "#3f9a4a");
    for (let y = 3; y < 5; y++) d.put(x + 3, y, z, "#3f9a4a"); d.put(x + 2, 3, z, "#3f9a4a"); d.put(x + 3, 5, z, "#3f9a4a");
    d.put(x, h, z, "#e87aa0");
  };
  return d;
}
