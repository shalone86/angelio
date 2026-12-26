// Commas lessons: every comma in the answer choices gets its own color, so kids see what changes
// from one choice to the next. Other lessons keep plain choices.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STAGES, makeStage } from "../public/js/grammar.js";
import { SENSE_BANKS, SENSE_LEVELS, makeSenseRound } from "../public/js/sense.js";
import { LESSON_MARKS, marksFor, markPunct } from "../public/js/marks.js";
import { esc } from "../public/js/kit/ui.js";

const read = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");
const COMMA_LEVELS = ["g2-commas-series", "g2-commas-dates", "g3-commas-address", "g3-commas-intro", "g5-commas"];
const chips = (html) => (html.match(/<span class="pmark">,<\/span>/g) ?? []).length;

test("markPunct colors each comma, and nothing else", () => {
  assert.equal(markPunct("Yes, Max, you may go.", ","), 'Yes<span class="pmark">,</span> Max<span class="pmark">,</span> you may go.');
  assert.equal(markPunct("Yes Max you may go.", ","), "Yes Max you may go.");
  assert.equal(markPunct("Yes, Max.", undefined), "Yes, Max.", "a lesson with no marks keeps its text");
  // tags and escaped characters stay whole
  const html = '<i class="title-i">Anne, Diana</i>, she said &quot;hi&quot; &amp; left';
  assert.equal(markPunct(html, ","), '<i class="title-i">Anne<span class="pmark">,</span> Diana</i><span class="pmark">,</span> she said &quot;hi&quot; &amp; left');
  // ready for other marks later: an escaped apostrophe or quote is wrapped whole
  assert.equal(markPunct(esc("Leo's cat"), "'"), `Leo<span class="pmark">${esc("'")}</span>s cat`);
});

test("every commas level colors its commas, in every question and in the All-Stars mix", () => {
  for (const id of COMMA_LEVELS) {
    const stage = STAGES.find((s) => s.id === id);
    assert.ok(stage, `${id} exists`);
    assert.equal(marksFor(stage), ",", id);
    for (const seed of [1, 7, 42, 999]) {
      for (const q of makeStage(stage, seed)) {
        assert.equal(q.marks, ",", `${id}: ${q.answer}`);
        assert.equal(q.subMode, "sentence-pick", `${id}: the choices are whole sentences`);
        // the right answer shows at least one colored comma, and the wrong ones differ from it
        assert.ok(chips(markPunct(esc(q.answer), q.marks)) >= 1, `${id}: ${q.answer}`);
      }
    }
  }
  // the All-Stars rounds keep the colors on a commas question they borrow, and only on those
  const commaKeys = new Set(COMMA_LEVELS.flatMap((id) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((seed) => makeStage(id, seed).map((q) => q.key))));
  let borrowed = 0;
  for (const mix of STAGES.filter((s) => s.mode === "mix")) {
    for (let seed = 1; seed <= 60; seed++) {
      for (const q of makeStage(mix, seed)) {
        const isComma = commaKeys.has(q.key) && /comma/i.test(q.instruction);
        if (isComma) borrowed++;
        assert.equal(q.marks, isComma ? "," : undefined, `${mix.id}: ${q.answer}`);
      }
    }
  }
  assert.ok(borrowed > 0, "an All-Stars round borrowed a commas question");
});

test("other levels keep plain choices", () => {
  for (const stage of STAGES.filter((s) => !COMMA_LEVELS.includes(s.id) && s.mode !== "mix")) {
    assert.equal(marksFor(stage), undefined, stage.id);
    for (const q of makeStage(stage, 3)) assert.equal(q.marks, undefined, `${stage.id}: ${q.answer}`);
  }
  // every lesson in the list is a real level
  const keys = STAGES.map((s) => (s.mode === "upper" ? s.bank : s.mode));
  for (const k of Object.keys(LESSON_MARKS)) assert.ok(keys.includes(k), k);
});

test("Grammar Sense: every commas question colors its commas, and only those", () => {
  for (const [id, bank] of Object.entries(SENSE_BANKS)) {
    for (const it of bank) {
      const isCommas = /comma/i.test(it.q);
      assert.equal(it.marks, isCommas ? "," : undefined, `${id}: ${it.q} ${it.answer}`);
      if (isCommas) assert.ok(chips(markPunct(esc(it.answer), it.marks)) >= 1, `${id}: ${it.answer}`);
    }
  }
  for (const lvl of SENSE_LEVELS) {
    for (const q of makeSenseRound(lvl.id)) if (/comma/i.test(q.q)) assert.equal(q.marks, ",", `${lvl.id}: ${q.answer}`);
  }
});

test("the choices, the Watch How demo and Grammar Sense draw the colored commas", () => {
  assert.match(read("js/game.js"), /option-sentence">\$\{markPunct\(titleHtml\(c\), q\.marks\)\}/);
  assert.match(read("js/watch.js"), /markPunct\(esc\(c\)[^\n]*q\.marks\)/);
  assert.match(read("js/senseview.js"), /aria-label="\$\{esc\(plainTitle\(c\)\)\}"><span>\$\{markPunct\(titleHtml\(c\), q\.marks\)\}/);
  // its own color and a chip, in light and dark (purple and purple-soft are set for both in base.css)
  const css = read("css/app.css");
  assert.match(css, /\.pmark \{[^}]*color: var\(--purple\)[^}]*background: var\(--purple-soft\)[^}]*box-shadow/);
  assert.doesNotMatch(css.match(/\.pmark \{[^}]*\}/)[0], /margin/, "the chip adds no space, so a missing space still shows");
  // the commas levels' How It Works examples use the same chip
  const intros = read("js/grammar.js").match(/onboarding-focus">(?:<span>)?[^<]*(We visited Austin|When the bell rang|I bought apples)[^\n]*/g);
  assert.equal(intros.length, 3);
  for (const line of intros) assert.match(line, /class="pmark">,/);
  // works offline
  assert.match(read("sw.js"), /"js\/marks\.js"/);
});
