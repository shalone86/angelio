// Gardeners in Garden Givers (apps/garden): base Brother/Sister starters plus four unlockable
// specialists (2 monks, 2 nuns), reusing shared `monk` / `nun` voxel models.
import { stageById } from "./stages.js";
const stageTitle = (id) => stageById(id).name;
// Pure data: used by garden.js, plot.js, app.js and test/garden.test.js.

export const GARDENERS = [
  {
    id: "brother", look: { hair: "#3b2818", skin: "#efc6a0", eyes: "#3b2414" }, name: "Brother Gardener", icon: "🧑‍🌾", model: "monk", nun: false, robe: "#5a4030",
    blurb: "Tends the beds and trees alongside the food bank courier.",
    say: "Brother Gardener is ready with boots and trowel!",
  },
  {
    id: "sister", look: { hair: "#3b2818", skin: "#f6d7b8", eyes: "#2f6db5" }, name: "Sister Gardener", icon: "👩‍🌾", model: "nun", nun: true, robe: "#5a4030", veil: "#1c1c22",
    blurb: "Tends the beds and trees alongside the food bank courier.",
    say: "Sister Gardener is ready to guard the harvest!",
  },
  {
    id: "bugs", look: { hair: "#3b2818", skin: "#b97f55", eyes: "#2a1a10" }, name: "Brother Bug-Shooer", icon: "🪲", model: "monk", nun: false, robe: "#2f6b3f",
    opens: { stage: "garden", stars: 3 },
    autoBugs: true, pointsScale: 0.9,
    blurb: "Automatically shoos bugs off every plant! Other critters and orders earn a tiny bit less.",
    say: "Brother Bug-Shooer sweeps away every beetle by himself! You watch for birds and fill baskets.",
  },
  {
    id: "double", look: { hair: "#3b2818", skin: "#e2b085", eyes: "#3f7a4a" }, name: "Sister Double Harvest", icon: "🧺", model: "nun", nun: true, robe: "#2e5fa8", veil: "#1c1c22",
    opens: { stage: "orchard", stars: 3 },
    doubleHarvest: true, growScale: 0.88,
    blurb: "One tap harvests two matching items into food bank baskets! Crops regrow a little slower.",
    say: "Sister Double Harvest fills two slots in one tap! Plants take a touch longer to grow back.",
  },
  {
    id: "patient", look: { hair: "#3b2818", skin: "#9a6442", eyes: "#2a1a10" }, name: "Brother Patient", icon: "⏳", model: "monk", nun: false, robe: "#6b4a2a",
    opens: { stage: "herbs", stars: 3 },
    orderPatience: 1.65, orderScale: 0.85,
    blurb: "Food bank orders stay fresh much longer before losing points, though each starts a bit smaller.",
    say: "Brother Patient gives you extra time on every basket, though orders start slightly smaller.",
  },
  {
    id: "green", look: { hair: "#3b2818", skin: "#cf9a6c", eyes: "#5a3a1e" }, name: "Sister Green Thumb", icon: "🌱", model: "nun", nun: true, robe: "#6b3fa0", veil: "#1c1c22",
    opens: { stage: "vigil", stars: 3 },
    growScale: 1.6, pestStay: 1.25,
    blurb: "Crops ripen and regrow fast and critters take longer to nibble!",
    say: "Sister Green Thumb helps everything bloom fast and slows down hungry critters!",
  },
];

export const gardenerById = (id) => GARDENERS.find((g) => g.id === id) ?? GARDENERS[0];

export const gardenerOpen = (g, starsOfId) => !g.opens || (starsOfId(g.opens.stage) ?? 0) >= g.opens.stars;

/** The model each gardener is drawn from (the card picture is baked from it: tools/char-tiles.mjs). */
export const gardenerModel = (g) => (g.opens ? `gardener-${g.id}-idle` : g.nun ? "nun-idle" : "monk-idle");

/** Every color of a gardener, fixed, so the card, the close-up and the game show the same person (a nun's hair is her veil). */
export const gardenerColors = (g) => ({ ...g.look, hair: g.nun ? g.veil ?? "#1c1c22" : g.look.hair, shirt: g.robe, dress: g.robe, belt: "#e8dcc0", shoes: "#2a1a10" });

const SHORT = { brother: "Brother", sister: "Sister", bugs: "Bug-Shooer", double: "Double", patient: "Patient", green: "Green Thumb" };
/** The gardeners as items for the kit's card and grid (kit/unlocks.js): locked ones say how to earn them. */
export const gardenerItems = () => GARDENERS.map((g) => ({
  id: g.id, category: "gardener", name: g.name, short: SHORT[g.id], icon: g.icon, swatch: g.robe, starter: !g.opens, img: `img/chars/${g.id}.svg`,
  blurb: g.blurb, say: g.say,
  goal: g.opens ? { title: g.name, text: `Get 3★ in ${stageTitle(g.opens.stage)} to meet ${g.nun ? "her" : "him"}.`, stage: g.opens.stage, stars: g.opens.stars } : undefined,
}));
