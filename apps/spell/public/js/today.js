// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn, starsIn, stageEntry } from "./kit/today.js";
import { LEVELS } from "./spelling.js";

/** This app's stages for a grade label, in order: [{ id, title, intro?, about? }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("spell", grade);
  if (g == null) return [];
  // 4th and 5th grade levels carry their own plain-words line for the hub's skill search (about)
  return LEVELS.filter((s) => s.grade === g).map((s) => ({ ...stageEntry(s), ...(s.about ? { about: s.about } : {}) }));
}
/** Has the kid finished this stage? Reads this app's own save ("spelling:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
/** Best stars on this stage, 0 to 3 (0 = not done yet). Stars are saved by the kit's store: levels[id].stars. */
export const starsOf = (saved, id) => starsIn(saved, id);
