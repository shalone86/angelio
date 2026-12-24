// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
import { appGrade, doneIn, starsIn, stageEntry } from "./kit/today.js";
import { LEVELS } from "./problems.js";
import { PREK_LEVELS } from "./prek.js";
import { TWENTY_LEVELS } from "./twenty.js";
const ABOUT = PREK_LEVELS.filter((l) => l.topic === "estimate"); // "About how many?" is for K, not PreK

/** This app's stages for a grade label, in order: [{ id, title }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("snap", grade);
  if (g == null) return [];
  // PreK: every stage, numbers first (as in the app); Kindergarten: the numbers (counting, snapping and splitting to 10), then About how many?
  // 1st grade: the mixed snap-or-split review, then About how many? (bigger guesses)
  if (String(grade) === "1") return [...LEVELS.filter((l) => l.id === "mix-10"), ...ABOUT].map((s) => stageEntry(s, s.id === "about-1"));
  const list = g === "prek" ? [...LEVELS, ...PREK_LEVELS.filter((l) => l.topic !== "estimate" && l.topic !== "twenty")] : [...LEVELS, ...TWENTY_LEVELS, ...ABOUT];
  return list.map((s) => stageEntry(s, s.id === "about-1"));
}
/** Has the kid finished this stage? Reads this app's own save ("snapsplit:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
/** Best stars on this stage, 0 to 3 (0 = not done yet). Stars are saved by the kit's store: levels[id].stars. */
export const starsOf = (saved, id) => starsIn(saved, id);
