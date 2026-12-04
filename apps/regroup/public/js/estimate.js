// Estimation: rounding and "about how much?". Pure (no DOM), so it can be tested in Node (npm test).
// Rendering lives in estview.js, the "Meet …" cards in estlessons.js.
//   ≈ means "about". The 5 rule: a number exactly halfway rounds UP (45 → 50).

import { seeded } from "./math.js";

export const fmt = (n) => n.toLocaleString("en-US");
/** Round n to the nearest multiple of p (10, 100, 1000). Halfway rounds up: roundTo(45, 10) = 50. */
export const roundTo = (n, p) => Math.floor((n + p / 2) / p) * p;
/** The two multiples of p around n, and where n rounds. */
export function bracket(n, p) {
  const lo = Math.floor(n / p) * p;
  return { lo, hi: lo + p, up: roundTo(n, p) === lo + p, tie: n - lo === p / 2 };
}
export const PLACE = { 10: { one: "ten", many: "tens" }, 100: { one: "hundred", many: "hundreds" }, 1000: { one: "thousand", many: "thousands" } };

/** The stages (they sit beside Regroup's own, so saved progress is untouched). `grade` is the grade label they belong to. */
export const EST_LEVELS = [
  { id: "est-round-10", grade: 2, title: "Meet Rounding", label: "Round to tens", emoji: "🦘", p: 10 },
  { id: "est-round-100", grade: 3, title: "Rounding to hundreds", label: "Round to hundreds", emoji: "🐘", p: 100 },
  { id: "est-sum", grade: 3, title: "Estimate sums & differences", label: "Estimate", emoji: "🎯", p: 10 },
  { id: "est-any", grade: 4, title: "Round to any place & estimate", label: "Round & estimate", emoji: "🚀", p: 1000 },
];
export const estLevel = (id) => EST_LEVELS.find((l) => l.id === id);
export const estForGrade = (g) => EST_LEVELS.filter((l) => l.grade === Number(g));
export const EST_PER_ROUND = 6;
export const EST_GRADES = [2, 3, 4];

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const digitsOf = (n) => String(Math.abs(n)).length;

/** A number with `len` digits that isn't already a multiple of p; `tie` forces it halfway (…5, …50, …500). */
function pickNumber(rand, len, p, { tie = false, avoidTie = true } = {}) {
  for (;;) {
    const n = randInt(rand, 10 ** (len - 1) + 1, 10 ** len - 1);
    const r = n % p;
    if (r === 0) continue;
    if (tie) return n - r + p / 2;
    if (avoidTie && r === p / 2) continue;
    // keep it clearly closer to one end, so a first tap isn't a coin toss
    if (Math.abs(r - p / 2) < p / 10 && avoidTie) continue;
    return n;
  }
}

/** Exactly 4 (or `count`) different positive choices that include `answer`, in order. */
function choicesAround(answer, extras, step, count, rand) {
  const set = new Set([answer]);
  for (const x of shuffle(extras, rand)) if (set.size < count && x > 0) set.add(x);
  for (let k = 1; set.size < count; k++) { if (answer + k * step > 0) set.add(answer + k * step); if (set.size < count && answer - k * step > 0) set.add(answer - k * step); }
  return [...set].sort((a, b) => a - b).map((v) => ({ value: v, label: fmt(v) }));
}

// ───────── question makers ─────────

/** Tap the nearer ten / hundred / thousand on the number line. */
export function lineQuestion(n, p, rand = Math.random) {
  const { lo, hi, tie } = bracket(n, p);
  const answer = roundTo(n, p), name = PLACE[p];
  return {
    type: "line", n, p, lo, hi, tie, answer,
    choices: [{ value: lo, label: fmt(lo) }, { value: hi, label: fmt(hi) }],
    ask: tie ? `${fmt(n)} is halfway! Which way does it round? Tap it.` : `Which ${name.one} is ${fmt(n)} closer to? Tap it on the line.`,
    say: tie ? `${n} is exactly halfway! Which way does it round? Tap it on the line.` : `Which ${name.one} is ${n} closer to? Tap it on the line.`,
    hint: tie ? "Not quite. Halfway numbers round up: 5 rounds up!" : `Not quite. Is ${fmt(n)} closer to ${fmt(lo)} or to ${fmt(hi)}? Look at where it sits on the line.`,
    explain: tie ? `${fmt(n)} is halfway between ${fmt(lo)} and ${fmt(hi)}. Halfway rounds up, so ${fmt(n)} rounds to ${fmt(answer)}.`
      : `${fmt(n)} is closer to ${fmt(answer)}, so ${fmt(n)} rounds to ${fmt(answer)}.`,
    explainSay: tie ? `${n} is halfway between ${lo} and ${hi}. Halfway rounds up, so ${n} rounds to ${answer}.` : `${n} is closer to ${answer}, so ${n} rounds to ${answer}.`,
  };
}

/** Pick the rounded number from choices (round `n` to the nearest p; `shown` is how the question is worded). */
export function roundChoice(n, p, rand = Math.random) {
  const { lo, hi, tie } = bracket(n, p);
  const answer = roundTo(n, p), name = PLACE[p];
  const other = answer === lo ? hi : lo;
  const extras = [other === lo ? lo - p : hi + p, answer === lo ? lo - p : hi + p, other === lo ? lo - p : hi + p, hi + p, lo - p, hi + 2 * p];
  // a tempting wrong answer: rounding to a different place (a hundred when asked for a ten)
  const bigger = p < 1000 ? roundTo(n, p * 10) : null;
  const choices = choicesAround(answer, [other, ...(bigger && bigger !== answer ? [bigger] : []), ...extras], p, 4, rand);
  return {
    type: "choice", n, p, tie, answer, choices,
    ask: `Round ${fmt(n)} to the nearest ${name.one}.`, say: `Round ${n} to the nearest ${name.one}.`,
    hint: tie ? "Not quite. A number exactly halfway rounds up: 5 rounds up!" : `Not quite. Is ${fmt(n)} closer to ${fmt(lo)} or to ${fmt(hi)}?`,
    explain: tie ? `${fmt(n)} is halfway, and 5 rounds up. ${fmt(n)} rounds to ${fmt(answer)}.` : `${fmt(n)} is closer to ${fmt(answer)}, so it rounds to ${fmt(answer)}.`,
    explainSay: tie ? `${n} is halfway, and 5 rounds up. ${n} rounds to ${answer}.` : `${n} is closer to ${answer}, so it rounds to ${answer}.`,
  };
}

/** A 3 or 4 digit number, rounded to a place that isn't the biggest one: the choices are what each place would give. */
export function placeChoice(n, p, rand = Math.random) {
  const answer = roundTo(n, p), name = PLACE[p];
  const others = [10, 100, 1000].filter((x) => x !== p).map((x) => roundTo(n, x));
  const choices = choicesAround(answer, others, p, 4, rand);
  const { lo, hi } = bracket(n, p);
  return {
    type: "choice", n, p, answer, choices,
    ask: `Round ${fmt(n)} to the nearest ${name.one}.`, say: `Round ${n} to the nearest ${name.one}.`,
    hint: `Not quite. Look at the digit just right of the ${name.one} place. 5 or more rounds up, 4 or less stays.`,
    explain: `Look right of the ${name.one} place: ${fmt(n)} is between ${fmt(lo)} and ${fmt(hi)}, and it's closer to ${fmt(answer)}.`,
    explainSay: `${n} is between ${lo} and ${hi}, and it's closer to ${answer}. It rounds to ${answer}.`,
  };
}

/** "About how much is a + b?" Round each number, then add or take away. */
export function estimateQuestion(op, a, b, p, rand = Math.random, { count = 4, step = p } = {}) {
  const ra = roundTo(a, p), rb = roundTo(b, p);
  const best = op === "add" ? ra + rb : ra - rb;
  const sign = op === "add" ? "+" : "−", word = op === "add" ? "plus" : "minus";
  const extras = [best - step, best + step, best + 2 * step, best - 2 * step];
  const choices = choicesAround(best, extras, step, count, rand);
  const name = PLACE[p];
  return {
    type: "estimate", op, a, b, p, ra, rb, best, answer: best, choices,
    ask: `About how much is ${fmt(a)} ${sign} ${fmt(b)}?`, say: `About how much is ${a} ${word} ${b}? Round each number first.`,
    hint: `Not quite. Round each number to the nearest ${name.one} first: ${fmt(a)} is about ${fmt(ra)}, and ${fmt(b)} is about ${fmt(rb)}.`,
    explain: `${fmt(a)} ≈ ${fmt(ra)} and ${fmt(b)} ≈ ${fmt(rb)}. ${fmt(ra)} ${sign} ${fmt(rb)} = ${fmt(best)}. So ${fmt(a)} ${sign} ${fmt(b)} ≈ ${fmt(best)}.`,
    explainSay: `${a} is about ${ra}, and ${b} is about ${rb}. ${ra} ${word} ${rb} is ${best}. So ${a} ${word} ${b} is about ${best}.`,
  };
}

/** The "does it make sense?" check: is the answer someone got close to our estimate? */
export function checkQuestion(op, a, b, p, yes) {
  const ra = roundTo(a, p), rb = roundTo(b, p);
  const best = op === "add" ? ra + rb : ra - rb;
  const exact = op === "add" ? a + b : a - b;
  const claim = yes ? exact : exact + 10 ** digitsOf(Math.max(a, b));
  const sign = op === "add" ? "+" : "−", word = op === "add" ? "plus" : "minus";
  return {
    type: "check", op, a, b, p, best, claim, exact, answer: yes,
    choices: [{ value: true, label: "Yes, it makes sense" }, { value: false, label: "No, check it again" }],
    ask: `Does ${fmt(claim)} make sense? Our estimate was ${fmt(best)}.`,
    say: `We worked out ${a} ${word} ${b} and got ${claim}. Our estimate was ${best}. Does ${claim} make sense?`,
    hint: `Not quite. Is ${fmt(claim)} close to our estimate, ${fmt(best)}?`,
    explain: yes ? `Yes! ${fmt(claim)} is close to our estimate of ${fmt(best)}.` : `No. ${fmt(claim)} is far from our estimate of ${fmt(best)}. Let's check the answer again!`,
    explainSay: yes ? `Yes! ${claim} is close to our estimate of ${best}.` : `No. ${claim} is far from our estimate of ${best}. Let's check the answer again!`,
  };
}

/** Round a pair so that a − b is positive and not tiny. */
function pair(rand, len, p, avoidTie = true) {
  for (;;) {
    const a = pickNumber(rand, len, p, { avoidTie }), b = pickNumber(rand, len, p, { avoidTie });
    if (Math.abs(a - b) >= 2 * p && roundTo(a, p) !== roundTo(b, p)) return { a, b };
  }
}
const big = (rand, len, p) => { const { a, b } = pair(rand, len, p); return a > b ? { a, b } : { a: b, b: a }; };
/** A sum that stays inside the digits asked for (so it doesn't spill over). */
function sumPair(rand, len, p) {
  for (;;) { const { a, b } = pair(rand, len, p); if (roundTo(a, p) + roundTo(b, p) < 10 ** len) return { a, b }; }
}

/** One round (6 questions) of a stage. Seeded, so it can be replayed and tested. */
export function makeEstLevel(level, seed = Date.now()) {
  const rand = seeded(seed);
  const qs = [];
  const seen = new Set();
  const add = (make) => { for (let t = 0; t < 60; t++) { const q = make(); const key = `${q.type}:${q.n ?? q.a}:${q.b ?? ""}:${q.p}`; if (!seen.has(key)) { seen.add(key); qs.push(q); return; } } qs.push(make()); };
  if (level.id === "est-round-10") {
    add(() => lineQuestion(pickNumber(rand, 2, 10), 10, rand));
    add(() => lineQuestion(pickNumber(rand, 2, 10), 10, rand));
    add(() => lineQuestion(pickNumber(rand, 2, 10, { tie: true }), 10, rand));
    add(() => roundChoice(pickNumber(rand, 2, 10), 10, rand));
    add(() => roundChoice(pickNumber(rand, 2, 10), 10, rand));
    add(() => roundChoice(pickNumber(rand, 2, 10, { tie: true }), 10, rand));
  } else if (level.id === "est-round-100") {
    add(() => lineQuestion(pickNumber(rand, 3, 100), 100, rand));
    add(() => lineQuestion(pickNumber(rand, 3, 100), 100, rand));
    add(() => roundChoice(pickNumber(rand, 3, 100), 100, rand));
    add(() => placeChoice(pickNumber(rand, 3, 10), 10, rand));
    add(() => lineQuestion(pickNumber(rand, 3, 100, { tie: true }), 100, rand));
    add(() => roundChoice(pickNumber(rand, 3, 100, { tie: true }), 100, rand));
  } else if (level.id === "est-sum") {
    const yes = rand() < 0.5;
    add(() => { const { a, b } = sumPair(rand, 2, 10); return estimateQuestion("add", a, b, 10, rand); });
    add(() => { const { a, b } = big(rand, 2, 10); return estimateQuestion("sub", a, b, 10, rand); });
    add(() => { const { a, b } = sumPair(rand, 2, 10); return estimateQuestion("add", a, b, 10, rand); });
    add(() => { const { a, b } = sumPair(rand, 3, 100); return estimateQuestion("add", a, b, 100, rand, { count: 3, step: 200 }); });
    add(() => { const { a, b } = sumPair(rand, 2, 10); return checkQuestion("add", a, b, 10, yes); });
    add(() => { const { a, b } = big(rand, 2, 10); return checkQuestion("sub", a, b, 10, !yes); });
  } else {
    add(() => lineQuestion(pickNumber(rand, 4, 1000), 1000, rand));
    add(() => roundChoice(pickNumber(rand, 4, 100), 100, rand));
    add(() => placeChoice(pickNumber(rand, 4, 10), [10, 100, 1000][randInt(rand, 0, 2)], rand));
    add(() => { const { a, b } = sumPair(rand, 4, 1000); return estimateQuestion("add", a, b, 1000, rand); });
    add(() => { const { a, b } = big(rand, 4, 1000); return estimateQuestion("sub", a, b, 1000, rand); });
    const yes = rand() < 0.5;
    add(() => { const { a, b } = sumPair(rand, 4, 1000); return checkQuestion("add", a, b, 1000, yes); });
  }
  return qs;
}

/** The worked example for each stage's "Watch how" demo. */
export const DEMO = {
  "est-round-10": { n: 37, p: 10, then: 45 },
  "est-round-100": { n: 683, p: 100, then: 450 },
  "est-sum": { op: "add", a: 48, b: 31, p: 10 },
  "est-any": { op: "add", a: 4812, b: 3190, p: 1000 },
};
