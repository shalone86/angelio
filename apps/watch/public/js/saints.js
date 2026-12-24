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

/** The Saints page has three sections, each with about twelve saints and a dance party at its end (his words, Dec 24, 2026: "sections in the site so kids can get a dance
 *  party after 10 or 15 videos"). A section is a course made of its groups, so one story leads to the next all the way to the party (party.js, by the section's id). */
export const SECTIONS = [
  { id: "saints-friends-and-martyrs", title: "Friends and Martyrs", emoji: "🌟", groups: ["saints-friends-of-jesus", "saints-brave-martyrs"] },
  { id: "saints-teachers-and-knights", title: "Teachers and Knights", emoji: "🛡️", groups: ["saints-teachers-monks", "saints-knights-friars"] },
  { id: "saints-whole-world", title: "Saints of the Whole World", emoji: "🌍", groups: ["saints-of-the-world"] },
];

/** The sections that have a lesson: [{ id, title, emoji, items, lessons, groups }]. A group that is in no section yet is a section by itself. */
export function saintSections(lib) {
  const groups = saintGroups(lib), placed = new Set(SECTIONS.flatMap((s) => s.groups));
  return [...SECTIONS.map((s) => ({ ...s, groups: s.groups.map((id) => groups.find((g) => g.course.id === id)).filter(Boolean) })),
    ...groups.filter((g) => !placed.has(g.course.id)).map((g) => ({ id: g.course.id, title: groupTitle(g.course), emoji: g.course.emoji ?? SAINTS.emoji, groups: [g] }))]
    .map((s) => { const lessons = s.groups.flatMap((g) => g.lessons); return { ...s, lessons, items: lessons.map((l) => l.id) }; })
    .filter((s) => s.lessons.length);
}
/** The section with this id, or the one a story group is part of (an older link to the group leads on to the same party). */
export const saintSection = (lib, id) => saintSections(lib).find((s) => s.id === id || s.groups.some((g) => g.course.id === id));

/** The lessons told in the Saints section: the Lessons shelf leaves them out, so nothing is on the page twice. */
export const saintIds = (lib) => new Set(saintGroups(lib).flatMap((g) => g.lessons.map((l) => l.id)));
