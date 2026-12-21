// Number Sense: standard form, expanded form, number words, blocks and place value.
// Pure (no DOM) so it can be tested in Node. Rendering lives in senseview.js.
// Grades 1-3 use whole numbers (JS numbers). Grades 4-5 (sense45.js) add big numbers to 999,999 and decimals to
// thousandths; a decimal is kept as a string ("3.475") so its zeros and places stay exactly as written.

import { INT_PLACES, digits, seeded } from "./math.js";

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

// ───────── places: 0 ones … 5 hundred-thousands, and -1 tenths, -2 hundredths, -3 thousandths ─────────

const DEC_NAMES = [
  { key: "tenths", name: "tenths", Name: "Tenths", one: "tenth", letter: "0.1" },
  { key: "hundredths", name: "hundredths", Name: "Hundredths", one: "hundredth", letter: "0.01" },
  { key: "thousandths", name: "thousandths", Name: "Thousandths", one: "thousandth", letter: "0.001" },
];
/** A place by its index: 0 ones, 1 tens … 5 hundred-thousands; -1 tenths, -2 hundredths, -3 thousandths. */
export const placeInfo = (i) => (i >= 0 ? INT_PLACES[i] : DEC_NAMES[-i - 1]);
/** A place's color class: c0 … c5, and cd1, cd2, cd3 for tenths, hundredths and thousandths (Number Sense keeps every place's color). */
export const placeClass = (i) => (i >= 0 ? `c${i}` : `cd${-i}`);
/** "3 hundreds", "1 tenth" */
export const countOf = (n, i) => `${n} ${n === 1 ? placeInfo(i).one : placeInfo(i).name}`;

/** "3.475" → { whole: "3", frac: "475" }; 42305 → { whole: "42305", frac: "" }. */
export function splitNum(x) {
  const [whole, frac = ""] = String(x).split(".");
  return { whole: whole || "0", frac };
}
/** A number as it's written: a comma from 5 digits up (the app's rule: 2000, 42,305), decimals with their point. */
export function fmtN(x) {
  const { whole, frac } = splitNum(x);
  const w = whole.length >= 5 ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : whole;
  return frac ? `${w}.${frac}` : w;
}
/** Each digit with its place, left to right: "3.47" → [{ch:"3",i:0},{ch:"4",i:-1},{ch:"7",i:-2}]. Padded with " " to minWhole. */
export function placeDigits(x, minWhole = 1) {
  const { whole, frac } = splitNum(x);
  const w = whole.padStart(minWhole, " ");
  return [...[...w].map((ch, k) => ({ ch, i: w.length - 1 - k })), ...[...frac].map((ch, k) => ({ ch, i: -(k + 1) }))];
}
/** What a digit is worth in a place: (4, 2) → 400; (7, -2) → "0.07". */
export const placeValue = (d, i) => (i >= 0 ? d * 10 ** i : `0.${"0".repeat(-i - 1)}${d}`);
/** The digit in a place (0 if the number has none there). */
export const digitAt = (x, i) => Number(placeDigits(x).find((p) => p.i === i)?.ch ?? 0);

/** Words for 0 to 999, each piece tagged with its place (moved up by `shift`). Teens are one piece, tagged as tens. */
function periodParts(n, shift) {
  const d = digits(n, 3);
  const parts = [];
  if (d[2]) parts.push({ text: `${ONES[d[2]]} hundred`, place: 2 + shift });
  const rest = d[1] * 10 + d[0];
  if (rest >= 10 && rest < 20) parts.push({ text: ONES[rest], place: 1 + shift });
  else {
    if (d[1]) parts.push({ text: TENS[d[1]], place: 1 + shift });
    if (d[0]) parts.push({ text: d[1] ? `-${ONES[d[0]]}` : ONES[d[0]], place: shift });
  }
  return parts;
}
const UNIT = ["", "tenth", "hundredth", "thousandth"];

/**
 * Number words in pieces, each tagged with its place so it can be colored:
 * 3471 → [{text:"three thousand",place:3}, {text:"four hundred",place:2}, {text:"seventy",place:1}, {text:"-one",place:0}]
 * Teens ("fourteen") are one word, tagged as tens. Big numbers: 42305 → "forty" "-two" "thousand," "three hundred" "five"
 * ("thousand," names the group, so it has no place: null). Decimals: "3.47" → "three" "and" "forty" "-seven" "hundredths",
 * where "forty" is the tenths digit and "-seven" and "hundredths" are the hundredths.
 */
export function wordParts(x) {
  const { whole, frac } = splitNum(x);
  const n = Number(whole);
  const parts = [];
  if (n >= 10000) {
    const r = n % 1000;
    parts.push(...periodParts(Math.floor(n / 1000), 3), { text: r ? "thousand," : "thousand", place: null }, ...periodParts(r, 0));
  } else if (n >= 1000) parts.push({ text: `${ONES[Math.floor(n / 1000)]} thousand`, place: 3 }, ...periodParts(n % 1000, 0));
  else if (n > 0) parts.push(...periodParts(n, 0));
  const f = Number(frac || 0);
  if (!f) return parts.length ? parts : [{ text: "zero", place: 0 }];
  const k = frac.length;
  if (parts.length) parts.push({ text: "and", place: null });
  parts.push(...periodParts(f, 0).map((p) => ({ ...p, place: p.place - k })), { text: `${UNIT[k]}${f === 1 ? "" : "s"}`, place: -k });
  return parts;
}
export const words = (x) => wordParts(x).map((p) => p.text).join(" ").replace(/ -/g, "-");

/** Expanded form parts, zeros left out: 3047 → [{value:3000,place:3},{value:40,place:1},{value:7,place:0}];
 *  "3.07" → [{value:3,place:0},{value:"0.07",place:-2}]. */
export function expandedParts(x, places = String(x).length) {
  if (typeof x === "number") return digits(x, places).map((d, i) => ({ value: d * 10 ** i, place: i, digit: d })).filter((p) => p.digit).reverse();
  return placeDigits(x).map(({ ch, i }) => ({ value: placeValue(+ch, i), place: i, digit: +ch })).filter((p) => p.digit);
}
export const expanded = (x) => expandedParts(x).map((p) => fmtN(p.value)).join(" + ");

export const TYPES = ["blocks", "toExpanded", "fromExpanded", "toWords", "fromWords", "digitIn", "placeOf", "valueOf"];

/**
 * The rounds, by grade. A level with no `kind` is the classic round (the 8 types below) on numbers with `places`
 * digits (a list = a mix). The rest come from sense45.js. `chips` are the places shown on its Home card.
 */
export const SENSE_LEVELS = [
  { id: "sense-2", grade: 1, places: 2, title: "Tens & Ones", emoji: "🐸", chips: [1, 0] },
  { id: "sense-cmp2", grade: 1, kind: "compare", digits: [2, 2], title: "Greater & Less", emoji: "🐢", chips: [1, 0] },
  { id: "sense-3", grade: 2, places: 3, title: "Hundreds", emoji: "🦊", chips: [2, 1, 0] },
  { id: "sense-cmp3", grade: 2, kind: "compare", digits: [3, 3], title: "Greater & Less: Hundreds", emoji: "🦉", chips: [2, 1, 0] },
  { id: "sense-evenodd", grade: 2, kind: "evenodd", title: "Even & Odd", emoji: "👟", chips: [0] },
  { id: "sense-4", grade: 3, places: 4, title: "Thousands", emoji: "🐳", chips: [3, 2, 1, 0] },
  { id: "sense-6", grade: 4, places: [5, 6], title: "Big Numbers", emoji: "🚀", chips: [5, 4, 3] },
  { id: "sense-cmp", grade: 4, kind: "compare", title: "Compare & Order", emoji: "🐊", chips: [5, 4, 3] },
  { id: "sense-x10", grade: 4, kind: "times", title: "Ten Times as Much", emoji: "🔟", chips: [3, 2, 1, 0] },
  { id: "sense-dec", grade: 5, kind: "decimal", title: "Decimal Places", emoji: "🪙", chips: [-1, -2, -3] },
  { id: "sense-dcmp", grade: 5, kind: "dcompare", title: "Compare Decimals", emoji: "⚖️", chips: [-1, -2, -3] },
  { id: "sense-tenth", grade: 5, kind: "tenth", title: "Ten Times & One Tenth", emoji: "🔍", chips: [0, -1, -2] },
];
export const SENSE_GRADES = [...new Set(SENSE_LEVELS.map((l) => l.grade))];
export const senseLevel = (id) => SENSE_LEVELS.find((l) => l.id === id);
export const QUESTIONS_PER_ROUND = 8;

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
function shuffle(a, rand) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A number with `places` digits. Bigger numbers sometimes get a 0 inside (305, 4071). */
export function pickNumber(places, rand, { distinct = false, zero = null } = {}) {
  for (;;) {
    const d = [randInt(rand, 1, 9)];
    for (let i = 1; i < places; i++) d.push(randInt(rand, 0, 9));
    const wantZero = zero ?? (places >= 3 && rand() < 0.3);
    if (!wantZero) for (let i = 1; i < places; i++) if (d[i] === 0) d[i] = randInt(rand, 1, 9);
    if (wantZero && places >= 3) d[randInt(rand, 1, places - 1)] = 0;
    if (places === 2 && d[1] === 0) d[1] = randInt(rand, 1, 9); // keep 2-digit numbers out of the "teens with 0" corner
    const n = Number(d.join(""));
    if (distinct && new Set(String(n)).size !== places) continue;
    return n;
  }
}

/** Numbers that look a lot like n: digits swapped, a zero dropped or moved, one place off by one. */
export function lookalikes(n, places) {
  const s = String(n).split("");
  const out = new Set();
  const perms = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]));
  for (const p of perms(s)) if (p[0] !== "0") out.add(Number(p.join("")));
  const noZero = s.filter((c) => c !== "0").join("");
  if (noZero && noZero !== s.join("")) out.add(Number(noZero));
  for (let i = 0; i < places; i++) {
    const d = digits(n, places)[i];
    if (d < 9) out.add(n + 10 ** i);
    if (d > (i === places - 1 ? 1 : 0)) out.add(n - 10 ** i);
  }
  out.delete(n);
  return [...out].filter((x) => x > 0 && x < 10 ** places);
}

/** Pick `k` wrong answers, preferring the trickiest (digit swaps and zero mistakes) first. */
function wrongs(n, places, k, rand) {
  const all = lookalikes(n, places);
  const swaps = all.filter((x) => String(x).length === String(n).length && [...String(x)].sort().join("") === [...String(n)].sort().join(""));
  const rest = all.filter((x) => !swaps.includes(x));
  return [...shuffle(swaps, rand), ...shuffle(rest, rand)].slice(0, k);
}

/**
 * One question. Shape:
 *   { type, n, places, ask, show: {kind, value, place?}, choices: [{kind, value}], answer }
 * kinds: number | expanded | words | blocks | place | digit
 */
export function makeQuestion(places, type, rand = Math.random) {
  const P = places;
  const pickPlace = () => randInt(rand, 0, P - 1);
  switch (type) {
    case "blocks": case "toExpanded": case "fromExpanded": case "toWords": case "fromWords": {
      const n = pickNumber(P, rand);
      const opts = shuffle([n, ...wrongs(n, P, 3, rand)], rand);
      const map = {
        blocks: ["blocks", "number", "What number do the blocks show?"],
        toExpanded: ["number", "expanded", "Which one is the expanded form of this number?"],
        fromExpanded: ["expanded", "number", "Put the parts together. Which number is it?"],
        toWords: ["number", "words", "Which words say this number?"],
        fromWords: ["words", "number", "Which number do these words say?"],
      }[type];
      return { type, n, places: P, ask: map[2], show: { kind: map[0], value: n }, choices: opts.map((v) => ({ kind: map[1], value: v })), answer: n };
    }
    case "digitIn": {
      const n = pickNumber(P, rand, { distinct: true, zero: false });
      const place = pickPlace();
      const answer = digits(n, P)[place];
      // Big numbers: 4 choices (the answer and 3 other digits of the number), not one per digit.
      const opts = shuffle([answer, ...shuffle(digits(n, P).filter((d) => d !== answer), rand).slice(0, 3)], rand);
      return { type, n, places: P, ask: `What digit is in the ${INT_PLACES[place].name} place?`, show: { kind: "number", value: n, plain: true }, choices: opts.map((v) => ({ kind: "digit", value: v })), answer, place };
    }
    case "placeOf": {
      const n = pickNumber(P, rand, { distinct: true, zero: false });
      const place = pickPlace();
      const digit = digits(n, P)[place];
      // Up to 4 places to pick from, around the answer (all of them for 4 digits or fewer), biggest first.
      const lo = Math.max(0, Math.min(place - randInt(rand, 1, 2), P - 4));
      const opts = Array.from({ length: P }, (_, i) => P - 1 - i).filter((i) => P <= 4 || (i >= lo && i < lo + 4));
      return { type, n, places: P, ask: `What place is the ${digit} in?`, show: { kind: "number", value: n, plain: true, mark: place }, choices: opts.map((v) => ({ kind: "place", value: v })), answer: place, place, digit };
    }
    case "valueOf": {
      const n = pickNumber(P, rand, { distinct: true, zero: false });
      const place = randInt(rand, 1, P - 1);
      const digit = digits(n, P)[place];
      const answer = digit * 10 ** place;
      const set = new Set([answer]);
      // The same digit in the places nearest the answer's: the classic mix-ups.
      for (const i of [place - 1, place + 1, place - 2, 0, place + 2]) if (i >= 0 && i < P) set.add(digit * 10 ** i);
      while (set.size < 4) set.add(randInt(rand, 1, 9) * 10 ** place);
      const opts = shuffle([...set].slice(0, 4), rand);
      return { type, n, places: P, ask: `How much is the ${digit} worth in this number?`, show: { kind: "number", value: n, plain: true, mark: place }, choices: opts.map((v) => ({ kind: "number", value: v })), answer, place, digit };
    }
  }
  throw new Error(`unknown type ${type}`);
}

/** A round: every type once (8 questions), shuffled, with no repeated numbers. `places` may be a list: each question picks one. */
export function makeRound(places, seed = Date.now()) {
  const rand = seeded(seed);
  const size = () => (Array.isArray(places) ? places[randInt(rand, 0, places.length - 1)] : places);
  const types = shuffle([...TYPES], rand).slice(0, QUESTIONS_PER_ROUND);
  // Easiest first: blocks to number is a gentle start.
  types.sort((a, b) => (a === "blocks" ? -1 : b === "blocks" ? 1 : 0));
  const seen = new Set();
  return types.map((t) => {
    let q;
    do q = makeQuestion(size(), t, rand);
    while (seen.has(q.n));
    seen.add(q.n);
    return q;
  });
}

/** A short explanation after answering. */
export function explain(q) {
  if (q.explain) return q.explain; // grades 4-5 questions carry their own
  const parts = expandedParts(q.n, q.places);
  const ex = parts.map((p) => fmtN(p.value)).join(" + ");
  switch (q.type) {
    case "digitIn": return `The ${INT_PLACES[q.place].name} digit of ${fmtN(q.n)} is ${q.answer}.`;
    case "placeOf": return `The ${q.digit} is in the ${INT_PLACES[q.place].name} place.`;
    case "valueOf": return `The ${q.digit} is in the ${INT_PLACES[q.place].name} place, so it's worth ${fmtN(q.answer)}.`;
    default: return `${fmtN(q.n)} = ${ex} = ${words(q.n)}.`;
  }
}
