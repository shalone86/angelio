// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn } from "./kit/today.js";
import { STAGES, OPS, WORLDS } from "./math.js";

/** This app's stages for a grade label, in order: [{ id, title }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("regroup", grade);
  if (g == null) return [];
  return STAGES.filter((s) => s.world === g).map((s) => ({ id: s.id, title: `${OPS[s.op]?.title ?? s.id}: ${WORLDS[s.world - 1]?.title ?? ""}`.replace(/: $/, "") }));
}
/** Has the kid finished this stage? Reads this app's own save ("regroup:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
