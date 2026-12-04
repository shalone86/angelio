// Today's Lesson (angelio.org/today/): the stages this app can offer for a grade, and which are done. The hub loads this by URL.
// Grade labels ("PreK", "K", "1" … "5") are mapped to this app's own grade ids by the one table in kit/today.js.
// Regroup's grade ids are its worlds: 1 Tens & Ones, 2 Hundreds, 3 Thousands, 4 Big Numbers, 5 Decimals & Money.
import { appGrade, doneIn, starsIn } from "./kit/today.js";
import { STAGES } from "./math.js";
import { estForGrade } from "./estimate.js";

const ABOUT = {
  meet: "A first lesson on a mat: 10 of one place trade for 1 of the next place, and 1 breaks back into 10.",
  warm: "Warm-up problems that need no trading, so kids see when a trade is and isn't needed.",
  need: "Quick yes or no: does this add or take away need a trade? Carry and borrow spotting.",
  align: "Line up the decimal points and fill the empty places with zeros before adding decimals.",
  add: "Adding with trading (carrying) on a place-value mat with blocks.",
  sub: "Taking away with trading (borrowing) on a place-value mat with blocks.",
  zeros: "Taking away across several zeros, like 50,003 − 18,476.",
  mix: "Add and take away mixed: look at the sign, then trade.",
  missing: "Missing-digit puzzles: find the digit hiding in the column sum.",
  check: "Check an answer with the opposite: subtract to check an addition, add to check a take away.",
  word: "Short story problems read aloud: add or take away, then solve on the mat.",
  add3: "Adding three numbers in a column, trading 1 or 2 to the next lane.",
  review: "A mixed review of everything in this world.",
};
const WORDS = "regrouping carrying borrowing place value trading column addition subtraction";

/** This app's stages for a grade label, in order: [{ id, title, about, keywords }]. Empty when the app has none for it. */
export function stagesFor(grade) {
  const g = appGrade("regroup", grade);
  // Estimation (Rounding, Estimate…) comes after the grade's trading stages; Grade 4 also has "Round & estimate" (est-any).
  if (g == null) return [];
  const est = estForGrade(grade).map((l) => ({ id: l.id, title: l.title, ...(/^Meet /.test(l.title) ? { intro: true } : {}) }));
  const own = STAGES.filter((s) => s.world === g).map((s) => ({
    id: s.id,
    title: s.title,
    about: ABOUT[s.kind],
    ...(s.kind === "meet" ? { intro: true } : {}), // a first lesson: Today's Lesson gives it before the stages it introduces
    keywords: `${WORDS} ${s.world >= 4 && s.world < 5 ? "big numbers thousands" : ""} ${s.dec ? "decimals money tenths hundredths" : ""}`.trim(),
  }));
  return [...own, ...est];
}
/** Has the kid finished this stage? Reads this app's own save ("regroup:v1"). */
export const isDone = (saved, id) => doneIn(saved, id);
/** Best stars on this stage, 0 to 3 (0 = not done yet). Stars are saved by the kit's store: levels[id].stars. */
export const starsOf = (saved, id) => starsIn(saved, id);
