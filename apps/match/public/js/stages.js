// Stages in Saints Match (apps/match): six 90-second stages plus the endless All Saints Rush.
// Pure data + progression rules: used by match.js, app.js and test/match.test.js.

export const STAGES = [
  {
    id: "apostles", name: "The Apostles", icon: "🔑", progress: "match-apostles",
    length: 90, open: true, star2: 120, star3: 320,
    blurb: "Start with Peter, Paul, and the Apostles! Quick peek, then match faces and their signs.",
    rule: "Wave 1 matches faces, then their special signs join in!",
  },
  {
    id: "early", name: "Early Church", icon: "🕊️", progress: "match-early",
    length: 90, after: "apostles", star2: 130, star3: 350,
    blurb: "Brave bishops and women of the early Church: faces first, then signs and Golden Halos!",
    rule: "Match Early Church saints and their signs — steady boards with no wind swaps!",
  },
  {
    id: "eastern", name: "Eastern Church", icon: "☦️", progress: "match-eastern",
    length: 90, after: "early", star2: 140, star3: 380,
    blurb: "Saints of the Byzantine and Eastern Churches: Chrysostom, Nicholas, Olga, and friends.",
    rule: "Symbols mix in right from Wave 1, plus Golden Halo Feast Rush!",
  },
  {
    id: "western", name: "Western Church", icon: "🌿", progress: "match-western",
    length: 90, after: "eastern", star2: 150, star3: 410,
    blurb: "Francis, Clare, Benedict, Patrick, Joan, and Catherine. Build fast combos!",
    rule: "Saints and symbols from Wave 1, with gentle wind swaps on later waves!",
  },
  {
    id: "modern", name: "Modern Saints", icon: "🌹", progress: "match-modern",
    length: 90, after: "western", star2: 155, star3: 440,
    blurb: "Carlo, Thérèse, John Paul, Mother Teresa, Kolbe, and Bakhita.",
    rule: "Modern heroes! Spot the swapped cards for Sharp Eye points!",
  },
  {
    id: "patrons", name: "Patron Saints", icon: "🌟", progress: "match-patrons",
    length: 90, after: "modern", star2: 165, star3: 480,
    blurb: "Every pair matches a saint straight to their patron sign!",
    rule: "Every single pair is Saint to Sign — match fast for Feast Rush!",
  },
  {
    id: "rush", name: "All Saints Rush", icon: "🔥", progress: "match-rush",
    endless: true, startTime: 40, maxTime: 45, after: "apostles", star2: 350, star3: 1000,
    blurb: "Endless mode! Every match adds seconds as all 36 saints mix onto bigger boards.",
    rule: "Beat the clock! Every match adds seconds and boards grow to 8 pairs!",
  },
];

export const stageById = (id) => STAGES.find((s) => s.id === id) ?? STAGES[0];

/** Open when the prerequisite stage (`after`, or previous stage) has 2+ stars. */
export function isOpen(index, starsOf) {
  const st = STAGES[index];
  if (!st || st.open) return true;
  const req = st.after ? stageById(st.after) : STAGES[index - 1];
  return (starsOf(req) ?? 0) >= 2;
}

/** Board configuration for a given stage + 1-based wave number. */
export function waveConfig(stage, wave) {
  if (stage.endless) {
    const pairs = wave === 1 ? 4 : wave <= 3 ? 6 : 8;
    const symbolPairs = wave === 1 ? 1 : wave <= 3 ? Math.min(6, wave * 2) : Math.min(8, 4 + (wave - 3));
    const swapEvery = wave === 1 ? 0 : wave <= 3 ? 12 - wave : Math.max(6.0, 10 - (wave - 3) * 0.6);
    return { pairs, symbolPairs, golden: true, swapEvery };
  }
  switch (stage.id) {
    case "apostles":
      return {
        pairs: wave <= 2 ? 4 : 6,
        symbolPairs: wave === 1 ? 0 : wave === 2 ? 2 : Math.min(6, (wave - 1) * 2),
        golden: wave >= 2,
        swapEvery: 0,
      };
    case "early":
      return {
        pairs: wave <= 2 ? 4 : 6,
        symbolPairs: wave === 1 ? 0 : wave === 2 ? 2 : Math.min(6, (wave - 1) * 2),
        golden: true,
        swapEvery: 0,
      };
    case "eastern":
      return {
        pairs: wave === 1 ? 4 : 6,
        symbolPairs: Math.min(6, wave * 2),
        golden: true,
        swapEvery: wave === 1 ? 0 : wave === 2 ? 16 : 14,
      };
    case "western":
      return {
        pairs: wave === 1 ? 4 : 6,
        symbolPairs: wave === 1 ? 2 : 6,
        golden: true,
        swapEvery: wave === 1 ? 0 : wave === 2 ? 14 : 12,
      };
    case "modern":
      return {
        pairs: 6,
        symbolPairs: wave === 1 ? 3 : 6,
        golden: true,
        swapEvery: wave === 1 ? 0 : wave === 2 ? 12 : 10,
      };
    case "patrons":
    default:
      return {
        pairs: 6,
        symbolPairs: 6,
        golden: true,
        swapEvery: wave === 1 ? 12 : 9.5,
      };
  }
}

/** "Meet the six" before a stage: only while it has under 2 stars, and never for Today's Challenge or the endless Rush
 * (Rush mixes all 36 saints). */
export const meetTheSix = (stage, { daily = false, stars = 0 } = {}) => !daily && !stage.endless && (stars ?? 0) < 2;
