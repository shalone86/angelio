// Read Aloud's "what does it mean?" levels: one right answer in every item, wrong choices clearly wrong, clue sentences that state the
// meaning, words a child at that grade can read, the Meet cards, and the levels' place (they survive a Studio save).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as P from "../public/js/phonics.js";
import { makeLexicon, wordsOf } from "../../../hub/public/js/fluency-words.js";
import { MEANING, MEANING_CARDS, MEANING_STAGES, itemOf, withMeaning } from "../public/js/meaning.js";
import { allStages, rebuildStages, STAGES, makeStage, PER_STAGE } from "../public/js/reading.js";
import { LESSONS } from "../public/js/lessons.js";
import { applyPatterns } from "../public/js/content.js";
import { stagesFor } from "../public/js/today.js";

const IDS = Object.keys(MEANING);
const items = (id) => MEANING[id].rows.map((r) => itemOf(MEANING[id].kind, r));
const at = (f) => new URL(f, import.meta.url);

// Our own checked list: words that are close in meaning, or opposite, to each other. A wrong choice may never share a field with the word or the answer.
const FIELDS = [
  "hot cold warm cool chilly", "big little small large tiny huge tall short thick thin fat", "fast slow quick hurry rush", "happy sad glad mad angry scared afraid brave ill sick sleepy tired awake asleep weak strong",
  "wet dry damp", "old new early late first last rich poor", "on off in out up down top bottom inside outside begin end start", "sit stand go stop push pull tug toss throw leap jump walk stroll",
  "good bad clean dirty true false", "loud quiet noisy silent", "kid child", "rock stone", "road street", "mend fix repair", "talk speak", "sack bag", "gather collect", "giggle laugh", "grin smile", "simple easy hard",
  "neat tidy", "smart clever", "sink float", "deep shallow wide narrow", "empty full", "lost found", "buy sell", "day night", "light dark", "pen hat cat pig nest red",
].map((t) => new Set(t.split(" ")));
const related = (a, b) => FIELDS.some((f) => f.has(a) && f.has(b));
const STOP = new Set("a an the of to in on it is was be and or that for with at very so not she he we my as by from are can his her they them one you your out up all no".split(" "));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "").replace(/e$/, "");
const content = (t) => wordsOf(t).filter((w) => !STOP.has(w)).map(stem);

test("every level has at least 14 items, each with one answer and two different wrong choices", () => {
  for (const id of IDS) {
    const its = items(id);
    assert.ok(its.length >= 14, `${id}: ${its.length} items`);
    const seen = new Set();
    for (const it of its) {
      assert.equal(it.wrong.length, 2, `${id}: ${it.word}`);
      assert.equal(new Set([it.answer, ...it.wrong]).size, 3, `${id}: ${it.word} choices differ`);
      const key = `${it.sentence ?? ""}|${it.root ?? ""}|${it.word}`; assert.ok(!seen.has(key), `${id}: ${key} twice`); seen.add(key);
    }
  }
});

test("opposites and same-meaning words: the answer is in the checked list as a real pair, and no wrong choice is related to the word or the answer", () => {
  const OPP = "hot cold,big little,fast slow,happy sad,day night,on off,wet dry,old new,sit stand,go stop,thick thin,bad good,early late,asleep awake,lost found,clean dirty,strong weak,rich poor,dark light,true false,begin end,top bottom,inside outside,first last,sink float,empty full,brave scared,wide narrow,deep shallow,buy sell"
    .split(",").map((p) => p.split(" "));
  const SAME = "glad happy,small little,fast quick,sick ill,kid child,rock stone,road street,tug pull,toss throw,mend fix,talk speak,tiny small,simple easy,tired sleepy,afraid scared,hurry rush,leap jump,neat tidy,noisy loud,smart clever,large big,stroll walk,giggle laugh,grin smile,fix repair,gather collect,sack bag"
    .split(",").map((p) => p.split(" "));
  const isPair = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const id of IDS.filter((i) => ["opposite", "same"].includes(MEANING[i].kind))) for (const it of items(id)) {
    assert.ok(isPair(it.kind === "opposite" ? OPP : SAME, it.word, it.answer), `${id}: ${it.word} → ${it.answer} is not a checked pair`);
    for (const w of it.wrong) {
      assert.ok(!related(w, it.word) && !related(w, it.answer), `${id}: wrong choice ${w} is related to ${it.word} / ${it.answer}`);
      assert.ok(!isPair(OPP, w, it.word) && !isPair(SAME, w, it.word) && !isPair(OPP, w, it.answer) && !isPair(SAME, w, it.answer), `${id}: ${w} pairs with ${it.word}`);
    }
  }
});

test("clue sentences state the meaning: the sentence has the word, says the answer's own words, and none of the wrong choices' words", () => {
  const problems = [];
  for (const id of IDS.filter((i) => ["clue", "multi"].includes(MEANING[i].kind))) for (const it of items(id)) {
    const s = new Set(content(it.sentence));
    assert.ok(new RegExp(`\\b${it.word}`, "i").test(it.sentence), `${id}: ${it.word} is in its sentence`);
    for (const w of it.wrong) for (const c of content(w)) if (s.has(c)) problems.push(`${id}: ${it.word}: wrong choice "${w}" uses "${c}" from the sentence`);
    if (MEANING[id].kind === "clue" && !content(it.answer).some((c) => s.has(c))) problems.push(`${id}: ${it.word}: the sentence never says "${it.answer}"`);
    assert.ok(it.sentence.split(" ").length <= 22, `${id}: ${it.word}: too long`);
  }
  assert.deepEqual(problems, []);
});

test("multiple-meaning items: every word has both meanings, each with its own sentence, and the sentence fits only its own meaning", () => {
  const by = {};
  for (const it of items("g3-multiple-meaning")) (by[it.word] ??= new Set()).add(it.answer);
  for (const [w, set] of Object.entries(by)) assert.equal(set.size, 2, `${w}: two meanings`);
  for (const it of items("g3-multiple-meaning")) {
    const other = [...by[it.word]].find((a) => a !== it.answer);
    assert.ok(it.wrong.includes(other), `${it.word}: the other meaning is a wrong choice`);
    assert.ok(content(it.sentence).some((c) => content(it.answer).includes(c) || ["bird", "dog", "oak", "tree", "wrist", "river", "money", "hammer", "finger", "thumb", "sandwich", "head", "pond", "quack", "cave", "bell", "ball", "gold", "fished", "sky"].includes(c)), `${it.word}: a clue word`);
  }
});

test("prefix and suffix items: the answer says what the prefix or suffix means, and no wrong choice does", () => {
  const RULES = [[/^un/, /^not /], [/^re/, / again$/], [/^pre/, / before$/], [/^mis/, / wrong$/],
    [/ful$/, /^full of /], [/less$/, /^without /], [/(er|or)$/, /^a person who /], [/(able|ible)$/, /^able to be /], [/ous$/, /^full of /]];
  for (const id of ["g3-prefix-meaning", "g4-suffix-meaning", "g5-suffix-meaning"]) for (const it of items(id)) {
    const rules = RULES.filter(([w]) => w.test(it.word)), ok = rules.map(([, m]) => m);
    const fits = (c) => ok.some((m) => m.test(c));
    assert.ok(fits(it.answer), `${id}: ${it.word} → ${it.answer}`);
    for (const w of it.wrong) assert.ok(!fits(w), `${id}: ${it.word}: wrong choice "${w}" also fits`);
  }
});

test("root items: the root's meaning is shown, the sentence has one blank, and the answer is not a wrong choice's twin", () => {
  for (const it of items("g5-root-meaning")) {
    assert.match(it.root, /^[a-z]+ = [a-z]+$/); assert.equal(it.sentence.split("___").length, 2, it.sentence);
    const taught = ["tele", "micro", "photo", "scope", "port", "rupt", "struct", "spect", "dict", "tract", "ject", "vis"];
    assert.ok(taught.includes(it.root.split(" ")[0]), it.root);
    assert.ok(it.sentence.toLowerCase().includes(it.root.split(" ")[0]) || /^(photo|ject|rupt|dict|struct)/.test(it.root), `${it.root}: a word with the root is in the sentence`);
  }
});

test("every word a child reads is readable at that grade (sounded out at the grade's Read Together level, or taught), apart from the word being asked about", () => {
  const lex = makeLexicon(P), CAP = { 3: 4, 4: 6, 5: 7, 6: 8, 7: 9 };
  for (const [id, m] of Object.entries(MEANING)) {
    const bad = new Set();
    for (const it of items(id)) {
      const chip = new Set(it.root ? wordsOf(it.root) : []);
      const skip = new Set(["clue", "prefix", "suffix", "root"].includes(it.kind) ? [it.word.toLowerCase()] : []);
      if (id === "g5-suffix-meaning") skip.add("able");
      for (const w of wordsOf([it.sentence, it.answer, ...it.wrong, ["opposite", "same"].includes(it.kind) ? it.word : ""].filter(Boolean).join(" "))) {
        if (skip.has(w) || chip.has(w)) continue;
        const r = lex.lookup(w, CAP[m.grade]); if (r.kind === "hard" || r.kind === "unknown") bad.add(w);
      }
    }
    assert.deepEqual([...bad], [], `${id}: not readable yet`);
  }
});

test("a round has 8 different items, the answer is one of three choices, and the question is read aloud", () => {
  for (const id of IDS) for (let seed = 1; seed <= 40; seed++) {
    const qs = makeStage(MEANING_STAGES.find((s) => s.id === id), seed);
    assert.equal(qs.length, PER_STAGE);
    assert.equal(new Set(qs.map((q) => `${q.sentence ?? ""}${q.word}`)).size, PER_STAGE, `${id}: repeats`);
    for (const q of qs) {
      assert.equal(q.choices.length, 3); assert.equal(q.choices.filter((c) => c.word === q.answer).length, 1);
      assert.ok(q.say.toLowerCase().includes(q.answer.toLowerCase()) && q.prompt && q.hint && q.right, id);
    }
  }
});

test("each level sits in its grade right after the lesson it builds on, one idea per card, and tapping it needs nothing else", () => {
  const all = allStages(), ids = all.map((s) => s.id);
  for (const s of MEANING_STAGES) {
    const i = ids.indexOf(s.id), a = all[i];
    assert.ok(i > ids.indexOf(s.after), `${s.id} after ${s.after}`);
    assert.equal(a.grade, MEANING[s.id].grade); assert.equal(a.type, "meaning"); assert.ok([1, 2].includes(a.level));
    assert.ok(/^[\w-]+$/.test(s.id), "the play route takes it");
    const c = LESSONS[s.id]; assert.ok(c && /^Meet\b/.test(c.title) && c.rule && c.exampleHtml && c.voice.length > 40, `${s.id} has a Meet card`);
    assert.equal(MEANING_CARDS[s.id], c);
  }
  assert.equal(ids[ids.indexOf("g1-opposites") - 1], "g1-blends-end");
  assert.equal(MEANING_STAGES.length, IDS.length);
  assert.deepEqual(new Set(MEANING_STAGES.map((s) => s.grade)), new Set([3, 4, 5, 6, 7]));
  for (const g of [3, 4, 5, 6, 7]) assert.ok(MEANING_STAGES.filter((s) => s.grade === g).length >= 2, `grade ${g} has two`);
});

test("a Studio save with lessons deleted or reordered never drops or moves the meaning levels off their grade", () => {
  const built = P.PATTERNS.map((p) => JSON.parse(JSON.stringify(p)));
  try {
    const anchors = new Set(MEANING_STAGES.map((s) => s.after));
    applyPatterns(built.filter((p) => !anchors.has(p.id)).reverse()); rebuildStages();
    const ids = STAGES.map((s) => s.id);
    for (const s of MEANING_STAGES) {
      assert.ok(ids.includes(s.id), `${s.id} survives`);
      const x = STAGES.find((y) => y.id === s.id);
      assert.equal(x.grade, s.grade); assert.equal(x.level, s.level);
    }
    applyPatterns([]); rebuildStages();
    for (const s of MEANING_STAGES) assert.ok(STAGES.some((y) => y.id === s.id), `${s.id} survives an empty save`);
  } finally { applyPatterns(built); rebuildStages(); }
  assert.deepEqual(withMeaning(withMeaning(allStages())).map((s) => s.id), allStages().map((s) => s.id), "never added twice");
});

test("the offline list has the new file, and Today's Lesson and the skill search can find the levels", () => {
  assert.match(fs.readFileSync(at("../public/sw.js"), "utf8"), /"js\/meaning\.js"/);
  const g = stagesFor("1"); const e = g.find((x) => x.id === "g1-opposites");
  assert.ok(e && /opposite/i.test(e.about), "Today's Lesson has it with a line");
  assert.ok(stagesFor("5").some((x) => x.id === "g5-root-meaning"));
});

test("every card sentence and every item is on the page for the owner (docs/wip/learning-gaps/read-meaning.md)", () => {
  const doc = fs.readFileSync(at("../../../docs/wip/learning-gaps/read-meaning.md"), "utf8");
  for (const id of IDS) assert.ok(doc.includes(`\`${id}\``), `${id} is listed`);
  for (const id of IDS) for (const it of items(id)) assert.ok(doc.includes(it.sentence ?? it.word), `${id}: ${it.word}`);
});
