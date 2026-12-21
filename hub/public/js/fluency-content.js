// Read Together's content document (Studio → Read Together; R2 content/reading/fluency.json; fallback hub/public/data/fluency.json):
//   { passages: [{ id, level 1-9, title?, pages: ["text", …], talk?: ["question", …], quiz?: [{ q, choices, answer, skill }], hidden? }], words: { word: { spec, level, syl? } }, hearts: { word: level }, saved }
// A passage with one page is a sentence (one sentence) or a paragraph; with several pages it is a story.
// talk: questions to talk over together after the reading (the grown-up reads them, so they aren't word-checked).
// quiz: 3 or 4 tap-the-answer questions for Read Aloud's "Stories" (js/story-quiz.js). Read Together ignores it, and a quiz that
// isn't right never hides the reading here: it only stops a save (validateFluency) and Read Aloud skips it.
// The same rules run in the Studio page, in the hub Worker's save route and in the reading page, so one bad passage can
// never break what a family sees: cleanFluency() drops anything that doesn't pass.
import { makeLexicon, pieces, sentences, LEVELS, MAX_LEVEL } from "./fluency-words.js";
import { checkQuiz } from "./story-quiz.js";
export { checkQuiz, cleanQuiz, pickQuiz, textHash, QUIZ_SKILLS, MIN_QUIZ, MAX_QUIZ } from "./story-quiz.js";

export const MAX_PAGES = 6, MAX_WORDS_PAGE = 90, MAX_TALK = 3, MAX_TALK_CHARS = 160;
export const kindOf = (p) => (p.pages.length > 1 ? "story" : sentences(p.pages[0] ?? "").length > 1 ? "paragraph" : "sentence");
const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;
const TEXT_OK = /^[A-Za-z0-9 .,!?'’"“”;:\-—\n]+$/;

/** Words in one chunk spec that Letter Lane's sounds can't say, or spell wrongly: [] when fine. */
export function checkSpec(word, spec, syl, P) {
  const bad = [];
  let ch;
  try { ch = P.chunks(String(spec), !!syl); } catch { return [`can't read the chunks “${spec}”.`]; }
  if (ch.map((c) => c.t).join("").toLowerCase() !== String(word).toLowerCase()) bad.push(`the chunks “${spec}” don't spell “${word}”.`);
  const own = new Set(String(spec).split("|").filter((x) => x.includes(":")).map((x) => x.split(":")[0]));
  for (const c of ch) {
    const lone = !syl && c.t.length > 1 && !own.has(c.t) && !P.CHUNK_SOUNDS?.[c.t];
    if (!c.silent && (!c.s || /undefined/.test(c.s) || lone)) bad.push(`the chunk “${c.t}” has no sound (write it like ${c.t}:sound).`);
  }
  return bad;
}

/** The Studio's own words and hearts, checked: [{ word, problem }]. */
export function checkExtras(doc, P) {
  const out = [];
  for (const [w, v] of Object.entries(doc?.words ?? {})) {
    if (!/^[A-Za-z]+(?:['’][A-Za-z]+)*$/.test(w)) { out.push({ word: w, problem: "a word is just letters" }); continue; }
    if (!v || typeof v.spec !== "string") { out.push({ word: w, problem: "needs its chunks, like sh|i|p" }); continue; }
    if (!(v.level >= 1 && v.level <= MAX_LEVEL)) out.push({ word: w, problem: `pick its level (1 to ${MAX_LEVEL})` });
    for (const m of checkSpec(w, v.spec.replace(/^~/, ""), v.syl || v.spec.startsWith("~"), P)) out.push({ word: w, problem: m });
  }
  for (const [w, lv] of Object.entries(doc?.hearts ?? {})) if (!/^[A-Za-z]+(?:['’][A-Za-z]+)*$/.test(w) || !(lv >= 1 && lv <= MAX_LEVEL)) out.push({ word: w, problem: `a heart word is letters, with a level 1 to ${MAX_LEVEL}` });
  return out;
}
const cleanExtras = (doc, P) => {
  const bad = new Set(checkExtras(doc, P).map((x) => x.word));
  const words = {}, hearts = {};
  for (const [w, v] of Object.entries(doc?.words ?? {})) if (!bad.has(w)) words[w.toLowerCase()] = { spec: v.spec.replace(/^~/, ""), level: Number(v.level), ...(v.syl || v.spec.startsWith("~") ? { syl: true } : {}) };
  for (const [w, lv] of Object.entries(doc?.hearts ?? {})) if (!bad.has(w)) hearts[w.toLowerCase()] = Number(lv);
  return { words, hearts };
};

/** One passage: { errors, warnings, items } where items are the words with what to do with each. */
export function checkPassage(p, lex, P) {
  const errors = [], warnings = [], name = `“${p?.title || p?.id || "a passage"}”`;
  const err = (m) => errors.push(`${name}: ${m}`);
  if (!p || typeof p !== "object") return { errors: ["An empty passage."], warnings, problems: [] };
  if (!ID.test(p.id ?? "")) err("its id should be lowercase letters, numbers and dashes.");
  if (!Number.isInteger(p.level) || p.level < 1 || p.level > MAX_LEVEL) err(`pick a level (1 to ${MAX_LEVEL}).`);
  if (p.talk !== undefined) {
    if (!Array.isArray(p.talk) || p.talk.length > MAX_TALK) err(`“Talk it over” has at most ${MAX_TALK} questions.`);
    else p.talk.forEach((q, i) => {
      const t = typeof q === "string" ? q.trim() : "";
      if (!t) err(`talk question ${i + 1} is empty.`);
      else if (t.length > MAX_TALK_CHARS) err(`talk question ${i + 1} is too long (${MAX_TALK_CHARS} letters at most).`);
      else if (!TEXT_OK.test(t)) err(`talk question ${i + 1} has a character we can't show.`);
    });
  }
  if (!Array.isArray(p.pages) || !p.pages.length) { err("needs at least one page of text."); return { errors, warnings, problems: [] }; }
  if (p.pages.length > MAX_PAGES) err(`a story has at most ${MAX_PAGES} pages.`);
  const problems = []; // { word, page, why, level, guess } for the Studio
  const seen = new Set();
  p.pages.forEach((text, pi) => {
    if (typeof text !== "string") return err(`page ${pi + 1} should be text.`);
    const t = text.trim();
    if (!t) return err(`page ${pi + 1} is empty.`);
    if (!TEXT_OK.test(t)) err(`page ${pi + 1} has a character we can't show (letters, numbers and . , ! ? ' " only).`);
    const ws = pieces(t).filter((x) => x.word);
    if (!ws.length) return err(`page ${pi + 1} has no words.`);
    if (ws.length > MAX_WORDS_PAGE) err(`page ${pi + 1} is ${ws.length} words: too long for one page (${MAX_WORDS_PAGE} at most).`);
    if (!/^[A-Z“"]/.test(t) || !/[.!?”"]$/.test(t)) warnings.push(`${name}: page ${pi + 1} should start with a capital letter and end with . ! or ?`);
    for (const { word, key } of ws) {
      if (seen.has(key)) continue;
      seen.add(key);
      const r = lex.lookup(key, p.level);
      if (r.kind === "heart") continue;
      if (r.kind === "chunks") {
        const bad = checkSpec(key, r.spec, r.syl, P);
        if (bad.length) { problems.push({ word: key, page: pi + 1, why: bad[0], level: r.level }); err(`“${word}”: ${bad[0]}`); }
        continue;
      }
      const hard = r.kind === "hard";
      const why = hard ? `needs Level ${r.level}, this is Level ${p.level}` : `no way to split it (${r.why ?? "rules"})`;
      problems.push({ word: key, page: pi + 1, why, level: r.level, guess: r.guess ?? r.spec, hard });
      err(`“${word}” ${hard ? "is too hard here" : "has no chunks yet"}: ${why}. Use an easier word, add its chunks, or make it a heart word.`);
    }
  });
  return { errors, warnings, problems };
}

/** The whole document: every passage's problems, ids used twice, the extras. Hidden passages only warn. */
export function validateFluency(doc, P) {
  const errors = [], warnings = [];
  if (!doc || !Array.isArray(doc.passages) || !doc.passages.length) return { errors: ["There are no passages."], warnings };
  for (const x of checkExtras(doc, P)) errors.push(`The word “${x.word}”: ${x.problem}`);
  const lex = makeLexicon(P, doc), seen = new Set();
  for (const p of doc.passages) {
    const r = checkPassage(p, lex, P);
    const qz = checkQuiz(p?.quiz).map((e) => `“${p?.title || p?.id || "a passage"}” questions: ${e}`);
    if (p?.hidden && ID.test(p.id ?? "")) warnings.push(...[...r.errors, ...qz].map((e) => `(hidden, not finished) ${e}`), ...r.warnings);
    else { errors.push(...r.errors, ...qz); warnings.push(...r.warnings); }
    if (seen.has(p?.id)) errors.push(`Two passages have the id “${p.id}”.`);
    seen.add(p?.id);
  }
  return { errors, warnings };
}

/** What the reading page uses: only the passages that pass (and aren't hidden), plus the extra words. Never throws. */
export function cleanFluency(doc, P) {
  try {
    const extras = cleanExtras(doc, P), lex = makeLexicon(P, extras);
    const passages = [], ids = new Set();
    for (const p of Array.isArray(doc?.passages) ? doc.passages : []) {
      try {
        if (!p || p.hidden || ids.has(p.id)) continue;
        if (checkPassage(p, lex, P).errors.length) continue;
        ids.add(p.id);
        const talk = Array.isArray(p.talk) ? p.talk.map((q) => String(q).trim()).filter(Boolean) : [];
        passages.push({ id: p.id, level: p.level, title: String(p.title ?? ""), pages: p.pages.map((t) => String(t).trim()), ...(talk.length ? { talk } : {}) });
      } catch { /* one bad passage is skipped */ }
    }
    return { passages, ...extras };
  } catch { return { passages: [], words: {}, hearts: {} }; }
}

/** The first sentence of the level's first one-sentence passage: "Can your child read this?" */
export function sampleFor(level, passages) {
  const p = passages.find((x) => x.level === level && x.pages.length === 1 && sentences(x.pages[0]).length === 1) ?? passages.find((x) => x.level === level);
  return p ? sentences(p.pages[0])[0] : "";
}
export { LEVELS, MAX_LEVEL };
