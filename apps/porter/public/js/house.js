// The house's own words, brothers or sisters (pure; the owner's idea, Nov 2026): when a nun is picked as the porter, the
// whole house is a convent, so the words the kid sees and hears change with it: brothers → sisters, monastery → convent,
// Father Abbot → Mother Abbess, and he/him/his → she/her for a brother. Whole words, the capital letters kept.
// The two visiting guests (the visiting abbot, and the visitor from "the other house") say their own words in visitors.js
// (`sisters:` there), so they aren't rewritten here. The game's title stays "Monastery Porter".

const PAIRS = [ // longest first; the first word's case is kept for each word
  ["Brother Francis", "Sister Frances"], ["Brother Thomas", "Sister Teresa"], ["Brother Tom", "Sister Tina"],
  ["Father Abbot", "Mother Abbess"],
  ["brothers", "sisters"], ["brother", "sister"], ["monks", "nuns"], ["monk", "nun"], ["monastery", "convent"],
];
const ABBOT = /\b(abbot)\b/gi; // (not after "visiting ": checked in houseWords, no lookbehind for old Safari)

const cased = (from, to) => (from === from.toUpperCase() && from.length > 1 ? to.toUpperCase() : from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
const caseWords = (from, to) => { // "Father Abbot" → "Mother Abbess": word by word
  const a = from.split(" "), b = to.split(" ");
  return a.length === b.length ? a.map((w, i) => cased(w, b[i].toLowerCase())).join(" ") : cased(from, to);
};

/** The words for a house of `sisters` (true) or brothers (false/absent: the text is returned as it is). */
export function houseWords(text, sisters) {
  if (!sisters || !text) return text ?? "";
  const one = /\bbrother\b/i.test(text); // (one brother: "wait for him" is her; "the brothers … welcome him" is the bishop)
  let s = String(text);
  for (const [from, to] of PAIRS) s = s.replace(new RegExp(`\\b${from}\\b`, "gi"), (m) => (from.includes(" ") ? caseWords(m, to) : cased(m, to)));
  s = s.replace(ABBOT, (m, _, at, all) => (all.slice(Math.max(0, at - 9), at).toLowerCase() === "visiting " ? m : cased(m, "abbess")));
  if (one) s = s.replace(/\b(him|he|his)\b/gi, (m) => cased(m, { him: "her", he: "she", his: "her" }[m.toLowerCase()]));
  return s;
}

/** A man in a robe (kind) as a woman in a habit, for a convent. */
export const nunKind = (kind) => ({ man: "woman", grandfather: "grandmother", child: "child-girl" })[kind] ?? kind;
