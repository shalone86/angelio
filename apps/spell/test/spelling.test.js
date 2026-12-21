import { test } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, MINE, GRADES, makeLevel, wordOf, spellWith, parse, focusIndexes, wrongSpellings, lookAlikes, parseMyWords, sameSound, BAD_WORDS, badFoil, ALL_WORDS, PER_LEVEL, seeded, LETTER_SOUNDS, CHUNK_SOUNDS, soundIdsFor, soundSpeak, QWERTY_ROWS, usesQwerty, splitSentence, wordsUpTo, isMeet, GUIDE_POOL } from "../public/js/spelling.js";
import { stagesFor } from "../public/js/today.js";

test("words: brackets parse, magic e puts the e at the end, the tricky part is highlighted", () => {
  assert.equal(wordOf("r(ai)n"), "rain");
  assert.equal(wordOf("c(a_e)k"), "cake");
  assert.equal(spellWith("r(ai)n", "a_e"), "rane");
  assert.equal(spellWith("c(a_e)k", "ai"), "caik");
  assert.deepEqual(focusIndexes("c(a_e)k"), [1, 3]);
  assert.deepEqual(focusIndexes("lun(ch)"), [3, 4]);
  assert.deepEqual(parse("(sh)ip"), { pre: "", focus: "sh", post: "ip" });
});

test("every level is well formed: ids unique, grades known, enough words with pictures", () => {
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
  for (const l of LEVELS) {
    assert.ok(GRADES.some((g) => g.n === l.grade), l.id);
    assert.ok(l.teach && l.say && l.title && l.emoji, l.id);
    if (l.kind === "pattern") {
      assert.ok(l.words.length >= 8, `${l.id}: at least 8 words`);
      for (const [spec, emoji, sentence] of l.words) {
        assert.ok(emoji || sentence, `${spec}: a picture or a sentence`);
        assert.ok(l.alt[parse(spec).focus], `${l.id}: ${spec} has other spellings for ${parse(spec).focus}`);
      }
      assert.equal(new Set(l.words.map(([s]) => wordOf(s))).size, l.words.length, `${l.id}: no repeats`);
    }
    if (l.kind === "rule") {
      assert.ok(l.words.length >= 8, `${l.id}: at least 8 words`);
      for (const [w, base, end, emoji, foils] of l.words) {
        assert.ok(emoji && base && end, w);
        assert.ok(l.prefix ? w.startsWith(end) : true, `${w}: starts with its prefix ${end}`);
        assert.equal(foils.length, 2, `${w}: two wrong spellings`);
        assert.ok(!foils.includes(w) && new Set(foils).size === 2, `${w}: wrong spellings differ from it`);
      }
    }
  }
});

test("wrong spellings are never the word, never a real word that sounds the same, never a bad word, and always two", () => {
  for (const l of LEVELS.filter((x) => x.kind === "pattern")) for (const [spec] of l.words) for (let seed = 1; seed < 30; seed++) {
    const w = wordOf(spec);
    const wr = wrongSpellings(l, spec, seeded(seed));
    assert.equal(wr.length, 2, `${spec}: ${wr}`);
    for (const x of wr) {
      assert.notEqual(x, w);
      assert.ok(!sameSound(w, x), `${spec}: ${x} sounds the same`);
      assert.ok(!BAD_WORDS.has(x), `${spec}: ${x} is a bad word`);
    }
  }
  for (const l of LEVELS.filter((x) => x.kind === "rule")) for (const [w, , , , foils] of l.words) for (const f of foils) {
    assert.ok(!sameSound(w, f), `${w}: ${f}`);
    assert.ok(!BAD_WORDS.has(f), `${w}: ${f}`);
  }
  for (const w of ["because", "friend", "said", "church", "am", "an", "as", "at", "be", "by", "do", "go", "he", "hi", "if", "in", "is", "it", "me", "my", "no", "of", "on", "or", "ox", "so", "to", "up", "us", "we"]) {
    const alts = lookAlikes(w, seeded(3));
    assert.ok(alts.length >= 2, `${w}: ${alts}`);
    for (const a of alts) assert.ok(!badFoil(w, a), `${w} -> ${a}`);
  }
});

test("level rules: bossy r has all five teams, ai in middle, ay at end", () => {
  const bossy = LEVELS.find((l) => l.id === "g2-bossy-r");
  const focuses = new Set(bossy.words.map(([s]) => parse(s).focus));
  for (const f of ["ar", "or", "er", "ir", "ur"]) assert.ok(focuses.has(f), `missing ${f}`);
  const aiay = LEVELS.find((l) => l.id === "g2-ai-ay");
  for (const [spec] of aiay.words) {
    const { pre, focus, post } = parse(spec);
    if (focus === "ai") assert.ok(pre && post, `${spec}: ai must be in the middle`);
    if (focus === "ay") assert.equal(post, "", `${spec}: ay must be at the end`);
  }
});

test("thousands of levels: 8 questions, the answer is always reachable, no duplicate choices", () => {
  for (const l of LEVELS) for (let seed = 1; seed < 300; seed++) {
    const qs = makeLevel(l, seed);
    assert.equal(qs.length, PER_LEVEL, l.id);
    if (l.kind === "abc") {
      assert.deepEqual(qs.map((q) => q.words.length), [3, 3, 4, 4, 3, 3, 4, 4]);
    }
    for (const q of qs) {
      assert.ok(q.prompt && q.say && !/undefined|NaN/.test(q.prompt + q.say), `${l.id}: ${q.prompt} / ${q.say}`);
      if (l.kind === "rule") assert.doesNotMatch(q.say, /plus (ed|es)\b/i, `${l.id}: ${q.say}`);
      if (q.choices) {
        assert.ok(q.choices.includes(q.answer), `${l.id}: ${q.answer} in ${q.choices}`);
        assert.equal(new Set(q.choices).size, q.choices.length, `${l.id}: ${q.choices}`);
        assert.ok(q.choices.length >= 2, `${l.id}: ${q.choices}`);
        for (const c of q.choices) {
          const full = q.type === "missing" ? q.pre + c + q.post : c;
          if (full !== q.word) {
            assert.ok(!BAD_WORDS.has(full), `${l.id}: bad choice ${full}`);
            // a homophone question's choices are the words that sound the same, on purpose
            if (q.type !== "fit") assert.ok(!sameSound(q.word, full), `${l.id}: homophone ${q.word}/${full}`);
          }
        }
      }
      if (q.type === "missing") {
        for (const c of q.choices) assert.ok(!c.includes("_"), c);
        assert.equal(q.pre + q.answer + q.post, q.word);
      }
      if (q.type === "spell") {
        const left = [...q.tiles];
        for (const c of q.letters) { const i = left.indexOf(c); assert.ok(i >= 0, `${q.word}: tile ${c}`); left.splice(i, 1); }
        assert.ok(left.length >= 3 && q.tiles.length <= 14, `${q.word}: ${q.tiles}`);
      }
      if (q.type === "abc") {
        assert.ok(q.words.length >= 3);
        assert.notEqual(q.words.join(" "), q.answer, `${q.words}: already sorted`);
        const key = (w) => (q.second ? w[1] : w[0]);
        assert.equal(new Set(q.words.map(key)).size, q.words.length, `${q.words}: one way to order them`);
        if (q.second) assert.equal(new Set(q.words.map((w) => w[0])).size, 1, `${q.words}: same first letter`);
      }
    }
  }
});

test("ABC order uses real level words", () => {
  assert.ok(ALL_WORDS.length > 150);
  for (const w of ALL_WORDS) assert.match(w, /^[a-z]+$/);
});

test("My Words: the family's list, cleaned; questions only from it", () => {
  assert.deepEqual(parseMyWords("Said, friend\nbecause;  said  2go x"), ["said", "friend", "because", "go"]);
  assert.deepEqual(makeLevel(MINE, 1, []), []);
  for (let seed = 1; seed < 100; seed++) {
    const qs = makeLevel(MINE, seed, ["said", "friend", "church"]);
    assert.equal(qs.length, PER_LEVEL);
    for (const q of qs) {
      assert.ok(["said", "friend", "church"].includes(q.word));
      if (q.choices) { assert.ok(q.choices.includes(q.answer)); assert.equal(new Set(q.choices).size, q.choices.length); }
    }
  }
});

test("1st-grade phonetic sounds cover every letter and every 1st-grade missing choice", () => {
  for (const l of "abcdefghijklmnopqrstuvwxyz") {
    assert.ok(LETTER_SOUNDS[l], l);
    const s = soundSpeak(l);
    assert.match(s, /^\{\{[^}]+\}\}$/, `${l}: ${s}`);
  }
  assert.deepEqual(soundIdsFor("st", { end: false }), ["stuh"]);
  assert.deepEqual(soundIdsFor("st", { end: true }), ["sst"]);
  assert.deepEqual(soundIdsFor("sk", { end: true }), ["ssk"]);
  assert.ok(CHUNK_SOUNDS.sh === "shh");
  for (const l of LEVELS.filter((x) => x.grade === 3)) {
    for (let seed = 1; seed <= 50; seed++) {
      for (const q of makeLevel(l, seed).filter((x) => x.type === "missing")) {
        const end = q.post === "" && q.pre !== "";
        for (const c of q.choices) {
          assert.ok(soundIdsFor(c, { end }).length >= 1, `${l.id} ${q.word}: missing sound for ${c}`);
        }
      }
    }
  }
});

test("QWERTY layout has all 26 unique letters and activates for 3rd grade or toggle", () => {
  const flat = QWERTY_ROWS.flat();
  assert.equal(flat.length, 26);
  assert.equal(new Set(flat).size, 26);
  for (const l of "abcdefghijklmnopqrstuvwxyz") assert.ok(flat.includes(l), l);
  const g1 = LEVELS.find((l) => l.grade === 3);
  const g2 = LEVELS.find((l) => l.grade === 4);
  const g3 = LEVELS.find((l) => l.grade === 5);
  assert.equal(usesQwerty(g3, {}), true);
  assert.equal(usesQwerty(g3, { qwerty: false }), true);
  assert.equal(usesQwerty(g1, {}), false);
  assert.equal(usesQwerty(g2, {}), false);
  assert.equal(usesQwerty(MINE, {}), false);
  assert.equal(usesQwerty(g1, { qwerty: true }), true);
  assert.equal(usesQwerty(g2, { qwerty: true }), true);
  assert.equal(usesQwerty(MINE, { qwerty: true }), true);
});

// ── oi/ou/ow: ow has two sounds; the card shows both ──
test("oi, oy, ou, ow: the card teaches ow as in cow and as in snow; snow is only on the card, not asked", () => {
  const l = LEVELS.find((x) => x.id === "g2-oi-ou");
  assert.match(l.teach, /sn<b>ow<\/b>/); assert.match(l.teach, /real word/);
  assert.match(l.say, /{{ow}}/); assert.match(l.say, /{{oh}}/); assert.match(l.say, /snow/);
  assert.deepEqual(l.twoSounds.map(([s]) => wordOf(s)), ["cow", "snow"]);
  for (const [s] of l.twoSounds) assert.ok(focusIndexes(s).length > 0);
  assert.ok(!ALL_WORDS_OF(l).includes("snow"), "snow is taught by oa and ow, not asked here");
  for (const spec of l.cardWords) assert.ok(l.words.some(([s]) => s === spec), spec);
});
const ALL_WORDS_OF = (l) => l.words.map(([s]) => wordOf(s));

test("oi, oy, ou, ow: questions valid over seeds; a wrong pick is never a real word the picture could mean", () => {
  const l = LEVELS.find((x) => x.id === "g2-oi-ou");
  const real = new Set(ALL_WORDS_OF(l));
  for (let seed = 1; seed < 500; seed++) for (const q of makeLevel(l, seed)) {
    if (q.type === "pick") for (const c of q.choices) if (c !== q.answer) assert.ok(!real.has(c), `${c} is another word of the level`);
    if (q.choices) assert.ok(q.choices.includes(q.answer));
  }
});

// ───────── 4th and 5th grade ─────────
const G45 = LEVELS.filter((l) => l.grade >= 6);

test("4th and 5th grade: two grades, two levels each, a Meet level where a new idea starts, an about line for each", () => {
  assert.deepEqual(GRADES.map((g) => g.n), [3, 4, 5, 6, 7]);
  for (const g of [6, 7]) for (const lv of [1, 2]) assert.ok(G45.filter((l) => l.grade === g && l.level === lv).length >= 4, `grade ${g} level ${lv}`);
  for (const id of ["g4-meet-prefix", "g4-meet-homophones", "g4-meet-guide", "g5-meet-roots"]) assert.ok(isMeet(LEVELS.find((l) => l.id === id)), id);
  for (const l of G45) {
    assert.match(l.id, l.grade === 6 ? /^g4-/ : /^g5-/);
    assert.ok(l.about && l.about.length < 160, `${l.id}: about`);
  }
});

test("4th and 5th grade: every word has a short sentence that uses it, so it can be read aloud and shown with a blank", () => {
  for (const l of G45.filter((x) => x.words)) for (const w of l.words) {
    const word = l.kind === "pattern" ? wordOf(w[0]) : w[0];
    const sentence = l.kind === "rule" ? w[5] : w[2];
    assert.ok(sentence, `${l.id}: ${word} needs a sentence`);
    assert.ok(splitSentence(sentence, word), `${l.id}: "${sentence}" uses ${word}`);
    assert.ok(sentence.split(/\s+/).length <= 9, `${l.id}: "${sentence}" is short`);
    assert.match(sentence, /[.!?]$/, sentence);
    assert.ok(word.length <= 11, `${word}: 11 letters at most (the letter boxes fit)`);
  }
  assert.deepEqual(splitSentence("Peace be with you.", "peace"), ["", " be with you."]);
  assert.equal(splitSentence("I see the sea.", "sea")[0], "I see the ");
  assert.equal(splitSentence("The moon.", "moo"), null, "whole words only");
});

test("4th and 5th grade questions: the sentence is read aloud, spelling-bee style", () => {
  for (const l of G45.filter((x) => x.words)) for (let seed = 1; seed < 40; seed++) for (const q of makeLevel(l, seed)) {
    assert.ok(q.sentence, `${l.id}: ${q.type} ${q.word} has its sentence`);
    assert.ok(q.say.includes(q.sentence), `${l.id}: "${q.say}" reads the sentence`);
  }
});

test("prefixes: the prefix comes first and every letter is kept (un + lock, mis + spell)", () => {
  const l = LEVELS.find((x) => x.id === "g4-meet-prefix");
  for (const [w, base, pre] of l.words) assert.equal(pre + base, w);
  for (let seed = 1; seed < 50; seed++) for (const q of makeLevel(l, seed)) {
    assert.deepEqual(q.parts, [q.end, q.base]);
    assert.match(q.say, /^(Spell \w+: )?[A-Z](, [A-Z])*, plus \w+/, q.say);
    if (q.type === "rule") assert.equal(q.prompt, `${q.end} + ${q.base} = ?`);
  }
  assert.ok(l.words.some(([w]) => w === "misspell"));
  const suf = LEVELS.find((x) => x.id === "g4-suffix");
  for (const q of makeLevel(suf, 3)) assert.deepEqual(q.parts, [q.base, q.end]);
});

test("Meet levels ask more easy questions first: more picks, fewer to spell", () => {
  const count = (qs, t) => qs.filter((q) => q.type === t).length;
  for (let seed = 1; seed < 30; seed++) {
    const roots = makeLevel(LEVELS.find((x) => x.id === "g5-meet-roots"), seed);
    assert.equal(count(roots, "spell"), 2);
    const pre = makeLevel(LEVELS.find((x) => x.id === "g4-meet-prefix"), seed);
    assert.equal(count(pre, "spell"), 3);
    const homo = makeLevel(LEVELS.find((x) => x.id === "g4-meet-homophones"), seed);
    assert.equal(count(homo, "fit"), 5);
    assert.equal(count(makeLevel(LEVELS.find((x) => x.id === "g5-homophones"), seed), "fit"), 4);
    assert.equal(count(makeLevel(LEVELS.find((x) => x.id === "g4-oo-ew"), seed), "spell"), 4);
  }
});

test("homophones: every word has a sound-alike in its level; the choices are exactly the words that sound the same", () => {
  for (const l of LEVELS.filter((x) => x.kind === "homophone")) {
    const words = l.words.map(([w]) => w);
    assert.equal(new Set(words).size, words.length, `${l.id}: no repeats`);
    for (const w of words) assert.ok(words.some((x) => sameSound(w, x)), `${l.id}: ${w} has a sound-alike here`);
    // there/their/they're, to/too/two, your/you're and its/it's are taught in Grammar!
    for (const w of ["there", "their", "to", "too", "two", "your", "its"]) assert.ok(!words.includes(w), `${l.id}: ${w} is Grammar's`);
    for (let seed = 1; seed < 200; seed++) for (const q of makeLevel(l, seed)) {
      if (q.type !== "fit") continue;
      assert.ok(q.choices.length >= 2 && q.choices.includes(q.answer), `${q.choices}`);
      for (const c of q.choices) if (c !== q.answer) assert.ok(sameSound(q.answer, c), `${q.answer}/${c}`);
      assert.match(q.say, /Which word fits\?$/);
    }
  }
});

test("guide words: the answer is always right by ABC order, and the letter that decides is the one the level teaches", () => {
  const between = (w, [a, b]) => a < w && w < b;
  for (const l of LEVELS.filter((x) => x.kind === "guide")) for (let seed = 1; seed < 300; seed++) {
    const qs = makeLevel(l, seed);
    assert.deepEqual(qs.map((q) => q.type), [...l.depth.page.map(() => "page"), ...l.depth.where.map(() => "where")]);
    assert.deepEqual(qs.map((q) => q.p), [...l.depth.page, ...l.depth.where]);
    for (const q of qs) {
      const [a, b] = q.guides;
      assert.ok(a < b, `${a} < ${b}`);
      const all = q.type === "page" ? [a, b, ...q.choices] : [a, b, q.word];
      assert.equal(new Set(all.map((w) => w.slice(0, q.p))).size, 1, `${all}: same first ${q.p} letters`);
      assert.equal(new Set(all.map((w) => w[q.p])).size, all.length, `${all}: letter ${q.p + 1} decides`);
      for (const w of all) assert.ok(GUIDE_POOL.includes(w), w);
      if (q.type === "page") {
        assert.equal(q.choices.filter((c) => between(c, q.guides)).length, 1, `${q.guides}: ${q.choices}`);
        assert.ok(between(q.answer, q.guides));
      } else {
        const spot = q.word < a ? "before" : q.word > b ? "after" : "on";
        assert.equal(q.answer, spot, `${q.word} on ${a}…${b}`);
        assert.deepEqual(q.choices, ["before", "on", "after"]);
      }
    }
  }
  const spots = new Set();
  for (let seed = 1; seed < 20; seed++) for (const q of makeLevel(LEVELS.find((x) => x.id === "g5-guide"), seed)) if (q.type === "where") spots.add(q.answer);
  assert.deepEqual([...spots].sort(), ["after", "before", "on"]);
});

test("ABC order in 3rd grade uses only 1st to 3rd grade words", () => {
  const pool = new Set(wordsUpTo(5));
  assert.ok(pool.size > 150);
  const abc = LEVELS.find((x) => x.id === "g3-abc");
  for (let seed = 1; seed < 100; seed++) for (const q of makeLevel(abc, seed)) for (const w of q.words) assert.ok(pool.has(w), w);
});

test("4th and 5th grade use the full keyboard; Today's Lesson offers them for grades 4 and 5", () => {
  for (const l of G45) assert.equal(usesQwerty(l, {}), true, l.id);
  for (const [label, prefix] of [["4", /^g4-/], ["5", /^g5-/]]) {
    const st = stagesFor(label);
    assert.ok(st.length >= 8, label);
    for (const s of st) { assert.match(s.id, prefix); assert.ok(s.about, s.id); }
    assert.ok(st.some((s) => s.intro), `${label}: a Meet stage`);
  }
  assert.ok(stagesFor("3").every((s) => /^g3-/.test(s.id)));
});

test("1st-grade -ing/-ed and -s/-es scaffold base + ending cleanly", () => {
  for (const id of ["g1-ing-ed", "g1-s-es"]) {
    const lv = LEVELS.find((l) => l.id === id);
    const qs = makeLevel(lv, 42);
    assert.equal(qs.length, PER_LEVEL);
    const spells = qs.filter((q) => q.type === "spell");
    assert.equal(spells.length, 2, `${id}: 2 spell questions`);
    for (const q of spells) {
      assert.ok(q.splitAt > 0 && q.splitAt < q.letters.length, `${q.word}: splitAt=${q.splitAt}`);
      assert.match(q.say, /First spell [a-z]+, then add the ending\./, q.say);
    }
  }
});

test("f to ves: no foil is itself an accepted plural, and every foil is wrong", () => {
  const level = LEVELS.find((l) => l.id === "g3-f-ves");
  // plurals that are correct either way: never a wrong answer
  const ACCEPTED = new Set(["scarfs", "scarves", "dwarfs", "dwarves", "hoofs", "hooves", "roofs", "wharfs", "wharves", "elfs", "turfs", "handkerchiefs", "calfs"]);
  const real = new Set(level.words.map(([w]) => w));
  for (const [w, base, , , foils] of level.words) {
    assert.ok(foils.length >= 2, w);
    for (const f of foils) {
      assert.ok(!ACCEPTED.has(f), `${w}: foil "${f}" is an accepted plural`);
      assert.ok(!real.has(f) && f !== w, `${w}: foil "${f}"`);
    }
  }
  const scarves = level.words.find(([w]) => w === "scarves");
  assert.ok(!scarves[4].includes("scarfs"));
  // every level's rule foils, across the whole app
  for (const l of LEVELS.filter((x) => x.kind === "rule")) for (const [w, , , , foils] of l.words) for (const f of foils) assert.ok(!ACCEPTED.has(f), `${l.id}: ${w} / ${f}`);
  // and in the generated questions
  for (let seed = 1; seed < 100; seed++) for (const q of makeLevel(level, seed)) for (const c of q.choices ?? []) {
    const word = c.word ?? c; if (word !== q.answer) assert.ok(!ACCEPTED.has(word) || word === q.answer, `${q.answer}: choice ${word}`);
  }
});

test("Change y to i: the card says what vowels and consonants are (shown and spoken) before it uses them", () => {
  const l = LEVELS.find((x) => x.id === "g3-y-to-i");
  assert.match(l.teach, /vowels are <b>a e i o u<\/b>; every other letter is a <b>consonant<\/b>/);
  assert.match(l.say, /vowels are a, e, i, o, and u\. Every other letter is a consonant/);
  assert.ok(l.teach.indexOf("consonant</b>") < l.teach.indexOf("Consonant + "), "defined before the rule uses it");
});

test("1st to 3rd grade: every word has a good sentence (4 to 9 words, the word once, nothing else from its lesson)", () => {
  const LOW = LEVELS.filter((x) => x.words && x.grade <= 5);
  const seen = new Map();
  let n = 0;
  for (const l of LOW) {
    const words = l.words.map((w) => (l.kind === "rule" ? w[0] : wordOf(w[0])));
    for (const w of l.words) {
      const word = l.kind === "rule" ? w[0] : wordOf(w[0]);
      const sentence = l.kind === "rule" ? w[5] : w[2];
      n++;
      assert.ok(sentence, `${l.id}: ${word} needs a sentence`);
      assert.ok(splitSentence(sentence, word), `${l.id}: "${sentence}" uses ${word}`);
      assert.equal(sentence.match(new RegExp(`\\b${word}\\b`, "gi")).length, 1, `${l.id}: "${sentence}" has ${word} once`);
      const len = sentence.split(/\s+/).length;
      assert.ok(len >= 4 && len <= 9, `${l.id}: "${sentence}" is ${len} words`);
      assert.match(sentence, /^[A-Z]/, sentence);
      assert.match(sentence, /[.!?]$/, sentence);
      assert.ok(!/['’]/.test(sentence), `${sentence}: no contractions at this age`);
      // shown with the word blanked, no other word from the same lesson may fit the gap
      for (const other of words) if (other !== word) assert.ok(!splitSentence(sentence, other), `${l.id}: "${sentence}" also has ${other}`);
      if (seen.has(sentence)) assert.equal(seen.get(sentence), word, `duplicate sentence: ${sentence}`);
      seen.set(sentence, word);
    }
  }
  assert.ok(n >= 250, `all ${n} words checked`);
});

test("1st to 3rd grade questions: the sentence is read aloud and shown, like 4th and 5th", () => {
  for (const l of LEVELS.filter((x) => x.words && x.grade <= 5)) for (const q of makeLevel(l, 7)) {
    assert.ok(q.sentence, `${l.id}: ${q.type} ${q.word} has its sentence`);
    assert.ok(q.say.includes(q.sentence), `${l.id}: "${q.say}" reads the sentence`);
  }
});
