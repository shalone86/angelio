import { test } from "node:test";
import assert from "node:assert/strict";
import { SENTENCE_SECTIONS, sectionSentences } from "../public/js/sentences.js";
import { MORE_SENTENCES } from "../public/js/data/more-sentences.js";
import { phonemeById } from "../public/js/data/phonemes.js";
import { deckById } from "../public/js/decks.js";
import { CONVERSATIONS, options, halfHidden } from "../public/js/data/conversations.js";
import { HARD_HOMOPHONES, HOMOPHONES, homophonesOf, spokenClue } from "../public/js/data/homophones.js";
import { scoreSentence } from "../public/js/score.js";

test("sentence mode: every section is a real deck with many sentences", () => {
  for (const s of SENTENCE_SECTIONS) {
    assert.ok(deckById[s.id], s.id);
    assert.ok(sectionSentences(s.id).length >= 12, `${s.id} has ${sectionSentences(s.id).length}`);
  }
  assert.ok(sectionSentences("consonants").length >= 200);
});

test("extra sentences are keyed by real sounds and read cleanly", () => {
  for (const [id, list] of Object.entries(MORE_SENTENCES)) {
    assert.ok(phonemeById[id], id);
    assert.ok(list.length >= 4, id);
    for (const t of list) assert.match(t, /^[A-Z].*[.!?]$/, `${id}: ${t}`);
  }
});

test("conversations: both people speak, every learner line can be checked", () => {
  assert.ok(CONVERSATIONS.length >= 8);
  assert.equal(new Set(CONVERSATIONS.map((c) => c.id)).size, CONVERSATIONS.length);
  for (const id of ["restaurant", "grocery", "church"]) assert.ok(CONVERSATIONS.some((c) => c.id === id), id);
  for (const c of CONVERSATIONS) {
    assert.ok(c.title && c.scene && c.them && c.emoji, c.id);
    assert.ok(c.lines.some((l) => l[0] === "me") && c.lines.some((l) => l[0] === "them"), c.id);
    for (const l of c.lines) {
      assert.ok(["me", "them"].includes(l[0]), `${c.id}: ${l}`);
      if (l[0] === "me") for (const t of options(l)) {
        // No digits or spelled-out letters: the speech checker writes those in ways a line can't match.
        assert.doesNotMatch(t, /\d|\b[A-Z], [A-Z]\b/, `${c.id}: ${t}`);
        assert.equal(scoreSentence(t, t).score, 1, `${c.id}: ${t}`);
      }
    }
  }
});

test("round 2 hides about half the words but keeps the first", () => {
  assert.equal(halfHidden("Can I have the check, please?"), "Can ___ have ___ check, ______?");
  const t = "I'd like the chicken sandwich, please.";
  assert.ok(halfHidden(t).startsWith("I'd "));
  assert.equal(halfHidden(t), halfHidden(t));
});

test("harder homophones: no word appears twice, and each group checks as homophones", () => {
  const words = [...HOMOPHONES, ...HARD_HOMOPHONES].flat().map(([w]) => w.toLowerCase());
  assert.equal(new Set(words).size, words.length);
  assert.ok(HARD_HOMOPHONES.length >= 40);
  for (const g of HARD_HOMOPHONES) {
    const [a, b] = g.map(([w]) => w.toLowerCase());
    assert.ok(homophonesOf(a).includes(b), `${a}/${b}`);
    for (const [, m] of g) assert.ok(m, a);
  }
});

test("the quiz question is read in plain words", () => {
  assert.equal(spokenClue("a gift ___ you"), "a gift, blank, you");
  assert.equal(spokenClue("correct / not left"), "correct, or not left");
});
