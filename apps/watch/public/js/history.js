// History: a section of its own on Watch & Sing's home, like the Saints (his ask, Dec 26, 2026), and the order lessons are learned in
// ("like how the catechism has it"). Pure functions, tested in test/history.test.js.

export const HISTORY = { emoji: "🏰", title: "History", blurb: "The story of the Church, from the Apostles to today." };

/** The history courses, oldest first. */
export const HISTORY_COURSES = ["early-church", "middle-ages", "missions-and-reform", "modern"];
export const isHistoryCourse = (c) => HISTORY_COURSES.includes(c?.id);

/** The order the courses are learned in: the four parts of the catechism (what we believe, celebrate, live and pray), then the two great seasons, then holy art. */
export const LEARNING = ["believe", "celebrate", "live", "pray", "advent-christmas", "lent-easter", "icons"];

/** The two season courses go through the Church's year, not in the order the videos were made. A lesson not named here keeps its place at the end. */
export const YEAR = {
  "advent-christmas": ["what-is-advent-3d", "what-is-philips-fast-3d", "what-is-a-jesse-tree-3d", "who-is-saint-nicholas-3d", "what-is-the-christmas-vigil-3d", "what-is-midnight-mass-3d", "what-is-christmas-3d", "is-christmas-really-jesus-birthday-3d", "the-days-after-christmas-3d", "how-we-celebrate-three-kings-day-3d", "what-is-epiphany-3d", "what-is-theophany-3d"],
  "lent-easter": ["what-is-ash-wednesday-3d", "clean-monday-and-great-lent-3d", "what-is-lent-3d", "what-is-holy-week-3d", "what-is-the-easter-vigil-3d", "what-is-easter-3d", "is-easter-pagan-3d", "is-halloween-pagan-3d"],
};
/** The library with those courses' lessons in the year's order. */
export function inYearOrder(lib) {
  const at = (y, id) => { const i = y.indexOf(id); return i < 0 ? y.length : i; };
  return { ...lib, courses: (lib.courses ?? []).map((c) => YEAR[c.id] ? { ...c, items: [...c.items].sort((a, b) => at(YEAR[c.id], a) - at(YEAR[c.id], b)) } : c) };
}

/** The courses in learning order; a course that is in no list yet comes after, as the library has it, then the history ones. */
export function learningOrder(courses) {
  const rank = (c) => { const i = LEARNING.indexOf(c.id), h = HISTORY_COURSES.indexOf(c.id); return i >= 0 ? i : h >= 0 ? 1000 + h : 500; };
  return [...(courses ?? [])].sort((a, b) => rank(a) - rank(b));
}

const withLessons = (courses, lessons) => { const byId = new Map(lessons.map((l) => [l.id, l])); return courses.map((course) => ({ course, lessons: (course.items ?? []).map((id) => byId.get(id)).filter(Boolean) })).filter((g) => g.lessons.length); };

/** The history courses that have a lesson, oldest first: [{ course, lessons }]. */
export const historyGroups = (lib) => withLessons(learningOrder((lib.courses ?? []).filter(isHistoryCourse)), lib.lessons ?? []);
/** The lessons told in the History section: the Lessons shelf leaves them out, so nothing is on the page twice. */
export const historyIds = (lib) => new Set(historyGroups(lib).flatMap((g) => g.lessons.map((l) => l.id)));

/** Every one of these lessons once, course by course in learning order: [{ course, lessons }]. Lessons in no course come last (`course: null`). */
export function lessonGroups(lessons, courses) {
  const seen = new Set(), groups = withLessons(learningOrder(courses), lessons).map((g) => ({ ...g, lessons: g.lessons.filter((l) => !seen.has(l.id) && seen.add(l.id)) })).filter((g) => g.lessons.length);
  const loose = lessons.filter((l) => !seen.has(l.id));
  return loose.length ? [...groups, { course: null, lessons: loose }] : groups;
}
