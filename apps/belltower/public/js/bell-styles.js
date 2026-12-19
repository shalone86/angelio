// "Your bells": 10 looks for the bells in the tower. Same shape, same sounds, same note-color band (each bell's band is painted
// the note's color, or Lights Out's plain bronze, exactly as before: a look only paints the rest of the bell, and gives every
// non-bronze look a thin dark line above and below the band so it reads on a bell of any color).
// Bronze is the starter (today's bell). Silver, Gold, Old Copper, Blue Enamel, Rose, Eastern and Painted Flowers are earned;
// Christmas and Easter open by themselves in their season and can be earned for keeps.
// Stats used (the tracker in app.js feeds them): perfects (perfect rings), hymns (hymns finished), families (families who came).
import * as B from "./belfry.js";
import { christmasSeason, easterSeason } from "./style-season.js";
import { bellTile } from "./style-img.js";

const { Grid, shadeN, hash3, hexN, BAND } = B;
const PROFILE = [[0, 0.34], [0.08, 0.5], [0.2, 0.56], [0.45, 0.58], [0.68, 0.66], [0.84, 0.82], [0.94, 1], [1, 1.02]]; // belfry.js's bell
const interp = (p, t) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [t0, v0] = p[i - 1], [t1, v1] = p[i]; return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); } return p[p.length - 1][1]; };
const subW = (w) => Math.max(4, Math.round(w * 2)), subH = (w) => Math.round(subW(w) * 0.95);

const BRONZE = { body: 0xb8862f, hi: 0xdcb059, lip: 0x8a6322 };

export const BELL_STYLES = [
  {
    id: "bronze", category: "bellStyle", name: "Bronze", short: "Bronze", icon: "🔔", starter: true, ...BRONZE,
    swatch: "linear-gradient(145deg, #8a6322 0%, #b8862f 50%, #dcb059 100%)",
    blurb: "The old bronze bells, as they have always hung.", say: "Bronze! The old bells, just as they were.",
    tile: { sky: ["#cfe5f2", "#f6f1e4"] },
  },
  {
    id: "silver", category: "bellStyle", name: "Silver", short: "Silver", icon: "🥈", goal: { title: "Silver Ringer", text: "Ring 10 perfect bells", stat: "perfects", target: 10 },
    body: 0xbcc4d0, hi: 0xf2f6fc, lip: 0x7e8898, outline: true,
    swatch: "linear-gradient(145deg, #7e8898 0%, #bcc4d0 50%, #f2f6fc 100%)",
    blurb: "Bright silver bells that shine like the moon.", say: "Silver bells! They shine like the moon.",
    tile: { sky: ["#cfe0f2", "#eef2f8"] },
  },
  {
    id: "gold", category: "bellStyle", name: "Gold", short: "Gold", icon: "🥇", goal: { title: "Golden Ringer", text: "Earn 3 stars on Ring of Eight", stage: "eight", stars: 3 },
    body: 0xf0c13c, hi: 0xfff2a4, lip: 0xb8861c, outline: true,
    swatch: "linear-gradient(145deg, #b8861c 0%, #f0c13c 50%, #fff2a4 100%)",
    blurb: "Shining gold bells, the grandest in the land.", say: "Golden bells! The grandest bells in the land.",
    tile: { sky: ["#f8e4b0", "#fff8e0"] },
  },
  {
    id: "copper", category: "bellStyle", name: "Old Copper", short: "Copper", icon: "🍃", goal: { title: "Weathered Bells", text: "Finish 3 hymns", stat: "hymns", target: 3 },
    body: 0xb86e3a, hi: 0xdc9a64, lip: 0x7e4a24, outline: true,
    paint: (c) => (c.t < 0.5 ? (hash3(c.x, c.j, c.z) < 0.78 ? shadeN(0x4fa08a, 0.9 + hash3(c.x, 3, c.z) * 0.2) : null) : c.t > 0.8 && hash3(c.x, c.j, c.z) < 0.35 ? shadeN(0x5fb39a, 0.9 + hash3(c.j, 2, c.z) * 0.15) : c.t > 0.66 && hash3(c.x, c.j, c.z + 9) < 0.18 ? 0x4fa08a : null),
    swatch: "linear-gradient(145deg, #7e4a24 0%, #b86e3a 45%, #4fa08a 100%)",
    blurb: "Old copper bells gone green with age, like the bells of a very old church.", say: "Old Copper! Green with age, like very old church bells.",
    tile: { sky: ["#d4e8e0", "#f0efe0"] },
  },
  {
    id: "enamel", category: "bellStyle", name: "Blue Enamel", short: "Enamel", icon: "💙", goal: { title: "Royal Ringer", text: "Earn 3 stars on The Clock", stage: "clock", stars: 3 },
    body: 0x2e5fa8, hi: 0x76a8ec, lip: 0xd8a838, outline: true,
    paint: (c) => (c.t > 0.66 && c.t < 0.74 ? 0xd8a838 : c.t > 0.24 && c.t < 0.3 ? 0x9ec0f4 : null), // a gold rim and a pale blue line
    swatch: "linear-gradient(145deg, #1d4684 0%, #2e5fa8 50%, #d8a838 100%)",
    blurb: "Deep blue enamel with a gold rim, like a royal jewel.", say: "Blue Enamel! Deep blue with a rim of gold.",
    tile: { sky: ["#cfdcf4", "#f2f0e4"] },
  },
  {
    id: "rose", category: "bellStyle", name: "Rose", short: "Rose", icon: "🌸", goal: { title: "Rosy Ringer", text: "Earn 3 stars on Brother Guido's Six", stage: "guido", stars: 3 },
    body: 0xe58fb3, hi: 0xfbcfe0, lip: 0xb85a88, outline: true,
    paint: (c) => (c.t > 0.72 && c.t < 0.9 && c.front && (Math.floor(c.x / 2) + c.j) % 4 === 0 ? 0xfff0f6 : null),
    swatch: "linear-gradient(145deg, #b85a88 0%, #e58fb3 50%, #fbcfe0 100%)",
    blurb: "Soft rose-pink bells with little white petals along the rim.", say: "Rose bells! Soft pink with white petals.",
    tile: { sky: ["#f8dce8", "#fff4f0"] },
  },
  {
    id: "eastern", category: "bellStyle", name: "Eastern", short: "Eastern", icon: "☦️", goal: { title: "Eastern Chimes", text: "Earn 3 stars on The Eastern Belfry", stage: "eastern", stars: 3 },
    body: 0xc79a3a, hi: 0xf0d27a, lip: 0x8a6322, outline: true,
    paint: (c) => (c.front && c.t > 0.16 && c.t < 0.46 && ((Math.abs(c.x + 0.5) < 0.9 && c.t < 0.46) || (c.t > 0.24 && c.t < 0.3 && Math.abs(c.x + 0.5) < 2.2) || (c.t > 0.33 && c.t < 0.37 && Math.abs(c.x + 0.5) < 1.6)) ? 0x4a2c10 : null),
    swatch: "linear-gradient(145deg, #8a6322 0%, #c79a3a 50%, #f0d27a 100%)",
    blurb: "Warm old-gold bells, each with an Eastern cross on its shoulder.", say: "Eastern bells! A cross on every bell.",
    tile: { sky: ["#cdb6e6", "#f8dcc0"], mark: (cx, y, w, h) => `<rect x="${cx - 0.8}" y="${y + h * 0.18}" width="1.6" height="${h * 0.3}" fill="#4a2c10"/><rect x="${cx - 2.4}" y="${y + h * 0.26}" width="4.8" height="1.4" fill="#4a2c10"/><rect x="${cx - 1.7}" y="${y + h * 0.35}" width="3.4" height="1.2" fill="#4a2c10"/>` },
  },
  {
    id: "flowers", category: "bellStyle", name: "Painted Flowers", short: "Flowers", icon: "🌼", goal: { title: "Garden Chimes", text: "Ring 100 perfect bells", stat: "perfects", target: 100 },
    body: 0xf2e6c4, hi: 0xffffff, lip: 0xc8b078, outline: true,
    paint: (c) => {
      if (c.t < 0.2 || (c.t > 0.5 && c.t < 0.66)) return null;
      const cx = Math.floor((c.x + 100) / 4), cy = Math.floor(c.j / 4), lx = (c.x + 100) % 4, ly = c.j % 4, pal = [0xd8333b, 0x2f7de1, 0xe8a020, 0xe58fb3];
      const k = pal[Math.floor(hash3(cx, cy, 6) * 4)];
      if (lx === 1 && ly === 1) return 0xffd24c;
      if ((lx === 1 && (ly === 0 || ly === 2)) || (ly === 1 && (lx === 0 || lx === 2))) return k;
      if (lx === 3 && ly === 3) return 0x3d8a3d;
      return null;
    },
    swatch: "linear-gradient(145deg, #f2e6c4 0%, #e58fb3 40%, #e8a020 70%, #2f7de1 100%)",
    blurb: "Cream-white bells painted with little red, blue and yellow flowers, like old folk-art china.", say: "Painted Flowers! Little flowers all over the bells.",
    tile: { sky: ["#dcecc8", "#fff8e4"] },
  },
  {
    id: "christmas", category: "bellStyle", name: "Christmas", short: "Christmas", icon: "🎄", goal: { title: "Jingle Ringer", text: "Finish 20 hymns", stat: "hymns", target: 20 },
    season: christmasSeason, body: 0xc9a040, hi: 0xf2d878, lip: 0x8a6322, outline: true,
    paint: (c) => {
      if (c.t > 0.15 && c.t < 0.23) return 0xc8262f; // the ribbon round the neck
      if (c.front && c.t > 0.23 && c.t < 0.4) { // the bow and the holly
        const ax = Math.abs(c.x + 0.5);
        if (ax < 1.1 && c.t > 0.23 && c.t < 0.3) return 0xc8262f;
        if (ax >= 1.1 && ax < 3.2 && c.t > 0.27 && c.t < 0.38) return (c.x + c.j) % 3 === 0 ? 0x2f7a3c : 0x3d9a4a;
        if (ax < 1.1 && c.t >= 0.3 && c.t < 0.36) return 0xd8262f;
      }
      return null;
    },
    swatch: "linear-gradient(145deg, #b3262e 0%, #2f8a4c 52%, #f0c246 100%)",
    blurb: "Gold bells with a red ribbon and a sprig of holly. Opens by itself from St. Nicholas Day to Epiphany.", say: "Christmas bells! A red ribbon and holly.",
    tile: { sky: ["#c8d8ee", "#f4f0e8"], mark: (cx, y, w, h) => `<rect x="${cx - w * 0.4}" y="${y + h * 0.17}" width="${w * 0.8}" height="${h * 0.07}" fill="#c8262f"/><circle cx="${cx - 3}" cy="${y + h * 0.33}" r="1.8" fill="#2f7a3c"/><circle cx="${cx + 3}" cy="${y + h * 0.33}" r="1.8" fill="#2f7a3c"/><circle cx="${cx}" cy="${y + h * 0.3}" r="1.5" fill="#c8262f"/>` },
  },
  {
    id: "easter", category: "bellStyle", name: "Easter", short: "Easter", icon: "🌷", goal: { title: "Alleluia Bells", text: "Earn 2 stars on Change Ringing", stage: "change", stars: 2 },
    season: easterSeason, body: 0xf4efe2, hi: 0xffffff, lip: 0xe3b341, outline: true,
    paint: (c) => {
      if (c.t > 0.24 && c.t < 0.3) return 0xe3b341; // a gold line round the shoulder
      if (c.front && c.t > 0.32 && c.t < 0.47 && (Math.abs(c.x + 0.5) < 0.9 || (c.t > 0.37 && c.t < 0.41 && Math.abs(c.x + 0.5) < 2.2))) return 0xe3b341; // a gold cross
      if (c.t > 0.66 && c.t < 0.72) return 0xe3b341;
      return null;
    },
    swatch: "linear-gradient(145deg, #fffaf0 0%, #f5cc53 52%, #9ad07a 100%)",
    blurb: "White bells with gold lines and a gold cross. Opens by itself from Easter to Pentecost.", say: "Alleluia! White and gold bells for Easter.",
    tile: { sky: ["#bfe6fa", "#f6f9e8"], mark: (cx, y, w, h) => `<rect x="${cx - 0.8}" y="${y + h * 0.3}" width="1.6" height="${h * 0.22}" fill="#e3b341"/><rect x="${cx - 2.2}" y="${y + h * 0.36}" width="4.4" height="1.4" fill="#e3b341"/>` },
  },
];

export const bellStyleById = (id) => BELL_STYLES.find((s) => s.id === id) ?? BELL_STYLES[0];

/**
 * A bell `w` voxels wide in half-size voxels (show it at scale 0.5), painted in a look. Same shape and band as belfry.js's
 * bellGrid; the starter (Bronze) is exactly it. `band` is the note's color (or Lights Out's plain bronze).
 */
export function bellGridFor(styleId, w, band = BAND) {
  const st = bellStyleById(styleId);
  if (st.starter) return B.bellGrid(w, band);
  const W = subW(w), H = subH(w), R = W / 2, cr = Math.ceil(R), g = new Grid(-cr - 1, cr + 1, -H - 2, 1, -cr - 1, cr + 1), edge = 1.05 / H;
  for (let j = 0; j < H; j++) {
    const t = (j + 0.5) / H, r = R * interp(PROFILE, t), isBand = t > 0.5 && t < 0.66;
    for (let z = -cr; z < cr; z++) for (let x = -cr; x < cr; x++) {
      if ((x + 0.5) ** 2 + (z + 0.5) ** 2 > r * r) continue;
      if (isBand) { g.set(x, -1 - j, z, band); continue; }
      if (st.outline && ((t <= 0.5 && t > 0.5 - edge) || (t >= 0.66 && t < 0.66 + edge))) { g.set(x, -1 - j, z, 0x2a2018); continue; } // a thin dark line keeps the band readable on any bell
      const front = z >= 0 && z + 0.5 > r - 1.6, c = st.paint?.({ x, j, z, t, front, r }) ?? (t < 0.14 ? st.hi : t > 0.92 ? st.lip : st.body);
      g.set(x, -1 - j, z, shadeN(c, 0.92 + hash3(x, j, z) * 0.12 + (x < 0 ? 0.06 : 0)));
    }
  }
  g.box(-1, 0, 0, 0, -1, 0, 0x6b5a3a);
  g.box(-1, 0, -H - 1, -H - 1, -1, 0, 0x3b3530);
  return g;
}

/** The picker's items (each with its `img` tile, drawn in code: a data URL). */
let items = null;
export function bellItems() {
  items ??= BELL_STYLES.map((s) => ({ ...s, img: bellTile({ body: hex(s.body), hi: hex(s.hi), lip: hex(s.lip), mark: s.tile?.mark, tile: s.tile }, s.id) }));
  return items;
}
const hex = (n) => `#${n.toString(16).padStart(6, "0")}`;
