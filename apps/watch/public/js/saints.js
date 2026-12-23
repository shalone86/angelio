// The Saints: a section of their own on Watch & Sing's home (his ask, Dec 23, 2026). Each story group ("Friends of Jesus", then the
// martyrs, the monks…) is a course whose id starts with "saints-" and whose title starts with "Saints:". A new group shows up here by
// itself, and its card stays off the Courses shelf. Pure functions, tested in test/saints.test.js.

export const SAINTS = { emoji: "🌟", title: "Saints", blurb: "Meet the friends of God. Watch their life stories!" };

export const isSaintsCourse = (c) => /^saints-/.test(c?.id ?? "");

/** "Saints: Friends of Jesus" is just "Friends of Jesus" where the page already says Saints. */
export const groupTitle = (c) => String(c?.title ?? "").replace(/^saints:\s*/i, "");

/** The story groups that have a lesson, in the library's order: [{course, lessons}]. */
export function saintGroups(lib) {
  const byId = new Map((lib.lessons ?? []).map((l) => [l.id, l]));
  return (lib.courses ?? []).filter(isSaintsCourse)
    .map((course) => ({ course, lessons: (course.items ?? []).map((id) => byId.get(id)).filter(Boolean) }))
    .filter((g) => g.lessons.length);
}

/** The lessons told in the Saints section: the Lessons shelf leaves them out, so nothing is on the page twice. */
export const saintIds = (lib) => new Set(saintGroups(lib).flatMap((g) => g.lessons.map((l) => l.id)));
