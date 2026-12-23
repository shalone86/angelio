// The party at the end of a course (his ask, Dec 23, 2026): when every lesson of the course has been watched, the course's host and
// friends celebrate, for as long as the child likes. The parties are made in the workshop (workshop/courses/*/party) and come with the
// app: party/<course>.json and .jpg, from tools/party-files.mjs. Pure functions, tested in test/party.test.js.

/** By the course's id in the library. `sticker`: won only here, so it is in no app's sticker pool (tools/vox-stickers.mjs PARTY_STICKERS). */
export const PARTIES = {
  pray: { title: "The How We Pray Party", where: "Sister's garden", sticker: "vox:party-pray" },
  believe: { title: "The What We Believe Party", where: "the church square", sticker: "vox:party-believe" },
  live: { title: "The How We Live Party", where: "the friary garden", sticker: "vox:party-live" },
  celebrate: { title: "The How We Celebrate Party", where: "the family's yard", sticker: "vox:party-celebrate" },
};
export const partyFile = (id) => `party/${id}.json`;
export const partyPicture = (id) => `party/${id}.jpg`;
/** Where the save remembers it, like a finished level. A party once opened stays open, also when the course gets a new lesson later. */
export const partyLevel = (id) => `party-${id}`;

/** A lesson counts as watched when most of it was really played, not skipped (`seen`: 0 to 1, from the lesson page; an older page doesn't say). */
export const ENOUGH = 0.8;
export const sawIt = (seen) => !Number.isFinite(seen) || seen >= ENOUGH;

/** null for a course with no party, else { open, left: the lessons still to watch, total }. */
export function partyFor(course, { watched, been = false }) {
  if (!course || !Object.prototype.hasOwnProperty.call(PARTIES, course.id) || !course.items?.length) return null;
  const left = course.items.filter((id) => !watched(id));
  return { ...PARTIES[course.id], id: course.id, open: been || !left.length, left, total: course.items.length };
}
export const leftLine = (n) => n === 1 ? "Just 1 more lesson to watch!" : `${n} more lessons to watch.`;
