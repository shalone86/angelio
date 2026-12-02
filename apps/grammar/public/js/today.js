// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn, starsIn, stageEntry } from "./kit/today.js";
import { STAGES } from "./grammar.js";

/** This app's stages for a grade label, in order: [{ id, title }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("grammar", grade);
  if (g == null) return [];
  return STAGES.filter((s) => s.world === g).map((s) => stageEntry(s, /montessori-colors$/.test(s.id)));
}
/** Has the kid finished this stage? Reads this app's own save ("grammar:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
/** Best stars on this stage, 0 to 3 (0 = not done yet). Stars are saved by the kit's store: levels[id].stars. */
export const starsOf = (saved, id) => starsIn(saved, id);
