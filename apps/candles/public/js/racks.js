// Earnable 3D candle rack finishes & architectural designs for Candle Rack (apps/candles).
// Parish Classic is the starter rack; 19 more unlock automatically via candle/lamp milestones & stage stars, and some open
// for everyone in their season. Each style also dresses the church (decor.js) and has a shape of its own (rack-shapes.js).
// Pure data + lookup (no DOM): used by app.js, church.js, kit/unlocks.js, and test/racks.test.js.
import { easter, adventStart } from "./season.js";
import { NEW_GLASS } from "./rack-shapes.js";

// Seasons: a style with `season` is open to everyone while it lasts, earned or not (kit/unlocks.js inSeason).
// (The same small date helpers as Mass Porter's gates.js and Garden Givers' styles.js: apps don't import from each other.)
/** Eastern Pascha on today's calendar, as [month 0-11, day] (Meeus' Julian algorithm, then the 13 days between the calendars). */
function easternEaster(year) {
  const a = year % 4, b = year % 7, c = year % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const t = new Date(Date.UTC(year, Math.floor((d + e + 114) / 31) - 1, ((d + e + 114) % 31) + 1 + 13));
  return [t.getUTCMonth(), t.getUTCDate()];
}
const dayOf = (now) => new Date(now.getFullYear(), now.getMonth(), now.getDate());
/** St. Nicholas Day (Dec 6) to Epiphany / Theophany (Jan 6). */
export const christmasSeason = (now) => (now.getMonth() === 11 && now.getDate() >= 6) || (now.getMonth() === 0 && now.getDate() <= 6);
/** Easter Sunday to Pentecost (50 days), by the Western date or the Eastern one. */
export const easterSeason = (now) => [false, true].some((eastern) => {
  const y = now.getFullYear(), [m, d] = eastern ? easternEaster(y) : (() => { const e = easter(y); return [e.getMonth(), e.getDate()]; })();
  const days = Math.round((dayOf(now) - new Date(y, m, d)) / 864e5);
  return days >= 0 && days < 50;
});
/** The First Sunday of Advent to Christmas Eve. */
export const adventSeason = (now) => dayOf(now) >= adventStart(now.getFullYear()) && !(now.getMonth() === 11 && now.getDate() >= 25);
/** Ash Wednesday to Holy Saturday (the 40 days of Lent, Sundays and the Triduum's start included). */
export const lentSeason = (now) => { const e = easter(now.getFullYear()), d = dayOf(now); return d >= new Date(e.getFullYear(), e.getMonth(), e.getDate() - 46) && d < e; };

export const RACKS = [
  {
    id: "classic",
    category: "rack",
    name: "Parish Classic",
    short: "Classic",
    icon: "🕯️",
    starter: true,
    swatch: "linear-gradient(150deg, #7a4e30 0%, #5a3a24 62%, #d8a248 100%)",
    blurb: "Warm wooden votive rack with ruby, sapphire, and clear glass cups.",
    say: "Parish Classic rack!",
  },
  {
    id: "wrought",
    category: "rack",
    name: "Wrought Iron Stand",
    short: "Iron Stand",
    icon: "🏰",
    swatch: "linear-gradient(155deg, #4b515e 0%, #2b2f38 62%, #c99a3c 100%)",
    goal: { title: "First Light", text: "Light 80 candles", stat: "lit", target: 80 },
    blurb: "Forged open-leg charcoal iron frame with brass finials and warm amber glass.",
    say: "Wrought Iron Stand! Open ironwork with warm amber glow.",
  },
  {
    id: "brass",
    category: "rack",
    name: "Burnished Brass Arch",
    short: "Brass Arch",
    icon: "🔔",
    swatch: "linear-gradient(145deg, #f3d27a 0%, #c49532 58%, #7a5712 100%)",
    goal: { title: "Quick Hands", text: "Make 40 Just-in-Time saves", stat: "jit", target: 40 },
    blurb: "Gleaming antique brass stand topped with a carved brass arch and cross.",
    say: "Burnished Brass Arch! Gleaming sanctuary brass topped with a cross.",
  },
  {
    id: "ruby",
    category: "rack",
    name: "Ruby Sanctuary Glass",
    short: "Ruby Glass",
    icon: "💎",
    swatch: "linear-gradient(145deg, #a81c2c 0%, #52141a 58%, #e3b341 100%)",
    goal: { title: "Lamp Keeper", text: "Tend the Sanctuary Lamp 48 times", stat: "lampTends", target: 48 },
    blurb: "Deep mahogany stand trimmed in gold leaf with glowing ruby votive cups.",
    say: "Ruby Sanctuary Glass! Rich mahogany and crimson sanctuary glass.",
  },
  {
    id: "marble",
    category: "rack",
    name: "White Marble Shrine",
    short: "Marble Shrine",
    icon: "🏛️",
    swatch: "linear-gradient(145deg, #faf8f3 0%, #ded8cc 56%, #3d75d4 100%)",
    goal: { title: "Row Sweeper", text: "Complete 24 candle chains", stat: "chains", target: 24 },
    blurb: "Fluted white Carrara marble plinth with Marian blue and pearl votives.",
    say: "White Marble Shrine! Carved stone pilasters and Marian blue glass.",
  },
  {
    id: "byzantine",
    category: "rack",
    name: "Byzantine Brass & Sand",
    short: "Byzantine",
    icon: "👑",
    swatch: "linear-gradient(145deg, #e0b33e 0%, #8c1d28 55%, #f0deb0 100%)",
    goal: { title: "Eastern Light", text: "Earn 3★ on Divine Liturgy", stage: "liturgy", stars: 3 },
    blurb: "Imperial gilded bronze stand with crimson panels, brass finials, and sand tray.",
    say: "Byzantine Brass and Sand! Imperial gold and crimson metalwork.",
  },
  {
    id: "emerald",
    category: "rack",
    name: "Celtic Emerald & Oak",
    short: "Emerald Oak",
    icon: "🍀",
    swatch: "linear-gradient(145deg, #2b824d 0%, #6d4522 58%, #d4a63a 100%)",
    goal: { title: "Candlelight Master", text: "Light 400 candles", stat: "lit", target: 400 },
    blurb: "Sturdy abbey oak frame inlaid with emerald tile panels and brass caps.",
    say: "Celtic Emerald and Oak! Carved abbey wood with emerald tile panels.",
  },
  {
    id: "christmas",
    category: "rack",
    season: christmasSeason, // open to everyone while it lasts
    name: "Holly & Gold Garland",
    short: "Christmas",
    icon: "⭐",
    swatch: "linear-gradient(145deg, #1f632e 0%, #c8262f 58%, #f0c246 100%)",
    goal: { title: "Silent Night", text: "Earn 3★ on Christmas Midnight Mass", stage: "christmas", stars: 3 },
    blurb: "Warm cedar rack draped in evergreen pine boughs, holly berries, and gold.",
    say: "Holly and Gold Garland! Cedar stand dressed for Christmas Midnight Mass.",
  },
  {
    id: "pascha",
    category: "rack",
    season: easterSeason, // open to everyone while it lasts
    name: "Paschal Trikirion Gold",
    short: "Pascha Gold",
    icon: "🌅",
    swatch: "linear-gradient(145deg, #fff1b8 0%, #e0b43c 54%, #b81d2a 100%)",
    goal: { title: "Light of Pascha", text: "Earn 3★ on Pascha", stage: "pascha", stars: 3 },
    blurb: "Festive gilded gold rack with crimson-and-white Paschal cross inlays.",
    say: "Paschal Trikirion Gold! Shining gold and Paschal crosses.",
  },
  {
    id: "vigil",
    category: "rack",
    name: "Starry Adoration Silver",
    short: "Night Silver",
    icon: "🌌",
    swatch: "linear-gradient(145deg, #233673 0%, #111b40 56%, #d4dff2 100%)",
    goal: { title: "Night Watch", text: "Earn 3★ on Adoration at Night", stage: "adoration", stars: 3 },
    blurb: "Midnight-blue enameled stand with brushed silver rails and golden stars.",
    say: "Starry Adoration Silver! Midnight blue, brushed silver, and golden stars.",
  },
  {
    id: "advent",
    category: "rack",
    season: adventSeason, // open to everyone from the first Sunday of Advent to Christmas Eve
    name: "Advent Wreath",
    short: "Advent",
    icon: "💜",
    swatch: "linear-gradient(145deg, #6b3fa0 0%, #3a2058 58%, #e58fb3 100%)",
    goal: { title: "Waiting Light", text: "Tend the Sanctuary Lamp 12 times", stat: "lampTends", target: 12 },
    blurb: "Violet and rose, with an Advent wreath of four candles in the church.",
    say: "Advent Wreath! Violet and rose, getting ready for Jesus.",
  },
  {
    id: "candlemas",
    category: "rack",
    name: "Candlemas Light",
    short: "Candlemas",
    icon: "✨",
    swatch: "linear-gradient(145deg, #f1ede2 0%, #3d6fc4 58%, #d4a63a 100%)",
    goal: { title: "Blessed Candles", text: "Light 30 candles", stat: "lit", target: 30 },
    blurb: "White and blue with baskets of tall candles to be blessed, the light for all the nations.",
    say: "Candlemas Light! Baskets of blessed candles.",
  },
  {
    id: "may",
    category: "rack",
    name: "May Crowning",
    short: "May Crown",
    icon: "🌸",
    swatch: "linear-gradient(145deg, #bcd0f0 0%, #f4a6c0 58%, #ffffff 100%)",
    goal: { title: "Row Starter", text: "Complete 8 candle chains", stat: "chains", target: 8 },
    blurb: "The Virgin Mary crowned with spring flowers, blue and white banners and petals drifting down.",
    say: "May Crowning! Flowers for the Virgin Mary.",
  },
  {
    id: "lent",
    category: "rack",
    season: lentSeason, // open to everyone from Ash Wednesday to Holy Saturday
    name: "Lenten Purple",
    short: "Lent",
    icon: "✝️",
    swatch: "linear-gradient(145deg, #6b3fa0 0%, #2e2040 58%, #9a8aa8 100%)",
    goal: { title: "Steady Hands", text: "Make 15 Just-in-Time saves", stat: "jit", target: 15 },
    blurb: "Plain violet and wood: veiled statues, a bare cross and bowls of stones and sand.",
    say: "Lenten Purple! Quiet violet veils.",
  },
  {
    id: "palm",
    category: "rack",
    name: "Palm Sunday",
    short: "Palm Sunday",
    icon: "🌴",
    swatch: "linear-gradient(145deg, #3f9a48 0%, #a81c2c 58%, #d4a63a 100%)",
    goal: { title: "Hosanna!", text: "Earn 2★ on Sunday Mass", stage: "sunday", stars: 2 },
    blurb: "Palm trees, green garlands and red banners: Hosanna to the Son of David!",
    say: "Palm Sunday! Hosanna!",
  },
  {
    id: "corpus",
    category: "rack",
    name: "Corpus Christi",
    short: "Corpus Christi",
    icon: "🍞",
    swatch: "linear-gradient(145deg, #faf6ec 0%, #d4a63a 58%, #e87a9a 100%)",
    goal: { title: "Bread of Heaven", text: "Earn 2★ on Divine Liturgy", stage: "liturgy", stars: 2 },
    blurb: "White and gold, golden suns, little canopies and a carpet of flower petals.",
    say: "Corpus Christi! A carpet of flower petals.",
  },
  {
    id: "harvest",
    category: "rack",
    name: "Harvest Thanksgiving",
    short: "Harvest",
    icon: "🌾",
    swatch: "linear-gradient(145deg, #e8832a 0%, #8a5a2a 58%, #e8c85a 100%)",
    goal: { title: "Thankful Hands", text: "Light 160 candles", stat: "lit", target: 160 },
    blurb: "Sheaves of wheat, pumpkins, baskets of bread and autumn leaves falling.",
    say: "Harvest Thanksgiving! Wheat, pumpkins and bread.",
  },
  {
    id: "lourdes",
    category: "rack",
    name: "Lourdes Grotto",
    short: "Lourdes",
    icon: "💧",
    swatch: "linear-gradient(145deg, #8a8d88 0%, #6aa8e8 58%, #ffffff 100%)",
    goal: { title: "Spring of Light", text: "Make 90 Just-in-Time saves", stat: "jit", target: 90 },
    blurb: "A rock grotto with the Virgin Mary, a little spring, blue and white, and lilies.",
    say: "Lourdes Grotto! A little spring and the Virgin Mary in the rocks.",
  },
  {
    id: "souls",
    category: "rack",
    name: "All Souls Remembrance",
    short: "All Souls",
    icon: "🌼",
    swatch: "linear-gradient(145deg, #26232b 0%, #3a3440 58%, #d4a63a 100%)",
    goal: { title: "Faithful Departed", text: "Earn 2★ on Adoration at Night", stage: "adoration", stars: 2 },
    blurb: "Black and gold, chrysanthemums and tall quiet candles: we pray for those who have died.",
    say: "All Souls! Chrysanthemums, and a prayer for those who have died.",
  },
  {
    id: "rosary",
    category: "rack",
    name: "Rosary Roses",
    short: "Rosary",
    icon: "🌹",
    swatch: "linear-gradient(145deg, #8a2a3a 0%, #d83b5c 58%, #f6f1e6 100%)",
    goal: { title: "Garden of Prayer", text: "Complete 60 candle chains", stat: "chains", target: 60 },
    blurb: "A giant rosary of pearls and roses on the wall, rose bushes and falling petals.",
    say: "Rosary Roses! A rosary of pearls and roses.",
  },
];

// ── little candles on every style's tile: the picker draws `swatch` as the tile's background, so each style's three glass colors
// are drawn into it as an inline picture (three glass cups, wax and a flame) over its own gradient. No kit change needed.
/** The glass colors of the ten older styles: the SAME as GLASS_PALETTES in church.js (test/racks.test.js checks they agree); the ten newer ones are NEW_GLASS. */
export const OLD_GLASS = {
  classic: ["#e0453f", "#3d7fe0", "#f2f2f2"], wrought: ["#f2a63b", "#f4eedc", "#e88b2a"], brass: ["#f5cf6b", "#faf4e2", "#e3b341"],
  ruby: ["#d92638", "#b81d2c", "#ee3e4c"], marble: ["#3a72d4", "#f6f5f0", "#558be6"], byzantine: ["#d94a38", "#e8b948", "#f2e7c9"],
  emerald: ["#289652", "#e6ba45", "#34ad62"], christmas: ["#d62828", "#e8ba42", "#f7f3e8"], pascha: ["#c8262f", "#f2c64d", "#fffaf0"],
  vigil: ["#3a6fd4", "#e3ebf8", "#598ef0"],
};
export const glassOf = (id) => OLD_GLASS[id] ?? NEW_GLASS[id] ?? OLD_GLASS.classic;
/** The picture of three little candles in a style's glass colors, as a CSS `url(...)`. */
export function candlesPicture(glass) {
  const cup = (cx, top, c) => `<ellipse cx="${cx}" cy="${top - 7}" rx="9" ry="9" fill="#ffd26a" opacity=".3"/>`
    + `<rect x="${cx - 7}" y="${top}" width="14" height="${55 - top}" rx="3.5" fill="${c}" stroke="#00000033" stroke-width="1"/>`
    + `<rect x="${cx - 4.5}" y="${top + 2.5}" width="2.4" height="${50 - top}" rx="1.2" fill="#ffffff" opacity=".45"/>`
    + `<ellipse cx="${cx}" cy="${top}" rx="4.6" ry="2" fill="#fff6dc"/>`
    + `<path d="M${cx} ${top - 12}C${cx + 4} ${top - 7} ${cx + 3.2} ${top - 2} ${cx} ${top - 1}C${cx - 3.2} ${top - 2} ${cx - 4} ${top - 7} ${cx} ${top - 12}Z" fill="#ffab2e"/>`
    + `<ellipse cx="${cx}" cy="${top - 4.5}" rx="1.4" ry="2.6" fill="#fff4b8"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" preserveAspectRatio="none">${cup(14, 40, glass[0])}${cup(46, 40, glass[2])}${cup(30, 35, glass[1])}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / 100% 100% no-repeat`;
}
for (const r of RACKS) r.swatch = `${candlesPicture(glassOf(r.id))}, ${r.swatch}`;

export const rackById = (id) => RACKS.find((r) => r.id === id) ?? RACKS[0];
