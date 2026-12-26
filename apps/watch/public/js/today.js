// Today's Lesson, the Catechism card (angelio.org/today/; Shalone's pick, Dec 24, 2026: "Build the third card"): one 3D
// lesson a day. The hub loads this by URL, like every app's js/today.js, but these lessons have no grades: the picking rules
// are here, not in kit/today.js. The lessons are read from the live library (the Studio's), so a new one shows up by itself.
//
// Which lesson (pickToday):
//  1. in Advent, Christmas, Lent, Holy Week and Easter: that season's lessons the kid hasn't watched this year, in the season's
//     own order (season.js, the same lessons as the season shelf; the Studio's season boxes decide). They come back every year;
//  2. else the next lesson not watched yet, in the order of the four main courses (COURSES);
//  3. all watched: the one watched longest ago.
// A lesson opened from the card is done when it was watched through with its questions (whatsLeft); skipping isn't enough.
// "Watched" is Watch & Sing's own ✓ (settings.watched[id], the time). Stars don't matter here.
// Only 3D click-along lessons are offered: an older video doesn't say whether it was watched through.
import { starsIn } from "./kit/today.js";
import { sawIt } from "./party.js";
import { SEASONS, matchesSeason, seasonOn, seasonsOf, storyOrder } from "./season.js";

/**
 * A 3D lesson's stars, from the lesson page's message { mode, total, right }. Playing along: 3, 2 or 1, like any quiz.
 * Just watching (his rule, Dec 26, 2026): never 3. Passing the quiz at the end (two of every three right the first time)
 * is 2 stars; a quiz skipped or not passed is 1.
 */
export function lessonStars(end) {
  const total = Math.max(0, end?.total | 0), right = Math.min(total, Math.max(0, end?.right | 0));
  if (end?.mode === "watch") return total > 0 && right * 3 >= total * 2 ? 2 : 1;
  return starsFor(total - right);
}
const starsFor = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1); // the kit's rule (kit/ui.js; that file needs a page)

/** The whole Catechism in order, by course. */
export const COURSES = ["believe", "celebrate", "live", "pray"];
/** The lesson builder also offers the seasons' courses. */
export const BUILDER_COURSES = [...COURSES, "advent-christmas", "lent-easter"];
/** A season's lesson watched longer ago than this belongs to last year's season: it is due again. */
export const SEASON_AGAIN = 200 * 864e5;

let lib = { courses: [], lessons: [] }, byId = new Map(), loading = null;
/** Use this library (ready() loads the live one; tests give their own). */
export function useLibrary(j) {
  lib = { courses: j?.courses ?? [], lessons: (j?.lessons ?? []).filter((l) => l && !l.hidden && l.lesson3d && /^[\w-]+$/.test(l.id) && typeof l.title === "string") };
  byId = new Map(lib.lessons.map((l) => [l.id, l]));
}
/** Load the library once. A failed load throws and is tried again the next time. */
export const ready = () => (loading ??= fetch(new URL("../data/library.json", import.meta.url), { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no library")))).then(useLibrary).catch((e) => { loading = null; throw e; }));

const inCourses = (ids) => [...new Set(ids.flatMap((c) => lib.courses.find((x) => x.id === c)?.items ?? []))].map((id) => byId.get(id)).filter(Boolean);
const entry = (l) => ({ id: l.id, title: l.title });

/** The courses the lesson builder shows: [{ id, title, emoji }]. */
export const groups = () => BUILDER_COURSES.map((id) => lib.courses.find((c) => c.id === id)).filter((c) => c && inCourses([c.id]).length).map(({ id, title, emoji }) => ({ id, title, emoji }));
/** A course's lessons, in order: [{ id, title }]. (For a grade there are none: these lessons are for everyone.) */
export const stagesFor = (course) => (BUILDER_COURSES.includes(course) ? inCourses([course]).map(entry) : []);
/** Is this lesson still in the library? (He can hide one in the Studio while it's on a kid's plan.) */
export const has = (id) => byId.has(id);

const watchedAt = (saved, id) => Number(saved?.settings?.watched?.[id]) || 0;
export const isDone = (saved, id) => watchedAt(saved, id) > 0;
export const starsOf = (saved, id) => (isDone(saved, id) ? starsIn(saved, id) : 0);

/** A season's lessons in order: the courses' order, then the season's story order, its own lessons before its parent's (Holy Week before Lent's). */
export function seasonList(season) {
  if (!SEASONS[season] || season === "ordinary") return [];
  const all = [...new Set([...inCourses(lib.courses.map((c) => c.id)), ...lib.lessons])];
  const list = storyOrder(all.filter((l) => matchesSeason(l, season)), season);
  const own = (l) => seasonsOf(l).includes(season);
  return [...list.filter(own), ...list.filter((l) => !own(l))];
}

/** Today's lesson: [{ id, title, why }] (one, or none with no library). why.kind: "season" (with its label), "new" or "rewatch". */
export function pickToday(saved, date) {
  const [y, m, d] = date.split("-").map(Number), now = new Date(y, m - 1, d).getTime();
  const season = seasonOn(date);
  const due = seasonList(season.id).find((l) => now - watchedAt(saved, l.id) > SEASON_AGAIN);
  if (due) return [{ ...entry(due), why: { kind: "season", label: season.label } }];
  const main = inCourses(COURSES);
  const next = main.find((l) => !isDone(saved, l.id));
  if (next) return [{ ...entry(next), why: { kind: "new" } }];
  const oldest = [...main].sort((a, b) => watchedAt(saved, a.id) - watchedAt(saved, b.id))[0];
  return oldest ? [{ ...entry(oldest), why: { kind: "rewatch" } }] : [];
}

/** At the end of a lesson opened from the card: "watch" (they skipped some of it), "quiz" (they skipped the quiz at the end) or "" (done).
 *  end = the lesson page's message { seen: 0 to 1, total: questions asked (0 when the quiz was skipped) }; `quiz`: this lesson has
 *  one; `watched`: they already watched it all on this visit, with only the quiz left. */
export function whatsLeft(end, { quiz = true, watched = false } = {}) {
  if (!watched && !sawIt(end?.seen)) return "watch";
  return quiz && !((end?.total | 0) > 0) ? "quiz" : "";
}
