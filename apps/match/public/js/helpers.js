// Unlockable Patron Helpers in Saints Match: the Altar Server starter plus 3 male & 3 female saints
// unlocked with 3 stars on each stage. Every patron brings a signature strength and trade-off.
// Pure data: used by match.js, app.js and test/match.test.js.
import { saintById } from "./saints.js";
import { stageById } from "./stages.js";

export const HELPERS = [
  {
    id: "starter", name: "Altar Server", icon: "🕯️", saintId: null, sex: "m",
    blurb: "Balanced and steady: 3-second peek, standard combos up to ×5.",
    say: "Altar Server keeps the table neat and steady!",
  },
  {
    id: "anthony", name: "St. Anthony", icon: "🔍", saintId: "anthony", sex: "m",
    opens: { stage: "apostles", stars: 3 },
    hint: true, pointsScale: 0.9,
    blurb: "Spot one lost pair once every board, though each match earns a little less.",
    say: "St. Anthony helps you spot a lost pair on every board! But each match earns a little less.",
  },
  {
    id: "lucy", name: "St. Lucy", icon: "🌟", saintId: "lucy", sex: "f",
    opens: { stage: "early", stars: 3 },
    peekBonus: 1.4, rushDuration: 8.0, swapScale: 0.8,
    blurb: "Extra-long starting peek and longer Feast Rush light, though wind swaps blow sooner.",
    say: "St. Lucy shines extra light on the board! Longer peek and Feast Rush, though the wind blows sooner.",
  },
  {
    id: "chrysostom", name: "St. John Chrysostom", icon: "🐝", saintId: "chrysostom", sex: "m",
    opens: { stage: "eastern", stars: 3 },
    symbolBonus: 4, peekBonus: -0.5,
    blurb: "Bonus points on every Saint-and-Sign match, with a shorter starting peek.",
    say: "St. John Chrysostom loves smart Saint-and-Sign matches! Extra points, with a shorter peek.",
  },
  {
    id: "clare", name: "St. Clare", icon: "☀️", saintId: "clare", sex: "f",
    opens: { stage: "western", stars: 3 },
    forgivePerWave: 1, maxMult: 4,
    blurb: "The first miss on every board never breaks your combo, up to ×4.",
    say: "St. Clare keeps your combo glowing past the first slip on every board! Max combo is four times.",
  },
  {
    id: "carlo", name: "St. Carlo Acutis", icon: "💻", saintId: "carlo", sex: "m",
    opens: { stage: "modern", stars: 3 },
    comboStep: 1, maxMult: 6, comboWindow: 3.3, peekBonus: -0.9, rushTimeBonus: 0.25,
    blurb: "Lightning combos straight to ×6 and extra Rush seconds, with a quick peek!",
    say: "St. Carlo Acutis builds lightning combos all the way to six times! Fast peek and brisk combo timer.",
  },
  {
    id: "cecilia", name: "St. Cecilia", icon: "🎵", saintId: "cecilia", sex: "f",
    opens: { stage: "patrons", stars: 3 },
    comboWindow: 6.5, noSwap: true,
    blurb: "Calm rhythm keeps wind swaps away and stretches your combo bar longer!",
    say: "St. Cecilia brings calm music: no wind swaps, and your combo timer lasts much longer!",
  },
];

/** Each helper's picture (img/chars/<id>.svg, baked by tools/char-tiles.mjs from the saint's own model and look). */
export const helperModel = (h) => (h.saintId ? `saint-${h.saintId}-idle` : "server-idle");
export const helperLook = (h) => (h.saintId ? saintById(h.saintId).look : { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2a1a10", shirt: "#f4efe2", belt: "#c8262f", shoes: "#1b1410" });
for (const h of HELPERS) h.img = `img/chars/${h.id}.svg`;

export const HELPER_SHORT = { starter: "Server", anthony: "Anthony", lucy: "Lucy", chrysostom: "Chrysostom", clare: "Clare", carlo: "Carlo", cecilia: "Cecilia" };

/** The helpers as unlock-kit items (kit/unlocks.js cards and grid): open at 3★ on the helper's stage. */
export const helperItems = () => HELPERS.map((h) => ({
  id: h.id, category: "helper", name: h.name, short: HELPER_SHORT[h.id], icon: h.icon, img: h.img,
  swatch: h.saintId ? saintById(h.saintId).cardBg : "#fff3d6", starter: !h.opens,
  blurb: h.blurb, say: h.say,
  goal: h.opens ? { title: "Meet " + h.name, text: `Get ${h.opens.stars}★ in ${stageById(h.opens.stage).name}`, stage: h.opens.stage, stars: h.opens.stars } : undefined,
}));

/** The helper's face for the in-play bubble: his picture, with the emoji showing until (or if) it loads (kit/unlocks.js marks `.has-img`). */
export const helperFace = (h) => `<span class="sw-emoji">${h.icon}</span><img class="sw-img" data-uimg src="${h.img}" alt="" decoding="async">`;

export const helperById = (id) => HELPERS.find((h) => h.id === id) ?? HELPERS[0];

/** Open when starter or requisite stage reaches required stars (`starsOfId(stageId)`). */
export const helperOpen = (h, starsOfId) => !h.opens || (starsOfId(h.opens.stage) ?? 0) >= h.opens.stars;
