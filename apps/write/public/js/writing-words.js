// Is this a real word? Used by the Writer's Checklist "Real words" pill (js/writing-check.js).
// The word list is js/writing-wordlist.js, made by scripts/make-words.mjs (common words from SCOWL plus
// kid, sound and church words). It keeps only base forms ("run", not "running"), so stems() below turns
// an ending back into its base word; the build uses the same stems() so the two always agree.
// Misspellings are forgiven: a word one small typo away from a real word counts (two for long words).

import { WORDLIST } from "./writing-wordlist.js";

/** Filler words that stand in for real words. They never count, even when spelled right. */
export const FILLERS = new Set([
  "blah", "bla", "blahs", "blabla", "blahblah", "blahblahblah", "lol", "lmao", "rofl", "idk", "jk", "asdf", "asdfg",
  "asdfgh", "asdfjkl", "jkl", "qwerty", "qwer", "zxcv", "yada", "yadda", "lala", "lalala", "nah", "meh",
]);

/** Possible base words for a word with an ending (runs, running, tried, happier, quickly…). */
export function stems(w) {
  const out = [];
  const add = (s) => { if (s.length >= 3) out.push(s); }; // never down to 2 letters: "rest" isn't "re" + "st"
  const dbl = (s) => (/([bcdfghjklmnpqrstvwxz])\1$/.test(s) ? s.slice(0, -1) : null);
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) { const b = w.slice(0, -2); add(b); add(b + "e"); const d = dbl(b); if (d) add(d); }
  if (w.endsWith("ing")) { const b = w.slice(0, -3); add(b); add(b + "e"); const d = dbl(b); if (d) add(d); }
  for (const suf of ["er", "est"]) {
    if (!w.endsWith(suf)) continue;
    const b = w.slice(0, -suf.length);
    add(b); add(b + "e");
    const d = dbl(b); if (d) add(d);
    if (b.endsWith("i")) add(b.slice(0, -1) + "y");
  }
  if (w.endsWith("ly")) {
    const b = w.slice(0, -2);
    add(b);
    if (b.endsWith("i")) add(b.slice(0, -1) + "y");
  }
  return out;
}

let BASE = null;
let BY_FIRST = null;

function load() {
  if (BASE) return;
  BASE = new Set();
  BY_FIRST = new Map();
  // Front coded: each entry is a digit (letters shared with the word before it) and the rest of the word.
  let prev = "";
  for (const m of WORDLIST.matchAll(/(\d)([a-z]+)/g)) {
    const w = prev.slice(0, Number(m[1])) + m[2];
    BASE.add(w);
    if (!BY_FIRST.has(w[0])) BY_FIRST.set(w[0], []);
    BY_FIRST.get(w[0]).push(w);
    prev = w;
  }
}

/** True when `w` (lowercase letters) is in the list, as is or with an ending. */
export function isListed(w) {
  load();
  if (BASE.has(w)) return true;
  return stems(w).some((s) => BASE.has(s));
}

// Optimal string alignment distance (a swap of two letters side by side costs 1), stopping early past `max`.
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

// Short words get only the gentlest typos, so made-up words like "blap" or "zib" don't sneak through:
// 3 letters: two letters swapped ("teh"). 4 letters: one letter added, dropped or swapped, never the first ("nite", "blak").
function nearShort(w) {
  const tries = [];
  for (let i = 0; i + 1 < w.length; i++) tries.push(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
  if (w.length === 4) {
    for (let i = 1; i < w.length; i++) tries.push(w.slice(0, i) + w.slice(i + 1));
    for (let i = 1; i <= w.length; i++) for (const c of LETTERS) tries.push(w.slice(0, i) + c + w.slice(i));
  }
  return tries.some((t) => t.length >= 2 && isListed(t));
}

// Longer words: any one typo (two for 8+ letters), keeping the first letter, compared with the base word list.
function nearLong(w) {
  for (const c of [w, ...stems(w)]) {
    if (c.length < 5) continue;
    const max = c.length >= 8 ? 2 : 1;
    for (const b of BY_FIRST.get(c[0]) ?? []) {
      if (Math.abs(b.length - c.length) <= max && editDistance(c, b, max) <= max) return true;
    }
  }
  return false;
}

const memo = new Map();

/**
 * How real is one word? `raw` is letters only (case is ignored).
 * Returns "known" (in the list), "close" (a small typo away), "filler" (blah, lol…) or "unknown".
 */
export function wordKind(raw) {
  const w = String(raw).toLowerCase();
  if (memo.has(w)) return memo.get(w);
  load();
  let kind = "unknown";
  if ([w, w.replace(/(.)\1+/g, "$1$1"), w.replace(/(.)\1+/g, "$1")].some((f) => FILLERS.has(f))) kind = "filler";
  else {
    // Stretched words ("sooo", "nooooo", "zzzz") count as their short form.
    const forms = [w, w.replace(/(.)\1{2,}/g, "$1$1"), w.replace(/(.)\1{2,}/g, "$1")];
    if (forms.some((f) => isListed(f))) kind = "known";
    else if (forms.some((f) => (f.length <= 4 ? nearShort(f) : nearLong(f)))) kind = "close";
  }
  memo.set(w, kind);
  return kind;
}
