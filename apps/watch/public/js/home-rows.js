// The home page's rows. His kids swipe the rows and pick a video themselves; they hardly ever open a course (his note,
// Dec 23, 2026). So the rows that play on one tap come first, and the Lessons row goes on through every lesson.

/** The rows on the home page, top to bottom: tap-and-play first, then the ones you click into. */
export const HOME_ROWS = ["lessons", "saints", "history", "songs", "hymns", "courses", "albums", "classic"];

/** The lessons with the courses taking turns (each in the order the lessons are given), so the row isn't one color for a long stretch. */
export function mixCourses(lessons, courses) {
  const home = new Map();
  for (const c of courses) for (const id of c.items ?? []) if (!home.has(id)) home.set(id, c.id);
  const piles = new Map();
  for (const l of lessons) { const k = home.get(l.id) ?? ""; if (!piles.has(k)) piles.set(k, []); piles.get(k).push(l); }
  return takeTurns([...piles.values()]);
}

/** One from each list in turn, until all are used. */
export function takeTurns(lists) {
  const out = [], most = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < most; i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
}

/** Advent and "Christmas is coming" in one row: turn by turn, nothing twice. Items need an `id`. */
export function oneRow(season, coming) {
  const seen = new Set();
  return takeTurns([season, coming]).filter((x) => !seen.has(x.id) && seen.add(x.id));
}

/** The season's box ("It's Advent!") on the home page. Advent's comes down at midnight as December 24 begins (his word, Dec 24, 2026);
 *  the Christmas box goes up on the 25th. day: a Date (its local day) or "YYYY-MM-DD". */
export function showSeasonBox(seasonId, day) {
  if (seasonId === "ordinary") return false;
  const md = day instanceof Date ? `${day.getMonth() + 1}-${day.getDate()}` : String(day).slice(5);
  return !(seasonId === "advent" && md === "12-24");
}
