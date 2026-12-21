// Questions to answer after a story (Read Aloud's "Stories"). Master copy: hub/public/js/story-quiz.js; apps/read/public/js/story-quiz.js
// is an exact copy (a test fails if they differ), because Read Aloud is deployed on its own.
//   quiz: [{ q, choices: [a, b, c], answer: 0|1|2, skill }]   3 or 4 per reading, on a reading in Read Together's content (fluency.json)
// No imports: it runs in the Studio, the hub Worker, Read Together and Read Aloud.

export const MIN_QUIZ = 3, MAX_QUIZ = 4, MAX_Q_CHARS = 100, MAX_A_CHARS = 50;
export const QUIZ_SKILLS = {
  sequence: "What came first, next or last",
  "who-where": "Who or where",
  why: "Why it happened",
  main: "What it is mostly about",
  infer: "How someone felt (from clues)",
};
const TEXT_OK = /^[A-Za-z0-9 .,!?'’"“”;:\-—]+$/;

/** A short fingerprint of a story's text (its pages, trimmed). A draft quiz only goes with the story it was written for. */
export function textHash(pages) {
  const s = (Array.isArray(pages) ? pages : []).map((t) => String(t ?? "").trim()).join("\n");
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57; // cyrb53
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
}

/** What is wrong with a quiz, in plain words ([] when it is fine). `undefined` means "no quiz", which is fine. */
export function checkQuiz(quiz) {
  if (quiz === undefined) return [];
  if (!Array.isArray(quiz)) return ["The questions should be a list."];
  if (quiz.length < MIN_QUIZ || quiz.length > MAX_QUIZ) return [`Read Aloud needs ${MIN_QUIZ} or ${MAX_QUIZ} questions for a story (there ${quiz.length === 1 ? "is 1" : `are ${quiz.length}`}).`];
  const out = [];
  quiz.forEach((x, i) => {
    const n = `Question ${i + 1}`;
    if (!x || typeof x !== "object") return out.push(`${n} is empty.`);
    const q = typeof x.q === "string" ? x.q.trim() : "";
    if (!q) out.push(`${n} needs its question.`);
    else if (q.length > MAX_Q_CHARS) out.push(`${n} is too long (${MAX_Q_CHARS} letters at most).`);
    else if (!TEXT_OK.test(q)) out.push(`${n} has a character we can't show (letters, numbers and . , ! ? ' " only).`);
    if (!Array.isArray(x.choices) || x.choices.length !== 3) out.push(`${n} needs exactly three answers.`);
    else {
      const seen = new Set();
      x.choices.forEach((c, k) => {
        const t = typeof c === "string" ? c.trim() : "";
        if (!t) out.push(`${n}, answer ${k + 1} is empty.`);
        else if (t.length > MAX_A_CHARS) out.push(`${n}, answer ${k + 1} is too long (${MAX_A_CHARS} letters at most).`);
        else if (!TEXT_OK.test(t)) out.push(`${n}, answer ${k + 1} has a character we can't show.`);
        else if (seen.has(t.toLowerCase())) out.push(`${n} has two answers that are the same.`);
        seen.add(t.toLowerCase());
      });
    }
    if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer > 2) out.push(`${n}: mark which answer is the right one.`);
    if (!Object.prototype.hasOwnProperty.call(QUIZ_SKILLS, x.skill)) out.push(`${n}: pick what kind of question it is.`);
  });
  return out;
}

/** A clean copy (trimmed, only the known fields), or null when the quiz is missing or not right. */
export function cleanQuiz(quiz) {
  if (!Array.isArray(quiz) || checkQuiz(quiz).length) return null;
  return quiz.map((x) => ({ q: x.q.trim(), choices: x.choices.map((c) => c.trim()), answer: x.answer, skill: x.skill }));
}

/**
 * The questions to use for one reading: its own (saved in the Studio) win; otherwise a draft that was written for exactly this
 * text ({ id: { text: textHash, quiz } }). A reading with its own questions that aren't right gets none (no draft sneaks in).
 * Returns { quiz, from: "studio" | "draft" } or null.
 */
export function pickQuiz(passage, drafts) {
  if (!passage || typeof passage !== "object") return null;
  if (passage.quiz !== undefined && !(Array.isArray(passage.quiz) && !passage.quiz.length)) {
    const own = cleanQuiz(passage.quiz);
    return own ? { quiz: own, from: "studio" } : null;
  }
  const d = drafts && typeof drafts === "object" ? drafts[passage.id] : null;
  if (!d || typeof d !== "object" || d.text !== textHash(passage.pages)) return null;
  const quiz = cleanQuiz(d.quiz);
  return quiz ? { quiz, from: "draft" } : null;
}
