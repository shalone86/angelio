// Earnable 3D garden accents & gardener outfits for Garden Givers (apps/garden).
// Abbey Classic is the starter style; 19 more unlock automatically via gardening milestones & stage stars.
// A style is its colors (day/night), its outfit (outfits.js) and its scenery and scene life (decor.js).
// Pure data + lookup (no DOM): used by app.js, plot.js, kit/unlocks.js, and test/styles.test.js.

// Seasons: a style with `season` is open to everyone while it lasts, earned or not (kit/unlocks.js inSeason).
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

export const STYLES = [
  {
    id: "classic",
    category: "gardenStyle",
    name: "Abbey Classic",
    short: "Classic",
    icon: "🥕",
    starter: true,
    outfit: { robe: "#5a4030", apron: "#e8dcc0", trim: "#c9971f", hat: "#d4b06a" },
    day: { grass: "#70b258", dirt: "#ccb184", stone: "#b8ad94", stoneDk: "#9c9178", bedWood: "#7d4f27", planter: "#8f8776", awningA: "#f4efe2", awningB: "#c8262f" },
    night: { grass: "#233630", dirt: "#5c5342", stone: "#68665e", stoneDk: "#525049", bedWood: "#5e3c1e", planter: "#635e54", awningA: "#d8d1be", awningB: "#9e2228" },
    swatch: "linear-gradient(150deg, #70b258 0%, #7d4f27 58%, #ccb184 100%)",
    blurb: "Warm monastery meadow, timber veggie beds, stone wall, and the striped Food Bank cart.",
    say: "Abbey Classic garden!",
  },
  {
    id: "sunflower",
    category: "gardenStyle",
    name: "Sunhat & Sunflowers",
    short: "Sunflowers",
    icon: "🌻",
    outfit: { robe: "#6b4d32", apron: "#f2c146", trim: "#8c5b28", hat: "#e6be68" },
    day: { grass: "#7bb854", dirt: "#d4b57e", stone: "#c2b394", stoneDk: "#a29274", bedWood: "#8c582b", planter: "#9b8e78", awningA: "#fff4d2", awningB: "#e69d24" },
    night: { grass: "#273b2d", dirt: "#635641", stone: "#6e6859", stoneDk: "#565146", bedWood: "#644122", planter: "#686051", awningA: "#d9cfa8", awningB: "#b37c1f" },
    swatch: "linear-gradient(145deg, #ffd447 0%, #6b4d32 58%, #7bb854 100%)",
    goal: { title: "Critter Shooer", text: "Shoo 80 critters", stat: "shooed", target: 80 },
    blurb: "A row of tall sunflowers looks over the wall and nods for every basket, with a straw sunhat.",
    say: "Sunhat and Sunflowers! Bright summer sunflowers along the stone wall.",
  },
  {
    id: "cottage",
    category: "gardenStyle",
    name: "Whitewash & Roses",
    short: "Rose Cottage",
    icon: "🌹",
    outfit: { robe: "#4b6248", apron: "#f7ecec", trim: "#d83b5c", hat: "#f2c6cf" },
    day: { grass: "#6cae5a", dirt: "#d4bca0", stone: "#ebe4d6", stoneDk: "#d4c8b4", bedWood: "#8a5f3e", planter: "#dcd4c4", awningA: "#fff7f8", awningB: "#d83b5c" },
    night: { grass: "#233632", dirt: "#60574d", stone: "#7c7770", stoneDk: "#635e58", bedWood: "#61442f", planter: "#706b62", awningA: "#dcd2d4", awningB: "#a12d46" },
    swatch: "linear-gradient(145deg, #f4c6cf 0%, #d83b5c 56%, #ebe4d6 100%)",
    goal: { title: "Fresh Harvest", text: "Pick 100 ripe crops", stat: "picked", target: 100 },
    blurb: "Rose arches on a whitewashed wall, rose bushes with butterflies, and a crown of roses.",
    say: "Whitewash and Roses! Climbing roses and cream stone walls.",
  },
  {
    id: "bees",
    category: "gardenStyle",
    name: "Honeybee Apiary",
    short: "Apiary",
    icon: "🐝",
    outfit: { robe: "#785328", apron: "#f5dc82", trim: "#d9921e", hat: "#f0d47d" },
    day: { grass: "#79b452", dirt: "#d1af72", stone: "#bfae8b", stoneDk: "#a18f6d", bedWood: "#8c5c26", planter: "#9e8e6e", awningA: "#fff5cc", awningB: "#d9821e" },
    night: { grass: "#26382b", dirt: "#60523c", stone: "#6e6553", stoneDk: "#564f42", bedWood: "#66441f", planter: "#695f4c", awningA: "#ded4ad", awningB: "#a66519" },
    swatch: "linear-gradient(145deg, #f5dc82 0%, #d9821e 56%, #5c3a1e 100%)",
    goal: { title: "Food Bank Helper", text: "Deliver 40 Food Bank baskets", stat: "delivered", target: 40 },
    blurb: "Straw hives on the wall and by the cart: the bees come out to the flowers, and swarm for every basket.",
    say: "Honeybee Apiary! Watch the bees come out of their hives.",
  },
  {
    id: "swift",
    category: "gardenStyle",
    name: "Bluebell & Dew",
    short: "Bluebell",
    icon: "💧",
    outfit: { robe: "#24497a", apron: "#e8f2fc", trim: "#59a2e8", hat: "#9ec8f2" },
    day: { grass: "#5fa862", dirt: "#8c939e", stone: "#a6b0bd", stoneDk: "#7e8896", bedWood: "#5e4631", planter: "#8d96a3", awningA: "#eef6ff", awningB: "#2e6db8", lantern: "#a6dcff" },
    night: { grass: "#1f3532", dirt: "#4b5059", stone: "#5f6773", stoneDk: "#474e59", bedWood: "#4a3727", planter: "#575f69", awningA: "#c6d4e6", awningB: "#22508a", lantern: "#a6dcff" },
    swatch: "linear-gradient(145deg, #8ec5f8 0%, #2e6db8 58%, #5fa862 100%)",
    goal: { title: "Quick Reflexes", text: "Make 48 quick critter shoos", stat: "quick", target: 48 },
    blurb: "Cool slate paths, bluebells on the wall, a splashing fountain, and a blue wool hat and scarf.",
    say: "Bluebell and Dew! Cool morning slate paths and crisp bluebells.",
  },
  {
    id: "francis",
    category: "gardenStyle",
    name: "St. Francis Orchard",
    short: "St. Francis",
    icon: "🕊️",
    outfit: { robe: "#6b4a2e", apron: "#f0e8d4", trim: "#c9971f", hat: "#a87a4e" },
    day: { grass: "#78ad56", dirt: "#cfa974", stone: "#c7b89c", stoneDk: "#9f9076", bedWood: "#7a4c25", planter: "#9c8f78", awningA: "#f7f3e8", awningB: "#5a4030" },
    night: { grass: "#26362c", dirt: "#5c4e3b", stone: "#70685a", stoneDk: "#575045", bedWood: "#59381d", planter: "#635c4e", awningA: "#d8d1be", awningB: "#422f24" },
    swatch: "linear-gradient(145deg, #a87a4e 0%, #6b4a2e 56%, #f0e8d4 100%)",
    goal: { title: "Bed Keeper", text: "Earn 3★ on The Garden", stage: "garden", stars: 3 },
    blurb: "Birdhouses and a stone cross on the wall: the songbirds fly out, and one rides on your head.",
    say: "St. Francis Orchard! Birdhouses along the wall for little songbirds.",
  },
  {
    id: "autumn",
    category: "gardenStyle",
    name: "Autumn Cider Harvest",
    short: "Autumn",
    icon: "🍂",
    outfit: { robe: "#7a3b24", apron: "#f2c879", trim: "#d96b27", hat: "#c9853b" },
    day: { grass: "#8aa34b", dirt: "#c79a61", stone: "#b59d82", stoneDk: "#8f7860", bedWood: "#733f20", planter: "#94806b", awningA: "#fff1d0", awningB: "#d95f1e", lantern: "#ff9e40", leaves: ["#c8481e", "#e07a2e", "#f0b23c"], leaves2: ["#b8862a", "#d9a233", "#f0cf5a"] },
    night: { grass: "#2f3825", dirt: "#5c4832", stone: "#695c4e", stoneDk: "#52473b", bedWood: "#542f18", planter: "#5e5245", awningA: "#decba6", awningB: "#a64818", lantern: "#ff9e40", leaves: ["#7a3018", "#8f4a20", "#a8742a"], leaves2: ["#6e5220", "#8a6626", "#a8893a"] },
    swatch: "linear-gradient(145deg, #f29d38 0%, #c8481e 56%, #7a3b24 100%)",
    goal: { title: "Orchard Master", text: "Earn 3★ on The Orchard", stage: "orchard", stars: 3 },
    blurb: "Trees in fall colors, falling leaves, pumpkins and a hay bale, with a felt hat and scarf.",
    say: "Autumn Cider Harvest! Falling leaves and fat pumpkins.",
  },
  {
    id: "cloister",
    category: "gardenStyle",
    name: "Cloister Marble & Lavender",
    short: "Cloister",
    icon: "🏛️",
    outfit: { robe: "#4f3b69", apron: "#f4f1f8", trim: "#b794e8", hat: "#e8e2ef" },
    day: { grass: "#6ca860", dirt: "#ded6c8", stone: "#eee9df", stoneDk: "#cfc6b4", bedWood: "#735a45", planter: "#ded6c8", awningA: "#faf8fc", awningB: "#6b3fa0" },
    night: { grass: "#233631", dirt: "#6b6760", stone: "#827e77", stoneDk: "#69645d", bedWood: "#574435", planter: "#706c64", awningA: "#d8d4de", awningB: "#502f78" },
    swatch: "linear-gradient(145deg, #b794e8 0%, #6b3fa0 54%, #eee9df 100%)",
    goal: { title: "Herb Master", text: "Earn 3★ on The Herb Garden", stage: "herbs", stars: 3 },
    blurb: "White marble arches along the wall, rows of lavender, two doves, and a lavender crown.",
    say: "Cloister Marble and Lavender! Fragrant lavender rows by pale abbey marble.",
  },
  {
    id: "starlight",
    category: "gardenStyle",
    name: "Lantern & Firefly Vigil",
    short: "Firefly Night",
    icon: "🌙",
    outfit: { robe: "#1e2e5c", apron: "#e0e8f7", trim: "#ffd45c", hat: "#2f4782" },
    day: { grass: "#497d58", dirt: "#8c8272", stone: "#7c8396", stoneDk: "#5d6475", bedWood: "#4f3d2e", planter: "#6e7485", awningA: "#e6edf8", awningB: "#243b73" },
    night: { grass: "#1b2b36", dirt: "#4b4b59", stone: "#52586b", stoneDk: "#3d4252", bedWood: "#423428", planter: "#4d5263", awningA: "#c6d2e6", awningB: "#1a2b57" },
    swatch: "linear-gradient(145deg, #1b2b52 0%, #3a5799 56%, #ffd45c 100%)",
    goal: { title: "Night Guardian", text: "Earn 3★ on Night Vigil", stage: "vigil", stars: 3 },
    blurb: "Fireflies all over the garden, lamp posts and a bench for the vigil, and a lantern in your hand.",
    say: "Lantern and Firefly Vigil! Warm lanterns and golden fireflies.",
  },
  {
    id: "feast",
    category: "gardenStyle",
    name: "Golden Harvest Festival",
    short: "Harvest Feast",
    icon: "👑",
    outfit: { robe: "#96242f", apron: "#fff7dc", trim: "#f0c246", hat: "#f0c246" },
    day: { grass: "#79b555", dirt: "#d4b47c", stone: "#cfc2a8", stoneDk: "#ab9a7c", bedWood: "#875325", planter: "#a6987e", awningA: "#fff6d6", awningB: "#d9a224" },
    night: { grass: "#273b2d", dirt: "#63543d", stone: "#736b5d", stoneDk: "#595246", bedWood: "#613d1e", planter: "#695f4f", awningA: "#ded4b4", awningB: "#ab7f1b" },
    swatch: "linear-gradient(145deg, #f0c246 0%, #c8262f 56%, #fff7dc 100%)",
    goal: { title: "Endless Keeper", text: "Earn 3★ on Endless Harvest", stage: "endless", stars: 3 },
    blurb: "Bunting along the wall, the feast table, a gold crown, and confetti for every basket.",
    say: "Golden Harvest Festival! Bunting, a feast table, and confetti for every basket.",
  },
  {
    id: "hens", category: "gardenStyle", name: "Hen House", short: "Hens", icon: "🐔",
    outfit: { robe: "#7a4a2a", apron: "#f4efe2", trim: "#c8262f", hat: "#e2c26b" },
    day: { grass: "#7cb658", dirt: "#d6b882", stone: "#c4b596", stoneDk: "#a39476", bedWood: "#8a5a2c", planter: "#9c8f78", awningA: "#fff4d8", awningB: "#c8483a" },
    night: { grass: "#273a2e", dirt: "#625642", stone: "#6f685a", stoneDk: "#575145", bedWood: "#644122", planter: "#686051", awningA: "#d9cfae", awningB: "#93382e" },
    swatch: "linear-gradient(145deg, #fff4d8 0%, #c8483a 56%, #e3b341 100%)",
    goal: { title: "Early Bird", text: "Play 10 rounds", stat: "rounds", target: 10 },
    blurb: "A red hen house by the cart: hens and chicks peck about, and every basket brings a new egg.",
    say: "Hen House! Hens and chicks, and a new egg for every basket.",
  },
  {
    id: "pond", category: "gardenStyle", name: "Duck Pond", short: "Duck Pond", icon: "🦆",
    outfit: { robe: "#3f6b4a", apron: "#e8f2e0", trim: "#f5c22c", hat: "#4caf50" },
    day: { grass: "#6fb25c", dirt: "#c9b88e", stone: "#b3b8a8", stoneDk: "#8f9584", bedWood: "#6e5230", planter: "#949a8a", awningA: "#f0f8ee", awningB: "#3f8fd0" },
    night: { grass: "#22372f", dirt: "#5a5544", stone: "#646a60", stoneDk: "#4c5249", bedWood: "#523d24", planter: "#5c6258", awningA: "#cfdccf", awningB: "#2c6696" },
    swatch: "linear-gradient(145deg, #5aa8e6 0%, #3d8c40 56%, #ffe14d 100%)",
    goal: { title: "Basket Brigade", text: "Deliver 100 Food Bank baskets", stat: "delivered", target: 100 },
    blurb: "A pond in front of the cart with ducks, ducklings and a frog on a lily pad, and a frog hat.",
    say: "Duck Pond! Ducks, ducklings and a hopping frog.",
  },
  {
    id: "rainbow", category: "gardenStyle", name: "Rainbow After Rain", short: "Rainbow", icon: "🌈",
    outfit: { robe: "#2e6db8", apron: "#fff7dc", trim: "#f5c22c", hat: "#f5c22c" },
    day: { grass: "#62b866", dirt: "#c2b08a", stone: "#b9c0cc", stoneDk: "#939ba8", bedWood: "#6e5235", planter: "#9aa2ae", awningA: "#ffffff", awningB: "#e23b3b" },
    night: { grass: "#203834", dirt: "#565040", stone: "#666d78", stoneDk: "#4e545e", bedWood: "#523d28", planter: "#5e656f", awningA: "#d0d6de", awningB: "#a32c2c" },
    swatch: "linear-gradient(120deg, #e23b3b 0%, #f08a24 20%, #f5d22c 40%, #3aa655 60%, #2f7de1 80%, #6b3fa0 100%)",
    goal: { title: "Critter Chaser", text: "Shoo 250 critters", stat: "shooed", target: 250 },
    blurb: "A big rainbow over the wall, puddles and rain boots, and a yellow rain hat.",
    say: "Rainbow After Rain! A big rainbow over the garden wall.",
  },
  {
    id: "cat", category: "gardenStyle", name: "The Abbey Cats", short: "Abbey Cats", icon: "🐱",
    outfit: { robe: "#5a4a40", apron: "#f4efe2", trim: "#e8913a", hat: "#e8913a" },
    day: { grass: "#74b45a", dirt: "#cdb48a", stone: "#bcae96", stoneDk: "#9a8d76", bedWood: "#7d5029", planter: "#948a78", awningA: "#fff6e6", awningB: "#e8913a" },
    night: { grass: "#243731", dirt: "#5d5445", stone: "#6a655c", stoneDk: "#534f48", bedWood: "#5e3d1f", planter: "#645f55", awningA: "#d9d0bf", awningB: "#a86a2b" },
    swatch: "linear-gradient(145deg, #e8913a 0%, #9aa3ad 56%, #f4efe2 100%)",
    goal: { title: "Sharp Eyes", text: "Make 150 quick critter shoos", stat: "quick", target: 150 },
    blurb: "An orange cat walks the wall, a gray kitten naps in her basket, and a kitten rides on your head.",
    say: "The Abbey Cats! A cat on the wall and a kitten in her basket.",
  },
  {
    id: "windmill", category: "gardenStyle", name: "Windmill & Scarecrow", short: "Windmill", icon: "🌾",
    outfit: { robe: "#5e7a9c", apron: "#f2e6c8", trim: "#c8262f", hat: "#e2c26b" },
    day: { grass: "#86b850", dirt: "#d9bd80", stone: "#c9b994", stoneDk: "#a59572", bedWood: "#8a5a2a", planter: "#a09274", awningA: "#fff7e2", awningB: "#9c4a2a" },
    night: { grass: "#2a3a2a", dirt: "#64573f", stone: "#726a58", stoneDk: "#585244", bedWood: "#644120", planter: "#6a614f", awningA: "#dcd2b6", awningB: "#733822" },
    swatch: "linear-gradient(145deg, #f1e6cf 0%, #e3b341 56%, #9c4a2a 100%)",
    goal: { title: "Big Harvest", text: "Pick 300 ripe crops", stat: "picked", target: 300 },
    blurb: "A windmill turns behind the wall, with wheat sheaves and a friendly scarecrow by the cart.",
    say: "Windmill and Scarecrow! The windmill spins faster for every basket.",
  },
  {
    id: "mushroom", category: "gardenStyle", name: "Mushroom Patch", short: "Mushrooms", icon: "🍄",
    outfit: { robe: "#6b4a3a", apron: "#f4efe2", trim: "#d8322e", hat: "#d8322e" },
    day: { grass: "#5fa856", dirt: "#b89c78", stone: "#a8a394", stoneDk: "#858072", bedWood: "#6a4526", planter: "#8a8576", awningA: "#ffffff", awningB: "#d8322e" },
    night: { grass: "#1f3530", dirt: "#52483a", stone: "#5e5c54", stoneDk: "#494740", bedWood: "#50341d", planter: "#585549", awningA: "#d6d2cc", awningB: "#9c2622" },
    swatch: "linear-gradient(145deg, #d8322e 0%, #f4efe2 56%, #5fa856 100%)",
    goal: { title: "Good Neighbors", text: "Play 5 rounds together", stat: "together", target: 5 },
    blurb: "Spotted red mushrooms that bounce for every basket, slow snails on the wall, and a mushroom hat.",
    say: "Mushroom Patch! Bouncy mushrooms and two slow snails.",
  },
  {
    id: "castle", category: "gardenStyle", name: "Castle Keep", short: "Castle", icon: "🏰",
    outfit: { robe: "#2e5fa8", apron: "#e8e8ee", trim: "#f0c246", hat: "#9aa3ad" },
    day: { grass: "#6aae58", dirt: "#c4b393", stone: "#b9b3a6", stoneDk: "#96907f", bedWood: "#6e4a2a", planter: "#9a9588", awningA: "#f4f1ea", awningB: "#2e5fa8" },
    night: { grass: "#223631", dirt: "#585145", stone: "#68665e", stoneDk: "#525049", bedWood: "#523821", planter: "#5e5b52", awningA: "#d2cfc8", awningB: "#22467a" },
    swatch: "linear-gradient(145deg, #b9b3a6 0%, #2e5fa8 56%, #c8262f 100%)",
    goal: { title: "Brave Guard", text: "Chase off 100 squirrels and raccoons", stat: "tough", target: 100 },
    blurb: "Battlements and two towers with flags, the sword in the stone, and a knight's helmet.",
    say: "Castle Keep! Towers, flags and the sword in the stone.",
  },
  {
    id: "easter", category: "gardenStyle", season: easterSeason, // open to everyone from Easter to Pentecost
    name: "Easter Morning", short: "Easter", icon: "🌷",
    outfit: { robe: "#f4efe2", apron: "#ffffff", trim: "#f4a6c0", hat: "#ffffff" },
    day: { grass: "#7cc264", dirt: "#e0cfa8", stone: "#e6e0d2", stoneDk: "#c8c0ac", bedWood: "#8f6a44", planter: "#d6cfc0", awningA: "#ffffff", awningB: "#f4a6c0" },
    night: { grass: "#27392f", dirt: "#665e4e", stone: "#7a766e", stoneDk: "#625e56", bedWood: "#644a30", planter: "#6e6a61", awningA: "#dcd8d4", awningB: "#b07a8c" },
    swatch: "linear-gradient(145deg, #f4a6c0 0%, #ffe14d 34%, #9be0b0 67%, #b9a4f0 100%)",
    goal: { title: "Faithful Gardener", text: "Play 30 rounds", stat: "rounds", target: 30 },
    blurb: "Tulips, painted eggs, a little lamb, and the cross with its white cloth on the wall.",
    say: "Easter Morning! Tulips, painted eggs and a little lamb.",
  },
  {
    id: "mary", category: "gardenStyle", name: "The Virgin Mary's Garden", short: "Virgin Mary's Garden", icon: "💙",
    outfit: { robe: "#3f6fc0", apron: "#ffffff", trim: "#8ec5f8", hat: "#ffffff" },
    day: { grass: "#6cb060", dirt: "#d8ccb4", stone: "#ebe4d6", stoneDk: "#d0c6b2", bedWood: "#806046", planter: "#d8d0c0", awningA: "#ffffff", awningB: "#3f6fc0" },
    night: { grass: "#233632", dirt: "#625c50", stone: "#7c7770", stoneDk: "#635e58", bedWood: "#5a4433", planter: "#6e6a62", awningA: "#d8d8de", awningB: "#2d4f8c" },
    swatch: "linear-gradient(145deg, #ffffff 0%, #4f86d8 56%, #f5c22c 100%)",
    goal: { title: "Whole Garden", text: "Earn 2★ on every stage", check: ({ starsById }) => ALL_STAGES.every((id) => (starsById?.(id) ?? 0) >= 2), progress: ({ starsById }) => ({ cur: ALL_STAGES.filter((id) => (starsById?.(id) ?? 0) >= 2).length, max: ALL_STAGES.length }) },
    blurb: "A little shrine of the Virgin Mary on the wall with two candles, blue and white flowers, marigolds and a dove.",
    say: "The Virgin Mary's Garden! Blue and white flowers, and marigolds, which are named after her.",
  },
  {
    id: "christmas", category: "gardenStyle", season: christmasSeason, // open to everyone from St. Nicholas Day to Epiphany
    name: "Christmas Snow", short: "Christmas", icon: "🎄",
    outfit: { robe: "#96242f", apron: "#ffffff", trim: "#2f8a4c", hat: "#c8262f" },
    day: { grass: "#a9bccd", dirt: "#8f8a80", stone: "#8f96a2", stoneDk: "#727986", bedWood: "#6e4a2a", planter: "#98a0aa", awningA: "#ffffff", awningB: "#c8262f", leaves: ["#2a6e3c", "#34804a", "#f4f8fb"], lantern: "#ffe9a8" },
    night: { grass: "#6f83a3", dirt: "#5c6272", stone: "#5a6072", stoneDk: "#444a5a", bedWood: "#4c3622", planter: "#525a6a", awningA: "#d4dae6", awningB: "#9e2228", leaves: ["#1f4a2c", "#285a36", "#b9c6da"] },
    swatch: "linear-gradient(145deg, #ffffff 0%, #c8262f 56%, #2a6e3c 100%)",
    goal: { title: "Master Gardener", text: "Shoo 500 critters", stat: "shooed", target: 500 },
    blurb: "Snow on the garden, lit Christmas trees behind the wall, a snowman, presents and falling snow.",
    say: "Christmas Snow! Lit trees, a snowman, and snow falling on the garden.",
  },
];

/** Every stage (for "2★ on every stage"). */
const ALL_STAGES = ["garden", "orchard", "herbs", "vigil", "endless"];


export const styleById = (id) => STYLES.find((s) => s.id === id) ?? STYLES[0];
