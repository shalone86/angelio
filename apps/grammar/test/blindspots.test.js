// Blind spots (Dec 2026): a card says what the questions use, before they use it. See docs/wip/learning-gaps/blind-spots.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, lessonIntroFor } from "../public/js/grammar.js";
import { SENSE_BANKS, makeSenseRound } from "../public/js/sense.js";

const card = (id) => { const c = lessonIntroFor(id); return { rule: c.rule, voice: c.voice, all: c.rule + " " + c.voice }; };

test("Subject-Verb card says what a subject is (shown and spoken), before Grade 4 defines it", () => {
  const c = card("g3-subject-verb");
  assert.match(c.rule, /subject<\/b> is who or what the sentence is about/);
  assert.match(c.voice, /subject is who or what the sentence is about/);
  assert.match(c.voice, /present tense means it is happening now/i);
});

test("Sound-alike card (shown and spoken) covers every pair the questions ask", () => {
  const c = card("g4-homophones");
  for (const w of ["your", "you're", "its", "it's", "to", "too", "two"]) assert.ok(c.rule.toLowerCase().includes(`<b>${w}</b>`), `${w} on the card`);
  assert.match(c.voice, /means toward/); assert.match(c.voice, /too means also/); assert.match(c.voice, /two is the number 2/);
  const asked = new Set();
  for (let seed = 1; seed < 40; seed++) for (const q of makeStage("g4-homophones", seed, [])) for (const x of q.choices) asked.add(x.toLowerCase());
  for (const w of asked) assert.ok(c.rule.toLowerCase().includes(`<b>${w}</b>`), `asked word "${w}" is on the card`);
});

test("Grade 2 Sense has no commas-in-lists or dates questions (those levels are Grade 3), and is still a full bank", () => {
  const bank = SENSE_BANKS["sense-g2"];
  assert.equal(bank.length, 8);
  for (const it of bank) assert.ok(!it.marks && !/comma/i.test(it.q + it.hint), it.q);
  for (let i = 0; i < 30; i++) for (const q of makeSenseRound("sense-g2")) assert.ok(!/comma/i.test(q.q) && q.answer && q.choices.includes(q.answer));
  assert.equal(STAGES.find((s) => s.id === "g2-commas-series").world, 3);
  assert.ok(SENSE_BANKS["sense-g3"].some((q) => /commas in a list|address has the correct comma/i.test(q.q) || q.marks), "Grade 3 keeps its comma questions");
});

test("Comma-after-the-beginning hints say 'beginning part', never 'clause'", () => {
  for (let seed = 1; seed < 40; seed++) for (const q of makeStage("g3-commas-intro", seed, [])) assert.doesNotMatch(q.hint ?? "", /clause|introductory/i);
});

test("Sentence Scramble's card says what the capital word is; the A or An card names consonants", () => {
  assert.match(card("g1-order-simple").all, /big letter/);
  assert.match(card("g1-a-an").rule, /consonants/);
  assert.match(card("g1-a-an").voice, /consonants/);
  for (let seed = 1; seed < 10; seed++) for (const q of makeStage("g1-a-an", seed, [])) if (/consonant/.test(q.hint ?? "")) assert.match(card("g1-a-an").rule, /consonant/);
});
