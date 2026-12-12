// 3D card designs in Saints Match (apps/match): all 4 styles open right away so kids can pick their favorite deck.
// Pure data + helpers (no DOM): used by app.js, race.js, card3d.js, and test/designs.test.js.

export const CARD_DESIGNS = [
  {
    id: "classic",
    name: "Classic",
    short: "Classic",
    icon: "🃏",
    blurb: "Navy and gold cards, flat and timeless.",
    say: "Classic navy and gold cards!",
  },
  {
    id: "holo",
    name: "Holographic",
    short: "Holo",
    icon: "🌈",
    blurb: "Rainbow shimmer with a gentle 3D tilt.",
    say: "Holographic cards! Watch the rainbow shine as they turn.",
  },
  {
    id: "silver",
    name: "Silver Foil",
    short: "Silver",
    icon: "🥈",
    blurb: "Brushed silver foil with an embossed 3D cross.",
    say: "Silver Foil cards! Brushed silver shine on every card.",
  },
  {
    id: "glass",
    name: "Stained Glass",
    short: "Glass",
    icon: "💎",
    blurb: "Cathedral stained glass glowing with warm light.",
    say: "Stained Glass cards! Glowing cathedral glass on every card.",
  },
];

export const designById = (id) => CARD_DESIGNS.find((d) => d.id === id) ?? CARD_DESIGNS[0];

/** All card styles are open for kids to pick anytime (keeps signature compatible). */
export function designOpen(design) {
  return Boolean(design);
}
