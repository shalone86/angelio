// Every word of every Kindergarten sentence must be readable when the child meets it: sounded out from the
// sounds taught so far, or a heart word ("Meet …" lessons) already taught. Read Together's word rules
// (hub/public/js/fluency-words.js) split each word into chunks; this walks Letter Lane's menu in order.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../public/js/phonics.js";
import { rebuildStages, allStages, SIGHT_LESSONS, HEART_LESSONS, makeStage, PER_STAGE } from "../public/js/reading.js";
import { LESSONS } from "../public/js/lessons.js";
import { applyPatterns } from "../public/js/content.js";
import { makeLexicon } from "../../../hub/public/js/fluency-words.js";

const lex = makeLexicon(P);
const CONSONANT = /^[bcdfghjklmnpqrstvwxyz]$/; // all 26 letters' sounds are taught in PreK; vowels one lesson at a time
const clean = (t) => t.toLowerCase().replace(/[^a-z' ]/g, "").split(" ").filter(Boolean);

/** Untaught words of every Kindergarten (and PreK) lesson with sentences, in menu order: [{ id, words }]. */
export function untaughtByLesson(stages = allStages()) {
  const tokens = new Set(), known = new Set(), hearts = new Set();
  const specOk = (spec) => spec.split("|").every((t) => CONSONANT.test(t) || tokens.has(t));
  const decodable = (w, depth = 0) => {
    if (hearts.has(w) || known.has(w)) return true;
    if (lex.hearts.has(w)) return false; // Read Together calls it a heart word (is, I, my, to…): sound rules don't apply, it must be taught
    const a = lex.analyze(w);
    if (a.kind !== "chunks") return false;
    if (a.syl) return depth < 2 && a.spec.split("|").every((part) => decodable(part, depth + 1)); // sun|set: two little words
    return specOk(a.spec);
  };
  const out = [];
  for (const s of stages.filter((x) => x.grade <= 2)) {
    if (s.type === "sight") for (const [w] of SIGHT_LESSONS[s.id] ?? []) hearts.add(w.toLowerCase());
    if (s.type !== "phonics") continue;
    const p = P.patternById(s.pattern);
    for (const spec of [...p.pictures.map((x) => x[0]), ...p.words]) {
      if (!p.syllables) for (const t of spec.split("|")) tokens.add(t);
      known.add(P.wordOf(spec).toLowerCase());
    }
    const bad = [...new Set(p.sentences.flatMap(([t]) => clean(t)).filter((w) => !decodable(w)))];
    if (bad.length) out.push({ id: s.id, words: bad });
  }
  return out;
}

test("Kindergarten: every sentence word is sounded out from taught sounds, or a heart word taught before it", () => {
  const bad = untaughtByLesson();
  assert.deepEqual(bad, [], "untaught words per lesson:\n" + bad.map((b) => `  ${b.id}: ${b.words.join(", ")}`).join("\n"));
});

test("the check itself bites: with no heart lessons the known gaps are found", () => {
  const none = untaughtByLesson(allStages().filter((s) => s.type !== "sight"));
  const all = none.flatMap((b) => b.words);
  for (const w of ["is", "see", "i", "the"]) assert.ok(all.includes(w), w);
  assert.equal(untaughtByLesson(allStages().filter((s) => s.type !== "sight")).find((b) => b.id === "k-short-a")?.words.includes("a"), true);
});

test("PreK has no sentences to check", () => {
  for (const s of allStages().filter((x) => x.grade === 1)) assert.notEqual(s.type, "phonics", s.id);
});

test("each heart lesson sits just before the lesson it is for, in that lesson's level, with a card read aloud", () => {
  const all = allStages(), ids = all.map((s) => s.id);
  for (const h of HEART_LESSONS) {
    const i = ids.indexOf(h.id), next = all.find((s, k) => k > i && s.type !== "sight");
    assert.ok(i >= 0, `${h.id} is in the menu`);
    assert.equal(next.id, h.before, `${h.id} comes right before ${h.before}`);
    assert.equal(all[i].level, next.level); assert.equal(all[i].grade, 2);
    assert.ok(/^Meet /.test(h.title), "starts with Meet (Today's Lesson treats it as an intro)");
    assert.ok(h.words.length >= 2 && h.words.length <= 3, `${h.id}: 2 or 3 words`);
    for (const [w, phrase] of h.words) {
      assert.ok(phrase.split(" ").includes(w), `${h.id}: "${phrase}" says ${w}`);
      assert.ok(LESSONS[h.id].voice.includes(phrase[0].toUpperCase() + phrase.slice(1)), `${h.id}: card reads ${phrase}`);
    }
  }
  for (const id of ["k-short-a", "k-short-i", "k-short-o", "k-blend", "k-build", "k-short-u", "k-short-e", "k-ck", "k-compound", "k-plural-s", "k-sentences"]) assert.ok(ids.includes(id), `${id} (saved progress) still exists`);
});

test("heart lessons: valid questions over many seeds, every word asked, three different choices", () => {
  for (const h of HEART_LESSONS) {
    const stage = allStages().find((s) => s.id === h.id), words = h.words.map(([w]) => w);
    for (let seed = 1; seed < 300; seed++) {
      const qs = makeStage(stage, seed);
      assert.equal(qs.length, PER_STAGE);
      assert.deepEqual(new Set(qs.map((q) => q.answer)), new Set(words), `${h.id}: every word is asked`);
      for (const q of qs) {
        assert.equal(q.type, "sight");
        const vals = q.choices.map((c) => c.word);
        assert.equal(vals.length, 3); assert.equal(new Set(vals).size, 3); assert.ok(vals.includes(q.answer));
        assert.ok(q.say.includes(q.phrase) && !/undefined|NaN/.test(q.say + q.prompt));
      }
    }
  }
});

test("a Studio copy of the lessons never hides the heart lessons; a lesson it deleted takes its heart lessons with it", () => {
  const built = P.PATTERNS.map((p) => JSON.parse(JSON.stringify(p)));
  try {
    applyPatterns(built.filter((p) => p.id !== "k-short-o").reverse().concat([])); // an old saved copy: one lesson deleted, order changed
    rebuildStages();
    const ids = allStages().map((s) => s.id);
    for (const h of HEART_LESSONS) assert.equal(ids.includes(h.id), ids.includes(h.before), `${h.id} follows ${h.before}`);
    assert.ok(ids.includes("k-heart-is-i") && !ids.includes("k-heart-has-to"));
  } finally { applyPatterns(built); rebuildStages(); }
});
