// Unlockable advance crew for Procession! (reuses Shalone's .vox models from art/vox/).
import { stageById } from "./stages.js";

export const CREW = [
  {
    id: "sacristan", skill: "Extra candle", look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414" },
    name: "Sacristan", short: "Sacristan", icon: "🕯️",
    voxIdle: "server-idle", voxWalk: "server-walk", role: "server",
    perk: "candle",
    blurb: "Starts every procession with an extra glowing candle (+1 candle).",
    say: "Sacristan! Starts with an extra candle.",
  },
  {
    id: "hospitality", skill: "Speedy", look: { hair: "#8a3b1e", skin: "#e2b085", eyes: "#3f7a4a" },
    name: "Hospitality", short: "Hospitality", icon: "☕",
    voxIdle: "woman-idle", voxWalk: "woman-walk", role: "woman",
    opens: { stage: "town" }, perk: "speed",
    blurb: "Sips warm coffee to dash down the road 25% faster from the start!",
    say: "Hospitality! Walks 25 percent faster.",
  },
  {
    id: "groundskeeper", skill: "Quick hands", look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#5a3a1e" },
    name: "Groundskeeper", short: "Grounds", icon: "🛠️",
    voxIdle: "man-beard-idle", voxWalk: "man-beard-walk", role: "beard",
    opens: { stage: "market" }, perk: "fastFix",
    blurb: "Quick Hands! Patches potholes and repairs hazards 50% faster right away.",
    say: "Groundskeeper! Fixes hazards 50 percent faster.",
  },
  {
    id: "choir", skill: "Steady hymn", look: { hair: "#d9b25f", skin: "#f6d7b8", eyes: "#2f6db5" },
    name: "Choir Director", short: "Choir", icon: "🎶",
    voxIdle: "child-girl-idle", voxWalk: "child-girl-walk", role: "girl",
    opens: { stage: "river" }, perk: "slowHymn",
    blurb: "Leads a steady hymn that calms and slows the procession behind you.",
    say: "Choir Director! Slows the procession so you have more time.",
  },
  {
    id: "monsignor", skill: "Church bell", look: { hair: "#d8d4cc", skin: "#cf9a6c", eyes: "#5f7180" },
    name: "Monsignor", short: "Monsignor", icon: "🔔",
    voxIdle: "priest-idle", voxWalk: "priest-walk-fast", role: "priest",
    opens: { stage: "night" }, perk: "bell",
    blurb: "Rings the Church Bell every 7 seconds to clear the closest road hazard!",
    say: "Monsignor! Rings the Church Bell to clear hazards.",
  },
];

/** The nine in the column, front to back (x, z: where each stands in it). Each is the same person every round: a fixed look (his
 * models are painted with markers, looks.js; clothes only for the people who come to pray). The helpers' looks are in CREW above. */
const CLOTHES_OF = (shirt, dress, belt, shoes) => ({ shirt, dress, belt, shoes });
export const MARCHERS = [
  { id: "cross", slugs: ["server-cross-walk", "server-cross-idle", "server-idle"], x: 0, z: 0, server: true,
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#3b2414" } },
  { id: "candle-left", slugs: ["server-candle-walk", "server-candle-idle"], x: -5.2, z: 2.2, server: true,
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#2f6db5" } },
  { id: "candle-right", slugs: ["server-candle-walk", "server-candle-idle"], x: 5.2, z: 2.2, server: true,
    look: { hair: "#1b1410", skin: "#9a6442", eyes: "#2a1a10" } },
  { id: "priest", slugs: ["priest-mass-walk", "priest-idle"], x: 0, z: 7.0, priest: true,
    look: { hair: "#b3b0aa", skin: "#e2b085", eyes: "#5f7180" } },
  { id: "man", slugs: ["man-walk", "man-idle"], x: -5.5, z: 7.6,
    look: { hair: "#4a2c1a", skin: "#cf9a6c", eyes: "#5a3a1e", ...CLOTHES_OF("#2e5fa8", "#6b3fa0", "#4a2c1a", "#1b1410") } },
  { id: "woman", slugs: ["woman-walk", "woman-idle"], x: 5.5, z: 7.6,
    look: { hair: "#a8692f", skin: "#efc6a0", eyes: "#3f7a4a", ...CLOTHES_OF("#e3b341", "#c8262f", "#f4efe2", "#4a2c1a") } },
  { id: "boy", slugs: ["child-walk", "child-idle"], x: -4.5, z: 13.0,
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#3f7a4a", ...CLOTHES_OF("#2f8a4c", "#2e5fa8", "#c8262f", "#1f3a5f") } },
  { id: "girl", slugs: ["child-girl-walk", "child-girl-idle"], x: 0, z: 13.2,
    look: { hair: "#1b1410", skin: "#7a4c31", eyes: "#2a1a10", ...CLOTHES_OF("#f4efe2", "#e58fb3", "#f4efe2", "#c8262f") } },
  { id: "grandfather", slugs: ["grandfather-walk", "grandfather-idle", "man-beard-idle"], x: 4.5, z: 13.0,
    look: { hair: "#d8d4cc", skin: "#e2b085", eyes: "#7a5a2a", ...CLOTHES_OF("#7a5a3a", "#3a3a40", "#4a2c1a", "#4a2c1a") } },
];

export const crewById = (id) => CREW.find((c) => c.id === id) ?? CREW[0];
export const crewOpen = (c, starsById) => !c.opens || (starsById(c.opens.stage) ?? 0) >= 3;

/** The helpers as items for the kit's picture card and grid (kit/unlocks.js, like Convent Kitchen's chefs): a picture of each one
 * (img/chars/<id>.svg, baked by tools/char-tiles.mjs), what the perk is, and for the locked ones how to earn them. */
export const crewItems = () => CREW.map((c) => ({
  id: c.id, category: "crew", name: c.name, short: c.short, icon: c.icon, swatch: "#f3e2bd", starter: !c.opens, img: `img/chars/${c.id}.svg`,
  blurb: c.blurb, say: c.say,
  goal: c.opens ? { title: c.skill, text: `Get 3★ in ${stageById(c.opens.stage).name}`, stage: c.opens.stage, stars: 3 } : undefined,
}));
