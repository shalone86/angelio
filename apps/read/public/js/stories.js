// Read Aloud's Stories: short readings with questions, picked from Read Together's content (Studio → Read Together).
// A reading becomes a story here when it has questions: its own (saved in the Studio), or a draft written for exactly its text
// (hub/public/data/fluency-quiz.json: story-quiz.js decides). Only readings at the levels in STORY_GRADE are shown, and each
// level of Read Together belongs to one Read Aloud grade: levels 2 to 4 are 1st grade (Read Aloud's grade 3), 5 and 6 are 2nd grade (4), 7 is 3rd grade (5), 8 is 4th (6), 9 is 5th (7). Level 1 has none.
// Loading follows content.js: the copy saved on this device last time (works offline), else the hub's files, waited for briefly
// on a first visit; a fresher copy found later is saved for next time and onStoriesFresh() can redraw the home page.
// The hub's files are on the same site (angelio.org/api/content/fluency, /data/fluency.json, /data/fluency-quiz.json).
import { pickQuiz, cleanQuiz } from "./story-quiz.js";

/** Read Together level → Read Aloud grade id (3 = 1st grade). A level not listed is not shown here yet. */
export const STORY_GRADE = { 2: 3, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 7 };
export const STORIES = [];
const STORE = "angelio:read-stories";

/** The stories in a Read Together document (the Studio's, or the built-in one) with their questions: [{ id, level, grade, title, pages, quiz, from }]. */
export function storiesFrom(doc, drafts) {
  const out = [], ids = new Set();
  const ex = { words: doc?.words && typeof doc.words === "object" ? doc.words : {}, hearts: doc?.hearts && typeof doc.hearts === "object" ? doc.hearts : {} }; // the Studio's extra words, for tapping a word (tapword.js)
  for (const p of Array.isArray(doc?.passages) ? doc.passages : []) {
    try {
      if (!p || p.hidden || typeof p.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,59}$/.test(p.id) || ids.has(p.id)) continue;
      const grade = STORY_GRADE[p.level];
      if (!grade || !Array.isArray(p.pages) || !p.pages.length || p.pages.length > 6 || !p.pages.every((t) => typeof t === "string" && t.trim())) continue;
      const got = pickQuiz(p, drafts);
      if (!got) continue;
      ids.add(p.id);
      out.push({ id: p.id, level: p.level, grade, title: String(p.title ?? "").trim() || "A story", pages: p.pages.map((t) => t.trim()), quiz: got.quiz, from: got.from, ex });
    } catch { /* one bad reading is skipped */ }
  }
  return out;
}

const looksRight = (s) => !!s && typeof s.id === "string" && STORY_GRADE[s.level] && typeof s.title === "string" && Array.isArray(s.pages) && s.pages.length > 0
  && s.pages.every((t) => typeof t === "string" && t) && !!cleanQuiz(s.quiz);
/** Use these stories (the ones that look right). Returns true if anything changed. */
export function applyStories(list) {
  const ok = (Array.isArray(list) ? list : []).filter(looksRight).map((s) => ({ ...s, grade: STORY_GRADE[s.level] }));
  const changed = JSON.stringify(ok) !== JSON.stringify(STORIES);
  STORIES.splice(0, STORIES.length, ...ok);
  return changed;
}

// ───────── "look it up in the story": the sentence that tells the answer, when it is easy to find ─────────
const STOP = new Set("a an the in on at of to he she it they his her their its was is are were did do does and or for with by up who what where why how when which this that i we you him them be been has have had".split(" "));
const stem = (w) => { const t = w.toLowerCase().replace(/[^a-z]/g, ""); return t.length > 3 ? t.replace(/(ing|ed|es|s)$/, "") : t; };
const contentOf = (text) => [...new Set(String(text).split(/\s+/).map(stem).filter((w) => w && !STOP.has(w)))];
/** The sentences of the pages (no regex lookbehind: old browsers). Very short ones ("Yes!") are left out. */
export const sentencesOf = (pages) => pages.flatMap((t) => {
  const bits = t.split(/([.!?]+[”"]?)\s+(?=[A-Z“"])/), out = []; // text, its ending, text, its ending, …
  for (let i = 0; i < bits.length; i += 2) out.push(bits[i] + (bits[i + 1] ?? ""));
  return out;
}).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 3);

/** The one sentence that tells the right answer, or "" when it isn't easy (main idea and feeling questions, or no sentence stands out). */
export function clueFor(story, q) {
  if (q.skill === "main" || q.skill === "infer") return "";
  const ans = contentOf(q.choices[q.answer]), ask = contentOf(q.q);
  if (!ans.length) return "";
  const have = (s) => new Set(contentOf(s)), frac = (words, s) => (words.length ? words.filter((w) => have(s).has(w)).length / words.length : 0);
  const cands = sentencesOf(story.pages).map((s) => ({ s, a: frac(ans, s), q: frac(ask, s) })).filter((c) => c.a >= 0.75);
  if (!cands.length) return "";
  const top = cands.filter((c) => c.a === Math.max(...cands.map((x) => x.a)));
  if (top.length === 1) return top[0].s;
  // several sentences say the answer's words: the one that also shares the question's words, if that is clear
  const best = Math.max(...top.map((c) => c.q)), win = top.filter((c) => c.q === best);
  return win.length === 1 && best >= 0.4 ? win[0].s : "";
}

// ───────── loading ─────────
const inBrowser = typeof location !== "undefined" && typeof fetch !== "undefined";
const STUDIO = inBrowser && new URLSearchParams(location.search).has("studio");
let saved = null;
try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch { /* no storage */ }
if (saved?.stories) applyStories(saved.stories);

let freshHandler = null;
/** Called once if a newer copy of the stories arrives after the app started. */
export const onStoriesFresh = (fn) => { freshHandler = fn; };
async function getJson(url, ms) {
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try { const r = await fetch(url, { signal: ctrl.signal, cache: "no-cache" }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(t); }
}
/** The readings (the Studio's saved copy, else the built-in one) and the draft questions → saved stories, or null when offline. */
export async function fetchStories(ms, get = getJson) {
  const [studio, drafts] = await Promise.all([get("/api/content/fluency", ms), get("/data/fluency-quiz.json", ms)]);
  const doc = Array.isArray(studio?.passages) ? studio : await get("/data/fluency.json", ms);
  if (!Array.isArray(doc?.passages)) return null;
  if (!drafts && saved?.stories) return null; // the drafts didn't come: keep what we have rather than lose them
  const stories = storiesFrom(doc, drafts ?? {});
  try { localStorage.setItem(STORE, JSON.stringify({ stories })); } catch { /* full or blocked */ }
  return stories;
}
if (inBrowser && !STUDIO) {
  const fresh = fetchStories(8000);
  if (saved?.stories) fresh.then((s) => { if (s && applyStories(s)) freshHandler?.(); });
  else {
    const first = await Promise.race([fresh, new Promise((r) => setTimeout(r, 2500))]); // a first visit waits a moment
    if (first) applyStories(first); else fresh.then((s) => { if (s && applyStories(s)) freshHandler?.(); });
  }
}
