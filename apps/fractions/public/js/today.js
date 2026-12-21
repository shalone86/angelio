// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
// Fraction Feast has stages for grades 1 to 5, so that table needs `fractions: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }`.
import { appGrade, doneIn, starsIn } from "./kit/today.js";
import { STAGES } from "./fractions.js";

/** A few words for the hub's skill search, for the stages whose title alone wouldn't find them. */
const ABOUT = {
  "g4-equiv": "equivalent fractions multiply top and bottom",
  "g4-compare": "compare fractions different denominators common denominator benchmark half",
  "g4-decompose": "decompose fractions unit fractions sum",
  "g4-addsub": "add subtract fractions like denominators",
  "g4-mixed": "mixed numbers improper fractions",
  "g4-mixedop": "add subtract mixed numbers regroup",
  "g4-times": "multiply fraction by whole number",
  "g4-tenths": "decimals tenths hundredths decimal fractions",
  "g3-whole": "whole as a fraction one whole n over n same top and bottom 4/4 equals 1",
  "g4-halves-dec": "one half 0.5 one fourth 0.25 three fourths 0.75 fractions to decimals",
  "g4-decimals": "compare decimals order decimals number line",
  "g5-addunlike": "add fractions unlike denominators common denominator",
  "g5-subunlike": "subtract fractions unlike denominators common denominator",
  "g5-division": "fraction as division sharing divide whole numbers",
  "g5-timesfrac": "multiply fractions area model fraction times fraction",
  "g5-ofset": "fraction of a number fraction of a set",
  "g5-divunit": "divide unit fraction by whole number",
  "g5-divwhole": "divide whole number by unit fraction",
  "g5-words": "fraction word problems",
  "g5-percent": "percent percentage decimal fraction money tip discount",
  "g1-review": "mixed review", "g2-review": "mixed review", "g3-review": "mixed review", "g4-review": "mixed review", "g5-review": "mixed review",
};

/** This app's stages for a grade label, in order: [{ id, title, intro? }]. Empty when the app has none for it.
 *  A "Meet …" stage (intro: true) always comes right before the stages it introduces, so Today's Lesson gives it first. */
export function stagesFor(grade) {
  const g = appGrade("fractions", grade);
  if (g == null) return [];
  return STAGES.filter((s) => s.grade === g).map((s) => ({ id: s.id, title: s.title, ...(ABOUT[s.id] ? { about: ABOUT[s.id] } : {}), ...(s.intro ? { intro: true } : {}) }));
}
/** Has the kid finished this stage? Reads this app's own save ("fractions:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
/** Best stars on this stage, 0 to 3 (0 = not done yet). Stars are saved by the kit's store: levels[id].stars. */
export const starsOf = (saved, id) => starsIn(saved, id);
