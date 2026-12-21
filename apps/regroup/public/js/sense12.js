// Number Sense, grade 2: Even & Odd. Pure (no DOM), tested in Node; sense45.js runs it like its other kinds.
//   Even = makes pairs with none left over; odd = one left over. The ones digit tells: 0 2 4 6 8 even, 1 3 5 7 9 odd.
// Every question has exactly one right answer: "which is even?" shows one even and three odd numbers (and the other way round).
// (Comparing with < > = in grades 1 and 2 is sense45.js's compare round on 2- and 3-digit numbers: level.digits.)

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
function shuffle(a, rand) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const isEven = (n) => n % 2 === 0;
const wordChoices = () => [{ kind: "rel", value: "even", label: "Even" }, { kind: "rel", value: "odd", label: "Odd" }];

const HINT = "Not quite. Look at the ones digit: 0, 2, 4, 6 and 8 are even. 1, 3, 5, 7 and 9 are odd.";
const HINT_PAIRS = "Not quite. Look at the last dot: does it have a partner, or is it left over?";

/** A number from lo to hi with the wanted ones digit parity (never 0). */
function pickParity(rand, even, lo, hi, not = []) {
  for (;;) {
    const n = randInt(rand, lo, hi);
    if (n > 0 && isEven(n) === even && !not.includes(n)) return n;
  }
}
/** 4 numbers with exactly one of the wanted parity: [answer, ...others], all different and with different ones digits. */
function oneOfFour(rand, wantEven, lo, hi) {
  for (;;) {
    const a = pickParity(rand, wantEven, lo, hi);
    const others = [];
    while (others.length < 3) {
      const x = pickParity(rand, !wantEven, lo, hi, [...others, a]);
      if (!others.some((o) => o % 10 === x % 10)) others.push(x);
    }
    if (a % 10 !== others[0] % 10 && a % 10 !== others[1] % 10 && a % 10 !== others[2] % 10) return [a, others];
  }
}

export function evenOddQuestion(type, rand = Math.random) {
  switch (type) {
    case "pairs": { // dots in twos: the last one has a partner, or not
      const n = randInt(rand, 3, 15);
      const even = isEven(n);
      return {
        type, key: `pairs:${n}`, n, ask: `Is ${n} even or odd?`, askSay: `Look at the dots, two by two. Is ${n} even or odd?`,
        show: { kind: "pairs", n },
        choices: wordChoices(), answer: even ? "even" : "odd",
        explain: even ? `${n} dots make ${n / 2} pairs, with none left over. So ${n} is even.` : `${n} dots make ${(n - 1) / 2} pairs, with 1 left over. So ${n} is odd.`,
        hint: HINT_PAIRS,
      };
    }
    case "evenOdd": case "evenOddBig": {
      const hi = type === "evenOdd" ? 49 : 999, lo = type === "evenOdd" ? 10 : 100;
      const n = randInt(rand, lo, hi);
      const d = n % 10, even = isEven(n);
      return {
        type, key: `${type}:${n}`, n, ask: `Is ${n} even or odd?`, show: { kind: "number", value: n, plain: true, mark: 0 },
        choices: wordChoices(), answer: even ? "even" : "odd",
        explain: `The ones digit of ${n} is ${d}, so ${n} is ${even ? "even" : "odd"}.`, hint: HINT,
      };
    }
    case "pickEven": case "pickOdd": {
      const wantEven = type === "pickEven";
      const [a, others] = oneOfFour(rand, wantEven, 10, rand() < 0.5 ? 99 : 499);
      return {
        type, key: `${type}:${a}`, n: a, ask: `Which number is ${wantEven ? "even" : "odd"}?`, show: { kind: "text", text: wantEven ? "Pick the even one" : "Pick the odd one" },
        choices: shuffle([a, ...others], rand).map((v) => ({ kind: "plain", value: v })), answer: a,
        explain: `${a} ends in ${a % 10}, so it is ${wantEven ? "even" : "odd"}. ${others.slice().sort((x, y) => x - y).join(", ")} ${wantEven ? "are odd" : "are even"}.`, hint: HINT,
      };
    }
    case "nextEven": { // 12, 14, 16, ?   (one even choice only)
      const first = randInt(rand, 1, 20) * 2;
      const seq = [first, first + 2, first + 4], ans = first + 6;
      return {
        type, key: `nextEven:${first}`, n: ans, ask: "Which even number comes next?", show: { kind: "text", text: `${seq.join(", ")}, ?` },
        choices: shuffle([ans, ans - 1, ans + 1, ans + 3], rand).map((v) => ({ kind: "plain", value: v })), answer: ans,
        explain: `Even numbers count by 2s: ${seq.join(", ")}, ${ans}. The others end in an odd digit.`, hint: HINT,
      };
    }
  }
  throw new Error(`unknown type ${type}`);
}

/** The 8 questions: the first (dots in pairs) stays first, the rest are shuffled. */
export const EVENODD_ROUND = ["pairs", "pairs", "evenOdd", "evenOdd", "evenOddBig", "pickEven", "pickOdd", "nextEven"];

/** n dots in pairs (two side by side); an odd last dot stands alone. Shown on the question card and in the Meet card. */
export function pairsHtml(n) {
  const pr = (k) => `<span class="pr${k === 1 ? " one" : ""}">${"<i></i>".repeat(k)}</span>`;
  const out = [];
  for (let i = 0; i < n; i += 2) out.push(pr(Math.min(2, n - i)));
  return `<span class="pairs" role="img" aria-label="${n} dots in pairs">${out.join("")}</span>`;
}
