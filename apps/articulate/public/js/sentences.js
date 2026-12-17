// Sentence mode: many practice sentences for each section (consonants, vowels, r-controlled…).
// Each card gives its own sentence, one sentence per practice word, and (for sounds) the extra
// everyday sentences in data/more-sentences.js. Pure functions, so tests can count them.

import { deckById } from "./decks.js";
import { sentenceFor } from "./data/word-sentences.js";
import { MORE_SENTENCES } from "./data/more-sentences.js";

export const SENTENCE_SECTIONS = [
  { id: "consonants", name: "Consonants" },
  { id: "vowels", name: "Vowels" },
  { id: "r-vowels", name: "R-controlled vowels" },
  { id: "digraphs", name: "Digraphs (sh, ch, th…)" },
  { id: "trigraphs", name: "Trigraphs (tch, igh…)" },
  { id: "vowel-teams", name: "Vowel teams" },
  { id: "magic-e", name: "Magic e" },
  { id: "bossy-r", name: "Bossy R spellings" },
  { id: "silent", name: "Silent letters" },
];

/** Every practice sentence for one card, grown-up sentences first, no repeats. */
export function sentencesForCard(card) {
  const all = [...(card.p ? MORE_SENTENCES[card.p.id] ?? [] : []), card.sentence, ...card.words.map((w) => sentenceFor(card, w))];
  return [...new Set(all.filter(Boolean))];
}

/** Every sentence in a section: [{ text, cardId, label, cat }], each sentence once. */
export function sectionSentences(sectionId) {
  const deck = deckById[sectionId];
  if (!deck) return [];
  const seen = new Set();
  const out = [];
  for (const c of deck.cards()) {
    for (const text of sentencesForCard(c)) {
      if (seen.has(text)) continue;
      seen.add(text);
      out.push({ text, cardId: c.id, label: c.big, cat: c.cat });
    }
  }
  return out;
}
