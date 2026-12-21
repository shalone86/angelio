// Doubles! Grades 4 and 5: big multiplying, remainders, factors, order of operations, powers of 10 and decimal doubles.
// Pure ES module, no DOM (tested in Node by test/upper.test.js). doubles.js adds these worlds and stages to its own,
// board45.js draws each question. Every answer is worked out here from the numbers, never typed by hand.

export const UPPER_WORLDS = [
  {
    id: 4,
    n: 4,
    hue: 330,
    title: "Grade 4: Area Models, Remainders & Primes",
    emoji: "🐻",
    blurb: "Times tens, area models for big multiplying, remainders and leftover stories, sharing tens then ones, and factor pairs!",
    subtitle: "Times tens, area models for big multiplying, remainders and leftover stories, sharing tens then ones, and factor pairs!",
  },
  {
    id: 5,
    n: 5,
    hue: 200,
    title: "Grade 5: Order, Powers of 10 & Decimals",
    emoji: "🦅",
    blurb: "Order of operations, sliding digits by 10, 100 and 1,000, the stacked way to multiply, dividing by 2-digit numbers, and decimal doubles!",
    subtitle: "Order of operations, sliding digits by 10, 100 and 1,000, the stacked way to multiply, dividing by 2-digit numbers, and decimal doubles!",
  },
];

export const UPPER_STAGES = [
  // ── WORLD 4 (Grade 4) ──
  { id: "g4-times-tens", world: 4, title: "Times Tens & Hundreds (3 × 40)", emoji: "🧱", mode: "times-tens",
    blurb: "Multiply the small fact, then count the tens or hundreds: 3 × 4 tens is 12 tens!" },
  { id: "g4-meet-area", world: 4, title: "Meet the Area Model (4 × 23)", emoji: "🟧", mode: "area",
    blurb: "Split a big number into tens and ones, multiply each part of the rectangle, then add!" },
  { id: "g4-area-hundreds", world: 4, title: "Area Model with Hundreds (3 × 214)", emoji: "🏰", mode: "area",
    blurb: "Split hundreds, tens and ones into their own boxes, multiply each one, then add them up!" },
  { id: "g4-area-two", world: 4, title: "Two-Digit × Two-Digit (12 × 14)", emoji: "🍫", mode: "area2",
    blurb: "Split both numbers. Four boxes, four small facts, one big answer!" },
  { id: "g4-meet-remainders", world: 4, title: "Meet Remainders (14 ÷ 4)", emoji: "🍪", mode: "remainder",
    blurb: "Deal treats onto plates. When there aren't enough for another round, the extras are the remainder!" },
  { id: "g4-leftover-stories", world: 4, title: "What About the Leftovers?", emoji: "🚐", mode: "remainder-story",
    blurb: "Story problems: do the leftovers need one more van, get left out, or are they the answer?" },
  { id: "g4-share-tens", world: 4, title: "Share the Tens, Then the Ones (84 ÷ 4)", emoji: "🎁", mode: "share-tens",
    blurb: "Share the big pieces first. Trade a leftover ten for 10 ones, then share the ones!" },
  { id: "g4-factor-pairs", world: 4, title: "Factor Pairs & Primes", emoji: "🔑", mode: "factors",
    blurb: "Build rectangles out of beads to find factor pairs, and spot the prime numbers that make only one!" },
  { id: "g4-all-stars", world: 4, title: "Grade 4 All-Stars", emoji: "🌟", mode: "mix", mixWorlds: [4],
    blurb: "Area models, remainders, sharing and factors, all mixed together!" },

  // ── WORLD 5 (Grade 5) ──
  { id: "g5-meet-order", world: 5, title: "Meet Order of Operations", emoji: "🎯", mode: "order-ops",
    blurb: "Parentheses first, then × and ÷, then + and −. Tap the part that goes first!" },
  { id: "g5-words-to-math", world: 5, title: "Words to Expressions", emoji: "📝", mode: "expr-words",
    blurb: "Sum, difference, product, twice, half: turn the words into a math expression!" },
  { id: "g5-powers-of-ten", world: 5, title: "Slide the Digits (× and ÷ by 10, 100, 1,000)", emoji: "🎢", mode: "pow10",
    blurb: "Multiplying by 10 slides every digit one place bigger. Dividing slides it one place smaller!" },
  { id: "g5-meet-stacked", world: 5, title: "Meet the Stacked Way (23 × 45)", emoji: "🥞", mode: "stacked",
    blurb: "The area model, stacked up: multiply by the ones, then by the tens, then add the two rows!" },
  { id: "g5-two-digit-divisors", world: 5, title: "Dividing by 2-Digit Numbers (156 ÷ 12)", emoji: "🚚", mode: "div2",
    blurb: "Take away big groups of the divisor, like 10 groups of 12, until nothing is left. Then add the groups!" },
  { id: "g5-decimal-doubles", world: 5, title: "Decimal Doubles & Halves (2.4 + 2.4)", emoji: "🦋", mode: "dec-double",
    blurb: "Double and halve numbers with tenths: 10 tenths trade for 1 whole!" },
  { id: "g5-tenths-groups", world: 5, title: "Groups of Tenths (4 × 0.3)", emoji: "🍬", mode: "dec-times",
    blurb: "4 groups of 3 tenths is 12 tenths, and 12 tenths is 1.2!" },
  { id: "g5-champion", world: 5, title: "Grade 5 Doubles Champion", emoji: "👑", mode: "mix", mixWorlds: [5],
    blurb: "Order of operations, powers of 10, big multiplying, dividing and decimals, all mixed together!" },
];

/** The question kinds board45.js draws. */
export const UPPER_KINDS = ["times-tens", "area", "area2", "remainder", "remainder-story", "share-tens", "factors",
  "order-ops", "expr-words", "pow10", "stacked", "div2", "dec-double", "dec-times"];

const PER_STAGE = 5;

// ─────────────────────────────────────────────────────────────
// Numbers: commas for thousands, decimals without float mistakes
// ─────────────────────────────────────────────────────────────

/** 1035 → "1,035", 2.5 → "2.5", "0.70" stays as given if a string. */
export function fmt(n) {
  if (typeof n === "string") return n;
  const neg = n < 0;
  const [int, dec] = String(Math.abs(n)).split(".");
  const withCommas = int.length >= 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : int;
  return `${neg ? "-" : ""}${withCommas}${dec ? `.${dec}` : ""}`;
}

/** A decimal as hundredths, so 3.6 + 3.6 is exactly 7.2 (never 7.199999). */
const toH = (x) => Math.round(Number(x) * 100);
const fromH = (h) => {
  const whole = Math.trunc(h / 100), rest = Math.abs(h % 100);
  if (!rest) return fmt(whole);
  const dec = String(rest).padStart(2, "0").replace(/0$/, "");
  return `${h < 0 && whole === 0 ? "-" : ""}${fmt(whole)}.${dec}`;
};
const money = (h) => `$${Math.trunc(h / 100)}.${String(h % 100).padStart(2, "0")}`;

/** Move the decimal point: shiftPoint("4.5", 1) is "45" (× 10), shiftPoint("35", -2) is "0.35" (÷ 100). */
export function shiftPoint(str, places) {
  let [int, dec = ""] = String(str).replace(/,/g, "").split(".");
  let digits = int + dec, point = int.length + places;
  if (point <= 0) { digits = "0".repeat(1 - point) + digits; point = 1; }
  if (point > digits.length) digits = digits + "0".repeat(point - digits.length);
  let a = digits.slice(0, point).replace(/^0+(?=\d)/, ""), b = digits.slice(point).replace(/0+$/, "");
  return b ? `${fmt(Number(a))}.${b}` : fmt(Number(a));
}

// ─────────────────────────────────────────────────────────────
// Picking and shuffling (seeded, so a stage can be rebuilt the same way)
// ─────────────────────────────────────────────────────────────

const rnd = (seed) => { const s = Math.sin(seed) * 10000; return s - Math.floor(s); };
function shuffle(arr, seed = 1) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(seed + i * 31) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function rotate(bank, seed, avoidKeys = [], keyOf) {
  const avoid = new Set(Array.isArray(avoidKeys) ? avoidKeys : []);
  const sh = shuffle(bank, seed);
  const fresh = sh.filter((it) => !avoid.has(keyOf(it))), seen = sh.filter((it) => avoid.has(keyOf(it)));
  return [...fresh, ...seen].slice(0, PER_STAGE);
}
/** Three choices: the answer and the first two different wrong answers, as strings, shuffled. */
function choices3(answer, wrongs, seed) {
  const a = String(answer);
  const out = [a];
  for (const w of wrongs) {
    const s = String(w);
    if (out.length === 3) break;
    if (s && !out.includes(s) && !/NaN|undefined|^-/.test(s)) out.push(s);
  }
  return shuffle(out, seed);
}

// ─────────────────────────────────────────────────────────────
// QUESTION BANKS (12+ per stage so questions rotate freshly)
// ─────────────────────────────────────────────────────────────

const TIMES_TENS = [[3, 40], [6, 30], [4, 50], [7, 20], [5, 60], [8, 30], [9, 40], [5, 80], [2, 300], [4, 200], [3, 500],
  [6, 400], [7, 300], [9, 60], [8, 70]];

const AREA_TENS = [[4, 23], [3, 24], [6, 12], [5, 34], [7, 16], [2, 48], [8, 15], [3, 57], [4, 36], [6, 25], [9, 14], [5, 42], [7, 31]];
const AREA_HUNDREDS = [[3, 214], [2, 315], [4, 123], [5, 142], [6, 113], [3, 231], [2, 427], [4, 216], [7, 102], [5, 121], [3, 312],
  [6, 205], [2, 1234], [3, 1021]];
const AREA_TWO = [[12, 14], [13, 15], [11, 16], [21, 13], [14, 22], [23, 12], [15, 15], [24, 13], [32, 11], [16, 25], [18, 12],
  [25, 14], [31, 22]];

const REMAINDERS = [[14, 4], [11, 2], [13, 3], [17, 5], [10, 3], [19, 4], [22, 5], [15, 2], [20, 3], [23, 4], [25, 6], [16, 3],
  [26, 4], [29, 5], [12, 4]];

// kind: "up" (the leftovers need one more), "down" (only full groups count), "left" (the leftovers are the answer)
const STORIES = [
  { total: 26, size: 8, box: "van", model: "group", kind: "up", emoji: "🚐", unit: "vans", text: "26 children are going to the parish picnic. Each van holds 8 children. How many vans do they need?" },
  { total: 30, size: 4, box: "box", model: "group", kind: "down", emoji: "🕯️", unit: "boxes", text: "Sister has 30 candles to pack in boxes of 4. How many boxes can she fill all the way?" },
  { total: 23, size: 5, box: "child", model: "share", kind: "left", emoji: "🃏", unit: "cards", text: "Father shares 23 holy cards equally with 5 children. How many cards are left over?" },
  { total: 45, size: 6, box: "table", model: "group", kind: "up", emoji: "🍽️", unit: "tables", text: "45 people come to the parish potluck. Each table seats 6. How many tables do they need?" },
  { total: 50, size: 8, box: "rosary", model: "group", kind: "down", emoji: "📿", unit: "rosaries", text: "Dad has 50 dollars. Each rosary costs 8 dollars. How many rosaries can he buy?" },
  { total: 31, size: 4, box: "bag", model: "group", kind: "left", emoji: "🍎", unit: "apples", text: "Mom packs 31 apples in bags of 4. How many apples are left over?" },
  { total: 17, size: 5, box: "pew", model: "group", kind: "up", emoji: "🎶", unit: "pews", text: "The choir has 17 singers. Each pew holds 5. How many pews do they need?" },
  { total: 38, size: 6, box: "plate", model: "group", kind: "down", emoji: "🍪", unit: "plates", text: "Grandma baked 38 cookies and puts 6 on each plate. How many full plates can she make?" },
  { total: 29, size: 3, box: "grandchild", model: "share", kind: "left", emoji: "🍇", unit: "grapes", text: "Grandpa shares 29 grapes equally with 3 grandchildren. How many grapes are left over?" },
  { total: 62, size: 10, box: "shelf", model: "group", kind: "up", emoji: "📚", unit: "shelves", text: "62 hymnals go back on the shelves. Each shelf holds 10. How many shelves are needed?" },
  { total: 35, size: 4, box: "bookmark", model: "group", kind: "down", emoji: "🎀", unit: "bookmarks", text: "A ribbon is 35 inches long. Each bookmark takes 4 inches. How many bookmarks can you make?" },
  { total: 44, size: 6, box: "team", model: "group", kind: "left", emoji: "⚽", unit: "children", text: "44 children at camp make teams of 6. How many children are left over?" },
  { total: 55, size: 7, box: "wagon", model: "group", kind: "up", emoji: "🎃", unit: "wagons", text: "55 children go to the pumpkin patch. Each wagon carries 7. How many wagons do they need?" },
  { total: 27, size: 5, box: "basket", model: "group", kind: "down", emoji: "🧺", unit: "baskets", text: "27 eggs go into baskets of 5 for Easter. How many baskets can be filled?" },
];

const SHARE_TENS = [[84, 4], [66, 3], [96, 3], [48, 2], [72, 3], [56, 4], [85, 5], [92, 4], [75, 3], [69, 3], [88, 4], [64, 4],
  [87, 3], [246, 2], [369, 3], [156, 3], [47, 2], [79, 3]];

// type: "pair" (pick the factor pair), "prime" (prime or composite), "count" (how many factor pairs)
const FACTORS = [
  { type: "pair", n: 24, a: 4, b: 6 }, { type: "pair", n: 18, a: 3, b: 6 }, { type: "pair", n: 36, a: 4, b: 9 },
  { type: "pair", n: 30, a: 5, b: 6 }, { type: "pair", n: 28, a: 4, b: 7 }, { type: "pair", n: 42, a: 6, b: 7 },
  { type: "prime", n: 13 }, { type: "prime", n: 15 }, { type: "prime", n: 17 }, { type: "prime", n: 21 }, { type: "prime", n: 23 },
  { type: "prime", n: 27 }, { type: "prime", n: 29 }, { type: "prime", n: 9 },
  { type: "count", n: 12 }, { type: "count", n: 16 }, { type: "count", n: 20 }, { type: "count", n: 10 }, { type: "count", n: 7 },
];

const ORDER_OPS = ["3 + 5 × 2", "( 3 + 5 ) × 2", "20 − 3 × 4", "( 20 − 3 ) × 4", "4 × 5 + 6", "4 × ( 5 + 6 )", "18 ÷ 3 + 3",
  "18 ÷ ( 3 + 3 )", "10 + 12 ÷ 2", "( 10 + 12 ) ÷ 2", "2 × ( 7 − 3 )", "6 + 2 × 2 + 1", "( 6 + 2 ) × ( 2 + 1 )", "25 − ( 10 − 4 )"];

// words → the matching expression, then two that don't match
const WORDS = [
  { words: "Add 8 and 7, then multiply by 2.", right: "( 8 + 7 ) × 2", wrong: ["8 + 7 × 2", "8 × 2 + 7"], keys: ["Add", "then multiply"] },
  { words: "Multiply 4 by 6, then add 3.", right: "4 × 6 + 3", wrong: ["4 × ( 6 + 3 )", "4 + 6 × 3"], keys: ["Multiply", "then add"] },
  { words: "Subtract 5 from 20, then divide by 3.", right: "( 20 − 5 ) ÷ 3", wrong: ["20 − 5 ÷ 3", "( 5 − 20 ) ÷ 3"], keys: ["Subtract", "from", "then divide"] },
  { words: "Divide 24 by 6, then subtract 1.", right: "24 ÷ 6 − 1", wrong: ["24 ÷ ( 6 − 1 )", "6 ÷ 24 − 1"], keys: ["Divide", "then subtract"] },
  { words: "Three times the sum of 9 and 4.", right: "3 × ( 9 + 4 )", wrong: ["3 × 9 + 4", "3 + 9 + 4"], keys: ["times", "sum"] },
  { words: "Twice the difference of 10 and 3.", right: "2 × ( 10 − 3 )", wrong: ["2 × 10 − 3", "10 − 3 × 2"], keys: ["Twice", "difference"] },
  { words: "Add 6 to the product of 5 and 2.", right: "5 × 2 + 6", wrong: ["5 × ( 2 + 6 )", "6 + 5 + 2"], keys: ["Add", "product"] },
  { words: "Half of the sum of 12 and 8.", right: "( 12 + 8 ) ÷ 2", wrong: ["12 + 8 ÷ 2", "12 ÷ 2 + 8"], keys: ["Half", "sum"] },
  { words: "Subtract 4 from the product of 7 and 3.", right: "7 × 3 − 4", wrong: ["7 × ( 3 − 4 )", "4 − 7 × 3"], keys: ["Subtract", "from", "product"] },
  { words: "Multiply the sum of 2 and 5 by 10.", right: "( 2 + 5 ) × 10", wrong: ["2 + 5 × 10", "2 × 5 + 10"], keys: ["Multiply", "sum"] },
  { words: "Divide 30 by the sum of 2 and 3.", right: "30 ÷ ( 2 + 3 )", wrong: ["30 ÷ 2 + 3", "( 30 ÷ 2 ) × 3"], keys: ["Divide", "sum"] },
  { words: "Double the sum of 25 and 5.", right: "2 × ( 25 + 5 )", wrong: ["2 × 25 + 5", "25 + 5 × 2"], keys: ["Double", "sum"] },
  // compare without solving
  { words: "How does 3 × ( 18 + 7 ) compare to 18 + 7?", right: "3 times as big", wrong: ["3 more", "the same"], keys: ["3 ×"], compare: true,
    why: "3 × (18 + 7) is 3 groups of (18 + 7).", whySay: "3 times, open parentheses, 18 plus 7, close parentheses, is 3 groups of 18 plus 7." },
  { words: "How does ( 40 + 9 ) ÷ 7 compare to 40 + 9?", right: "a seventh as big", wrong: ["7 less", "7 times as big"], keys: ["÷ 7"], compare: true,
    why: "(40 + 9) ÷ 7 splits 40 + 9 into 7 equal parts and keeps one.", whySay: "Dividing by 7 splits 40 plus 9 into 7 equal parts, and keeps one." },
  { words: "How does 2 × ( 125 + 30 ) compare to 125 + 30?", right: "twice as big", wrong: ["2 more", "half as big"], keys: ["2 ×"], compare: true,
    why: "2 × (125 + 30) is 2 groups of (125 + 30).", whySay: "2 times, open parentheses, 125 plus 30, close parentheses, is 2 groups of 125 plus 30." },
  { words: "How does ( 36 + 12 ) ÷ 2 compare to 36 + 12?", right: "half as big", wrong: ["2 less", "twice as big"], keys: ["÷ 2"], compare: true,
    why: "(36 + 12) ÷ 2 splits 36 + 12 into 2 equal parts and keeps one.", whySay: "Dividing by 2 splits 36 plus 12 into 2 equal parts, and keeps one." },
];

// [number, "×" or "÷", power of ten]; a power written "10^2" is an exponent question
const POW10 = [["34", "×", 10], ["34", "×", 100], ["7", "×", 1000], ["4.5", "×", 10], ["3.2", "×", 100], ["0.6", "×", 10],
  ["2.75", "×", 100], ["560", "÷", 10], ["4200", "÷", 100], ["7", "÷", 10], ["35", "÷", 100], ["8000", "÷", 1000], ["1.5", "×", 1000],
  ["63", "÷", 10], ["1", "^", 2], ["1", "^", 3], ["4", "^", 2], ["6", "^", 3]];

const STACKED = [[23, 45], [34, 12], [52, 13], [41, 23], [26, 31], [63, 14], [125, 12], [214, 13], [37, 21], [48, 25], [56, 32],
  [142, 21], [29, 33], [36, 24]];

const DIV2 = [[156, 12], [144, 12], [168, 14], [225, 15], [252, 21], [195, 13], [384, 16], [240, 20], [299, 23], [330, 22],
  [266, 19], [875, 25], [1248, 24], [100, 12], [150, 11], [200, 15]];

// [kind, value]: double 2.4, half of 3.6, or money
const DEC_DOUBLES = [["double", "1.5"], ["double", "2.4"], ["double", "3.6"], ["double", "0.7"], ["double", "4.5"], ["double", "1.25"],
  ["double", "2.75"], ["half", "3.6"], ["half", "5"], ["half", "7.4"], ["half", "9"], ["half", "1.2"], ["half", "6.8"],
  ["double", "$1.25"], ["half", "$3.50"]];

const DEC_TIMES = [[4, "0.3"], [3, "0.5"], [6, "0.2"], [5, "0.4"], [2, "1.5"], [3, "1.2"], [4, "2.5"], [8, "0.5"], [7, "0.3"],
  [9, "0.2"], [3, "0.25"], [4, "0.25"], [5, "0.6"], [2, "0.8"]];

// ─────────────────────────────────────────────────────────────
// Order of operations: tokens, one step at a time
// ─────────────────────────────────────────────────────────────

const OPS = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
const isOp = (t) => typeof t === "string" && t in OPS;

/** "( 3 + 5 ) × 2" → ["(", 3, "+", 5, ")", "×", 2] */
export function tokens(expr) {
  return expr.split(" ").map((t) => (/^\d+$/.test(t) ? Number(t) : t));
}
/** ["(", 3, "+", 5, ")", "×", 2] → "(3 + 5) × 2" */
export function showExpr(toks) {
  return toks.map(String).join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
}
const SAY = { "(": "open parentheses", ")": "close parentheses", "+": "plus", "−": "minus", "×": "times", "÷": "divided by" };
/** Said aloud: "open parentheses, 3 plus 5, close parentheses, times 2". */
export function sayExpr(toks) {
  return toks.map((t) => (t === "(" || t === ")" ? `, ${SAY[t]},` : SAY[t] ?? String(t))).join(" ")
    .replace(/ ,/g, ",").replace(/,\s*,/g, ",").replace(/^,\s*|,\s*$/g, "").trim();
}

/** The next step by the rules: innermost parentheses first, then × and ÷ left to right, then + and − left to right. */
export function nextStep(toks) {
  let lo = 0, hi = toks.length, open = -1;
  for (let i = 0; i < toks.length; i++) {
    if (toks[i] === "(") open = i;
    if (toks[i] === ")" && open >= 0) { lo = open + 1; hi = i; break; }
  }
  let k = -1;
  for (let i = lo; i < hi; i++) if (toks[i] === "×" || toks[i] === "÷") { k = i; break; }
  if (k < 0) for (let i = lo; i < hi; i++) if (toks[i] === "+" || toks[i] === "−") { k = i; break; }
  if (k < 0) return null;
  const a = toks[k - 1], b = toks[k + 1], op = toks[k], value = OPS[op](a, b);
  let next = [...toks.slice(0, k - 1), value, ...toks.slice(k + 2)];
  // (8) → 8
  for (let i = 0; i + 2 < next.length; i++) if (next[i] === "(" && typeof next[i + 1] === "number" && next[i + 2] === ")") next.splice(i, 3, next[i + 1]);
  return { opIndex: k, a, op, b, value, tokens: next, inParens: lo > 0 };
}
export function solveSteps(toks) {
  const steps = [];
  let cur = toks, s;
  while ((s = nextStep(cur))) { steps.push(s); cur = s.tokens; }
  return steps;
}
/** Every answer you could get by doing the operations in some order (parentheses ignored): the wrong answers come from here. */
function allOrders(toks) {
  const flat = toks.filter((t) => t !== "(" && t !== ")");
  const out = new Set();
  const go = (arr) => {
    if (arr.length === 1) { if (Number.isInteger(arr[0]) && arr[0] >= 0) out.add(arr[0]); return; }
    for (let i = 1; i < arr.length; i += 2) {
      const v = OPS[arr[i]](arr[i - 1], arr[i + 1]);
      if (Number.isFinite(v)) go([...arr.slice(0, i - 1), v, ...arr.slice(i + 2)]);
    }
  };
  go(flat);
  return [...out];
}
const leftToRight = (toks) => {
  const flat = toks.filter((t) => t !== "(" && t !== ")");
  let v = flat[0];
  for (let i = 1; i < flat.length; i += 2) v = OPS[flat[i]](v, flat[i + 1]);
  return v;
};

// ─────────────────────────────────────────────────────────────
// Area model and long division helpers
// ─────────────────────────────────────────────────────────────

const PLACE_WORD = ["ones", "tens", "hundreds", "thousands", "ten thousands"];
const zerosAtEnd = (n) => { let z = 0; while (n >= 10 && n % 10 === 0) { n /= 10; z++; } return z; };
const isPlaceValue = (n) => String(n).replace(/0+$/, "").length === 1; // 300, 40, 7 (one digit, then zeros)

/**
 * The kid works out each box of an area model (and each row of the stacked way) by picking its value:
 * the right one, and two that are really wrong (a place slip, or the next fact over), with a nudge for a miss.
 */
export function partChoices(r, c) {
  const v = r * c, z = zerosAtEnd(r) + zerosAtEnd(c);
  const step = (n) => 10 ** (String(n).length - 1);
  const wrongs = z
    ? [v % 10 === 0 ? v / 10 : null, v * 10, r * (c + step(c)), (r + step(r)) * c]
    : [r * (c + 1), c > 1 ? r * (c - 1) : null, (r + 1) * c, v + 10];
  const options = [v];
  for (const w of wrongs) if (options.length < 3 && Number.isInteger(w) && w > 0 && !options.includes(w)) options.push(w);
  let hint;
  if (r === 1 || c === 1) hint = "Any number times 1 stays the same!";
  else if (isPlaceValue(r) && isPlaceValue(c) && z) {
    const rd = r / 10 ** zerosAtEnd(r), cd = c / 10 ** zerosAtEnd(c);
    hint = `Think ${rd} × ${cd}, then make it ${PLACE_WORD[z]}!`;
  } else if (isPlaceValue(c) && zerosAtEnd(c)) {
    hint = `It's ${PLACE_WORD[zerosAtEnd(c)]}, so it ends in ${zerosAtEnd(c) === 1 ? "a zero" : `${zerosAtEnd(c)} zeros`}! Think ${fmt(r)} × ${c / 10 ** zerosAtEnd(c)} first.`;
  } else if (!isPlaceValue(r)) {
    const parts = placeParts(r);
    hint = `Split ${fmt(r)} into ${parts.map(fmt).join(" + ")}: ${parts.map((p) => `${fmt(p)} × ${fmt(c)}`).join(" and ")}, then add!`;
  } else hint = `Count by ${fmt(c)}s, ${r} times!`;
  return { value: fmt(v), options: shuffle(options.map(fmt), r * 7 + c), hint };
}

/** 214 → [200, 10, 4]; 205 → [200, 5] (no empty box for a 0 digit). */
export function placeParts(n) {
  const s = String(n);
  return [...s].map((d, i) => Number(d) * 10 ** (s.length - 1 - i)).filter((v) => v > 0);
}

/** Share the hundreds, then tens, then ones, trading what's left down a place. */
export function shareSteps(total, d) {
  const names = ["ones", "tens", "hundreds", "thousands"];
  const s = String(total);
  const steps = [];
  let carry = 0;
  for (let i = 0; i < s.length; i++) {
    const place = s.length - 1 - i;
    const have = Number(s[i]) + carry * 10;
    const each = Math.floor(have / d), left = have % d;
    steps.push({ place, name: names[place], have, traded: carry * 10, each, left });
    carry = left;
  }
  return steps;
}

/** Partial quotients: take away the biggest easy groups (100, 50, 20, 10, 5, 2, 1 groups of the divisor). */
export function chunkSteps(total, d) {
  const sizes = [100, 50, 20, 10, 5, 2, 1];
  const steps = [];
  let left = total;
  while (left >= d) {
    const k = sizes.find((m) => m * d <= left);
    steps.push({ groups: k, take: k * d, before: left, after: left - k * d });
    left -= k * d;
  }
  return steps;
}

const factorPairs = (n) => {
  const out = [];
  for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]);
  return out;
};
const isPrime = (n) => n > 1 && factorPairs(n).length === 1;

const ONE = { hundreds: "hundred", tens: "ten", ones: "one", thousands: "thousand" };
const LOWER = { thousands: "hundreds", hundreds: "tens", tens: "ones" };
const many = (n, name) => `${n} ${n === 1 ? ONE[name] : name}`;
/** "7 tens: 2 each, and 1 ten left to trade for 10 ones." */
function shareLine(x, last) {
  if (x.each === 0) return `${many(x.have, x.name)} can't go around, so trade for ${x.have * 10} ${LOWER[x.name]}.`;
  const left = !x.left ? "" : last ? `, and ${x.left} left over` : `, and ${many(x.left, x.name)} left to trade for ${x.left * 10} ${LOWER[x.name]}`;
  return `${many(x.have, x.name)}: ${x.each} each${left}.`;
}

// Decimal pieces: [wholes, tenths, hundredths] (or dollars, dimes, pennies)
const PIECE_NAMES = {
  dec: [["whole", "wholes"], ["tenth", "tenths"], ["hundredth", "hundredths"]],
  money: [["dollar", "dollars"], ["dime", "dimes"], ["penny", "pennies"]],
};
export const pieceName = (i, n, isMoney = false) => PIECE_NAMES[isMoney ? "money" : "dec"][i][n === 1 ? 0 : 1];
export const piecesOf = (h) => [Math.floor(h / 100), Math.floor(h / 10) % 10, h % 10];
export const piecesValue = (c) => c[0] * 100 + c[1] * 10 + c[2];
/** [3, 6, 0] → "3 wholes and 6 tenths" */
export function describePieces(c, isMoney = false) {
  const parts = c.map((n, i) => (n ? `${n} ${pieceName(i, n, isMoney)}` : "")).filter(Boolean);
  if (!parts.length) return `0 ${pieceName(0, 0, isMoney)}`;
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.slice(-1)[0]}`;
}
/** Trade 10 small pieces for 1 bigger one, one trade per step, smallest pieces first. */
export function tradeUpSteps(c) {
  const steps = [];
  let cur = [...c];
  for (let i = 2; i > 0; i--) {
    while (cur[i] >= 10) { cur = [...cur]; cur[i] -= 10; cur[i - 1] += 1; steps.push({ type: "trade-up", from: i, counts: cur }); }
  }
  return steps;
}
export const doubleSteps = (c) => { const d = c.map((n) => n * 2); return [{ type: "double", counts: d }, ...tradeUpSteps(d)]; };
/** Halving: a piece that won't split evenly is traded for 10 smaller ones, then every kind splits in 2. */
export function halfSteps(c) {
  const steps = [];
  let cur = [...c];
  for (let i = 0; i < 2; i++) if (cur[i] % 2) { cur = [...cur]; cur[i] -= 1; cur[i + 1] += 10; steps.push({ type: "trade-down", from: i, counts: cur }); }
  steps.push({ type: "half", counts: cur.map((n) => n / 2) });
  return steps;
}
/** "Trade 10 tenths for 1 whole", "Trade 1 dollar for 10 dimes" */
export function tradeText(trades, isMoney = false) {
  const by = new Map();
  for (const t of trades) by.set(`${t.type}:${t.from}`, (by.get(`${t.type}:${t.from}`) || 0) + 1);
  return [...by].map(([key, k]) => {
    const [type, from] = [key.split(":")[0], Number(key.split(":")[1])];
    return type === "trade-up"
      ? `trade ${10 * k} ${pieceName(from, 10 * k, isMoney)} for ${k} ${pieceName(from - 1, k, isMoney)}`
      : `trade ${k} ${pieceName(from, k, isMoney)} for ${10 * k} ${pieceName(from + 1, 10 * k, isMoney)}`;
  }).join(", then ").replace(/^t/, "T");
}

const remText = (q, r) => (r ? `${q} R${r}` : String(q));
const remSay = (q, r) => (r ? `${q} remainder ${r}` : String(q));

// ─────────────────────────────────────────────────────────────
// Building each stage's questions
// ─────────────────────────────────────────────────────────────

const base = (s, idx, key) => ({ stageId: s.id, key, mode: s.mode, index: idx });

const BUILD = {
  "times-tens": (s, [a, b], idx, seed) => {
    const unit = b >= 100 ? 100 : 10, digit = b / unit, fact = a * digit, ans = a * b;
    const word = unit === 100 ? "hundreds" : "tens";
    return {
      ...base(s, idx, `tt-${a}x${b}`), a, b, unit, digit, fact,
      answer: fmt(ans), choices: choices3(fmt(ans), [fmt(fact), fmt(ans * 10), fmt(ans + unit)], seed + idx),
      clue: `${a} times ${digit} ${word}`,
      instruction: `What is ${a} × ${fmt(b)}? Think: ${a} × ${digit} ${word}.`,
      questionVoice: `What is ${a} times ${fmt(b)}?`,
      hint: `${a} × ${digit} = ${fact}, so ${a} × ${digit} ${word} is ${fact} ${word}: ${fmt(ans)}!`,
      spoken: `${a} times ${fmt(b)} is ${fmt(ans)}.`,
    };
  },

  area: (s, [a, b], idx, seed) => {
    const parts = placeParts(b), partials = parts.map((p) => a * p), ans = a * b;
    const digitSum = String(b).split("").reduce((x, d) => x + Number(d), 0);
    // Mistakes: adding the ones instead of multiplying them (80 + 3), 10 off, or treating the tens digit as ones (4 × 2 + 4 × 3)
    const wrongs = [fmt(partials[0] + parts.slice(1).reduce((x, p) => x + p, 0)), fmt(ans + 10), fmt(a * digitSum), fmt(ans - 10)];
    return {
      ...base(s, idx, `ar-${a}x${b}`), a, b, parts, partials,
      answer: fmt(ans), choices: choices3(fmt(ans), wrongs, seed + idx),
      clue: `${a} times ${parts.map(fmt).join(", then ")}`,
      instruction: `Split ${fmt(b)} into ${parts.map(fmt).join(" + ")}. Tap each box, then add. What is ${a} × ${fmt(b)}?`,
      questionVoice: `What is ${a} times ${fmt(b)}? Split ${fmt(b)} into ${parts.map(fmt).join(" plus ")}.`,
      hint: `${parts.map((p, i) => `${a} × ${fmt(p)} = ${fmt(partials[i])}`).join(", ")}. Add them: ${partials.map(fmt).join(" + ")} = ${fmt(ans)}!`,
      spoken: `${a} times ${fmt(b)} is ${fmt(ans)}.`,
    };
  },

  area2: (s, [a, b], idx, seed) => {
    const ra = placeParts(a), rb = placeParts(b), ans = a * b;
    const boxes = ra.flatMap((x) => rb.map((y) => ({ x, y, v: x * y })));
    const wrongs = [fmt(ra[0] * rb[0] + (ra[1] ?? 0) * (rb[1] ?? 0)), fmt(ans + 10), fmt(ans - 10), fmt(ans + 100)];
    return {
      ...base(s, idx, `a2-${a}x${b}`), a, b, rowsParts: ra, colsParts: rb, boxes,
      answer: fmt(ans), choices: choices3(fmt(ans), wrongs, seed + idx),
      clue: `four boxes: ${boxes.map((x) => `${x.x} times ${x.y}`).join(", ")}`,
      instruction: `Split ${a} into ${ra.join(" + ")} and ${b} into ${rb.join(" + ")}. Tap the 4 boxes, then add. What is ${a} × ${b}?`,
      questionVoice: `What is ${a} times ${b}? Tap the four boxes, then add.`,
      hint: `${boxes.map((x) => `${x.x} × ${x.y} = ${x.v}`).join(", ")}. Add the boxes: ${boxes.map((x) => x.v).join(" + ")} = ${fmt(ans)}!`,
      spoken: `${a} times ${b} is ${fmt(ans)}.`,
    };
  },

  remainder: (s, [total, d], idx, seed) => {
    const q = Math.floor(total / d), r = total % d;
    const ans = remText(q, r);
    const wrongs = r
      ? [remText(q, r === 1 ? 2 : r - 1), String(q + 1), remText(q - 1, r + d < 10 ? r + d : r + 1), remText(q + 1, r)]
      : [String(q + 1), remText(q, 1), String(q - 1)];
    return {
      ...base(s, idx, `rm-${total}/${d}`), total, plates: d, quotient: q, rem: r,
      answer: ans, choices: choices3(ans, wrongs, seed + idx),
      clue: `${total} shared onto ${d} plates`,
      instruction: `Deal ${total} cookies onto ${d} plates, one round at a time. What is ${total} ÷ ${d}?`,
      questionVoice: `Deal ${total} cookies onto ${d} plates. What is ${total} divided by ${d}?`,
      hint: r
        ? `Each plate gets ${q}, and ${r} ${r === 1 ? "is" : "are"} left over: ${total} ÷ ${d} is ${q} remainder ${r}, because ${d} × ${q} = ${d * q} and ${d * q} + ${r} = ${total}!`
        : `Each plate gets ${q}, with nothing left over: ${total} ÷ ${d} = ${q}!`,
      spoken: `${total} divided by ${d} is ${remSay(q, r)}.`,
    };
  },

  "remainder-story": (s, st, idx, seed) => {
    const q = Math.floor(st.total / st.size), r = st.total % st.size;
    const ans = st.kind === "up" ? q + 1 : st.kind === "down" ? q : r;
    const wrongs = st.kind === "left" ? [q, q + 1, r + 1] : st.kind === "up" ? [q, r, q + 2] : [q + 1, r, q - 1];
    const why = st.kind === "up"
      ? `${q} ${st.unit} aren't enough for the last ${r}, so they need one more: ${ans} ${st.unit}!`
      : st.kind === "down"
        ? `Only full ones count, so the leftover ${r} don't make another: ${ans} ${st.unit}!`
        : `The leftovers are the answer: ${ans} left over!`;
    return {
      ...base(s, idx, `st-${st.total}/${st.size}`), total: st.total, size: st.size, story: st.text, storyKind: st.kind, box: st.box, model: st.model,
      emoji: st.emoji, unit: st.unit, quotient: q, rem: r,
      answer: String(ans), choices: choices3(String(ans), wrongs, seed + idx),
      clue: `${st.total} divided by ${st.size}, and what to do with the leftovers`,
      instruction: st.text,
      questionVoice: st.text,
      hint: `${st.total} ÷ ${st.size} is ${q} remainder ${r}. ${why}`,
      spoken: `${st.total} divided by ${st.size} is ${q} remainder ${r}.`,
    };
  },

  "share-tens": (s, [total, d], idx, seed) => {
    const steps = shareSteps(total, d);
    const q = Math.floor(total / d), r = total % d, ans = remText(q, r);
    // The mistake of sharing each digit with no trading (72 ÷ 3 → 2 tens and 0 ones)
    const noTrade = Number([...String(total)].map((x) => Math.floor(Number(x) / d)).join(""));
    const wrongs = r ? [remText(q, r === 1 ? 2 : r - 1), String(q), remText(q + 1, r)] : [String(noTrade), String(q + 10), String(q - 1), String(q + 1)];
    return {
      ...base(s, idx, `sh-${total}/${d}`), total, plates: d, steps, quotient: q, rem: r,
      answer: ans, choices: choices3(ans, wrongs.filter((w) => w !== "0"), seed + idx),
      clue: `share the ${steps[0].name} first, then trade and share the rest`,
      instruction: `Share ${total} onto ${d} plates: the ${steps[0].name} first, then ${steps.length > 2 ? "the tens, then " : ""}the ones. What is ${total} ÷ ${d}?`,
      questionVoice: `What is ${total} divided by ${d}? Share the ${steps[0].name} first.`,
      hint: `${steps.map((x, i) => shareLine(x, i === steps.length - 1)).join(" ")} So ${total} ÷ ${d} is ${remSay(q, r)}!`,
      spoken: `${total} divided by ${d} is ${remSay(q, r)}.`,
      tapWhat: "Tap the green button to share the big pieces first, then trade and share the rest!",
      tryHint: "Not quite! Use the green button to share the pieces, then count one plate!",
    };
  },

  factors: (s, f, idx, seed) => {
    const pairs = factorPairs(f.n);
    if (f.type === "pair") {
      const ans = `${f.a} × ${f.b}`;
      const fakes = [[f.a, f.b + 1], [f.a + 1, f.b], [f.a - 1, f.b + 1], [f.a + 1, f.b - 1]]
        .filter(([x, y]) => x > 1 && x * y !== f.n).map(([x, y]) => `${x} × ${y}`);
      return {
        ...base(s, idx, `fp-${f.n}`), type: "pair", n: f.n, pairs,
        answer: ans, choices: choices3(ans, fakes, seed + idx),
        clue: `which two numbers multiply to make ${f.n}`,
        instruction: `Which is a factor pair of ${f.n}? Build rectangles of ${f.n} beads to check!`,
        questionVoice: `Which is a factor pair of ${f.n}?`,
        hint: `${f.a} rows of ${f.b} make ${f.n}, so ${f.a} × ${f.b} = ${f.n}!`,
        spoken: `${f.a} times ${f.b} is ${f.n}.`,
      };
    }
    if (f.type === "prime") {
      const prime = isPrime(f.n), ans = prime ? "Prime" : "Composite";
      const other = pairs.find(([x]) => x > 1);
      return {
        ...base(s, idx, `pr-${f.n}`), type: "prime", n: f.n, pairs,
        answer: ans, choices: shuffle(["Prime", "Composite"], seed + idx),
        clue: `how many rectangles ${f.n} beads can make`,
        instruction: `Is ${f.n} prime or composite? Try making rectangles of ${f.n} beads!`,
        questionVoice: `Is ${f.n} prime, or composite?`,
        hint: prime
          ? `${f.n} beads only make 1 row of ${f.n}, so ${f.n} is prime!`
          : `${f.n} beads make ${other[0]} rows of ${other[1]}, so ${f.n} is composite!`,
        spoken: `${f.n} is ${ans.toLowerCase()}.`,
      };
    }
    const count = pairs.length;
    return {
      ...base(s, idx, `fc-${f.n}`), type: "count", n: f.n, pairs,
      answer: String(count), choices: choices3(String(count), [count + 1, count - 1, count + 2].filter((x) => x > 0), seed + idx),
      clue: `every rectangle ${f.n} beads can make`,
      instruction: `How many factor pairs does ${f.n} have? Try every number of rows!`,
      questionVoice: `How many factor pairs does ${f.n} have?`,
      hint: `${f.n} has ${count} factor pair${count === 1 ? "" : "s"}: ${pairs.map(([x, y]) => `${x} × ${y}`).join(", ")}!`,
      spoken: `${f.n} has ${count} factor pair${count === 1 ? "" : "s"}.`,
    };
  },

  "order-ops": (s, expr, idx, seed) => {
    const toks = tokens(expr), steps = solveSteps(toks), ans = steps[steps.length - 1].value;
    const wrongs = [leftToRight(toks), ...allOrders(toks).filter((v) => v !== ans), ans + 2, ans + 1].map(String);
    const shown = showExpr(toks);
    return {
      ...base(s, idx, `oo-${expr}`), toks, steps, expr: shown,
      answer: String(ans), choices: choices3(String(ans), wrongs, seed + idx),
      clue: steps[0].inParens ? "the parentheses first" : `the ${steps[0].op} first`,
      instruction: `Solve ${shown}. Tap the part that goes first!`,
      say: `Solve ${sayExpr(toks)}. Tap the part that goes first!`,
      questionVoice: `Solve ${sayExpr(toks)}.`,
      hint: `${steps.map((x, i) => `${i === 0 ? "First" : i === steps.length - 1 ? "last" : "then"} ${x.a} ${x.op} ${x.b} = ${x.value}`).join(", ")}. So ${shown} = ${ans}!`,
      hintSay: `${steps.map((x, i) => `${i === 0 ? "First" : i === steps.length - 1 ? "Last" : "Then"}, ${sayExpr([x.a, x.op, x.b])} is ${x.value}`).join(". ")}. The answer is ${ans}!`,
      spoken: `${sayExpr(toks)} equals ${ans}.`,
      tapWhat: "Tap the sign that goes first: parentheses, then times and divide, then plus and minus!",
      tryHint: "Not quite! Tap the signs in order on the board, then solve the last step!",
    };
  },

  "expr-words": (s, w, idx, seed) => {
    if (w.compare) {
      const [, big, small] = w.words.match(/^How does (.*) compare to (.*)\?$/);
      const words = `How does ${showExpr(tokens(big))} compare to ${showExpr(tokens(small))}?`;
      const say = `How does ${sayExpr(tokens(big))}, compare to ${sayExpr(tokens(small))}?`;
      return {
        ...base(s, idx, `ew-${w.words}`), words, keys: w.keys, compare: true, big: showExpr(tokens(big)), small: showExpr(tokens(small)),
        answer: w.right, choices: shuffle([w.right, ...w.wrong], seed + idx),
        clue: "what the number outside the parentheses does",
        instruction: `${words} No need to solve it!`,
        say: `${say} No need to solve it!`,
        questionVoice: say,
        hint: `${w.why} It's ${w.right}!`,
        hintSay: `${w.whySay} It's ${w.right}!`,
        spoken: `It's ${w.right}.`,
        tapWhat: "Tap the number outside the parentheses to see what it does!",
        tryHint: "Not quite! Tap the number outside the parentheses, and try again!",
      };
    }
    const right = showExpr(tokens(w.right));
    return {
      ...base(s, idx, `ew-${w.words}`), words: w.words, keys: w.keys, compare: false,
      answer: right, choices: shuffle([right, ...w.wrong.map((x) => showExpr(tokens(x)))], seed + idx),
      clue: `the key words: ${w.keys.join(", ")}`,
      instruction: `Which expression matches? "${w.words}"`,
      say: `Which expression matches? ${w.words}`,
      questionVoice: `Which expression matches: ${w.words}`,
      hint: `"${w.words}" is ${right}. ${right.includes("(") ? "The part that happens first goes in parentheses!" : "Times and divide go first anyway, so no parentheses are needed!"}`,
      hintSay: `It's ${sayExpr(tokens(w.right))}!`,
      answerSay: sayExpr(tokens(w.right)),
      spoken: `${w.words} It's ${sayExpr(tokens(w.right))}.`,
      tapWhat: "Tap the colored words to see what they mean!",
      tryHint: "Not quite! Tap the colored words to see what they mean, and try again!",
    };
  },

  pow10: (s, [x, op, p], idx, seed) => {
    if (op === "^") {
      // 10^2 = 100, 4 × 10^3 = 4,000
      const ans = fmt(Number(x) * 10 ** p), lead = x === "1" ? "" : `${x} × `;
      const sup = p === 2 ? "²" : "³";
      return {
        ...base(s, idx, `pw-${x}^${p}`), start: x, slides: p, dir: 1, power: p, exponent: true, exprText: `${lead}10${sup}`,
        answer: ans, choices: choices3(ans, [fmt(Number(x) * 10 * p), fmt(Number(x) * 10 ** (p + 1)), fmt(Number(x) * 10 ** (p - 1))], seed + idx),
        clue: `10 multiplied by itself ${p} times`,
        instruction: `What is ${lead}10${sup}? The little ${p} means ${Array(p).fill("10").join(" × ")}.`,
        say: `What is ${x === "1" ? "" : `${x} times `}10 to the ${p === 2 ? "second" : "third"} power? The little ${p} means ${Array(p).fill("10").join(" times ")}.`,
        questionVoice: `What is ${x === "1" ? "" : `${x} times `}10 to the ${p === 2 ? "second" : "third"} power?`,
        hint: `10${sup} is ${Array(p).fill("10").join(" × ")}, which is ${fmt(10 ** p)}. ${x === "1" ? "" : `${x} × ${fmt(10 ** p)} is ${ans}. `}Slide the digits ${p} places!`,
        hintSay: `10 to the ${p === 2 ? "second" : "third"} power is ${fmt(10 ** p)}. ${x === "1" ? "" : `${x} times ${fmt(10 ** p)} is ${ans}.`}`,
        spoken: `${x === "1" ? "" : `${x} times `}10 to the ${p === 2 ? "second" : "third"} power is ${ans}.`,
      };
    }
    const places = String(p).length - 1, dir = op === "×" ? 1 : -1;
    const ans = shiftPoint(x, dir * places), xs = shiftPoint(x, 0);
    // Wrong ways: sliding the other way, or one place too far or too short
    const wrongs = [shiftPoint(x, -dir * places), shiftPoint(x, dir * (places + 1)), shiftPoint(x, dir * (places - 1))];
    return {
      ...base(s, idx, `pw-${x}${op}${p}`), start: xs, slides: places, dir, power: p,
      answer: ans, choices: choices3(ans, wrongs.filter((w) => w !== xs), seed + idx),
      clue: `slide every digit ${places} place${places === 1 ? "" : "s"} ${dir > 0 ? "bigger" : "smaller"}`,
      instruction: `What is ${xs} ${op} ${fmt(p)}? Slide the digits ${places} place${places === 1 ? "" : "s"} ${dir > 0 ? "to the left" : "to the right"}!`,
      questionVoice: `What is ${xs} ${op === "×" ? "times" : "divided by"} ${fmt(p)}?`,
      hint: `${op === "×" ? "Times" : "Divided by"} ${fmt(p)} slides every digit ${places} place${places === 1 ? "" : "s"} ${dir > 0 ? "bigger" : "smaller"}: ${xs} ${op} ${fmt(p)} is ${ans}!`,
      spoken: `${xs} ${op === "×" ? "times" : "divided by"} ${fmt(p)} is ${ans}.`,
    };
  },

  stacked: (s, [a, b], idx, seed) => {
    const ones = b % 10, tens = b - ones, p1 = a * ones, p2 = a * tens, ans = a * b;
    return {
      ...base(s, idx, `sk-${a}x${b}`), a, b, ones, tens, p1, p2,
      answer: fmt(ans), choices: choices3(fmt(ans), [fmt(p1 + p2 / 10), fmt(ans + 100), fmt(ans - 100), fmt(ans + 10)], seed + idx),
      clue: `${a} times ${ones}, then ${a} times ${tens}`,
      instruction: `Stack it up! Multiply ${a} by ${ones}, then by ${tens}, then add the two rows. What is ${a} × ${b}?`,
      questionVoice: `What is ${a} times ${b}? Multiply by the ones, then by the tens.`,
      hint: `${a} × ${ones} = ${fmt(p1)} and ${a} × ${tens} = ${fmt(p2)}. Add the rows: ${fmt(p1)} + ${fmt(p2)} = ${fmt(ans)}!`,
      spoken: `${a} times ${b} is ${fmt(ans)}.`,
    };
  },

  div2: (s, [total, d], idx, seed) => {
    const steps = chunkSteps(total, d), q = Math.floor(total / d), r = total % d, ans = remText(q, r);
    const wrongs = r ? [remText(q - 1, r + d), String(q), remText(q + 1, r), remText(q, r + 1 < d ? r + 1 : r - 1)] : [String(q + 1), String(q - 1), String(q + 10)];
    return {
      ...base(s, idx, `d2-${total}/${d}`), total, d, steps, quotient: q, rem: r,
      answer: ans, choices: choices3(ans, wrongs.filter((w) => !/R(\d+)/.test(w) || Number(w.split("R")[1]) < d), seed + idx),
      clue: `big groups of ${d}, like 10 groups of ${d}`,
      instruction: `What is ${fmt(total)} ÷ ${d}? Take away big groups of ${d}, then add up the groups.`,
      questionVoice: `What is ${fmt(total)} divided by ${d}?`,
      hint: `${steps.map((x) => `${x.groups} × ${d} = ${fmt(x.take)}`).join(", ")}. That's ${steps.map((x) => x.groups).join(" + ")} = ${q} groups${r ? `, with ${r} left over` : ""}: ${remSay(q, r)}!`,
      spoken: `${fmt(total)} divided by ${d} is ${remSay(q, r)}.`,
    };
  },

  "dec-double": (s, [kind, raw], idx, seed) => {
    const isMoney = raw.startsWith("$"), h = toH(raw.replace("$", ""));
    const out = kind === "double" ? h * 2 : h / 2;
    const show = (v) => (isMoney ? money(v) : fromH(v));
    const ans = show(out), start = show(h);
    const c = piecesOf(h), steps = kind === "double" ? doubleSteps(c) : halfSteps(c);
    const said = (cc) => describePieces(cc, isMoney);
    // Mistakes: no trading (3.6 doubled as 6.12, half of 7.4 as 3.2), the start number, or a tenth off
    let noTrade = null;
    if (!isMoney && kind === "double" && c[2] === 0 && c[1] * 2 >= 10 && c[1] * 2 !== 10) noTrade = `${c[0] * 2}.${c[1] * 2}`;
    if (!isMoney && kind === "half" && c[0] % 2 && c[2] === 0 && c[1] % 2 === 0) noTrade = c[1] ? `${Math.floor(c[0] / 2)}.${c[1] / 2}` : String(Math.floor(c[0] / 2));
    const wrongs = [noTrade, show(out + 10), show(out - 10), show(kind === "double" ? h : h * 2), show(out + 100)];
    const trades = steps.filter((x) => x.type !== "double" && x.type !== "half");
    const hint = kind === "double"
      ? `${said(c)}, doubled, is ${said(steps[0].counts)}.${trades.length ? ` ${tradeText(trades, isMoney)}.` : ""} Double ${start} is ${ans}!`
      : `${trades.length ? `${tradeText(trades, isMoney)} to make ${said(trades.slice(-1)[0].counts)}. ` : ""}Half of each is ${said(steps.slice(-1)[0].counts)}. Half of ${start} is ${ans}!`;
    return {
      ...base(s, idx, `dd-${kind}-${raw}`), op: kind, value: start, hundredths: h, result: out, money: isMoney, pieces: c, steps,
      answer: ans, choices: choices3(ans, wrongs.filter((w) => w && w !== ans && !w.includes("-")), seed + idx),
      clue: kind === "double" ? `${start} plus ${start}` : `${start} split into 2 equal parts`,
      instruction: kind === "double" ? `Double ${start}! What is ${start} + ${start}?` : `What is half of ${start}? Split it into 2 equal parts.`,
      questionVoice: kind === "double" ? `What is double ${start}?` : `What is half of ${start}?`,
      hint,
      spoken: kind === "double" ? `Double ${start} is ${ans}.` : `Half of ${start} is ${ans}.`,
      tapWhat: kind === "double" ? "Tap the mirror to double the pieces, then trade 10 small pieces for 1 big one!" : "Tap the green button to trade and split the pieces into 2 equal parts!",
      tryHint: "Not quite! Use the green button on the board, then count one side!",
    };
  },

  "dec-times": (s, [n, raw], idx, seed) => {
    const h = toH(raw), out = n * h, ans = fromH(out);
    const c = piecesOf(h), total = c.map((x) => x * n), trades = tradeUpSteps(total);
    const tenths = h % 10 === 0;
    const wrongs = tenths ? [String(out / 10), fromH(out / 10), fromH(out + 10), fromH(out - 10)] : [String(out), fromH(out * 10), fromH(out + h)];
    return {
      ...base(s, idx, `dt-${n}x${raw}`), n, value: raw, hundredths: h, result: out, pieces: c, total, steps: trades,
      answer: ans, choices: choices3(ans, wrongs.filter((w) => w !== "0" && w !== ans), seed + idx),
      clue: `${n} groups of ${raw}`,
      instruction: `${n} groups of ${raw}. What is ${n} × ${raw}?`,
      questionVoice: `${n} groups of ${raw}. What is ${n} times ${raw}?`,
      hint: `${raw} is ${describePieces(c)}. ${n} groups make ${describePieces(total)}.${trades.length ? ` ${tradeText(trades)}.` : ""} So ${n} × ${raw} is ${ans}!`,
      spoken: `${n} times ${raw} is ${ans}.`,
      tapWhat: "Tap each group to count its pieces, then trade 10 small pieces for 1 big one!",
      tryHint: "Not quite! Tap each group to count the pieces, then trade 10 for 1!",
    };
  },
};

const BANKS = {
  "g4-times-tens": TIMES_TENS, "g4-meet-area": AREA_TENS, "g4-area-hundreds": AREA_HUNDREDS, "g4-area-two": AREA_TWO,
  "g4-meet-remainders": REMAINDERS, "g4-leftover-stories": STORIES, "g4-share-tens": SHARE_TENS, "g4-factor-pairs": FACTORS,
  "g5-meet-order": ORDER_OPS, "g5-words-to-math": WORDS, "g5-powers-of-ten": POW10, "g5-meet-stacked": STACKED,
  "g5-two-digit-divisors": DIV2, "g5-decimal-doubles": DEC_DOUBLES, "g5-tenths-groups": DEC_TIMES,
};

/** Every question a stage can ask (for tests and the Watch page). */
export function allUpperQuestions(s, seed = 1) {
  const bank = BANKS[s.id];
  return bank ? bank.map((item, i) => BUILD[s.mode](s, item, i, seed)) : [];
}

// What the Hint button and a first wrong answer say, for boards that don't set their own.
const HELP = {
  "times-tens": ["Tap each group to count the tens or hundreds!", "Not quite! Tap each group to count, then think: how much is that many tens?"],
  area: ["Tap each box of the rectangle to multiply it, then add the boxes!", "Not quite! Tap every box, then add them all up!"],
  area2: ["Tap each of the 4 boxes to multiply it, then add the boxes!", "Not quite! Tap all 4 boxes, then add them all up!"],
  remainder: ["Tap Deal a round until there aren't enough for every plate!", "Not quite! Deal the rounds, then count one plate and the leftovers!"],
  "remainder-story": ["Tap the button to fill them up, then look at the leftovers!",
    "Not quite! Think about the leftovers: do they need one more, get left out, or are they the answer?"],
  factors: ["Tap a number of rows to build a rectangle!", "Not quite! Try building rectangles with different numbers of rows!"],
  pow10: ["Tap Slide to move every digit on the chart!", "Not quite! Slide the digits on the chart, then read the number!"],
  stacked: ["Tap each row to multiply, then add the two rows!", "Not quite! Tap both rows, then add them!"],
  div2: ["Tap the button to take away big groups, then add up the groups!", "Not quite! Take away the groups, then add up how many groups you took!"],
};

/** 5 questions for a grade 4 or 5 stage (not the mixes: doubles.js mixes them), rotating away from recently seen ones. */
export function makeUpperRaw(s, seed = 1, avoidKeys = []) {
  const all = allUpperQuestions(s, seed);
  return rotate(all, seed, avoidKeys, (q) => q.key).map((q, i) => ({
    ...q,
    index: i,
    tapWhat: q.tapWhat || HELP[q.mode]?.[0],
    tryHint: q.tryHint || HELP[q.mode]?.[1],
    answerSay: q.answerSay || String(q.answer).replace(/ R(\d+)$/, " remainder $1"),
  }));
}

// ─────────────────────────────────────────────────────────────
// "How It Works" cards before the first question
// ─────────────────────────────────────────────────────────────

export function upperIntro(s) {
  const block = (html, focus = false) => `<div class="math-block${focus ? " onboarding-focus" : ""}"><span>${html}</span></div>`;
  const row = (...parts) => `<div class="onboarding-example-row">${parts.join("")}</div>`;
  const arrow = (t = "➜") => `<span class="onboarding-arrow">${t}</span>`;
  const op = (t) => `<span class="math-op">${t}</span>`;
  const cap = (html) => `<div class="onboarding-caption">${html}</div>`;
  switch (s.id) {
    case "g4-times-tens":
      return { voice: "Welcome to Times Tens and Hundreds! 40 is 4 tens. So 3 times 40 is 3 times 4 tens, which is 12 tens. And 12 tens is 120!",
        rule: "Multiply the small fact, then keep the <b>tens</b> or <b>hundreds</b>: 3 × 4 tens = 12 tens.",
        exampleHtml: row(block("3 × 4 = 12"), arrow(), block("3 × 40 = 120", true)) + cap("3 × 4 <b>tens</b> = 12 <b>tens</b> = <b>120</b>!"),
        exampleExplain: "3 groups of 4 golden ten-bars is 12 ten-bars, and 12 tens is 120." };
    case "g4-meet-area":
      return { voice: "Meet the Area Model! A big multiplication is a rectangle. To find 4 times 23, split 23 into 20 and 3. Now there are two small boxes: 4 times 20 is 80, and 4 times 3 is 12. Add the boxes: 80 plus 12 is 92!",
        rule: "Split the big number into <b>tens and ones</b>. Multiply each box, then <b>add</b> the boxes.",
        exampleHtml: row(block("4 × 20 = 80"), op("+"), block("4 × 3 = 12"), op("="), block("92", true)) + cap("<b>4 × 23</b>: 80 + 12 = <b>92</b>!"),
        exampleExplain: "Split 23 into 20 and 3. 4 times 20 is 80, 4 times 3 is 12, and 80 plus 12 is 92." };
    case "g4-area-hundreds":
      return { voice: "Bigger numbers just get more boxes! For 3 times 214, split 214 into 200, 10 and 4. 3 times 200 is 600, 3 times 10 is 30, and 3 times 4 is 12. Add them up: 642! A 4-digit number gets a thousands box too: 2 times 1,234 is 2,000 plus 400 plus 60 plus 8.",
        rule: "One box for each place: <b>hundreds, tens and ones</b>, and <b>thousands</b> for a 4-digit number. Multiply each, then add.",
        exampleHtml: row(block("600"), op("+"), block("30"), op("+"), block("12"), op("="), block("642", true)) + cap("<b>3 × 214</b> = 3 × 200 + 3 × 10 + 3 × 4 = <b>642</b>!") + cap("<b>2 × 1,234</b>: 2 × 1,000 + 2 × 200 + 2 × 30 + 2 × 4 = <b>2,468</b>"),
        exampleExplain: "Split 214 into 200, 10 and 4. Multiply each box by 3, then add: 600, 30 and 12 make 642." };
    case "g4-area-two":
      return { voice: "Two-digit times two-digit makes four boxes, like a chocolate bar! For 12 times 14, split 12 into 10 and 2, and 14 into 10 and 4. The boxes are 100, 40, 20 and 8. Add them: 168!",
        rule: "Split <b>both</b> numbers. Four boxes, four small facts, then add all four.",
        exampleHtml: row(block("100"), op("+"), block("40"), op("+"), block("20"), op("+"), block("8"), op("="), block("168", true)) + cap("<b>12 × 14</b>: 10 × 10, 10 × 4, 2 × 10, 2 × 4."),
        exampleExplain: "10 times 10 is 100, 10 times 4 is 40, 2 times 10 is 20, and 2 times 4 is 8. All together, 168." };
    case "g4-meet-remainders":
      return { voice: "Meet Remainders! Sometimes things don't share out evenly. Deal 14 cookies onto 4 plates, one round at a time. Each plate gets 3, and 2 cookies are left over. We say 14 divided by 4 is 3, remainder 2!",
        rule: "Deal in rounds. When there aren't enough for another round, the extras are the <b>remainder</b> (R).",
        exampleHtml: row(block("14 ÷ 4"), arrow(), block("3 each"), op("+"), block("2 left over")) + row(block("3 R2", true)) + cap("4 × 3 = 12, and 12 + 2 = 14."),
        exampleExplain: "Each plate gets 3 cookies, and 2 are left over. 14 divided by 4 is 3 remainder 2." };
    case "g4-leftover-stories":
      return { voice: "What about the leftovers? In a story, you have to decide! If 26 children ride in vans of 8, 3 vans hold 24, but 2 children still need a ride, so you need 4 vans. Sometimes leftovers need one more, sometimes they don't count, and sometimes they are the answer!",
        rule: "Divide, then ask: do the leftovers need <b>one more</b>, get <b>left out</b>, or <b>are they the answer</b>?",
        exampleHtml: row(block("26 ÷ 8 = 3 R2"), arrow(), block("4 vans", true)) + cap("The last 2 children need a van too!"),
        exampleExplain: "26 divided by 8 is 3 remainder 2. The 2 leftover children still need a ride, so 4 vans." };
    case "g4-share-tens":
      return { voice: "Share the tens, then the ones! For 72 divided by 3, share the 7 tens onto 3 plates: 2 tens each, and 1 ten is left. Trade that ten for 10 ones, so now there are 12 ones. Share them: 4 each. Each plate has 2 tens and 4 ones, which is 24!",
        rule: "Share the <b>biggest</b> pieces first. Trade a leftover ten for <b>10 ones</b>, then keep sharing.",
        exampleHtml: row(block("7 tens ÷ 3 = 2 each, 1 left"), arrow("trade"), block("12 ones ÷ 3 = 4 each")) + row(block("72 ÷ 3 = 24", true)),
        exampleExplain: "7 tens share as 2 tens each with 1 ten left. Trade it for 10 ones, so 12 ones share as 4 each. That's 24." };
    case "g4-factor-pairs":
      return { voice: "Factor pairs and primes! 12 beads can make 1 row of 12, 2 rows of 6, or 3 rows of 4. Those are the factor pairs of 12. A prime number, like 7, can only make one rectangle: 1 row of 7! A number that makes more than one rectangle, like 12, is composite.",
        rule: "A <b>factor pair</b> makes a full rectangle. A <b>prime</b> number makes only 1 rectangle: 1 row. A number with <b>more than one</b> rectangle is <b>composite</b>.",
        exampleHtml: row(block("1 × 12"), block("2 × 6"), block("3 × 4", true)) + cap("12 makes 3 rectangles, so it is <b>composite</b>. 7 makes only 1 × 7, so 7 is <b>prime</b>."),
        exampleExplain: "12 makes 1 by 12, 2 by 6 and 3 by 4, so 12 is composite. 7 only makes 1 by 7, so 7 is prime." };
    case "g5-meet-order":
      return { voice: "Meet Order of Operations! Math has an order, so everyone gets the same answer. First, anything in parentheses. Then times and divide, from left to right. Last, plus and minus. So 3 plus 5 times 2 is 3 plus 10, which is 13. But with parentheses around 3 plus 5, it's 8 times 2, which is 16!",
        rule: "1. <b>( )</b> parentheses &nbsp;2. <b>× ÷</b> left to right &nbsp;3. <b>+ −</b> left to right",
        exampleHtml: row(block("3 + 5 × 2"), arrow(), block("3 + 10 = 13", true)) + row(block("(3 + 5) × 2"), arrow(), block("8 × 2 = 16", true)),
        exampleExplain: "Times comes before plus, so 3 plus 5 times 2 is 13. Parentheses come first, so open parentheses 3 plus 5 close parentheses times 2 is 16." };
    case "g5-words-to-math":
      return { voice: "Words to Expressions! Sum means add, difference means subtract, product means multiply, twice or double means times 2, and half means divided by 2. When something happens first, put it in parentheses. Add 8 and 7, then multiply by 2, is open parentheses 8 plus 7 close parentheses times 2! Sometimes you only compare, with no need to solve. 3 times open parentheses 18 plus 7 close parentheses is 3 times as big as 18 plus 7. And divided by 2 is half as big.",
        rule: "<b>sum</b> + &nbsp; <b>difference</b> − &nbsp; <b>product</b> × &nbsp; <b>twice</b> × 2 &nbsp; <b>half</b> ÷ 2. What comes first goes in <b>( )</b>. To compare, no need to solve: × 3 is <b>3 times as big</b>, ÷ 2 is <b>half as big</b>.",
        exampleHtml: row(block("Add 8 and 7, then multiply by 2"), arrow(), block("(8 + 7) × 2", true)) + row(block("3 × (18 + 7)"), arrow(), block("3 times as big as 18 + 7", true)),
        exampleExplain: "Adding comes first, so 8 plus 7 goes in parentheses, then times 2." };
    case "g5-powers-of-ten":
      return { voice: "Slide the digits! When you multiply by 10, every digit slides one place bigger, to the left. Times 100 slides 2 places, and times 1,000 slides 3. Dividing slides the other way. So 4.5 times 10 is 45, and 35 divided by 100 is 0.35!",
        rule: "<b>× 10</b> slides digits 1 place left. <b>× 100</b>: 2 places. <b>÷</b> slides them right. 10² = 10 × 10.",
        exampleHtml: row(block("4.5 × 10"), arrow(), block("45", true)) + row(block("35 ÷ 100"), arrow(), block("0.35", true)),
        exampleExplain: "Times 10 slides the 4 and the 5 one place bigger, so 4.5 becomes 45. Divided by 100 slides 35 two places smaller, to 0.35." };
    case "g5-meet-stacked":
      return { voice: "Meet the Stacked Way! It's the area model, stacked up. For 23 times 45, first multiply 23 by the 5 ones: 115. Then multiply 23 by the 4 tens, which is 40: 920. Add the two rows: 115 plus 920 is 1,035!",
        rule: "Row 1: times the <b>ones</b>. Row 2: times the <b>tens</b> (it ends in 0). Then <b>add</b> the rows.",
        exampleHtml: row(block("23 × 5 = 115"), op("+"), block("23 × 40 = 920"), op("="), block("1,035", true)),
        exampleExplain: "23 times 5 is 115. 23 times 40 is 920. Add the two rows to get 1,035." };
    case "g5-two-digit-divisors":
      return { voice: "Dividing by two-digit numbers! For 156 divided by 12, take away big, easy groups of 12. 10 groups of 12 is 120, which leaves 36. 3 groups of 12 is 36, which leaves nothing. 10 groups plus 3 groups is 13!",
        rule: "Take away <b>big easy groups</b> (10 × 12 = 120) until nothing is left. Then <b>add the groups</b>.",
        exampleHtml: row(block("156 − 120 = 36"), arrow(), block("36 − 36 = 0")) + row(block("10 + 3 = 13", true)),
        exampleExplain: "10 groups of 12 is 120, and 3 groups of 12 is 36. 10 plus 3 is 13 groups." };
    case "g5-decimal-doubles":
      return { voice: "Decimal Doubles and Halves! Double 2.4 is 2 plus 2 wholes, and 4 plus 4 tenths: 4.8. When you get 10 tenths, trade them for 1 whole! Double 3.6 is 6 wholes and 12 tenths, which is 7.2! Hundredths work the same way: 1.25 plus 1.25 is 2.50. With money, the pieces are dollars, dimes and pennies. To halve an odd number like 9, trade 1 whole for 10 tenths: half of 9 is 4.5.",
        rule: "Double the <b>wholes</b>, double the <b>tenths</b>. <b>10 tenths</b> trade for 1 whole! <b>Hundredths</b> work the same: 1.25 + 1.25 = 2.50. Money: <b>dollars, dimes</b> (tenths) and <b>pennies</b> (hundredths). To halve 9, trade 1 whole for 10 tenths: 4.5.",
        exampleHtml: row(block("3.6 + 3.6"), arrow(), block("6 + 12 tenths"), arrow(), block("7.2", true)),
        exampleExplain: "3 plus 3 is 6 wholes, and 6 plus 6 is 12 tenths. Trade 10 tenths for 1 whole: 7.2." };
    case "g5-tenths-groups":
      return { voice: "Groups of Tenths! 4 times 0.3 means 4 groups of 3 tenths. That's 12 tenths, and 12 tenths is 1 whole and 2 tenths: 1.2!",
        rule: "Count the <b>tenths</b> in all the groups. Every <b>10 tenths</b> make 1 whole.",
        exampleHtml: row(block("4 × 0.3"), arrow(), block("12 tenths"), arrow(), block("1.2", true)),
        exampleExplain: "4 groups of 3 tenths is 12 tenths, and 12 tenths is 1.2." };
    default:
      return { voice: `Welcome to ${s.title}! ${s.blurb} Let's solve 5 challenges!`, rule: s.blurb, exampleHtml: "" };
  }
}
