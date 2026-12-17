// The 🎬 tip in the quiz: the second time a kid opens a quiz, for a few quizzes, then gone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { quizTip } from "../public/js/quiz-tip.js";

test("shows on the 2nd to 4th quiz, not the 1st or the 5th", () => {
  let st = {};
  const shown = [];
  for (let i = 0; i < 6; i++) { const t = quizTip(st, true); shown.push(t.show); st = { ...st, quizOpens: t.opens }; }
  assert.deepEqual(shown, [false, true, true, true, false, false]);
});

test("never without a video, once 🎬 was used or the tip was closed, or while the video box is open", () => {
  assert.equal(quizTip({ quizOpens: 1 }, false).show, false);
  assert.equal(quizTip({ quizOpens: 1, quizTipOff: true }, true).show, false);
  assert.equal(quizTip({ quizOpens: 1, quizVideo: true }, true).show, false);
  assert.equal(quizTip({ quizOpens: "x" }, true).opens, 1);
});
