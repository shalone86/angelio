// Fraction Feast: words and small helpers shared by the question makers. Pure (no DOM), tested in Node.

export const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const ONE = { 2: "half", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 12: "twelfth", 100: "hundredth" };
const MANY = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 7: "sevenths", 8: "eighths", 9: "ninths", 10: "tenths", 12: "twelfths", 100: "hundredths" };
export const partName = (n, plural = true) => (plural ? MANY[n] : ONE[n]);
export const numWord = (n) => NUM[n] ?? String(n);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** 3, 4 → "three fourths"; 1, 2 → "one half"; 4, 4 → "four fourths". */
export function fractionWords(k, n) {
  return `${numWord(k)} ${k === 1 ? ONE[n] ?? `over ${n}` : MANY[n] ?? `over ${n}`}`;
}
/** 2, 1, 4 → "two and one fourth". */
export const mixedWords = (w, k, n) => (k === 0 ? numWord(w) : w === 0 ? fractionWords(k, n) : `${numWord(w)} and ${fractionWords(k, n)}`);
/**
 * What the voice reads for a line of fraction text: "3/4" → "three fourths", "2 1/4" → "two and one fourth",
 * a blank "?/8" → "how many eighths", a blank answer "= ?" → "equals what" (never "question mark slash eight").
 */
export const voiceOf = (text) => String(text)
  .replace(/\?\/(\d+)/g, (_, b) => `how many ${fractionWords(2, +b).replace(/^\S+ /, "")}`)
  .replace(/(\d+)\/\?/g, (_, a) => `${numWord(+a)} over what`)
  .replace(/ is ([<=>])(?=[.!])/g, (_, c) => ({ "<": " is less than", "=": " is equals", ">": " is more than" })[c]) // "The answer is <."
  .replace(/= \?(?=$|[\s.,!?])/g, "equals what")
  .replace(/(\d+) (\d+)\/(\d+)/g, (_, w, a, b) => mixedWords(+w, +a, +b)) // 2 1/4 → "two and one fourth"
  .replace(/(\d+)\/(\d+)/g, (_, a, b) => fractionWords(+a, +b))
  .replace(/(\d+(?:\.\d+)?)\s*%/g, "$1 percent") // never "%"
  .replace(/\$(\d+)/g, "$1 dollars")
  .replace(/ < /g, " is less than ").replace(/ > /g, " is more than ").replace(/ = /g, " equals ");
export const fracKey = (k, n) => `${k}/${n}`;
export const parseFrac = (s) => s.split("/").map(Number);
export const sameValue = (a, b) => a[0] * b[1] === b[0] * a[1];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const reduce = ([a, b]) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
export const fracAdd = (a, b) => reduce([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
export const fracSub = (a, b) => reduce([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]);
export const fracMul = (a, b) => reduce([a[0] * b[0], a[1] * b[1]]);

// ───────── random ─────────
export function seeded(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (rand, a) => a[Math.floor(rand() * a.length)];
export const int = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
export function shuffle(a, rand) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** The answer plus up to n-1 distinct wrong strings, in random order. */
export function choicesOf(answer, wrongs, rand, n = 4) {
  const w = [...new Set(wrongs.map(String))].filter((x) => x !== String(answer));
  return shuffle([String(answer), ...shuffle(w, rand).slice(0, n - 1)], rand);
}
