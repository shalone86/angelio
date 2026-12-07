// Unlockable 3D card designs in Saints Match (apps/match): earned by mastering stages, never bought.
// Pure data + unlock helpers (no DOM): used by app.js, race.js, card3d.js, and test/designs.test.js.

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
    opens: { anyStars: 3 },
    req: "Get 3★ on any stage to open Holographic cards.",
    blurb: "Rainbow shimmer with a gentle 3D tilt.",
    say: "Holographic cards! Watch the rainbow shine as they turn.",
  },
  {
    id: "silver",
    name: "Silver Foil",
    short: "Silver",
    icon: "🥈",
    opens: { allMainStars: 2 },
    req: "Get 2★ on all six stages to open Silver Foil cards.",
    blurb: "Brushed silver foil with an embossed 3D cross.",
    say: "Silver Foil cards! Brushed silver shine on every card.",
  },
  {
    id: "glass",
    name: "Stained Glass",
    short: "Glass",
    icon: "💎",
    opens: { allMainStars: 3 },
    req: "Get 3★ on all six stages to open Stained Glass cards.",
    blurb: "Cathedral stained glass glowing with warm light.",
    say: "Stained Glass cards! Glowing cathedral glass on every card.",
  },
];

export const designById = (id) => CARD_DESIGNS.find((d) => d.id === id) ?? CARD_DESIGNS[0];

/** True when `design` is unlocked given `starsById(stageId)` across `mainStageIds` (the 6 main stages). */
export function designOpen(design, starsById, mainStageIds) {
  if (!design?.opens) return true;
  if (design.opens.anyStars != null) {
    return mainStageIds.some((id) => (starsById(id) ?? 0) >= design.opens.anyStars);
  }
  if (design.opens.allMainStars != null) {
    return mainStageIds.every((id) => (starsById(id) ?? 0) >= design.opens.allMainStars);
  }
  return false;
}
