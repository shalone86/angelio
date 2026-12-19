// Bell Tower's tower things for the diorama and the stickers (pure, no DOM): the feast bunting, the seaside anchor and buoy, the
// mission cactus with its chilies, the ivy-and-roses wall, the Marian star banners, and four sets of bells on a beam (painted flowers,
// Christmas, Eastern, old copper).
// THE SHAPES ARE MADE BY HAND to look like what the game's tower looks hang and stand on the tower (apps/belltower/public/js/
// tower-styles.js, bell-styles.js): the same colors, but free-standing and bigger. If a look changes there, change it here too.
// Boxes use the same recipe as procession-props.js (bottom at y, centered on x and z, +z toward the viewer, `rasterize`); the bells are
// painted voxel by voxel into a Grid (hub/public/js/belfry.js) with the game's own bell shape and a copy of each look's paint.
// His upload with the same slug ("belltower-<kind>") wins.
// Left out because the diorama already has them: the crib (`prop-church-crib`), the Advent wreath (`season-advent-wreath`), the
// Advent door wreath, pumpkins (`prop-match-pumpkins`), wheat sheaves (`prop-garden-wheat-sheaf`), the snowman (`prop-garden-snowman`),
// Easter lilies (`diorama-lilies`), the veiled Lent cross (`season-veiled-cross`), the Bethlehem star, the feast banner and wreath
// (`decor-banner`, `decor-wreath`), the church bell (`prop-church-bell`), the bell arch (`prop-bell-tower`), the lighthouse, the rose
// arch (`prop-garden-rose-arch`), and the Christmas tree.
// Left out because they don't stand alone or are weak: the roof garlands and drapes (they hang on a roof), the snow and the autumn
// trees (colors of the tower, not things), the moon and the stars of Starry Night (they are the sky), the sunset rays, and the plain
// Easter and Silver/Gold/Rose/Enamel bells (the same shape as the Church Bell in another color).

import { rasterize } from "./garden-props.js";
import { Grid, shadeN, hash3, gridToVox } from "../../js/belfry.js";
import { hollow } from "./belfry-props.js";

/** A recorder with box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box };
}

const GOLD = "#d4a637", WOOD = "#7a5230", STONE = "#e8e1d0";
/** A steady 0..1 number for (a, b, c): the same pieces every time. */
const rnd = (a, b = 0, c = 0) => hash3(a, b, c + 71);
const mix = (arr, a, b = 0) => arr[Math.floor(rnd(a, b, 5) * arr.length) % arr.length];

// feast-bunting: two striped poles on stone feet with gold tops, and two cords of little pointed flags (Feast Day Bunting)
function feastBunting(k) {
  const C = ["#c8262f", "#f0c246", "#2e8a4c", "#2e5fa8", "#f4efe2"];
  for (const s of [-1, 1]) {
    k.S(2.4, 0.8, 2.4, s * 7.2, 0, 0, "#d8cfb9"); k.S(1.6, 0.6, 1.6, s * 7.2, 0.8, 0, STONE);
    for (let i = 0; i < 12; i++) k.S(0.5, 0.9, 0.5, s * 7.2, 1.4 + i * 0.9, 0, i % 2 ? "#f4efe2" : "#c8262f");
    k.S(0.9, 0.9, 0.9, s * 7.2, 12.2, 0, GOLD); k.S(0.35, 0.6, 0.35, s * 7.2, 13.1, 0, GOLD);
  }
  const cord = (y0, sag, n, shift) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = -7 + 14 * t, y = y0 - Math.sin(Math.PI * t) * sag;
      k.S(1.2, 0.2, 0.25, x, y, 0, "#8a6a3a");
      if (i > 0 && i < n) { const c = C[(i + shift) % 5]; k.S(1.0, 1.0, 0.25, x, y - 1.1, 0.05, c); k.S(0.6, 0.6, 0.25, x, y - 1.6, 0.05, c); }
    }
  };
  cord(11.8, 2.6, 14, 0); cord(8.0, 1.8, 14, 2);
}

// seaside-anchor: a plank dock with a big dark anchor, a rope coil, a mooring post and a red and white buoy (Seaside)
function seasideAnchor(k) {
  for (let i = 0; i < 5; i++) k.S(13.0, 0.5, 1.0, 0, 0, -2.4 + i * 1.2, i % 2 ? "#a8815a" : "#8e6a44");
  const A = "#2a2f3a", a2 = "#4a5064", X = 1.2; // the anchor stands left of the middle
  k.S(0.9, 9.0, 0.9, X, 0.5, 0, A); // the shank
  k.S(5.0, 0.8, 0.9, X, 7.4, 0, A); k.S(1.1, 1.1, 1.1, X - 2.6, 7.25, 0, a2); k.S(1.1, 1.1, 1.1, X + 2.6, 7.25, 0, a2); // the stock
  k.S(2.2, 0.4, 0.7, X, 10.3, 0, A); k.S(0.4, 1.4, 0.7, X - 1.0, 9.1, 0, A); k.S(0.4, 1.4, 0.7, X + 1.0, 9.1, 0, A); k.S(2.2, 0.4, 0.7, X, 8.7, 0, A); // the ring on top
  for (const s of [-1, 1]) { // the curved arms
    k.S(1.6, 0.9, 0.9, X + s * 0.7, 0.5, 0, A); k.S(1.0, 0.9, 0.9, X + s * 1.9, 0.9, 0, A); k.S(1.0, 1.0, 0.9, X + s * 2.9, 1.5, 0, A); k.S(1.0, 1.0, 0.9, X + s * 3.5, 2.4, 0, A);
    k.S(1.9, 0.8, 0.9, X + s * 3.8, 3.4, 0, a2); k.S(0.9, 0.7, 0.9, X + s * 4.5, 4.2, 0, a2);
  }
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 10; i++) { // a coil of rope, front left
    const ang = (i / 10) * Math.PI * 2; k.S(0.8, 0.5, 0.8, -4.6 + Math.cos(ang) * 1.5, 0.5 + layer * 0.5, 1.6 + Math.sin(ang) * 1.2, layer % 2 ? "#c9ab72" : "#d8bf8c");
  }
  k.S(1.6, 2.4, 1.6, -5.0, 0.5, -1.4, "#3a3f4c"); k.S(2.0, 0.5, 2.0, -5.0, 2.9, -1.4, "#5a6074"); // a mooring post
  const rows = [[1.6, "#f2f2f2"], [2.4, "#c8453a"], [3.0, "#c8453a"], [3.0, "#f2f2f2"], [3.0, "#f2f2f2"], [3.0, "#c8453a"], [2.4, "#c8453a"], [1.6, "#f2f2f2"]]; // the buoy
  rows.forEach(([w, c], i) => k.S(w, 0.5, w, 4.6, 0.5 + i * 0.5, 1.4, c));
  k.S(0.35, 1.0, 0.35, 4.6, 4.5, 1.4, "#6a6a72"); k.S(0.9, 0.5, 0.9, 4.6, 5.5, 1.4, "#e8b838");
}

// mission-cactus: a tall cactus with two arms, a round one with a pink flower, a little pot and a post hung with red chilies (Mission Adobe)
function missionCactus(k) {
  const G = "#3f9a4a", G2 = "#2f7a3a", PINK = "#e87aa0";
  k.S(11.0, 0.4, 6.4, 0, 0, 0, "#d9bf8a"); k.S(4.0, 0.2, 2.6, -1.6, 0.4, 1.2, "#cfae78");
  k.S(1.9, 8.4, 1.9, -2.2, 0.4, -0.4, G); k.S(0.4, 8.0, 1.95, -2.2, 0.6, -0.4, G2); // the tall one
  k.S(2.4, 1.1, 1.3, -3.7, 3.6, -0.4, G); k.S(1.2, 3.0, 1.3, -4.6, 3.6, -0.4, G); k.S(0.7, 0.5, 0.7, -4.6, 6.6, -0.4, PINK);
  k.S(2.0, 1.1, 1.3, -0.8, 4.6, -0.4, G); k.S(1.2, 2.2, 1.3, 0.1, 4.6, -0.4, G); k.S(0.7, 0.5, 0.7, 0.1, 6.8, -0.4, PINK);
  k.S(0.7, 0.5, 0.7, -2.2, 8.8, -0.4, PINK);
  k.S(2.8, 2.6, 2.8, 1.8, 0.4, 1.7, G); for (const x of [-0.7, 0, 0.7]) k.S(0.25, 2.6, 2.86, 1.8 + x, 0.4, 1.7, G2); k.S(0.9, 0.5, 0.9, 1.8, 3.0, 1.7, PINK); // the round one
  k.S(1.9, 1.5, 1.9, 4.1, 0.4, 2.0, "#b4552f"); k.S(2.3, 0.4, 2.3, 4.1, 1.9, 2.0, "#c4663a"); k.S(1.1, 2.0, 1.1, 4.1, 2.3, 2.0, G); k.S(0.5, 0.4, 0.5, 4.1, 4.3, 2.0, "#ffd24c");
  k.S(0.6, 9.0, 0.6, 4.6, 0.4, -1.8, "#6a3a1a"); k.S(3.6, 0.5, 0.7, 3.5, 8.6, -1.8, "#8a5a2a"); // the post and its beam
  for (const x of [2.2, 3.6, 5.0]) for (let i = 0; i < 4; i++) {
    k.S(0.7, 1.1, 0.7, x, 7.4 - i * 1.0, -1.1, i % 2 ? "#d8402a" : "#c8262f"); if (i === 0) k.S(0.4, 0.4, 0.4, x, 8.4, -1.1, "#3d7a2a");
  }
}

// ivy-wall: a stone wall with a cap and two pinnacles, climbing ivy and pink and red roses (Ivy and Roses)
function ivyWall(k) {
  const W = 15, bw = 2.5, H = 7;
  for (let r = 0; r < H; r++) for (let i = -1; i < 7; i++) {
    const x0 = -W / 2 + i * bw + (r % 2 ? bw / 2 : 0), x1 = Math.min(W / 2, x0 + bw), xa = Math.max(-W / 2, x0);
    if (x1 - xa < 0.3) continue;
    const base = 0xb4a98a, n = rnd(i, r, 3), c = shadeN(base, 0.86 + n * 0.22);
    k.S(x1 - xa - 0.1, 0.95, 2.4, (xa + x1) / 2, r, 0, `#${(c & 0xffffff).toString(16).padStart(6, "0")}`);
  }
  k.S(W + 0.8, 0.7, 3.0, 0, H, 0, "#d8cfb9");
  for (const s of [-1, 1]) { k.S(1.8, 2.0, 1.8, s * (W / 2 - 0.2), H + 0.7, 0, "#d8cfb9"); k.S(0.9, 0.9, 0.9, s * (W / 2 - 0.2), H + 2.7, 0, "#d63a5c"); k.S(0.5, 0.5, 0.5, s * (W / 2 - 0.2) + 0.6, H + 3.2, 0.2, "#58a24a"); }
  const g1 = ["#2f7a35", "#3d8a3d", "#58a24a", "#2a6a30"], rose = ["#d63a5c", "#ef6f8e", "#c42a4a"];
  for (let i = 0; i < 17; i++) for (let j = 0; j < 8; j++) {
    const x = -W / 2 + 0.5 + i * 0.85, y = 0.2 + j * 0.95, near = Math.min(Math.abs(x + 5.2), Math.abs(x - 3.6), Math.abs(x - 0.6) * 1.6) / 3; // ivy climbs in three vines
    if (rnd(i, j, 1) < 0.9 - near * 0.7 - j * 0.04) k.S(1.0, 0.85, 0.55, x, y, 1.45, mix(g1, i, j));
    if (rnd(i, j, 4) < 0.1 && j > 1) k.S(0.8, 0.8, 0.5, x, y + 0.1, 1.85, mix(rose, i, j));
  }
  for (let i = 0; i < 7; i++) k.S(0.9, 0.9, 0.7, -5.2 + i * 1.7, H - 0.3, 1.45, i % 3 === 1 ? "#ef6f8e" : mix(g1, i, 9)); // ivy over the cap
}

// marian-banners: a gold-topped pole on steps with two tall blue banners, each with a white star and a swallowtail (Marian Blue, Starry Night)
function marianBanners(k) {
  k.S(6.0, 0.5, 4.0, 0, 0, 0, "#d8cfb9"); k.S(4.2, 0.5, 2.8, 0, 0.5, 0, STONE);
  k.S(0.55, 14.0, 0.55, 0, 1.0, 0, "#c9a063"); k.S(1.1, 1.1, 1.1, 0, 15.0, 0, GOLD); k.S(0.35, 0.6, 0.35, 0, 16.1, 0, GOLD);
  k.S(9.2, 0.5, 0.5, 0, 12.6, 0, GOLD);
  for (const s of [-1, 1]) {
    const x = s * 3.0;
    k.S(2.8, 0.45, 0.4, x, 12.15, 0, "#f4efe2"); // the gold-white trim under the bar
    k.S(2.8, 5.6, 0.3, x, 6.6, 0, "#2a5cb0"); k.S(1.2, 1.2, 0.3, x - 0.7, 5.4, 0, "#2a5cb0"); k.S(1.2, 1.2, 0.3, x + 0.7, 5.4, 0, "#2a5cb0");
    k.S(2.8, 0.5, 0.34, x, 11.75, 0, GOLD);
    k.S(0.5, 2.0, 0.36, x, 8.5, 0, "#f5f8ff"); k.S(2.0, 0.5, 0.36, x, 9.25, 0, "#f5f8ff"); // the star
    for (const [dx, dy] of [[-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]]) k.S(0.5, 0.5, 0.36, x + dx, 9.25 + dy, 0, "#f5f8ff");
    k.S(0.4, 0.7, 0.34, x, 7.4, 0, "#ffd24c");
  }
}

// ── bells: the game's bell shape, painted like each bell look, three (or two) on a beam between two posts ──
const PROFILE = [[0, 0.34], [0.08, 0.5], [0.2, 0.56], [0.45, 0.58], [0.68, 0.66], [0.84, 0.82], [0.94, 1], [1, 1.02]]; // belfry.js's bell
const interp = (p, t) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [t0, v0] = p[i - 1], [t1, v1] = p[i]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); } return p[p.length - 1][1]; };
const subW = (w) => Math.max(4, Math.round(w * 2)), subH = (w) => Math.round(subW(w) * 0.95);
const BAND = 0xe3b341;

// each look's paint is copied from bell-styles.js (c.t: 0 top .. 1 lip, c.x across, c.j rows down, c.z depth, c.front)
const BELL_LOOKS = {
  flowers: {
    body: 0xf2e6c4, hi: 0xffffff, lip: 0xc8b078, outline: true,
    paint: (c) => {
      if (c.t < 0.2 || (c.t > 0.5 && c.t < 0.66)) return null;
      const cx = Math.floor((c.x + 100) / 4), cy = Math.floor(c.j / 4), lx = (c.x + 100) % 4, ly = c.j % 4, pal = [0xd8333b, 0x2f7de1, 0xe8a020, 0xe58fb3];
      const kk = pal[Math.floor(hash3(cx, cy, 6) * 4)];
      if (lx === 1 && ly === 1) return 0xffd24c;
      if ((lx === 1 && (ly === 0 || ly === 2)) || (ly === 1 && (lx === 0 || lx === 2))) return kk;
      if (lx === 3 && ly === 3) return 0x3d8a3d;
      return null;
    },
  },
  christmas: {
    body: 0xc9a040, hi: 0xf2d878, lip: 0x8a6322, outline: true,
    paint: (c) => {
      if (c.t > 0.15 && c.t < 0.23) return 0xc8262f;
      if (c.front && c.t > 0.23 && c.t < 0.4) {
        const ax = Math.abs(c.x + 0.5);
        if (ax < 1.1 && c.t > 0.23 && c.t < 0.3) return 0xc8262f;
        if (ax >= 1.1 && ax < 3.2 && c.t > 0.27 && c.t < 0.38) return (c.x + c.j) % 3 === 0 ? 0x2f7a3c : 0x3d9a4a;
        if (ax < 1.1 && c.t >= 0.3 && c.t < 0.36) return 0xd8262f;
      }
      return null;
    },
  },
  eastern: {
    body: 0xc79a3a, hi: 0xf0d27a, lip: 0x8a6322, outline: true,
    paint: (c) => (c.front && c.t > 0.16 && c.t < 0.46 && ((Math.abs(c.x + 0.5) < 0.9 && c.t < 0.46) || (c.t > 0.24 && c.t < 0.3 && Math.abs(c.x + 0.5) < 2.2) || (c.t > 0.33 && c.t < 0.37 && Math.abs(c.x + 0.5) < 1.6)) ? 0x4a2c10 : null),
  },
  copper: {
    body: 0xb86e3a, hi: 0xdc9a64, lip: 0x7e4a24, outline: true,
    paint: (c) => (c.t < 0.5 ? (hash3(c.x, c.j, c.z) < 0.78 ? shadeN(0x4fa08a, 0.9 + hash3(c.x, 3, c.z) * 0.2) : null) : c.t > 0.8 && hash3(c.x, c.j, c.z) < 0.35 ? shadeN(0x5fb39a, 0.9 + hash3(c.j, 2, c.z) * 0.15) : c.t > 0.66 && hash3(c.x, c.j, c.z + 9) < 0.18 ? 0x4fa08a : null),
  },
};

/** One painted bell hanging from y = oy (its yoke), centered on x = ox, into grid g. Returns its height. */
function paintBell(g, ox, oy, w, st) {
  const W = subW(w), H = subH(w), R = W / 2, cr = Math.ceil(R), edge = 1.05 / H;
  for (let j = 0; j < H; j++) {
    const t = (j + 0.5) / H, r = R * interp(PROFILE, t), isBand = t > 0.5 && t < 0.66;
    for (let z = -cr; z < cr; z++) for (let x = -cr; x < cr; x++) {
      if ((x + 0.5) ** 2 + (z + 0.5) ** 2 > r * r) continue;
      if (isBand) { g.set(ox + x, oy - 1 - j, z, BAND); continue; }
      if (st.outline && ((t <= 0.5 && t > 0.5 - edge) || (t >= 0.66 && t < 0.66 + edge))) { g.set(ox + x, oy - 1 - j, z, 0x2a2018); continue; }
      const front = z >= 0 && z + 0.5 > r - 1.6, c = st.paint?.({ x, j, z, t, front, r }) ?? (t < 0.14 ? st.hi : t > 0.92 ? st.lip : st.body);
      g.set(ox + x, oy - 1 - j, z, shadeN(c, 0.92 + hash3(x, j, z) * 0.12 + (x < 0 ? 0.06 : 0)));
    }
  }
  g.box(ox - 1, ox, oy, oy, -1, 0, 0x6b5a3a); // the yoke
  g.box(ox - 1, ox, oy - H - 1, oy - H - 1, -1, 0, 0x3b3530); // the clapper
  return H;
}

/** Bells of widths `ws` (in the game's bell width) on a beam between two posts; `dress` may add things to the grid. */
function bellSet(look, ws, { beam = 0x6b4a2b, post = 0x5a3c26, dress = null } = {}) {
  const st = BELL_LOOKS[look], gap = 2, widths = ws.map((w) => subW(w)), total = widths.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const hMax = Math.max(...ws.map(subH)), half = Math.ceil(total / 2) + 4;
  const g = new Grid(-half - 2, half + 2, -hMax - 5, 4, -9, 9);
  const gy = -hMax - 4; // the ground
  g.box(-half - 1, half + 1, gy, gy, -3, 3, 0x8a7a64); g.box(-half, half, gy + 1, gy + 1, -2, 2, 0xa89a82); // a stone step
  for (const s of [-1, 1]) {
    const px = s * (half - 1);
    g.box(px - 1, px + 1, gy + 2, 3, -1, 1, post); g.box(px - 1, px - 1, gy + 2, 3, 1, 1, shadeN(post, 1.12)); // the post
    g.box(px - 1, px + 1, 4, 4, -2, 2, 0xd4a637); // a gold cap
  }
  g.box(-half - 1, half + 1, 1, 3, -1, 1, beam); g.box(-half - 1, half + 1, 3, 3, -1, 1, shadeN(beam, 1.15)); // the beam
  let x = -Math.floor(total / 2);
  ws.forEach((w, i) => { paintBell(g, x + Math.floor(widths[i] / 2), 0, w, st); x += widths[i] + gap; });
  dress?.(g, { half, hMax, gy });
  return hollow(gridToVox(g));
}

// painted-bells: three cream bells painted with little red, blue and yellow flowers, the big one in the middle
const paintedBells = () => bellSet("flowers", [7, 9, 7], { beam: 0x7a5a3a });
// christmas-bells: two gold bells with red ribbons, bows and holly, and a garland of green on the beam
const christmasBells = () => bellSet("christmas", [9, 9], {
  dress(g, { half }) {
    for (let x = -half; x <= half; x++) { // a garland of green over the front of the beam, with red berries
      g.set(x, 2, 2, hash3(x, 1, 3) < 0.5 ? 0x2f7a3c : 0x3d9a4a); g.set(x, 1, 2, 0x2f7a3c); g.set(x, 3, 2, hash3(x, 2, 5) < 0.5 ? 0x2a6a34 : 0x3d8a4a); g.set(x, 0, 2, hash3(x, 4, 5) < 0.4 ? 0x2f7a3c : -1);
      if (x % 4 === 0) g.set(x, 2, 3, 0xc8262f);
    }
  },
});
// eastern-bells: three old-gold bells, each with a dark Eastern cross on its shoulder
const easternBells = () => bellSet("eastern", [7, 9, 7], { beam: 0x4a2c1a, post: 0x4a2c1a });
// copper-bells: three old copper bells gone green with age
const copperBells = () => bellSet("copper", [8, 9, 6], { beam: 0x4a3a2a });

const PROPS = {
  "feast-bunting": { build: feastBunting, ppu: 3 },
  "seaside-anchor": { build: seasideAnchor, ppu: 3 },
  "mission-cactus": { build: missionCactus, ppu: 3 },
  "ivy-wall": { build: ivyWall, ppu: 3 },
  "marian-banners": { build: marianBanners },
  "painted-bells": { make: paintedBells },
  "christmas-bells": { make: christmasBells },
  "eastern-bells": { make: easternBells },
  "copper-bells": { make: copperBells },
};
export const BELLTOWER_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function belltowerVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) {
    if (PROPS[kind].make) made.set(kind, PROPS[kind].make());
    else { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  }
  return made.get(kind);
}
