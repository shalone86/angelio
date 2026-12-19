// "Your church": 13 looks that dress whichever church the stage uses (the Roman or the Byzantine one, and the wider church for two
// players). A look only ADDS things (flowers, banners, candles, bows on the pew ends, light on the floor…): never the pews, aisle,
// doors, camera, people or the church's own design, and no lights. church-dress.js builds them; test/dress.test.js checks them.
// A stage's feast (Christmas Midnight Mass, Pascha, Adoration at Night) is always dressed too, and wins where it clashes with a look.
// Starter: Parish Plain (today's look). 9 are earned (stars on a stage, or the counters "people" and "together" the game already
// counts); 4 open by themselves in their season (Advent, Christmas, Lent, Easter) and can be earned for keeps.
// Same item shape as the usher outfits (kit/unlocks.js): category, goal, season, starter, swatch, blurb, say, img.
import { churchTile, R, C, PG } from "./church-img.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason } from "./style-season.js";

const f = (n) => Math.round(n * 10) / 10;
const sw = (a, b, c) => `linear-gradient(145deg, ${a} 0%, ${b} 52%, ${c} 100%)`;

export const CHURCH_STYLES = [
  {
    id: "plain", name: "Parish Plain", short: "Plain", icon: "⛪", starter: true,
    swatch: sw("#e9dfcc", "#cfc4b0", "#a8323a"), blurb: "The church just as it always was.", say: "Parish Plain! The church just as it always was.",
    tile: {},
  },
  {
    id: "flowers", name: "Flower Sunday", short: "Flowers", icon: "🌸", goal: { title: "Flower Sunday", text: "Seat 60 people", stat: "people", target: 60 },
    swatch: sw("#e87a9a", "#f2c64d", "#4c9a55"), blurb: "Big bunches of flowers by the altar and the door, pink bows on the pews, petals drifting down.", say: "Flower Sunday! Flowers everywhere.",
    tile: { extra: (T) => T.flowers(22, 38, ["#e0453f", "#f2c64d", "#e87a9a", "#fff"]) + T.flowers(74, 38, ["#e87a9a", "#f6f1e6", "#f2c64d"]) + T.flowers(14, 86, ["#e0453f", "#f2c64d", "#e87a9a"], 7, 6) + T.flowers(82, 86, ["#e87a9a", "#fff", "#f2c64d"], 7, 6) + [[30, 10], [60, 6], [47, 16], [84, 24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${["#f4a6c0", "#fff", "#f6d44a"][i % 3]}"/>`).join("") },
  },
  {
    id: "harvest", name: "Harvest Thanksgiving", short: "Harvest", icon: "🌾", goal: { title: "Harvest Home", text: "Seat 15 families together", stat: "together", target: 15 },
    swatch: sw("#9a472a", "#e8832a", "#e8c85a"), blurb: "Sheaves of wheat, pumpkins and bread by the altar, autumn colors and falling leaves.", say: "Harvest Thanksgiving! Wheat, pumpkins and bread.",
    tile: { wall: "#ecd8b0", extra: (T) => T.sheaf(20, 26) + T.sheaf(76, 26) + T.pumpkin(28, 41) + T.pumpkin(68, 41, 2.6, "#d86a1a") + T.pumpkin(16, 86, 4.4) + T.pumpkin(80, 88, 3.4, "#d86a1a") + [[40, 6], [58, 12], [30, 18], [72, 8]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${["#e8832a", "#c8262f", "#e8c85a"][i % 3]}"/>`).join("") + T.banner(48, 3, 6, 12, "#9a472a", "#e8c85a", "x") },
  },
  {
    id: "marian", name: "Marian Blue", short: "Marian", icon: "🌹", goal: { title: "Mary's Month", text: "Earn 2 stars on Divine Liturgy", stage: "liturgy", stars: 2 },
    swatch: sw("#3d6fc4", "#dfeaff", "#d83b5c"), blurb: "Blue and white: a statue of Mary (or her icon), roses and lilies, blue banners.", say: "Marian Blue! Blue and white, with roses for Mary.",
    tile: { wall: "#e8eef8", glass: ["#3d6fc4", "#3d6fc4"], extra: (T) => T.banner(10, 4, 8, 16, "#3d6fc4", "#f6f1e6", "x") + T.banner(86, 4, 8, 16, "#3d6fc4", "#f6f1e6", "x") + `<polygon points="24,42 30,42 27,28" fill="#3d6fc4"/><rect x="25.6" y="24" width="2.8" height="4" fill="#f4efe4"/>` + T.lily(70, 32) + T.lily(75, 34) + T.flowers(78, 40, ["#d83b5c", "#f4a6c0"], 6, 4) + T.bow(36, 58, "#3d6fc4", "#fff") + T.bow(60, 58, "#3d6fc4", "#fff") },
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
    id: "mission", name: "Mission Adobe", short: "Mission", icon: "🌵", goal: { title: "Old Mission", text: "Earn 2 stars on Christmas Midnight Mass", stage: "christmas", stars: 2 },
    swatch: sw("#b8532f", "#c9744a", "#e8b948"), blurb: "Wood and adobe colors: clay pots, a cactus, red chile strings on the wall, a row of paper-bag lanterns by the steps.", say: "Mission Adobe! Wood, clay and little lanterns.",
    tile: { wall: "#d9a37a", floor: ["#c58f64", "#a8744c"], rug: "#8a3a2a", glass: ["#2c5fb8", "#e8b948"], extra: (T) => [8, 88].map((x) => R(x, 6, 1.4, 4, "#6a4528") + [0, 1, 2, 3, 4].map((i) => R(x - 1 + (i % 2) * 0.8, 10 + i * 4.4, 2.2, 3.6, i % 3 === 2 ? "#a81c2c" : "#c8262f")).join("")).join("") + [20, 28, 36, 60, 68, 76].map((x) => R(x - 2, 44, 4, 4, "#cfa86a") + R(x - 1, 45, 2, 1.8, "#ffb347")).join("") + R(84, 84, 3, 10, "#6e8a52") + R(80, 88, 4, 2, "#6e8a52") + R(12, 80, 10, 12, "#c9744a") + R(14, 76, 6, 5, "#3f9a4a") },
  },
  {
    id: "glass", name: "Stained-Glass Morning", short: "Glass", icon: "🌈", goal: { title: "Morning Light", text: "Seat 250 people", stat: "people", target: 250 },
    swatch: sw("#e86a6a", "#f2cd4a", "#5a8de8"), blurb: "Sunlight through the windows paints red, blue, gold and green patches on the floor, with little glass pillars by the altar.", say: "Stained-Glass Morning! Colored light on the floor.",
    tile: { wall: "#f1e6cf", glass: ["#e86a6a", "#5a8de8"], extra: () => [[8, 50, "#e86a6a"], [26, 50, "#5a8de8"], [64, 50, "#f2cd4a"], [78, 50, "#5fc27a"], [4, 66, "#5fc27a"], [22, 66, "#e86a6a"], [66, 66, "#5a8de8"], [82, 66, "#f2cd4a"], [10, 84, "#f2cd4a"], [30, 84, "#b06ae0"], [60, 84, "#e86a6a"], [78, 84, "#5a8de8"]].map(([x, y, c]) => PG([[x, y], [x + 10, y], [x + 7, y + 6], [x - 3, y + 6]], c)).join("") + [8, 12, 16].map((x, i) => R(x + 1, 24 - i * 2, 3, 5 + i * 2, ["#e86a6a", "#5a8de8", "#f2cd4a"][i], ' opacity=".9"')).join("") },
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
    swatch: sw("#4b2c70", "#6b3fa0", "#9a8aa8"), blurb: "Violet veils and plain wooden crosses, small bowls of stones and dry branches, no flowers. Open from Ash Wednesday to Holy Saturday, yours to keep once earned.", say: "Lent! Violet veils and bare crosses.",
    tile: { wall: "#d9d0de", glass: ["#4b2c70", "#4b2c70"], floor: ["#c4bcb0", "#a8a094"], rug: "#4b2c70", extra: (T) => R(4, 8, 14, 30, "#6b3fa0") + R(78, 8, 14, 30, "#6b3fa0") + R(5, 6, 12, 2, "#9a8aa8") + R(79, 6, 12, 2, "#9a8aa8") + R(21, 24, 2.6, 18, "#7a5a3a") + R(17, 28, 10, 2.6, "#7a5a3a") + R(73, 24, 2.6, 18, "#7a5a3a") + R(69, 28, 10, 2.6, "#7a5a3a") + `<ellipse cx="14" cy="86" rx="8" ry="3" fill="#6a5a4a"/><ellipse cx="14" cy="84" rx="6" ry="2" fill="#d9c79a"/>` + R(34, 55, 2, 2, "#6b3fa0") + R(60, 55, 2, 2, "#6b3fa0") },
  },
  {
    id: "easter", name: "Easter Lilies", short: "Easter", icon: "🐣", season: easterSeason, goal: { title: "He Is Risen", text: "Earn 3 stars on Pascha", stage: "pascha", stars: 3 },
    swatch: sw("#f6f1e6", "#f2c64d", "#5aa860"), blurb: "White and gold: tall Easter lilies, the paschal candle, white banners with a golden sun. Open from Easter to Pentecost, yours to keep once earned.", say: "Easter Lilies! White and gold, Christ is risen!",
    tile: { wall: "#f8f3e6", glass: ["#f2c64d", "#f2c64d"], extra: (T) => [10, 16, 22].map((x, i) => T.lily(x, 26 + (i % 2) * 2)).join("") + [74, 80, 86].map((x, i) => T.lily(x, 26 + (i % 2) * 2)).join("") + `<circle cx="48" cy="10" r="4" fill="#f2c64d"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * 6.283; return `<line x1="${f(48 + Math.cos(a) * 5.5)}" y1="${f(10 + Math.sin(a) * 5.5)}" x2="${f(48 + Math.cos(a) * 8.5)}" y2="${f(10 + Math.sin(a) * 8.5)}" stroke="#f2c64d" stroke-width="1.2"/>`; }).join("") + T.bow(34, 58, "#fff", "#f2c64d") + T.bow(62, 58, "#fff", "#f2c64d") + T.lily(14, 84) + T.lily(20, 86) + T.lily(80, 84) + T.lily(86, 86) },
  },
].map((st) => ({
  ...st, category: "churchStyle", dress: st.id, img: churchTile(st.tile, st.id),
}));

/** The "Your church" kit items (picker cards), starter first. */
export const churchItems = () => CHURCH_STYLES;
/** A look by id (an unknown id gives the starter, Parish Plain). */
export const churchStyleById = (id) => CHURCH_STYLES.find((s) => s.id === id) ?? CHURCH_STYLES[0];
