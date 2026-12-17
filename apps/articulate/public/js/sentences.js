// Sentence mode: practice sentences for each section (consonants, vowels, r-controlled…).
// Every sentence packs 2 or more words with its card's sound or spelling (data/dense-sentences.js),
// so each read gives several tries at it. Pure functions, so tests can count them.

import { deckById } from "./decks.js";
import { DENSE_SENTENCES, parseDense } from "./data/dense-sentences.js";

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

/** A card's practice sentences: [{ text, targets }], targets being the words with its sound or spelling. */
export const sentencesForCard = (card) => (DENSE_SENTENCES[card.id] ?? []).map(parseDense);

/** Every sentence in a section: [{ text, targets, cardId, label, cat }], each sentence once. */
export function sectionSentences(sectionId) {
  const deck = deckById[sectionId];
  if (!deck) return [];
  const seen = new Set();
  const out = [];
  for (const c of deck.cards()) {
    for (const s of sentencesForCard(c)) {
      if (seen.has(s.text)) continue;
      seen.add(s.text);
      out.push({ ...s, cardId: c.id, label: c.big, cat: c.cat });
    }
  }
  return out;
}
