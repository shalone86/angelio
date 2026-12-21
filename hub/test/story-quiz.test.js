// Questions after a story (Read Aloud's Stories): the rules, the draft file, and that Read Together doesn't notice them.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as P from "../../apps/letters/public/js/phonics.js";
import { validateFluency, cleanFluency, checkPassage, checkQuiz, cleanQuiz, pickQuiz, textHash, QUIZ_SKILLS } from "../public/js/fluency-content.js";
import { makeLexicon } from "../public/js/fluency-words.js";
import worker from "../worker/index.js";

const read = (f) => fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url), "utf8");
const doc = JSON.parse(read("fluency.json")), drafts = JSON.parse(read("fluency-quiz.json"));
const good = () => [
  { q: "Who sat on the log?", choices: ["Chip", "Gran", "Beth"], answer: 0, skill: "who-where" },
  { q: "What happened last?", choices: ["He ran", "He sat", "He swam"], answer: 2, skill: "sequence" },
  { q: "Why did he yell?", choices: ["A fish", "A bug", "A log"], answer: 0, skill: "why" },
];

test("a good quiz passes; no quiz is fine", () => {
  assert.deepEqual(checkQuiz(good()), []);
  assert.deepEqual(checkQuiz(undefined), []);
  assert.deepEqual(checkQuiz([...good(), { q: "How did he feel?", choices: ["Glad", "Mad", "Sad"], answer: 1, skill: "infer" }]), []);
});

test("every way a quiz can be wrong is caught, in plain words", () => {
  const with1 = (i, patch) => good().map((x, k) => (k === i ? { ...x, ...patch } : x));
  const bad = {
    "not a list": "hi", "too few": good().slice(0, 2), "too many": [...good(), ...good()], "empty list": [], "an empty question": [null, ...good().slice(1)],
    "no question text": with1(0, { q: "  " }), "a long question": with1(0, { q: "x".repeat(101) }), "a strange character": with1(0, { q: "Who <b>sat</b>?" }),
    "two answers": with1(0, { choices: ["a", "b"] }), "four answers": with1(0, { choices: ["a", "b", "c", "d"] }), "an empty answer": with1(0, { choices: ["a", "", "c"] }),
    "the same answer twice": with1(0, { choices: ["Chip", "chip ", "Gran"] }), "a long answer": with1(0, { choices: ["a", "b", "y".repeat(51)] }),
    "an answer that isn't text": with1(0, { choices: ["a", 5, "c"] }), "no right answer": with1(0, { answer: undefined }), "right answer out of range": with1(0, { answer: 3 }),
    "right answer as text": with1(0, { answer: "1" }), "no kind of question": with1(0, { skill: undefined }), "an unknown kind": with1(0, { skill: "trivia" }),
  };
  for (const [what, q] of Object.entries(bad)) {
    const e = checkQuiz(q);
    assert.ok(e.length, what);
    assert.ok(e.every((m) => /^[A-Z]/.test(m) && !/undefined|\[object/.test(m)), `${what}: ${e}`);
    assert.equal(cleanQuiz(q), null, what);
  }
  assert.doesNotThrow(() => checkQuiz({ length: 3 }));
});

test("cleanQuiz trims and keeps only the known fields", () => {
  const q = cleanQuiz(good().map((x) => ({ ...x, q: ` ${x.q} `, extra: 1, choices: x.choices.map((c) => `${c} `) })));
  assert.deepEqual(q, good());
});

test("Studio saves: a bad quiz stops the save, a hidden reading only warns, a good one goes through; Read Together never changes", () => {
  const base = structuredClone(doc), p = base.passages.find((x) => x.id === "l2-chicks");
  const before = cleanFluency(base, P);
  assert.ok(validateFluency(base, P).errors.length === 0);
  p.quiz = good().slice(0, 2);
  const r = validateFluency(base, P);
  assert.ok(r.errors.some((e) => /The Lost Chick.*questions.*3 or 4 questions/.test(e)), r.errors.join("|"));
  assert.ok(cleanFluency(base, P).passages.some((x) => x.id === "l2-chicks"), "a bad quiz never hides the reading in Read Together");
  p.hidden = true;
  const h = validateFluency(base, P);
  assert.deepEqual(h.errors, []);
  assert.ok(h.warnings.some((w) => /hidden, not finished.*questions/.test(w)));
  delete p.hidden; p.quiz = good();
  assert.deepEqual(validateFluency(base, P).errors, []);
  // Read Together's own data is the same with or without the questions
  assert.deepEqual(cleanFluency(base, P), before);
  assert.ok(!JSON.stringify(cleanFluency(base, P)).includes('"quiz"'));
  assert.deepEqual(checkPassage(p, makeLexicon(P, base), P).errors, checkPassage({ ...p, quiz: undefined }, makeLexicon(P, base), P).errors);
});

test("a draft is used only when the reading has no questions of its own and its text is the one the draft was written for", () => {
  const p = doc.passages.find((x) => x.id === "l2-chicks"), d = drafts["l2-chicks"];
  // 1. no questions of its own, same text: the draft
  assert.equal(pickQuiz(p, drafts).from, "draft");
  assert.deepEqual(pickQuiz(p, drafts).quiz, d.quiz);
  // 2. his own questions always win
  const own = pickQuiz({ ...p, quiz: good() }, drafts);
  assert.deepEqual([own.from, own.quiz], ["studio", good()]);
  assert.equal(pickQuiz({ ...p, quiz: [] }, drafts).from, "draft", "an empty list is no questions");
  assert.equal(pickQuiz({ ...p, quiz: good().slice(0, 1) }, drafts), null, "questions of his own that aren't right: none, and no draft sneaks in");
  // 3. he rewrote the story: no draft (a changed word, an added page, a changed space-only page counts as the same)
  assert.equal(pickQuiz({ ...p, pages: [p.pages[0].replace("six", "five"), ...p.pages.slice(1)] }, drafts), null);
  assert.equal(pickQuiz({ ...p, pages: [...p.pages, "More."] }, drafts), null);
  assert.equal(pickQuiz({ ...p, pages: p.pages.map((t) => ` ${t} `) }, drafts).from, "draft");
  // nothing for a reading without a draft, and bad input never throws
  assert.equal(pickQuiz(doc.passages.find((x) => x.id === "l1-rex"), drafts), null);
  for (const bad of [null, 5, {}, { id: "l2-chicks" }, { id: "l2-chicks", pages: "x" }]) assert.doesNotThrow(() => pickQuiz(bad, drafts));
  for (const bad of [null, [], "x", { "l2-chicks": null }, { "l2-chicks": { text: textHash(p.pages), quiz: "x" } }]) assert.equal(pickQuiz(p, bad), null);
});

test("the draft questions: twenty-seven real little stories, written by the rules the owner will judge them by", () => {
  const ids = Object.keys(drafts);
  assert.equal(ids.length, 27);
  const skills = new Set(), spots = [0, 0, 0];
  for (const id of ids) {
    const p = doc.passages.find((x) => x.id === id), d = drafts[id];
    assert.ok(p, `${id} is a reading in Read Together`);
    assert.ok(p.pages.length >= 3 && sentencesIn(p) >= 6, `${id} is a story with things happening`);
    assert.ok(p.level >= 2 && p.level <= 9, `${id} is a 1st to 5th grade level`);
    assert.equal(d.text, textHash(p.pages), `${id}: the text hash matches the story`);
    assert.deepEqual(checkQuiz(d.quiz), [], id);
    assert.ok(d.quiz.length >= 3 && d.quiz.length <= 4, id);
    for (const x of d.quiz) {
      skills.add(x.skill); spots[x.answer]++;
      assert.ok(x.q.split(/\s+/).length <= 12, `question too long: ${x.q}`);
      for (const c of x.choices) {
        assert.ok(c.split(/\s+/).length <= 6, `answer too long: ${c}`);
        assert.ok(!/all of|none of|both|\bor\b/i.test(c), `no trick answers: ${c}`);
      }
      const lens = x.choices.map((c) => c.length);
      assert.ok(Math.max(...lens) - Math.min(...lens) <= 14, `answers about the same length: ${x.choices}`);
      assert.ok(/[?]$/.test(x.q), x.q);
    }
    assert.equal(new Set(d.quiz.map((x) => x.q)).size, d.quiz.length, `${id}: no question twice`);
  }
  assert.deepEqual([...skills].sort(), Object.keys(QUIZ_SKILLS).sort(), "all five kinds of question are covered across the stories");
  assert.ok(spots.every((n) => n >= 3), `the right answer is in every position: ${spots}`);
  assert.ok(Math.max(...spots) - Math.min(...spots) <= 2, `and about evenly: ${spots}`);
});
const sentencesIn = (p) => p.pages.join(" ").split(/[.!?]+\s/).length;

test("a quiz saved in the Studio is kept by the server and still never reaches Read Together's own readings", async () => {
  const files = new Map(); let n = 0;
  const obj = (key) => { const f = files.get(key); return f && { key, etag: f.etag, httpEtag: `"${f.etag}"`, size: f.body.length, body: f.body, json: async () => JSON.parse(f.body), text: async () => f.body }; };
  const r2 = { files, async get(k) { return obj(k) ?? null; }, async put(k, body) { const etag = `e${++n}`; files.set(k, { body: String(body), etag }); return { etag }; },
    async list({ prefix }) { return { objects: [...files.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: 1 })), truncated: false }; } };
  const e = { ADMIN_KEY: "secret", CODES: { get: async () => null, put: async () => {}, list: async () => ({ keys: [], list_complete: true }) }, WATCH_MEDIA: r2,
    ASSETS: { fetch: async (req) => (String(req.url ?? req).endsWith("/data/fluency.json") ? new Response(read("fluency.json")) : new Response("hub")) } };
  const call = (method, body) => worker.fetch(new Request("https://angelio.org/api/admin/studio/fluency", { method, headers: { "x-admin-key": "secret" }, body }), e);
  const lib = (await (await call("GET")).json()).library;
  const bad = structuredClone(lib); bad.passages.find((x) => x.id === "l2-chicks").quiz = good().slice(0, 1);
  const refused = await call("POST", JSON.stringify(bad));
  assert.equal(refused.status, 400);
  assert.match((await refused.json()).errors.join(" "), /questions/);
  const ok = structuredClone(lib); ok.passages.find((x) => x.id === "l2-chicks").quiz = good();
  assert.ok((await (await call("POST", JSON.stringify(ok))).json()).ok);
  const live = await (await worker.fetch(new Request("https://angelio.org/api/content/fluency"), e)).json();
  assert.deepEqual(live.passages.find((x) => x.id === "l2-chicks").quiz, good());
  assert.equal(pickQuiz(live.passages.find((x) => x.id === "l2-chicks"), drafts).from, "studio");
});

test("Read Aloud's copy of the quiz rules is exactly the hub's (a test, because the two apps are deployed apart)", () => {
  const a = fs.readFileSync(new URL("../public/js/story-quiz.js", import.meta.url), "utf8");
  const b = fs.readFileSync(new URL("../../apps/read/public/js/story-quiz.js", import.meta.url), "utf8");
  assert.equal(b, a);
});

test("Read Aloud's copy of the word lists (tap a story word) is exactly the hub's", () => {
  const a = fs.readFileSync(new URL("../public/js/fluency-words.js", import.meta.url), "utf8");
  const b = fs.readFileSync(new URL("../../apps/read/public/js/fluency-words.js", import.meta.url), "utf8");
  assert.equal(b, a);
});

test("the pages that need the files have them: hub offline list, Studio page", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["/js/story-quiz.js", "/data/fluency-quiz.json"]) assert.ok(sw.includes(`"${f}"`), f);
});
