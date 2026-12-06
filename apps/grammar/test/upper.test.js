// Grades 4 and 5: every level's questions are right, read well aloud, and teach what the card says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, WORLDS, makeStage, lessonIntroFor } from "../public/js/grammar.js";
import { UPPER_BANKS, UPPER_INTROS, UPPER_INSTRUCTIONS, plainTitle } from "../public/js/upper.js";
import { stagesFor } from "../public/js/today.js";

const UPPER = STAGES.filter((s) => s.world >= 4);
const SYMBOLS = /[→➜⬇_▲●◡▬♠⎵=+×÷*]|\p{Extended_Pictographic}/u;
const ENDS = /[.?!]"?$/;
const words = (t) => plainTitle(t).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
const spokenLines = (it) => [it.spoken, it.hint, ...Object.values(it.feedback ?? {})];

test("grades 4 and 5 are worlds with their own levels, an All-Stars round, and a Meet level each", () => {
  assert.deepEqual(WORLDS.map((w) => w.n), [1, 2, 3, 4, 5]);
  for (const n of [4, 5]) {
    const own = STAGES.filter((s) => s.world === n);
    assert.ok(own.length >= 7, `grade ${n} has ${own.length} levels`);
    assert.equal(own.at(-1).mode, "mix", `grade ${n} ends with its All-Stars round`);
    assert.equal(own[0].title.startsWith("Meet"), true, `grade ${n} starts with a Meet level`);
    assert.ok(own.every((s) => s.id.startsWith(`g${n}-`)), `grade ${n} ids start with g${n}-`);
  }
  // every bank is played by exactly one level, and every level's bank exists
  const used = UPPER.filter((s) => s.mode === "upper").map((s) => s.bank);
  assert.deepEqual([...used].sort(), Object.keys(UPPER_BANKS).sort());
});

test("every bank: at least 12 items of a known kind, each its own key", () => {
  for (const [key, bank] of Object.entries(UPPER_BANKS)) {
    assert.ok(bank.length >= 12, `${key} has ${bank.length} items`);
    assert.equal(new Set(bank.map((it) => it.spoken)).size, bank.length, `${key}: two items say the same thing`);
    for (const it of bank) {
      const tag = `${key}: ${it.prompt ?? it.correct}`;
      assert.ok(["blank", "pick", "ask"].includes(it.kind), tag);
      assert.ok(it.hint, `${tag}: no hint`);
      assert.ok(it.choices.includes(it.correct), `${tag}: answer missing`);
      assert.equal(new Set(it.choices).size, it.choices.length, `${tag}: duplicate choices`);
      for (const line of spokenLines(it)) {
        assert.doesNotMatch(line, SYMBOLS, `${tag}: symbol in a spoken line: ${line}`);
        assert.doesNotMatch(line, /undefined|NaN/, tag);
      }
      for (const wrong of it.choices.filter((c) => c !== it.correct)) if (it.feedback?.[wrong]) assert.ok(it.feedback[wrong].length > 10, tag);
      if (it.kind !== "ask") assert.ok(it.question == null && UPPER_INSTRUCTIONS[key], `${tag}: blank and pick banks share one instruction`);
    }
  }
});

test("blank items: one blank, 2-3 choices, capitals only at the start (and I), the spoken sentence fills it", () => {
  for (const [key, bank] of Object.entries(UPPER_BANKS)) {
    for (const it of bank.filter((x) => x.kind === "blank")) {
      const tag = `${key}: ${it.prompt}`;
      assert.equal(it.prompt.split("_____").length, 2, `${tag}: exactly one blank`);
      assert.ok(it.choices.length >= 2 && it.choices.length <= 3, tag);
      const first = it.prompt.startsWith("_____");
      for (const c of it.choices) {
        if (c === "I") continue;
        assert.equal(/^[A-Z]/.test(c), first, `${tag}: "${c}" should ${first ? "" : "not "}start with a capital`);
      }
      assert.equal(it.spoken, it.prompt.replace("_____", it.correct), tag);
      assert.match(it.spoken, ENDS, tag);
      assert.match(it.prompt, /^(_____|[A-Z])/, tag);
    }
  }
});

test("pick items: three sentences, each starts with a capital and ends with a mark", () => {
  for (const [key, bank] of Object.entries(UPPER_BANKS)) {
    for (const it of bank.filter((x) => x.kind === "pick")) {
      assert.equal(it.choices.length, 3, `${key}: ${it.correct}`);
      for (const c of it.choices) {
        assert.match(c, /^[A-Z]/, `${key}: ${c}`);
        assert.match(c, ENDS, `${key}: ${c}`);
        assert.equal((c.match(/\*/g) ?? []).length % 2, 0, `${key}: unbalanced slanted title in ${c}`);
        if (key !== "titles") assert.doesNotMatch(c, /\*/, `${key}: ${c}`);
      }
    }
  }
});

test("ask items: the answer is words of the sentence, and lights up in it", () => {
  for (const [key, bank] of Object.entries(UPPER_BANKS)) {
    for (const it of bank.filter((x) => x.kind === "ask")) {
      const tag = `${key}: ${it.prompt}`;
      assert.ok(it.question, tag);
      assert.equal(it.choices.length, 3, tag);
      assert.ok(it.prompt.includes(it.correct), `${tag}: "${it.correct}" isn't in the sentence`);
      assert.match(it.prompt, /^[A-Z].*[.?!]$/, tag);
    }
  }
});

test("subject and predicate: together they make the whole sentence", () => {
  for (const it of UPPER_BANKS["subject-predicate"]) {
    const [subj, pred] = it.question.includes("<b>subject") ? [it.choices[0], it.choices[1]] : [it.choices[1], it.choices[0]];
    assert.equal(`${subj} ${pred}.`, it.prompt, it.prompt);
  }
});

test("prepositional phrases start with a preposition", () => {
  const PREPS = new Set(["under", "across", "in", "on", "with", "after", "behind", "near", "inside", "beside", "up", "above", "by", "from", "over", "into", "around", "through", "below", "between"]);
  for (const it of UPPER_BANKS.prepositional) {
    assert.ok(PREPS.has(it.correct.split(" ")[0].toLowerCase()), it.correct);
    for (const w of it.choices.filter((c) => c !== it.correct)) assert.ok(!PREPS.has(w.split(" ")[0].toLowerCase()), `${it.prompt}: "${w}" also starts with a preposition`);
  }
});

test("run-ons and commas: the wrong sentences only move or drop marks and joining words", () => {
  for (const it of UPPER_BANKS["run-ons"]) {
    const bare = (t) => words(t).filter((w) => !["and", "but", "so"].includes(w)).join(" ");
    for (const c of it.choices) assert.equal(bare(c), bare(it.correct), c);
    assert.ok(it.correct.includes(". ") || /, (and|but|so) /.test(it.correct), it.correct);
    for (const c of it.choices.filter((x) => x !== it.correct)) assert.ok(it.feedback[c], `${c}: no gentle feedback`);
  }
  for (const it of UPPER_BANKS.commas) {
    for (const c of it.choices) assert.equal(c.replace(/,/g, ""), it.correct.replace(/,/g, ""), c);
  }
});

test("keep the time the same: each wrong sentence swaps one verb for another time", () => {
  const count = (list) => list.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
  for (const it of UPPER_BANKS["tense-shift"]) {
    const right = count(words(it.correct));
    for (const c of it.choices.filter((x) => x !== it.correct)) {
      const w = count(words(c));
      // the words that differ, counted both ways: one verb out, one verb in ("will" may move with it)
      let diff = 0;
      for (const k of new Set([...right.keys(), ...w.keys()])) diff += Math.abs((right.get(k) ?? 0) - (w.get(k) ?? 0));
      assert.equal(diff, 2, `${c} vs ${it.correct}`);
    }
  }
});

test("verb levels: the helper word matches the time", () => {
  for (const it of UPPER_BANKS.progressive) {
    assert.match(it.correct, /^(am|is|are|was|were|will be) \w+ing$/, it.correct);
    for (const c of it.choices) assert.equal(c.split(" ").at(-1), it.correct.split(" ").at(-1), `${it.prompt}: same -ing verb in every choice`);
    const later = /^will/.test(it.correct), before = /^(was|were)/.test(it.correct);
    assert.match(it.hint, later ? /hasn't happened yet/ : before ? /already happened/ : /happening now/, it.prompt);
  }
  for (const it of UPPER_BANKS.perfect) {
    assert.match(it.correct, /^(have|has|had|will have) \w+$/, it.correct);
    const kinds = it.choices.map((c) => c.split(" ").slice(0, -1).join(" "));
    assert.ok(kinds.includes("had") && kinds.includes("will have"), it.prompt);
  }
});

test("pairs, reflexives and sound-alikes", () => {
  const PAIRS = [/\beither\b.*\bor\b/i, /\bneither\b.*\bnor\b/i, /\bboth\b.*\band\b/i, /\bnot only\b.*\bbut also\b/i];
  for (const it of UPPER_BANKS.correlative) assert.ok(PAIRS.some((p) => p.test(it.spoken)), it.spoken);
  for (const it of UPPER_BANKS.reflexive) {
    assert.ok(!["hisself", "theirselves"].includes(it.correct), it.prompt);
    for (const c of it.choices.filter((x) => ["hisself", "theirselves"].includes(x))) assert.ok(it.feedback?.[c], `${it.prompt}: say why ${c} isn't a word`);
  }
  const FAMILIES = [["their", "there", "they're"], ["your", "you're"], ["its", "it's"], ["to", "too", "two"]];
  for (const it of UPPER_BANKS.homophones) {
    const fam = FAMILIES.find((f) => f.includes(it.correct.toLowerCase()));
    assert.ok(fam && it.choices.every((c) => fam.includes(c.toLowerCase())), it.prompt);
  }
});

test("titles: songs, poems, chapters and stories in quotes, books slanted, important words capitalized", () => {
  const SMALL = new Set(["a", "an", "the", "in", "on", "of", "to", "and", "for", "at", "by"]);
  for (const it of UPPER_BANKS.titles) {
    const quoted = it.correct.match(/"([^"]+)"/)?.[1];
    const slanted = it.correct.match(/\*([^*]+)\*/)?.[1];
    const title = quoted ?? slanted;
    assert.ok(title && !(quoted && slanted), it.correct);
    assert.match(it.hint, quoted ? /quotation marks/ : /slanted/, it.correct);
    title.split(" ").forEach((w, i) => assert.equal(/^[A-Z]/.test(w), i === 0 || !SMALL.has(w.toLowerCase()), `${title}: "${w}"`));
    assert.equal(it.spoken.includes("*"), false);
    for (const c of it.choices.filter((x) => x !== it.correct)) assert.ok(it.feedback[c], `${c}: no gentle feedback`);
  }
});

test("every grade 4 and 5 level makes 5 different questions, every time", () => {
  for (const s of UPPER) {
    for (let seed = 1; seed <= 120; seed++) {
      const qs = makeStage(s, seed, []);
      assert.equal(qs.length, 5, s.id);
      assert.equal(new Set(qs.map((q) => q.key)).size, 5, `${s.id} seed ${seed}: a question twice`);
      for (const q of qs) {
        assert.ok(q.instruction && q.hint && q.spoken, s.id);
        assert.ok(q.choices.includes(q.answer), s.id);
        if (q.subMode === "ask") assert.equal(q.sayInstruction, true, s.id);
      }
    }
  }
  // a new session rotates to questions not seen last time
  const s = UPPER.find((x) => x.mode === "upper");
  const first = makeStage(s, 3, []).map((q) => q.key);
  const next = makeStage(s, 4, first).map((q) => q.key);
  assert.equal(next.filter((k) => first.includes(k)).length, 0);
});

test("every level has a How It Works card; Meet levels have cards to tap and read the whole question", () => {
  for (const s of UPPER) {
    const card = lessonIntroFor(s);
    assert.ok(card && card.title && card.rule && card.voice, s.id);
    assert.doesNotMatch(card.voice, SYMBOLS, `${s.id}: symbol in the card's voice`);
    if (s.mode !== "upper") continue;
    assert.ok(UPPER_INTROS[s.bank], s.id);
    if (s.title.startsWith("Meet")) {
      assert.equal(s.readsAll, true, `${s.id}: a Meet level reads the whole question aloud`);
      assert.match(s.id, /-intro$/, s.id);
      const taps = card.exampleHtml.match(/data-verb-say="[^"]+"/g) ?? [];
      assert.equal(taps.length, 3, `${s.id}: three cards to tap`);
      assert.match(card.voice, /^Meet /, s.id);
      for (const m of UPPER_INTROS[s.bank].meet) assert.doesNotMatch(m.say, /["*]|\p{Extended_Pictographic}/u, s.id);
    } else {
      assert.ok(card.exampleHtml.includes("onboarding-focus"), `${s.id}: the example lights up its key word`);
    }
  }
});

test("Today's Lesson offers grades 4 and 5, with the Meet levels marked as intros", () => {
  for (const g of ["4", "5"]) {
    const list = stagesFor(g);
    assert.deepEqual(list.map((x) => x.id), STAGES.filter((s) => s.world === Number(g)).map((s) => s.id));
    assert.ok(list.filter((x) => x.intro).length >= 1, `grade ${g} has a Meet level`);
  }
});

// Shalone's phone (Dec 6): three long answers made the fixed answer bar taller than the room left for it,
// so it covered the sentence. The room now follows the bar's real height, and phrase answers stack evenly.
test("the answer bar never covers the question: room follows its height, phrase answers stack evenly", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
  assert.match(read("css/base.css"), /\.play \{ padding-bottom: calc\(var\(--dock-h/);
  assert.match(read("js/app.js"), /\nreserveDockSpace\(\);/);
  assert.match(read("js/app.js"), /--dock-h/);
  assert.match(read("js/game.js"), /phrase-choices/);
  assert.match(read("css/app.css"), /\.choices\.phrase-choices \{[^}]*flex-direction: column/);
});

test("the Keep going button on Home is a normal size, not a full-width bar", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../public/js/kit/today.js", import.meta.url), "utf8").match(/const KG_CSS = `([^`]*)`/)[1];
  const go = css.match(/\.keep-going \.kg-go\{([^}]*)\}/)[1];
  assert.doesNotMatch(go, /flex:1;/);
  assert.equal(Number(go.match(/min-height:(\d+)px/)[1]) <= 56, true);
  assert.equal(parseFloat(go.match(/font-size:([\d.]+)rem/)[1]) <= 1.15, true);
});
