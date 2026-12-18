// The ten newer gate yards (see yard.js and yard-kit.js): autumn, seaside, vineyard, desert, mountain, Easter, Christmas,
// rainbow, castle and a duck pond. Each has a chapel and well in the usual places, its own things on the grass outside,
// its own dressing in the courtyard, at least one small thing that moves, and something lit for the night.
import { chapel, well, bushes, WELL } from "./yard-common.js";

const LIT = "#ffcf86";
const door = (k) => { if (k.night) k.glow(10.4, 8.4, 13.2, 7, LIT); };
const dove = (k) => () => k.birdMesh("#f4f1ea", { wing: "#ffffff", belly: "#ffffff", beak: "#e8a050", s: 1.1 });
const wallSpots = (k, xs, y = 7) => xs.filter((x) => Math.abs(x) <= k.XR).map((x) => [x, y, 0]);
/** A four-legged animal of blocks (lamb, goat, ox): { g }. */
function quad(k, { body = "#fff", head = body, leg = "#2a2a2a", s = 1, ears = null, horns = null, tail = body, fluff = null } = {}) {
  const g = k.G();
  k.B(1.8 * s, 1.5 * s, 2.6 * s, 0, 1.0 * s, 0, body, g); if (fluff) { k.B(2 * s, 0.5 * s, 2.8 * s, 0, 2.3 * s, 0, fluff, g); }
  k.B(1.1 * s, 1.1 * s, 1.1 * s, 0, 1.8 * s, 1.6 * s, head, g); k.B(0.7 * s, 0.5 * s, 0.4 * s, 0, 1.9 * s, 2.25 * s, leg, g);
  if (ears) for (const sx of [-1, 1]) k.B(0.5 * s, 0.25 * s, 0.7 * s, sx * 0.8 * s, 2.7 * s, 1.5 * s, ears, g);
  if (horns) for (const sx of [-1, 1]) k.B(0.25 * s, 0.9 * s, 0.25 * s, sx * 0.4 * s, 2.9 * s, 1.5 * s, horns, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.B(0.45 * s, 1.0 * s, 0.45 * s, sx * 0.6 * s, 0, sz * 0.9 * s, leg, g);
  k.B(0.6 * s, 0.6 * s, 0.6 * s, 0, 1.9 * s, -1.5 * s, tail, g);
  return { g };
}
function duck(k, { body = "#f4f1e6", head = "#2f7a4a", s = 1 } = {}) {
  const g = k.G();
  k.B(1.6 * s, 1.0 * s, 2.2 * s, 0, 0, 0, body, g); k.B(1.2 * s, 0.7 * s, 1.0 * s, 0, 0.6 * s, -1.1 * s, body, g); k.B(0.9 * s, 0.9 * s, 0.9 * s, 0, 0.9 * s, 1.0 * s, head, g); k.B(0.7 * s, 0.25 * s, 0.7 * s, 0, 1.1 * s, 1.7 * s, "#f08a24", g);
  return { g };
}
const tent = (k, x, z, c1, c2, { w = 6, len = 7 } = {}) => {
  const { S } = k;
  for (let i = 0; i < 4; i++) S(w - i * 1.5, 1.4, len, x, i * 1.4, z, i % 2 ? c1 : c2);
  S(0.4, 2.6, 0.4, x, 5.6, z, "#6b4622"); S(1.8, 1.0, 0.3, x + 0.9, 7.2, z, c1); k.wall(x, z, w, len);
};
const umbrella = (k, x, z, c1, c2) => { const { S } = k; S(0.4, 5, 0.4, x, 0, z, "#e8e0d0"); S(5.6, 0.5, 5.6, x, 5, z, c1, 0.4); S(3.6, 0.5, 3.6, x, 5.5, z, c2, 0.4); S(1.2, 0.5, 1.2, x, 6, z, c1, 0.4); S(4.6, 0.12, 2, x + 2.6, 0, z + 2.8, "#f4efe3", 0.4); };
const cactus = (k, x, z, s = 1, c = "#4a8a4a") => { const { S } = k; S(1.5 * s, 7 * s, 1.5 * s, x, 0, z, c); S(3 * s, 0.9 * s, 0.9 * s, x - 1.1 * s, 2.6 * s, z, c); S(0.9 * s, 2.4 * s, 0.9 * s, x - 2.3 * s, 2.6 * s, z, c); S(3 * s, 0.9 * s, 0.9 * s, x + 1.1 * s, 3.8 * s, z, c); S(0.9 * s, 2.2 * s, 0.9 * s, x + 2.3 * s, 3.8 * s, z, c); S(0.5 * s, 0.5 * s, 0.5 * s, x, 7 * s, z, "#e8588a"); k.wall(x, z, 1.8); };
const pumpkin = (k, x, z, s = 1, c = "#e8731c") => { const { S } = k; S(2 * s, 1.6 * s, 2 * s, x, 0, z, c, k.rnd()); S(1.2 * s, 1.5 * s, 1.2 * s, x, 0.1, z, "#d9640f", k.rnd()); S(0.4, 0.7 * s, 0.4, x, 1.6 * s, z, "#3f7a2f"); };

export const NEW_YARDS = {
  // ── autumn: orange trees, pumpkins and falling leaves ──
  harvest(k, pal) {
    const { S, night } = k, leaf = ["#d9741a", "#e8962a", "#b8381e", "#e8c13a", "#a8501e"];
    chapel(k, pal, { roof: "#a8501e" }); well(k, pal, { roof: "#a8501e", ring: ["#c2a47a", "#9a7648"] }); bushes(k, pal, { dots: ["#e8c13a", "#b8381e"] });
    k.many(k.two ? 4 : 7, 3.8, "out", (x, z, i) => k.roundTree(x, z, { c1: leaf[i % 5], c2: leaf[(i + 2) % 5], c3: i % 3 ? null : leaf[(i + 1) % 5], h: 4.4, r: 3.3 }));
    k.many(2, 3.4, "yard", (x, z, i) => k.roundTree(x, z, { c1: leaf[(i + 3) % 5], c2: leaf[i % 5], h: 3.6, r: 2.8, solid: false }));
    k.many(3, 4.4, "out", (x, z) => { for (let i = 0; i < 6; i++) pumpkin(k, x + k.R(-3, 3), z + k.R(-2.4, 2.4), k.R(0.8, 1.4)); S(7, 0.08, 5.4, x, 0, z, "#6a5a2a"); k.wall(x, z, 6.4, 5); }); // a pumpkin patch
    k.many(3, 2.6, "out", (x, z) => { S(4, 2.2, 2.4, x, 0, z, "#e0b84a", k.rnd() < 0.5 ? 0 : 1.57); S(4.1, 0.3, 2.5, x, 2.2, z, "#b88a2a", 0); k.wall(x, z, 3.4); }); // hay
    k.many(4, 1.8, "out", (x, z) => { for (let i = 0; i < 4; i++) { S(0.5, 5, 0.5, x + i * 0.7 - 1, 0, z + (i % 2) * 0.6, "#cdb04a"); S(0.9, 1.4, 0.9, x + i * 0.7 - 1, 3.8, z + (i % 2) * 0.6, "#e0c25a"); } });
    k.many(6, 2, "out", (x, z) => { for (let i = 0; i < 7; i++) S(0.9, 0.12, 0.9, x + k.R(-2, 2), 0, z + k.R(-2, 2), k.pick(leaf), k.rnd() * 3); }); // leaf piles
    k.many(3, 2.2, "yard", (x, z) => { for (let i = 0; i < 4; i++) pumpkin(k, x + (i % 2) * 2 - 1, z + (i > 1 ? 1.6 : 0), 1 + (i % 3) * 0.2); });
    k.many(2, 2.6, "yard", (x, z) => k.bench(x, z, 0, "#8a5a2e"));
    k.falling(k.two ? 28 : 50, { colors: leaf, size: 0.9, thick: 0.15, speed: 2.4, top: 22, sway: 3, area: k.two ? [-17, 17, -60, 28] : [-34, 34, -60, 28], spin: 2.2 });
    k.perchers([...wallSpots(k, [-13, -17.5, 13, 16])], () => k.birdMesh("#23232a", { wing: "#2e2e36", belly: "#2e2e36", beak: "#4a4a50", s: 1.1 }), { every: [2.5, 7] });
    k.hoppers(2, () => { const q = quad(k, { body: "#a8562a", head: "#a8562a", leg: "#7a3a1a", s: 0.5, tail: "#d9741a" }); return q; }, [k.YL, 8, 4, 27], (x, z) => k.yardOk(x, z, 0.8), { speed: 7 });
    if (night) { k.many(3, 1.4, "yard", (x, z) => { S(2, 1.7, 2, x, 0, z, "#e8731c"); k.L(1.2, 0.5, 0.2, x, 0.9, z + 1.0, "#ffd24a"); k.L(0.4, 0.4, 0.2, x, 0.4, z + 1.0, "#ffd24a"); k.glow(x, 1, z + 0.6, 6, "#ff9a2a"); }); k.many(2, 1.4, "yard", (x, z) => k.lampPost(x, z, {})); door(k); k.glow(0, 8, -2, 6, "#ff9a2a"); }
  },

  // ── seaside: sand, a sea with waves on the left, a pier, gulls ──
  seaside(k, pal) {
    const { S, night } = k, SEA0 = -14, shore = -14;
    chapel(k, pal, { roof: "#3a76a8", trim: "#c9b98a" }); well(k, pal, { roof: "#3a76a8", ring: ["#e4d8b8", "#b9a97c"], water: "#3fa3d4" }); bushes(k, pal, { dots: ["#f4a6c0", "#ffffff"] });
    S(60, 0.16, 29, shore - 30, 0, -21.5, k.dim("#3fa3d4")); S(60, 0.1, 31, shore - 30.6, 0, -21.5, k.dim("#d6c590")); // the sea (and a wet beach under it)
    S(2, 0.18, 29, shore - 1, 0, -21.5, k.dim("#8fd0ea")); S(20, 0.17, 25, shore - 14, 0, -21.5, k.dim("#2f8fc4")); S(12, 0.18, 21, shore - 6, 0, -21.5, k.dim("#3a9bd0"));
    k.walls.push({ x: shore - 30, z: -21.5, w: 60, d: 29 }); k.reserve(shore - 8, -21.5, 17);
    const foam = [0, 1, 2].map((i) => k.B(1.2, 0.2, 29, shore, 0.16, -21.5, k.dim("#ffffff", 0.45)));
    k.anims.push((t) => { foam.forEach((f, i) => { const u = (t * 0.28 + i / 3) % 1; f.position.x = shore - 0.4 - u * 7; f.scale.x = 0.6 + (1 - u) * 1.4; f.visible = u < 0.85; }); });
    k.ripples(shore - 40, shore, -35, -8, 0.2, 14, k.dim("#d6f2ff"), { dir: "x", speed: 2.4, len: 3.2, op: night ? 0.4 : 0.7 });
    S(15, 0.5, 4, shore - 9.5, 0.9, -22, "#9a7448"); for (let i = 0; i < 5; i++) { S(0.7, 2.4, 0.7, shore - 3 - i * 3.4, 0, -19.8, "#6a4a2a"); S(0.7, 2.4, 0.7, shore - 3 - i * 3.4, 0, -24.2, "#6a4a2a"); }
    const boat = k.G(shore - 22, 0.3, -28); k.B(3.8, 1.2, 8, 0, 0, 0, "#c8262f", boat); k.B(3, 0.5, 6.4, 0, 1.2, 0, "#f4efe3", boat); k.B(0.3, 8, 0.3, 0, 1.2, 0, "#6a4a2a", boat); k.B(0.3, 5, 3.6, 0, 3, -0.6, "#ffffff", boat); k.B(0.3, 3, 2, 0, 3.2, 1.8, "#e8d8b0", boat);
    k.anims.push((t) => { boat.position.y = 0.3 + Math.sin(t * 1.4) * 0.25; boat.rotation.z = Math.sin(t * 1.1) * 0.07; boat.rotation.x = Math.sin(t * 0.9 + 1) * 0.05; });
    k.floaters(3, () => k.birdMesh("#f4f1ea", { wing: "#d6dae0", belly: "#ffffff", beak: "#f0b030", s: 1.3 }), [shore - 12, 13, -22], [14, 2, 11], { speed: 0.45, flapRate: 9, amp: 0.7 });
    k.perchers([[shore - 3, 2.4, -19.8], [shore - 6.4, 2.4, -24.2], [shore - 9.8, 2.4, -19.8], ...wallSpots(k, [-13, 14, 18])], () => k.birdMesh("#f4f1ea", { wing: "#9aa4b0", belly: "#ffffff", beak: "#f0b030", s: 1.2 }), { every: [2, 6], lift: 3.5 });
    const palm = (x, z) => { for (let i = 0; i < 5; i++) S(1.1, 2, 1.1, x + i * 0.35, i * 1.9, z, "#8a6a42"); const c = k.G(x + 1.9, 9.4, z, k.group); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28; const f = k.G(0, 0, 0, c); f.rotation.y = a; k.B(0.9, 0.3, 4.8, 0, 0, 2.4, "#3f9a4a", f).rotation.x = 0.35; } k.B(1, 1, 1, 0, -0.9, 0, "#7a4a22", c); const ph = k.rnd() * 6; k.anims.push((t) => { c.rotation.y = Math.sin(t * 0.8 + ph) * 0.12; c.rotation.z = Math.sin(t * 1.1 + ph) * 0.05; }); k.wall(x + 1, z, 2); };
    k.many(k.two ? 3 : 6, 2.2, "out", (x, z) => palm(x, z));
    k.many(4, 3.2, "out", (x, z, i) => umbrella(k, x, z, i % 2 ? "#c8262f" : "#2e8fc8", "#ffffff"));
    k.many(3, 2.8, "out", (x, z) => { S(4, 0.9, 4, x, 0, z, "#e2cc8a"); S(2.6, 0.9, 2.6, x, 0.9, z, "#dcc47e"); for (const dx of [-1.3, 1.3]) S(0.9, 1.5, 0.9, x + dx, 1.8, z, "#d4bb74"); S(0.2, 2.6, 0.2, x, 1.8, z, "#6a4a2a"); S(1.4, 0.9, 0.2, x + 0.7, 3.2, z, "#c8262f"); k.wall(x, z, 4); });
    k.many(4, 1.6, "out", (x, z) => { S(2.4, 1.4, 1.8, x, 0, z, "#e8d8b0", 0.5); S(1.2, 0.5, 1, x + 0.3, 1.4, z, "#c8262f", 0.5); });
    k.many(3, 2.2, "yard", (x, z) => { S(2.8, 1.8, 2.8, x, 0, z, "#9a7448"); S(2.4, 0.3, 2.4, x, 1.8, z, "#5a3e22"); S(2, 1.2, 2, x, 2.1, z, "#4a8aa0"); });
    k.many(2, 1.6, "yard", (x, z) => { S(0.4, 5, 0.4, x, 0, z, "#6a4a2a"); S(2.6, 1.6, 0.3, x + 1.3, 3.3, z, "#2e8fc8"); S(2.6, 0.5, 0.3, x + 1.3, 2.9, z, "#ffffff"); });
    k.many(2, 2.4, "yard", (x, z) => k.bench(x, z, 0, "#8a6a42"));
    k.hoppers(3, () => { const g = k.G(); k.B(1.4, 0.7, 1, 0, 0.2, 0, "#e0452f", g); for (const sx of [-1, 1]) { k.B(0.6, 0.4, 0.7, sx * 1.0, 0.4, 0.8, "#e0452f", g); k.B(0.9, 0.2, 0.2, sx * 0.9, 0.2, -0.2, "#c03a28", g); } return { g }; }, [shore + 2, 14, -34, -8], (x, z) => Math.abs(x) > 9.5, { speed: 5, hop: 0.2 });
    if (night) { for (const x of [shore - 3, shore - 9.8, shore - 16.6]) { S(0.5, 3, 0.5, x, 1.4, -22, "#2a2a2a"); k.L(1, 1, 1, x, 4.4, -22, "#ffd27a"); k.glow(x, 4.8, -22, 7, "#ffb347"); } k.glow(shore - 22, 8.2, -28, 5, "#ffe08a"); k.many(2, 1.4, "yard", (x, z) => k.lampPost(x, z, {})); door(k); }
  },

  // ── vineyard: rows of vines, grapes, baskets, a grape arbour ──
  vineyard(k, pal) {
    const { S, night } = k, grape = ["#6a2f7a", "#7a3a8a", "#5a2a6a"];
    chapel(k, pal, { roof: "#b5593b" }); well(k, pal, { roof: "#b5593b", ring: ["#d0bd96", "#a8946a"] }); bushes(k, pal, { dots: ["#7a3a8a", "#d9c1e8"] });
    const vineRows = (x, z) => { for (let r = -1; r <= 1; r++) { const rx = x + r * 3.2; for (let i = -3; i <= 3; i++) { S(0.4, 4, 0.4, rx, 0, z + i * 2, "#6a4a2a"); S(2.2, 2.4 + (i % 2) * 0.4, 1.9, rx, 0.6, z + i * 2, i % 2 ? "#4b8a3a" : "#5a9a44", i * 0.2); for (let g = 0; g < 2; g++) S(0.7, 1, 0.7, rx + (g ? 0.7 : -0.7), 0.5, z + i * 2 + (g ? 0.5 : -0.4), grape[(i + g + 3) % 3]); } S(0.18, 0.18, 14, rx, 3.6, z, "#4a3018"); } k.wall(x, z, 9.8, 14.4); };
    k.many(k.two ? 2 : 3, 7.6, "out", (x, z) => vineRows(x, z));
    k.many(3, 2.2, "out", (x, z) => { S(2.6, 1.6, 2.6, x, 0, z, "#b88a4a"); S(2.2, 0.9, 2.2, x, 1.6, z, "#7a3a8a"); S(1.2, 0.7, 1.2, x + 0.4, 2.2, z, "#9ac05a"); });
    k.many(k.two ? 2 : 4, 1.8, "out", (x, z) => k.tallTree(x, z, { c: "#3a6a3a", h: 13, w: 2.6 }));
    k.many(2, 3.2, "out", (x, z) => k.roundTree(x, z, { c1: "#7a8a52", c2: "#8c9c62", h: 3.6, r: 2.8 })); // olives
    k.many(3, 2.4, "out", (x, z) => { S(2.8, 1.4, 2.8, x, 0, z, "#9a6a3a"); S(2.4, 1.1, 2.4, x, 1.4, z, "#4b8a3a"); for (let i = 0; i < 3; i++) S(0.7, 0.7, 0.7, x + i * 0.7 - 0.7, 2.4, z, "#7a3a8a"); });
    // a grape arbour with hanging bunches that sway
    const ax = k.two ? -9 : -19, az = 19; k.reserve(ax, az, 6);
    for (const dx of [-3.4, 3.4]) for (const dz of [-3, 3]) S(0.7, 8, 0.7, ax + dx, 0, az + dz, "#6a4a2a");
    for (const dz of [-3, 3]) S(8.2, 0.7, 0.7, ax, 8, az + dz, "#6a4a2a");
    for (let i = -3; i <= 3; i++) { S(0.6, 0.6, 6.8, ax + i * 1.1, 8.5, az, "#6a4a2a"); S(1.2, 0.7, 6, ax + i * 1.1, 9, az, i % 2 ? "#4b8a3a" : "#5a9a44"); }
    const bunches = [];
    for (let i = 0; i < 7; i++) { const p = k.G(ax - 3.3 + i * 1.1, 8.4, az + (i % 2 ? 1.4 : -1.4)); k.B(0.9, 1.3, 0.9, 0, -1.3, 0, grape[i % 3], p); k.B(0.6, 0.8, 0.6, 0, -2, 0, grape[(i + 1) % 3], p); bunches.push({ p, ph: i * 1.3 }); if (night && i % 3 === 0) { k.BL(0.5, 0.7, 0.5, 0, -1, 0.7, "#ffd27a", p); k.glow(0, -0.7, 0.7, 4.5, "#ffb347", { parent: p }); } }
    k.anims.push((t) => { for (const b of bunches) { b.p.rotation.z = Math.sin(t * 1.6 + b.ph) * 0.1; b.p.rotation.x = Math.sin(t * 1.3 + b.ph) * 0.07; } });
    k.bench(ax, az + 0.3, 0, "#8a5a2e");
    k.many(3, 2.2, "yard", (x, z) => { S(2.6, 2.4, 2.6, x, 0, z, "#8a5a2e"); S(2.7, 0.3, 2.7, x, 0.9, z, "#3f4148"); S(2.7, 0.3, 2.7, x, 1.8, z, "#3f4148"); S(2.4, 1.3, 2.4, x, 2.4, z, "#8a5a2e"); });
    k.many(3, 1.8, "yard", (x, z) => { S(2.4, 1.3, 2.4, x, 0, z, "#b88a4a"); S(2, 0.7, 2, x, 1.3, z, grape[0]); });
    k.floaters(4, () => k.birdMesh("#2a3a5a", { wing: "#2a3a5a", belly: "#f4efe3", beak: "#222", s: 0.95 }), [k.two ? 0 : 3, 12, -10], [k.two ? 12 : 24, 3, 22], { speed: 0.85, flapRate: 20, amp: 0.8 });
    k.floaters(3, (i) => k.butterfly(["#f6d44a", "#ffffff", "#f0a03a"][i], "#ffffff"), [k.two ? 12 : 18, 3, -22], [4, 1.2, 14], { speed: 0.5, flapRate: 18 });
    k.hoppers(4, () => k.birdMesh("#9a7a52", { belly: "#d9c9a8", beak: "#d6a33a", s: 0.85 }), [k.YL, 8, 4, 27], (x, z) => k.yardOk(x, z, 0.6), { speed: 6 });
    if (night) { k.many(3, 1.4, "yard", (x, z) => k.lampPost(x, z, { h: 5.5 })); k.floaters(9, () => k.fly("#d8ff8a"), [0, 2.4, -22], [k.two ? 12 : 22, 1.4, 22], { speed: 0.5 }); door(k); }
  },

  // ── desert mission: adobe, cactus, mesas and a rolling tumbleweed ──
  desert(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { flat: true, roof: pal.roof, trim: "#b88a5a" }); well(k, pal, { ring: ["#d7a97a", "#a9744a"], roof: "#b5593b", wood: "#6a4a2a" }); bushes(k, pal, { dots: ["#e8588a", "#f0c246"] });
    k.many(k.two ? 3 : 6, 2.6, "out", (x, z) => cactus(k, x, z, k.R(0.8, 1.3)));
    k.many(k.two ? 1 : 2, 6.4, "out", (x, z) => { S(10, 4, 8, x, 0, z, "#c27a4a"); S(7, 4, 6, x, 4, z, "#cf8a54"); S(4, 3.4, 3.6, x + 0.5, 8, z, "#d89a64"); S(10.2, 0.5, 8.2, x, 4, z, "#a85a34"); k.wall(x, z, 10, 8); });
    k.many(5, 2.4, "out", (x, z) => { for (let i = 0; i < 6; i++) S(0.5, 3, 4.6, x, 0.2, z, "#6a9a6a", i * 0.52); k.wall(x, z, 3); }); // agave
    k.many(3, 2.4, "out", (x, z) => k.rock(x, z, 1, "#b88a5a", "#cf9e6a"));
    k.many(7, 1.4, "out", (x, z) => { for (let i = 0; i < 4; i++) S(0.2, 1 + i * 0.3, 0.2, x + i * 0.5, 0, z + (i % 2) * 0.4, "#b8a050"); });
    // an adobe wall round the yard's far side, a horno oven, clay pots and strings of chilies
    k.many(1, 2.4, "yard", (x, z) => { S(4.6, 2.6, 4.6, x, 0, z, "#d0925a"); S(3.6, 1.4, 3.6, x, 2.6, z, "#d0925a"); S(2.2, 1, 2.2, x, 4, z, "#d0925a"); S(1.4, 1.6, 0.5, x, 0.4, z + 2.3, "#2a2220"); });
    k.many(4, 1.8, "yard", (x, z) => { S(1.8, 2, 1.8, x, 0, z, "#b5593b"); S(2.2, 0.6, 2.2, x, 2, z, "#b5593b"); S(1.2, 1.4, 1.2, x, 2.6, z, "#4a8a4a"); });
    for (let x = k.YL + 2; x < -14; x += 2.6) for (let i = 0; i < 3; i++) S(0.5, 0.9, 0.5, x, 4.6 - i * 1, 3.1, "#c8262f"); // chilies on the wall
    k.many(2, 2.6, "yard", (x, z) => k.bench(x, z, 0, "#8a5a2e"));
    const weed = (z, sp, ph) => { const g = k.G(); for (let i = 0; i < 4; i++) { const b = k.B(4.2, 0.35, 0.35, 0, 1.4, 0, "#a88a4a", g); b.rotation.set(i * 0.8, i * 0.9, i * 0.5); } k.B(2.6, 2.6, 2.6, 0, 0.6, 0, "#b89a58", g); k.anims.push((t) => { const u = ((t * sp + ph) % 1); g.position.set(-40 + u * 80, 0.3 + Math.abs(Math.sin(t * 3.2 + ph * 9)) * 1.1, z); g.rotation.z = -t * 3; g.rotation.y = t * 0.6; }); };
    weed(-24, 0.045, 0.1); weed(-48, 0.035, 0.6);
    k.hoppers(3, () => { const g = k.G(); k.B(0.8, 0.45, 2.4, 0, 0.1, 0, "#5a8a4a", g); k.B(0.7, 0.4, 0.8, 0, 0.1, 1.5, "#6a9a5a", g); return { g }; }, [k.two ? 8 : 9, k.XR, -40, -8], (x, z) => k.outsideOk(x, z, 0.5), { speed: 9, hop: 0.12, pause: [0.5, 3] });
    k.floaters(2, () => k.birdMesh("#4a3a2a", { wing: "#5a4a38", belly: "#d8c8a8", beak: "#2a2a2a", s: 1.6 }), [k.two ? 0 : 4, 17, -25], [k.two ? 12 : 22, 3, 14], { speed: 0.35, flapRate: 5, amp: 0.45 });
    k.perchers(wallSpots(k, [-13, 14, 18]), () => k.birdMesh("#6a5a4a", { belly: "#d8c8a8", s: 0.9 }), { every: [3, 8] });
    if (night) { // luminarias (candles in paper bags) along the wall and the chapel's foot
      for (let x = k.YL; x < k.XR; x += 3) { if (Math.abs(x) < 11 && x > -11) continue; k.L(1.1, 1, 1.1, x, 7, 0.6, "#ffd27a"); if ((x | 0) % 2 === 0) k.glow(x, 7.8, 0.6, 5, "#ffb347"); }
      for (let z = 8; z < 26; z += 3.4) { k.L(1.1, 1, 1.1, 9.8, 0, z, "#ffd27a"); k.glow(9.8, 0.8, z, 4.4, "#ffb347"); }
      const fx = k.two ? -7 : -4, fz = 26; S(3, 0.5, 3, fx, 0, fz, "#6a4a2a"); const f = k.BL(1.4, 2, 1.4, fx, 0.5, fz, "#ff9a2a"); k.glow(fx, 2, fz, 9, "#ff8a2c"); k.anims.push((t) => { f.scale.y = 2 + Math.sin(t * 13) * 0.5; }); door(k);
    }
  },

  // ── mountain: pines, boulders, snow-capped peaks and a stream ──
  mountain(k, pal) {
    const { S, night } = k, snow = "#f2f7fd";
    chapel(k, pal, { wall: "#b9a58a", trim: "#8a7658", roof: "#6a4a3a", snow, glass: "#8fc0e0" }); well(k, pal, { roof: "#6a4a3a", snow, ring: ["#9a958c", "#76716a"], wood: "#5a3e22" }); bushes(k, pal, { snow });
    const peak = (x, z, w, h) => { for (let i = 0; i < 6; i++) { const ww = w * (1 - i / 6.4), y = (i * h) / 6; S(ww, h / 6, ww, x, y, z, i > 3 ? snow : i % 2 ? "#8a857c" : "#9a958c", i * 0.15); } k.wall(x, z, w * 0.9); k.reserve(x, z, w / 2); };
    peak(k.two ? -13 : -18, k.two ? -52 : -54, k.two ? 8 : 14, k.two ? 14 : 24); peak(k.two ? 12.8 : 17.5, -58, k.two ? 7 : 12, k.two ? 12 : 20);
    k.many(k.two ? 5 : 9, 3.2, "out", (x, z) => k.pineTree(x, z, { c: pal.bush, s: 1 + k.rnd() * 0.3, snow: k.rnd() < 0.4 ? snow : null }));
    k.many(5, 2.6, "out", (x, z) => k.rock(x, z, 1 + k.rnd() * 0.8, "#8a857c", snow));
    k.many(8, 1.6, "out", (x, z) => k.flowers(x, z, 5, 1.4, ["#ffffff", "#9ab0f0", "#f6d44a"], { h: 1 }));
    // a stream down the left, with stepping stones and light on the water
    const sxAt = (z) => (k.two ? -12.4 : -17.5) + Math.sin(z / 8) * 2.2;
    for (let z = -64; z < -6; z += 3) S(3.4, 0.14, 3.6, sxAt(z + 1.5), 0, z + 1.5, k.dim("#4aa2d4"));
    for (let z = -60; z < -8; z += 6) S(1.6, 0.5, 1.4, sxAt(z) + k.R(-1, 1), 0, z, "#8a857c", k.rnd());
    const rip = []; for (let i = 0; i < 9; i++) { const m = k.B(1.6, 0.05, 0.5, 0, 0.2, 0, k.dim("#e8f6ff")); rip.push({ m, ph: i / 9, o: k.R(-0.8, 0.8) }); }
    k.anims.push((t) => { for (const r of rip) { const u = (t * 0.08 + r.ph) % 1, z = -64 + u * 56; r.m.position.set(sxAt(z) + r.o, 0.2, z); } });
    k.many(2, 3.2, "yard", (x, z) => { for (let i = 0; i < 4; i++) S(0.9, 0.9, 3.6, x - 1.4 + i * 0.95, 0, z, "#8a5a32"); S(0.9, 0.9, 3.6, x - 0.9, 0.9, z, "#8a5a32"); S(0.9, 0.9, 3.6, x + 0.1, 0.9, z, "#8a5a32"); S(0.9, 0.9, 3.6, x - 0.4, 1.8, z, "#8a5a32"); });
    const fx = k.two ? -8 : -20, fz = 20; k.reserve(fx, fz, 4.4); for (let i = 0; i < 8; i++) S(1.2, 1.2, 1.2, fx + Math.cos(i * 0.785) * 2.4, 0, fz + Math.sin(i * 0.785) * 2.4, "#8a857c"); S(2.6, 0.5, 0.5, fx, 0.3, fz, "#5a3e22", 0.5); S(2.6, 0.5, 0.5, fx, 0.3, fz, "#5a3e22", -0.5);
    const flame = [k.BL(1.2, 1.8, 1.2, fx, 0.6, fz, "#ff8a2a"), k.BL(0.8, 1.2, 0.8, fx + 0.3, 1, fz - 0.2, "#ffd24a")];
    k.anims.push((t) => { flame[0].scale.y = 1.8 + Math.sin(t * 12) * 0.4; flame[1].scale.y = 1.2 + Math.sin(t * 15 + 1) * 0.4; });
    k.glow(fx, 2.2, fz, night ? 11 : 4, "#ff8a2c");
    k.bench(fx + 3.4, fz + 1, 1.2, "#8a5a32");
    k.floaters(1, () => k.birdMesh("#4a3a2a", { wing: "#5a4a38", belly: "#e8d8b8", beak: "#e8a030", s: 2 }), [k.two ? 0 : -2, 20, -30], [k.two ? 12 : 18, 3, 14], { speed: 0.3, flapRate: 4, amp: 0.4 });
    k.hoppers(2, () => quad(k, { body: "#f4f1ea", leg: "#6a5a4a", s: 0.9, horns: "#3a3a3a" }), [9, k.XR, -34, -10], (x, z) => Math.abs(x) > 10.5, { speed: 5, hop: 1.1 });
    const clouds = [0, 1].map((i) => { const g = k.G(); k.B(7, 2.4, 3.4, 0, 0, 0, "#ffffff", g); k.B(4.4, 2, 3.2, -1, 2.2, 0, "#ffffff", g); k.B(3.4, 1.6, 3, 2.6, 1.6, 0, "#f2f6fb", g); return g; });
    k.anims.push((t) => { clouds.forEach((g, i) => { const u = (t * 0.012 + i * 0.5) % 1; g.position.set(-46 + u * 92, 21 + i * 2, -34 - i * 14); }); });
    k.perchers(wallSpots(k, [-13, 14]), () => k.birdMesh("#3a3a44", { belly: "#8a8a94", s: 0.9 }), { every: [3, 8] });
    if (night) { k.many(2, 1.4, "yard", (x, z) => k.lampPost(x, z, { h: 5.5 })); door(k); }
  },

  // ── Easter: lilies, pastel banners, lambs and the cross with its white cloth ──
  easter(k, pal) {
    const { S, night } = k, pastel = ["#f4a6c0", "#f6e27a", "#a8d8f0", "#b9a4f0", "#9be0b0", "#ffd0a8"];
    chapel(k, pal, { roof: "#a8c8f0", trim: "#e8dcc4", glass: "#c0dcf4" }); well(k, pal, { roof: "#f4a6c0", ring: ["#efe6d2", "#d6c9ac"] }); bushes(k, pal, { dots: pastel });
    const lily = (x, z) => { S(0.25, 3, 0.25, x, 0, z, "#3f9a4a"); S(0.9, 0.5, 0.9, x, 2.6, z, "#ffffff"); S(1.5, 0.5, 1.5, x, 3.0, z, "#ffffff", 0.7); S(0.4, 0.4, 0.4, x, 3.1, z, "#f6d44a"); };
    k.many(10, 2.2, "out", (x, z) => { for (let i = 0; i < 6; i++) lily(x + k.R(-1.8, 1.8), z + k.R(-1.8, 1.8)); });
    k.many(8, 2, "out", (x, z) => k.flowers(x, z, 8, 2, pastel, { h: 1.3 }));
    k.many(k.two ? 3 : 5, 3.4, "out", (x, z, i) => k.roundTree(x, z, { c1: "#7ed08a", c2: i % 2 ? "#f4c0d4" : "#ffffff", h: 3.8, r: 3, c3: "#ffffff" }));
    k.many(9, 1, "out", (x, z) => { S(0.9, 1.2, 0.9, x, 0, z, k.pick(pastel), k.rnd()); S(0.95, 0.25, 0.95, x, 0.5, z, "#ffffff", k.rnd()); }); // painted eggs in the grass
    k.many(5, 1, "yard", (x, z) => { S(0.9, 1.2, 0.9, x, 0, z, k.pick(pastel), k.rnd()); S(0.95, 0.25, 0.95, x, 0.5, z, "#ffffff", k.rnd()); });
    k.many(3, 3, "yard", (x, z) => k.bed(x, z, 5, 3, ["#f4a6c0", "#f6e27a", "#ffffff", "#b9a4f0"]));
    // the cross with its white cloth
    const cx = k.two ? -9 : -20, cz = 17; k.reserve(cx, cz, 4.4);
    S(5, 0.7, 5, cx, 0, cz, "#e8dcc4"); S(3.4, 0.7, 3.4, cx, 0.7, cz, "#d6c9ac"); S(0.9, 10, 0.9, cx, 1.4, cz, "#8a6a44"); S(5, 0.9, 0.9, cx, 8, cz, "#8a6a44");
    const cloth = k.G(cx + 2.5, 8.8, cz); k.B(0.5, 4.2, 1.4, 0, -4.2, 0, "#ffffff", cloth); k.B(0.5, 0.6, 1.5, 0, -4.4, 0, "#f6d44a", cloth); k.anims.push((t) => { cloth.rotation.z = Math.sin(t * 2) * 0.06; });
    for (let i = 0; i < 7; i++) lily(cx + Math.cos(i) * 2.7, cz + Math.sin(i) * 2.7 + 0.4);
    // banners on poles, waving
    const bans = [[k.YL + 1, 8], [-6, 27], [k.two ? 13 : 20, 4.4]];
    for (const [x, z] of bans) if (Math.abs(x) < k.XR) { S(0.5, 12, 0.5, x, 0, z, "#8a6a44"); S(0.8, 0.8, 0.8, x, 12, z, "#f6d44a"); for (let i = 0; i < 3; i++) k.flag(x, 11.6 - i * 3.4, z, 3.6, 2.8, pastel[(i * 2 + 1) % 6], { amp: 0.5, speed: 2.8, ph: i + x }); }
    for (const z of [-18, -36, -54]) for (const sx of [-1, 1]) { const x = sx * 10.4; if (Math.abs(x) > k.XR) continue; S(0.5, 9, 0.5, x, 0, z, "#8a6a44"); k.flag(x - sx * 0.2, 9, z, 3, 2.4, pastel[Math.abs((z / 18) | 0) % 6], { hex2: "#ffffff", amp: 0.5, ph: z }); if (sx > 0 || !k.two) k.wall(x, z, 1); }
    // lambs
    const lamb = () => quad(k, { body: "#fbf8f0", head: "#2a2a2a", leg: "#2a2a2a", s: 0.85, ears: "#2a2a2a", fluff: "#ffffff", tail: "#ffffff" });
    k.hoppers(k.two ? 3 : 5, lamb, [9.5, k.XR, -46, -10], (x, z) => Math.abs(x) > 10, { speed: 4, hop: 0.7 });
    k.hoppers(2, lamb, [k.YL, 8, 4, 27], (x, z) => k.yardOk(x, z, 1.2), { speed: 4, hop: 0.7 });
    k.floaters(5, (i) => k.butterfly(pastel[i], "#ffffff"), [k.two ? 12 : 17, 3.5, -24], [4.5, 1.2, 16], { speed: 0.5, flapRate: 18 });
    k.perchers([...wallSpots(k, [-13, -17, 13, 16]), [cx, 9.2, cz]], dove(k), { every: [2.5, 7] });
    if (night) { for (let i = 0; i < 4; i++) { S(0.6, 1.4, 0.6, cx + Math.cos(i * 1.57 + 0.7) * 2.2, 0, cz + Math.sin(i * 1.57 + 0.7) * 2.2, "#fdf7ee"); k.L(0.4, 0.5, 0.4, cx + Math.cos(i * 1.57 + 0.7) * 2.2, 1.4, cz + Math.sin(i * 1.57 + 0.7) * 2.2, "#ffd24a"); k.glow(cx + Math.cos(i * 1.57 + 0.7) * 2.2, 2, cz + Math.sin(i * 1.57 + 0.7) * 2.2, 5, "#ffcf86"); } k.many(2, 1.4, "yard", (x, z) => k.lampPost(x, z, {})); door(k); k.floaters(7, () => k.fly("#f8f0a0"), [0, 2.4, -20], [k.two ? 12 : 22, 1.4, 22], { speed: 0.5 }); }
  },

  // ── Christmas: a lit tree, a star over the gate, a crib, snow ──
  christmas(k, pal) {
    const { S, night } = k, snow = "#f2f7fd", bulbs = ["#ff4a4a", "#ffd24a", "#4ad0ff", "#6aff7a", "#ff8ad8"];
    chapel(k, pal, { wall: "#e8dcc4", trim: "#a89a80", roof: "#2e6a44", roofDk: "#24583a", snow, glass: "#ffd98a" }); well(k, pal, { snow, roof: "#8a2a2a", ring: ["#9aa0aa", "#7a808a"] }); bushes(k, pal, { snow, c1: "#1f5a3a", c2: "#2a7048" });
    const XIr = k.two ? 13.2 : 24.5;
    const lit = (x, y, z, ci) => { k.L(0.55, 0.55, 0.55, x, y, z, bulbs[ci % 5]); };
    const xmasTree = (x, z, s = 1, dyn = false) => {
      S(1.4 * s, 3 * s, 1.4 * s, x, 0, z, "#5a3b22");
      for (let i = 0; i < 5; i++) { const w = (7 - i * 1.35) * s; S(w, 2.4 * s, w, x, (2.2 + i * 2.2) * s, z, i % 2 ? "#1f6a3a" : "#2a7a46", i * 0.4); S(w + 0.1, 0.45, w + 0.1, x, (4.2 + i * 2.2) * s, z, snow, i * 0.4); }
      for (let i = 0; i < 14; i++) { const a = i * 2.4, lvl = i % 5, r = (3.3 - lvl * 0.65) * s; lit(x + Math.cos(a) * r, (3 + lvl * 2.2) * s, z + Math.sin(a) * r, i); if (night && i % 3 === 0) k.glow(x + Math.cos(a) * r, (3.2 + lvl * 2.2) * s, z + Math.sin(a) * r, 3.4, bulbs[i % 5], { ph: i }); }
      S(1.4, 1.4, 1.4, x, 13 * s, z, "#ffd24a"); k.L(0.8, 0.8, 0.8, x, 13.3 * s, z, "#ffe98a"); k.glow(x, 14 * s, z, night ? 8 : 4, "#ffd24a"); k.wall(x, z, 3.6 * s);
    };
    k.many(1, 5.4, "yard", (x, z) => xmasTree(x, z, 1.15));
    for (const z of [-16, -32, -48]) for (const sx of [-1, 1]) { const x = sx * (10.8 + k.R(0, 2.5)), zz = z + k.R(-3, 3); if (Math.abs(x) <= (sx > 0 ? XIr : k.XR) - 1.5) { xmasTree(x, zz, 0.8); k.reserve(x, zz, 4); } }
    k.many(k.two ? 3 : 6, 3.2, "out", (x, z) => k.pineTree(x, z, { c: "#245a3a", snow }));
    // the star over the gate (turning, glowing)
    const star = k.G(0, 14.5, 0), sp = "#ffe27a"; // (where the cross is on the other gates)
    k.BL(2.2, 2.2, 0.8, 0, 0.4, 0, sp, star); const d = k.BL(2.2, 2.2, 0.8, 0, 0.4, 0, sp, star); d.rotation.z = 0.785; k.BL(5.4, 0.8, 0.7, 0, 1.1, 0, sp, star); k.BL(0.8, 5.4, 0.7, 0, -1.2, 0, sp, star);
    const sg = k.halo(0, 16.5, 0, 1, "#ffd24a"); k.anims.push((t) => { star.rotation.y = Math.sin(t * 0.8) * 0.4; sg.scale.setScalar((night ? 12 : 6) * (1 + Math.sin(t * 3) * 0.1)); });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; S(0.9, 0.9, 0.9, Math.cos(a) * 2.1, 9.6 + Math.sin(a) * 2.1 + 1.5, -2.6, "#215734"); } S(1.6, 1.3, 0.8, 0, 8.3, -2.6, "#c8262f"); // wreath and bow (over the door)
    // the crib
    const bx = k.two ? -8.6 : -20, bz = 20; k.reserve(bx, bz, 6);
    for (const dx of [-3, 3]) for (const dz of [-2.4, 2.4]) S(0.6, 5, 0.6, bx + dx, 0, bz + dz, "#6a4a2a");
    S(8, 0.8, 6.6, bx, 5, bz, "#d8b04a"); S(6.4, 0.8, 5, bx, 5.8, bz, "#e0be5a"); S(4.4, 0.8, 3.4, bx, 6.6, bz, "#e8cc6a"); S(7.6, 0.2, 6, bx, 0, bz, "#d8b04a");
    S(2.6, 1, 1.4, bx, 0.2, bz + 0.6, "#8a5a2e"); S(2.2, 0.4, 1, bx, 1.2, bz + 0.6, "#fff6d8"); S(0.8, 0.8, 0.8, bx, 1.5, bz + 0.6, "#f4d8b8");
    S(1.2, 2.4, 1.2, bx - 2.2, 0, bz - 0.6, "#3f6fc0"); S(0.9, 0.9, 0.9, bx - 2.2, 2.4, bz - 0.6, "#f4d8b8"); S(1.2, 2.4, 1.2, bx + 2.2, 0, bz - 0.6, "#8a5a2e"); S(0.9, 0.9, 0.9, bx + 2.2, 2.4, bz - 0.6, "#f4d8b8");
    S(1.6, 1.4, 2.4, bx - 1.6, 0, bz + 1.8, "#8a6a4a"); S(1.2, 1.2, 1.2, bx - 1.6, 1.4, bz + 2.7, "#8a6a4a"); S(1.4, 1.2, 2, bx + 1.8, 0, bz + 1.9, "#a08a76"); S(1, 1, 1, bx + 1.8, 1.2, bz + 2.6, "#a08a76");
    k.L(0.9, 0.9, 0.9, bx, 6, bz + 0.6, "#ffe49a"); k.glow(bx, 2.2, bz + 1, night ? 10 : 5, "#ffcf6a"); k.glow(bx, 7, bz, night ? 8 : 3, "#ffd24a");
    k.many(3, 2, "yard", (x, z) => { S(2.2, 1.8, 2.2, x, 0, z, k.pick(["#c8262f", "#2e5fa8", "#2f8a4c"])); S(0.4, 1.9, 2.3, x, 0, z, "#ffd24a"); S(2.3, 0.4, 0.4, x, 0.7, z, "#ffd24a"); });
    k.many(2, 1.6, "yard", (x, z) => k.lampPost(x, z, { h: 6, hex: "#ffcf86" }));
    k.many(3, 2.6, "yard", (x, z) => { S(4.6, 1.5, 3, x, 0, z, snow); S(3, 1, 2, x, 1.5, z, snow); });
    k.falling(k.two ? 28 : 48, { colors: ["#ffffff", "#e8f2ff"], size: 0.42, thick: 0.42, speed: 2.4, top: 26, area: k.two ? [-17, 17, -60, 28] : [-34, 34, -60, 28], sway: 1.2, spin: 0 });
    k.perchers(wallSpots(k, [-14, -18, 14], 7.5), () => k.birdMesh("#7a3a2a", { wing: "#5a3a30", belly: "#c8402a", s: 0.9 }), { every: [3, 8] });
    if (night) { door(k); for (let i = 0; i < 6; i++) k.glow(-6 + i * 2.4, 12.4, -2.8, 3.6, bulbs[i % 5], { ph: i }); }
    for (let i = 0; i < 6; i++) k.L(0.6, 0.6, 0.6, -6 + i * 2.4, 11.8, -2.8, bulbs[i % 5]); // lights along the lintel
  },

  // ── rainbow: fresh after the rain, puddles, frogs and a rainbow over the gate ──
  rainbow(k, pal) {
    const { S, night } = k, THREE = k.THREE, cols = ["#e23b3b", "#f08a24", "#f5d22c", "#3aa655", "#2f7de1", "#6b3fa0"];
    chapel(k, pal, { roof: "#7a8ab8", trim: "#aab4bc" }); well(k, pal, { roof: "#7a8ab8", ring: ["#bcc5cc", "#8a98a6"], water: "#4a8ac0" }); bushes(k, pal, { dots: ["#f4a6c0", "#ffffff", "#f6d44a"] });
    // the rainbow: half see-through, unlit, with a soft glow along it (as in Garden Givers)
    const R0 = 15, z0 = -6;
    cols.forEach((c, b) => { // (one merged mesh a band: voxel steps along the arc)
      const r = R0 - b * 1.1, n = 44, add = k.merged(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: night ? 0.45 : 0.5, depthWrite: false })), seen = new Set();
      for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n), x = Math.round(-Math.cos(a) * r), y = Math.round(Math.sin(a) * r * 0.95), key = x + "," + y; if (seen.has(key)) continue; seen.add(key); add(1.1, 1.1, 0.6, x, y, z0); }
    });
    const glows = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * ((i + 0.5) / 9), h = k.halo(-Math.cos(a) * (R0 - 3.4), Math.sin(a) * (R0 - 3.4) * 0.95, z0 + 0.4, 7.5, cols[(i * 6 / 9) | 0]); h.material = h.material.clone(); return h; });
    k.anims.push((t) => { glows.forEach((h, i) => { h.material.opacity = (night ? 0.42 : 0.2) + Math.sin(t * 1.3 + i) * 0.05; }); });
    // puddles with rings spreading
    const sky = night ? "#3a4a7a" : "#8ec8f0", rings = [];
    const puddle = (x, z, w, d) => { S(w, 0.14, d, x, 0, z, night ? "#2a3a6a" : "#5aa0d8"); S(w * 0.6, 0.16, d * 0.5, x - w * 0.1, 0, z - d * 0.1, sky); };
    k.many(k.two ? 3 : 6, 3, "out", (x, z) => { puddle(x, z, k.R(4, 6.4), k.R(2.6, 4)); const m = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false }); const g = k.G(x, 0.2, z); for (const [w, d, px, pz] of [[3, 0.2, 0, 1.5], [3, 0.2, 0, -1.5], [0.2, 3, 1.5, 0], [0.2, 3, -1.5, 0]]) { const o = new THREE.Mesh(k.box, m); o.scale.set(w, 0.05, d); o.position.set(px, 0, pz); g.add(o); } rings.push({ g, m, ph: k.rnd() }); });
    k.many(4, 3, "yard", (x, z) => puddle(x, z, k.R(3.4, 5), k.R(2.2, 3.4)));
    k.anims.push((t) => { for (const r of rings) { const u = (t * 0.4 + r.ph) % 1; r.g.scale.setScalar(0.3 + u * 0.8); r.m.opacity = (1 - u) * 0.8; } });
    k.many(k.two ? 3 : 6, 3.4, "out", (x, z) => k.roundTree(x, z, { c1: "#3fa65a", c2: "#5ac078", h: 4, r: 3.1 }));
    k.many(10, 2.2, "out", (x, z) => k.flowers(x, z, 8, 2.1, ["#ffffff", "#f6d44a", "#f4a6c0", "#b9a4f0", "#ff8a5a"]));
    k.many(5, 1.2, "out", (x, z) => { S(0.7, 1, 0.7, x, 0, z, "#f4efe3"); S(2.2, 0.9, 2.2, x, 1, z, "#e04a4a"); S(0.5, 0.2, 0.5, x - 0.5, 1.9, z, "#ffffff"); S(0.5, 0.2, 0.5, x + 0.6, 1.9, z + 0.4, "#ffffff"); }); // red mushrooms
    k.many(3, 2.6, "yard", (x, z) => k.bench(x, z, 0, "#8a5a2e"));
    k.many(2, 1.6, "yard", (x, z) => k.lampPost(x, z, { hex: "#ffd27a" }));
    const frog = () => { const g = k.G(); k.B(1.4, 0.9, 1.6, 0, 0, 0, "#4cae4c", g); k.B(1.1, 0.7, 0.9, 0, 0.5, 0.9, "#5cc05c", g); for (const sx of [-1, 1]) k.B(0.4, 0.4, 0.4, sx * 0.4, 1.1, 1.0, "#ffffff", g); return { g }; };
    k.hoppers(3, frog, [9.5, k.XR, -40, -10], (x, z) => Math.abs(x) > 10, { speed: 6, hop: 1.1 });
    k.hoppers(2, frog, [k.YL, 8, 4, 27], (x, z) => k.yardOk(x, z, 0.8), { speed: 6, hop: 1.1 });
    k.floaters(4, (i) => k.butterfly(["#f6d44a", "#f4a6c0", "#ffffff", "#b9a4f0"][i], "#ffffff"), [k.two ? 12 : 17, 3.5, -22], [4.5, 1.2, 16], { speed: 0.5, flapRate: 18 });
    const cl = [0, 1].map((i) => { const g = k.G(); k.B(7, 2.4, 3.4, 0, 0, 0, "#ffffff", g); k.B(4.4, 2, 3.2, -1, 2.2, 0, "#ffffff", g); k.B(3.4, 1.6, 3, 2.6, 1.6, 0, "#f2f6fb", g); return g; });
    k.anims.push((t) => { cl.forEach((g, i) => { const u = (t * 0.014 + i * 0.5) % 1; g.position.set(-46 + u * 92, 22 + i * 2, -40 - i * 10); }); });
    k.perchers(wallSpots(k, [-13, -17, 14, 18]), () => k.birdMesh("#2e7de1", { wing: "#3a8af0", belly: "#f4efe3", s: 0.9 }), { every: [2.5, 7] });
    if (night) { k.floaters(9, () => k.fly("#c8e6ff"), [0, 2.4, -20], [k.two ? 12 : 22, 1.4, 22], { speed: 0.5 }); door(k); }
  },

  // ── castle: crenellated walls, towers with flags, a moat and a bridge under the path ──
  castle(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { roof: "#2e5fa8", wall: "#cfc9bd", trim: "#a8a39a" }); well(k, pal, { roof: "#2e5fa8", ring: ["#a8a39a", "#7e7a72"] }); bushes(k, pal);
    for (let x = 12.5; x < k.XR + 6; x += 4.2) for (const sx of [-1, 1]) if (Math.abs(x) < k.XR + 3) S(2.2, 1.7, 3.4, sx * x, 7, 0, pal.stone);
    const tower = (x) => {
      S(8, 17, 8, x, 0, 0, pal.stone); S(8.8, 1, 8.8, x, 17, 0, pal.stoneDk); for (const dx of [-3.2, 0, 3.2]) for (const dz of [-3.2, 0, 3.2]) if (dx || dz) if (Math.abs(dx) === 3.2 || Math.abs(dz) === 3.2) S(1.6, 1.6, 1.6, x + dx, 18, dz, pal.stoneDk);
      S(0.8, 3.4, 0.5, x, 8, 4.1, "#2a2220"); S(0.8, 3.4, 0.5, x, 12, 4.1, "#2a2220"); k.L(2, 2.4, 0.4, x, 10, 4.1, night ? LIT : "#3a3a44");
      S(0.5, 6, 0.5, x, 18, 0, "#6b4622"); k.flag(x + 0.2, 23.4, 0, 4.6, 3, "#2e5fa8", { hex2: "#f0c246", amp: 0.5 }); k.wall(x, 0, 8, 4.4);
    };
    tower(k.two ? -14 : -22); if (!k.two) tower(22);
    // the moat, with a bridge under the path
    const mz = -6.2; S(80, 0.18, 6.4, -46.6, 0, mz, k.dim("#2f9ad8")); S(80, 0.18, 6.4, 46.6, 0, mz, k.dim("#2f9ad8")); for (const dz of [-3.5, 3.5]) { S(80, 0.4, 0.8, -46.6, 0, mz + dz, pal.stoneDk); S(80, 0.4, 0.8, 46.6, 0, mz + dz, pal.stoneDk); }
    k.walls.push({ x: -46.6, z: mz, w: 80, d: 6.4 }, { x: 46.6, z: mz, w: 80, d: 6.4 }); k.reserve(0, mz, 5);
    S(12.4, 0.16, 7.2, 0, 0, mz, "#8a5a2e"); for (let i = -5; i <= 5; i++) S(0.12, 0.2, 7.2, i * 1.1, 0, mz, "#6a4a2a"); for (const sx of [-1, 1]) { S(0.7, 1.7, 0.7, sx * 6.6, 0, mz - 3.4, "#6a4a2a"); S(0.7, 1.7, 0.7, sx * 6.6, 0, mz + 3.4, "#6a4a2a"); S(0.4, 0.4, 7.2, sx * 6.6, 1.3, mz, "#6a4a2a"); }
    k.ripples(-40, -7, mz - 2.2, mz + 2.2, 0.2, 14, k.dim("#cfe8f8"), { dir: "x", speed: 1.2, len: 3, op: night ? 0.35 : 0.6 }); k.ripples(7, 40, mz - 2.2, mz + 2.2, 0.2, 14, k.dim("#cfe8f8"), { dir: "x", speed: 1.2, len: 3, op: night ? 0.35 : 0.6 });
    const swan = k.G(); k.B(1.6, 1.2, 3, 0, 0, 0, "#ffffff", swan); k.B(0.6, 2.2, 0.6, 0, 0.8, 1.4, "#ffffff", swan); k.B(0.8, 0.7, 1, 0, 2.8, 1.7, "#ffffff", swan); k.B(0.5, 0.3, 0.7, 0, 2.9, 2.4, "#f08a24", swan);
    k.anims.push((t) => { const u = (t * 0.03) % 2, x = u < 1 ? -34 + u * 24 : -10 - (u - 1) * 24; swan.position.set(x, 0.2 + Math.sin(t * 2) * 0.08, mz - 0.4 + Math.sin(t * 0.7) * 0.9); swan.rotation.y = u < 1 ? Math.PI / 2 : -Math.PI / 2; });
    k.many(k.two ? 3 : 5, 3.4, "out", (x, z) => k.roundTree(x, z, { c1: "#3f7a3f", c2: "#4f8f4f", h: 4.4, r: 3.3 }));
    k.many(2, 3.4, "out", (x, z) => tent(k, x, z, "#c8262f", "#ffffff", { w: 7, len: 7 })); // tournament tents
    k.many(3, 2, "out", (x, z) => { S(0.5, 7, 0.5, x, 0, z, "#6b4622"); k.flag(x, 7, z, 3, 2.2, k.pick(["#c8262f", "#2e5fa8", "#f0c246"]), { amp: 0.5 }); });
    k.many(2, 2.4, "out", (x, z) => k.rock(x, z, 1.1, "#8a857c", "#a39f98"));
    k.many(2, 2.4, "yard", (x, z) => { S(0.6, 6.4, 0.6, x, 0, z, "#6a4a2a"); S(3.4, 0.6, 0.6, x, 3.8, z, "#6a4a2a"); S(2.2, 3, 1.4, x, 0.6, z, "#b8a888"); S(1.8, 1.8, 1.8, x, 5.2, z, "#9aa3ad"); S(2.4, 1.6, 0.5, x + 0.2, 1.6, z + 0.9, "#2e5fa8"); k.wall(x, z, 3); });
    k.many(1, 3, "yard", (x, z) => { S(6, 0.5, 1, x, 0.8, z, "#6a4a2a"); for (let i = 0; i < 4; i++) { S(0.3, 7, 0.3, x - 2 + i * 1.3, 0.8, z, "#8a5a2e"); S(0.5, 1.2, 0.3, x - 2 + i * 1.3, 7.6, z, "#b8c0c8"); } S(0.7, 4, 0.7, x - 3.2, 0, z, "#6a4a2a"); S(0.7, 4, 0.7, x + 3.2, 0, z, "#6a4a2a"); });
    k.many(1, 2.4, "yard", (x, z) => { S(0.5, 3, 0.5, x, 0, z, "#6a4a2a"); S(3, 3, 0.5, x, 3, z, "#f4efe3"); S(2, 2, 0.6, x, 3.5, z, "#c8262f"); S(1, 1, 0.7, x, 4, z, "#f4efe3"); });
    for (const [x, z] of [[k.YL + 1, 9], [-4, 26]]) if (Math.abs(x) < k.XR) { S(0.5, 9, 0.5, x, 0, z, "#6b4622"); k.flag(x, 9, z, 3.2, 4.6, "#2e5fa8", { hex2: "#f0c246", amp: 0.45 }); }
    k.floaters(1, () => k.birdMesh("#6a4a2a", { wing: "#7a5a38", belly: "#e8d8b8", beak: "#e8a030", s: 1.6 }), [k.two ? 0 : 6, 21, -26], [k.two ? 12 : 20, 3, 14], { speed: 0.33, flapRate: 5, amp: 0.45 });
    k.perchers(wallSpots(k, [-14, 15, 19], 8.7), () => k.birdMesh("#3a3a44", { belly: "#8a8a94", s: 0.9 }), { every: [3, 8] });
    if (night) { const torch = (x, z) => { S(0.4, 2.6, 0.4, x, 0, z, "#3a2a1e"); const f = k.BL(0.9, 1.2, 0.9, x, 2.6, z, "#ff9a3c"); k.glow(x, 3.4, z, 8, "#ff8a2c"); k.anims.push((t) => { f.scale.y = 1.2 + Math.sin(t * 11 + x) * 0.35; }); }; for (const sx of [-1, 1]) { torch(sx * 7, -10.2); } torch(-8, 25.5); torch(2, 7); door(k); }
  },

  // ── a duck pond outside, with ducks, lily pads and reeds ──
  pond(k, pal) {
    const { S, night } = k, px = k.two ? 12.8 : 19.4, rx = k.two ? 2.9 : 5, pz = -26, rz = 9.5;
    chapel(k, pal, { roof: "#8a5a3a" }); well(k, pal, { roof: "#8a5a3a" }); bushes(k, pal, { dots: ["#f4c6cf", "#ffffff"] });
    S(2 * rx + 2.4, 0.08, 2 * rz - 3, px, 0, pz, "#cdbb8a"); S(2 * rx - 3, 0.08, 2 * rz + 2, px, 0, pz, "#cdbb8a");
    S(2 * rx, 0.16, 2 * rz - 4, px, 0, pz, k.dim("#4a9bd0")); S(2 * rx - 4, 0.17, 2 * rz, px, 0, pz, k.dim("#4a9bd0")); S(2 * rx - 3.2, 0.18, 2 * rz - 3.2, px + 0.3, 0, pz, k.dim("#5aacde"));
    if (!k.two) k.walls.push({ x: px, z: pz, w: 2 * rx + 1.4, d: 2 * rz + 1.4 }); k.reserve(px, pz, rx + 4);
    k.ripples(px - rx + 1, px + rx - 1, pz - rz + 2, pz + rz - 2, 0.22, 12, k.dim("#e0f4ff"), { dir: "z", speed: 0.7, len: 2.4, op: night ? 0.3 : 0.55 });
    for (let i = 0; i < 7; i++) { const lx = px + k.R(-rx + 1.2, rx - 1.2), lz = pz + k.R(-rz + 2, rz - 2); S(1.8, 0.1, 1.8, lx, 0.15, lz, "#3f9a4a", k.rnd() * 3); if (i % 2) { S(0.7, 0.4, 0.7, lx, 0.2, lz, "#f4a6c0"); S(0.4, 0.5, 0.4, lx, 0.2, lz, "#ffffff"); } }
    const ducks = Array.from({ length: k.two ? 3 : 4 }, (_, i) => ({ d: duck(k, i === 1 ? { body: "#a8895a", head: "#f4efe3" } : i === 3 ? { body: "#8a6a42", head: "#2f7a4a" } : {}), ph: i * 1.7, sp: 0.2 + i * 0.05, px: 0, pz: 0 }));
    k.anims.push((t) => { for (const d of ducks) { const a = t * d.sp + d.ph, x = px + Math.cos(a) * (rx - 1.8) * (1 - (d.ph % 2) * 0.2), z = pz + Math.sin(a) * (rz - 2.8); d.d.g.rotation.y = Math.atan2(x - d.px, z - d.pz); d.d.g.position.set(x, 0.3 + Math.sin(t * 2.2 + d.ph) * 0.08, z); d.d.g.rotation.z = Math.sin(t * 2 + d.ph) * 0.05; d.px = x; d.pz = z; } });
    const reeds = [];
    for (let i = 0; i < (k.two ? 6 : 12); i++) { const a = (i / 12) * 6.28 + 0.3, rr = k.R(0.9, 1.15), rxp = px + Math.cos(a) * (rx + 0.2) * rr * (k.two ? 0.9 : 1), rzp = pz + Math.sin(a) * (rz + 0.2) * rr; if (!k.two && rxp < 13.2) continue; const p = k.G(rxp, 0, rzp); k.B(0.2, 4.4, 0.2, 0, 0, 0, "#5a8a3a", p); k.B(0.5, 1.3, 0.5, 0, 3.6, 0, "#6a4a2a", p); k.B(0.15, 3, 0.15, 0.5, 0, 0.2, "#4a7a30", p); reeds.push({ p, ph: i * 1.1 }); }
    k.anims.push((t) => { for (const r of reeds) { r.p.rotation.z = Math.sin(t * 1.3 + r.ph) * 0.1; r.p.rotation.x = Math.sin(t * 1.1 + r.ph * 1.4) * 0.07; } });
    const lx = px - rx - 1; for (let i = 0; i < 4; i++) S(2.6, 0.5, 1.3, lx + 0.8 + i * 0.4, 0.5, pz + 7 - i * 1.4, "#9a7448", 0.3); S(3.2, 0.4, 5.6, lx - 0.3, 0.6, pz + 3, "#9a7448", 0.0); // a little jetty
    k.floaters(3, () => { const g = k.G(); k.B(0.3, 0.3, 1.8, 0, 0, 0, "#2a8aa0", g); return { g, wings: [k.wingOf(g, -1, 1.2, 0.5, "#cfe8f0", 0.2), k.wingOf(g, 1, 1.2, 0.5, "#cfe8f0", 0.2)] }; }, [px, 2.6, pz], [rx - 1, 1, rz - 2], { speed: 1.1, flapRate: 40, amp: 0.7 });
    k.many(2, 3.6, "out", (x, z) => { S(1.5, 6, 1.5, x, 0, z, "#6b5a3a"); S(7.6, 2, 7.6, x, 5, z, "#7aae5a", 0.4); S(6, 1.6, 6, x, 7, z, "#8cc06a", -0.4); for (let i = 0; i < 8; i++) S(0.5, 4 - (i % 3), 0.5, x + Math.cos(i * 0.785) * 3.5, 2 + (i % 3), z + Math.sin(i * 0.785) * 3.5, "#9acc72"); k.wall(x, z, 2.4); }); // a weeping willow
    k.many(k.two ? 3 : 5, 3.4, "out", (x, z) => k.roundTree(x, z, { c1: pal.bush, c2: pal.bushTop, h: 4, r: 3 }));
    k.many(7, 2.2, "out", (x, z) => k.flowers(x, z, 8, 2.1, ["#ffffff", "#f6d44a", "#f4a6c0", "#b9a4f0"]));
    k.many(4, 2, "out", (x, z) => k.rock(x, z, 0.9));
    k.many(3, 2.6, "yard", (x, z) => { S(4.6, 0.8, 3, x, 0, z, "#8a7a60"); S(3.8, 0.2, 2.2, x, 0.6, z, "#4a9bd0"); S(1.2, 0.1, 1.2, x + 0.6, 0.7, z, "#3f9a4a"); }); // a bird bath or two
    k.many(2, 2.4, "yard", (x, z) => k.bench(x, z, 0, "#8a5a2e"));
    const dk = () => duck(k, { s: 0.8 });
    k.hoppers(3, dk, [k.YL, 8, 4, 27], (x, z) => k.yardOk(x, z, 1), { speed: 3.4, hop: 0.25 });
    k.floaters(3, (i) => k.butterfly(["#ffffff", "#f6d44a", "#f4a6c0"][i], "#ffffff"), [k.two ? -12 : -17, 3.5, -22], [4.5, 1.2, 14], { speed: 0.5, flapRate: 18 });
    k.perchers(wallSpots(k, [-13, -17, 14]), dove(k), { every: [2.5, 7] });
    if (night) { k.floaters(11, () => k.fly("#d8ff8a"), [px, 1.8, pz], [rx + 2, 1.2, rz + 2], { speed: 0.6 }); for (const z of [pz + 7, pz + 3]) { S(0.4, 3.4, 0.4, lx - 1.9, 0, z, "#2a2a2a"); k.L(1, 1, 1, lx - 1.9, 3.4, z, "#ffd27a"); k.glow(lx - 1.9, 3.9, z, 7, "#ffb347"); } k.many(2, 1.4, "yard", (x, z) => k.lampPost(x, z, {})); door(k); }
  },
};
void WELL;
