// The chefs of Convent Kitchen (apps/kitchen), rendered with Shalone's canonical .vox models.
// Pure data: used by kitchen.js, scene.js, app.js, and tests.
// A sister cooks on first play (his wish, Dec 6 2026): she is first, so a kid with no saved pick gets her.
// `brothers: true` marks the monks: when a kid picks one, the game's words say "the brothers" (introFor below).
// `models` is the order to try his voxel models in; each chef shows the first one he has uploaded. The first of each is the game's own
// `kitchen-chef-<id>-idle` (tools/char-variation.py: kitchen_chef): his heads and faces, told apart by what they WEAR,
// because only the head and one row of shoulder show over the counter. They hold nothing: each chef's SIGN (spoon, pot, branch...) hangs
// in the kitchen's backdrop (chef-signs.js, by chef id). `sign` says what the newer chefs wear (README, Drawings checklist).

import { stageById } from "./stages.js";

export const CHEFS = [
  {
    id: "sister",
    name: "Sister Teresa",
    short: "Sr. Teresa",
    icon: "👩‍🍳",
    skill: "Manual Play",
    models: ["kitchen-chef-sister-idle", "nun-idle", "chef-idle", "woman-idle"],
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#3b2414", shirt: "#2b2d42", dress: "#2b2d42", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Standard manual controls across every station.",
    say: "Sister Teresa ties on her apron. God walks among the pots and pans!",
  },
  {
    id: "novice",
    name: "Brother Lawrence",
    short: "Br. Lawrence",
    icon: "👨‍🍳",
    skill: "Manual Play",
    brothers: true,
    models: ["kitchen-chef-novice-idle", "monk-idle", "chef-idle", "man-idle"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2a1a10", shirt: "#8b5a2b", dress: "#8b5a2b", belt: "#2b1d12", shoes: "#1b1410" },
    blurb: "Standard manual controls across every station.",
    say: "Brother Lawrence ties on his apron and prays among the pots and pans!",
  },
  {
    id: "autochop",
    name: "St. Euphrosynos",
    short: "Euphrosynos",
    icon: "🔪",
    skill: "Auto-Chop",
    opens: { stage: "chop", stars: 3 },
    brothers: true,
    models: ["kitchen-chef-autochop-idle", "saint-euphrosynos-idle", "chef-idle", "man-idle"],
    look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#2a1a10", shirt: "#2f8a4c", dress: "#2f8a4c", belt: "#4a2c1a", shoes: "#1b1410" },
    blurb: "Automatically chops ingredients as soon as they reach the Board!",
    say: "Saint Euphrosynos chops herbs and citrus on the board with joyful care!",
  },
  {
    id: "fastcook",
    name: "St. Paschal",
    short: "St. Paschal",
    icon: "⚡",
    skill: "2× Cook Speed",
    opens: { stage: "melt", stars: 3 },
    brothers: true,
    models: ["kitchen-chef-fastcook-idle", "saint-paschal-idle", "chef-idle", "man-beard-idle", "man-idle"],
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#e07a2e", dress: "#e07a2e", belt: "#1b1410", shoes: "#1b1410" },
    blurb: "Cooks, brews, and blends twice as fast at every station!",
    say: "Saint Paschal keeps the kitchen moving at double speed!",
  },
  {
    id: "autoskillet",
    name: "St. Lawrence",
    short: "St. Lawrence",
    icon: "🍳",
    skill: "Auto-Skillet",
    opens: { stage: "melt", stars: 3 },
    models: ["kitchen-chef-autoskillet-idle", "saint-lawrence-idle", "chef-idle", "man-idle"],
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#3f7a4a", shirt: "#c8262f", dress: "#c8262f", belt: "#1b1410", shoes: "#1b1410" },
    blurb: "Automatically stirs and cooks Skillet steps!",
    say: "Saint Lawrence tends the hot skillet automatically!",
  },
  {
    id: "automeasure",
    name: "St. Hildegard",
    short: "Hildegard",
    icon: "🥣",
    skill: "Auto-Measure",
    opens: { stage: "measure", stars: 3 },
    models: ["kitchen-chef-automeasure-idle", "saint-hildegard-idle", "chef-idle", "woman-idle"],
    look: { hair: "#4a2c1a", skin: "#cf9a6c", eyes: "#3b2414", shirt: "#2e5fa8", dress: "#2e5fa8", belt: "#4a2c1a", shoes: "#1b1410" },
    blurb: "Pours exact cups, milliliters, and dashes instantly in one tap!",
    say: "Saint Hildegard measures every cup, drop, and dash in one tap!",
  },
  {
    id: "autobake",
    name: "St. Zita",
    short: "St. Zita",
    icon: "🥧",
    skill: "Auto-Bake",
    opens: { stage: "bake", stars: 3 },
    models: ["kitchen-chef-autobake-idle", "saint-zita-idle", "chef-idle", "grandmother-idle", "woman-idle"],
    look: { hair: "#d8d4cc", skin: "#efc6a0", eyes: "#2f6db5", shirt: "#e3b341", dress: "#e3b341", belt: "#4a2c1a", shoes: "#4a2c1a" },
    blurb: "Automatically starts baking and roasting when food is ready for the Oven!",
    say: "Saint Zita watches the oven for golden bread and warm pies!",
  },
  {
    id: "autoplate",
    name: "St. Martha",
    short: "St. Martha",
    icon: "🍽️",
    skill: "Auto-Plate",
    opens: { stage: "blend", stars: 3 },
    models: ["kitchen-chef-autoplate-idle", "saint-martha-idle", "chef-idle", "child-girl-idle", "woman-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#e58fb3", dress: "#e58fb3", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Automatically sets finished dishes onto the serving Plate!",
    say: "Saint Martha sets every finished dish onto the serving plate right away!",
  },
  {
    id: "patient",
    name: "St. Benedict",
    short: "Benedict",
    icon: "💛",
    skill: "+50% Patience",
    opens: { stage: "roast", stars: 3 },
    brothers: true,
    models: ["kitchen-chef-patient-idle", "saint-benedict-idle", "chef-idle", "grandfather-idle", "man-idle"],
    look: { hair: "#b3b0aa", skin: "#e2b085", eyes: "#5a3a1e", shirt: "#6b3fa0", dress: "#6b3fa0", belt: "#4a2c1a", shoes: "#1b1410" },
    blurb: "Parish guests wait 50% longer on every order!",
    say: "Saint Benedict welcomes every guest warmly so orders wait much longer!",
  },
  {
    id: "brigid",
    name: "St. Brigid of Kildare",
    short: "Brigid",
    icon: "🐄",
    skill: "Warm Welcome",
    opens: { stage: "cold", stars: 3 },
    models: ["kitchen-chef-brigid-idle", "chef-idle", "woman-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#3f7a4a", shirt: "#2f8a4c", dress: "#2f8a4c", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Guests love a warm welcome: the quick-serve bonus is 50% bigger!",
    say: "Saint Brigid gives every guest a warm welcome, and quick serving earns extra!",
    sign: "a white veil, a green mantle and her cross of rushes",
  },
  {
    id: "elizabeth",
    name: "St. Elizabeth of Hungary",
    short: "Elizabeth",
    icon: "🌹",
    skill: "Roses",
    opens: { stage: "roast", stars: 3 },
    models: ["kitchen-chef-elizabeth-idle", "chef-idle", "woman-idle"],
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#8a3f6a", dress: "#8a3f6a", belt: "#e8b838", shoes: "#1b1410" },
    blurb: "Her bread turned to roses: every 3rd dish in a row blooms for +25 points!",
    say: "Saint Elizabeth feeds the poor, and every third dish in a row blooms into roses!",
    sign: "a gold circlet and a plum gown (her basket of roses hangs on the wall)",
  },
  {
    id: "honoratus",
    name: "St. Honoratus",
    short: "Honoratus",
    icon: "🥖",
    skill: "Baker's Peel",
    opens: { stage: "bake", stars: 3 },
    brothers: true,
    models: ["kitchen-chef-honoratus-idle", "chef-idle", "grandfather-idle", "man-idle"],
    look: { hair: "#8f8f8f", skin: "#efc6a0", eyes: "#5a3a1e", shirt: "#efefea", dress: "#efefea", belt: "#c9a548", shoes: "#1b1410" },
    blurb: "The patron of bakers: the Oven bakes 1.5 times faster!",
    say: "Saint Honoratus, the bakers' patron, slides the loaves in and out of the oven fast!",
    sign: "a bishop's mitre and a white alb (his baker's peel hangs on the wall)",
  },
  {
    id: "anthony",
    name: "St. Anthony of Padua",
    short: "Anthony",
    icon: "🍞",
    skill: "Bread for the Poor",
    opens: { stage: "blend", stars: 3 },
    brothers: true,
    models: ["kitchen-chef-anthony-idle", "chef-idle", "man-idle"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2a1a10", shirt: "#5a3b26", dress: "#5a3b26", belt: "#d8c7a0", shoes: "#1b1410" },
    blurb: "St. Anthony's bread is for sharing: every Side Drink is worth +25 more!",
    say: "Saint Anthony shares bread with the poor, and every side drink is worth more!",
    sign: "a brown Franciscan habit (his lily and bread hang on the wall)",
  },
];

/** The chefs as items for the kit's one-row dock and grid (kit/unlocks.js): the dock opens the grid, locked chefs say how to earn them. */
export const chefItems = () => CHEFS.map((c) => ({
  id: c.id, category: "chef", name: c.name, short: c.short, icon: c.icon, swatch: c.look.dress, starter: !c.opens, img: `img/chars/${c.id}.svg`,
  blurb: `${c.skill}: ${c.blurb}`, say: c.say,
  goal: c.opens ? { title: c.skill, text: `Get ${c.opens.stars}★ in ${stageById(c.opens.stage).name}`, stage: c.opens.stage, stars: c.opens.stars } : undefined,
}));

export const chefById = (id) => CHEFS.find((c) => c.id === id) ?? CHEFS[0];

export const chefOpen = (chef, starsOfId) => !chef.opens || (starsOfId(chef.opens.stage) ?? 0) >= chef.opens.stars;

/** Who is cooking tonight: "brothers" when the kid's chef is a monk, "sisters" for everyone else. */
export const houseOf = (chef) => (chef?.brothers ? "brothers" : "sisters");

/** What you're doing and why (home page, wash card, said aloud before the first round), in the words of the kid's chef. */
export const introFor = (chef) => `The ${houseOf(chef)} are cooking the parish dinner tonight! Make each dish before the guests get hungry.`;

/** Two cooks: "sisters" if both are, "brothers" if both are monks, else just "cooks". */
export const houseOfTwo = (a, b) => (a?.brothers && b?.brothers ? "brothers" : !a?.brothers && !b?.brothers ? "sisters" : "cooks");
export const introForTwo = (a, b) => {
  const house = houseOfTwo(a, b);
  return `The ${house} are ${house === "cooks" ? "making" : "cooking"} the parish dinner tonight! Work together and make each dish before the guests get hungry.`;
};
