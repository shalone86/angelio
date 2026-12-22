// More dinner dishes in the style of the Convent Kitchen's (food-voxels.js), in many colors, for dinner scenes in the
// 3D lessons (his note, Dec 22, 2026: the kitchen's dishes lean toward green). They are not part of the kitchen game.
// Same axes: x = left->right, y = front(0)->back, z = up (0 on the table). `course` says where a dish goes in a meal and
// `hue` its main color, so `pickSupper` never puts two dishes of one color side by side.
import { VoxelGrid, tex } from "./food-voxels.js";

const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(Math.cos(a0 + (i / n) * Math.PI * 2), Math.sin(a0 + (i / n) * Math.PI * 2), i); };
const wob = (x, y, k = 0) => ((Math.imul(x * 7 + k * 31 + 5, 73856093) ^ Math.imul(y * 11 + 3, 19349663)) >>> 0) % 100 / 100;

const BUILDERS = {
  // red: spaghetti with tomato sauce and three meatballs on a white plate with a red rim
  spaghetti(v) {
    v.plate(11, 11, 0, 11, 11, "#fbf8f0", "#c0392b");
    for (let z = 2; z <= 5; z++) { const r = [7.6, 7, 5.6, 3.8][z - 2]; for (let x = 2; x <= 20; x++) for (let y = 2; y <= 20; y++) { const d = Math.hypot(x - 11, y - 11); if (d <= r) { const a = Math.atan2(y - 11, x - 11); v.set(x, y, z, Math.floor(d * 1.5 + a * 2 + z) % 3 ? "#f2cf6e" : "#d9ab42"); } } }
    v.disc(11, 11, 6, 3.6, tex("#c8321f", 0.08)); for (const [x, y, z] of [[7, 9, 5], [15, 9, 5], [11, 5, 4], [8, 15, 5], [15, 14, 4]]) v.disc(x, y, z, 1.7, tex("#b82a1a", 0.08));
    for (const [x, y] of [[7, 12], [14, 8], [14, 15]]) { v.ball(x, y, 7, 2.1, tex("#7a4526", 0.1)); v.set(x, y, 9, "#d8452e"); }
    for (const [x, y, z] of [[10, 8, 7], [15, 12, 7], [9, 14, 7], [5, 11, 5]]) v.set(x, y, z, "#fff4d0");
  },
  // gold: a roast chicken with potatoes and carrots on a blue platter
  roast_chicken(v) {
    v.plate(13, 9, 0, 13, 9, "#f8fafc", "#2f6fb0");
    const skin = tex("#c87a2e", 0.08), light = tex("#dd9a48", 0.06);
    v.ellipsoid(13, 9, 6, 7, 5, 4.6, skin); v.ellipsoid(14, 9, 8, 4.6, 3.6, 3.2, light);
    for (const s of [-1, 1]) { v.ellipsoid(8, 9 + s * 4, 6, 3.4, 2.1, 2.4, skin); v.line([5, 9 + s * 4, 6], [2, 9 + s * 3, 8], "#f4ead4", 2); v.ellipsoid(16, 9 + s * 5, 6, 3, 1.4, 1.9, light); }
    for (const [x, y] of [[4, 3], [9, 1], [21, 3], [23, 9], [21, 15], [4, 15], [14, 17]]) v.ball(x, y, 3, 1.6, tex("#efd48a", 0.07));
    for (const [x, y] of [[17, 1], [1, 9], [9, 17], [24, 6]]) v.box(x, y, 2, x + 2, y + 1, 3, tex("#ee7a24", 0.08));
    for (const [x, y, z] of [[12, 8, 12], [15, 10, 11], [11, 11, 10]]) v.set(x, y, z, "#5f8a3a");
  },
  // pink: borscht with sour cream, in a white bowl with a red and black cross-stitch band
  borscht(v) {
    v.disc(9, 9, 0, 5, "#e8e2d4"); v.hollowBowl(9, 9, 1, 7, 5.4, 8.6, 1.5, (x, y, z) => (z === 5 ? ((x + y) % 2 ? "#c0282a" : "#fbf8f0") : z === 4 ? ((x + y) % 4 ? "#fbf8f0" : "#2a2226") : "#fbf8f0"), "#f2ece0", "#ffffff");
    v.cylinder(9, 9, 3, 6, 7, tex("#a81a4c", 0.06)); v.disc(9, 9, 6, 7, tex("#bc2456", 0.07));
    v.disc(9, 9, 7, 2.6, "#ffffff"); v.disc(10, 9, 8, 1.2, "#fff8f4"); for (const [x, y, c] of [[5, 7, "#e8893a"], [12, 13, "#e8893a"], [13, 6, "#7a1438"], [6, 12, "#7a1438"], [9, 4, "#e4688e"]]) v.box(x, y, 7, x + 1, y, 7, c);
    for (const [x, y] of [[9, 9], [10, 10], [8, 8]]) v.set(x, y, 9, "#5a9a44");
  },
  // cream: varenyky with golden onions and a little pot of sour cream
  varenyky(v) {
    v.plate(12, 9, 0, 12, 9, "#5a8fc4", "#f4efe2"); v.ovalDisc(12, 9, 1, 9.6, 6.8, "#6fa2d2");
    const dough = tex("#f6e8c4", 0.045);
    for (const [cx, cy, z] of [[5, 6, 2], [12, 4, 2], [19, 7, 2], [6, 12, 2], [13, 13, 2], [19, 12, 2], [9, 8, 4], [15, 9, 4]]) for (let x = -3; x <= 3; x++) for (let y = 0; y <= 3; y++) { const r = Math.hypot(x / 3.4, y / 3.2); if (r <= 1) { v.box(cx + x, cy + y - 1, z, cx + x, cy + y - 1, z + (r < 0.62 ? 2 : r < 0.86 ? 1 : 0), dough); if (r > 0.86 && (x + 9) % 2) v.set(cx + x, cy + y - 1, z + 1, "#e2cc98"); } }
    for (const [x, y, z] of [[8, 8, 7], [10, 9, 7], [12, 5, 5], [14, 9, 7], [16, 10, 7], [18, 8, 5], [6, 12, 5], [13, 13, 5], [5, 7, 5]]) v.box(x, y, z, x + 1, y, z, x % 3 ? "#d08a34" : "#a8601e");
  },
  // red and yellow: a whole pizza on a wooden board, one slice pulled out a little
  pizza(v) {
    v.disc(12, 12, 0, 12, tex("#8f5f34", 0.06)); v.box(10, -4, 0, 14, 1, 0, tex("#8f5f34", 0.06));
    for (let x = 0; x <= 24; x++) for (let y = 0; y <= 24; y++) { const d = Math.hypot(x - 12, y - 12), a = Math.atan2(y - 12, x - 12); if (d > 10.6) continue; if (d < 9 && [0, 1, 2, 3].some((k) => Math.abs(Math.sin(a - (k * Math.PI) / 4)) * d < 0.4)) { v.set(x, y, 1, "#c8923e"); continue; }
      if (d > 8.8) { v.box(x, y, 1, x, y, 3, wob(x, y) > 0.75 ? "#b8742e" : "#dba052"); } else { v.set(x, y, 1, "#dba052"); v.set(x, y, 2, d > 8 ? "#c8321f" : wob(x, y) > 0.3 ? "#f6cf58" : wob(x, y) > 0.12 ? "#fbe39a" : "#d8452e"); } }
    ring(8, (c, s) => v.disc(12 + c * 6.2, 12 + s * 6.2, 3, 1.5, tex("#b02a22", 0.08)), 0.39); ring(4, (c, s) => v.disc(12 + c * 2.8, 12 + s * 2.8, 3, 1.1, "#3a2a34", 0.6), 0.2);
    ring(6, (c, s) => v.set(12 + c * 4.4, 12 + s * 4.4, 3, "#4a9a3e"), 0.8);
  },
  // many colors: a glass-blue bowl heaped with fruit
  fruit_bowl(v) {
    v.disc(10, 10, 0, 5, "#2a5a9a"); v.hollowBowl(10, 10, 1, 6, 5.4, 9.4, 1.4, (x, y, z) => (z % 2 ? "#3f7ac4" : "#4f8ad2"), "#34689f", "#8ab4e4"); v.cylinder(10, 10, 3, 5, 7.6, "#7a4a9a");
    v.ball(5, 7, 8, 2.9, tex("#d8302a", 0.05)); v.set(5, 7, 11, "#5a3a1e"); v.ball(15, 6, 8, 2.9, tex("#f28a1e", 0.05)); v.ball(14, 14, 8, 2.9, tex("#d8302a", 0.05)); v.set(14, 14, 11, "#5a3a1e"); v.ball(5, 14, 8, 2.8, tex("#f28a1e", 0.05));
    for (let k = 0; k <= 12; k++) for (const o of [0, 2]) { const x = 4 + k, z = 11 + Math.round(Math.sin((k / 12) * Math.PI) * 2.2) - o / 2; v.box(x, 10 + o, z, x, 11 + o, z + 1, k === 0 || k === 12 ? "#6a4a1e" : "#f8d640"); }
    for (const [x, y, z] of [[9, 4, 8], [11, 4, 8], [10, 3, 7], [10, 5, 9], [8, 5, 8], [12, 5, 8], [10, 2, 6], [11, 2, 6], [9, 3, 6]]) v.ball(x, y, z, 1.1, z > 7 ? "#7a3aa4" : "#5e2a86");
  },
  // blue and purple: a berry pie under a golden lattice
  berry_pie(v) {
    v.disc(10, 10, 0, 8.4, "#dfe8f2"); v.disc(10, 10, 1, 9.4, "#f4f8fc"); v.disc(10, 10, 2, 9.8, "#5a7fc0"); v.disc(10, 10, 3, 9.8, tex("#d8963f", 0.06));
    for (let x = 1; x <= 19; x++) for (let y = 1; y <= 19; y++) if (Math.hypot(x - 10, y - 10) <= 8.4) v.set(x, y, 4, ["#3a2a7a", "#4a3a94", "#5a2a7a", "#2e2464"][Math.floor(wob(x, y) * 4)]);
    for (let x = 1; x <= 19; x++) for (let y = 1; y <= 19; y++) { const d = Math.hypot(x - 10, y - 10); if (d <= 8.6 && ((x + y) % 7 < 2 || (x - y + 70) % 7 < 2)) v.set(x, y, 5, (x + y) % 7 < 2 ? "#e8b460" : "#d89a48"); }
    ring(30, (c, s, i) => { v.set(10 + c * 9, 10 + s * 9, 4, "#e2a855"); v.set(10 + c * 9, 10 + s * 9, 5, i % 2 ? "#f0c070" : "#c98638"); });
  },
  // orange: macaroni and cheese in a deep red dish, with a toasted top
  mac_and_cheese(v) {
    v.box(1, 1, 0, 21, 13, 5, tex("#b03038", 0.04)); v.box(3, 3, 2, 19, 11, 5, "#e8962a"); v.box(-1, 5, 3, 0, 9, 4, "#8f2229"); v.box(22, 5, 3, 23, 9, 4, "#8f2229"); v.box(1, 1, 5, 21, 1, 5, "#cf4a50"); v.box(1, 13, 5, 21, 13, 5, "#cf4a50");
    for (let x = 3; x <= 19; x++) for (let y = 3; y <= 11; y++) { const w = wob(x >> 1, y, 2); v.set(x, y, 5, w > 0.55 ? "#f8b838" : w > 0.2 ? "#f09a24" : "#fcd46a"); if (wob(x, y >> 1, 9) > 0.56) v.set(x, y, 6, w > 0.7 ? "#a85f1e" : w > 0.4 ? "#fbc850" : "#f2a42e"); }
  },
  // yellow: corn on the cob with butter, on a purple platter
  corn(v) {
    v.plate(12, 8, 0, 12, 8, "#f4eef8", "#6a4a9a");
    const cob = (cy, z) => { for (let x = 3; x <= 21; x++) for (let y = -2; y <= 2; y++) for (let k = -2; k <= 2; k++) { const r = x < 5 || x > 19 ? 1.7 : 2.45; if (Math.hypot(y, k) <= r) v.set(x, cy + y, z + k, (x + (y + k) * 2 + 40) % 3 === 0 ? "#e2a820" : (x + y) % 2 ? "#fbd84a" : "#f6c832"); } v.box(1, cy, z, 2, cy, z, "#cfe0a0"); v.box(22, cy, z, 23, cy, z, "#cfe0a0"); };
    cob(4, 4); cob(11, 4); cob(8, 8); v.box(11, 7, 11, 13, 9, 11, "#fff3a8"); v.set(12, 6, 10, "#fff3a8"); v.set(11, 10, 10, "#fff3a8");
  },
  // orange-red: tomato soup in a yellow pot, with a grilled cheese sandwich leaning beside it
  tomato_soup(v) {
    v.ovalDisc(13, 8, 0, 13, 8, tex("#a87a4c", 0.05)); v.hollowBowl(8, 8, 1, 6, 5, 7, 1.4, "#f0b62e", "#e0a424", "#fbd05a"); v.cylinder(8, 8, 2, 5, 5.6, "#d8401e"); v.disc(8, 8, 5, 5.6, tex("#ea5426", 0.05));
    for (let k = 0; k < 14; k++) { const a = k * 0.55, r = 0.6 + k * 0.28; v.set(8 + Math.cos(a) * r, 8 + Math.sin(a) * r, 6, "#fff0dc"); } v.box(7, 8, 7, 8, 8, 7, "#4f9a3e");
    for (const y of [4, 9]) for (let k = 0; k < 8; k++) { v.box(17 + (k >> 2), y, 1 + k, 24 - k + (k >> 2), y, 1 + k, k === 0 ? "#a8601e" : tex("#dc9a44", 0.09)); v.box(17 + (k >> 2), y + 1, 1 + k, 24 - k + (k >> 2), y + 1, 1 + k, "#fbbf2e"); v.box(17 + (k >> 2), y + 2, 1 + k, 24 - k + (k >> 2), y + 2, 1 + k, tex("#c8843a", 0.09)); }
  },
  // pink: a strawberry cake with one slice cut out, on a stand
  strawberry_cake(v) {
    v.disc(10, 10, 0, 4, "#bfe0ea"); v.disc(10, 10, 1, 2, "#d8eef4"); v.disc(10, 10, 2, 10, "#e8f6fa");
    for (let x = 0; x <= 20; x++) for (let y = 0; y <= 20; y++) { const d = Math.hypot(x - 10, y - 10), a = Math.atan2(y - 10, x - 10); if (d > 8 || (a > -1.75 && a < -0.95)) continue; for (let z = 3; z <= 10; z++) v.set(x, y, z, z === 10 || d > 7 ? (z === 10 ? "#fff4f6" : (z + Math.floor(a * 6)) % 5 === 0 ? "#f48aa8" : "#f9b4c6") : z === 6 ? "#e04a62" : z === 7 ? "#fff6ee" : "#f4d48a"); }
    ring(9, (c, s) => { const x = Math.round(10 + c * 5.8), y = Math.round(10 + s * 5.8), a = Math.atan2(s, c); if (a > -1.95 && a < -0.75) return; v.box(x, y, 11, x + 1, y + 1, 12, "#e0283a"); v.set(x, y, 13, "#c81e30"); v.set(x + 1, y + 1, 13, "#4f9a3e"); }, 0.3);
    v.disc(10, 11, 11, 1.8, "#ffffff"); v.box(10, 11, 12, 10, 11, 13, "#e0283a");
  },
  // brown: a braided loaf on a board with a blue striped cloth
  braided_bread(v) {
    v.box(0, 0, 0, 25, 11, 0, tex("#7a4c28", 0.06)); for (let x = 2; x <= 23; x++) v.box(x, 1, 1, x, 10, 1, x % 5 < 2 ? "#3f6fb4" : "#f6f2e8");
    for (let x = 2; x <= 23; x++) { const t = (x - 12.5) / 11.4, r = Math.sqrt(Math.max(0, 1 - t * t)); for (let k = 0; k < 3; k++) { const p = x * 0.62 + (k * Math.PI * 2) / 3, y = 5.5 + Math.sin(p) * 2.6 * r, z = 4 + Math.cos(p) * 1.2; v.ball(x, y, z, 1.25 + r * 0.9, Math.cos(p) > 0.35 ? tex("#a85e22", 0.07) : Math.cos(p) > -0.4 ? tex("#c87c32", 0.06) : tex("#e0a458", 0.05)); } }
    for (let x = 5; x <= 20; x += 2) for (let z = 9; z > 3; z--) if (v.has(x, 5, z)) { v.set(x, 5, z, "#fbeec8"); break; }
  },
  // purple and brown: sausages with mashed potatoes and red cabbage on a teal plate
  sausages(v) {
    v.plate(12, 10, 0, 12, 10, "#e4f2f0", "#1f8a8a");
    v.ellipsoid(7, 12, 3, 5, 4.4, 3, tex("#fbeebe", 0.035)); v.disc(7, 12, 6, 1.6, "#a8642a"); v.set(7, 12, 6, "#fbd84a"); v.set(4, 9, 4, "#a8642a");
    for (let x = 13; x <= 21; x++) for (let y = 11; y <= 17; y++) { const d = Math.hypot((x - 17) / 4.6, (y - 14) / 3.6); if (d < 1) v.box(x, y, 2, x, y, 2 + Math.floor((1 - d) * 3 + wob(x, y)), wob(x, y, 4) > 0.6 ? "#b04a94" : wob(x, y, 4) > 0.3 ? "#8a2e74" : "#d88ac0"); }
    for (const [y, z] of [[3, 3], [7, 3], [5, 6]]) for (let x = 5; x <= 19; x++) { const b = Math.round(Math.sin(((x - 5) / 14) * Math.PI) * 1.2); for (let a = -1; a <= 1; a++) for (let k = -1; k <= 1; k++) if (Math.abs(a) + Math.abs(k) < 2 || (x > 5 && x < 19)) v.set(x, y + a - b, z + k, k === 1 && x % 4 === 0 ? "#5a2a16" : k === 1 ? "#a85a30" : "#8f4526"); }
  },
  // yellow and red: three tacos standing in a clay tray
  tacos(v) {
    v.box(0, 1, 0, 23, 11, 1, tex("#b8582e", 0.05)); v.box(0, 1, 2, 23, 1, 2, "#d07444"); v.box(0, 11, 2, 23, 11, 2, "#d07444");
    for (const cx of [4, 12, 20]) for (let y = 2; y <= 10; y++) { const h = Math.round(7.5 * Math.sqrt(Math.max(0, 1 - ((y - 6) / 5) ** 2))); for (let z = 2; z <= 2 + h; z++) { const w = z < 4 ? 1 : z < 7 ? 2 : 3; for (const s of [-1, 1]) v.set(cx + s * w, y, z, wob(y, z, cx) > 0.8 ? "#d89a2e" : "#f6c848"); if (z < 2 + h) v.box(cx - w + 1, y, z, cx + w - 1, y, z, "#7a4424"); } const c = ["#d8302a", "#fbe08a", "#d8302a", "#7ab84a", "#f0e4c8"]; for (let x = -1; x <= 1; x++) v.set(cx + x, y, 2 + h, c[(y * 2 + x + 7) % 5]); }
  },
};

export const DINNER_CATALOG = [
  { id: "spaghetti", name: "Spaghetti and meatballs", course: "main", hue: "red" },
  { id: "roast_chicken", name: "Roast chicken with potatoes", course: "main", hue: "gold" },
  { id: "pizza", name: "Pizza", course: "main", hue: "orange" },
  { id: "varenyky", name: "Varenyky with onions", course: "main", hue: "blue" },
  { id: "sausages", name: "Sausages, mashed potatoes and red cabbage", course: "main", hue: "purple" },
  { id: "tacos", name: "Tacos", course: "main", hue: "yellow" },
  { id: "borscht", name: "Borscht with sour cream", course: "side", hue: "pink" },
  { id: "tomato_soup", name: "Tomato soup and grilled cheese", course: "side", hue: "orange" },
  { id: "mac_and_cheese", name: "Macaroni and cheese", course: "side", hue: "red" },
  { id: "corn", name: "Corn on the cob", course: "side", hue: "yellow" },
  { id: "braided_bread", name: "Braided bread", course: "bread", hue: "brown" },
  { id: "fruit_bowl", name: "Bowl of fruit", course: "fruit", hue: "blue" },
  { id: "berry_pie", name: "Berry pie", course: "dessert", hue: "purple" },
  { id: "strawberry_cake", name: "Strawberry cake", course: "dessert", hue: "pink" },
].map((d) => ({ ...d, slug: `supper-${d.id.replace(/_/g, "-")}` }));

// the kitchen's own dishes that suit a family table, with their place in a meal
const KITCHEN = [
  { slug: "dish-andrew-fish", course: "main", hue: "blue" }, { slug: "dish-george-braise", course: "main", hue: "red" },
  { slug: "dish-francis-salad", course: "side", hue: "green" }, { slug: "dish-martha-dip", course: "bread", hue: "gold" },
  { slug: "dish-brigid-scones", course: "bread", hue: "brown" }, { slug: "dish-peter-pie", course: "dessert", hue: "green" },
];

const cache = new Map();
/** One dish as { size, voxels: [[x, y, z, hex]] }, like buildFood. */
export function buildDinner(id) {
  if (!cache.has(id)) { const fn = BUILDERS[id]; if (!fn) return null; const v = new VoxelGrid(); fn(v); cache.set(id, v.toModel()); }
  return cache.get(id);
}

/** A meal for one dinner scene, by chance but always the same for the same `seed` (the lesson's id): a main dish, two
 * sides, bread, fruit or a second main, and dessert, no two of one color. */
export function pickSupper(seed) {
  let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
  const all = [...DINNER_CATALOG, ...DINNER_CATALOG, ...KITCHEN], hues = new Set(), used = new Set();
  return ["side", "main", "side", rnd() < 0.5 ? "fruit" : "main", "bread", "dessert"].map((course) => {
    const free = all.filter((d) => d.course === course && !used.has(d.slug)), fresh = free.filter((d) => !hues.has(d.hue)), from = fresh.length ? fresh : free, d = from[Math.floor(rnd() * from.length)];
    hues.add(d.hue); used.add(d.slug); return d.slug;
  });
}
