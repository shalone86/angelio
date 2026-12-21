// Read Aloud's Stories: which readings become stories, where they sit in the levels, the look-it-up clue, loading and offline files.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { storiesFrom, applyStories, STORIES, clueFor, sentencesOf, fetchStories, STORY_GRADE } from "../public/js/stories.js";
import { cleanQuiz } from "../public/js/story-quiz.js";
import { look, wordIn } from "../public/js/tapword.js";
import { STAGES, rebuildStages, stageById, starsFor } from "../public/js/reading.js";
import { stagesFor, isDone, starsOf } from "../public/js/today.js";

const at = (f) => new URL(f, import.meta.url);
const hub = (f) => JSON.parse(fs.readFileSync(at(`../../../hub/public/data/${f}`), "utf8"));
const doc = hub("fluency.json"), drafts = hub("fluency-quiz.json");
const own = () => [
  { q: "Who sat?", choices: ["Chip", "Gran", "Beth"], answer: 0, skill: "who-where" },
  { q: "What was last?", choices: ["Ran", "Sat", "Swam"], answer: 2, skill: "sequence" },
  { q: "Why did he yell?", choices: ["A fish", "A bug", "A log"], answer: 0, skill: "why" },
];
const withStories = (list, fn) => { try { applyStories(list); rebuildStages(); return fn(); } finally { applyStories([]); rebuildStages(); } };

test("the draft questions make five 1st grade, eight 2nd grade, four 3rd grade and five each for 4th and 5th, in level order, each marked as a draft", () => {
  const list = storiesFrom(doc, drafts);
  assert.deepEqual(list.filter((s) => s.grade === 3).map((s) => s.id), ["l2-chicks", "l2-splash", "l3-lake", "l4-rainy", "l4-seed"]);
  assert.deepEqual([...list.filter((s) => s.grade === 4).map((s) => s.id)].sort(), [...["l5-storm-farm", "l5-girl-church", "l5-mouse", "l5-toy", "l6-lost-mitten", "l6-mass-helper", "l6-garden", "l6-bubble"]].sort());
  assert.ok(list.every((s) => s.from === "draft" && [3, 4, 5, 6, 7].includes(s.grade) && s.title && s.pages.length >= 3 && s.quiz.length >= 3));
  assert.deepEqual(Object.keys(STORY_GRADE).map(Number), [2, 3, 4, 5, 6, 7, 8, 9], "1st to 5th grade: only these Read Together levels");
});

test("his questions win over a draft; a rewritten story loses its draft; hidden and out-of-grade readings are left out", () => {
  const d = structuredClone(doc);
  d.passages.find((p) => p.id === "l2-chicks").quiz = own();
  d.passages.find((p) => p.id === "l2-splash").pages[0] += " It is fun.";
  d.passages.find((p) => p.id === "l3-lake").hidden = true;
  const g1 = (x) => storiesFrom(x, drafts).filter((s) => s.grade === 3);
  const list = g1(d);
  assert.deepEqual(list.map((s) => s.id), ["l2-chicks", "l4-rainy", "l4-seed"]);
  assert.equal(list[0].from, "studio");
  assert.deepEqual(list[0].quiz, own());
  // a reading of his at another level (no grade yet) with questions isn't shown
  d.passages.find((p) => p.level === 1 && p.pages.length > 1).quiz = own();
  assert.ok(!storiesFrom(d, drafts).some((s) => s.level === 1));
  // and some Studio quiz that isn't right shows nothing, without breaking the others
  d.passages.find((p) => p.id === "l4-seed").quiz = own().slice(0, 1);
  assert.deepEqual(g1(d).map((s) => s.id), ["l2-chicks", "l4-rainy"]);
  for (const bad of [null, {}, { passages: 5 }, { passages: [null, 3, { id: "x" }] }]) assert.deepEqual(storiesFrom(bad, drafts), []);
});

test("the stories are levels of 1st grade, after its phonics, found by Today's Lesson and the skill search; nothing changes without stories", () => {
  const before = STAGES.map((s) => s.id).join();
  withStories(storiesFrom(doc, drafts), () => {
    const ids = STAGES.map((s) => s.id), first = ids.indexOf("story-l2-chicks"), g3 = STAGES.filter((s) => s.grade === 3);
    assert.ok(first > ids.indexOf("g1-es-ly"), "after 1st grade's last phonics level");
    assert.equal(ids[first - 1], "g1-es-ly");
    assert.equal(STAGES[first + 5].grade, 4, "then 2nd grade starts");
    assert.deepEqual(g3.filter((s) => s.type === "story").map((s) => s.id), ["story-l2-chicks", "story-l2-splash", "story-l3-lake", "story-l4-rainy", "story-l4-seed"]);
    const s = stageById("story-l3-lake");
    assert.deepEqual([s.type, s.grade, s.title, s.emoji], ["story", 3, "Fun at the Lake", "📖"]);
    assert.equal(s.story.quiz.length, 3);
    assert.ok(/^[\w-]+$/.test(s.id), "the play route takes it");
    const today = stagesFor("1").filter((x) => x.id.startsWith("story-"));
    assert.equal(today.length, 5);
    assert.ok(today.every((x) => /comprehension/.test(x.about) && x.title));
    assert.equal(stagesFor("2").filter((x) => x.id.startsWith("story-")).length, 8);
    assert.equal(stagesFor("3").filter((x) => x.id.startsWith("story-")).length, 4);
    assert.equal(stagesFor("4").filter((x) => x.id.startsWith("story-")).length, 5);
    assert.equal(stagesFor("5").filter((x) => x.id.startsWith("story-")).length, 5);
    // done and stars come from the app's own save, like every level
    const save = { levels: { "story-l2-chicks": { plays: 1, done: 1, stars: 2 } } };
    assert.deepEqual([isDone(save, "story-l2-chicks"), starsOf(save, "story-l2-chicks"), isDone(save, "story-l3-lake")], [true, 2, false]);
  });
  assert.equal(STAGES.map((s) => s.id).join(), before);
  assert.equal(STORIES.length, 0);
});

test("stars come from the questions answered right the first time", () => {
  assert.deepEqual([0, 1, 3, 4].map(starsFor), [3, 2, 2, 1]);
});

test("applyStories skips anything that doesn't look right, and says whether anything changed", () => {
  const good = storiesFrom(doc, drafts);
  try {
    const bad = [null, 4, {}, { ...good[0], quiz: good[0].quiz.slice(0, 1) }, { ...good[0], pages: [] }, { ...good[0], level: 1 }, { ...good[0], pages: [""] }];
    assert.equal(applyStories(bad), false);
    assert.equal(STORIES.length, 0);
    assert.equal(applyStories([...bad, good[1]]), true);
    assert.deepEqual(STORIES.map((s) => s.id), ["l2-splash"]);
    assert.equal(applyStories([good[1]]), false);
    assert.doesNotThrow(() => applyStories("nope"));
  } finally { applyStories([]); }
});

test("the sentence that tells the answer is shown only when it's easy to find", () => {
  const by = Object.fromEntries(storiesFrom(doc, drafts).map((s) => [s.id, s]));
  const clue = (id, k) => clueFor(by[id], by[id].quiz[k]);
  assert.equal(clue("l2-chicks", 0), "Chad finds the chick in the mud.");
  assert.equal(clue("l2-chicks", 1), "Chad checks the chicks.");
  assert.equal(clue("l2-splash", 0), "Chip the frog sits on a log in the pond.");
  assert.equal(clue("l3-lake", 0), "Dad gets the fish in the net.");
  assert.equal(clue("l3-lake", 1), "A fish bit the line!");
  assert.equal(clue("l4-seed", 1), "Then a green leaf came up!");
  assert.equal(clue("l4-rainy", 0), "", "two sentences say it: no guess");
  // main idea and feeling questions never get one, and a clue is always a real sentence of the story
  for (const s of Object.values(by)) for (const q of s.quiz) {
    const c = clueFor(s, q);
    if (q.skill === "main" || q.skill === "infer") assert.equal(c, "", q.q);
    if (c) assert.ok(sentencesOf(s.pages).includes(c), c);
  }
});

test("loading: the Studio's copy when there is one, else the built-in readings; offline gives nothing to save over what we have", async () => {
  const files = { "/data/fluency.json": doc, "/data/fluency-quiz.json": drafts };
  const get = (extra = {}) => async (u) => ({ ...files, ...extra })[u] ?? null;
  const a = await fetchStories(100, get());
  assert.equal(a.length, 27);
  const studioDoc = structuredClone(doc); studioDoc.passages.find((p) => p.id === "l3-lake").quiz = own();
  const b = await fetchStories(100, get({ "/api/content/fluency": studioDoc }));
  assert.equal(b.find((s) => s.id === "l3-lake").from, "studio");
  assert.equal(await fetchStories(100, async () => null), null, "offline: no new copy");
  const c = await fetchStories(100, get({ "/data/fluency-quiz.json": null }));
  assert.equal(c.length, 0, "no drafts and no questions of his own: no stories (nothing saved yet to keep)");
});

test("the files the app needs offline are listed, and the questions' own rules are the hub's", () => {
  const sw = fs.readFileSync(at("../public/sw.js"), "utf8");
  for (const f of ["js/stories.js", "js/story-quiz.js", "js/story-play.js", "js/tapword.js", "js/fluency-words.js"]) { assert.ok(sw.includes(`"${f}"`), f); assert.ok(fs.existsSync(at(`../public/${f}`))); }
  assert.equal(fs.readFileSync(at("../public/js/story-quiz.js"), "utf8"), fs.readFileSync(at("../../../hub/public/js/story-quiz.js"), "utf8"));
  assert.ok(cleanQuiz(drafts["l4-seed"].quiz));
});

test("tapping a story word is Read Together's: the word lists are the hub's exact copy; chunks, hearts, names", () => {
  assert.equal(fs.readFileSync(at("../public/js/fluency-words.js"), "utf8"), fs.readFileSync(at("../../../hub/public/js/fluency-words.js"), "utf8"), "drifted from the hub's copy");
  assert.equal(look("chicks.", 2).kind, "chunks");
  assert.equal(look("chicks.", 2).parts.map((c) => c.t).join(""), "chicks");
  assert.ok(look("chicks", 2).parts.some((c) => c.t === "ch" && c.s), "each chunk has a sound to say");
  assert.equal(look("the", 2).kind, "heart");
  assert.equal(look("The", 2).kind, "heart", "a capital letter is the same word");
  const name = look("Chad", 2);
  assert.ok(["chunks", "plain"].includes(name.kind) && name.word === "Chad");
  assert.deepEqual(wordIn("“Help!”"), { key: "help", word: "Help" });
  assert.equal(wordIn("—"), null);
  assert.equal(look("—", 2).word, "");
  // the Studio's own heart words come with the story
  assert.equal(look("zzyx", 2, { hearts: { zzyx: 1 } }).kind, "heart");
  // every word of every 1st grade story can be tapped without a problem
  for (const s of storiesFrom(doc, drafts)) for (const t of s.pages.join(" ").split(/\s+/)) { const lk = look(t, s.level, s.ex); assert.ok(lk.word && ["heart", "chunks", "plain"].includes(lk.kind), t); }
});
