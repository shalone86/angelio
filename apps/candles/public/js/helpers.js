// Your helper (Dec 2026, the way Mass Porter lets you choose a porter): who helps beside the priest. The altar server is
// the starter; the others are earned like the rack styles (unlocks.js goals), and each has ONE small perk. Pure data:
// game.js takes the rules part (`perk`: lamp, warn, points, long, and helpGap's `every`), app.js the screen part
// (`lights`: how many candles he lights when he helps by himself), church.js the look and `walk` (how fast he goes).
// His models are `candle-helper-<id>-idle/-walk` (and `-light` where made), variations of his server and monks
// (tools/char-variation.py); the starter is his own server. In the Byzantine church the Eastern server stands in
// (the perk stays), and in the adoration chapel there is nobody to help.
//   look         his or her hair, skin and eyes (the tile picture, the preview and the game all use it: who you pick is who you get)
//   perk.walk    × how fast he walks round behind the racks (1)
//   perk.every   × the time between his own helps (1; below 1 is more often)
//   perk.lights  how many candles he lights when he helps by himself (1)
//   perk.lamp    × how fast the sanctuary lamp burns down (1)
//   perk.warn    extra seconds between the door's creak and the gust (0)
//   perk.points  points for each candle he lights behind someone who prays (1)
//   perk.long    × how long a candle he lights burns (1)
const EAST = " In the Eastern church the Eastern server stands in.";
export const HELPERS = [
  { id: "server", name: "Altar Server", short: "Server", icon: "🕯️", swatch: "#e8e4dc", look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#3f7a4a" }, the: "the altar server", perk: {}, model: "server", light: true, starter: true,
    blurb: "Lights a candle for you now and then, and when someone kneels in the way.", say: "The altar server helps with the candles." },
  { id: "girl", name: "Altar Server Girl", short: "Server Girl", icon: "👧", swatch: "#e8c4a8", look: { hair: "#6b4226", skin: "#efc6a0", eyes: "#2f6db5" }, the: "the altar server", perk: { walk: 1.3 }, light: true,
    goal: { title: "Quick Feet", text: "Light 40 candles", stat: "lit", target: 40 },
    blurb: `Quick on her feet: she hurries round behind the racks.${EAST}`, say: "The altar server girl hurries to every candle!" },
  { id: "bell", name: "Bell Boy", short: "Bell Boy", icon: "🔔", swatch: "#5b8fd9", look: { hair: "#1b1410", skin: "#cf9a6c", eyes: "#3b2414" }, the: "the bell boy", perk: { warn: 1 }, light: true,
    goal: { title: "Chain Ringer", text: "Complete 10 candle chains", stat: "chains", target: 10 },
    blurb: `Rings his bell when the door creaks: one more second before the wind blows.${EAST}`, say: "The bell boy rings his bell when the door creaks." },
  { id: "sacristan", name: "Sacristan", short: "Sacristan", icon: "🗝️", swatch: "#b8222a", look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#5a3a1e" }, the: "the sacristan", perk: { lights: 2 }, light: true,
    goal: { title: "Sacristy Keeper", text: "Tend the Sanctuary Lamp 20 times", stat: "lampTends", target: 20 },
    blurb: `Knows every candle: when he helps by himself, he lights two.${EAST}`, say: "The sacristan lights two candles at a time." },
  { id: "sister", name: "Sister Sacristan", short: "Sister", icon: "🏮", swatch: "#233759", look: { hair: "#2e1d12", skin: "#f6d7b8", eyes: "#3f7a4a" }, the: "the sister sacristan", perk: { lamp: 0.8 },
    goal: { title: "Faithful at Mass", text: "Earn 3★ on Sunday Mass", stage: "sunday", stars: 3 },
    blurb: `Looks after the sanctuary lamp: it burns down more slowly.${EAST}`, say: "The sister sacristan keeps the sanctuary lamp." },
  { id: "grandmother", name: "Grandmother", short: "Grandma", icon: "👵", swatch: "#8a6a9a", look: { hair: "#b3b0aa", skin: "#efc6a0", eyes: "#5f7180" }, the: "the grandmother", perk: { every: 0.7, walk: 0.85 },
    goal: { title: "Matchbox", text: "Make 25 Just-in-Time saves", stat: "jit", target: 25 },
    blurb: `Always has matches and helps more often, but she is in no hurry.${EAST}`, say: "Grandmother has a box of matches, and she helps often." },
  { id: "deacon", name: "Deacon", short: "Deacon", icon: "✝️", swatch: "#e0b84a", look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#2a1a10" }, the: "the deacon", perk: { points: 2 },
    goal: { title: "Deacon's Call", text: "Earn 3★ on Divine Liturgy", stage: "liturgy", stars: 3 },
    blurb: `His blessing: each candle he lights behind someone who prays is worth 2 points.${EAST}`, say: "The deacon blesses the candles he lights." },
  { id: "old", name: "Old Brother", short: "Old Brother", icon: "👴", swatch: "#6b4a30", look: { hair: "#8f8f8f", skin: "#efc6a0", eyes: "#5a3a1e" }, the: "the old brother", perk: { walk: 0.75, long: 1.4 },
    goal: { title: "Long Vigil", text: "Earn 2★ on Adoration at Night", stage: "adoration", stars: 2 },
    blurb: `Slow and steady, but the candles he lights burn much longer.${EAST}`, say: "The old brother is slow, but his candles burn long." },
];
export const helperById = (id) => HELPERS.find((h) => h.id === id) ?? HELPERS[0];
/** The helpers as items for the kit's one-row dock and grid (kit/unlocks.js). */
export const helperItems = () => HELPERS.map((h) => ({ id: h.id, category: "helper", name: h.name, short: h.short, icon: h.icon, swatch: h.swatch, starter: h.starter,
  blurb: h.blurb, say: h.say, goal: h.goal, look: h.look, img: `img/chars/${h.id}.svg` }));
/** The name of his models: `<name>-idle`, `-walk`, `-light` (the starter is his own altar server). */
export const modelOf = (h) => (h.model ?? `candle-helper-${h.id}`);
/** Every model this helper needs loaded (church.js loads the rest by itself). */
export const helperModels = (h) => [`${modelOf(h)}-idle`, `${modelOf(h)}-walk`, ...(h.light ? [`${modelOf(h)}-light`] : [])];
