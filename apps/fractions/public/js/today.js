// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn } from "./kit/today.js";
import { STAGES } from "./fractions.js";

/** This app's stages for a grade label, in order: [{ id, title }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("fractions", grade);
  if (g == null) return [];
  return STAGES.filter((s) => s.grade === g).map((s) => ({ id: s.id, title: s.title }));
}
/** Has the kid finished this stage? Reads this app's own save ("fractions:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
