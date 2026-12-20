// Doubles! The times-table strategy levels (×0, ×1, ×3, ×6, ×7, ×8, ×9, ×11, ×12).
// Each level teaches ONE thinking strategy that builds on a fact the kid already knows (doubling, ×5, ×10), never a
// drill: ×3 is a double and one more group, ×6 is double the ×3, ×7 is ×5 and ×2, ×8 is double three times, ×9 is
// ten groups take one away, ×11 and ×12 are ten groups plus one or two. The picture is a bead array cut into the same
// parts as the words (board: boardtables.js). Every answer is worked out here from the numbers, never typed by hand.
// Pure ES module, no DOM (tested in Node by test/tables.test.js).

import { UPPER_KINDS } from "./upper.js";

/** The one question kind boardtables.js draws. */
export const TABLE_KINDS = ["tbl"];
/** Kinds that are worked by tapping and speak a short answer line (Grades 4–5 boards and these). */
export const WORKED_KINDS = [...UPPER_KINDS, ...TABLE_KINDS];

export const TABLE_STAGES_G2 = [
  { id: "g2-meet-zero-one", world: 2, title: "Meet ×0 and ×1 (Nothing, or Just the Same)", emoji: "🕳️", mode: "tbl", strategy: "zero-one",
    blurb: "Zero groups, or groups with nothing in them, make 0. One group, or 1 in each group, keeps the number the same!" },
  { id: "g2-threes", world: 2, title: "Meet ×3 (Double and One More)", emoji: "🍀", mode: "tbl", strategy: "three",
    blurb: "3 groups is a double plus one more group: double 7 is 14, and one more 7 makes 21!" },
];

export const TABLE_STAGES_G3 = [
  { id: "g3-sixes", world: 3, title: "Meet ×6 (Double the Threes)", emoji: "🎲", mode: "tbl", strategy: "six",
    blurb: "6 groups is two lots of 3 groups. Find the ×3 fact, then double it!" },
  { id: "g3-sevens", world: 3, title: "Meet ×7 (Five and Two)", emoji: "🌈", mode: "tbl", strategy: "seven",
    blurb: "Break 7 groups into 5 groups and 2 groups. You know both, so put them together!" },
  { id: "g3-eights", world: 3, title: "Meet ×8 (Double, Double, Double)", emoji: "🐙", mode: "tbl", strategy: "eight",
    blurb: "8 groups is doubling three times: double, double again, and double once more!" },
  { id: "g3-nines", world: 3, title: "Meet ×9 (Ten Groups, Take One Away)", emoji: "🎳", mode: "tbl", strategy: "nine",
    blurb: "10 groups is easy. 9 groups is just one group less, so take one group away!" },
  { id: "g3-elevens-twelves", world: 3, title: "Meet ×11 and ×12 (Ten Groups and More)", emoji: "🕛", mode: "tbl", strategy: "eleven-twelve",
    blurb: "11 groups is 10 groups plus 1 more. 12 groups is 10 groups plus 2 more!" },
  { id: "g3-all-tables", world: 3, title: "All the Tables to 12 × 12", emoji: "🧮", mode: "mix",
    mixIds: ["g2-meet-zero-one", "g2-threes", "g2-double-double", "g2-ten-and-five", "g3-sixes", "g3-sevens", "g3-eights", "g3-nines", "g3-elevens-twelves"],
    blurb: "Pick the right trick for each fact: double, five and two, ten take one away, and more!" },
];

/** Every level in this file, by id. */
export const TABLE_IDS = new Set([...TABLE_STAGES_G2, ...TABLE_STAGES_G3].map((s) => s.id));

// ─────────────────────────────────────────────────────────────
// Seeded shuffling and choices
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

/** Three different whole-number choices: the answer, then the first two likely slips, then neighbours; shuffled. */
function choices3(answer, slips, seed) {
  const out = [answer];
  const tryAdd = (w) => { if (out.length < 3 && Number.isInteger(w) && w >= 0 && !out.includes(w)) out.push(w); };
  slips.forEach(tryAdd);
  for (let d = 1; out.length < 3; d++) { tryAdd(answer + d); tryAdd(answer - d); }
  return shuffle(out, seed);
}

const groupWord = (a) => (a === 1 ? "group" : "groups");

// ─────────────────────────────────────────────────────────────
// The strategies: n is the number in each group, t the table
// ─────────────────────────────────────────────────────────────

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ×0 and ×1: [groups, in each group]
const ZERO_ONE = range(2, 9).flatMap((x) => [[0, x], [x, 0], [1, x], [x, 1]]);

const build = {
  "zero-one": ([a, b]) => {
    const answer = a * b;
    const phrase = `${a} ${groupWord(a)} of ${b}`;
    const why = a === 0 ? `0 groups of ${b} is no beads at all, so 0 × ${b} is 0!`
      : b === 0 ? `${phrase} means nothing in every group, so ${a} × 0 is 0!`
      : a === 1 ? `1 group of ${b} is just ${b}, so 1 × ${b} is ${b}!`
      : `${phrase} makes ${a} beads, so ${a} × 1 is ${a}!`;
    return {
      t: a, n: b, answer, slips: [a === 0 ? b : a + b, 1, Math.max(a, b)],
      parts: [], zero: { a, b },
      instruction: `${phrase}! What is ${a} × ${b}?`,
      hint: why, spoken: `${a} times ${b} is ${answer}.`,
      clue: phrase,
      tapWhat: a === 0 ? "Look at the picture: are there any groups at all?" : b === 0 ? "Tap each group and look inside: is anything in it?" : "Tap each group and count what is inside!",
      tryHint: a === 0 || b === 0 ? "Not quite! Look inside the groups. How many beads are there in all?" : "Not quite! Tap each group and count how many beads there are in all!",
    };
  },
  three: (n) => ({
    t: 3, n, answer: 3 * n, slips: [2 * n, 4 * n, 3 * n + 1],
    parts: [{ rows: 2, role: "double", label: `double ${n}` }, { rows: 1, role: "extra", label: "one more group" }],
    instruction: `Double ${n} is ${2 * n}. Add one more group of ${n} to find 3 × ${n}:`,
    hint: `Double ${n} is ${2 * n}, and one more ${n} makes ${2 * n} + ${n} = ${3 * n}. So 3 × ${n} is ${3 * n}!`,
    spoken: `3 times ${n} is ${3 * n}.`, clue: `3 times ${n}`,
    tapWhat: `Tap the double, then the one more group. Now add ${2 * n} and ${n}!`,
    tryHint: `Not quite! Double ${n} is ${2 * n}. Now add one more ${n} to it!`,
  }),
  six: (n) => ({
    t: 6, n, answer: 6 * n, slips: [3 * n, 5 * n, 6 * n + 1],
    parts: [{ rows: 3, role: "known", label: `3 × ${n}` }, { rows: 3, role: "double", label: "double it" }],
    instruction: `3 × ${n} is ${3 * n}. Double it to find 6 × ${n}:`,
    hint: `3 × ${n} is ${3 * n}, and double ${3 * n} is ${3 * n} + ${3 * n} = ${6 * n}. So 6 × ${n} is ${6 * n}!`,
    spoken: `6 times ${n} is ${6 * n}.`, clue: `6 times ${n}`,
    tapWhat: `Tap both halves. Each half is ${3 * n}. Put the two halves together!`,
    tryHint: `Not quite! 3 × ${n} is ${3 * n}. There are two of those, so double it!`,
  }),
  seven: (n) => ({
    t: 7, n, answer: 7 * n, slips: [6 * n, 8 * n, 7 * n - 1],
    parts: [{ rows: 5, role: "known", label: `5 × ${n}` }, { rows: 2, role: "extra", label: `2 × ${n}` }],
    instruction: `5 × ${n} is ${5 * n} and 2 × ${n} is ${2 * n}. Put them together to find 7 × ${n}:`,
    hint: `${5 * n} + ${2 * n} = ${7 * n}. So 7 × ${n} is ${7 * n}!`,
    spoken: `7 times ${n} is ${7 * n}.`, clue: `7 times ${n}`,
    tapWhat: `Tap the 5 groups, then the 2 groups. Now add ${5 * n} and ${2 * n}!`,
    tryHint: `Not quite! 7 groups is 5 groups and 2 groups. Add ${5 * n} and ${2 * n}!`,
  }),
  eight: (n) => ({
    t: 8, n, answer: 8 * n, slips: [4 * n, 7 * n, 9 * n],
    parts: [{ rows: 1, role: "known", label: `start: ${n}` }, { rows: 1, role: "double", label: "double" },
      { rows: 2, role: "double", label: "double again" }, { rows: 4, role: "double", label: "double once more" }],
    instruction: `Double ${n} is ${2 * n}. Double again is ${4 * n}. Double once more to find 8 × ${n}:`,
    hint: `Double ${n} is ${2 * n}, double ${2 * n} is ${4 * n}, and double ${4 * n} is ${4 * n} + ${4 * n} = ${8 * n}. So 8 × ${n} is ${8 * n}!`,
    spoken: `8 times ${n} is ${8 * n}.`, clue: `8 times ${n}`,
    tapWhat: `Tap each part as it doubles. The last double starts from ${4 * n}!`,
    tryHint: `Not quite! You have ${4 * n}. One more double, and you have 8 groups!`,
  }),
  nine: (n) => ({
    t: 9, n, answer: 9 * n, slips: [10 * n, 10 * n - 1, 8 * n],
    parts: [{ rows: 9, role: "known", label: `9 groups of ${n}` }, { rows: 1, role: "gone", label: "take away 1 group" }],
    instruction: `10 × ${n} is ${10 * n}. Take away one group of ${n} to find 9 × ${n}:`,
    hint: `${10 * n} − ${n} = ${9 * n}. So 9 × ${n} is ${9 * n}!`,
    spoken: `9 times ${n} is ${9 * n}.`, clue: `9 times ${n}`,
    tapWhat: `Tap the group that goes away. Now take ${n} away from ${10 * n}!`,
    tryHint: `Not quite! Start with ${10 * n} and take away just one group of ${n}!`,
  }),
  "eleven-twelve": ([t, n]) => t === 11 ? ({
    t, n, answer: 11 * n, slips: [10 * n, 12 * n, 11 * n - 1],
    parts: [{ rows: 10, role: "known", label: `10 × ${n}` }, { rows: 1, role: "extra", label: "one more group" }],
    instruction: `10 × ${n} is ${10 * n}. Add one more group of ${n} to find 11 × ${n}:`,
    hint: `${10 * n} + ${n} = ${11 * n}. So 11 × ${n} is ${11 * n}!`,
    spoken: `11 times ${n} is ${11 * n}.`, clue: `11 times ${n}`,
    tapWhat: `Tap the 10 groups, then the one more group. Now add ${10 * n} and ${n}!`,
    tryHint: `Not quite! 10 × ${n} is ${10 * n}. Add just one more ${n}!`,
  }) : ({
    t, n, answer: 12 * n, slips: [10 * n, 11 * n, 12 * n + 2],
    parts: [{ rows: 10, role: "known", label: `10 × ${n}` }, { rows: 2, role: "extra", label: `2 × ${n}` }],
    instruction: `10 × ${n} is ${10 * n} and 2 × ${n} is ${2 * n}. Put them together to find 12 × ${n}:`,
    hint: `${10 * n} + ${2 * n} = ${12 * n}. So 12 × ${n} is ${12 * n}!`,
    spoken: `12 times ${n} is ${12 * n}.`, clue: `12 times ${n}`,
    tapWhat: `Tap the 10 groups, then the 2 groups. Now add ${10 * n} and ${2 * n}!`,
    tryHint: `Not quite! 12 groups is 10 groups and 2 groups. Add ${10 * n} and ${2 * n}!`,
  }),
};

/** What each level asks, as a list of items (numbers, or [t, n] pairs). */
const BANKS = {
  "zero-one": ZERO_ONE,
  three: range(2, 10),
  six: range(2, 12),
  seven: range(2, 12),
  eight: range(2, 12),
  nine: range(2, 12),
  "eleven-twelve": [11, 12].flatMap((t) => range(2, 9).map((n) => [t, n])),
};

/** Every question a level can ask (for tests and the Watch page). */
export function allTableQuestions(s, seed = 1) {
  const bank = BANKS[s.strategy];
  if (!bank) return [];
  return bank.map((item, i) => {
    const q = build[s.strategy](item);
    const { slips, ...rest } = q;
    const choices = choices3(q.answer, slips, seed + i);
    return {
      ...rest, stageId: s.id, key: q.spoken, mode: "tbl", kind: "tbl", strategy: s.strategy,
      choices, questionVoice: q.instruction, // spoken() turns × and − into words
      instructionPlain: q.instruction,
    };
  });
}

const PER_STAGE = 5;
/** 5 questions for one of these levels (not the mix: doubles.js mixes them), rotating away from recently seen ones. */
export function makeTablesRaw(s, seed = 1, avoidKeys = []) {
  const all = allTableQuestions(s, seed);
  const avoid = new Set(Array.isArray(avoidKeys) ? avoidKeys : []);
  const sh = shuffle(all, seed);
  const fresh = sh.filter((q) => !avoid.has(q.key)), seen = sh.filter((q) => avoid.has(q.key));
  return [...fresh, ...seen].slice(0, PER_STAGE).map((q, index) => ({ ...q, index }));
}

// ─────────────────────────────────────────────────────────────
// "How It Works" cards before the first question
// ─────────────────────────────────────────────────────────────

export function tablesIntro(s) {
  const block = (html, focus = false) => `<div class="math-block${focus ? " onboarding-focus" : ""}"><span>${html}</span></div>`;
  const row = (...parts) => `<div class="onboarding-example-row">${parts.join("")}</div>`;
  const arrow = (t = "➜") => `<span class="onboarding-arrow">${t}</span>`;
  const op = (t) => `<span class="math-op">${t}</span>`;
  const cap = (html) => `<div class="onboarding-caption">${html}</div>`;
  switch (s.id) {
    case "g2-meet-zero-one":
      return { voice: "Meet times zero and times one! Zero groups of anything is nothing at all, so 0 times 7 is 0. A group with nothing in it is still nothing, so 5 times 0 is 0. And 1 group of 8 is just 8, so 1 times 8 is 8. Nine groups with 1 in each make 9, so 9 times 1 is 9!",
        rule: "<b>× 0</b> is always <b>0</b>. <b>× 1</b> keeps the number the <b>same</b>.",
        exampleHtml: row(block("0 × 7 = 0"), block("5 × 0 = 0")) + row(block("1 × 8 = 8", true), block("9 × 1 = 9")) + cap("Nothing times anything is nothing. One group is just the group!"),
        exampleExplain: "0 groups of 7 is nothing, and 5 groups of nothing is nothing. 1 group of 8 is 8, and 9 groups of 1 is 9." };
    case "g2-threes":
      return { voice: "Meet times three! You already know your doubles. Three groups is a double plus one more group. To find 3 times 7, double 7 is 14. Then add one more 7: 14 plus 7 is 21!",
        rule: "<b>3 × n</b> = <b>double n</b> + <b>one more n</b>.",
        exampleHtml: row(block("double 7 = 14"), op("+"), block("7"), op("="), block("21", true)) + cap("<b>3 × 7</b> = 14 + 7 = <b>21</b>!"),
        exampleExplain: "Double 7 is 14. One more 7 makes 14 plus 7, which is 21. So 3 times 7 is 21." };
    case "g3-sixes":
      return { voice: "Meet times six! Six groups is two lots of three groups. To find 6 times 7, first find 3 times 7, which is 21. Then double it: 21 plus 21 is 42!",
        rule: "<b>6 × n</b> = <b>double</b> the <b>3 × n</b> fact.",
        exampleHtml: row(block("3 × 7 = 21"), arrow("double"), block("21 + 21 = 42", true)) + cap("<b>6 × 7</b> = <b>42</b>!"),
        exampleExplain: "3 times 7 is 21. Six groups is two of those, and 21 plus 21 is 42. So 6 times 7 is 42." };
    case "g3-sevens":
      return { voice: "Meet times seven! Break 7 groups into 5 groups and 2 groups, because you know both. For 7 times 8, 5 times 8 is 40, and 2 times 8 is 16. Put them together: 40 plus 16 is 56!",
        rule: "<b>7 × n</b> = <b>5 × n</b> + <b>2 × n</b>. Break the 7 apart!",
        exampleHtml: row(block("5 × 8 = 40"), op("+"), block("2 × 8 = 16"), op("="), block("56", true)) + cap("<b>7 × 8</b> = 40 + 16 = <b>56</b>!"),
        exampleExplain: "5 times 8 is 40 and 2 times 8 is 16. 40 plus 16 is 56, so 7 times 8 is 56." };
    case "g3-eights":
      return { voice: "Meet times eight! Double, double, double. To find 8 times 6, double 6 is 12. Double 12 is 24. Double 24 is 48!",
        rule: "<b>8 × n</b> = <b>double, double, double</b> n (2 × 2 × 2 = 8).",
        exampleHtml: row(block("6"), arrow("×2"), block("12"), arrow("×2"), block("24"), arrow("×2"), block("48", true)) + cap("<b>8 × 6</b> = <b>48</b>!"),
        exampleExplain: "Double 6 is 12, double 12 is 24, and double 24 is 48. So 8 times 6 is 48." };
    case "g3-nines":
      return { voice: "Meet times nine! Ten groups is easy, and nine groups is just one group less. To find 9 times 7, 10 times 7 is 70. Take away one group of 7: 70 minus 7 is 63!",
        rule: "<b>9 × n</b> = <b>10 × n</b> − <b>one group</b> of n.",
        exampleHtml: row(block("10 × 7 = 70"), op("−"), block("7"), op("="), block("63", true)) + cap("<b>9 × 7</b> = 70 − 7 = <b>63</b>!"),
        exampleExplain: "10 times 7 is 70. Nine groups is one group less, so 70 minus 7 is 63. So 9 times 7 is 63." };
    case "g3-elevens-twelves":
      return { voice: "Meet times eleven and times twelve! Eleven groups is ten groups plus one more. 11 times 6 is 60 plus 6, which is 66. Twelve groups is ten groups plus two more. 12 times 6 is 60 plus 12, which is 72!",
        rule: "<b>11 × n</b> = <b>10 × n</b> + <b>1 more</b> group. <b>12 × n</b> = <b>10 × n</b> + <b>2 more</b> groups.",
        exampleHtml: row(block("60 + 6 = 66", true), block("60 + 12 = 72")) + cap("<b>11 × 6</b> = <b>66</b> and <b>12 × 6</b> = <b>72</b>!"),
        exampleExplain: "10 times 6 is 60. Eleven groups adds one more 6, which makes 66. Twelve groups adds two more 6s, which makes 72." };
    case "g3-all-tables":
      return { voice: "All the tables! Each question uses a different table, so pick the trick that fits. Times three is a double and one more. Times six is double the threes. Times seven is five and two. Times eight is double, double, double. Times nine is ten groups take one away. Times eleven and twelve are ten groups and a little more. For 9 times 6, 10 times 6 is 60, and 60 minus 6 is 54!",
        rule: "Look at the table, then pick its trick: <b>double</b>, <b>5 and 2</b>, <b>10 take one away</b>, <b>10 and more</b>…",
        exampleHtml: row(block("9 × 6"), arrow("10 × 6 = 60"), block("60 − 6 = 54", true)) + cap("The trick for <b>×9</b>: ten groups, take one group away."),
        exampleExplain: "For 9 times 6, ten groups is 60. Take away one group of 6, and 60 minus 6 is 54." };
    default:
      return { voice: `Welcome to ${s.title}! ${s.blurb} Let's solve 5 challenges!`, rule: s.blurb, exampleHtml: "" };
  }
}
