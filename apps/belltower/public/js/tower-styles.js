// "Your tower": 14 looks that dress whatever tower the floor rings in (Stone spire, Clock tower, Eastern belfry, Night tower).
// A look DRESSES the tower: a palette (walls, roof, ground, the town's roofs and trees), a sky, and things put on the tower and at
// its foot (vines, banners, bunting, snow, a crib, a wreath...). It never changes the tower's shape, the game's window, the ropes,
// the lanes or the ringer's place, and it adds no lights: tower-dress.js refuses any voxel that would cover them (test/styles.test.js).
// Starter: Parish Stone (today's look). 9 are earned with floors and counters; 4 open by themselves in their season (Advent,
// Christmas, Lent, Easter) and can be earned for keeps. Same item shape as Saints Match's card backs (kit/unlocks.js).
// Stats used (the tracker in app.js feeds them): perfects (perfect rings), hymns (hymns finished), families (families who came).
import * as B from "./belfry.js";
import { makeDress } from "./tower-dress.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason, adventWeek } from "./style-season.js";
import { towerTile } from "./style-img.js";

const { hexN, hexS, mixN } = B;
const mixHex = (a, b, t) => hexS(mixN(hexN(a), hexN(b), t));
const rep = (list, n) => Array.from({ length: n }, (_, i) => list[i % list.length]);

// ───────── skies: CSS layers over (or instead of) the tower's own sky ─────────
const seeded = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
/** `n` small dots scattered over the sky, as CSS layers (static: nothing animates and nothing is drawn per frame). */
const dots = (seed, n, color, size = 2.4, { top = 0, bottom = 70 } = {}) => {
  const r = seeded(seed);
  return Array.from({ length: n }, () => `radial-gradient(${size}px ${size}px at ${(r() * 100).toFixed(1)}% ${(top + r() * (bottom - top)).toFixed(1)}%,${color} 55%,transparent 100%)`).join(",");
};
const CLOUDS = "radial-gradient(70px 20px at 20% 26%,rgb(255 255 255 / .9),transparent 70%),radial-gradient(90px 24px at 78% 16%,rgb(255 255 255 / .85),transparent 70%),radial-gradient(60px 16px at 60% 40%,rgb(255 255 255 / .6),transparent 70%)";
const day = (base) => base.id === "spire" || base.id === "clock";
/** A sky: `dayCss` replaces the day towers' sky; `over` (layers on top) is added to every tower's own sky. */
const sky = (dayCss, over = "", { eastern = null, night = null } = {}) => (base) => {
  const top = over ? `${over},` : "";
  if (day(base) && dayCss) return `${top}${dayCss}`;
  if (base.id === "eastern" && eastern) return `${top}${eastern}`;
  if (base.id === "night" && night) return `${night},${top}${base.sky}`;
  return `${top}${base.sky}`;
};

// ───────── palettes ─────────
// A color is "#rrggbb" (replaces) or ["#rrggbb", t] (mixed in by t, so each tower keeps its own character).
const KEYS = ["wallC", "trimC", "roofC", "roofC2", "hipC", "ledgeC", "ground", "haze", "gold"];
function palette(base, pal = {}) {
  const out = { ...base };
  const pick = (cur, v) => (Array.isArray(v) ? mixHex(cur, v[0], v[1]) : v);
  if (pal.roof) { const r = pal.roof; out.roofC = pick(base.roofC, r); out.roofC2 = pick(base.roofC2, Array.isArray(r) ? [mixHex("#000000", r[0], 0.88), r[1]] : mixHex(r, "#000000", 0.12)); if (base.hipC) out.hipC = pick(base.hipC, Array.isArray(r) ? [mixHex(r[0], "#ffffff", 0.2), r[1]] : mixHex(r, "#ffffff", 0.2)); }
  for (const k of KEYS) if (pal[k] !== undefined && base[k] !== undefined) out[k] = pick(base[k], pal[k]);
  if (pal.town) out.town = { ...base.town, ...(pal.town.walls ? { walls: pal.town.walls } : {}), ...(pal.town.roofs ? { roofs: pal.town.roofs } : {}) };
  if (pal.night !== undefined) out.night = pal.night;
  return out;
}

// the 14 looks ---------------------------------------------------------------------------------------------------------------
const WK = (d, cloth, trim, mark, markC, h = 12) => { // a banner on each strip of wall, hanging from the roof course
  const top = d.y0 - 2;
  for (const [x] of [d.stripL, d.stripR]) d.banner(x, top, 2, Math.min(h, top - d.stripY[0] - 1), 0, cloth, trim, mark, markC);
};
const zFront = (d) => (d.roof === "pyramid" ? 2 : d.roof === "onion" ? 3 : 1); // in front of the roof, whatever its shape
const ledgeBand = (d, colors, { skipMid = 11, z = 3, y = d.Y.ledge[0] } = {}) => { // a flower band along the ledge's front
  for (let x = d.win.x0 - 1; x < d.win.x1 + 1; x++) {
    if (Math.abs(x + 0.5) < skipMid) continue;
    d.put(x, y, z, d.shade("#3d8a3d", x, y, z, 0.25));
    d.put(x, y + 1, z, colors[Math.floor(d.rnd(x, y, 5) * colors.length)]);
  }
};
/** A garland from one corner of the roof to the other, hanging in front of the roof's foot. */
const roofSwag = (d, colors, th = 2, beads = null, sag = d.roof === "spire" ? 4 : 2) => {
  const [a, b] = pinnacleTops(d), z = zFront(d), y = a[1] - (d.roof === "spire" ? 1 : 0);
  d.swag(a[0], y, b[0] + 1, y, sag, z, colors, th, beads);
};
const pinnacleTops = (d) => (d.roof === "spire" ? [[-d.half + 0.5, d.y0 + 6], [d.half - 1.5, d.y0 + 6]] : [[-d.half, d.y0 + 1], [d.half - 1, d.y0 + 1]]);

export const TOWER_STYLES = [
  {
    id: "stone", category: "towerStyle", name: "Parish Stone", short: "Stone", icon: "⛪", starter: true,
    swatch: "linear-gradient(145deg, #a7a294 0%, #cbc4b4 52%, #78b7e6 100%)",
    blurb: "The old parish tower in plain stone, as it always stood.", say: "Parish Stone! The tower just as it always was.",
    tile: { sky: ["#78b7e6", "#e6f3fa"], wall: "#a7a294", roof: "#566683", ground: "#79a259", town: ["#efe3c8", "#b5533c"] },
  },
  {
    id: "ivy", category: "towerStyle", name: "Ivy and Roses", short: "Ivy", icon: "🌹", goal: { title: "Garden Tower", text: "Earn 3 stars on Ding-Dong", stage: "ding-dong", stars: 3 },
    swatch: "linear-gradient(145deg, #3d8a3d 0%, #7fb86a 45%, #d8456a 100%)",
    blurb: "Green ivy climbs both sides of the tower, red and pink roses bloom on it and along the ledge, and the town's trees are in pink blossom.",
    say: "Ivy and Roses! Green vines and roses climb the tower.",
    pal: { ground: "#5f9f48", wallC: ["#b4a98a", 0.2], trees: "#e58fb3" },
    sky: sky(null, dots(7, 14, "rgb(240 130 170 / .9)", 3, { top: 4, bottom: 55 })),
    dress(d) {
      const g1 = ["#2f7a35", "#3d8a3d", "#58a24a", "#2a6a30"], rose = ["#d63a5c", "#ef6f8e", "#c42a4a"];
      for (const [a, b] of [d.stripL, d.stripR]) for (let y = d.stripY[0]; y <= d.stripY[1] + 3; y++) for (let x = a; x <= b; x++) {
        const t = (y - d.stripY[0]) / Math.max(1, d.stripY[1] - d.stripY[0]), p = d.rnd(x, y, 1);
        if (p < 0.88 - t * 0.35) d.put(x, y, 0, g1[Math.floor(d.rnd(x, y, 2) * 4)]);
        if (p < 0.2 && d.rnd(x, y, 3) < 0.45) d.put(x, y, 1, rose[Math.floor(d.rnd(x, y, 4) * 3)]);
      }
      for (const [x, y] of pinnacleTops(d)) { d.put(x, y, 1, "#d63a5c"); d.put(x + 1, y - 1, 1, "#58a24a"); } // roses on the pinnacles
      ledgeBand(d, rose);
      for (let k = 0; k < 7; k++) d.put(-d.half + 3 + k * 2, d.y0, 1, rose[k % 3]); // roses along the roof course
    },
    tile: { sky: ["#8cc7ee", "#e6f3fa"], wall: "#b4a98a", roof: "#566683", ground: "#5f9f48", town: ["#efe3c8", "#b5533c"], extra: (t) => t.vines(["#3d8a3d", "#58a24a"], ["#d63a5c", "#ef6f8e"]) },
  },
  {
    id: "harvest", category: "towerStyle", name: "Harvest", short: "Harvest", icon: "🌾", goal: { title: "Bring in the Sheaves", text: "Earn 2 stars on The Clock", stage: "clock", stars: 2 },
    swatch: "linear-gradient(145deg, #a4552a 0%, #e0a03a 52%, #f4d08a 100%)",
    blurb: "A golden autumn: wheat-colored walls, a russet roof, orange trees, falling leaves, sheaves of wheat and pumpkins at the door.",
    say: "Harvest! Golden wheat, pumpkins and falling leaves.",
    pal: { wallC: ["#d4a85e", 0.4], trimC: ["#f1dfae", 0.5], roof: ["#a4552a", 0.75], ground: "#b49a4c", trees: "#e08a2a", town: { roofs: ["#b4642e", "#a4552a", "#c98a3a"], walls: ["#f1dfb0", "#e8cf94", "#f4e7c6"] }, gold: "#f0b83a" },
    sky: sky("linear-gradient(#f2b66e,#f7d9a4 55%,#fdeccb)", dots(11, 16, "rgb(210 100 30 / .9)", 3.4, { top: 5, bottom: 60 }) + "," + dots(12, 8, "rgb(235 160 40 / .9)", 3, { top: 5, bottom: 60 }), { eastern: "linear-gradient(#a9644c,#e0925a 45%,#f4b86a 80%,#f7d49a)" }),
    dress(d) {
      const leaf = ["#c8501e", "#e08a2a", "#d9a02a", "#a8401a"];
      const z = zFront(d);
      roofSwag(d, leaf, 2, ["#e8801e", "#f0cf6a"]); // a garland of autumn leaves over the roof course
      WK(d, "#d9a02a", "#a8401a", "dot", "#a8401a", 9);
      d.sheaf(-6, 3); d.sheaf(3, 3);
      d.pumpkin(-4, 5, 1); d.pumpkin(2, 6, 2); d.pumpkin(-1, 7, 1, "#d9701a");
      for (const [x, y] of pinnacleTops(d)) { d.put(x, y, 1, "#e08a2a"); d.put(x + 1, y, 1, "#c8501e"); }
    },
    tile: { sky: ["#f2b66e", "#fdeccb"], wall: "#d4b070", roof: "#a4552a", ground: "#b49a4c", town: ["#f1dfb0", "#b4642e"], extra: (t) => t.pumpkins() + t.drift("#e08a2a") },
  },
  {
    id: "snowy", category: "towerStyle", name: "Snowy Morning", short: "Snowy", icon: "❄️", goal: { title: "First Snow", text: "Earn 2 stars on Brother Guido's Six", stage: "guido", stars: 2 },
    swatch: "linear-gradient(145deg, #dfe8f2 0%, #ffffff 52%, #9fc4e4 100%)",
    blurb: "Fresh snow on the roof, the ledge and the town, snowflakes in the sky and a snowman by the door.",
    say: "Snowy Morning! Fresh white snow on everything.",
    pal: { wallC: ["#dfe6ee", 0.35], trimC: ["#f4f7fb", 0.6], ground: "#eef3f8", roof: ["#8da4c4", 0.4], trees: "#dbe8e4", haze: "#e4eef7", town: { roofs: ["#8a96b0", "#7a88a4", "#98a4bc"] } },
    sky: sky("linear-gradient(#b9c8dc,#d9e3ee 60%,#f2f6fa)", dots(21, 34, "rgb(255 255 255 / .95)", 3.2, { top: 0, bottom: 78 }), { eastern: "linear-gradient(#7c86b8,#bfa6c4 45%,#e8c3b0 80%,#f2dcc4)" }),
    dress(d) {
      d.snow(0, d.g.y1);
      // the snowman by the door
      const w = "#f6fafd";
      d.disc(5.5, 1.6, 1.8, 6, w, (x, y, z) => d.put(x, y, z, w)); d.disc(5.5, 4, 1.3, 6, w, (x, y, z) => d.put(x, y, z, w)); d.disc(5.5, 5.8, 0.9, 6, w, (x, y, z) => d.put(x, y, z, w));
      d.put(6, 6, 7, "#e8801e"); d.put(5, 7, 6, "#3a3a44"); d.put(6, 6, 6, "#3a3a44"); d.put(5, 6, 6, "#3a3a44"); d.put(4, 8, 6, "#c8262f"); d.put(5, 8, 6, "#c8262f"); d.put(6, 8, 6, "#c8262f");
      for (const [x, y] of pinnacleTops(d)) d.put(x, y + 1, 1, w);
    },
    tile: { sky: ["#b9c8dc", "#f2f6fa"], wall: "#dfe6ee", roof: "#8da4c4", ground: "#eef3f8", town: ["#f4f7fb", "#8a96b0"], extra: (t) => t.snow() },
  },
  {
    id: "marian", category: "towerStyle", name: "Marian Blue", short: "Marian", icon: "💙", goal: { title: "Our Lady's Tower", text: "Earn 2 stars on Ring of Eight", stage: "eight", stars: 2 },
    swatch: "linear-gradient(145deg, #1d5bb8 0%, #8bc6ff 55%, #f5f8ff 100%)",
    blurb: "Soft white walls and a royal blue roof, tall blue banners with white stars, little white lilies at the door and a sky sprinkled with stars.",
    say: "Marian Blue! Blue banners and white stars for Our Lady.",
    pal: { wallC: ["#d4e2f5", 0.55], trimC: ["#ffffff", 0.7], roof: ["#2a5cb0", 0.85], ground: "#6aa67a", town: { roofs: ["#3a6cb8", "#4f86d0", "#2e5898"], walls: ["#f4f8ff", "#e4eefb", "#f0f4fb"] }, trees: "#4a9a7a" },
    sky: sky("linear-gradient(#4f9bea,#a8d3f8 60%,#e8f3fd)", dots(31, 12, "rgb(255 255 255 / .95)", 3, { top: 2, bottom: 50 }), { eastern: "linear-gradient(#3a4ea8,#8a86c8 45%,#c8a6d0 80%,#f0d0c4)" }),
    dress(d) {
      WK(d, "#2a5cb0", "#f5f8ff", "star", "#f5f8ff", 13);
      const z = zFront(d);
      for (const [x, y] of pinnacleTops(d)) d.star(x, y + 3, 1, "#f5f8ff", false, d.glow);
      roofSwag(d, ["#2a5cb0", "#f5f8ff"], 2);
      for (const x of [-5, -2, 1, 4]) d.flower(x, 0, 3 + (x & 1), "#ffffff", "#ffd24c", "#3d8a3d", 2);
    },
    tile: { sky: ["#4f9bea", "#e8f3fd"], wall: "#d4e2f5", roof: "#2a5cb0", ground: "#6aa67a", town: ["#f4f8ff", "#3a6cb8"], extra: (t) => t.banners("#2a5cb0", "#f5f8ff", true) },
  },
  {
    id: "bunting", category: "towerStyle", name: "Feast Day Bunting", short: "Bunting", icon: "🎉", goal: { title: "Festive Ringer", text: "Ring 20 perfect bells", stat: "perfects", target: 20 },
    swatch: "linear-gradient(145deg, #c8262f 0%, #f0c246 35%, #2e8a4c 68%, #2e5fa8 100%)",
    blurb: "Strings of little flags hang from the tower over the roof, with ribbons from the pinnacles and confetti in the sky.",
    say: "Feast Day Bunting! Flags and ribbons for the party.",
    pal: { wallC: ["#f0e4c4", 0.25] },
    sky: sky(null, dots(41, 10, "rgb(240 190 40 / .95)", 3.2, { top: 3, bottom: 50 }) + "," + dots(42, 10, "rgb(220 60 70 / .95)", 3.2, { top: 3, bottom: 50 }) + "," + dots(43, 8, "rgb(60 140 220 / .95)", 3.2, { top: 3, bottom: 50 })),
    dress(d) {
      const c = ["#c8262f", "#f0c246", "#2e8a4c", "#2e5fa8", "#f4efe2"], z = zFront(d), [pl, pr] = pinnacleTops(d);
      d.festoon(pl[0], pl[1], pr[0], pr[1], 6, z, c, { drop: 2 });
      d.festoon(pl[0], pl[1] + 1, -1, d.y0 + 17 - (d.roof === "spire" ? 0 : 6), 2, z, c, { drop: 2 });
      d.festoon(pr[0], pr[1] + 1, 0, d.y0 + 17 - (d.roof === "spire" ? 0 : 6), 2, z, c.slice().reverse(), { drop: 2 });
      for (const [x, y] of [pl, pr]) { d.put(x, y + 1, 1, "#f0c246"); d.put(x, y + 2, 1, "#c8262f"); d.put(x + 1, y + 2, 1, "#c8262f"); }
      for (const [a] of [d.stripL, d.stripR]) for (let y = d.stripY[0] + 2; y < d.y0 - 2; y += 3) d.put(a + (y % 2), y, 0, c[(y / 3 | 0) % 5]);
      d.put(-1, d.y0 + 2, z, "#c8262f");
    },
    tile: { sky: ["#78b7e6", "#e6f3fa"], wall: "#d9d0b8", roof: "#566683", ground: "#79a259", town: ["#efe3c8", "#b5533c"], extra: (t) => t.bunting() },
  },
  {
    id: "seaside", category: "towerStyle", name: "Seaside", short: "Seaside", icon: "⚓", goal: { title: "Sea Shanty", text: "Finish 5 hymns", stat: "hymns", target: 5 },
    swatch: "linear-gradient(145deg, #f2f2f2 0%, #c8453a 40%, #2f8fc4 75%, #e6d3a0 100%)",
    blurb: "A lighthouse of red and white stripes by a sandy shore, with blue roofs on the houses, a ship's rope and an anchor at the door.",
    say: "Seaside! Red and white stripes, sand and a ship's anchor.",
    pal: { wallC: ["#e8f1f5", 0.55], trimC: ["#3b7fc4", 0.8], roof: "#c8453a", roofC2: "#f2f2f2", hipC: "#f2f2f2", ground: "#e3cf9c", trees: "#2f9a78", town: { roofs: ["#3b7fc4", "#2e9ac4", "#e8f1f5"], walls: ["#f4f1e6", "#e8f1f5", "#f6e8c8"] } },
    sky: sky("linear-gradient(#2f9fe0,#8fd4f4 55%,#d4f0f8)", CLOUDS, { eastern: "linear-gradient(#4a7ac0,#8fb6e0 45%,#f2c8a0 80%,#f7dcb0)" }),
    dress(d) {
      const z = zFront(d), rope = ["#d8bf8c", "#b8996a"];
      roofSwag(d, rope, 1, ["#c8453a", "#f2f2f2"]);
      for (const [a, b] of [d.stripL, d.stripR]) for (let y = d.stripY[0]; y <= d.stripY[1]; y += 6) for (let x = a; x <= b; x++) d.put(x, y + (x - a), 0, "#c8453a"); // life ring stripes
      // an anchor beside the door
      const a = "#2a2f3a";
      for (let y = 1; y <= 6; y++) d.put(5, y, 3, a);
      for (const x of [4, 5, 6]) d.put(x, 5, 3, a);
      d.put(3, 1, 3, a); d.put(4, 0, 3, a); d.put(5, 0, 3, a); d.put(6, 0, 3, a); d.put(7, 1, 3, a); d.put(3, 2, 3, a); d.put(7, 2, 3, a); d.put(5, 7, 3, a);
      d.put(-6, 0, 4, "#c8453a"); d.put(-6, 1, 4, "#f2f2f2"); d.put(-5, 0, 4, "#f2f2f2"); d.put(-5, 1, 4, "#c8453a"); d.put(-6, 2, 4, "#c8453a"); d.put(-5, 2, 4, "#f2f2f2"); // a buoy
    },
    tile: { sky: ["#2f9fe0", "#d4f0f8"], wall: "#e8f1f5", roof: "#c8453a", roof2: "#f2f2f2", ground: "#e3cf9c", town: ["#f4f1e6", "#3b7fc4"], extra: (t) => t.waves() },
  },
  {
    id: "sunset", category: "towerStyle", name: "Golden Sunset", short: "Sunset", icon: "🌅", goal: { title: "Evening Bells", text: "Earn 2 stars on The Eastern Belfry", stage: "eastern", stars: 2 },
    swatch: "linear-gradient(145deg, #3a2a6a 0%, #d8587a 38%, #f4a04a 68%, #ffe08a 100%)",
    blurb: "The whole town glows in the last gold of the evening: a big low sun with rays, rosy walls and a plum roof.",
    say: "Golden Sunset! The whole town glows gold and rose.",
    pal: { wallC: ["#e6b27a", 0.45], trimC: ["#f4d9a4", 0.5], roof: ["#7a4a6a", 0.65], ground: "#8a8a4a", trees: "#c98a3a", town: { roofs: ["#a8486a", "#8a3a5a", "#c05a4a"], walls: ["#f6d8b0", "#f0c49a", "#f8e2c0"] }, gold: "#ffd24c" },
    sky: sky("radial-gradient(circle at 50% 74%,#fff3b0 0 22px,rgb(255 220 120 / .85) 40px,transparent 120px),repeating-conic-gradient(from 0deg at 50% 74%,rgb(255 240 170 / .22) 0 6deg,transparent 6deg 18deg),linear-gradient(#5a3a8a,#d8587a 45%,#f4a04a 78%,#ffd88a)", "", { eastern: "radial-gradient(circle at 50% 74%,#fff3b0 0 20px,rgb(255 200 110 / .8) 38px,transparent 110px),linear-gradient(#4a3a8a,#c8508a 42%,#f48a4a 78%,#ffc87a)", night: "radial-gradient(ellipse 80% 38% at 50% 100%,rgb(255 150 70 / .6),rgb(255 90 120 / .25) 60%,transparent)" }),
    dress(d) {
      WK(d, "#c8503a", "#ffd24c", "dot", "#ffd24c", 11);
      for (const [x, y] of pinnacleTops(d)) { d.put(x, y + 1, 1, "#ffd24c"); d.put(x + 1, y + 1, 1, "#ffd24c"); }
      const z = zFront(d);
      roofSwag(d, ["#ffd24c", "#f4a04a"], 1);
    },
    tile: { sky: ["#5a3a8a", "#ffd88a"], wall: "#e6b27a", roof: "#7a4a6a", ground: "#8a8a4a", town: ["#f6d8b0", "#a8486a"], extra: (t) => t.sun("#fff3b0") },
  },
  {
    id: "starry", category: "towerStyle", name: "Starry Night", short: "Starry", icon: "🌙", goal: { title: "Night Watch", text: "Earn 2 stars on Lights Out", stage: "lights-out", stars: 2 },
    swatch: "linear-gradient(145deg, #0b1230 0%, #2f3a8a 50%, #5fd0b0 100%)",
    blurb: "Every tower becomes a night tower: a deep blue sky with a big moon, a green and purple aurora, gold stars and a little moon over the roof.",
    say: "Starry Night! A moon, an aurora and a sky full of stars.",
    pal: { night: true, wallC: ["#9aa0c8", 0.3], roof: ["#3a3a7a", 0.5], ground: "#34503e", trees: "#2f7a5a", town: { roofs: ["#4a4a8a", "#5a4a8a"], walls: ["#7a86a8", "#6c78a0", "#8a92b4"] } },
    sky: () => "radial-gradient(circle at 78% 12%,#fff6d6 0 20px,rgb(255 246 214 / .3) 26px,transparent 56px),linear-gradient(115deg,transparent 18%,rgb(90 230 180 / .28) 34%,rgb(150 110 240 / .26) 52%,transparent 70%)," + dots(51, 26, "#fff", 2, { top: 0, bottom: 75 }) + "," + dots(52, 10, "#ffe27a", 3, { top: 0, bottom: 60 }) + ",linear-gradient(#070b24,#16205a 55%,#2f3a8a)",
    dress(d) {
      WK(d, "#2a3a8a", "#ffe27a", "star", "#ffe27a", 12);
      const hs = d.roof === "spire" ? d.hb + 5 : d.half - 6; // stars in the free sky beside the roof (not up under the score)
      d.star(-hs, d.y0 + 9, 1, "#ffe27a", true); d.star(hs + 2, d.y0 + 12, 1, "#ffe27a", false); d.star(-hs + 4, d.y0 + 13, 1, "#ffffff", false);
      d.star(hs - 3, d.y0 + 8, 1, "#ffffff", false);
      for (const [x, y] of pinnacleTops(d)) d.star(x, y + 3, 1, "#ffe27a", false);
    },
    tile: { sky: ["#070b24", "#2f3a8a"], wall: "#9aa0c8", roof: "#3a3a7a", ground: "#34503e", town: ["#7a86a8", "#4a4a8a"], night: true, extra: (t) => t.stars() },
  },
  {
    id: "adobe", category: "towerStyle", name: "Mission Adobe", short: "Adobe", icon: "🌵", goal: { title: "Mission Bells", text: "Earn 2 stars on The Carillon", stage: "carillon", stars: 2 },
    swatch: "linear-gradient(145deg, #c8693a 0%, #e2b27a 50%, #3f9a4a 100%)",
    blurb: "A warm desert mission: sun-baked adobe walls, a terracotta roof, red chili strings on the walls and tall cactuses by the door.",
    say: "Mission Adobe! Warm clay walls, red chilies and cactuses.",
    pal: { wallC: ["#d9a679", 0.65], trimC: ["#f1e3c8", 0.65], roof: ["#b4552f", 0.85], ground: "#cfa86a", trees: "#6a9a3a", haze: "#f0d6b0", town: { roofs: ["#b4552f", "#c4663a", "#a44a28"], walls: ["#ecc8a0", "#e6b88a", "#f2d6b4"] } },
    sky: sky("linear-gradient(#2fb4d8,#9fe0ee 58%,#f6ecc8)", "radial-gradient(circle at 18% 16%,#fffbd0 0 14px,rgb(255 240 150 / .5) 22px,transparent 56px)", { eastern: "linear-gradient(#c8603a,#f09a5a 50%,#f8cf8a)" }),
    dress(d) {
      const red = ["#c8262f", "#a81c24", "#d8402a"];
      for (const [a] of [d.stripL, d.stripR]) for (let k = 0; k < 2; k++) { const x = a + k, top = d.y0 - 2 - k * 2; d.put(x, top + 1, 0, "#8a5a2a"); for (let j = 0; j < 6; j++) d.put(x, top - j, 0, red[(j + k) % 3]); d.put(x, top - 6, 0, "#3d8a3d"); }
      d.cactus(-8, 4, 6); d.cactus(7, 5, 5);
      roofSwag(d, ["#c4663a", "#a44a28"], 1, null, 2);
      for (let x = -d.half + 3; x < d.half - 3; x += 4) d.put(x, d.y0 - 1, 0, "#6a3a1a"); // the beams' ends
    },
    tile: { sky: ["#2fb4d8", "#f6ecc8"], wall: "#d9a679", roof: "#b4552f", ground: "#cfa86a", town: ["#ecc8a0", "#b4552f"], extra: (t) => t.cactus() },
  },
  // ── the four seasons of the Church year: open by themselves, and can be earned for keeps ──
  {
    id: "advent", category: "towerStyle", name: "Advent", short: "Advent", icon: "🕯️", goal: { title: "Waiting in Hope", text: "Ring 50 perfect bells", stat: "perfects", target: 50 },
    season: adventSeason, swatch: "linear-gradient(145deg, #4a2a7a 0%, #6b3f9a 50%, #e87aa0 100%)",
    blurb: "Purple banners and a purple drape, a green Advent wreath at the door with its candles (one more is lit each week) and a quiet dusky sky. Opens by itself from the First Sunday of Advent.",
    say: "Advent! A purple tower and a wreath with its candles.",
    pal: { wallC: ["#b9a8d8", 0.35], trimC: ["#e6dcf4", 0.4], roof: ["#6b3fa0", 0.8], ground: "#5a8a58", trees: "#4f7a5a", town: { roofs: ["#6b3fa0", "#7a4eb0", "#5a3490"] } },
    sky: sky("linear-gradient(#5a3f8a,#a78ac8 55%,#ecd8e8)", dots(61, 10, "rgb(255 240 200 / .9)", 2.4, { top: 2, bottom: 40 }), { eastern: "linear-gradient(#3f3a88,#8a66b0 45%,#d890a8 80%,#f0c4b0)" }),
    dress(d) {
      WK(d, "#6b3fa0", "#e3b341", "dot", "#e87aa0", 12);
      roofSwag(d, ["#6b3fa0", "#5a3490"], 2, ["#e3b341"]);
      // the wreath on the ground at the door, with four candles: three purple, one rose; one more lit each week
      const cx = -0.5, cz = 4, ring = (x, z) => ((x + 0.5 - cx) / 4.4) ** 2 + ((z + 0.5 - cz) / 4.2) ** 2;
      for (let z = 0; z <= 8; z++) for (let x = -5; x <= 4; x++) { const r = ring(x, z); if (r <= 1 && r > 0.34) for (let y = 0; y < 2; y++) d.put(x, y, z, d.shade(y && d.rnd(x, z, 8) < 0.2 ? "#2f8a4c" : "#3d9a4a", x, y, z, 0.3)); }
      const cols = ["#7a4eb0", "#7a4eb0", "#f0a0c0", "#7a4eb0"];
      [[-5, 4], [4, 4], [-1, 0], [-1, 8]].forEach(([x, z], i) => d.candle(x, 2, z, cols[i], i < d.week, 4));
      for (let k = 0; k < 6; k++) d.put(-4 + k * 1.6, 1, 8, "#d63a5c"); // a ribbon of berries
    },
    tile: { sky: ["#5a3f8a", "#ecd8e8"], wall: "#b9a8d8", roof: "#6b3fa0", ground: "#5a8a58", town: ["#e6dcf4", "#6b3fa0"], extra: (t) => t.wreath(["#7a4eb0", "#f0a0c0"]) },
  },
  {
    id: "christmas", category: "towerStyle", name: "Christmas", short: "Christmas", icon: "🎄", goal: { title: "Christmas Ringer", text: "Finish 15 hymns", stat: "hymns", target: 15 },
    season: christmasSeason, swatch: "linear-gradient(145deg, #b3262e 0%, #2f8a4c 52%, #f0c246 100%)",
    blurb: "A gold star over the tower, green garlands with red bows, a snowy roof and the crib with the Virgin Mary, Joseph and the Baby at the door. Opens by itself from St. Nicholas Day to Epiphany.",
    say: "Christmas! A star over the tower and the crib at the door.",
    pal: { wallC: ["#d8d0c0", 0.2], roof: ["#9a2a30", 0.8], ground: "#e8eef0", trees: "#2f8a4c", town: { roofs: ["#b3262e", "#2f6b3a", "#c8453a"] } },
    sky: sky("linear-gradient(#1d3a6a,#4a6aa8 60%,#c8d4ec)", dots(71, 24, "rgb(255 255 255 / .95)", 2.6, { top: 0, bottom: 75 }), { eastern: "linear-gradient(#1d2a6a,#5a4a98 45%,#c8789a 80%,#f2b894)" }),
    dress(d) {
      const z = zFront(d), green = ["#2f7a3c", "#2a6a34", "#3d8a4a"];
      d.snow(d.y0, d.g.y1);
      roofSwag(d, green, 2, ["#c8262f", "#f0c246"]);
      for (const [a] of [d.stripL, d.stripR]) for (let y = d.stripY[0]; y < d.y0 - 1; y += 4) { d.put(a, y, 0, "#2f7a3c"); d.put(a + 1, y, 0, "#2f7a3c"); d.put(a, y + 1, 0, "#c8262f"); d.put(a + 1, y + 1, 0, "#c8262f"); }
      d.star(0, d.topY + 5, z + 1, "#ffe27a", true); // the star
      d.glow(0, d.topY + 5, z + 1, "#fff6c0");
      for (const [x, y] of pinnacleTops(d)) { d.put(x, y + 1, 1, "#c8262f"); d.put(x + 1, y + 1, 1, "#c8262f"); d.put(x, y + 2, 1, "#2f7a3c"); }
      // the crib: a little stable at the door with Mary, Joseph and the Baby
      const wood = "#8a5a2a", thatch = "#c9a24a";
      for (const x of [-6, 4]) for (let y = 0; y < 6; y++) d.put(x, y, 2, wood);
      for (let k = 0; k < 4; k++) for (let x = -7 + k; x <= 5 - k; x++) for (let zz = 1; zz <= 5; zz++) d.put(x, 6 + k, zz, d.shade(k % 2 ? "#b8923c" : thatch, x, k, zz, 0.2));
      for (let x = -5; x <= 3; x++) for (let zz = 2; zz <= 5; zz++) d.put(x, 0, zz, "#d8c06a"); // straw
      d.put(-3, 1, 3, "#2e5fa8"); d.put(-3, 2, 3, "#2e5fa8"); d.put(-3, 3, 3, "#2e5fa8"); d.put(-3, 4, 3, "#f0d0a8"); d.put(-3, 5, 3, "#f4efe2"); // Mary
      d.put(2, 1, 3, "#7a4a2a"); d.put(2, 2, 3, "#7a4a2a"); d.put(2, 3, 3, "#7a4a2a"); d.put(2, 4, 3, "#f0d0a8"); d.put(2, 5, 3, "#5a3a1a"); // Joseph
      d.rect(-1, 1, 2, 1, 3, "#8a5a2a"); d.put(-1, 2, 3, "#f4efe2"); d.put(0, 2, 3, "#f4efe2"); d.glow(-1, 3, 3, "#fff6c0"); d.glow(0, 3, 3, "#ffe27a"); // the Baby, glowing
    },
    tile: { sky: ["#1d3a6a", "#c8d4ec"], wall: "#d8d0c0", roof: "#9a2a30", ground: "#e8eef0", town: ["#f4efe2", "#2f6b3a"], extra: (t) => t.crib() },
  },
  {
    id: "lent", category: "towerStyle", name: "Lent", short: "Lent", icon: "✝️", goal: { title: "Quiet Hearts", text: "Earn 3 stars on Lights Out", stage: "lights-out", stars: 3 },
    season: lentSeason, swatch: "linear-gradient(145deg, #8a8a92 0%, #6b3fa0 55%, #c8c0d0 100%)",
    blurb: "Plain and quiet: gray stone, a purple veil over the cross on top, one long purple drape on the tower and a still gray sky. Opens by itself from Ash Wednesday to Holy Saturday.",
    say: "Lent. A plain tower with a purple veil on the cross.",
    pal: { wallC: ["#9c9a98", 0.5], trimC: ["#c4c0bc", 0.5], roof: ["#6a6a78", 0.8], ground: "#8a9a74", trees: "#7a8a6a", gold: "#8a7a5a", haze: "#d0ccd4", town: { roofs: ["#7a7488", "#6c6880", "#847c94"], walls: ["#e6e0d4", "#d8d0c0", "#ece6dc"] } },
    sky: sky("linear-gradient(#a8a4b8,#c8c4d0 60%,#e6e2ea)", "", { eastern: "linear-gradient(#6a6a98,#a898b0 45%,#c8b0b0 80%,#d8c8c0)" }),
    dress(d) {
      const z = zFront(d), v = ["#6b3fa0", "#5a3490", "#7a4eb0"];
      roofSwag(d, v, 2);
      for (const [a] of [d.stripL, d.stripR]) { for (let y = d.y0 - 2; y > d.stripY[0] + 3; y--) { d.put(a, y, 0, d.shade(v[y % 3], a, y, 0, 0.2)); d.put(a + 1, y, 0, d.shade(v[(y + 1) % 3], a, y, 0, 0.2)); } }
      // the veiled cross at the very top: a purple cloth over it
      for (let y = d.topY - 4; y <= d.topY + 1; y++) for (let x = -2; x <= 1; x++) if (!(x === -2 || x === 1) || y >= d.topY - 2 && y <= d.topY - 1) d.put(x, y, d.cz | 0, v[(x + y + 8) % 3]);
      for (let x = -2; x <= 1; x++) d.put(x, d.topY - 5, d.cz | 0, "#5a3490");
    },
    tile: { sky: ["#a8a4b8", "#e6e2ea"], wall: "#9c9a98", roof: "#6a6a78", ground: "#8a9a74", town: ["#e6e0d4", "#7a7488"], extra: (t) => t.drape("#6b3fa0") },
  },
  {
    id: "easter", category: "towerStyle", name: "Easter", short: "Easter", icon: "🌷", goal: { title: "Alleluia Tower", text: "Earn 3 stars on The Carillon", stage: "carillon", stars: 3 },
    season: easterSeason, swatch: "linear-gradient(145deg, #fffaf0 0%, #f5cc53 52%, #9ad07a 100%)",
    blurb: "White walls, long white and gold banners, Easter lilies along the ledge and at the door, a spring-blossom town and a bright sky. Opens by itself from Easter to Pentecost.",
    say: "Alleluia! White and gold banners and lilies for Easter.",
    pal: { wallC: ["#f4f0e6", 0.55], trimC: ["#fffaf0", 0.7], roof: "#e8d890", roofC2: "#fffaf0", ground: "#7cc06a", trees: "#f4b8cc", gold: "#f5cc53", town: { roofs: ["#c8a0d8", "#f0c4d0", "#a8c8e8"], walls: ["#fffaf0", "#f6f0e0", "#fdf4e4"] } },
    sky: sky("linear-gradient(#6fc0f4,#bfe6fa 60%,#f6f9e8)", dots(81, 12, "rgb(255 232 120 / .95)", 3.2, { top: 3, bottom: 55 }), { eastern: "linear-gradient(#7a86d8,#d29ad0 45%,#f8bc9a 80%,#fcdca8)" }),
    dress(d) {
      WK(d, "#fffaf0", "#f5cc53", "cross", "#f5cc53", 14);
      const z = zFront(d);
      roofSwag(d, ["#fffaf0", "#f5cc53"], 2, ["#f5cc53"]);
      ledgeBand(d, ["#fffaf0", "#fffaf0", "#f5cc53"]);
      for (const x of [-7, -4, -1, 2, 5]) d.flower(x, 0, 3 + (x & 1), "#ffffff", "#ffd24c", "#3d8a3d", 3);
      for (const [x, y] of pinnacleTops(d)) { d.put(x, y + 1, 1, "#fffaf0"); d.put(x + 1, y + 1, 1, "#f5cc53"); d.put(x, y + 2, 1, "#f5cc53"); }
    },
    tile: { sky: ["#6fc0f4", "#f6f9e8"], wall: "#f4f0e6", roof: "#e0d8f0", ground: "#7cc06a", town: ["#fffaf0", "#c8a0d8"], extra: (t) => t.banners("#fffaf0", "#f5cc53", false) + t.lilies() },
  },
];

export const towerStyleById = (id) => TOWER_STYLES.find((s) => s.id === id) ?? TOWER_STYLES[0];
/** The look as a tower: the floor's own tower (shape, window, bells, roof) with the look's palette, sky and town (same layout, same shape). */
export function styledTake(base, id) {
  const st = towerStyleById(id);
  if (st.starter || (!st.pal && !st.sky)) return base;
  const out = palette(base, st.pal);
  if (st.sky) out.sky = st.sky(base);
  if (st.pal?.trees) out.treeC = st.pal.trees; // read by dressScene
  out.styleId = st.id;
  return out;
}
/** Put the look's things on a built tower (once, when it is built). `S` is B.buildScene's result, `L` its layout. */
export function dressScene(S, L, id, { now = new Date() } = {}) {
  const st = towerStyleById(id);
  if (st.starter) return;
  const d = makeDress(S, L, { now, week: st.id === "advent" ? adventWeek(now) : 4 });
  if (L.take.treeC) d.trees(L.take.treeC);
  st.dress?.(d);
}

/** The picker's items (each with its `img` tile, drawn in code: a data URL). */
let items = null;
export function towerItems() {
  items ??= TOWER_STYLES.map((s) => ({ ...s, img: towerTile(s.tile, s.id) }));
  return items;
}
