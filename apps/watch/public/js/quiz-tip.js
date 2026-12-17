// A tip in the quiz, for the second time a kid opens one: "🎬 You can watch the video again during the quiz." Shown on
// quiz opens 2 to 4 (only for a lesson with a video), then gone; gone for good once they've used 🎬 or closed the tip.
// Kept in the kid's settings ("quizOpens", "quizTipOff"), so it follows the kid. Pure: the quiz page does the showing.
//
//   const t = quizTip(S.settings(), hasVideo); S.setSetting("quizOpens", t.opens); if (t.show) …

export const QUIZ_TIP_FROM = 2, QUIZ_TIP_TO = 4;
export const QUIZ_TIP = "🎬 You can watch the video again during the quiz.";

/** This quiz was just opened: { show, opens } (opens: the new count to save). */
export function quizTip(settings = {}, hasVideo = true) {
  const opens = (Number.isFinite(settings.quizOpens) ? settings.quizOpens : 0) + 1;
  const show = hasVideo && !settings.quizTipOff && !settings.quizVideo && opens >= QUIZ_TIP_FROM && opens <= QUIZ_TIP_TO;
  return { show, opens };
}
