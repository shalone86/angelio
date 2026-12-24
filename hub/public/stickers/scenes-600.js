// The next Sticker World playsets, from 150 to 600 stars: the Church's seasons (Advent, the Kings, Palm Sunday,
// Easter, Pentecost), holy places (a monastery garden, a snowy parish, inside the church, Mount Athos, the City of
// Gold) and fun places (a harbor, a market, a train station, a toy room, a festival, balloons…).
// Each is an SVG scene (400 × 250) like the others; giant sticker 2 stars, mini 1. No people: kids bring their own.

import { SHAPES } from "./scenes-more.js";

const { sky, cloud, sun, stars, hill, pine, snowPine, tree, palm, cypress, flowers, snowflakes } = SHAPES;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const at = (x, y, s, body, extra = "") => `<g transform="translate(${x} ${y}) scale(${s})"${extra}>${body}</g>`;

/** A little church: walls, roof, steeple and cross. Its bottom middle sits at (x, y). lit: warm windows at night. */
const church = (x, y, s = 1, { wall = "#fff4e3", roof = "#d9634d", trim = "#c9a97a", lit = false } = {}) => {
  const glass = lit ? "#ffd27a" : "#9fd3ff";
  return at(x, y, s, `<rect x="-35" y="-62" width="70" height="62" fill="${wall}" stroke="${trim}" stroke-width="2"/>
    <path d="M-41 -60 L0 -88 L41 -60Z" fill="${roof}"/>
    <rect x="-11" y="-112" width="22" height="40" fill="${wall}" stroke="${trim}" stroke-width="2"/>
    <path d="M-15 -112 L0 -136 L15 -112Z" fill="${roof}"/><path d="M0 -152 v14 M-6 -147 h12" stroke="#8a6a3a" stroke-width="3"/>
    <path d="M-9 0 v-24 a9 9 0 0 1 18 0 v24z" fill="${lit ? "#ffc85a" : "#8a5a2b"}"/>
    <circle cx="0" cy="-46" r="7" fill="${glass}" stroke="${trim}" stroke-width="2"/>
    <rect x="-28" y="-44" width="9" height="16" rx="4" fill="${glass}"/><rect x="19" y="-44" width="9" height="16" rx="4" fill="${glass}"/>
    ${lit ? `<circle cx="0" cy="-30" r="44" fill="#ffd27a" opacity=".12"/>` : ""}`);
};
const house = (x, y, s = 1, wall = "#fff4e3", roof = "#c9634d", glass = "#9fd3ff") => at(x, y, s,
  `<rect x="-20" y="-30" width="40" height="30" fill="${wall}" stroke="#000" stroke-opacity=".15" stroke-width="1.5"/><path d="M-25 -28 L0 -48 L25 -28Z" fill="${roof}"/>
  <rect x="-13" y="-22" width="9" height="9" fill="${glass}"/><rect x="4" y="-22" width="9" height="9" fill="${glass}"/><rect x="-4" y="-12" width="8" height="12" fill="#8a5a2b"/>`);
const boat = (x, y, s = 1, hull = "#d9634d", sail = "#fff8e8") => at(x, y, s,
  `<path d="M-26 -10 H26 L18 4 H-18Z" fill="${hull}" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/><path d="M0 -10 V-52" stroke="#6b4423" stroke-width="3"/>
  <path d="M2 -50 L24 -14 H2Z" fill="${sail}"/><path d="M-2 -44 L-18 -14 H-2Z" fill="${sail}" opacity=".85"/>`);
/** A market stall with a striped awning; goods: colors of the fruit on the counter. */
const stall = (x, y, s = 1, a = "#e5484d", b = "#fff", goods = ["#ff9d2e", "#e5484d", "#ffd54a", "#7cc46a", "#ff9d2e"]) => at(x, y, s,
  `<path d="M-30 -30 V-62 M30 -30 V-62" stroke="#6b4423" stroke-width="3"/><rect x="-32" y="-30" width="64" height="30" fill="#c08a52" stroke="#6b4423" stroke-width="2"/>
  ${range(8, (i) => `<path d="M${-36 + i * 9} -62 h9 v12 a4.5 4.5 0 0 1 -9 0z" fill="${i % 2 ? b : a}"/>`)}<path d="M-36 -62 H36" stroke="#000" stroke-opacity=".2" stroke-width="2"/>
  ${goods.map((c, i) => `<circle cx="${-22 + i * 11}" cy="-34" r="5" fill="${c}"/>`).join("")}`);
const balloon = (x, y, s = 1, a = "#e5484d", b = "#ffd54a") => at(x, y, s,
  `<path d="M0 -60 C-30 -60 -30 -20 -8 -6 H8 C30 -20 30 -60 0 -60Z" fill="${a}"/><path d="M0 -60 C-12 -60 -12 -20 -4 -6 H4 C12 -20 12 -60 0 -60Z" fill="${b}"/>
  <path d="M-8 -6 L-6 6 M8 -6 L6 6" stroke="#6b4423" stroke-width="1.2"/><rect x="-7" y="6" width="14" height="10" rx="2" fill="#a8743f"/>`);
const dove = (x, y, s = 1) => at(x, y, s,
  `<g fill="#fff" stroke="#c9cfd8" stroke-width="1.5" stroke-linejoin="round"><path d="M-4 2 Q-14 -22 -30 -26 Q-18 -10 -10 4Z"/><path d="M-22 4 Q-6 -2 6 2 Q16 4 22 -2 Q18 8 6 10 Q-8 12 -22 4Z"/><path d="M4 2 Q14 -22 30 -26 Q18 -10 10 4Z"/></g>
  <path d="M22 -2 l5 1 -5 2z" fill="#ff9d2e"/><circle cx="18" cy="0" r="1.3" fill="#333"/>`);
const flame = (x, y, s = 1) => at(x, y, s,
  `<path d="M0 0 C-8 -6 -6 -14 0 -22 C2 -14 8 -10 6 -4 C5 -1 3 0 0 0Z" fill="#ff8a2e"/><path d="M0 -2 C-3 -5 -2 -10 0 -13 C1 -9 3 -7 2 -4Z" fill="#ffd54a"/>`);
/** Light rays from (cx, cy); from/to: the part of the circle they fill (0 to 1 is all the way round, 0.05 to 0.45 only downward). */
const rays = (cx, cy, n, len, c, op = 0.5, w = 8, from = 0, to = 1) => `<g stroke="${c}" stroke-width="${w}" opacity="${op}" stroke-linecap="round">${range(n, (i) => {
  const a = (from + ((to - from) * i) / (to - from === 1 ? n : n - 1)) * Math.PI * 2;
  return `<path d="M${cx} ${cy} L${(cx + Math.cos(a) * len).toFixed(1)} ${(cy + Math.sin(a) * len).toFixed(1)}"/>`;
})}</g>`;
const star4 = (x, y, r = 6, c = "#fff") => `<path d="M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25}Z" fill="${c}"/>`;
/** A glowing lantern or lamp (night playsets). */
const glow = (x, y, r = 16, c = "#ffd27a") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".28"/>`;
/** A small Eastern monastery: walls with arched windows, a red roof, a drum and dome with a cross. */
const monastery = (x, y, s = 1) => at(x, y, s,
  `<rect x="-30" y="-30" width="60" height="30" fill="#f3e7d3" stroke="#c9a97a" stroke-width="1.5"/>${range(4, (i) => `<rect x="${-25 + i * 14}" y="-24" width="6" height="9" rx="3" fill="#6b4423"/>`)}
  <path d="M-34 -30 L-22 -38 H22 L34 -30Z" fill="#c9634d"/><rect x="-10" y="-52" width="20" height="14" fill="#e8d6b8" stroke="#c9a97a" stroke-width="1.5"/>
  <path d="M-10 -52 a10 10 0 0 1 20 0z" fill="#d9634d"/><path d="M0 -62 v-10 M-4 -68 h8 M-3 -64 l6 -2" stroke="#b8860b" stroke-width="2"/>`);
const lily = (x, y) => at(x, y, 1, `<path d="M0 0 v-18" stroke="#3fae5a" stroke-width="2"/><path d="M0 -16 q-6 -2 -8 -8 M0 -10 q6 -2 8 -8" stroke="#3fae5a" stroke-width="1.5" fill="none"/><path d="M0 -18 l-7 -9 q7 3 14 0z" fill="#fff" stroke="#e0d8c0" stroke-width="1"/>`);
const cobbles = (y0, rows, c) => range(rows * 10, (i) => {
  const r = Math.floor(i / 10);
  return `<rect x="${(i % 10) * 40 + (r % 2) * 20 - 10}" y="${y0 + r * 16}" width="36" height="13" rx="5" fill="none" stroke="${c}" stroke-width="2"/>`;
});

export const GROW_SCENES = [
  // ── The Church's seasons start with Advent: waiting in the dark for the light ──
  {
    id: "advent", name: "Advent Evening", emoji: "💜", need: 150, color: "#7a4fb0",
    svg: `${sky("g-ad", "#2b1d57", "#c58ab8")}${stars(34, 5, 110)}
      <path d="M90 32 A15 15 0 1 0 90 60 A17 17 0 0 1 90 32Z" fill="#fff3c4"/>
      ${at(300, 48, 1, `<circle r="28" fill="#fff3c4" opacity=".18"/><path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#fff3c4"/>`)}
      ${hill(165, "#5b3f8a", 28)}
      ${house(70, 156, 0.9, "#4a3275", "#3a2560", "#ffd27a")}${house(122, 153, 0.8, "#4a3275", "#3a2560", "#ffd27a")}
      ${church(205, 164, 0.75, { wall: "#4a3275", roof: "#3a2560", trim: "#2e1f5c", lit: true })}
      ${house(286, 172, 0.85, "#4a3275", "#3a2560", "#ffd27a")}${house(338, 171, 0.9, "#4a3275", "#3a2560", "#ffd27a")}
      ${hill(205, "#46306f", 16, 40)}
      <path d="M150 250 Q185 228 205 200" stroke="#6d5196" stroke-width="22" fill="none" stroke-linecap="round"/>
      ${[[128, 242], [178, 244], [150, 226], [196, 226], [172, 210], [214, 210]].map(([x, y]) => `${glow(x, y - 4, 10)}<rect x="${x - 4}" y="${y - 9}" width="8" height="9" rx="1" fill="#ffe7a8"/>`).join("")}`,
  },
  {
    id: "snowparish", name: "Snowy Parish", emoji: "❄️", need: 162, color: "#5f86c9",
    svg: `${sky("g-sn", "#22305f", "#8094c8")}${stars(24, 8, 90)}
      ${hill(150, "#dfe9f7", 26)}
      ${snowPine(40, 150, 0.9)}${snowPine(82, 156, 0.7)}${snowPine(350, 156, 0.9)}${snowPine(386, 160, 0.7)}
      ${church(200, 174, 1, { wall: "#f3ecdf", roof: "#7a8fb8", trim: "#b9b0a0", lit: true })}
      <path d="M159 114 L200 86 L241 114" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M186 62 L200 39 L214 62" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>
      ${hill(192, "#eef4fc", 14, 30)}
      <path d="M200 250 Q206 214 200 176" stroke="#cdd9ec" stroke-width="16" fill="none"/>
      ${[110, 290].map((x) => at(x, 206, 1, `${glow(0, -44, 18, "#ffe08a")}<rect x="-2" y="-40" width="4" height="40" fill="#2b2f3a"/><rect x="-6" y="-50" width="12" height="12" rx="2" fill="#ffe08a" stroke="#2b2f3a" stroke-width="2"/>`)).join("")}
      ${snowflakes(50)}`,
  },
  {
    id: "harbor", name: "Fishing Harbor", emoji: "⚓", need: 174, color: "#2a7ab0",
    svg: `${sky("g-hb", "#8fd3ff", "#eaf7ff")}${sun(70, 48, 20)}${cloud(200, 40)}${cloud(300, 66, 0.7)}
      <rect y="118" width="400" height="96" fill="#3a8fc8"/><rect y="118" width="400" height="8" fill="#6cc4f2"/>
      ${range(6, (i) => `<path d="M${20 + i * 64} ${140 + (i % 3) * 14} q8 -5 16 0 t16 0" stroke="#bfe8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`)}
      <path d="M150 74 q5 -5 10 0 q5 -5 10 0 M240 90 q4 -4 8 0 q4 -4 8 0" stroke="#2b2f3a" stroke-width="2" fill="none"/>
      <path d="M296 176 Q310 122 350 128 Q382 116 400 136 V180 H296Z" fill="#8a8f99"/>
      ${at(350, 128, 1, `<path d="M-9 -76 L-96 -100 L-96 -52Z" fill="#fff3b0" opacity=".35"/><path d="M-12 0 L-8 -66 H8 L12 0Z" fill="#fff"/><path d="M-11 -18 H11 L10.3 -30 H-10.3Z M-9.6 -42 H9.6 L9 -54 H-9Z" fill="#e5484d"/>
        <rect x="-9" y="-78" width="18" height="12" fill="#ffe08a" stroke="#2b2f3a" stroke-width="2"/><path d="M-12 -78 L0 -90 L12 -78Z" fill="#e5484d"/>`)}
      ${boat(82, 176, 0.9, "#d9634d")}${boat(256, 170, 0.7, "#3a8ee8", "#fff3d6")}
      <path d="M150 210 L230 210 L214 150 L176 150Z" fill="#a8743f"/>${range(8, (i) => { const y = 206 - i * 7.5, d = (210 - y) / 60; return `<path d="M${(150 + d * 26).toFixed(1)} ${y} H${(230 - d * 16).toFixed(1)}" stroke="#7a4e26" stroke-width="1.5"/>`; })}
      <rect y="206" width="400" height="44" fill="#c9bfa8"/>${cobbles(212, 3, "#b3a88e")}`,
  },
  {
    id: "monastery", name: "Monastery Garden", emoji: "🌿", need: 187, color: "#5a8a4a",
    svg: `${sky("g-mg", "#a8dcff", "#f2fbff")}${sun(330, 40, 18)}${cloud(150, 36, 0.8)}
      <rect y="92" width="400" height="66" fill="#efe3c8"/><rect y="86" width="400" height="10" fill="#c9634d"/>
      ${range(9, (i) => `<path d="M${16 + i * 44} 158 v-36 a14 14 0 0 1 28 0 v36z" fill="#7a6c58"/>`)}
      ${at(40, 158, 1, `<rect x="-16" y="-118" width="32" height="118" fill="#efe3c8" stroke="#c9b48a" stroke-width="2"/><path d="M-20 -118 L0 -138 L20 -118Z" fill="#c9634d"/>
        <path d="M-8 -86 v-14 a8 8 0 0 1 16 0 v14z" fill="#7a6c58"/><path d="M-4 -92 a4 4 0 0 1 8 0 l1 4 h-10z" fill="#e3ad1f"/><path d="M0 -152 v12 M-5 -148 h10" stroke="#8a6a3a" stroke-width="2.5"/>`)}
      <rect y="158" width="400" height="92" fill="#9bc96e"/><path d="M0 198 H400 V214 H0Z M190 158 H210 V250 H190Z" fill="#e6dcc4"/>
      ${[[18, 166, 168, 28], [222, 166, 168, 28], [18, 220, 168, 26], [222, 220, 168, 26]].map(([x, y, w, h], b) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#7a5a3a"/>
        ${range(8, (i) => `<circle cx="${x + 12 + i * 21}" cy="${y + h / 2}" r="${6 + (i % 2)}" fill="${["#5aa84a", "#7cc46a", "#4f9a5a", "#8fd07a"][(i + b) % 4]}"/>${(i + b) % 3 === 0 ? `<circle cx="${x + 12 + i * 21}" cy="${y + h / 2 - 3}" r="2.5" fill="${["#b07bff", "#ffd54a", "#ff6fa8"][b % 3]}"/>` : ""}`)}`).join("")}
      ${at(200, 214, 1, `<ellipse rx="24" ry="7" fill="#8a8f99"/><rect x="-22" y="-18" width="44" height="18" fill="#b9b2a8" stroke="#8a8f99" stroke-width="2"/>
        <ellipse cy="-18" rx="22" ry="7" fill="#5a7a9a" stroke="#8a8f99" stroke-width="2"/><path d="M-18 -18 V-46 M18 -18 V-46" stroke="#6b4423" stroke-width="3"/><path d="M-24 -44 L0 -58 L24 -44Z" fill="#c9634d"/>`)}`,
  },
  {
    id: "epiphany", name: "Three Kings' Road", emoji: "👑", need: 200, color: "#6a4fb0",
    svg: `${sky("g-ep", "#1d2460", "#7a5fa8")}${stars(50, 11, 130)}
      <path d="M320 46 L276 122" stroke="#fff3b0" stroke-width="4" opacity=".35"/>
      ${at(320, 46, 1, `<circle r="32" fill="#fff3b0" opacity=".2"/><path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z" fill="#fff3b0"/><circle r="6" fill="#fff"/>`)}
      <path d="M196 146 Q290 112 400 130 V160 H196Z" fill="#5a4a7a"/>
      ${range(6, (i) => `<rect x="${238 + i * 22}" y="${118 - (i % 3) * 6}" width="18" height="${22 + (i % 3) * 6}" fill="#7a6a9a"/><rect x="${244 + i * 22}" y="${124 - (i % 3) * 6}" width="5" height="5" fill="#ffd27a"/>`)}
      <path d="M0 150 Q80 120 170 150 T400 162 V250 H0Z" fill="#a08a6a"/><path d="M0 190 Q120 165 230 192 T400 188 V250 H0Z" fill="#8a755a"/>
      <path d="M340 250 Q250 215 180 202 T60 166" stroke="#c4aa80" stroke-width="16" fill="none" stroke-linecap="round" opacity=".8"/>
      ${palm(52, 180, 0.9)}${palm(92, 186, 0.7)}${palm(370, 196, 0.8)}`,
  },
  {
    id: "market", name: "Village Market", emoji: "🧺", need: 214, color: "#e0803a",
    svg: `${sky("g-mk", "#9fdcff", "#f4fbff")}${cloud(70, 36)}${cloud(300, 28, 0.9)}
      ${range(6, (i) => {
        const x = i * 68 - 4, h = 70 + (i % 3) * 14, c = ["#f2c48d", "#e8a87c", "#f6dfb4", "#d9b38c"][i % 4];
        return `<rect x="${x}" y="${150 - h}" width="66" height="${h}" fill="${c}"/><path d="M${x - 3} ${150 - h} h72 l-6 -10 h-60z" fill="#b8574a"/>
          ${range(2, (j) => `<rect x="${x + 12 + j * 28}" y="${164 - h}" width="14" height="18" fill="#6aa0c8"/><rect x="${x + 10 + j * 28}" y="${182 - h}" width="18" height="3" fill="#7a4e26"/>`)}`;
      })}
      <rect y="150" width="400" height="100" fill="#d9cdb3"/>${cobbles(158, 6, "#c4b796")}
      ${stall(200, 180, 0.8, "#4caf50", "#fff", ["#7cc46a", "#ffd54a", "#7cc46a", "#ffd54a", "#7cc46a"])}
      ${stall(80, 194, 1, "#e5484d")}${stall(320, 196, 1, "#3a8ee8", "#fff", ["#c08a52", "#e8c48a", "#c08a52", "#e8c48a", "#c08a52"])}`,
  },
  {
    id: "mountainchapel", name: "Mountain Chapel", emoji: "⛰️", need: 228, color: "#5a8ab0",
    svg: `${sky("g-mc", "#7fc8ff", "#e8f6ff")}${cloud(320, 40)}${cloud(80, 34, 0.7)}
      <path d="M0 140 L70 60 L120 110 L190 30 L260 105 L320 55 L400 130 V170 H0Z" fill="#8a9ab0"/>
      <path d="M58 74 L70 60 L84 76 L76 72 L70 78 L64 72Z M176 46 L190 30 L206 48 L196 44 L190 52 L184 44Z M308 68 L320 55 L334 70 L326 66 L320 72 L314 66Z" fill="#fff"/>
      ${hill(165, "#8fcf6a", 40)}
      ${church(104, 148, 0.55, { wall: "#ffffff", roof: "#8a5a3a", trim: "#c9c2b8" })}
      ${hill(202, "#7cc45a", 20, 60)}
      ${pine(30, 178, 0.8)}${pine(366, 186, 1)}
      <path d="M220 222 L400 204" stroke="#8a5a2b" stroke-width="3"/>${range(7, (i) => `<path d="M${226 + i * 28} ${221 - i * 2.8} v-16" stroke="#8a5a2b" stroke-width="4"/>`)}
      ${flowers(206, 34, ["#ff6fa8", "#ffd54a", "#b07bff", "#fff"], 3)}`,
  },
  {
    id: "palms", name: "Palm Sunday", emoji: "🌴", need: 243, color: "#4f9d4f",
    svg: `${sky("g-ps", "#8fd0ff", "#fff3d6")}${sun(66, 44, 20)}${cloud(250, 36, 0.8)}
      <path d="M290 96 a22 22 0 0 1 44 0z" fill="#e8c24a"/><rect x="60" y="62" width="20" height="36" fill="#d4b578"/><rect x="350" y="70" width="18" height="28" fill="#d4b578"/>
      <rect y="96" width="400" height="60" fill="#e0c48a"/>${range(20, (i) => `<rect x="${i * 20 + 4}" y="88" width="12" height="10" fill="#e0c48a"/>`)}
      ${range(12, (i) => `<path d="M${(i * 37) % 400} ${108 + (i % 4) * 12} h22" stroke="#c9a96a" stroke-width="2"/>`)}
      <rect x="164" y="70" width="72" height="30" fill="#d4b578"/>${range(4, (i) => `<rect x="${166 + i * 18}" y="62" width="12" height="10" fill="#d4b578"/>`)}
      <path d="M176 156 v-40 a24 24 0 0 1 48 0 v40z" fill="#6b4a2b"/>
      <rect y="156" width="400" height="94" fill="#e8d6a8"/><path d="M120 250 L178 156 L222 156 L280 250Z" fill="#d9c08a"/>
      ${[[160, 240, "#e5484d"], [214, 236, "#3a8ee8"], [180, 214, "#8b46d6"], [206, 196, "#ffb02e"], [192, 176, "#4caf50"]].map(([x, y, c]) => `<rect x="${x - 14}" y="${y - 5}" width="28" height="10" rx="3" fill="${c}"/>`).join("")}
      ${[[140, 224], [236, 216], [168, 190]].map(([x, y]) => `<path d="M${x} ${y} q14 -8 28 0 q-14 5 -28 0z" fill="#3fae5a"/>`).join("")}
      ${palm(100, 172, 0.7)}${palm(300, 174, 0.7)}${palm(46, 206, 1.1)}${palm(354, 210, 1.1)}`,
  },
  {
    id: "pilgrim", name: "Pilgrim Road", emoji: "🐚", need: 258, color: "#c98a4a",
    svg: `${sky("g-pg", "#9fd6ff", "#fff1dc")}${sun(330, 52, 20, "#ffcf6a")}${cloud(110, 40)}
      ${hill(132, "#a9c98a", 20)}
      ${at(200, 130, 0.6, `<rect x="-40" y="-50" width="80" height="50" fill="#e8dcc0"/><rect x="-46" y="-110" width="22" height="110" fill="#e8dcc0"/><rect x="24" y="-110" width="22" height="110" fill="#e8dcc0"/>
        <path d="M-49 -110 L-35 -152 L-21 -110Z M21 -110 L35 -152 L49 -110Z" fill="#9a8a6a"/><circle cx="0" cy="-30" r="10" fill="#c9634d"/><path d="M-8 0 v-16 a8 8 0 0 1 16 0 v16z" fill="#6b4a2b"/>`)}
      ${hill(168, "#c9d97a", 26, 30)}${hill(204, "#9cc76a", 14)}
      <path d="M150 250 Q262 220 202 190 T205 132" stroke="#e8d3a2" stroke-width="18" fill="none" stroke-linecap="round"/>
      ${cypress(150, 172, 0.8)}${cypress(254, 170, 0.8)}${cypress(112, 196, 1)}${cypress(290, 198, 1)}
      ${at(320, 234, 1, `<rect x="-4" y="-40" width="8" height="40" fill="#8a8f99"/><rect x="-15" y="-60" width="30" height="24" rx="3" fill="#2f5d9a"/><path d="M0 -55 l-9 11 a10 6 0 0 0 18 0z" fill="#ffd54a"/>${range(4, (i) => `<path d="M0 -55 L${-7 + i * 4.7} -43" stroke="#d9a62a" stroke-width="1"/>`)}`)}`,
  },
  {
    id: "easter", name: "Easter Morning", emoji: "🌅", need: 274, color: "#f0a04a",
    svg: `${sky("g-ea", "#ffb88a", "#fff3d6")}
      ${rays(200, 150, 16, 150, "#fff6c8", 0.35, 6)}<circle cx="200" cy="150" r="60" fill="#fff0a8" opacity=".5"/><circle cx="200" cy="150" r="38" fill="#ffd54a"/>
      <path d="M0 150 Q80 120 160 142 Q280 136 400 148 V186 H0Z" fill="#9cbf7a"/>
      ${[[60, 128], [80, 122], [100, 128]].map(([x, y]) => `<path d="M${x} ${y} v-18 M${x - 6} ${y - 13} h12" stroke="#5a4a3a" stroke-width="3"/>`).join("")}
      ${hill(176, "#8fcf6a", 18, 40)}
      <path d="M252 206 Q244 122 320 110 Q390 108 400 146 V212 H252Z" fill="#b8ad9a"/>
      <path d="M300 202 v-30 a18 18 0 0 1 36 0 v30z" fill="#4a4036"/><path d="M306 200 h24 v-7 h-24z" fill="#fff"/>
      <circle cx="268" cy="194" r="22" fill="#9a8f7c" stroke="#7a705e" stroke-width="2"/>
      ${hill(214, "#7cc45a", 10)}
      ${range(7, (i) => lily(30 + i * 34, 236 - (i % 2) * 6))}${flowers(218, 24, ["#ffd54a", "#ff9ec7", "#fff"], 5)}`,
  },
  {
    id: "train", name: "Train Station", emoji: "🚉", need: 290, color: "#b0503a",
    svg: `${sky("g-tr", "#9fdcff", "#f2fbff")}${cloud(80, 40)}${cloud(300, 46, 0.8)}
      ${hill(132, "#a6d48a", 24)}
      ${at(130, 150, 1, `<rect x="-70" y="-56" width="140" height="56" fill="#e8c9a0" stroke="#b88a5a" stroke-width="2"/><path d="M-80 -56 L-60 -76 H60 L80 -56Z" fill="#8a4a3a"/>
        <circle cx="0" cy="-70" r="11" fill="#fff" stroke="#3a3a3a" stroke-width="2"/><path d="M0 -70 v-7 M0 -70 h5" stroke="#3a3a3a" stroke-width="2"/>
        ${range(3, (i) => `<path d="M${-52 + i * 38} 0 v-28 a10 10 0 0 1 20 0 v28z" fill="#6a9ac8"/>`)}`)}
      ${tree(300, 146, 0.8)}${tree(360, 148, 0.7)}
      <rect y="150" width="400" height="28" fill="#c9bfa8"/><rect y="176" width="400" height="5" fill="#ffd54a"/>
      <rect y="184" width="400" height="32" fill="#9a8f7c"/>${range(20, (i) => `<rect x="${i * 20 + 4}" y="188" width="12" height="24" fill="#6b4423"/>`)}
      <path d="M0 194 H400 M0 208 H400" stroke="#5a5f6a" stroke-width="4"/>
      ${at(380, 184, 1, `<rect x="-2" y="-60" width="4" height="60" fill="#3a3a3a"/><rect x="-7" y="-78" width="14" height="26" rx="4" fill="#2b2f3a"/><circle cy="-71" r="3.5" fill="#e5484d"/><circle cy="-59" r="3.5" fill="#4caf50"/>`)}
      <rect y="216" width="400" height="34" fill="#8bd47a"/>${flowers(226, 16, ["#ffd54a", "#fff", "#ff6fa8"], 9)}`,
  },
  {
    id: "pentecost", name: "Pentecost", emoji: "🔥", need: 307, color: "#d9452f",
    svg: `${sky("g-pe", "#f6dfb8", "#ecc896")}
      <rect width="400" height="22" fill="#8a5a3a"/>${range(5, (i) => `<rect x="${i * 90 + 12}" y="22" width="14" height="10" fill="#6b4423"/>`)}
      ${[80, 200, 320].map((x) => `<path d="M${x - 26} 130 v-50 a26 26 0 0 1 52 0 v50z" fill="#9fd8ff" stroke="#a8743f" stroke-width="5"/><path d="M${x} 130 V54 M${x - 26} 100 H${x + 26}" stroke="#a8743f" stroke-width="3"/>`).join("")}
      <circle cx="200" cy="66" r="74" fill="#fff3b0" opacity=".4"/>${rays(200, 66, 12, 74, "#ffd54a", 0.45, 5)}${dove(200, 70, 1.2)}
      ${[[118, 124], [158, 138], [200, 144], [242, 138], [282, 124]].map(([x, y]) => flame(x, y, 1.1)).join("")}
      <path d="M26 56 q16 -12 32 0 t32 0 M310 150 q16 -12 32 0 t32 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
      <rect x="40" y="152" width="320" height="9" fill="#8a5a3a"/><path d="M50 161 v7 M350 161 v7 M200 161 v7" stroke="#6b4423" stroke-width="5"/>
      <rect y="168" width="400" height="82" fill="#b8865a"/>${range(6, (i) => `<path d="M0 ${178 + i * 13} H400" stroke="#a07040" stroke-width="2"/>`)}`,
  },
  {
    id: "ark", name: "Noah's Ark", emoji: "🕊️", need: 324, color: "#7a5a3a",
    svg: `${sky("g-ar", "#9fd6ff", "#e8f6ff")}
      ${["#e5484d", "#ff9d2e", "#ffd54a", "#4caf50", "#3a8ee8", "#8b46d6"].map((c, i) => `<path d="M30 180 A170 150 0 0 1 370 180" stroke="${c}" stroke-width="8" fill="none" opacity=".8" transform="translate(0 ${i * 8})"/>`).join("")}
      ${cloud(60, 48)}${cloud(340, 40, 0.9)}
      <rect y="186" width="400" height="64" fill="#4a9fd8"/>${range(5, (i) => `<path d="M${30 + i * 80} ${200 + (i % 2) * 8} q8 -5 16 0 t16 0" stroke="#bfe8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`)}
      <path d="M86 192 Q150 118 220 126 Q292 118 344 192Z" fill="#8aa86a"/>
      ${tree(124, 170, 0.6, "#7a9a5a")}
      ${at(222, 138, 1, `<path d="M-70 0 H70 L56 26 H-56Z" fill="#a8743f" stroke="#6b4423" stroke-width="2"/>${range(4, (i) => `<path d="M${-66 + i * 3} ${6 + i * 5} H${66 - i * 3}" stroke="#8a5a2b" stroke-width="1.2"/>`)}
        <rect x="-40" y="-26" width="80" height="26" fill="#c08a52" stroke="#6b4423" stroke-width="2"/><path d="M-46 -26 L0 -46 L46 -26Z" fill="#8a5a2b"/>
        <rect x="-30" y="-18" width="10" height="9" fill="#5a3a20"/><rect x="20" y="-18" width="10" height="9" fill="#5a3a20"/><path d="M-6 0 v-16 h12 v16z" fill="#5a3a20"/>`)}
      <path d="M262 164 L304 194" stroke="#8a5a2b" stroke-width="6"/>
      ${dove(300, 96, 0.7)}<path d="M316 96 q8 2 12 -3 M322 94 l3 -4 M325 95 l4 -2" stroke="#3f7d3f" stroke-width="2" fill="none"/>
      <path d="M0 218 Q120 206 250 220 T400 212 V250 H0Z" fill="#d9c08a"/>`,
  },
  {
    id: "church", name: "Inside the Church", emoji: "✝️", need: 342, color: "#8a5a9a",
    svg: `${sky("g-ic", "#efe4d0", "#d9c8a8")}
      <path d="M110 172 V92 a90 70 0 0 1 180 0 V172Z" fill="#e8c24a"/><path d="M126 172 V98 a74 58 0 0 1 148 0 V172Z" fill="#f2d870"/>
      ${range(14, (i) => `<circle cx="${140 + (i * 37) % 120}" cy="${70 + (i * 23) % 80}" r="1.6" fill="#fff"/>`)}
      <path d="M200 52 v42 M185 68 h30" stroke="#b8860b" stroke-width="5" stroke-linecap="round"/>
      ${[40, 360].map((x) => `<path d="M${x - 16} 142 v-52 a16 16 0 0 1 32 0 v52z" fill="#3a8ee8" stroke="#6b5a3a" stroke-width="4"/><path d="M${x} 142 V74 M${x - 16} 112 H${x + 16}" stroke="#6b5a3a" stroke-width="2"/>
        <circle cx="${x}" cy="96" r="6" fill="#e5484d"/><rect x="${x - 13}" y="116" width="11" height="24" fill="#ffd54a" opacity=".8"/><rect x="${x + 2}" y="116" width="11" height="24" fill="#4caf50" opacity=".7"/>`).join("")}
      ${[86, 304].map((x) => `<rect x="${x}" y="52" width="10" height="120" fill="#f4eee2" stroke="#cbbf9f" stroke-width="1"/><rect x="${x - 4}" y="48" width="18" height="6" fill="#e3d6b8"/>`).join("")}
      <path d="M318 0 V58" stroke="#8a6a3a" stroke-width="1.5"/>${glow(318, 66, 12, "#ff6a5a")}<path d="M310 58 h16 l-3 12 h-10z" fill="#e5484d"/>
      <path d="M60 172 H340 V180 H60Z" fill="#cbbf9f"/><path d="M40 180 H360 V188 H40Z" fill="#bfb293"/><path d="M20 188 H380 V196 H20Z" fill="#b3a687"/>
      <rect y="196" width="400" height="54" fill="#c9b48a"/>${range(20, (i) => `<rect x="${(i % 10) * 40 + (Math.floor(i / 10) % 2) * 20}" y="${200 + Math.floor(i / 10) * 24}" width="20" height="22" fill="#b8a070"/>`)}`,
  },
  {
    id: "vineyard", name: "Vineyard", emoji: "🍇", need: 361, color: "#7a3f8a",
    svg: `${sky("g-vy", "#9fd6ff", "#fff6e0")}${sun(320, 44, 22)}${cloud(100, 40)}
      ${hill(132, "#b8d48a", 22)}${house(296, 130, 0.9, "#f2dcb4", "#c9634d")}${cypress(340, 132, 0.8)}${cypress(254, 134, 0.6)}
      <path d="M0 150 Q200 128 400 150 V250 H0Z" fill="#a8c46a"/>
      ${range(9, (i) => `<path d="M${-40 + i * 60} 250 L${170 + i * 7.5} 142" stroke="#5a8a3a" stroke-width="6" stroke-linecap="round"/>`)}
      ${range(9, (i) => range(4, (j) => {
        const t = 0.25 + j * 0.2, xb = -40 + i * 60, xt = 170 + i * 7.5, x = xt + (xb - xt) * t, y = 142 + 108 * t, r = (2 + 3 * t).toFixed(1);
        return `<g fill="#7a3f9a"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><circle cx="${(x + 3 * t).toFixed(1)}" cy="${(y + 3 * t).toFixed(1)}" r="${r}"/><circle cx="${(x - 1).toFixed(1)}" cy="${(y + 5 * t).toFixed(1)}" r="${r}"/></g>`;
      }))}`,
  },
  {
    id: "toyroom", name: "Toy Room", emoji: "🧸", need: 381, color: "#e07fa8",
    svg: `<rect width="400" height="170" fill="#fde7ef"/>${range(20, (i) => `<rect x="${i * 20}" width="10" height="170" fill="#fbd3e2"/>`)}
      <rect x="250" y="30" width="110" height="80" rx="6" fill="#9fdcff" stroke="#fff" stroke-width="8"/>${cloud(285, 58, 0.5)}<path d="M305 30 V110 M250 70 H360" stroke="#fff" stroke-width="6"/>
      <path d="M242 24 q10 50 -4 94 h18 q-12 -44 -2 -94z M368 24 q-10 50 4 94 h-18 q12 -44 2 -94z" fill="#ffb3c9"/>
      <rect x="30" y="80" width="150" height="8" fill="#c08a52"/><rect x="30" y="130" width="150" height="8" fill="#c08a52"/>
      ${range(9, (i) => `<rect x="${40 + i * 12}" y="${80 - (40 - (i % 3) * 6)}" width="10" height="${40 - (i % 3) * 6}" fill="${["#e5484d", "#3a8ee8", "#4caf50", "#ffd54a", "#8b46d6"][i % 5]}"/>`)}
      ${range(5, (i) => `<rect x="${44 + i * 26}" y="${112}" width="18" height="18" fill="${["#ffd54a", "#e5484d", "#3a8ee8", "#4caf50", "#ff9d2e"][i]}" stroke="#fff" stroke-width="1.5"/>`)}
      <rect y="166" width="400" height="8" fill="#fff"/><rect y="174" width="400" height="76" fill="#d9b48a"/>${range(5, (i) => `<path d="M0 ${188 + i * 14} H400" stroke="#c9a070" stroke-width="2"/>`)}
      <ellipse cx="210" cy="216" rx="150" ry="28" fill="#8fd3ff"/><ellipse cx="210" cy="216" rx="120" ry="19" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>
      ${at(60, 204, 1, `<rect x="-30" y="-30" width="60" height="30" fill="#e5484d" stroke="#a82a2f" stroke-width="2"/><path d="M-32 -38 H32 V-30 H-32Z" fill="#ff7a6a"/><circle cy="-15" r="6" fill="#ffd54a"/>`)}`,
  },
  {
    id: "jordan", name: "River Jordan", emoji: "💧", need: 402, color: "#3a9ac8",
    svg: `${sky("g-jo", "#8fd0ff", "#f6f0dc")}
      ${rays(200, 14, 9, 150, "#fff6c8", 0.4, 6, 0.08, 0.42)}<circle cx="200" cy="20" r="64" fill="#fff8d6" opacity=".55"/>${dove(200, 62, 0.8)}
      <path d="M0 140 Q70 100 150 130 Q230 105 300 128 Q360 110 400 125 V170 H0Z" fill="#d9b87a"/>
      <rect y="158" width="400" height="92" fill="#9cc76a"/>
      <path d="M188 158 Q166 180 200 196 Q240 216 158 250 H322 Q302 214 250 194 Q218 178 228 158Z" fill="#4aa8d8"/>
      <path d="M204 176 q12 4 20 0 M210 206 q16 6 30 0 M196 232 q20 6 40 0" stroke="#d6f2ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="232" cy="222" rx="9" ry="5" fill="#9a9a8a"/><ellipse cx="190" cy="186" rx="7" ry="4" fill="#9a9a8a"/>
      ${palm(60, 176, 0.8)}${palm(360, 172, 0.7)}
      ${[30, 46, 62, 104, 118, 286, 300, 346, 362, 378].map((x, i) => `<path d="M${x} ${236 - (i % 3) * 10} v-26" stroke="#5a8a3a" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="${208 - (i % 3) * 10}" rx="2.6" ry="6" fill="#7a5a3a"/>`).join("")}`,
  },
  {
    id: "festival", name: "Parish Festival", emoji: "🎪", need: 424, color: "#e0483a",
    svg: `${sky("g-pf", "#8fd3ff", "#f2fbff")}${cloud(250, 30, 0.8)}
      ${church(328, 150, 0.7)}${tree(262, 146, 0.7)}${tree(386, 150, 0.6)}
      ${at(90, 98, 1, `<circle r="46" fill="none" stroke="#e5484d" stroke-width="4"/>${range(8, (i) => {
        const a = (i * Math.PI) / 4, cx = (Math.cos(a) * 46).toFixed(1), cy = (Math.sin(a) * 46).toFixed(1);
        return `<path d="M0 0 L${cx} ${cy}" stroke="#e5484d" stroke-width="2"/><rect x="${(+cx - 6).toFixed(1)}" y="${cy}" width="12" height="9" rx="2" fill="${["#ffd54a", "#3a8ee8", "#4caf50", "#8b46d6"][i % 4]}"/>`;
      })}<path d="M-30 56 L0 0 L30 56" stroke="#8a5a3a" stroke-width="4" fill="none"/><circle r="5" fill="#ffd54a"/>`)}
      ${hill(156, "#8bd47a", 10)}
      <path d="M0 24 Q200 124 400 24" stroke="#6b4423" stroke-width="1.5" fill="none"/>
      ${range(17, (i) => {
        const t = (i + 0.5) / 17, x = 400 * t, y = 24 + 100 * t * (1 - t);
        return `<path d="M${(x - 6).toFixed(1)} ${y.toFixed(1)} h12 l-6 13z" fill="${["#e5484d", "#ffd54a", "#3a8ee8", "#4caf50", "#ff9ec7"][i % 5]}"/>`;
      })}
      ${at(236, 186, 1, `<path d="M-50 0 V-30 L0 -66 L50 -30 V0Z" fill="#fff"/>${range(5, (i) => `<path d="M${-50 + i * 20} 0 V-30 L0 -66 L${-40 + i * 20} -30 V0Z" fill="#e5484d"/>`)}
        <path d="M0 -66 v-12" stroke="#6b4423" stroke-width="2"/><path d="M0 -78 l12 4 l-12 4z" fill="#ffd54a"/><path d="M-12 0 v-22 h24 v22z" fill="#8a2f22"/>`)}
      ${stall(348, 208, 0.8, "#ffd54a", "#fff", ["#ff9ec7", "#fff", "#ffd54a", "#ff9ec7", "#fff"])}
      ${flowers(214, 18, ["#ffd54a", "#fff", "#ff6fa8"], 4)}`,
  },
  {
    id: "catacombs", name: "Catacombs", emoji: "🐟", need: 447, color: "#8a6a4a",
    svg: `<rect width="400" height="250" fill="#6e5a46"/>
      <path d="M50 250 V112 Q200 6 350 112 V250Z" fill="#8a7458"/><path d="M150 212 V142 Q200 102 250 142 V212Z" fill="#3a2e24"/>
      ${[70, 262].map((x) => range(4, (r) => `<rect x="${x}" y="${120 + r * 22}" width="68" height="13" rx="6" fill="#5a4838"/>`)).join("")}
      ${[[104, 116], [296, 116], [104, 160], [296, 160]].map(([x, y]) => `${glow(x, y - 8, 22)}<path d="M${x - 8} ${y} q8 6 16 0 l-2 -3 h-12z" fill="#c9a25c"/>${flame(x + 6, y - 2, 0.5)}`).join("")}
      <path d="M96 90 q12 -10 24 0 q-12 10 -24 0z M120 90 l7 -6 v12z" stroke="#e8d6b0" stroke-width="2" fill="none"/>
      <path d="M296 80 v22 M289 86 h14 M286 96 q10 12 20 0" stroke="#e8d6b0" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M200 52 v26 M200 54 q11 0 11 6.5 t-11 6.5 M191 60 l18 16 M209 60 l-18 16" stroke="#e8d6b0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M0 212 H400 V250 H0Z" fill="#7a6650"/><path d="M50 250 L150 212 H250 L350 250Z" fill="#9a8468"/>`,
  },
  {
    id: "waterfall", name: "Waterfall Glen", emoji: "💦", need: 471, color: "#2e8a6a",
    svg: `${sky("g-wf", "#9fe0ff", "#eafaff")}${cloud(330, 30, 0.8)}
      <path d="M130 52 Q200 42 270 52 V176 H130Z" fill="#8a9a8a"/>
      <path d="M0 40 Q60 30 136 50 V204 H0Z" fill="#7a8a7a"/><path d="M264 50 Q340 30 400 40 V204 H264Z" fill="#6e7e6e"/>
      ${pine(30, 44, 0.7)}${pine(72, 46, 0.6)}${pine(110, 52, 0.5)}${pine(330, 44, 0.7)}${pine(372, 42, 0.6)}
      <path d="M170 52 H230 L236 172 H164Z" fill="#cfefff"/>${range(6, (i) => `<path d="M${174 + i * 10} 54 L${171 + i * 11} 170" stroke="#fff" stroke-width="3" opacity=".7"/>`)}
      <ellipse cx="200" cy="192" rx="140" ry="28" fill="#4ab0d8"/>${cloud(200, 176, 1.5)}
      <path d="M0 194 Q60 184 90 202 Q150 232 200 224 Q260 232 310 202 Q340 184 400 194 V250 H0Z" fill="#7cc45a"/>
      <ellipse cx="96" cy="206" rx="20" ry="9" fill="#9a9a8a"/><ellipse cx="312" cy="206" rx="16" ry="8" fill="#8a8a7a"/>
      ${flowers(228, 20, ["#ff6fa8", "#fff", "#ffd54a"], 7)}`,
  },
  {
    id: "balloons", name: "Balloon Sky", emoji: "🎈", need: 500, color: "#3a8ee8",
    svg: `${sky("g-bs", "#5fb8ff", "#e8f6ff")}${sun(344, 40, 18)}
      ${cloud(60, 60, 1.2)}${cloud(250, 96)}${cloud(160, 28, 0.7)}
      <path d="M0 196 Q200 176 400 196 V250 H0Z" fill="#9cd47a"/>
      ${range(20, (i) => `<rect x="${(i % 10) * 40}" y="${206 + Math.floor(i / 10) * 22}" width="40" height="22" fill="${["#b8dc8a", "#d9e88a", "#8cc46a", "#c9b46a"][(i + Math.floor(i / 10)) % 4]}" opacity=".85"/>`)}
      ${cloud(80, 192, 1.3)}${cloud(330, 200, 1.1)}
      ${balloon(210, 70, 0.55, "#4caf50", "#ffd54a")}${balloon(370, 150, 0.45, "#8b46d6", "#ff9ec7")}${balloon(300, 104, 0.8, "#3a8ee8", "#fff")}${balloon(110, 124, 1, "#e5484d", "#ffd54a")}`,
  },
  {
    id: "athos", name: "Holy Mountain", emoji: "☦️", need: 545, color: "#2f6d9a",
    svg: `${sky("g-at", "#7fc8ff", "#f2faff")}${sun(70, 44, 18)}${cloud(180, 36, 0.8)}
      <path d="M150 170 L260 30 L290 60 L330 40 L400 120 V180 H150Z" fill="#9aa0a8"/><path d="M248 46 L260 30 L272 46 L264 44 L260 50 L256 44Z" fill="#fff"/>
      <path d="M0 150 Q120 120 220 150 Q300 130 400 150 V200 H0Z" fill="#6f9a5a"/>
      ${cypress(240, 150, 0.8)}${cypress(254, 154, 0.7)}${monastery(300, 154, 0.7)}${cypress(150, 150, 0.8)}
      <rect y="186" width="400" height="64" fill="#2f86c8"/>${range(5, (i) => `<path d="M${150 + i * 50} ${200 + (i % 2) * 10} q8 -5 16 0 t16 0" stroke="#bfe8ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`)}
      <path d="M0 204 V140 Q40 120 90 134 L112 204Z" fill="#a8a090"/>${monastery(54, 136, 1)}
      ${boat(220, 220, 0.7, "#c9634d", "#fff8e8")}
      <path d="M0 232 Q100 224 200 234 T400 228 V250 H0Z" fill="#c9bfa8"/>`,
  },
  {
    id: "goldcity", name: "City of Gold", emoji: "💎", need: 600, color: "#e0b62c",
    svg: `${sky("g-nj", "#fff3c4", "#fffdf4")}
      ${rays(200, 90, 18, 230, "#ffe9a0", 0.4, 10)}<circle cx="200" cy="90" r="120" fill="#fff8d6" opacity=".7"/>
      ${range(5, (i) => `<rect x="${60 + i * 64}" y="${58 + (i % 2) * 14}" width="24" height="${46 - (i % 2) * 14}" fill="#f2c230" stroke="#d9a62a" stroke-width="2"/><path d="M${57 + i * 64} ${58 + (i % 2) * 14} L${72 + i * 64} ${38 + (i % 2) * 14} L${87 + i * 64} ${58 + (i % 2) * 14}Z" fill="#e8b02a"/>`)}
      ${range(18, (i) => `<rect x="${22 + i * 20}" y="92" width="12" height="10" fill="#f2d870" stroke="#d9a62a" stroke-width="1.5"/>`)}
      <rect x="20" y="100" width="360" height="80" fill="#f2d870" stroke="#d9a62a" stroke-width="3"/>
      ${range(12, (i) => `<rect x="${20 + i * 30}" y="168" width="30" height="12" fill="${["#e5484d", "#3a8ee8", "#4caf50", "#8b46d6", "#ff9d2e", "#2ec4b6"][i % 6]}" stroke="#fff" stroke-width="1.5"/>`)}
      ${[90, 200, 310].map((x) => `${glow(x, 148, 22, "#fff")}<path d="M${x - 16} 168 v-36 a16 16 0 0 1 32 0 v36z" fill="#fffdf5" stroke="#e8dcc0" stroke-width="3"/>`).join("")}
      <path d="M0 180 H400 V250 H0Z" fill="#cfe8a0"/>
      <path d="M190 180 Q170 215 150 250 H250 Q230 215 210 180Z" fill="#7fd8f0"/><path d="M196 196 q8 3 12 0 M188 226 q12 4 22 0" stroke="#fff" stroke-width="2" fill="none"/>
      ${tree(110, 224, 0.9, "#4caf50", "#e5484d")}${tree(290, 224, 0.9, "#4caf50", "#ffb02e")}
      ${[[40, 40, 7], [360, 54, 6], [140, 26, 5], [262, 30, 5], [30, 210, 5], [372, 214, 6]].map(([x, y, r]) => star4(x, y, r, "#fff")).join("")}`,
  },
];

/** More things to add, unlocking between the new playsets. "art:altar" and friends are drawings in art/; "vox:bell-tower-…" are Bell Tower's voxels, baked in vox/. */
export const GROW_PROPS = [
  { need: 145, items: ["🎁", "🧦", "🍪", "🥛"] },
  { need: 158, items: ["🏮", "🪔", "🫖", "🧤"] },
  { need: 178, items: ["🦀", "🐙", "🎣", "🪣"] },
  { need: 192, items: ["🌿", "🪴", "🍯", "🥕"] },
  { need: 206, items: ["🐫", "🏺", "🌠", "🪙"] },
  { need: 220, items: ["🥖", "🧀", "🍐", "🍋"] },
  { need: 236, items: ["🐐", "🦅", "⛺", "🥾"] },
  { need: 252, items: ["🎒", "🧭", "🗝️", "🪵"] },
  { need: 268, items: ["🐣", "🐇", "🦢", "🌼"] },
  { need: 284, items: ["🚌", "🚒", "🚑", "🚦"] },
  { need: 316, items: ["🔥", "art:paschal-candle", "art:censer", "📜"] },
  { need: 336, items: ["art:altar", "art:tabernacle", "art:ambo", "art:font"] },
  { need: 345, items: ["vox:bell-tower-spire", "vox:bell-tower-clock", "vox:bell-tower-eastern", "vox:bell-tower-night"] },
  { need: 348, items: ["vox:bell-tower-bell", "vox:bell-tower-board", "vox:bell-tower-dove", "vox:bell-tower-house"] },
  { need: 354, items: ["🍇", "🫒", "🌽", "🍓"] },
  { need: 374, items: ["🧸", "🪀", "🪁", "🧩"] },
  { need: 395, items: ["🐸", "🦆", "🐢", "🦩"] },
  { need: 416, items: ["🎪", "🍦", "🥧", "🎺"] },
  { need: 438, items: ["🦦", "🐻", "🦫", "🍃"] },
  { need: 462, items: ["🪂", "🛩️", "🌤️", "🎐"] },
  { need: 520, items: ["☦️", "🛐", "🪶", "🏔️"] },
  { need: 580, items: ["💎", "🌟", "🦚", "💫"] },
  // Garden Givers' props and animals, baked from the voxels (tools/vox-stickers.mjs)
  { need: 360, items: ["vox:garden-beehive", "vox:garden-bee", "vox:garden-butterfly"] },
  { need: 372, items: ["vox:garden-songbird", "vox:garden-sunflower", "vox:garden-rose-arch"] },
  { need: 384, items: ["vox:garden-fountain", "vox:garden-birdhouse", "vox:garden-bird-table"] },
  { need: 396, items: ["vox:garden-hay-bale", "vox:garden-hen-house", "vox:garden-chick", "vox:garden-frog"] },
  { need: 412, items: ["vox:garden-easter-egg", "vox:garden-mary-shrine", "vox:garden-sword-stone", "vox:garden-practice-knight"] },
  { need: 430, items: ["vox:garden-windmill", "vox:garden-scarecrow", "vox:garden-wheat-sheaf", "vox:garden-mushroom"] },
  { need: 448, items: ["vox:garden-snail", "vox:garden-snowman", "vox:garden-present", "vox:garden-hourglass"] },
  // Candle Rack's church decor, baked from the voxels (tools/vox-stickers.mjs)
  { need: 454, items: ["vox:church-crib", "vox:church-roman-mary", "vox:church-grotto"] },
  // Mass Porter's visitors, baked from the voxels (tools/vox-stickers.mjs)
  { need: 458, items: ["vox:porter-pizza", "vox:porter-repair", "vox:porter-clown", "vox:porter-peddler"] },
  { need: 466, items: ["vox:porter-tourist", "vox:porter-juggler", "vox:porter-jogger", "vox:porter-vacuum"] },
  { need: 474, items: ["vox:porter-ball", "vox:porter-bell", "vox:porter-photo", "vox:porter-hurt"] },
  { need: 482, items: ["vox:porter-cold", "vox:porter-choir", "vox:porter-room", "vox:porter-slip"] },
  { need: 490, items: ["vox:porter-family", "vox:porter-bread", "vox:porter-delivery"] },
  { need: 498, items: ["vox:porter-novice", "vox:porter-cat"] },
  { need: 506, items: ["vox:porter-candle-box", "vox:porter-book", "vox:porter-flour-sack"] },
  // Candle Rack's helpers and the people who pray, baked from the voxels (tools/vox-stickers.mjs)
  { need: 509, items: ["vox:candle-helper-girl", "vox:candle-helper-bell", "vox:candle-helper-sacristan", "vox:candle-helper-sister"] },
  { need: 512, items: ["vox:candle-helper-grandmother", "vox:candle-helper-deacon", "vox:candle-helper-old"] },
  { need: 515, items: ["vox:candle-pray-mother", "vox:candle-pray-granny", "vox:candle-pray-nun"] },
  { need: 517, items: ["vox:candle-pray-monk", "vox:candle-pray-worker", "vox:candle-pray-traveler"] },
  // Convent Kitchen's chefs, baked from the voxels (tools/vox-stickers.mjs)
  { need: 519, items: ["vox:kitchen-chef-sister", "vox:kitchen-chef-novice", "vox:kitchen-chef-autochop", "vox:kitchen-chef-fastcook"] },
  { need: 521, items: ["vox:kitchen-chef-autoskillet", "vox:kitchen-chef-automeasure", "vox:kitchen-chef-autobake", "vox:kitchen-chef-autoplate"] },
  { need: 523, items: ["vox:kitchen-chef-patient", "vox:kitchen-chef-brigid", "vox:kitchen-chef-elizabeth"] },
  { need: 525, items: ["vox:kitchen-chef-honoratus", "vox:kitchen-chef-anthony"] },
  // Convent Kitchen's kitchen things, baked from the voxels (tools/vox-stickers.mjs)
  { need: 527, items: ["vox:kitchen-hearth", "vox:kitchen-dome-oven", "vox:kitchen-hanging-pots"] },
  { need: 529, items: ["vox:kitchen-gingerbread-house", "vox:kitchen-joseph-table"] },
  // Saints Match's table things, baked from the voxels (tools/vox-stickers.mjs)
  { need: 531, items: ["vox:match-lighthouse", "vox:match-sailboat", "vox:match-icon-lamp"] },
  { need: 533, items: ["vox:match-quill-inkwell", "vox:match-pilgrim-staff", "vox:match-signpost"] },
  { need: 535, items: ["vox:match-turtle", "vox:match-corn", "vox:match-pumpkins"] },
  { need: 537, items: ["vox:match-egg-basket", "vox:match-ashes-bowl"] },
  // Procession!'s road things, baked from the voxels (tools/vox-stickers.mjs)
  { need: 539, items: ["vox:procession-market-stall", "vox:procession-market-crates", "vox:procession-garland-gate"] },
  { need: 541, items: ["vox:procession-iron-arch", "vox:procession-lantern-string", "vox:procession-feast-flag"] },
  { need: 543, items: ["vox:procession-canopy", "vox:procession-mary-float", "vox:procession-luminarias"] },
  { need: 545, items: ["vox:procession-flower-carpet", "vox:procession-tilma", "vox:procession-lily-staff"] },
  { need: 547, items: ["vox:procession-icon-standard"] },
  // Bell Tower's newest ringers, baked from the voxels (tools/vox-stickers.mjs)
  { need: 549, items: ["vox:saint-gregory", "vox:saint-romanos", "vox:saint-agatha", "vox:king-david"] },
  // Bell Tower's tower things, baked from the voxels (tools/vox-stickers.mjs)
  { need: 551, items: ["vox:belltower-feast-bunting", "vox:belltower-seaside-anchor", "vox:belltower-mission-cactus"] },
  { need: 553, items: ["vox:belltower-ivy-wall", "vox:belltower-marian-banners", "vox:belltower-painted-bells"] },
  { need: 555, items: ["vox:belltower-christmas-bells", "vox:belltower-eastern-bells", "vox:belltower-copper-bells"] },
  // Mass Usher's ushers (a model of their own each), baked from the voxels (tools/vox-stickers.mjs)
  { need: 557, items: ["vox:usher-woman", "vox:usher-young-girl", "vox:usher-old-woman", "vox:usher-respected-woman"] },
  { need: 559, items: ["vox:usher-greeter", "vox:usher-sacristan", "vox:usher-choir"] },
  // Mass Usher's church things, baked from the voxels (tools/vox-stickers.mjs)
  { need: 561, items: ["vox:usher-adoration-candles", "vox:usher-pew-bows", "vox:usher-feast-banner-poles"] },
  { need: 563, items: ["vox:usher-flower-pots", "vox:usher-poinsettias", "vox:usher-rough-cross"] },
  { need: 565, items: ["vox:usher-lent-branches", "vox:usher-risen-cross", "vox:usher-tetrapod"] },
  { need: 567, items: ["vox:usher-rose-bushes"] },
  // Jesus, three ways (the Voxel Diorama's), baked from the voxels (tools/vox-stickers.mjs)
  { need: 569, items: ["vox:jesus", "vox:jesus-risen", "vox:jesus-crucified"] },
  { need: 569, items: ["vox:saint-john-old"] },   // the Saints lessons (Dec 22, 2026)
  { need: 571, items: ["vox:procession-footbridge", "vox:procession-water-mill"] },   // River Crossing (Dec 23, 2026)
  // Procession!'s cars, truck and band things (Dec 23, 2026), baked from the voxels (tools/vox-stickers.mjs)
  { need: 573, items: ["vox:procession-car", "vox:procession-town-car", "vox:procession-truck", "vox:procession-band-instruments", "vox:procession-church-lot"] },
];
