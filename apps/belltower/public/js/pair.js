// Play together in Bell Tower: a co-op handbell choir. The bells of each part are split in two by pitch: Blue rings the lower
// bells (the left side of the window), Red the higher ones (the right side), and the hymn needs both. One score, one streak,
// one set of stars; Blue and Red only get their own hit counts. Pure (no DOM): play.js, app.js and tower.js use it,
// and test/pair.test.js plays pretend pairs through it.
import { FLOORS, floorById, isOpen } from "./floors.js";

/** What changes for two: the bells ring a little slower and the timing windows are wider (a pair has two sets of eyes and
 * thumbs to coordinate), and the stars ask for a little less of the full score (tuned with pretend pairs in test/pair.test.js). */
export const PAIR = { widen: 1.2, speed: 0.92, star2: 0.55, star3: 0.78 };
/** The ringer for a round for two: the one they picked, with the pair's gentler timing and star goals. */
export const pairRinger = (r = {}) => ({ ...r, widen: (r.widen ?? 1) * PAIR.widen, speedScale: (r.speedScale ?? 1) * PAIR.speed, star2: PAIR.star2, star3: PAIR.star3 });

/** The floors a pair can ring: the Eastern Belfry is one big bell, the wooden board and the choir's pads, so it stays solo. */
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
