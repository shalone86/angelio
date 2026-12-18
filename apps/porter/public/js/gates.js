// Earnable 3D gatehouse & path decorations for Monastery Porter (apps/porter).
// Abbey Stone is the starter gatehouse; 9 more unlock automatically via porter milestones & stage stars.
// Pure data + lookup (no DOM): used by app.js, duo-view.js, gate.js, kit/unlocks.js, and test/gates.test.js.

// Seasons: a style with `season` is open to everyone while it lasts, earned or not (kit/unlocks.js inSeason).
// (The same small date helpers as Garden Givers' styles.js: apps don't import from each other.)
/** Easter Sunday of `year` as [month 0-11, day]: Western (Gregorian), or the Eastern churches' Pascha on today's calendar. */
export function easterDate(year, eastern = false) {
  if (eastern) { // Meeus' Julian algorithm, then the 13 days between the calendars (right from 1900 to 2099)
    const a = year % 4, b = year % 7, c = year % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const t = new Date(Date.UTC(year, Math.floor((d + e + 114) / 31) - 1, ((d + e + 114) % 31) + 1 + 13));
    return [t.getUTCMonth(), t.getUTCDate()];
  }
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return [Math.floor(n / 31) - 1, (n % 31) + 1];
}
/** St. Nicholas Day (Dec 6) to Epiphany / Theophany (Jan 6). */
export const christmasSeason = (now) => (now.getMonth() === 11 && now.getDate() >= 6) || (now.getMonth() === 0 && now.getDate() <= 6);
/** Easter Sunday to Pentecost (50 days), by the Western date or the Eastern one. */
export const easterSeason = (now) => [false, true].some((eastern) => {
  const [m, d] = easterDate(now.getFullYear(), eastern), days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), m, d)) / 864e5);
  return days >= 0 && days < 50;
});
/** Every day of play (for "2★ on every day"). */
const ALL_STAGES = ["sunday", "guests", "night", "feast"];

export const GATES = [
  {
    id: "classic",
    category: "gate",
    name: "Abbey Stone",
    short: "Abbey Stone",
    icon: "🚪",
    starter: true,
    swatch: "linear-gradient(150deg, #b8ad94 0%, #7a4c24 62%, #c9971f 100%)",
    blurb: "Warm limestone gatehouse, oak doors with iron bands, and a sandy gravel path.",
    say: "Abbey Stone gatehouse!",
  },
  {
    id: "cobble",
    category: "gate",
    name: "Cobblestone & Hedges",
    short: "Cobblestone",
    icon: "🌿",
    swatch: "linear-gradient(150deg, #98938a 0%, #3d7540 58%, #6c675e 100%)",
    goal: { title: "Warm Welcome", text: "Welcome 60 guests", stat: "welcomed", target: 60 },
    blurb: "Hand-laid cobblestone pavers framed by trimmed boxwood hedges and cut-stone piers.",
    say: "Cobblestone and Hedges! Neat stone pavers and trimmed green hedges.",
  },
  {
    id: "rose",
    category: "gate",
    name: "Rose Arch Garden",
    short: "Rose Arch",
    icon: "🌹",
    swatch: "linear-gradient(145deg, #d83b5c 0%, #3c7d47 58%, #f4c6cf 100%)",
    goal: { title: "Kind Porter", text: "Kindly send 60 visitors on their way", stat: "sent", target: 60 },
    blurb: "Climbing emerald ivy and blooming crimson roses over the arch and brick-edged path.",
    say: "Rose Arch Garden! Climbing roses along the gatehouse and garden path.",
  },
  {
    id: "lanterns",
    category: "gate",
    name: "Lantern Avenue",
    short: "Lanterns",
    icon: "🏮",
    swatch: "linear-gradient(145deg, #ffd27a 0%, #2a3140 58%, #e07a2e 100%)",
    goal: { title: "Swift Keeper", text: "Make 48 quick answers", stat: "quick", target: 48 },
    blurb: "Wrought-iron lamp posts with glowing amber lanterns and dark slate stepping stones.",
    say: "Lantern Avenue! Glowing iron lanterns to light every knock at the door.",
  },
  {
    id: "sunflower",
    category: "gate",
    name: "Harvest Courtyard",
    short: "Harvest",
    icon: "🌻",
    swatch: "linear-gradient(145deg, #f2b729 0%, #9a472a 58%, #d6a45c 100%)",
    goal: { title: "Honored Guests", text: "Welcome 40 special guests", stat: "specials", target: 40 },
    blurb: "Warm honey-stone gatehouse, barn-red doors, golden wheat sheaves, and tall sunflowers.",
    say: "Harvest Courtyard! Honey stone, barn-red doors, and tall sunflowers.",
  },
  {
    id: "belfry",
    category: "gate",
    name: "Abbey Bell Arch",
    short: "Bell Arch",
    icon: "🔔",
    swatch: "linear-gradient(145deg, #d8a248 0%, #8e4b32 56%, #e8dec8 100%)",
    goal: { title: "Steady Rhythm", text: "Get 15 right answers in a row", stat: "streak", target: 15 },
    blurb: "Brick-quoin limestone arch topped with a stone belfry and swinging bronze bell.",
    say: "Abbey Bell Arch! A ringing bronze bell perched right above the gate.",
  },
  {
    id: "roman",
    category: "gate",
    name: "Roman Cloister",
    short: "Roman",
    icon: "🏛️",
    swatch: "linear-gradient(145deg, #f4efe3 0%, #b5593b 56%, #3f6d3b 100%)",
    goal: { title: "Sunday Keeper", text: "Earn 3★ on Sunday Mass", stage: "sunday", stars: 3 },
    blurb: "Fluted cream marble columns, terracotta tile cornice, marble path, and cypress trees.",
    say: "Roman Cloister! Marble columns, terracotta roof tiles, and tall cypresses.",
  },
  {
    id: "byzantine",
    category: "gate",
    name: "Byzantine Brick & Gold",
    short: "Byzantine",
    icon: "👑",
    swatch: "linear-gradient(145deg, #f0c246 0%, #982632 56%, #d9a76a 100%)",
    goal: { title: "Royal Hospitality", text: "Earn 3★ on Guest Day", stage: "guests", stars: 3 },
    blurb: "Striped ochre brick walls, a golden domed cupola, and crimson mosaic borders.",
    say: "Byzantine Brick and Gold! Gleaming golden dome and crimson mosaic path.",
  },
  {
    id: "winter",
    category: "gate",
    name: "Winter Vigil Snow",
    short: "Winter Snow",
    icon: "❄️",
    swatch: "linear-gradient(145deg, #ffffff 0%, #7aa5d2 56%, #2b6341 100%)",
    goal: { title: "Keeper of the Silence", text: "Earn 3★ on The Great Silence", stage: "night", stars: 3 },
    blurb: "Fresh snowfall on roofs and pines, a holly wreath over the door, and a cleared stone path.",
    say: "Winter Vigil Snow! Snowy evergreens and a welcoming holly wreath.",
  },
  {
    id: "feast",
    category: "gate",
    name: "Feast Day Banners",
    short: "Feast Day",
    icon: "🎉",
    swatch: "linear-gradient(145deg, #c8262f 0%, #f0c246 52%, #2e5fa8 100%)",
    goal: { title: "Festival Master", text: "Earn 3★ on Feast Day Crowd", stage: "feast", stars: 3 },
    blurb: "Royal red carpet runner, festive bunting poles, bright banners, and golden flower urns.",
    say: "Feast Day Banners! Red carpet, colorful banners, and festival bunting!",
  },
  {
    id: "pond",
    category: "gate",
    name: "Duck Pond",
    short: "Duck Pond",
    icon: "🦆",
    swatch: "linear-gradient(145deg, #7db35e 0%, #4a9bd0 56%, #f4f1e6 100%)",
    goal: { title: "Pond Greeter", text: "Welcome 20 guests", stat: "welcomed", target: 20 },
    blurb: "A pond by the path with swimming ducks, lily pads, reeds and a weeping willow.",
    say: "Duck Pond! Ducks swimming among the lily pads.",
  },
  {
    id: "easter",
    category: "gate",
    season: easterSeason, // open to everyone from Easter to Pentecost
    name: "Easter Morning",
    short: "Easter",
    icon: "🌷",
    swatch: "linear-gradient(145deg, #f4a6c0 0%, #f6e27a 34%, #9be0b0 67%, #b9a4f0 100%)",
    goal: { title: "Joyful Morning", text: "Earn 2★ on Sunday Mass", stage: "sunday", stars: 2 },
    blurb: "White lilies, painted eggs, pastel banners, little lambs, and the cross with its white cloth.",
    say: "Easter Morning! Lilies, painted eggs and little lambs.",
  },
  {
    id: "harvest",
    category: "gate",
    name: "Autumn Orchard",
    short: "Autumn",
    icon: "🍂",
    swatch: "linear-gradient(145deg, #e8962a 0%, #b8381e 56%, #a9a14a 100%)",
    goal: { title: "Gentle Guide", text: "Kindly send 30 visitors on their way", stat: "sent", target: 30 },
    blurb: "Orange and red trees, pumpkin patches, hay bales and leaves drifting down.",
    say: "Autumn Orchard! Pumpkins, hay and falling leaves.",
  },
  {
    id: "vineyard",
    category: "gate",
    name: "Vineyard Hills",
    short: "Vineyard",
    icon: "🍇",
    swatch: "linear-gradient(145deg, #7a3a8a 0%, #8fb054 56%, #d2b684 100%)",
    goal: { title: "Steady Hands", text: "Get 8 right answers in a row", stat: "streak", target: 8 },
    blurb: "Rows of grapevines heavy with grapes, baskets, barrels and a leafy grape arbour.",
    say: "Vineyard Hills! Grapes on the vines and swallows in the sky.",
  },
  {
    id: "rainbow",
    category: "gate",
    name: "After the Rain",
    short: "Rainbow",
    icon: "🌈",
    swatch: "linear-gradient(145deg, #e23b3b 0%, #f5d22c 34%, #3aa655 62%, #2f7de1 100%)",
    goal: { title: "Quick Sunbeam", text: "Make 24 quick answers", stat: "quick", target: 24 },
    blurb: "A rainbow over the gate, splashy puddles, hopping frogs and fresh green grass.",
    say: "After the Rain! A rainbow, puddles and little frogs.",
  },
  {
    id: "seaside",
    category: "gate",
    name: "Seaside Gate",
    short: "Seaside",
    icon: "🏖️",
    swatch: "linear-gradient(145deg, #f2e2b0 0%, #3fa3d4 56%, #ffffff 100%)",
    goal: { title: "Harbor Greeter", text: "Welcome 15 special guests", stat: "specials", target: 15 },
    blurb: "Sandy beach, rolling waves, a wooden pier with a little boat, palm trees and gulls.",
    say: "Seaside Gate! Waves, a pier, palm trees and gulls.",
  },
  {
    id: "desert",
    category: "gate",
    name: "Desert Mission",
    short: "Desert",
    icon: "🌵",
    swatch: "linear-gradient(145deg, #e6c48a 0%, #c27a4a 56%, #2aa6a0 100%)",
    goal: { title: "Guest Helper", text: "Earn 2★ on Guest Day", stage: "guests", stars: 2 },
    blurb: "A sun-baked adobe chapel with a bell wall, tall cacti, red rocks and a rolling tumbleweed.",
    say: "Desert Mission! Adobe walls, cactus and a tumbleweed.",
  },
  {
    id: "mountain",
    category: "gate",
    name: "Mountain Pass",
    short: "Mountain",
    icon: "⛰️",
    swatch: "linear-gradient(145deg, #ffffff 0%, #8a857c 46%, #2f6b4a 100%)",
    goal: { title: "Quiet Climber", text: "Earn 2★ on The Great Silence", stage: "night", stars: 2 },
    blurb: "Snow-capped peaks, tall pines, boulders, a bubbling stream, and a campfire in the yard.",
    say: "Mountain Pass! Snowy peaks, pines and a bubbling stream.",
  },
  {
    id: "christmas",
    category: "gate",
    season: christmasSeason, // open to everyone from St. Nicholas Day to Epiphany
    name: "Christmas Snow",
    short: "Christmas",
    icon: "🎄",
    swatch: "linear-gradient(145deg, #ffffff 0%, #c8262f 56%, #2a7a46 100%)",
    goal: { title: "Christmas Keeper", text: "Welcome 200 guests", stat: "welcomed", target: 200 },
    blurb: "Twinkling Christmas trees, a star over the gate, a crib, presents and falling snow.",
    say: "Christmas Snow! Lit trees, a bright star and a little crib.",
  },
  {
    id: "castle",
    category: "gate",
    name: "Castle Keep",
    short: "Castle",
    icon: "🏰",
    swatch: "linear-gradient(145deg, #a8a39a 0%, #2e5fa8 56%, #3f8ac0 100%)",
    goal: { title: "Master Porter", text: "Earn 2★ on every day of play", check: ({ starsById }) => ALL_STAGES.every((id) => (starsById?.(id) ?? 0) >= 2), progress: ({ starsById }) => ({ cur: ALL_STAGES.filter((id) => (starsById?.(id) ?? 0) >= 2).length, max: ALL_STAGES.length }) },
    blurb: "Stone battlements, two flag towers, and a moat with a little bridge under the path.",
    say: "Castle Keep! Towers, flags, a moat and a swan.",
  },
];

export const gateById = (id) => GATES.find((g) => g.id === id) ?? GATES[0];
