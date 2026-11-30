// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn } from "./kit/today.js";
import { STAGES, OPS, WORLDS } from "./math.js";
import { estForGrade } from "./estimate.js";

/** This app's stages for a grade label, in order: [{ id, title }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("regroup", grade);
  // Estimation (Rounding, Estimate…) comes after the grade's trading stages. Grade 4's "Round & estimate" (est-any) is in the app
  // but has no grade 4 here until the shared grade table (kit/today.js, regroup) gets a 4: the hub test requires apps to follow it.
  if (g == null) return [];
  const est = estForGrade(grade).map((l) => ({ id: l.id, title: l.title }));
  const own = STAGES.filter((s) => s.world === g).map((s) => ({ id: s.id, title: `${OPS[s.op]?.title ?? s.id}: ${WORLDS[s.world - 1]?.title ?? ""}`.replace(/: $/, "") }));
  return [...own, ...est];
}
/** Has the kid finished this stage? Reads this app's own save ("regroup:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
