// 3D card backs in Saints Match (apps/match): the first 4 are open from the start, the other 17 are earned with gentle goals
// (two open by themselves in their season). Each new one is drawn in card-backs.js and shaded by its `fx` there.
// Pure data + helpers (no DOM): used by app.js, race.js, card3d.js, and test/designs.test.js.

import { christmasSeason, easterSeason } from "./season.js";
import { backTileUrl } from "./card-backs.js";

export const CARD_DESIGNS = [
  {
    id: "classic",
    name: "Classic",
    short: "Classic",
    icon: "🃏", swatch: "linear-gradient(145deg, #1d3a6e, #12264a 60%, #d4a637)",
    blurb: "Navy and gold cards, flat and timeless.",
    say: "Classic navy and gold cards!",
  },
  {
    id: "holo",
    name: "Holographic",
    short: "Holo",
    icon: "🌈", swatch: "linear-gradient(135deg, #ff9ad5, #9ad7ff 45%, #b6ffb0 75%, #ffe27a)",
    blurb: "Rainbow shimmer with a gentle 3D tilt.",
    say: "Holographic cards! Watch the rainbow shine as they turn.",
  },
  {
    id: "silver",
    name: "Silver Foil",
    short: "Silver",
    icon: "🥈", swatch: "linear-gradient(135deg, #f4f6f8, #aeb6c0 55%, #e9edf1)",
    blurb: "Brushed silver foil with an embossed 3D cross.",
    say: "Silver Foil cards! Brushed silver shine on every card.",
  },
  {
    id: "glass",
    name: "Stained Glass",
    short: "Glass",
    icon: "💎", swatch: "linear-gradient(135deg, #c8262f, #2e5fa8 40%, #e3b341 70%, #2f8a4c)",
    blurb: "Cathedral stained glass glowing with warm light.",
    say: "Stained Glass cards! Glowing cathedral glass on every card.",
  },
  // ── earned (easiest first) ──
  {
    id: "dove", name: "Dove of Peace", short: "Dove", icon: "🕊️",
    swatch: "linear-gradient(160deg, #7cc4f4, #e4f4ff)",
    goal: { title: "First Flight", text: "Match 8 pairs", stat: "matches", target: 8 },
    blurb: "A white dove with an olive branch on a soft blue sky.",
    say: "Dove of Peace cards! A white dove on a sky of blue.",
  },
  {
    id: "fish", name: "Little Fish", short: "Fish", icon: "🐟",
    swatch: "linear-gradient(170deg, #22b2e6, #05437f)",
    goal: { title: "Little Fisher", text: "Match 25 pairs", stat: "matches", target: 25 },
    blurb: "The early Christians' fish, swimming in shimmering water.",
    say: "Little Fish cards! The fish swims in sparkling water.",
  },
  {
    id: "rose", name: "Little Flower", short: "Rose", icon: "🌹",
    swatch: "radial-gradient(circle at 50% 45%, #f9a0bf, #e0457b 60%, #f3a0bf)",
    goal: { title: "Petals Falling", text: "Clear 6 boards", stat: "boardsCleared", target: 6 },
    blurb: "A pink rose for St. Thérèse, the Little Flower.",
    say: "Little Flower cards! A pink rose on every card.",
  },
  {
    id: "marian", name: "Marian Blue", short: "Mary", icon: "💙",
    swatch: "radial-gradient(circle at 50% 45%, #4c8be6, #173a86)",
    goal: { title: "Blue Mantle", text: "Match 60 pairs", stat: "matches", target: 60 },
    blurb: "Deep blue with a golden M and a ring of twinkling stars.",
    say: "Marian Blue cards! A golden M and twelve little stars.",
  },
  {
    id: "christmas", name: "Christmas Star", short: "Christmas", icon: "🎄", season: christmasSeason,
    swatch: "radial-gradient(circle at 50% 45%, #2c8a56, #0b3520)",
    goal: { title: "Bright Star", text: "Match 120 pairs", stat: "matches", target: 120 },
    blurb: "A green wreath, a golden star and soft snow. Open to everyone December 6 to January 6.",
    say: "Christmas Star cards! A golden star in a green wreath.",
  },
  {
    id: "nightstar", name: "Guiding Star", short: "Star", icon: "🌟",
    swatch: "linear-gradient(170deg, #090e33, #1c2f7c 60%, #3a64a8)",
    goal: { title: "Follow the Star", text: "Make 6 Sharp Eye wind-swap matches", stat: "sharpEyes", target: 6 },
    blurb: "A night sky with one great star that twinkles over the hill.",
    say: "Guiding Star cards! Follow the twinkling star.",
  },
  {
    id: "heart", name: "Sacred Heart", short: "Heart", icon: "❤️",
    swatch: "radial-gradient(circle at 50% 45%, #c42a38, #650d19)",
    goal: { title: "Brave Heart", text: "Make 10 Feast Rush matches", stat: "rushMatches", target: 10 },
    blurb: "A burning heart with golden rays on deep red.",
    say: "Sacred Heart cards! Golden rays shine from the heart.",
  },
  {
    id: "maryheart", name: "Immaculate Heart of Mary", short: "Mary's Heart", icon: "💗",
    swatch: "radial-gradient(circle at 50% 45%, #4f93ec, #143786)",
    goal: { title: "Heart Like Mary's", text: "Make 30 Feast Rush matches", stat: "rushMatches", target: 30 },
    blurb: "Mary's heart ringed with roses and pierced by a sword, on blue with golden rays.",
    say: "Immaculate Heart cards! Roses round Mary's heart, with golden rays.",
  },
  {
    id: "chirho", name: "Chi-Rho", short: "Chi-Rho", icon: "✝️",
    swatch: "radial-gradient(circle at 50% 45%, #8b49cc, #2f1259)",
    goal: { title: "Early Church", text: "Earn 2★ on Early Church", stage: "early", stars: 2 },
    blurb: "The first two letters of Christ's name, in gold on royal purple.",
    say: "Chi-Rho cards! Gold letters on royal purple.",
  },
  {
    id: "easter", name: "Easter Lily", short: "Easter", icon: "🌷", season: easterSeason,
    swatch: "radial-gradient(circle at 50% 45%, #ffeaa4, #b49be0)",
    goal: { title: "Spring Cleaner", text: "Clear 20 boards", stat: "boardsCleared", target: 20 },
    blurb: "A white lily at sunrise. Open to everyone from Easter to Pentecost.",
    say: "Easter Lily cards! A white lily at sunrise.",
  },
  {
    id: "mosaic", name: "Gold Mosaic", short: "Mosaic", icon: "👑",
    swatch: "linear-gradient(145deg, #f4cd5a, #1f4592 50%, #e2ab2f)",
    goal: { title: "Golden Tiles", text: "Earn 2★ on Eastern Church", stage: "eastern", stars: 2 },
    blurb: "Hundreds of tiny gold tiles, each one catching the light.",
    say: "Gold Mosaic cards! Little gold tiles that glint.",
  },
  {
    id: "candle", name: "Candlelight", short: "Candle", icon: "🕯️",
    swatch: "radial-gradient(circle at 50% 40%, #ff9d3e, #7a3d12 55%, #160b07)",
    goal: { title: "Light a Candle", text: "Match 400 pairs", stat: "matches", target: 400 },
    blurb: "A candle glowing in the dark, its light flickering.",
    say: "Candlelight cards! The little flame flickers.",
  },
  {
    id: "ihs", name: "Golden Sun", short: "Sun", icon: "☀️",
    swatch: "radial-gradient(circle at 50% 50%, #7d1d2e 30%, #ffe27a 32%, #f0b43a)",
    goal: { title: "Name Above All", text: "Clear 40 boards", stat: "boardsCleared", target: 40 },
    blurb: "A sunburst of gold foil with the holy name, IHS.",
    say: "Golden Sun cards! Shining gold rays and the holy name.",
  },
  {
    id: "fleur", name: "Fleur-de-lis", short: "Lily", icon: "⚜️",
    swatch: "radial-gradient(circle at 50% 45%, #243f94 30%, #f8f1dc 32%, #eadcb4)",
    goal: { title: "Royal Lily", text: "Match 200 pairs", stat: "matches", target: 200 },
    blurb: "A royal blue lily on cream, with little gold lilies all round.",
    say: "Fleur-de-lis cards! A royal blue lily, the lily of Mary.",
  },
  {
    id: "jerusalem", name: "Jerusalem Cross", short: "Pilgrim", icon: "✠",
    swatch: "linear-gradient(145deg, #fcf8ec, #e9dcba 60%, #c0282f)",
    goal: { title: "Pilgrim's Cross", text: "Earn 2★ on Western Church", stage: "western", stars: 2 },
    blurb: "The pilgrim's cross: one big red cross and four little ones, edged in gold.",
    say: "Jerusalem Cross cards! One big cross and four little ones.",
  },
  {
    id: "keys", name: "St. Peter's Keys", short: "Keys", icon: "🔑",
    swatch: "radial-gradient(circle at 50% 45%, #17909a, #06303a)",
    goal: { title: "Keys of the Kingdom", text: "Earn 3★ on The Apostles", stage: "apostles", stars: 3 },
    blurb: "A gold key and a silver key, crossed on deep teal.",
    say: "St. Peter's Keys cards! A gold key and a silver key.",
  },
  {
    id: "lamb", name: "Lamb with Banner", short: "Lamb", icon: "🐑",
    swatch: "linear-gradient(170deg, #ffe9b8, #ffc9a0 60%, #6bb36a)",
    goal: { title: "Lamb of God", text: "Clear 80 boards", stat: "boardsCleared", target: 80 },
    blurb: "The Lamb of God with his banner of victory, his halo twinkling.",
    say: "Lamb with Banner cards! The Lamb of God, with his twinkling halo.",
  },
];

export const designById = (id) => CARD_DESIGNS.find((d) => d.id === id) ?? CARD_DESIGNS[0];

/** True for a card back that is open from the start (the 4 first ones). The rest are earned: see `designItems()` and the kit's `isItemOpen`. */
export function designOpen(design) {
  return Boolean(design) && !design.goal;
}

/** The card backs as unlock-kit items (kit/unlocks.js): one compact row on the home and finish screens, a grid when it opens.
 * The first 4 are starters; the others have a `goal` (and the two seasonal ones a `season`). Each has a small picture of the real back in a browser. */
export const designItems = () => CARD_DESIGNS.map((d) => {
  const img = backTileUrl(d.id);
  return { id: d.id, category: "design", name: d.name, short: d.short, icon: d.icon, swatch: d.swatch, starter: !d.goal, goal: d.goal, season: d.season, blurb: d.blurb, say: d.say, ...(img ? { img } : {}) };
});
