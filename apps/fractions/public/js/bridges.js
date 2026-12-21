// Fraction Feast: two small bridges between ideas. Pure (no DOM), tested in Node.
//   g3-whole  (Grade 3): a whole written as a fraction. 4/4 = 1: all the equal parts make one whole.
//   g4-halves-dec (Grade 4): the three fractions kids use every day as decimals: 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75.
// Each maker is (index, rand) → a question in the same shapes as fractions45.js (mc / enter); question 0 is the gentlest.
// `math` says what the question is really asking, so the tests can check it without trusting the maker.

import { pick, int, shuffle, choicesOf, numWord, partName } from "./words.js";

const F = (a, b) => `${a}/${b}`;
const L = {
  ffr: (top, bot) => ({ k: "ffr", top, bot }),
  fr: (a, b) => ({ k: "fr", a, b }),
  txt: (v) => ({ k: "txt", v }),
  fld: (id) => ({ k: "fld", id }),
};
const mc = (rand, { prompt, answer, wrongs, n = 4, ...rest }) => ({ type: "mc", prompt, answer: String(answer), choices: choicesOf(answer, wrongs, rand, n), ...rest });
const ent = (o) => ({ type: "enter", mode: "exact", ...o });

// ───────── Grade 3: a whole is n/n ─────────

const WHOLE_DENS = [2, 3, 4, 6, 8];
const THINGS = [["pie", "slices"], ["pizza", "slices"], ["sandwich", "pieces"], ["pan of cornbread", "squares"], ["loaf of bread", "slices"]];

export function whole(i, rand) {
  const n = pick(rand, WHOLE_DENS);
  const bars = { kind: "bars", rows: [{ k: n, n }] };
  const math = (form, extra = {}) => ({ op: "whole", n, form, ...extra });
  const wrongFr = [F(1, n), F(n - 1, n), F(n, n + 1), ...(n > 3 ? [F(n - 2, n)] : [])];
  switch (i) {
    case 0: return mc(rand, { prompt: `All ${n} equal parts are shaded. Which fraction names the whole shape?`, answer: F(n, n), wrongs: wrongFr,
      visual: { kind: "shape", shape: "circle", n, k: n }, math: math("name"),
      hint: "The bottom number is how many equal parts. The top number is how many are shaded. All of them are shaded.", explain: `All ${n} of ${n} parts are shaded: ${F(n, n)}. That is the whole shape.` });
    case 1: return ent({ prompt: `${F(n, n)} = how many wholes?`, visual: bars, layout: [L.fr(n, n), L.txt("="), L.fld("x")], answer: { x: 1 }, math: math("value"),
      hint: `All ${n} parts of the bar are shaded. That is 1 whole bar.`, explain: `${F(n, n)} = 1. All ${n} ${partName(n)} make 1 whole.` });
    case 2: return mc(rand, { prompt: "Which fraction is the same as the whole bar?", answer: F(n, n), wrongs: [F(1, n), F(n - 1, n), F(n, 2 * n)],
      visual: bars, math: math("name"), hint: "A whole bar has every part shaded: the top number is the same as the bottom number.", explain: `${F(n, n)}: all ${n} parts are shaded, so it is 1 whole.` });
    case 3: return ent({ prompt: `${numWord(n)} ${partName(n)} make 1 whole. Fill in the top number.`, layout: [L.ffr("t", n), L.txt("= 1")], answer: { t: n }, math: math("top"),
      hint: `To make a whole you need all ${n} parts.`, explain: `${F(n, n)} = 1. You need all ${n} parts to make a whole.` });
    case 4: return mc(rand, { prompt: `What whole number is ${F(n, n)}?`, answer: "1", wrongs: [String(n), "0", String(2 * n)], math: math("number"),
      hint: "All the parts together make 1 whole.", explain: `${F(n, n)} = 1. All the parts together make 1 whole.` });
    case 5: return ent({ prompt: `A fraction has ${n} on top and is equal to 1. What number is on the bottom?`, layout: [L.ffr(n, "b"), L.txt("= 1")], answer: { b: n }, math: math("bottom"),
      hint: "A whole is the same number on the top and on the bottom.", explain: `${F(n, n)} = 1. The top and the bottom are the same number.` });
    case 6: {
      const k = pick(rand, WHOLE_DENS.filter((d) => d !== n));
      return mc(rand, { prompt: "Which fraction is equal to 1?", answer: F(k, k), wrongs: [F(k - 1, k), F(1, k), F(k, k + 2), F(k - 2, k)], math: { op: "whole", n: k, form: "name" },
        hint: "A whole has the same number on the top and on the bottom.", explain: `${F(k, k)} = 1. The top and the bottom are the same.` });
    }
    default: {
      const [thing, piece] = pick(rand, THINGS);
      return mc(rand, { prompt: `A ${thing} is cut into ${n} equal ${piece}. Mia eats ${F(n, n)} of it. How much did she eat?`, answer: `the whole ${thing}`,
        wrongs: [`half of the ${thing}`, `one ${piece.replace(/s$/, "")}`, `none of the ${thing}`], math: math("story"),
        hint: `${F(n, n)} means all ${n} parts.`, explain: `${F(n, n)} = 1. She ate all ${n} ${piece}: the whole ${thing}.` });
    }
  }
}

// ───────── Grade 4: halves and quarters as decimals ─────────

const NICE = [[1, 2, "0.5", 5, 10], [1, 4, "0.25", 25, 100], [3, 4, "0.75", 75, 100]]; // k, n, decimal, and the same as tenths or hundredths
const WRONG_DEC = { "0.5": ["0.2", "0.12", "0.05", "1.2"], "0.25": ["0.14", "0.4", "0.025", "1.4"], "0.75": ["0.34", "0.7", "0.43", "3.4"] };
const WRONG_FR = { "0.5": [F(1, 5), F(5, 100), F(1, 10)], "0.25": [F(1, 25), F(2, 5), F(25, 10)], "0.75": [F(3, 7), F(7, 5), F(3, 40)] };
const nameOf = (k, n) => `${numWord(k)} ${k === 1 ? partName(n, false) : partName(n)}`;

export function halfDec(i, rand) {
  const [k, n, d, top, bot] = pick(rand, NICE);
  const bars = { kind: "bars", rows: [{ k, n }, { k: top, n: bot, tone: "b" }] };
  const math = (form, extra = {}) => ({ op: "halfdec", f: [k, n], d: Number(d), form, ...extra });
  const via = `${F(k, n)} = ${F(top, bot)} = ${d}`;
  switch (i) {
    case 0: return mc(rand, { prompt: `What decimal is ${F(k, n)}?`, answer: d, wrongs: WRONG_DEC[d], visual: bars, math: math("toDec"),
      hint: `${F(k, n)} is the same as ${F(top, bot)}. Say it as a decimal.`, explain: `${via}.` });
    case 1: return mc(rand, { prompt: `Which fraction is ${d}?`, answer: F(k, n), wrongs: WRONG_FR[d], visual: bars, math: math("toFrac"),
      hint: `${d} is ${F(top, bot)}. Which of these is the same amount?`, explain: `${d} = ${F(top, bot)} = ${F(k, n)}.` });
    case 2: return ent({ prompt: `Write ${F(k, n)} as a decimal.`, keys: "dec", layout: [L.fr(k, n), L.txt("="), L.fld("d")], answer: { d: Number(d) }, visual: bars, math: math("toDec"),
      hint: `${F(k, n)} = ${F(top, bot)}. Now write ${F(top, bot)} as a decimal.`, explain: `${via}.` });
    case 3: {
      const [k2, n2, d2] = pick(rand, NICE.filter((x) => x[2] !== d));
      return mc(rand, { prompt: "Which decimal is the shaded part?", answer: d2, wrongs: WRONG_DEC[d2], visual: { kind: "bars", rows: [{ k: k2, n: n2 }] }, math: { op: "halfdec", f: [k2, n2], d: Number(d2), form: "toDec" },
        hint: `The shaded part is ${F(k2, n2)}. How do you write that as a decimal?`, explain: `${F(k2, n2)} = ${d2}.` });
    }
    case 4: return ent({ prompt: `${F(k, n)} = ?/${bot}. Fill in the top number.`, layout: [L.fr(k, n), L.txt("="), L.ffr("t", bot)], answer: { t: top }, visual: bars, math: math("top", { top, bot }),
      hint: `Cut every part into smaller pieces: multiply the top and the bottom by ${bot / n}.`, explain: `${via}.` });
    case 5: {
      const thing = pick(rand, ["sandwich", "pizza", "pie", "pan of cornbread"]);
      return mc(rand, { prompt: `Dev has ${F(k, n)} of a ${thing} left. Which decimal is that?`, answer: d, wrongs: WRONG_DEC[d], math: math("toDec"),
        hint: `${F(k, n)} = ${F(top, bot)}. Write it as a decimal.`, explain: `${via}.` });
    }
    case 6: {
      const [k2, n2, d2] = pick(rand, NICE);
      const choose = pick(rand, [d2, d2, d2, d2 === "0.5" ? "0.4" : d2 === "0.25" ? "0.3" : "0.7", d2 === "0.5" ? "0.6" : d2 === "0.25" ? "0.2" : "0.8"]);
      const answer = Number(choose) === Number(d2) ? "=" : Number(d2) > Number(choose) ? ">" : "<";
      return mc(rand, { prompt: `Compare ${F(k2, n2)} and ${choose}.`, answer, wrongs: ["<", "=", ">"], n: 3, sym: true,
        math: { op: "halfdec", f: [k2, n2], d: Number(d2), form: "cmp", other: Number(choose) },
        hint: `${F(k2, n2)} is ${d2}. Compare ${d2} and ${choose}.`, explain: `${F(k2, n2)} = ${d2}, and ${d2} ${answer === "=" ? "is the same as" : answer === ">" ? "is more than" : "is less than"} ${choose}.` });
    }
    default: return ent({ prompt: `${d} = ?/${n}. Fill in the top number.`, layout: [L.txt(`${d} =`), L.ffr("t", n)], answer: { t: k }, math: math("topBack"),
      hint: `${d} is ${F(top, bot)}, and ${F(top, bot)} = ${F(k, n)}.`, explain: `${d} = ${F(top, bot)} = ${F(k, n)}.` });
  }
}
