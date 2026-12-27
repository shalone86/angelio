// The party at the end of a course (his ask, Dec 23, 2026): when every lesson of the course has been watched, the course's host and
// friends celebrate, for as long as the child likes. The parties are made in the workshop (workshop/courses/*/party) and come with the
// app: party/<course>.json and .jpg, from tools/party-files.mjs. Pure functions, tested in test/party.test.js.

/** By the course's id in the library. `sticker`: won only here, so it is in no app's sticker pool (tools/vox-stickers.mjs PARTY_STICKERS). */
export const PARTIES = {
  pray: { title: "The How We Pray Party", where: "Sister's garden", sticker: "vox:party-pray" },
  believe: { title: "The What We Believe Party", where: "the church square", sticker: "vox:party-believe" },
  live: { title: "The How We Live Party", where: "the friary garden", sticker: "vox:party-live" },
  "advent-christmas": { title: "The Christmas Party", where: "the family's yard, in the snow", sticker: "vox:party-christmas" },   // How We Celebrate became three courses (his word, Dec 23, 2026)
  "early-church": { title: "The Early Church Party", where: "the harbor of Alexandria", sticker: "vox:party-early-church" },
  "middle-ages": { title: "The Middle Ages Party", where: "the green in front of the cathedral", sticker: "vox:party-middle-ages", lessons: 8 },   // `lessons`: no party before the course has that many (its last lesson may come a little after the party)
  "missions-and-reform": { title: "The Missions and Reform Party", where: "the square of a mission church", sticker: "vox:party-missions-and-reform", lessons: 5 },
  modern: { title: "The Modern Church Party", where: "a wide field at dusk, under star lanterns", sticker: "vox:party-modern", lessons: 6 },
  celebrate: { title: "The Sacraments and the Mass Party", where: "the family's yard", sticker: "vox:party-celebrate" },
  "lent-easter": { title: "The Easter Party", where: "the family's yard, on Easter morning", sticker: "vox:party-easter" },
  "saints-friends-and-martyrs": { title: "The Friends and Martyrs Party", where: "the garden of heaven", sticker: "vox:party-saints" },   // a section of the Saints page, two story groups (saints.js SECTIONS)
  "saints-teachers-and-knights": { title: "The Teachers and Knights Party", where: "the gates of heaven", sticker: "vox:party-knights", lessons: 12 },
  "saints-whole-world": { title: "The Whole World Party", where: "the tree of life", sticker: "vox:party-world", lessons: 12 },
};
export const partyFile = (id) => `party/${id}.json`;
export const partyPicture = (id) => `party/${id}.jpg`;
/** Where the save remembers it, like a finished level. A party once opened stays open, also when the course gets a new lesson later. */
export const partyLevel = (id) => `party-${id}`;

/** A lesson counts as watched when most of it was really played, not skipped (`seen`: 0 to 1, from the lesson page; an older page doesn't say). */
export const ENOUGH = 0.8;
export const sawIt = (seen) => !Number.isFinite(seen) || seen >= ENOUGH;

/** How big the party is (his choice, Dec 23, 2026: "Grow with stars"): the stars the child has on every lesson of the course, 1 to 3. 1: the host, the class, music
 *  and cake; 2: more musicians, families and animals; 3: everybody, and a big surprise at the end. `best`: how big it has been, for it never gets smaller. */
export function partyStars(course, { watched, stars = () => 0, best = 0 }) {
  const seen = course.items.filter(watched), now = seen.length ? Math.min(...seen.map((id) => stars(id) || 1)) : 1;
  return Math.max(1, Math.min(3, Math.max(now, Number(best) || 0)));
}
/** The setting that remembers it (`best-…` settings keep the higher number when two devices are synced). */
export const partyBest = (id) => `best-party-${id}`;
export const GROW = { 1: "Get 2 stars on every lesson, and more friends and animals will come!", 2: "Get 3 stars on every lesson for a big surprise at the end!", 3: "Everybody is here! Watch for the big surprise at the end." };

/** How much of a song or video was really played, 0 to 1 (its `played` ranges): dragging the bar to the end isn't hearing it. */
export function heardPart(media) {
  const r = media?.played, len = media?.duration;
  if (!r || !(len > 0)) return 0;
  let sum = 0;
  for (let i = 0; i < r.length; i++) sum += r.end(i) - r.start(i);
  return Math.min(1, sum / len);
}

/** null for a course with no party, else { open, left: the lessons still to watch, total, stars: how big the party is }. */
export function partyFor(course, { watched, been = false, stars, best }) {
  if (!course || !Object.prototype.hasOwnProperty.call(PARTIES, course.id) || !course.items?.length || course.items.length < (PARTIES[course.id].lessons ?? 1)) return null;
  const left = course.items.filter((id) => !watched(id));
  return { ...PARTIES[course.id], id: course.id, open: been || !left.length, left, total: course.items.length, stars: partyStars(course, { watched, stars, best }) };
}
export const leftLine = (n) => n === 1 ? "Just 1 more lesson to watch!" : `${n} more lessons to watch.`;
