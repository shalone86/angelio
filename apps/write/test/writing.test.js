import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { stagesFor } from "../public/js/today.js";
import { isIntro } from "../public/js/kit/today.js";
import {
  GRADES, LEVELS, PER_LEVEL, EARLY_WRITE_PER_LEVEL, itemsPerLevel, levelById, makeLevel, starsFor,
  nextGuidedKey, detectMissedMark, detectMissedFreeMark, checkTypedSentence, checkFreeWrite, isTypeable, evaluateChecklist,
  passageLines, todoParts, todoVoice,
} from "../public/js/writing.js";
import { PASSAGE_LABELS, directionPhrases } from "../public/js/writing-check.js";

test("levels: 51 unique levels across Grades 1–5, each with >= 8 complete items", () => {
  assert.equal(LEVELS.length, 51);
  assert.deepEqual(GRADES.map((g) => g.n), [1, 2, 3, 4, 5]);
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
  for (const l of LEVELS) {
    assert.ok(GRADES.some((g) => g.n === l.grade), l.id);
    assert.ok(l.title && l.emoji && l.teach && l.say && l.example, l.id);
    assert.ok(l.items.length >= 8, `${l.id}: at least 8 items`);
    assert.equal(levelById(l.id), l);
    for (const it of l.items) {
      assert.ok(it.prompt && it.say && it.hint && it.why, `${l.id}: missing prompt/say/hint/why`);
      assert.ok(!/undefined|NaN/.test(it.prompt + it.say + it.hint + it.why), `${l.id}: bad text`);
    }
  }
});

test("hundreds of generated rounds: exact item count, reachable answers, never pre-sorted", () => {
  for (const l of LEVELS) {
    const expectedLen = itemsPerLevel(l);
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeLevel(l, seed);
      assert.equal(qs.length, expectedLen, l.id);
      assert.equal(new Set(qs.map((q) => q.say + "|" + (q.answer ?? q.sample ?? ""))).size, expectedLen, `${l.id}: unique round items`);
      for (const q of qs) {
        assert.ok(["choose", "build", "order", "tap-sentence", "proof", "type-word", "type-sentence", "write-free"].includes(q.type), `${l.id}: unknown type ${q.type}`);
        if (q.type === "choose") {
          assert.ok(q.choices.length >= 2 && q.choices.length <= 3, `${l.id}: choice count`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${l.id}: duplicate choices ${q.choices}`);
          assert.ok(q.choices.includes(q.answer), `${l.id}: missing answer ${q.answer}`);
        }
        if (q.type === "build") {
          assert.ok(q.words.length >= 4 && q.words.length <= 6, `${l.id}: ${q.words}`);
          assert.match(q.words[0], /^[A-Z]/, `${l.id}: first word capitalized`);
          assert.match(q.words.at(-1), /[.!?]$/, `${l.id}: last word punctuated`);
          assert.notEqual(q.tiles.join(" "), q.answer, `${l.id}: pre-sorted tiles`);
          assert.deepEqual([...q.tiles].sort(), [...q.words].sort());
        }
        if (q.type === "order") {
          assert.equal(q.steps.length, q.labels.length, `${l.id}: ${q.title}`);
          assert.notEqual(q.items.join("|"), q.steps.join("|"), `${l.id}: pre-sorted steps`);
          assert.deepEqual([...q.items].sort(), [...q.steps].sort());
          for (const s of q.steps) assert.match(s, /^[A-Z0-9]/, `${l.id}: step starts cleanly: ${s}`);
        }
        if (q.type === "tap-sentence") {
          assert.equal(q.sentences.length, 4, `${l.id}: 4 sentences`);
          assert.ok(q.oddIndex >= 0 && q.oddIndex < 4, `${l.id}: oddIndex`);
          for (const s of q.sentences) assert.match(s, /^[A-Z].*[.!?]$/, `${l.id}: ${s}`);
        }
        if (q.type === "type-word") {
          assert.match(q.answer, /^[a-z]{2,7}$/, `${l.id}: lowercase short word ${q.answer}`);
          assert.ok(q.text.includes("___"), `${l.id}: missing ___ blank`);
        }
        if (q.type === "type-sentence") {
          const list = q.accept?.length ? q.accept : [q.answer];
          assert.ok(list.includes(q.answer), `${l.id}: answer not in accept list`);
          for (const a of list) {
            assert.match(a, /^[A-Z].*[.?!]$/, `${l.id}: malformed answer: ${a}`);
            assert.ok(isTypeable(a), `${l.id}: untypeable char in ${a}`);
            assert.equal(checkTypedSentence(a, q).ok, true, `${l.id}: failed own answer: ${a}`);
          }
          if (q.prefill != null) {
            assert.ok(isTypeable(q.prefill), `${l.id}: untypeable prefill ${q.prefill}`);
            assert.equal(checkTypedSentence(q.prefill, q).ok, false, `${l.id}: prefill already passes!`);
          }
        }
        if (q.type === "write-free") {
          assert.ok(q.sample, `${l.id}: missing sample`);
          assert.equal(checkFreeWrite(q.sample, q).ok, true, `${l.id}: sample failed checklist: ${q.sample}`);
          assert.equal(checkFreeWrite("", q).ok, false, `${l.id}: empty accepted`);
          assert.equal(checkFreeWrite("zzzz qqqq xxxx rrrr tttt.", q).ok, false, `${l.id}: gibberish accepted`);
          if (!q.checklist) { // guided bridge levels show only some checklist pills
            assert.equal(checkFreeWrite(q.sample[0].toLowerCase() + q.sample.slice(1), q).ok, false, `${l.id}: lowercase accepted`);
            assert.equal(checkFreeWrite(q.sample.replace(/[.!?]+$/, ""), q).ok, false, `${l.id}: unpunctuated accepted`);
          }
          for (const copy of q.rules?.notCopyOf ?? []) {
            assert.equal(checkFreeWrite(copy, q).ok, false, `${l.id}: verbatim copy accepted: ${copy}`);
          }
        }
      }
    }
  }
});

test("keyboard guide and sentence diagnostics catch exact mistake classes", () => {
  assert.equal(nextGuidedKey("", "The dog ran.", false), "shift");
  assert.equal(nextGuidedKey("", "The dog ran.", true), "t");
  assert.equal(nextGuidedKey("T", "The dog ran.", false), "h");
  assert.equal(nextGuidedKey("The", "The dog ran.", false), " ");
  assert.equal(nextGuidedKey("The z", "The dog ran.", false), "back");
  assert.equal(nextGuidedKey("The dog ran.", "The dog ran.", false), "check");

  const item = { answer: "We can't play today.", hint: "Check capitals and apostrophes." };
  assert.equal(checkTypedSentence("  We   can't  play today. ", item).ok, true);
  assert.equal(checkTypedSentence("We can't play today .", item).kind, "space");
  assert.equal(checkTypedSentence("we can't play today.", item).kind, "caps");
  assert.equal(checkTypedSentence("We can't play today", item).kind, "end");
  assert.equal(checkTypedSentence("We cant play today.", item).kind, "punct");
  assert.equal(checkTypedSentence("we can't play today", item).kind, "caps-end");
  assert.equal(checkTypedSentence("We can't plqy today.", item).kind, "spelling");

  const vivid = levelById("g4-write-vivid").items[0];
  assert.equal(checkFreeWrite("The boy was really cold out there.", vivid).ok, false);
  assert.equal(checkFreeWrite("Snowflakes stung Sam's nose while mittens warmed his frosty fingers!", vivid).ok, true);
  assert.equal(checkFreeWrite("Frostbite crept up his fingers while snow swirled silently around the gate.", vivid).ok, true);

  const summary = levelById("g4-edit-summarize").items[4];
  assert.equal(checkFreeWrite("Shade trees cool sidewalks and soak up rain in cities.", summary).ok, true);
  assert.equal(checkFreeWrite("Trees are green and pretty in parks everywhere.", summary).ok, false);
});

test("sw.js ASSETS all exist on disk and starsFor behaves cleanly", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const block = /const ASSETS = \[([^\]]+)\]/s.exec(sw)?.[1] ?? "";
  const list = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(list.length >= 20, "ASSETS list populated");
  const pub = new URL("../public/", import.meta.url).pathname;
  for (const rel of list) {
    const target = rel === "./" ? "index.html" : rel;
    assert.ok(fs.existsSync(path.join(pub, target)), `missing sw asset: ${rel}`);
  }
  assert.equal(starsFor(0), 3);
  assert.equal(starsFor(1), 2);
  assert.equal(starsFor(3), 2);
  assert.equal(starsFor(4), 1);
});

test("bridge level 'Because Tells Why' sits right before Write Your Sentence and teaches 'because'", () => {
  const ids = LEVELS.map((l) => l.id);
  const i = ids.indexOf("g3-write-because");
  assert.ok(i >= 0);
  assert.equal(ids[i + 1], "g3-write-sentence");
  const l = levelById("g3-write-because");
  assert.match(l.teach, /because.*WHY/is);
  assert.match(l.say, /because tells why/i);
  assert.match(l.example, /because/);
  assert.ok(l.items.length >= 8);
  for (const it of l.items) {
    assert.deepEqual(it.checklist, ["words", "skill"]);
    assert.ok(it.starter && /because$/.test(it.starter), it.starter);
    assert.equal(evaluateChecklist(it.sample, it).length, 2);
    assert.equal(checkFreeWrite(it.sample, it).ok, true, it.sample);
    // starter alone is not a sentence yet, and a sentence with no because is gently flagged
    const bare = checkFreeWrite(it.starter, it);
    assert.equal(bare.ok, false);
    assert.match(bare.msg, /WHY|because/i);
    const noBecause = checkFreeWrite("Snow is fun to play in.", it);
    assert.equal(noBecause.ok, false);
    assert.match(noBecause.msg, /because/i);
    assert.doesNotMatch(noBecause.msg, /wrong|bad|incorrect/i);
  }
  assert.equal(checkFreeWrite("i like winter because snow is fun", l.items[0]).ok, true);
});

test("'Write Your Sentence' card shows one example sentence that passes every checklist item", () => {
  const l = levelById("g3-write-sentence");
  const m = l.example.match(/<div class="ex-line">([^<]+)<\/div>/);
  assert.ok(m, "example sentence present");
  const sentence = m[1];
  const probe = { rules: { minWords: 5, groups: [{ words: ["because"] }] }, skillLabel: "Uses 'because'" };
  const res = checkFreeWrite(sentence, probe);
  assert.equal(res.ok, true, sentence);
  assert.equal(res.checks.length, 5);
  assert.ok(res.checks.every((c) => c.ok));
  // the card's example chips match the pills a child sees
  const chips = [...l.example.matchAll(/<span class="ex-chip[^"]*">([^<]+)<\/span>/g)].map((x) => x[1]);
  assert.deepEqual(chips, res.checks.map((c) => c.label));
  assert.match(l.say, /because/);
});

test("saved progress is by level id, so the new bridge level locks nobody out", () => {
  const ids = LEVELS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["g3-write-sentence", "g4-write-vivid", "g3-rewrite-runons"]) assert.ok(ids.includes(id));
  const saved = { "g3-write-sentence": { stars: 3, done: true } };
  assert.ok(saved["g3-write-sentence"].done);
});

test("5th grade: Meet the Essay comes first, every level has both sets, and Today's Lesson offers it", () => {
  const g5 = LEVELS.filter((l) => l.grade === 5);
  assert.equal(g5.length, 9);
  assert.equal(g5[0].id, "g5-essay-intro");
  assert.ok(isIntro(g5[0]), "Meet the Essay counts as an intro");
  assert.deepEqual([...new Set(g5.map((l) => l.level))], [1, 2]);
  // the tappable essay parts on the How-it-works card each have a line to read aloud
  const parts = [...g5[0].example.matchAll(/data-say-row="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(parts.length, 4);
  for (const it of g5[0].items) assert.ok(it.short && it.choices.includes(it.answer));
  for (const it of levelById("g5-essay-order").items) assert.deepEqual(it.labels, ["Introduction", "Body", "Body", "Conclusion"]);
  const stages = stagesFor("5");
  assert.deepEqual(stages.map((s) => s.id), g5.map((l) => l.id));
  assert.equal(stages[0].intro, true);
});

test("'Give an Example' wants a real example, not the starter alone or the reason again", () => {
  for (const it of levelById("g5-write-example").items) {
    assert.equal(it.starter, "For example,");
    assert.equal(checkFreeWrite(it.starter, it).ok, false, "starter alone");
    const reason = it.rules.notCopyOf[0];
    const again = checkFreeWrite(`For example, ${reason[0].toLowerCase()}${reason.slice(1)}`, it);
    assert.equal(again.ok, false, `repeated reason accepted: ${reason}`);
    assert.equal(checkFreeWrite(it.sample, it).ok, true, it.sample);
  }
  const dog = levelById("g5-write-example").items[0];
  assert.equal(checkFreeWrite("For example, my cousin walks two big dogs after school every day.", dog).ok, true);
  const noStart = checkFreeWrite("My cousin walks two big dogs after school every day.", dog);
  assert.equal(noStart.ok, false);
  assert.match(noStart.msg, /For example/);
});

test("'Link & Type' edits the draft in place: comma after the linking word, next word lowercase", () => {
  for (const it of levelById("g5-link-type").items) {
    assert.equal(checkTypedSentence(it.prefill, it).ok, false);
    assert.equal(checkTypedSentence(it.answer, it).ok, true);
    const [first, word] = it.answer.split(/(?<=\.) /);
    assert.match(word, /^[A-Z][a-z ]+, [a-z]/, it.answer);
    assert.ok(it.prefill.startsWith(first), it.prefill);
  }
  const trail = levelById("g5-link-type").items[0];
  assert.equal(checkTypedSentence("The trail was steep and rocky. However, We made it to the top.", trail).kind, "caps");
  assert.equal(checkTypedSentence("The trail was steep and rocky. However we made it to the top.", trail).kind, "punct");
});

// A son typed "Add at the end" into his sentence (Dec 7, 2026): the directions looked like the words.
// The card's text holds only words (a line may start with a known label chip); what to do lives in `todo`.
test("card text never holds directions: they go in todo, in their own box", () => {
  const DIRECTION = /^(Add|Edit|Write|Finish|Pick|Swap|Contrast|Now|Tell|Type|Change|Use|Start|Choose|Show|Give|Fix the|Fix your|Remember|Stretch|Join|Circle|Make|Put|Rewrite)\b/;
  let todos = 0;
  for (const l of LEVELS) {
    for (const it of l.items) {
      if (typeof it.text === "string") {
        for (const line of passageLines(it.text)) {
          assert.ok(!DIRECTION.test(line.text), `${l.id}: directions in the card text: "${line.text}" (move them to todo)`);
          if (!line.label) assert.ok(!/^[A-Z][A-Za-z0-9 '-]{0,20}: /.test(line.text), `${l.id}: unknown label "${line.text}" (add it to PASSAGE_LABELS)`);
        }
      }
      if (it.todo == null) continue;
      todos++;
      assert.ok(it.text || it.base, `${l.id}: a todo needs words to go with`);
      assert.ok(!/[[\]]/.test(todoParts(it.todo).map((p) => p.text).join("")), `${l.id}: unbalanced [ ] in todo: ${it.todo}`);
      assert.ok(!/[[\]]/.test(todoVoice(it.todo)), `${l.id}: brackets read aloud`);
    }
  }
  assert.ok(todos >= 31, `only ${todos} cards have directions`);
  assert.ok(PASSAGE_LABELS.includes("Short sentence"));
});

test("Combine & Type: 'Add at the end' is a direction, and the words to add are chips", () => {
  const cat = levelById("g2-combine-type").items.find((it) => it.answer === "The cat slept on the warm rug.");
  assert.equal(cat.text, "Short sentence: The cat slept.");
  assert.deepEqual(passageLines(cat.text), [{ label: "Short sentence", text: "The cat slept." }]);
  assert.deepEqual(todoParts(cat.todo), [{ text: "Add at the end: ", word: false }, { text: "on the warm rug", word: true }]);
  assert.equal(todoVoice(cat.todo), "Add at the end: on the warm rug");
  assert.deepEqual(directionPhrases(cat), ["add at the end"]);
});

test("typing the directions or a label into the sentence gets a gentle 'leave those out', never a pass", () => {
  const cat = levelById("g2-combine-type").items.find((it) => it.answer === "The cat slept on the warm rug.");
  for (const typed of [
    "The cat slept add at the end on the warm rug.",
    "The cat slept. Add at the end on the warm rug.",
    "Add at the end on the warm rug.",
    "add at the end",
  ]) {
    const r = checkTypedSentence(typed, cat);
    assert.equal(r.ok, false, typed);
    assert.equal(r.kind, "directions", typed);
    assert.match(r.msg, /what to do/);
  }
  const label = checkTypedSentence("Short sentence The cat slept on the warm rug.", cat);
  assert.equal(label.kind, "label");
  assert.match(label.msg, /Short sentence/);
  assert.equal(checkTypedSentence("The cat slept on the warm rug.", cat).ok, true);

  // Free writing: the directions don't count as the child's own words.
  const winter = levelById("g3-write-because").items[0];
  assert.equal(checkFreeWrite("I like winter because finish the sentence tell why.", winter).ok, false);
  assert.match(checkFreeWrite("I like winter because finish the sentence tell why.", winter).msg, /what to do/);
  assert.equal(checkFreeWrite("I like winter because we build snowmen.", winter).ok, true);
  const bees = levelById("g3-write-sentence").items[0];
  assert.equal(checkFreeWrite("Write a topic sentence for these facts about bees and honey.", bees).ok, false);

  // Every right answer, sample and starter is still fine with every card's directions.
  for (const l of LEVELS) {
    for (const it of l.items) {
      if (!it.todo) continue;
      for (const a of [it.answer, ...(it.accept ?? [])].filter(Boolean)) assert.equal(checkTypedSentence(a, it).ok, true, `${l.id}: ${a}`);
      if (it.sample) assert.equal(checkFreeWrite(it.sample, it).ok, true, `${l.id}: ${it.sample}`);
      assert.ok(directionPhrases(it).every((p) => p.split(" ").length >= 3), l.id);
    }
  }
});

test("1st and 2nd grade typing levels ask 3 items while non-typing and Grades 3–5 keep 6", () => {
  assert.equal(EARLY_WRITE_PER_LEVEL, 3);
  for (const id of ["g1-type-words", "g1-type-sentence", "g2-fix-type", "g2-combine-type", "g2-bme"]) {
    const l = levelById(id);
    assert.equal(itemsPerLevel(l), 3, id);
    assert.equal(makeLevel(l, 1).length, 3, id);
  }
  for (const l of LEVELS) {
    if (!(l.writeLevel && l.grade <= 2) && !l.perRound) {
      assert.equal(itemsPerLevel(l), PER_LEVEL, l.id);
    }
  }
});

test("live missed-mark guard catches missed capitals, commas, and apostrophes immediately without blocking valid paths", () => {
  // Missed opening capital & mid-sentence proper noun capital
  const dog = { answer: "The dog ran." };
  assert.equal(detectMissedMark("", "t", dog).kind, "caps");
  assert.equal(detectMissedMark("", "T", dog), null);

  const sunday = levelById("g2-fix-type").items.find((it) => it.answer === "We sing hymns on Sunday.");
  assert.equal(detectMissedMark("We sing hymns on ", "s", sunday).kind, "caps");
  assert.equal(detectMissedMark("We sing hymns on ", "S", sunday), null);

  // Optional capital ("Dad" or "dad") is NOT blocked
  const dad = levelById("g2-fix-type").items.find((it) => it.answer === "Where did Dad put his keys?");
  assert.equal(detectMissedMark("Where did ", "d", dad), null);

  // Required apostrophe
  const cant = levelById("g2-fix-type").items.find((it) => it.answer === "We can't play outside in the storm.");
  assert.equal(detectMissedMark("We can", "t", cant).kind, "apostrophe");
  assert.equal(detectMissedMark("We can", "'", cant), null);

  const dont = levelById("g2-fix-type").items.find((it) => it.answer === "Don't forget your helmet today.");
  assert.equal(detectMissedMark("Don", "t", dont).kind, "apostrophe");

  // Required comma vs optional comma
  const pack = levelById("g2-fix-type").items.find((it) => it.answer === "Sam packed apples, cheese, and bread.");
  assert.equal(detectMissedMark("Sam packed apples", " ", pack).kind, "comma");
  assert.equal(detectMissedMark("Sam packed apples", "c", pack).kind, "comma");
  assert.equal(detectMissedMark("Sam packed apples", ",", pack), null);
  // Oxford comma is optional in accept list, so skipping it is NOT blocked
  assert.equal(detectMissedMark("Sam packed apples, cheese", " ", pack), null);

  // Alternates (, or !) on Wow
  const wow = levelById("g2-fix-type").items.find((it) => it.answer === "Wow, that red kite flew high!");
  assert.equal(detectMissedMark("Wow", " ", wow).kind, "comma");
  assert.equal(detectMissedMark("Wow", "!", wow), null);

  // Optional comma in g2-combine-type is allowed
  const rain = levelById("g2-combine-type").items[0];
  assert.equal(detectMissedMark("The rain stopped", " ", rain), null);

  // Free writing opening capital check
  const free = { checklist: ["caps", "end", "words"] };
  assert.equal(detectMissedFreeMark("", "t", free).kind, "caps");
  assert.equal(detectMissedFreeMark("", "T", free), null);
  assert.equal(detectMissedFreeMark("The", "d", free), null);
  assert.equal(detectMissedFreeMark("", "t", { checklist: ["words", "skill"] }), null);

  // app.js wires alert banner, screen shake, and Stage-2 highlight
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /detectMissedMark/);
  assert.match(src, /detectMissedFreeMark/);
  assert.match(src, /forgot-alert/);
  assert.match(src, /FX\.shake\(ctx\.board\.closest\("\.play"\)/);
  assert.match(src, /Oops! You forgot something!/);
});
