// Play together in Bell Tower: a co-op handbell choir. The bells of each part are split in two by pitch: Blue rings the lower
// bells (the left side of the window), Red the higher ones (the right side), and the hymn needs both. One score and one set of stars; each has their own
// ringer, streak and Feast Peal; Blue and Red also get their own hit counts. Pure (no DOM): play.js, app.js and tower.js use it,
// and test/pair.test.js plays pretend pairs through it.
import { FLOORS, floorById, isOpen } from "./floors.js";
import { newScore } from "./ring.js";

// Each player has their own ringer (their own rules for their own side), and the pair has ONE score and one set of stars:
//   per bell, for the side that rings it: timing window, points of a perfect, every note's worth, which bells glow ahead or show
//     faintly, soft ink, golden grace notes, the going-home bonus, Amen's worth;
//   per side: the streak and its multiplier (maxMult, multStep), the first-miss forgiveness, and the Feast Peal (feastAt, noFeast,
//     feastSeconds): Blue's streak is Blue's, Red's is Red's, and a Feast Peal doubles only the side that earned it;
//   shared, because the tower has one tempo: the speed of every hymn (the two ringers' factors multiplied, kept in a gentle range).
/** What changes for two: the bells ring a little slower and the timing windows are wider (a pair has two sets of eyes and
 * thumbs to coordinate), and the stars ask for a little less of the full score (tuned with pretend pairs in test/pair.test.js).
 * tempoMin/tempoMax: two slow (or two fast) ringers never make the hymns crawl or race. */
export const PAIR = { widen: 1.2, speed: 0.92, tempoMin: 0.8, tempoMax: 1.2, star2: 0.55, star3: 0.78 };
/** One player's rules for a round for two: their own ringer, with the pair's wider timing windows. */
export const pairSide = (r = {}) => ({ ...r, widen: (r.widen ?? 1) * PAIR.widen });
/** The speed of the hymns for two: the pair's gentler base times both ringers' factors (St. Gregory × St. Hildegard cancel out). */
export const pairTempo = (blue = {}, red = {}) => PAIR.speed * Math.min(PAIR.tempoMax, Math.max(PAIR.tempoMin, (blue.speedScale ?? 1) * (red.speedScale ?? 1)));
/** What planning the round needs (floors.js planRun's `ringer`): the shared tempo, and the golden notes planned for whoever wants most
 * (play.js then takes away the ones a side's ringer doesn't want: shapeGrace). */
export const pairPlan = ({ blue, red }) => ({ speedScale: pairTempo(blue, red), noGrace: !!(blue.noGrace && red.noGrace), graceMore: !!(blue.graceMore || red.graceMore) });

/** The pieces of a score that are one total for the pair, whoever rang the bell. */
const SHARED = ["score", "hits", "misses", "perfects", "notes", "par", "rung", "feasts", "graces", "amen", "homes", "people", "lastD"];
/**
 * The score of a round for two: one total (score, stars, counts, the last bell rung, for "going home") and, in `.sides`, each player's
 * own state (streak, forgiveness, Feast Peal, their ringer's rules in `.r`). Ring.js's hit, miss, grace and amen work on a side's
 * state, and what they count lands in the shared total. The stars ask for the pair's goals, whoever rings.
 * rings: { blue, red }: each player's ringer (pairSide already applied).
 */
export function pairScore(rings) {
  const total = newScore({ star2: PAIR.star2, star3: PAIR.star3 });
  const own = (r) => {
    const side = newScore(r);
    for (const k of SHARED) Object.defineProperty(side, k, { get: () => total[k], set: (v) => { total[k] = v; }, enumerable: true });
    return side;
  };
  total.sides = { blue: own(rings.blue), red: own(rings.red) };
  const both = (f) => ({ get: () => f(total.sides.blue, total.sides.red), enumerable: true });
  Object.defineProperties(total, { best: both((a, b) => Math.max(a.best, b.best)), streak: both((a, b) => Math.max(a.streak, b.streak)) });
  return total;
}
/** Every score state of a round: the two sides, or the one for solo. */
export const statesOf = (st) => (st.sides ? [st.sides.blue, st.sides.red] : [st]);

/**
 * The golden grace notes of a chart for two: each belongs to the side that rings its bell, and that side's ringer decides whether it
 * stays: St. Gregory's side has none; a side without "more golden notes" keeps about two of three of the ones planned for the
 * generous side (so each side gets what its own ringer's rules would give it alone). notes: chart.notes; owner(d) → "blue" | "red".
 */
export function shapeGrace(notes, owner, rings, more) {
  const seen = { blue: 0, red: 0 };
  return notes.filter((n) => {
    if (!n.grace) return true;
    const side = owner(n.d), r = rings[side] ?? {};
    if (r.noGrace) return false;
    if (more && !r.graceMore && ++seen[side] % 3 === 0) return false;
    return true;
  });
}

/** The floors a pair can ring: the Eastern Belfry is one big bell, the wooden board and the choir's pads, so it stays solo
 * (there is no way to share one bell between two ringers; it has nothing to do with which ringers they are). */
export const PAIR_SKIP = ["eastern"];
export const pairFloors = () => FLOORS.filter((f) => !PAIR_SKIP.includes(f.id));
/** Is this floor open for the pair? (They need the same stars on the floor before it, like solo.) `starsOf(floor)` → stars. */
export const pairOpen = (floor, starsOf) => isOpen(FLOORS.indexOf(floor), starsOf);
export const pairNeeds = (floor) => `Get two stars on ${floorById(floor.after).name} to open ${floor.name}.`;

/**
 * Split a part's bells between the two ringers: the lower bells are Blue's, the higher ones Red's. The cut falls between two
 * neighbouring bells where the notes of the part are shared out most evenly, so both always have plenty to ring.
 * bells: the bell numbers hung; notes: [{ d }] everything that will be rung (any order, rests/null ignored).
 * → { blue: [d…], red: [d…], owner(d) → "blue" | "red", map: Map(d → side) }
 */
export function splitBells(bells, notes = []) {
  const sorted = [...new Set(bells)].sort((a, b) => a - b);
  const n = sorted.length;
  const count = (d) => notes.reduce((t, x) => t + (x.d === d ? 1 : 0), 0);
  const per = sorted.map(count), total = per.reduce((a, b) => a + b, 0);
  let cut = Math.ceil(n / 2), best = Infinity;
  if (n > 1 && total > 0) {
    let low = 0;
    for (let c = 1; c < n; c++) {
      low += per[c - 1];
      const diff = Math.abs(low - (total - low)) + Math.abs(c - n / 2) * 0.01; // the middle wins a tie
      if (low > 0 && total - low > 0 && diff < best) { best = diff; cut = c; }
    }
  }
  const blue = sorted.slice(0, cut), red = sorted.slice(cut);
  const map = new Map([...blue.map((d) => [d, "blue"]), ...red.map((d) => [d, "red"])]);
  return { blue, red, map, owner: (d) => map.get(d) ?? (n && d < sorted[0] ? "blue" : "red") };
}

/** Every note a part will ring, for splitting its bells: a timed part's notes, a follow part's phrases. */
export const partNotes = (part) => part.notes ?? (part.phrases ?? []).flat();
