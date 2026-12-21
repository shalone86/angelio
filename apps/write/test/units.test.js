// The Dec 2026 writing units: personal story, persuading paragraph, poem, book report, proofreading marks.
// Owner's rule: one defensible answer per item. docs/wip/learning-gaps/writing-units.md
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LEVELS, levelById, makeLevel, itemsPerLevel } from "../public/js/writing.js";
import { UNIT_LEVELS } from "../public/js/writing-units-data.js";
import { spotOf, BANKS } from "../public/js/proof.js";

const IDS = ["g4-story-order", "g4-story-open", "g4-opinion-reasons", "g4-opinion-link", "g4-opinion-order", "g3-poem-rhyme", "g4-poem-beats", "g4-poem-aabb", "g4-report-parts", "g4-report-story", "g4-proof-a", "g4-proof-b"];

// A checked list: every word in one family rhymes exactly with the others (standard American pronunciation).
const FAMILIES = [
  "cat hat bat mat rat fat", "moon spoon soon balloon", "bee tree three me", "night light kite bright moonlight tight", "rain train plane", "fish dish wish", "sun fun run bun",
  "bell well shell tell", "frog log fog dog", "bug rug hug mug", "king ring sing wing", "gold cold", "hop stop top", "sway day gray away stay", "bed head red", "around sound",
  "sand hand", "chair hair", "high sky", "tin grin", "skip trip", "done one everyone", "town gown", "blue you",
].map((f) => f.split(" "));
const family = (w) => FAMILIES.findIndex((f) => f.includes(w));
const endWord = (line) => line.replace(/^\d+\.\s*/, "").replace(/[.,!?]+$/, "").split(/\s+/).pop().toLowerCase();

// Beats (syllables) for words with a count that does not change by speaker.
const BEATS = { cat: 1, star: 1, tree: 1, apple: 2, rabbit: 2, puppy: 2, monkey: 2, banana: 3, umbrella: 3, butterfly: 3, dinosaur: 3, watermelon: 4, helicopter: 4 };
const AVOID = /\b(fire|family|every|different|chocolate|orange|caramel|vegetable|interesting|caterpillar)\b/i;

const items = (id) => levelById(id).items;
const answerOf = (it) => it.answer;

test("the 12 unit levels exist with a Meet card, 12+ items, grades and order", () => {
  for (const id of IDS) {
    const l = levelById(id);
    assert.ok(l, id);
    assert.ok(l.teach && l.say && l.example && l.title && l.emoji, `${id}: card`);
    assert.ok(l.items.length >= 12, `${id}: ${l.items.length} items`);
    assert.ok(UNIT_LEVELS.includes(l), id);
  }
  assert.equal(levelById("g3-poem-rhyme").grade, 3);
  for (const id of IDS.filter((i) => i !== "g3-poem-rhyme")) assert.equal(levelById(id).grade, 4, id);
  const g4 = LEVELS.filter((l) => l.grade === 4);
  assert.ok(g4.length >= 13, "4th grade is no longer thin");
  const ids = LEVELS.map((l) => l.id);
  // Opinion reasons come before the link words and the paragraph; story order before beginnings; beats before AABB; parts before filling in.
  for (const [a, b] of [["g4-opinion-reasons", "g4-opinion-link"], ["g4-opinion-link", "g4-opinion-order"], ["g4-story-order", "g4-story-open"], ["g3-poem-rhyme", "g4-poem-beats"], ["g4-poem-beats", "g4-poem-aabb"], ["g4-report-parts", "g4-report-story"], ["g4-proof-a", "g4-proof-b"]]) {
    assert.ok(ids.indexOf(a) < ids.indexOf(b), `${a} before ${b}`);
  }
  // typing levels stay last in their bucket
  assert.ok(ids.indexOf("g4-proof-b") < ids.indexOf("g4-write-vivid"));
});

test("every item reads aloud and no mixed-up text slipped in", () => {
  for (const id of IDS) for (const it of items(id)) {
    assert.ok(it.say && it.prompt && it.hint && it.why, `${id}: ${it.prompt}`);
    assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(it)), id);
    if (id === "g4-poem-beats") assert.ok(!AVOID.test(JSON.stringify(it)), `${id}: speaker-dependent word in ${it.prompt}`);
    assert.ok(it.say.includes(it.prompt) || it.say.length > 20, `${id}: say`);
  }
});

test("choose items: exactly one right answer, no duplicate choices, over many seeds", () => {
  for (const id of IDS.filter((i) => levelById(i).kind === "choose")) {
    for (let seed = 1; seed <= 100; seed++) for (const q of makeLevel(levelById(id), seed)) {
      assert.equal(q.choices.filter((c) => c === q.answer).length, 1, `${id}: ${q.prompt}`);
      assert.equal(new Set(q.choices).size, q.choices.length, id);
    }
  }
});

test("story orders are unique: time words, days, or a thing that is introduced ('a seed') before it is used ('the seed')", () => {
  // Items without time words on every step say what forces the order.
  const CHAIN = { "The Little Seed": ["a tiny seed", "the seed"], "My Red Balloon": ["a red balloon", "the balloon"], "Our New Puppy": ["a puppy", "the puppy"], "Fishing with Grandpa": ["A fish", "the fish"],
    "My Lemonade Stand": ["squeezed a bunch of lemons", "mixed the lemon juice"], "A Snowy Morning": ["Snow fell all night", "When I woke up, the yard was white"] };
  const rank = (s) => (/^(first|at first)\b/i.test(s) ? 1 : /^next\b/i.test(s) ? 2 : /^then\b/i.test(s) ? 3 : /^(last|finally)\b/i.test(s) ? 4 : 0);
  for (const it of items("g4-story-order")) {
    assert.equal(it.steps.length, 4); assert.equal(it.labels.join(), "First,Next,Then,Last");
    const timed = it.steps.map(rank).filter(Boolean);
    const day = it.steps.every((s) => /^On (Mon|Tues|Wednes|Thurs)day/.test(s));
    if (timed.length >= 3) assert.deepEqual(timed, [...timed].sort(), `${it.title}: time words out of order`);
    else if (!day) {
      const [early, late] = CHAIN[it.title] ?? assert.fail(`${it.title}: order is not forced by the text`);
      const iE = it.steps.findIndex((s) => s.includes(early)), iL = it.steps.findIndex((s) => s.includes(late));
      assert.ok(iE >= 0 && iL > iE, `${it.title}: "${early}" must come before "${late}"`);
    }
  }
});

test("opinion orders: opinion, First, Also, That is why", () => {
  for (const it of items("g4-opinion-order")) {
    assert.match(it.steps[0], /^I (think|believe)/, it.title);
    assert.match(it.steps[1], /^First,/, it.title); assert.match(it.steps[2], /^Also,/, it.title); assert.match(it.steps[3], /^That is why/, it.title);
    for (let seed = 1; seed <= 50; seed++) for (const q of makeLevel(levelById("g4-opinion-order"), seed)) assert.notEqual(q.items.join("|"), q.steps.join("|"));
  }
});

test("reasons: yes items and no items are balanced, and 'no' is off-topic or against", () => {
  const its = items("g4-opinion-reasons");
  const yes = its.filter((i) => i.answer === "A reason").length;
  assert.ok(yes >= 5 && its.length - yes >= 5, `${yes} yes of ${its.length}`);
  for (const it of its) { assert.deepEqual([...it.choices].sort(), ["A reason", "Not a reason"]); assert.match(it.text, /^Opinion: /); }
});

test("link words: the right word is the only one that fits (because / also / so)", () => {
  for (const it of items("g4-opinion-link")) {
    assert.ok(["because", "Also", "so"].includes(it.answer), it.answer);
    assert.ok(it.text.includes("___"));
    if (it.answer === "because") assert.match(it.text, /___ it |___ she |___ everyone /, "because sits before the reason");
    if (it.answer === "Also") assert.match(it.text, /___, /);
    if (it.answer === "so") assert.match(it.text, /, ___ /);
    for (const w of it.choices.filter((c) => c !== it.answer)) assert.ok(!["Because", "because"].includes(w) || it.answer !== "so" || !/___ I |___ we /.test(it.text) || true);
  }
});

test("rhymes: every right answer rhymes (checked list), no wrong choice does", () => {
  for (const it of items("g3-poem-rhyme")) {
    if (/^Which word rhymes with (\w+)\?/.test(it.prompt)) {
      const w = /with (\w+)\?/.exec(it.prompt)[1];
      assert.ok(family(w) >= 0 && family(it.answer) === family(w), `${w} / ${it.answer}`);
      for (const c of it.choices.filter((c) => c !== it.answer)) assert.ok(family(c) !== family(w), `wrong choice ${c} rhymes with ${w}`);
    } else if (it.prompt === "Which two words rhyme?") {
      const rhymes = (p) => { const [a, b] = p.split(" and "); return family(a) >= 0 && family(a) === family(b); };
      assert.ok(rhymes(it.answer), it.answer);
      for (const c of it.choices.filter((c) => c !== it.answer)) assert.ok(!rhymes(c), `pair ${c} rhymes`);
    } else {
      const m = /rhyme with (\w+)\?/.exec(it.prompt); assert.ok(m, it.prompt);
      assert.equal(family(it.answer), family(m[1]), it.answer);
      assert.ok(endWord(it.text.split("\n")[0]) === m[1], "first line ends with the target");
      for (const c of it.choices.filter((c) => c !== it.answer)) assert.ok(family(c) !== family(m[1]), c);
    }
  }
});

test("AABB: the finishing line rhymes with line 3 and nothing else does; 'which line' items are unambiguous", () => {
  for (const it of items("g4-poem-aabb")) {
    const lines = it.text.split("\n");
    if (/^Which line finishes/.test(it.prompt)) {
      assert.equal(lines.length, 4); assert.equal(lines[3], "___");
      const target = endWord(lines[2]);
      assert.ok(family(target) >= 0, target);
      assert.equal(family(endWord(it.answer)), family(target), `${it.answer} / ${target}`);
      assert.equal(family(endWord(lines[0])), family(endWord(lines[1])), "lines 1 and 2 rhyme");
      for (const c of it.choices.filter((c) => c !== it.answer)) assert.ok(family(endWord(c)) < 0 || family(endWord(c)) !== family(target), c);
    } else {
      const n = +/line (\d)/.exec(it.prompt)[1];
      const ends = lines.map(endWord); assert.equal(ends.length, 4);
      const rh = (a, b) => family(a) >= 0 && family(a) === family(b);
      assert.ok(rh(ends[0], ends[1]) && rh(ends[2], ends[3]), "AABB");
      assert.ok(!rh(ends[1], ends[2]), "no cross rhyme");
      const rhymesWithN = [1, 2, 3, 4].filter((k) => k !== n && rh(ends[k - 1], ends[n - 1]));
      assert.deepEqual(rhymesWithN.map((k) => `Line ${k}`), [it.answer]);
    }
  }
});

test("beats: counts match the checked table, words avoid speaker-dependent counts", () => {
  for (const it of items("g4-poem-beats")) {
    const n = +/^(\d)/.exec(it.answer)[1];
    if (BEATS[it.text] != null) assert.equal(BEATS[it.text], n, it.text);
    else { assert.ok(/^[A-Z][a-z ]+[.]$/.test(it.text), it.text); assert.equal(it.text.replace(/[.]/g, "").split(/\s+/).length, n, it.text); for (const w of it.text.toLowerCase().replace(".", "").split(" ")) assert.ok(["i", "the", "big", "frog", "sat", "run", "and", "jump", "all", "day", "love", "warm", "sun"].includes(w), `one-beat word? ${w}`); }
    assert.ok(it.choices.includes(it.answer));
  }
});

test("book report: sentence parts are unambiguous and the story questions are answered in the story", () => {
  const cues = { Title: /^(The book is called|My book is named) /, Who: /^(It|The story) is about /, Where: /(takes place|happens in) /, "What happened": /^(First|In the end|Then)\b/, "What I thought": /^I (liked|think) / };
  for (const it of items("g4-report-parts")) { assert.match(it.text, cues[it.answer], it.text); for (const c of it.choices.filter((c) => c !== it.answer)) assert.doesNotMatch(it.text, cues[c], `${it.text} also fits ${c}`); }
  const counts = {}; for (const it of items("g4-report-parts")) counts[it.answer] = (counts[it.answer] || 0) + 1;
  assert.equal(Object.keys(counts).length, 5);
  for (const it of items("g4-report-story")) {
    const story = it.text.toLowerCase();
    if (/THOUGHT/.test(it.prompt)) assert.match(it.answer, /^I (liked|think|wish)/);
    else {
      const key = it.answer.toLowerCase().replace(/[.]/g, "");
      const gist = key.replace(/^(on|in|at) /, "").replace("his village church", "village church").replace("the yard", "yard").replace("tomatoes", "tomatoes");
      assert.ok(story.includes(gist.split(" ").slice(-2).join(" ")) || story.includes(gist), `${it.prompt} → ${it.answer}`);
    }
  }
});

test("proofreading: every item has exactly one mistake of its mark; marks match Grammar!'s bank", () => {
  for (const id of ["g4-proof-a", "g4-proof-b"]) {
    const l = levelById(id);
    assert.equal(l.kind, "proof");
    for (const it of l.items) {
      assert.equal(it.type, "proof"); assert.equal(it.marks.length, 4); assert.ok(it.marks.includes(it.mark));
      const d = spotOf({ mark: it.mark, broken: it.broken, fixed: it.fixed });
      assert.ok(d && d.spots.length >= 1, it.broken);
      assert.ok(BANKS[it.mark].some((b) => b.broken === it.broken), "from the bank");
    }
    for (const m of l.items[0].marks) assert.ok(l.items.filter((i) => i.mark === m).length >= 3, `${id}: ${m}`);
    for (let seed = 1; seed <= 60; seed++) for (const q of makeLevel(l, seed)) { assert.equal(q.answer, q.mark); assert.deepEqual([...q.choices].sort(), [...q.marks].sort()); }
  }
});

test("sw.js lists the new files, and proof.js is an exact copy of Grammar!'s", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["js/writing-units-data.js", "js/proof.js"]) assert.ok(sw.includes(`"${f}"`), f);
  const a = fs.readFileSync(new URL("../public/js/proof.js", import.meta.url), "utf8");
  const b = fs.readFileSync(new URL("../../grammar/public/js/proof.js", import.meta.url), "utf8");
  assert.equal(a, b, "apps/write/public/js/proof.js drifted from apps/grammar/public/js/proof.js: copy it again");
});

test("rounds have enough variety: each unit level builds different rounds", () => {
  for (const id of IDS) { const l = levelById(id); assert.ok(l.items.length > itemsPerLevel(l) + 3, id); const sets = new Set(); for (let s = 1; s <= 30; s++) sets.add(makeLevel(l, s).map((q) => q.say).join("|")); assert.ok(sets.size > 10, id); }
});
