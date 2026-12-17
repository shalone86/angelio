import { test } from "node:test";
import assert from "node:assert/strict";
import { SENTENCE_SECTIONS, sectionSentences } from "../public/js/sentences.js";
import { DENSE_SENTENCES, parseDense } from "../public/js/data/dense-sentences.js";
import { phonemeById } from "../public/js/data/phonemes.js";
import { deckById, cardById } from "../public/js/decks.js";
import { CONVERSATIONS, options, halfHidden } from "../public/js/data/conversations.js";
import { HARD_HOMOPHONES, HOMOPHONES, homophonesOf, spokenClue } from "../public/js/data/homophones.js";
import { scoreSentence } from "../public/js/score.js";

test("sentence mode: every section is a real deck with plenty of sentences", () => {
  for (const s of SENTENCE_SECTIONS) {
    assert.ok(deckById[s.id], s.id);
    const n = sectionSentences(s.id).length;
    assert.ok(n >= 20, `${s.id} has ${n}`);
    // Every card in the section has its own sentences.
    for (const c of deckById[s.id].cards()) assert.ok((DENSE_SENTENCES[c.id] ?? []).length >= 5, `${c.id} needs sentences`);
  }
  assert.ok(sectionSentences("consonants").length >= 100);
});

const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Letters a card's sound or spelling can be written with, as one regex (a_e → a.e). */
function spellingRe(card) {
  const raw = card.p ? card.p.spellings.map(([sp]) => sp.split(/[ (]/)[0]) : card.g.g.split(/\s*\/\s*|\s+/).filter((x) => /^[a-z_]+$/.test(x));
  if (card.id === "g-silent-h") return /h/;
  return new RegExp(raw.map((x) => escRe(x).replace(/_/g, "[a-z]")).join("|"));
}

test("every practice sentence has 2+ words with its sound or spelling, and reads cleanly", () => {
  for (const [id, list] of Object.entries(DENSE_SENTENCES)) {
    const card = cardById[id];
    assert.ok(card, id);
    const re = spellingRe(card);
    for (const raw of list) {
      const { text, targets } = parseDense(raw);
      assert.match(text, /^[A-Z].*[.!?]$/, `${id}: ${text}`);
      assert.doesNotMatch(text, /\d|[{}]/, `${id}: ${text}`);
      assert.ok(new Set(targets.map((t) => t.toLowerCase())).size >= 2, `${id}: only ${targets.length} practice word(s) in “${text}”`);
      for (const t of targets) assert.match(t.toLowerCase(), re, `${id}: “${t}” doesn’t have the spelling (${text})`);
      assert.equal(scoreSentence(text, text).score, 1, `${id}: ${text}`);
    }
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
