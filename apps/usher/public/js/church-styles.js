// "Your church": 11 looks that dress whichever church the stage uses (the Roman or the Byzantine one, and the wider church for two
// players). A look only ADDS things (flowers, banners, candles, bows on the pew ends, light on the floor…): never the pews, aisle,
// doors, camera, people or the church's own design, and no lights. church-dress.js builds them; test/dress.test.js checks them.
// A stage's feast (Christmas Midnight Mass, Pascha, Adoration at Night) is always dressed too, and wins where it clashes with a look.
// Starter: Parish Plain (today's look). 7 are earned (stars on a stage, or the counters "people" and "together" the game already
// counts); 4 open by themselves in their season (Advent, Christmas, Lent, Easter) and can be earned for keeps.
// Same item shape as the usher outfits (kit/unlocks.js): category, goal, season, starter, swatch, blurb, say, img.
import { churchTile, R, C, PG } from "./church-img.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason } from "./style-season.js";

const f = (n) => Math.round(n * 10) / 10;
const FL = ["#f06a9a", "#f6d44a", "#4a8ae8", "#f28a30", "#a86ae0"]; // Flower Sunday's colors (a garden of every color)
const garland = (cols) => `<path d="M0 6 Q24 20 48 8 T96 6" fill="none" stroke="#4c9a55" stroke-width="2.4"/>` + [6, 18, 30, 42, 54, 66, 78, 90].map((x, i) => C(x, 9 + Math.sin(i * 0.9) * 4 + 3, 2.4, cols[i % cols.length])).join("");
const mary = (x, y) => R(x - 3.4, y - 4, 6.8, 4, "#e8e2d2") + R(x - 2.6, y - 14, 5.2, 10, "#fff") + R(x - 3.6, y - 13, 2, 9, "#4fa8ee") + R(x + 1.6, y - 13, 2, 9, "#4fa8ee") + C(x, y - 16, 2.6, "#fff") + R(x - 3, y - 19, 6, 1.6, "#4fa8ee") + C(x, y - 21, 3.8, "#fff2b0", ' opacity=".5"');
const bare = (x, y, h) => R(x - 0.7, y - h, 1.4, h, "#5e4328") + [[-5, 0.55, 0.7], [5, 0.7, 0.8], [-3.5, 0.82, 0.5], [4, 0.9, 0.45]].map(([dx, t, l]) => `<line x1="${x}" y1="${f(y - h * t)}" x2="${x + dx}" y2="${f(y - h * t - h * l * 0.5)}" stroke="#5e4328" stroke-width="1.1"/>`).join("");
const sw = (a, b, c) => `linear-gradient(145deg, ${a} 0%, ${b} 52%, ${c} 100%)`;

export const CHURCH_STYLES = [
  {
    id: "plain", name: "Parish Plain", short: "Plain", icon: "⛪", starter: true,
    swatch: sw("#e9dfcc", "#cfc4b0", "#a8323a"), blurb: "The church just as it always was.", say: "Parish Plain! The church just as it always was.",
    tile: {},
  },
  {
    id: "flowers", name: "Flower Sunday", short: "Flowers", icon: "🌸", goal: { title: "Flower Sunday", text: "Seat 60 people", stat: "people", target: 60 },
    swatch: sw("#f06a9a", "#f6d44a", "#4a8ae8"), blurb: "Every color of the garden: big bunches of pink, yellow, blue and orange flowers in pots and along the front, a different color bow on every pew, flower garlands, petals drifting down.", say: "Flower Sunday! Flowers of every color.",
    tile: { wall: "#fbefd9", glass: ["#f06a9a", "#f6d44a"], extra: (T) => T.flowers(20, 38, FL, 11, 8) + T.flowers(76, 38, FL.slice().reverse(), 11, 8) + T.flowers(12, 87, FL, 8, 6.5) + T.flowers(35, 90, FL.slice().reverse(), 7, 5) + T.flowers(60, 90, FL, 7, 5) + T.flowers(84, 87, FL.slice().reverse(), 8, 6.5) + garland(FL) + [[30, 10], [60, 6], [47, 16], [84, 24], [10, 22]].map(([x, y], i) => C(x, y, 1.7, FL[i % 5])).join("") + [[38, 54, 0], [58, 54, 1], [32, 70, 2], [64, 70, 3]].map(([x, y, i]) => T.bow(x, y, FL[i], FL[i + 1])).join("") },
  },
  {
    id: "harvest", name: "Harvest Thanksgiving", short: "Harvest", icon: "🌾", goal: { title: "Harvest Home", text: "Seat 15 families together", stat: "together", target: 15 },
    swatch: sw("#9a472a", "#e8832a", "#e8c85a"), blurb: "Sheaves of wheat, pumpkins and bread by the altar, autumn colors and falling leaves.", say: "Harvest Thanksgiving! Wheat, pumpkins and bread.",
    tile: { wall: "#ecd8b0", extra: (T) => T.sheaf(20, 26) + T.sheaf(76, 26) + T.pumpkin(28, 41) + T.pumpkin(68, 41, 2.6, "#d86a1a") + T.pumpkin(16, 86, 4.4) + T.pumpkin(80, 88, 3.4, "#d86a1a") + [[40, 6], [58, 12], [30, 18], [72, 8]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${["#e8832a", "#c8262f", "#e8c85a"][i % 3]}"/>`).join("") + T.banner(48, 3, 6, 12, "#9a472a", "#e8c85a", "x") },
  },
  {
    id: "marian", name: "Marian Blue", short: "Marian", icon: "🌹", goal: { title: "The Virgin Mary's Month", text: "Earn 2 stars on Divine Liturgy", stage: "liturgy", stars: 2 },
    swatch: sw("#4fa8ee", "#ffffff", "#d83b5c"), blurb: "Bright sky blue and white: the Virgin Mary's statue with roses at her feet, blue banners with white stars, white and blue bows on the pews.", say: "Marian Blue! Sky blue and white, with roses for the Virgin Mary.",
    tile: { wall: "#d6ebfc", floor: ["#e8f2fb", "#cfe3f4"], rug: "#4fa8ee", glass: ["#4fa8ee", "#ffffff"], extra: (T) => T.banner(10, 4, 9, 22, "#4fa8ee", "#fff", "star") + T.banner(86, 4, 9, 22, "#4fa8ee", "#fff", "star") + [[26, 8], [70, 6], [40, 14], [58, 12]].map(([x, y]) => C(x, y, 1.1, "#fff")).join("") + mary(23, 41) + mary(73, 41) + T.flowers(12, 41, ["#d83b5c", "#f4a6c0", "#fff"], 7, 5) + T.flowers(84, 41, ["#d83b5c", "#f4a6c0", "#fff"], 7, 5) + T.flowers(18, 88, ["#d83b5c", "#f4a6c0", "#fff"], 8, 6) + T.flowers(78, 88, ["#d83b5c", "#f4a6c0", "#fff"], 8, 6) + T.bow(36, 58, "#4fa8ee", "#fff") + T.bow(60, 58, "#fff", "#4fa8ee") + T.bow(30, 74, "#fff", "#4fa8ee") + T.bow(66, 74, "#4fa8ee", "#fff") },
  },
  {
    id: "banners", name: "Feast Day Banners", short: "Banners", icon: "🚩", goal: { title: "Parade of Banners", text: "Earn 3 stars on Sunday Mass", stage: "sunday", stars: 3 },
    swatch: sw("#d6362f", "#f0c246", "#2c5fb8"), blurb: "Tall banners on poles by the altar and the doors, big banners on the wall, little flags on every pew.", say: "Feast Day Banners! Colors on every side.",
    tile: { extra: (T) => T.banner(20, 14, 8, 22, "#d6362f", "#f0c246", "cross") + T.banner(76, 14, 8, 22, "#2c5fb8", "#f0c246", "star") + T.banner(8, 48, 6, 16, "#237a45", "#f0c246", "sun") + T.banner(88, 48, 6, 16, "#6b3fa0", "#f0c246", "cross") + R(19.6, 36, 0.8, 8, "#6a4a2a") + R(75.6, 36, 0.8, 8, "#6a4a2a") },
  },
  {
    id: "candlelit", name: "Candlelit", short: "Candles", icon: "🕯️", goal: { title: "Night Watch", text: "Earn 2 stars on Adoration at Night", stage: "adoration", stars: 2 },
    swatch: sw("#1a1430", "#e8963a", "#ffd27a"), blurb: "Tall candlesticks and baskets of candles, a candle on every pew end, warm light pools on the floor, a gentle glow.", say: "Candlelit! The church glows with candles.",
    tile: { wall: "#cdbfa4", floor: ["#a89c88", "#8f8470"], night: true, extra: (T) => T.glow(16, 34, 12) + T.glow(80, 34, 12) + T.glow(30, 80, 9) + T.glow(66, 80, 9) + T.candle(16, 40, 14) + T.candle(10, 40, 9) + T.candle(22, 40, 9) + T.candle(80, 40, 14) + T.candle(74, 40, 9) + T.candle(86, 40, 9) + T.candle(30, 86, 7) + T.candle(66, 86, 7) + T.candle(36, 54, 3) + T.candle(60, 54, 3) },
  },
  {
    id: "wedding", name: "Wedding Bows", short: "Wedding", icon: "🎀", goal: { title: "Wedding Day", text: "Seat 30 families together", stat: "together", target: 30 },
    swatch: sw("#f6f1e6", "#f4a6c0", "#fbe0ea"), blurb: "White and pink flowers, big bows on every pew end, a flower arch, petals along the aisle.", say: "Wedding Bows! White and pink, with petals on the aisle.",
    tile: { wall: "#f4efe6", extra: (T) => T.bow(34, 54, "#fff", "#f4a6c0") + T.bow(62, 54, "#fff", "#f4a6c0") + T.bow(30, 70, "#fff", "#f4a6c0") + T.bow(66, 70, "#fff", "#f4a6c0") + [[48, 52], [46, 60], [51, 66], [47, 74], [50, 82], [45, 90]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.2" fill="${i % 2 ? "#f4a6c0" : "#fff"}"/>`).join("") + T.flowers(22, 38, ["#fff", "#f4a6c0", "#fbe0ea"]) + T.flowers(74, 38, ["#fff", "#f4a6c0", "#fbe0ea"]) },
  },
  {
    id: "advent", name: "Advent Wreath", short: "Advent", icon: "🕯️", season: adventSeason, goal: { title: "Waiting for Jesus", text: "Seat 120 people", stat: "people", target: 120 },
    swatch: sw("#6b3fa0", "#b894e8", "#e58fb3"), blurb: "Violet: a big Advent wreath that lights one more candle each week, violet banners and flowers. Open all Advent, yours to keep once earned.", say: "Advent Wreath! One more candle each week.",
    tile: { wall: "#e6dcf0", glass: ["#6b3fa0", "#b894e8"], extra: (T) => `<ellipse cx="22" cy="40" rx="11" ry="4" fill="#3d9a4a"/><ellipse cx="22" cy="40" rx="6" ry="1.8" fill="#7a9a6a"/>` + [[14, 38, "#6b3fa0"], [22, 35, "#6b3fa0"], [30, 38, "#e58fb3"], [22, 43, "#6b3fa0"]].map(([x, y, c], i) => R(x - 1.2, y - 7, 2.4, 7, c) + (i < 3 ? `<ellipse cx="${x}" cy="${y - 9}" rx="1.1" ry="2" fill="#ffb02e"/>` : "")).join("") + T.banner(74, 4, 10, 22, "#6b3fa0", "#e58fb3", "x") + T.bow(36, 58, "#6b3fa0", "#e58fb3") + T.bow(60, 58, "#6b3fa0", "#e58fb3") + T.flowers(76, 40, ["#e58fb3", "#6b3fa0", "#fff"], 7, 5) },
  },
  {
    id: "christmas", name: "Christmas Church", short: "Christmas", icon: "🎄", season: christmasSeason, goal: { title: "Merry Christmas", text: "Earn 3 stars on Christmas Midnight Mass", stage: "christmas", stars: 3 },
    swatch: sw("#a81c2c", "#2f7a3c", "#f2c64d"), blurb: "A crib, Christmas trees, poinsettias, red bows on every pew, wreaths and a star. Open from December 6 to January 6, yours to keep once earned.", say: "Christmas Church! A crib, trees and red bows.",
    tile: { wall: "#efe4d0", glass: ["#2c5fb8", "#a81c2c"], extra: (T) => T.tree(14, 42, 26) + T.tree(84, 42, 22) + PG([[26, 42], [40, 30], [54, 42]], "#c9a24a") + R(30, 36, 2, 6, "#8a5a2a") + R(48, 36, 2, 6, "#8a5a2a") + C(40, 40, 1.8, "#fff6c0") + PG([[40, 4], [41.4, 8], [45, 8], [42, 10.4], [43.2, 14], [40, 11.6], [36.8, 14], [38, 10.4], [35, 8], [38.6, 8]], "#ffe27a") + T.bow(34, 58, "#c8262f", "#f2c64d") + T.bow(62, 58, "#c8262f", "#f2c64d") + T.bow(30, 72, "#c8262f", "#f2c64d") + T.bow(66, 72, "#c8262f", "#f2c64d") },
  },
  {
    id: "lent", name: "Lent", short: "Lent", icon: "✝️", season: lentSeason, goal: { title: "Forty Days", text: "Earn 3 stars on Divine Liturgy", stage: "liturgy", stars: 3 },
    swatch: sw("#4b2c70", "#6b3fa0", "#cdb98f"), blurb: "Bare and quiet: violet veils over the crosses and statues, a rough wooden cross, bare branches, bowls of stones and sand, plain violet cloths. No flowers, no gold.", say: "Lent! Violet veils and a bare wooden cross.",
    tile: { wall: "#cfc8c4", floor: ["#d3c6a6", "#bfb08c"], rug: "#4b2c70", glass: ["#4b2c70", "#4b2c70"], night: true, extra: (T) => R(6, 6, 22, 34, "#6b3fa0") + R(68, 6, 22, 34, "#6b3fa0") + R(6, 4, 22, 3, "#cdb98f") + R(68, 4, 22, 3, "#cdb98f") + R(45, 6, 6, 40, "#7a5a3a") + R(35, 14, 26, 6, "#7a5a3a") + PG([[52, 18], [64, 18], [64, 36], [58, 31], [52, 36]], "#6b3fa0") + R(46, 8, 1.6, 36, "#5e4328") + bare(14, 46, 22) + bare(82, 46, 22) + `<ellipse cx="22" cy="87" rx="11" ry="4" fill="#6a5a4a"/><ellipse cx="22" cy="85" rx="9" ry="2.6" fill="#e0d2a8"/><ellipse cx="76" cy="88" rx="9" ry="3.4" fill="#6a5a4a"/><ellipse cx="76" cy="86" rx="7" ry="2" fill="#e0d2a8"/>` + R(18, 83, 4, 3, "#8a8782") + R(25, 84, 3, 2.5, "#8a8782") + R(72, 84, 3, 2.5, "#8a8782") + R(34, 55, 3, 2, "#6b3fa0") + R(60, 55, 3, 2, "#6b3fa0") },
  },
  {
    id: "easter", name: "Easter Lilies", short: "Easter", icon: "🐣", season: easterSeason, goal: { title: "He Is Risen", text: "Earn 3 stars on Pascha", stage: "pascha", stars: 3 },
    swatch: sw("#ffffff", "#f2c64d", "#fff2b0"), blurb: "Only white and gold: tall white lilies, a golden risen cross, the paschal candle, white banners with golden suns and gold cloths on the pews.", say: "Easter Lilies! White and gold, Christ is risen!",
    tile: { wall: "#fffaf0", floor: ["#f3ead2", "#e6d9b6"], rug: "#e8b82e", glass: ["#f2c64d", "#fff2b0"], extra: (T) => R(44.6, 8, 6.4, 34, "#e8b82e") + R(32, 15, 32, 6.4, "#e8b82e") + R(47, 11, 1.8, 28, "#fff2b0") + PG([[52, 20], [64, 20], [64, 38], [58, 33], [52, 38]], "#fff") + R(52, 19, 12, 2, "#b8862a") + [10, 17, 24].map((x, i) => T.lily(x, 24 + (i % 2) * 2)).join("") + [72, 79, 86].map((x, i) => T.lily(x, 24 + (i % 2) * 2)).join("") + `<circle cx="14" cy="8" r="3.4" fill="#f2c64d"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * 6.283; return `<line x1="${f(14 + Math.cos(a) * 4.6)}" y1="${f(8 + Math.sin(a) * 4.6)}" x2="${f(14 + Math.cos(a) * 7)}" y2="${f(8 + Math.sin(a) * 7)}" stroke="#f2c64d" stroke-width="1.2"/>`; }).join("") + `<circle cx="82" cy="8" r="3.4" fill="#f2c64d"/>` + R(14, 70, 14, 5, "#e8b82e") + R(68, 70, 14, 5, "#e8b82e") + R(78, 60, 5, 24, "#fbf6ea") + R(76.6, 56, 8, 5, "#fff") + `<ellipse cx="80.5" cy="53" rx="1.6" ry="3" fill="#ffd24c"/>` + R(79, 66, 3, 1.4, "#e8b82e") + R(78, 84, 5, 2, "#b8862a") + T.lily(20, 84) + T.lily(25, 86) + T.lily(70, 84) },
  },
].map((st) => ({
  ...st, category: "churchStyle", dress: st.id, img: churchTile(st.tile, st.id),
}));

/** The "Your church" kit items (picker cards), starter first. */
export const churchItems = () => CHURCH_STYLES;
/** A look by id (an unknown id gives the starter, Parish Plain). */
export const churchStyleById = (id) => CHURCH_STYLES.find((s) => s.id === id) ?? CHURCH_STYLES[0];
