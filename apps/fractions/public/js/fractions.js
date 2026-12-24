// Fraction Feast: levels, question generator and fraction words. Pure (no DOM), tested in Node.
//
// Grade 1: fair shares, halves and fourths of a shape (CCSS 1.G.3)
// Grade 2: halves, thirds, fourths; shade a fraction (2.G.3)
// Grade 3: name a fraction, the number line, equal fractions, comparing (3.NF.1–3)
// Grade 4: equal fractions, comparing, adding, mixed numbers, whole × fraction, decimals (4.NF)
// Grade 5: unlike denominators, division, fraction × fraction, fraction of a number, percent (5.NF)
// Every stage has 8 questions that get harder, and mixes multiple choice with build-it, number-line and type-it questions.

import { make45 } from "./fractions45.js";
import {
  NUM, partName, numWord, cap, fractionWords, mixedWords, fracKey, parseFrac, sameValue, gcd, lcm, reduce,
  seeded, pick, int, shuffle, choicesOf,
} from "./words.js";

export { NUM, partName, fractionWords, mixedWords, fracKey, parseFrac, sameValue, seeded, gcd, lcm, reduce };

export const GRADES = [
  { n: 1, title: "Fair Shares", emoji: "🐣", blurb: "Equal parts, halves and fourths." },
  { n: 2, title: "Halves, Thirds & Fourths", emoji: "🦊", blurb: "Name the parts and shade them." },
  { n: 3, title: "Fractions as Numbers", emoji: "🦉", blurb: "Meet sixths and eighths, name fractions, place them on a line, compare them." },
  { n: 4, title: "Fraction Math", emoji: "🦅", blurb: "Equal fractions, comparing, adding, mixed numbers, times a whole number, decimals." },
  { n: 5, title: "Fraction Power", emoji: "🦁", blurb: "Unlike denominators, sharing, fractions times fractions, fractions of a number, percent." },
];

const S = (id, grade, type, title, emoji, extra = {}) => ({ id, grade, type, title, emoji, ...extra });

export const STAGES = [
  S("g1-fair", 1, "fair", "Fair Shares?", "🍕", { dens: [2, 3, 4], hardDens: [4, 5],
    kinds: ["yn", "yn", "yn", "split", "pickfair", "yn", "pickfairNeg", "split"] }),
  S("g1-halves-fourths", 1, "shade", "Halves & Fourths", "🥧", { dens: [2, 4], unit: true,
    kinds: ["shadeUnit", "shadeUnit", "pickfrac", "split", "shadeTwo", "pickfracNeg", "shadeThreeFourths", "pickfrac"] }),
  S("g1-review", 1, "review", "Grade 1 Mix-Up", "🎈", { bridge: true, pool: ["g1-fair", "g1-halves-fourths"] }),
  S("g2-parts", 2, "parts", "How Many Parts?", "🍞", { dens: [2, 3, 4],
    kinds: ["parts", "parts", "parts", "pickparts", "split", "parts", "pickpartsNeg", "split"] }),
  S("g2-shade", 2, "shade", "Shade It!", "🎨", { dens: [2, 3, 4],
    kinds: ["shade", "shade", "numden", "pickfrac", "shade", "numden", "pickfracNeg", "shade"] }),
  S("g2-review", 2, "review", "Grade 2 Mix-Up", "🎈", { bridge: true, pool: ["g1-halves-fourths", "g2-parts", "g2-shade"] }),
  S("g3-meet", 3, "meet", "Meet Sixths & Eighths", "🍰", { dens: [6, 8], bridge: true, intro: true,
    kinds: ["parts6", "name6", "shade6", "split", "numden", "shade6hard", "pickfrac", "name6hard"] }),
  S("g3-name", 3, "name", "Name the Fraction", "🔢", { dens: [2, 3, 4, 6, 8],
    kinds: ["name", "name", "numden", "pickfrac", "name", "numden", "pickfracNeg", "name"] }),
  S("g3-line", 3, "line", "Number Line", "📏", { dens: [2, 3, 4, 6, 8],
    kinds: ["line", "line", "readline", "place", "place", "readline", "placeFree", "placeFree"] }),
  S("g3-equal", 3, "equal", "Equal Fractions", "🟰", {
    kinds: ["equal", "equal", "buildeq", "notequal", "equalHard", "buildeq", "notequal", "equalHard"] }),
  S("g3-whole", 3, "g3", "Meet a Whole as a Fraction", "🍩", { make: "whole", bridge: true, intro: true }),
  S("g3-compare", 3, "compare", "Bigger or Smaller?", "⚖️", {
    kinds: ["compare0", "compare1", "compare2", "order", "compare0", "order", "compareWhole", "compare1"] }),
  S("g3-review", 3, "review", "Grade 3 Mix-Up", "🎈", { bridge: true, pool: ["g3-meet", "g3-name", "g3-line", "g3-equal", "g3-whole", "g3-compare"] }),
  // ── Grade 4 ──
  S("g4-equiv", 4, "g4", "Equal Fractions ×", "✖️", { make: "equiv" }),
  S("g4-compare", 4, "g4", "Compare Unlike Fractions", "⚖️", { make: "compare" }),
  S("g4-decompose", 4, "g4", "Break a Fraction Apart", "🧩", { make: "decompose" }),
  S("g4-addsub", 4, "g4", "Add & Subtract Fractions", "➕", { make: "addsub" }),
  S("g4-mixed", 4, "g4", "Mixed Numbers", "🥧", { make: "mixed" }),
  S("g4-mixedop", 4, "g4", "Add & Subtract Mixed Numbers", "🍰", { make: "mixedop" }),
  S("g4-times", 4, "g4", "Times a Whole Number", "🔁", { make: "times" }),
  S("g4-tenths", 4, "g4", "Tenths & Hundredths", "💯", { make: "tenths" }),
  S("g4-halves-dec", 4, "g4", "Halves & Quarters as Decimals", "🥛", { make: "halfdec", bridge: true }),
  S("g4-decimals", 4, "g4", "Compare Decimals", "🔢", { make: "decimals" }),
  S("g4-review", 4, "review", "Grade 4 Mix-Up", "🎈", { bridge: true, pool: ["g4-equiv", "g4-compare", "g4-decompose", "g4-addsub", "g4-mixed", "g4-mixedop", "g4-times", "g4-tenths", "g4-halves-dec", "g4-decimals"] }),
  // ── Grade 5 ──
  S("g5-addunlike", 5, "g5", "Add Unlike Fractions", "🍕", { make: "addunlike" }),
  S("g5-subunlike", 5, "g5", "Subtract Unlike Fractions", "🥖", { make: "subunlike" }),
  S("g5-division", 5, "g5", "Fractions Are Sharing", "🍕", { make: "division" }),
  S("g5-timesfrac", 5, "g5", "Fraction × Fraction", "🟩", { make: "timesfrac" }),
  S("g5-ofset", 5, "g5", "Fraction of a Number", "🍪", { make: "ofset" }),
  S("g5-divunit", 5, "g5", "Share a Fraction", "🍫", { make: "divunit" }),
  S("g5-divwhole", 5, "g5", "How Many Fit?", "🥤", { make: "divwhole" }),
  S("g5-words", 5, "g5", "Word Problems", "📖", { make: "words" }),
  S("g5-percent", 5, "g5", "Meet Percent", "💯", { make: "percent", intro: true }),
  S("g5-review", 5, "review", "Grade 5 Mix-Up", "🎈", { bridge: true, pool: ["g5-addunlike", "g5-subunlike", "g5-division", "g5-timesfrac", "g5-ofset", "g5-divunit", "g5-divwhole", "g5-words", "g5-percent"] }),
];
/** Where "Play" goes next: the first level not finished. A bridge level added later (a Meet or Mix-Up card) is skipped
 *  for anyone who already finished a level after it (so old progress never sends them backwards). */
export function nextStage(isDone) {
  return STAGES.find((s, i) => !isDone(s.id) && !(s.bridge && STAGES.slice(i + 1).some((t) => isDone(t.id)))) ?? STAGES[0];
}
export const stageById = (id) => STAGES.find((s) => s.id === id);
export const PER_STAGE = 8;

// ───────── things we cut up (now and then something from parish life) ─────────

export const THINGS = {
  circle: [
    { name: "pizza", emoji: "🍕" }, { name: "pie", emoji: "🥧" }, { name: "pancake", emoji: "🥞" },
    { name: "cake", emoji: "🎂" }, { name: "pie from the parish picnic", emoji: "🥧" },
  ],
  rect: [
    { name: "chocolate bar", emoji: "🍫" }, { name: "garden", emoji: "🌻" }, { name: "sandwich", emoji: "🥪" },
    { name: "tray of brownies", emoji: "🍫", pic: "brownies" }, { name: "sheet cake for the church supper", emoji: "🎂" },
  ],
  bar: [
    { name: "loaf of bread", emoji: "🍞" }, { name: "ribbon", emoji: "🎀" }, { name: "granola bar", emoji: "🥨" },
    { name: "loaf of bread for the bake sale", emoji: "🍞" },
  ],
};
const equalCuts = (n) => Array(n).fill(1 / n);

/** n clearly unequal parts that add up to 1 (biggest at least 1.6 × the smallest). */
export function unequalCuts(n, rand) {
  for (;;) {
    const w = Array.from({ length: n }, () => 0.5 + rand() * 2.5);
    const sum = w.reduce((a, b) => a + b, 0);
    const c = w.map((x) => x / sum);
    if (Math.max(...c) / Math.min(...c) >= 1.6) return c;
  }
}
const isEqualCuts = (c) => c.every((x) => Math.abs(x - 1 / c.length) < 1e-9);
const shapeFor = (rand) => pick(rand, ["circle", "rect", "bar"]);
const thingFor = (shape, rand) => pick(rand, THINGS[shape]);
/** Which parts to shade: the first k, or (rectangles, now and then) any k. */
function shadedIdx(n, k, shape, rand) {
  const idx = [...Array(n).keys()];
  return (shape === "rect" && rand() < 0.5 ? shuffle(idx, rand) : idx).slice(0, k).sort((a, b) => a - b);
}
/** The value an option shows: only equal parts make a fraction. */
export const optionValue = (o) => (isEqualCuts(o.cuts) ? [o.shaded?.length ?? 0, o.n] : null);

// ───────── questions ─────────
// Every question: { type, prompt, answer, explain, … } (see ASK in app.js for how each type is played).

const lastHalf = (index) => index >= 5; // the harder questions at the end of a stage
const densFor = (stage, index) => (lastHalf(index) && stage.hardDens ? stage.hardDens : stage.dens);
const sub = (stage, extra) => ({ ...stage, ...extra });

function qFair(stage, index, rand) {
  const shape = shapeFor(rand), thing = thingFor(shape, rand);
  const n = pick(rand, densFor(stage, index));
  const fair = index % 2 === 0 ? rand() < 0.5 : rand() >= 0.5;
  return {
    type: "fair", shape, thing, n, cuts: fair ? equalCuts(n) : unequalCuts(n, rand),
    prompt: `Is this ${thing.name} cut into fair shares?`,
    answer: fair ? "yes" : "no",
    choices: ["yes", "no"],
    explain: fair ? `Yes! All ${numWord(n)} parts are the same size, so they're fair shares.` : `No. The parts are different sizes, so the shares aren't fair.`,
  };
}

export function nearestSplitSlot(allowed, pos) {
  return allowed.reduce((best, cur) => (Math.abs(cur - pos) < Math.abs(best - pos) ? cur : best), allowed[0]);
}

function qSplit(stage, index, rand, dens = stage.dens) {
  const thing = thingFor("bar", rand);
  const n = pick(rand, dens.filter((d) => d >= 2 && d <= 6));
  // Grades 1–2: only n total tick options (n - 1 right cuts + 1 wrong decoy); Grade 3+: every slot on a >=12 grid.
  const grid = stage.grade <= 2 ? n * 2 : n * Math.ceil(12 / n);
  let slots;
  if (stage.grade <= 2) {
    const want = Array.from({ length: n - 1 }, (_, i) => (i + 1) * 2);
    const decoy = n === 3 ? 3 : rand() < 0.5 ? 1 : grid - 1;
    slots = [...want, decoy].sort((a, b) => a - b);
  }
  return {
    type: "split", shape: "bar", thing, n, grid, ...(slots ? { slots, guided: true } : {}),
    // Grades 1–2 are told how many cuts up front, and the game counts them (js/asks.js split)
    prompt: slots ? `Cut the ${thing.name} into ${numWord(n)} equal parts. ${cap(numWord(n))} parts need ${numWord(n - 1)} cut${n === 2 ? "" : "s"}. Tap the bar where each cut goes.`
      : `Cut the ${thing.name} into ${numWord(n)} equal parts. Tap the bar where each cut goes.`,
    answer: n,
    hint: `Cut the bar so every part is the same size. ${cap(numWord(n))} parts need ${n - 1} cut${n === 2 ? "" : "s"}.`,
    explain: `${cap(numWord(n))} equal parts need ${n - 1} cut${n === 2 ? "" : "s"}, spaced the same.`,
    math: { op: "split", n },
  };
}

function qPickFair(stage, index, rand, neg) {
  const dens = densFor(stage, index);
  const odd = int(rand, 0, 2);
  const options = [];
  for (let i = 0; i < 3; i++) {
    const equal = neg ? i !== odd : i === odd;
    let o, tries = 0;
    do {
      const n = pick(rand, dens), shape = shapeFor(rand);
      o = { shape, n, cuts: equal ? equalCuts(n) : unequalCuts(n, rand), shaded: [] };
    } while (equal && options.some((p) => isEqualCuts(p.cuts) && p.shape === o.shape && p.n === o.n) && tries++ < 60);
    options.push(o);
  }
  return {
    type: "pick", options, choices: ["0", "1", "2"], answer: String(odd), neg,
    prompt: neg ? "Which one is NOT cut into fair shares?" : "Which one is cut into fair shares?",
    hint: "Look at the parts. Fair shares are all the same size.",
    explain: neg ? "That one has parts of different sizes, so it isn't fair." : "All its parts are the same size, so they're fair shares.",
    math: { op: "pickfair", neg },
  };
}

function qShade(stage, index, rand, o = {}) {
  const shape = shapeFor(rand), thing = thingFor(shape, rand);
  const n = o.n ?? pick(rand, stage.dens);
  const k = o.k ?? (stage.unit ? 1 : int(rand, 1, Math.min(n - 1, o.maxK ?? n - 1)));
  return {
    type: "shade", shape, thing, n, cuts: equalCuts(n), k,
    prompt: `Shade ${fractionWords(k, n)} of the ${thing.name}.`,
    answer: k,
    explain: `${k} of the ${n} equal parts is ${fractionWords(k, n)}.`,
  };
}

function qNumDen(stage, index, rand, o = {}) {
  const shape = shapeFor(rand), thing = thingFor(shape, rand);
  const n = pick(rand, o.dens ?? densFor(stage, index));
  const k = int(rand, 1, Math.min(n - 1, o.maxK ?? n - 1));
  return {
    type: "enter", visual: { kind: "shape", shape, n, k, shaded: shadedIdx(n, k, shape, rand) }, thing,
    prompt: `What fraction of the ${thing.name} is shaded? Type the top number and the bottom number.`,
    layout: [{ k: "ffr", top: "t", bot: "b" }],
    answer: { t: k, b: n }, mode: "exact",
    hint: "The top number counts the shaded parts. The bottom number counts all the equal parts.",
    hints: { t: "Count the shaded parts for the top number.", b: "Count all the equal parts for the bottom number." },
    explain: `${k} of the ${n} equal parts are shaded: ${fractionWords(k, n)}, ${k}/${n}.`,
    math: { op: "name", k, n },
  };
}

function qName(stage, index, rand, o = {}) {
  const shape = shapeFor(rand), thing = thingFor(shape, rand);
  const n = pick(rand, o.dens ?? densFor(stage, index));
  const k = int(rand, 1, Math.min(n - 1, o.maxK ?? n - 1));
  const right = fracKey(k, n);
  const wrongs = o.pair // bridge level: wrong answers stay with sixths and eighths
    ? new Set([fracKey(n - k, n), fracKey(k, n === 6 ? 8 : 6), fracKey(Math.min(k + 1, n), n)])
    : new Set([fracKey(n - k, n), fracKey(k, n + 1), fracKey(k, n - 1 || 2), fracKey(Math.min(k + 1, n), n)]);
  wrongs.delete(right);
  const pool = [...wrongs].filter((f) => { const [a, b] = parseFrac(f); return a >= 1 && b >= 2 && a <= b; });
  return {
    type: "name", shape, thing, n, cuts: equalCuts(n), k, shaded: shadedIdx(n, k, shape, rand),
    prompt: `What fraction of the ${thing.name} is shaded?`,
    answer: right,
    choices: shuffle([right, ...shuffle(pool, rand).slice(0, 2)], rand),
    explain: `${k} of the ${n} equal parts are shaded: ${fractionWords(k, n)}, ${k}/${n}.`,
  };
}

function qParts(stage, index, rand, o = {}) {
  const shape = shapeFor(rand), thing = thingFor(shape, rand);
  const n = pick(rand, o.dens ?? stage.dens);
  return {
    type: "parts", shape, thing, n, cuts: equalCuts(n),
    prompt: `The ${thing.name} is cut into equal parts. What are the parts called?`,
    answer: partName(n),
    choices: o.choices ?? ["halves", "thirds", "fourths"],
    hint: o.hint,
    explain: `${cap(numWord(n))} equal parts are called ${partName(n)}.`,
  };
}

/** Which of three shapes is cut into `n` equal parts (or, with neg, which is NOT)? Unequal cuts are a trap. */
function qPickParts(stage, index, rand, neg) {
  const target = pick(rand, stage.dens);
  const odd = int(rand, 0, 2);
  const others = stage.dens.filter((d) => d !== target);
  const options = [];
  for (let i = 0; i < 3; i++) {
    const isTarget = neg ? i !== odd : i === odd;
    let o, tries = 0;
    do {
      const shape = shapeFor(rand);
      if (isTarget) o = { shape, n: target, cuts: equalCuts(target), shaded: [] };
      else {
        const n = rand() < 0.5 ? target : pick(rand, others);
        o = { shape, n, cuts: n === target ? unequalCuts(n, rand) : equalCuts(n), shaded: [] };
      }
    } while (options.some((p) => p.shape === o.shape && p.n === o.n && isEqualCuts(p.cuts) === isEqualCuts(o.cuts)) && tries++ < 60);
    options.push(o);
  }
  return {
    type: "pick", options, choices: ["0", "1", "2"], answer: String(odd), neg, target,
    prompt: neg ? `Which one is NOT cut into ${partName(target)}?` : `Which one is cut into ${partName(target)}?`,
    hint: `${cap(partName(target))} are ${numWord(target)} equal parts. Count them, and check they are the same size.`,
    explain: neg ? `That one isn't ${numWord(target)} equal parts.` : `${cap(numWord(target))} equal parts are ${partName(target)}.`,
    math: { op: "pickparts", neg, target },
  };
}

/** Which of three shapes shows k/n shaded (or, with neg, which does NOT)? Same amount drawn another way counts. */
function qPickFrac(stage, index, rand, neg, dens = stage.dens, target) {
  const allowed = dens;
  let k, n;
  if (target) [k, n] = target;
  else { n = pick(rand, allowed); k = stage.unit ? 1 : int(rand, 1, n - 1); }
  const reps = allowed.filter((d) => d % n === 0 && (k * d) / n < d).map((d) => [(k * d) / n, d]);
  const wrongPool = [];
  for (const d of allowed) for (let a = 1; a < d; a++) if (!sameValue([a, d], [k, n]) && (Math.abs(a / d - k / n) < 0.45)) wrongPool.push([a, d]);
  const mk = ([a, d]) => { const shape = shapeFor(rand); return { shape, n: d, cuts: equalCuts(d), shaded: shadedIdx(d, a, shape, rand) }; };
  const trap = () => { const shape = shapeFor(rand); return { shape, n, cuts: unequalCuts(n, rand), shaded: shadedIdx(n, k, shape, rand), trap: true }; };
  const wrong = () => (rand() < 0.4 ? trap() : mk(pick(rand, wrongPool)));
  const odd = int(rand, 0, 2);
  const options = [];
  const used = new Set();
  const key = (o) => `${o.shape}|${o.n}|${o.shaded.join(",")}|${o.trap ? "t" : ""}`;
  for (let i = 0; i < 3; i++) {
    const wantRight = neg ? i !== odd : i === odd;
    let o, tries = 0;
    do o = wantRight ? mk(pick(rand, reps)) : wrong(); while (used.has(key(o)) && tries++ < 60);
    used.add(key(o));
    options.push(o);
  }
  const words = fractionWords(k, n);
  return {
    type: "pick", options, choices: ["0", "1", "2"], answer: String(odd), neg, target: [k, n],
    prompt: neg ? `Which one does NOT show ${words} shaded?` : `Which one shows ${words} shaded?`,
    hint: "Count the equal parts, then count the shaded ones. The parts must all be the same size.",
    explain: neg ? `That one doesn't show ${words}.` : `Yes: ${k} of ${n} equal parts is ${words}.`,
    math: { op: "pickfrac", neg, k, n },
  };
}

function qLine(stage, index, rand) {
  const n = pick(rand, stage.dens);
  const k = int(rand, 1, n - 1);
  return {
    type: "line", n, k,
    prompt: `Tap where ${fractionWords(k, n)} goes on the number line.`,
    answer: k,
    explain: `The line from 0 to 1 is cut into ${n} equal parts. ${cap(fractionWords(k, n))} is ${k} parts from 0.`,
  };
}
function qReadLine(stage, index, rand) {
  const n = pick(rand, stage.dens);
  const k = int(rand, 1, n - 1);
  const right = fracKey(k, n);
  const pool = [fracKey(n - k, n), fracKey(Math.min(k + 1, n - 1), n), fracKey(Math.max(k - 1, 1), n), fracKey(k, n + 1)]
    .filter((f) => f !== right && parseFrac(f)[0] >= 1 && parseFrac(f)[0] < parseFrac(f)[1] && !sameValue(parseFrac(f), [k, n]));
  return {
    type: "readline", n, k, max: 1, mk: k,
    prompt: "What fraction is the flag pointing at?",
    answer: right, choices: choicesOf(right, pool, rand, 3),
    hint: `Count the equal jumps from 0 to 1. That's the bottom number. Then count the jumps to the flag.`,
    explain: `There are ${n} equal jumps, and the flag is ${k} jumps from 0: ${fractionWords(k, n)}.`,
    math: { op: "readline", k, n },
  };
}
function qPlace(stage, index, rand, ticks) {
  const n = pick(rand, ticks ? stage.dens : stage.dens.filter((d) => d !== 6 && d !== 3 || index > 6));
  const k = int(rand, 1, n - 1);
  return {
    type: "place", n, max: 1, tk: k, ticks,
    prompt: `Tap where ${fractionWords(k, n)} goes on the number line.`,
    label: fracKey(k, n),
    hint: ticks ? `The line has ${n} equal jumps. Take ${k} jumps from 0.` : `Cut the line from 0 to 1 into ${n} equal jumps in your mind. Go ${k} jumps from 0.`,
    explain: `${cap(fractionWords(k, n))} is ${k} of the ${n} equal jumps from 0.`,
    answer: k,
    math: { op: "place", n, k, max: 1 },
  };
}

const FAMILIES = [
  [[1, 2], [2, 4], [3, 6], [4, 8]],
  [[1, 3], [2, 6]],
  [[2, 3], [4, 6]],
  [[1, 4], [2, 8]],
  [[3, 4], [6, 8]],
];
const notSame = (f, g) => !sameValue(f, g) && f[0] >= 1 && f[0] <= f[1] && f[1] >= 2 && f[1] <= 8;
function qEqual(stage, index, rand, hard) {
  let fam, given, right;
  if (!hard) {
    const [k, n] = pick(rand, [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 2]]);
    const m = pick(rand, [2, 3, 4].filter((x) => [4, 6, 8].includes(n * x)));
    given = [k, n]; right = [k * m, n * m];
  } else {
    fam = pick(rand, FAMILIES);
    [given, right] = shuffle(fam, rand);
  }
  const [k, n] = given;
  const wrongs = [[right[0] + 1, right[1]], [k, right[1]], [Math.max(1, right[0] - 1), right[1]], [k + 1, n], [right[1] - right[0], right[1]]]
    .filter((f) => notSame(f, given)).map((f) => fracKey(...f));
  const ans = fracKey(...right);
  return {
    type: "equal", shape: "bar", thing: thingFor("bar", rand), k, n,
    prompt: `Which fraction is the same amount as ${fractionWords(k, n)}?`,
    answer: ans, choices: choicesOf(ans, wrongs, rand, 3),
    explain: `${cap(fractionWords(k, n))} and ${fractionWords(...right)} cover the same amount: they're equal.`,
    math: { op: "equal", given, right },
  };
}
/** "Which is NOT the same amount as …?" Two of three are equal to it. */
function qNotEqual(stage, index, rand) {
  const whole = rand() < 0.35;
  const fam = whole ? [2, 3, 4, 5, 6, 8].map((d) => [d, d]) : FAMILIES[0];
  const [given, a, b] = shuffle(fam, rand);
  const [k, n] = given;
  const oddPool = (whole ? [[3, 4], [5, 6], [4, 5], [7, 8], [1, 2]] : [[1, 4], [2, 3], [3, 8], [2, 6], [5, 8], [3, 4]]).filter((f) => notSame(f, given) || (whole && !sameValue(f, [1, 1])));
  const odd = pick(rand, oddPool);
  const ans = fracKey(...odd);
  return {
    type: "equal", odd: true, shape: "bar", thing: thingFor("bar", rand), k, n,
    prompt: `Which one is NOT the same amount as ${whole ? "one whole, " : ""}${fractionWords(k, n)}?`,
    answer: ans, choices: shuffle([ans, fracKey(...a), fracKey(...b)], rand),
    explain: `${fracKey(...a)} and ${fracKey(...b)} are the same amount as ${fracKey(k, n)}. ${ans} is a different amount.`,
    math: { op: "notequal", given, equals: [a, b], odd },
  };
}
function qBuildEq(stage, index, rand) {
  const [k, n] = pick(rand, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const m = pick(rand, [2, 3, 4].filter((x) => n * x <= 8));
  return {
    type: "buildeq", k, n, d: n * m, kk: k * m,
    prompt: `Shade the bottom bar so it is the same amount as ${fractionWords(k, n)}.`,
    answer: k * m,
    hint: `Both bars are the same length. Shade until the bottom bar matches the top bar.`,
    explain: `${fractionWords(k * m, n * m)} is the same amount as ${fractionWords(k, n)}.`,
    math: { op: "buildeq", given: [k, n], d: n * m, answer: k * m },
  };
}

function compareQ(rand, kind) {
  let a, b;
  if (kind === 0) { const n = pick(rand, [3, 4, 6, 8]); const x = int(rand, 1, n - 1); let y; do y = int(rand, 1, n - 1); while (y === x); a = [x, n]; b = [y, n]; }
  else if (kind === 1) { const k = pick(rand, [1, 1, 2]); const [p, q] = shuffle([2, 3, 4, 6, 8].filter((d) => d > k), rand); a = [k, p]; b = [k, q]; }
  else if (kind === 2) { const n = pick(rand, [2, 3, 4, 6, 8]); const k = int(rand, 1, n - 1); a = [k, n]; b = [k, n]; }
  else { const n = pick(rand, [2, 3, 4, 6, 8]); const k = int(rand, 1, n - 1); a = rand() < 0.5 ? [n, n] : [k, n]; b = a[0] === n ? [k, n] : [n, n]; }
  return [a, b];
}
function qCompare(stage, index, rand, kind) {
  const [a, b] = compareQ(rand, kind);
  const answer = sameValue(a, b) ? "=" : a[0] / a[1] > b[0] / b[1] ? ">" : "<";
  const sameDen = a[1] === b[1];
  return {
    type: "compare", shape: "bar", thing: thingFor("bar", rand), a, b,
    prompt: `Compare ${fractionWords(...a)} and ${fractionWords(...b)}.`,
    answer, choices: ["<", "=", ">"],
    explain: answer === "=" ? `They're the same amount, so they're equal.`
      : sameDen ? `Same size parts, so more parts is bigger: ${fracKey(...a)} ${answer} ${fracKey(...b)}.`
        : `Same number of parts, but more cuts make smaller pieces: ${fracKey(...a)} ${answer} ${fracKey(...b)}.`,
  };
}
/** Tap three or four fractions from smallest to biggest. Same bottom number, or same top number of 1. */
function qOrder(stage, index, rand) {
  const count = index >= 5 ? 4 : 3;
  let items;
  if (rand() < 0.55) {
    const n = pick(rand, [4, 6, 8].filter((d) => d > count));
    items = shuffle([...Array(n - 1).keys()].map((i) => [i + 1, n]), rand).slice(0, count);
  } else {
    items = shuffle([2, 3, 4, 6, 8], rand).slice(0, count).map((d) => [1, d]);
  }
  items = shuffle(items, rand);
  const order = items.map((_, i) => i).sort((i, j) => items[i][0] / items[i][1] - items[j][0] / items[j][1]);
  return {
    type: "order", items: items.map(([a, b]) => fracKey(a, b)), answer: order.join(","), order,
    prompt: "Tap the fractions in order, from the smallest to the biggest.",
    hint: "Same bottom number: fewer parts is smaller. Same top number of 1: more cuts make smaller pieces.",
    explain: `From smallest to biggest: ${order.map((i) => fracKey(...items[i])).join(", ")}.`,
    math: { op: "order" },
  };
}

const MAKERS = {
  yn: qFair,
  split: (s, i, r) => qSplit(s, i, r, s.dens),
  pickfair: (s, i, r) => qPickFair(s, i, r, false),
  pickfairNeg: (s, i, r) => qPickFair(s, i, r, true),
  shade: (s, i, r) => qShade(s, i, r),
  shadeUnit: (s, i, r) => qShade(s, i, r, { k: 1 }),
  shadeTwo: (s, i, r) => qShade(s, i, r, { n: 4, k: 2 }),
  shadeThreeFourths: (s, i, r) => qShade(s, i, r, { n: 4, k: 3 }),
  numden: (s, i, r) => qNumDen(s, i, r, s.id === "g3-meet" ? { dens: [6, 8], maxK: 5 } : {}),
  pickfrac: (s, i, r) => qPickFrac(s, i, r, false, s.id === "g1-halves-fourths" ? [2, 4] : s.id === "g3-meet" ? [6, 8] : s.dens),
  pickfracNeg: (s, i, r) => qPickFrac(s, i, r, true, s.id === "g1-halves-fourths" ? [2, 4] : s.dens),
  parts: (s, i, r) => qParts(s, i, r),
  pickparts: (s, i, r) => qPickParts(s, i, r, false),
  pickpartsNeg: (s, i, r) => qPickParts(s, i, r, true),
  parts6: (s, i, r) => qParts(s, i, r, { dens: [6, 8], choices: ["sixths", "eighths"], hint: "Count the equal parts. Six parts are sixths. Eight parts are eighths." }),
  name6: (s, i, r) => qName(s, i, r, { dens: [6, 8], pair: true, maxK: 3 }),
  shade6: (s, i, r) => qShade(s, i, r, { n: pick(r, [6, 8]), maxK: 3 }),
  shade6hard: (s, i, r) => qShade(s, i, r, { n: pick(r, [6, 8]), maxK: 7 }),
  name6hard: (s, i, r) => qName(s, i, r, { dens: [6, 8], pair: true, maxK: 7 }),
  name: (s, i, r) => qName(s, i, r),
  line: qLine,
  readline: qReadLine,
  place: (s, i, r) => qPlace(s, i, r, true),
  placeFree: (s, i, r) => qPlace(s, i, r, false),
  equal: (s, i, r) => qEqual(s, i, r, false),
  equalHard: (s, i, r) => qEqual(s, i, r, true),
  notequal: qNotEqual,
  buildeq: qBuildEq,
  compare0: (s, i, r) => qCompare(s, i, r, 0),
  compare1: (s, i, r) => qCompare(s, i, r, 1),
  compare2: (s, i, r) => qCompare(s, i, r, 2),
  compareWhole: (s, i, r) => qCompare(s, i, r, 3),
  order: qOrder,
};

// Review questions skip the easy kinds: the harder half of each stage in the pool, in turn.
const REVIEW_AT = [4, 5, 3, 6, 7, 5, 6, 7];

export function makeQuestion(stage, index, rand) {
  if (stage.type === "review") {
    const target = stageById(stage.pool[index % stage.pool.length]);
    return makeQuestion(target, REVIEW_AT[index % REVIEW_AT.length], rand);
  }
  if (stage.make) return make45(stage.make, index, rand);
  const kind = stage.kinds[index % stage.kinds.length];
  const make = MAKERS[kind];
  if (!make) throw new Error(`unknown question kind ${kind} in ${stage.id}`);
  return make(stage, index, rand);
}

export function makeStage(stage, seed = Date.now()) {
  const rand = seeded(seed);
  const out = [];
  for (let i = 0; i < PER_STAGE; i++) {
    let q, tries = 0;
    do q = makeQuestion(stage, i, rand);
    while (tries++ < 40 && out.some((p) => p.prompt === q.prompt && JSON.stringify(p.answer) === JSON.stringify(q.answer)));
    out.push(q);
  }
  return out;
}

/** How many rounds a stage has, all recorded by its host, before they come around again (grades 4 and 5 say far more different numbers). */
export const roundsFor = (stage) => (stage.grade < 4 ? 8 : 4);

/** Stars mean mastery: 3 only with no hints asked for and at most one mistake; 2 with up to four; else 1.
 *  (A hint shown after a wrong answer is a mistake, not a hint asked for.) */
export const starsFor = (mistakes, hints = 0) => (mistakes <= 1 && hints === 0 ? 3 : mistakes <= 4 ? 2 : 1);
