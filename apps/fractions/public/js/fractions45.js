// Fraction Feast, Grades 4 and 5: question makers (CCSS 4.NF and 5.NF). Pure (no DOM), tested in Node.
// Each maker is make45(name, index, rand) → a question. Question 0 is the gentlest, question 7 the hardest.
// Question shapes (played by ASK in app.js):
//   mc     { prompt, choices, answer, visual?, sym? }
//   enter  { prompt, layout, answer, mode, … }          (see entry.js)
//   place  { n, max, tk, ticks, label }                  tap a spot on a number line
//   order  { items, order }                              tap them smallest first
// `math` says what the question is really asking, so the tests can check it without trusting the maker.

import { numWord, sameValue, lcm, reduce, pick, int, shuffle, choicesOf } from "./words.js";
import { whole, halfDec } from "./bridges.js";

const F = (a, b) => `${a}/${b}`;
const L = {
  ffr: (top, bot) => ({ k: "ffr", top, bot }),
  fr: (a, b) => ({ k: "fr", a, b }),
  txt: (v) => ({ k: "txt", v }),
  fld: (id) => ({ k: "fld", id }),
  num: (v) => ({ k: "num", v }),
};
const mc = (rand, { prompt, answer, wrongs, n = 4, ...rest }) => ({
  type: "mc", prompt, answer: String(answer), choices: choicesOf(answer, wrongs, rand, n), ...rest,
});
const ent = (o) => ({ type: "enter", mode: "exact", ...o });
const mixedStr = (w, k, n) => (k === 0 ? String(w) : `${w} ${k}/${n}`);
const properOnly = (list) => list.filter(([a, b]) => a >= 1 && a < b);
const NAMES = ["Anna", "Ben", "Lucy", "Theo", "Mia", "Sam", "Rosa", "Joe"];
const who = (rand) => pick(rand, NAMES);

// ───────── Grade 4 ─────────

function equiv(i, rand) {
  const [k, n] = pick(rand, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [5, 6], [3, 8]]);
  const m = i < 3 ? pick(rand, [2, 3]) : i < 6 ? pick(rand, [2, 3, 4]) : pick(rand, [3, 4, 5]);
  const K = k * m, N = n * m;
  const bad = (list) => list.filter(([a, b]) => a >= 1 && b >= 2 && !sameValue([a, b], [k, n])).map(([a, b]) => F(a, b));
  const math = { op: "equiv", a: [k, n], b: [K, N] };
  const bars = { kind: "bars", rows: [{ k, n }] };
  switch (i) {
    case 0: return mc(rand, { prompt: `Which fraction is the same amount as ${F(k, n)}?`, answer: F(K, N), visual: bars,
      wrongs: bad([[k + m, N], [k, N], [K + 1, N], [k + m, n + m], [N - K, N]]), math,
      hint: "Cut every piece into smaller equal pieces. The amount shaded stays the same.", explain: `Cut each piece into ${m}. Now ${F(k, n)} is ${F(K, N)}: the same amount.` });
    case 1: return mc(rand, { prompt: `Multiply the top and the bottom of ${F(k, n)} by ${m}. What do you get?`, answer: F(K, N),
      wrongs: bad([[k + m, n + m], [k, N], [K, n + m], [k + m, N]]), math,
      hint: `Multiply BOTH numbers by ${m}. Top times ${m}, bottom times ${m}.`, explain: `${k} × ${m} = ${K} and ${n} × ${m} = ${N}, so ${F(k, n)} = ${F(K, N)}.` });
    case 2: {
      const a = [k * 2, n * 2], b = [k * 3, n * 3];
      const odd = pick(rand, bad([[k * 2 + 1, n * 2], [k * 3, n * 3 + 1], [k * 2, n * 3], [k + 2, n + 2], [k * 3 - 1, n * 3]]));
      return mc(rand, { prompt: `Which one is NOT equal to ${F(k, n)}?`, answer: odd, wrongs: [F(...a), F(...b)], n: 3, visual: bars,
        math: { op: "notequal", given: [k, n], equals: [a, b], odd: parseFrac(odd) },
        hint: `Equal fractions come from multiplying the top and bottom by the same number.`, explain: `${F(...a)} and ${F(...b)} come from multiplying by the same number. ${odd} doesn't.` });
    }
    case 3: return ent({ prompt: `Fill in the missing top number: ${F(k, n)} = ?/${N}.`, visual: bars,
      layout: [L.fr(k, n), L.txt("="), L.ffr("t", N)], answer: { t: K }, math,
      hint: `The bottom went from ${n} to ${N}: that's × ${m}. Do the same to the top.`, explain: `${n} × ${m} = ${N}, so ${k} × ${m} = ${K}. ${F(k, n)} = ${F(K, N)}.` });
    case 4: return ent({ prompt: `Fill in the missing bottom number: ${F(k, n)} = ${K}/?.`,
      layout: [L.fr(k, n), L.txt("="), L.ffr(K, "b")], answer: { b: N }, math,
      hint: `The top went from ${k} to ${K}: that's × ${m}. Do the same to the bottom.`, explain: `${k} × ${m} = ${K}, so ${n} × ${m} = ${N}.` });
    case 5: return ent({ prompt: `Make it simpler: ${F(K, N)} = ?/${n}.`,
      layout: [L.fr(K, N), L.txt("="), L.ffr("t", n)], answer: { t: k }, math: { op: "equiv", a: [K, N], b: [k, n] },
      hint: `The bottom went from ${N} down to ${n}: that's ÷ ${m}. Do the same to the top.`, explain: `${N} ÷ ${m} = ${n}, so ${K} ÷ ${m} = ${k}.` });
    case 6: return ent({ prompt: `Multiply the top and the bottom of ${F(k, n)} by ${m}. Type the new fraction.`,
      layout: [L.fr(k, n), L.txt(`× ${m}/${m} =`), L.ffr("t", "b")], answer: { t: K, b: N }, math,
      hint: `Top: ${k} × ${m}. Bottom: ${n} × ${m}.`, explain: `${k} × ${m} = ${K} and ${n} × ${m} = ${N}.` });
    default: return ent({ prompt: `Fill in the missing top number: ${F(k, n)} = ?/${N}.`,
      layout: [L.fr(k, n), L.txt("="), L.ffr("t", N)], answer: { t: K }, math,
      hint: `${n} × ${m} = ${N}. What do you do to the top?`, explain: `${k} × ${m} = ${K}, so ${F(k, n)} = ${F(K, N)}.` });
  }
}
const parseFrac = (s) => s.split("/").map(Number);

const cmpSign = (a, b) => { const d = a[0] * b[1] - b[0] * a[1]; return d === 0 ? "=" : d > 0 ? ">" : "<"; };
function cmpQ(rand, a, b, extra = {}) {
  const answer = cmpSign(a, b);
  return mc(rand, {
    prompt: `Compare ${F(...a)} and ${F(...b)}.`, answer, wrongs: ["<", "=", ">"], n: 3, sym: true,
    visual: { kind: "bars", rows: [{ k: a[0], n: a[1] }, { k: b[0], n: b[1], tone: "b" }] },
    math: { op: "cmp", a, b, answer }, hint: "Look at the bars, or give both fractions the same bottom number.", ...extra,
  });
}
function compare(i, rand) {
  const bench = (rand, above) => {
    const n = pick(rand, [3, 4, 5, 6, 8, 10]);
    const ks = [...Array(n - 1).keys()].map((x) => x + 1).filter((k) => (above ? 2 * k > n : 2 * k < n));
    return [pick(rand, ks), n];
  };
  switch (i) {
    case 0: case 1: {
      const n = pick(rand, [4, 6, 8, 10, 5, 3]);
      let k = int(rand, 1, n - 1);
      if (i === 0 && n % 2 === 0 && rand() < 0.25) k = n / 2;
      const q = i === 0 ? cmpQ(rand, [k, n], [1, 2]) : cmpQ(rand, [1, 2], [k, n]);
      return { ...q, explain: `Half of ${n} is ${n / 2}. ${F(k, n)} has ${k > n / 2 ? "more" : k < n / 2 ? "fewer" : "exactly"} than that, so compare with ½: ${q.answer === "=" ? "equal" : q.answer === "<" ? "less" : "more"}.`.replace("½", "1/2") };
    }
    case 2: {
      let a = bench(rand, false), b = bench(rand, true);
      while (a[1] === b[1]) b = bench(rand, true);
      const flip = rand() < 0.5;
      const q = cmpQ(rand, flip ? b : a, flip ? a : b);
      return { ...q, explain: `${F(...a)} is less than 1/2 and ${F(...b)} is more than 1/2, so ${F(...a)} is the smaller one.` };
    }
    case 3: {
      const d2 = pick(rand, [4, 6, 8, 10, 12]);
      const d1 = pick(rand, [2, 3, 4, 5, 6].filter((d) => d < d2 && d2 % d === 0));
      const a = [int(rand, 1, d1 - 1), d1], b = [int(rand, 1, d2 - 1), d2];
      const t = (a[0] * d2) / d1;
      return ent({ prompt: `To compare ${F(...a)} and ${F(...b)}, give them the same bottom number. ${F(...a)} = ?/${d2}.`,
        visual: { kind: "bars", rows: [{ k: a[0], n: a[1] }, { k: b[0], n: b[1], tone: "b" }] },
        layout: [L.fr(...a), L.txt("="), L.ffr("t", d2)], answer: { t }, math: { op: "equiv", a, b: [t, d2] },
        hint: `${d1} times what is ${d2}? Multiply the top by that too.`, explain: `${d1} × ${d2 / d1} = ${d2}, so ${a[0]} × ${d2 / d1} = ${t}. Now compare ${F(t, d2)} and ${F(...b)}.` });
    }
    case 4: {
      const d2 = pick(rand, [4, 6, 8, 10, 12]);
      const d1 = pick(rand, [2, 3, 4, 5, 6].filter((d) => d < d2 && d2 % d === 0));
      let a = [int(rand, 1, d1 - 1), d1], b = [int(rand, 1, d2 - 1), d2];
      if (rand() < 0.3) b = [(a[0] * d2) / d1, d2]; // sometimes equal
      return rand() < 0.5 ? cmpQ(rand, a, b, { explain: `Same bottom number: ${F((a[0] * d2) / d1, d2)} and ${F(...b)}. ${cmpSign(a, b) === "=" ? "They are equal." : "More parts is bigger."}` })
        : cmpQ(rand, b, a, { explain: `Same bottom number: ${F(...b)} and ${F((a[0] * d2) / d1, d2)}. ${cmpSign(a, b) === "=" ? "They are equal." : "More parts is bigger."}` });
    }
    case 5: {
      const [d1, d2] = pick(rand, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 6], [4, 3]]);
      const c = lcm(d1, d2);
      return ent({ prompt: `What common bottom number could ${F(1, d1)} and ${F(1, d2)} both use? Type one.`, mode: "multiple", divisors: [d1, d2], maxC: 100,
        layout: [L.txt("common bottom number:"), L.fld("c")], answer: { c },
        math: { op: "common", d: [d1, d2], answer: c },
        hint: `Find a number that both ${d1} and ${d2} go into. Count by the bigger one: ${[1, 2, 3].map((x) => x * Math.max(d1, d2)).join(", ")}…`,
        explain: `${c} works: ${d1} × ${c / d1} = ${c} and ${d2} × ${c / d2} = ${c}.` });
    }
    case 6: {
      const [d1, d2] = pick(rand, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [4, 6]]);
      const a = [int(rand, 1, d1 - 1), d1], b = [int(rand, 1, d2 - 1), d2];
      const c = lcm(d1, d2);
      return cmpQ(rand, a, b, { explain: `Use ${c}ths: ${F((a[0] * c) / d1, c)} and ${F((b[0] * c) / d2, c)}. ${cmpSign(a, b) === "=" ? "They're equal." : "Now compare the tops."}`.replace(`${c}ths`, `${c} as the bottom number`) });
    }
    default: {
      const pool = shuffle([[1, 2], [3, 4], [2, 3], [5, 6], [1, 3], [3, 8], [1, 4], [5, 8], [1, 6], [7, 8], [2, 5], [3, 5]], rand);
      const items = [];
      for (const f of pool) if (items.length < 3 && !items.some((g) => sameValue(f, g))) items.push(f);
      const order = items.map((_, x) => x).sort((x, y) => items[x][0] / items[x][1] - items[y][0] / items[y][1]);
      return { type: "order", items: items.map((f) => F(...f)), order, answer: order.join(","),
        prompt: "Tap the fractions in order, from the smallest to the biggest.",
        hint: "Compare each one with 1/2, or give them all the same bottom number.",
        explain: `From smallest to biggest: ${order.map((x) => F(...items[x])).join(", ")}.`, math: { op: "order" } };
    }
  }
}

function decompose(i, rand) {
  // The bar picture shows k of n parts (never more than one whole), so k stays <= n here.
  // "Which is NOT a way to make k/n" needs k >= 4 (to have two other true splits), so it never uses thirds.
  const n = pick(rand, i === 2 ? [4, 5, 6, 8] : i < 3 ? [3, 4, 5, 6, 8] : [4, 5, 6, 8, 10, 12]);
  const sumText = (parts) => parts.map((p) => F(p, n)).join(" + ");
  const bars = (k) => ({ kind: "bars", rows: [{ k, n }] });
  switch (i) {
    case 0: {
      const k = int(rand, 2, Math.min(n - 1, 5));
      const units = Array(k).fill(1);
      return mc(rand, { prompt: `Which one breaks ${F(k, n)} into ${partNamePlural(n)}?`, answer: sumText(units),
        wrongs: [sumText(Array(k - 1).fill(1)), sumText(Array(k + 1).fill(1)), sumText([k, 1]).replace(`${F(k, n)}`, F(k, n + 1))], n: 3,
        visual: bars(k), math: { op: "units", k, n, answer: sumText(units) },
        hint: `${F(k, n)} means ${k} pieces. Each piece is ${F(1, n)}.`, explain: `${F(k, n)} = ${sumText(units)}: ${k} pieces of ${F(1, n)}.` });
    }
    case 1: case 4: {
      const k = int(rand, Math.min(4, n), n);
      const p1 = int(rand, 1, k - 2), p2 = int(rand, 1, k - p1 - 1), t = k - p1 - p2;
      const front = i === 4;
      return ent({ prompt: `Fill in the missing number so the pieces add up to ${F(k, n)}.`, visual: bars(k),
        layout: front ? [L.fr(k, n), L.txt("="), L.ffr("t", n), L.txt("+"), L.fr(p1, n), L.txt("+"), L.fr(p2, n)]
          : [L.fr(k, n), L.txt("="), L.fr(p1, n), L.txt("+"), L.fr(p2, n), L.txt("+"), L.ffr("t", n)],
        answer: { t }, math: { op: "sumfr", n, terms: [p1, p2, t], total: k },
        hint: `${p1} + ${p2} + ? must make ${k}.`, explain: `${p1} + ${p2} + ${t} = ${k}, so ${F(k, n)} = ${F(p1, n)} + ${F(p2, n)} + ${F(t, n)}.` });
    }
    case 2: {
      const k = int(rand, 4, n);
      const a1 = int(rand, 1, k - 1), b1 = int(rand, 1, k - 1);
      let a2 = int(rand, 1, k - 1); while (a2 === a1 || a2 === k - a1) a2 = int(rand, 1, k - 1);
      const good1 = sumText([a1, k - a1]), good2 = sumText([a2, k - a2]);
      let bad = sumText([b1, k - b1 + (rand() < 0.5 ? 1 : -1)]);
      if (k - b1 - 1 < 1) bad = sumText([b1, k - b1 + 1]);
      return mc(rand, { prompt: `Which one is NOT a way to make ${F(k, n)}?`, answer: bad, wrongs: [good1, good2], n: 3, visual: bars(k),
        math: { op: "notdecomp", n, k, odd: bad }, hint: `Add up the top numbers. They should make ${k}.`, explain: `The top numbers of the others add up to ${k}. This one doesn't.` });
    }
    case 3: {
      const k = int(rand, 3, n), p = int(rand, 1, k - 1);
      return ent({ prompt: `Fill in the missing number: ${F(k, n)} = ${F(p, n)} + ?/${n}.`, visual: bars(k),
        layout: [L.fr(k, n), L.txt("="), L.fr(p, n), L.txt("+"), L.ffr("t", n)], answer: { t: k - p }, math: { op: "sumfr", n, terms: [p, k - p], total: k },
        hint: `${p} and how many more make ${k}?`, explain: `${p} + ${k - p} = ${k}, so ${F(k, n)} = ${F(p, n)} + ${F(k - p, n)}.` });
    }
    case 5: {
      const p = int(rand, 1, n - 1);
      return ent({ prompt: `One whole is ${F(n, n)}. Fill in the missing number: 1 = ${F(p, n)} + ?/${n}.`, visual: bars(n),
        layout: [L.num(1), L.txt("="), L.fr(p, n), L.txt("+"), L.ffr("t", n)], answer: { t: n - p }, math: { op: "sumfr", n, terms: [p, n - p], total: n },
        hint: `A whole is ${n}/${n}. ${p} and how many more make ${n}?`, explain: `${p} + ${n - p} = ${n}, and ${F(n, n)} is one whole.` });
    }
    case 6: {
      const k = int(rand, 4, n - 1 > 4 ? n - 1 : n);
      return ent({ prompt: `Break ${F(k, n)} into two pieces. Type any two numbers that add up to ${k}.`, mode: "sum", sumIds: ["a", "b"], total: k,
        visual: bars(k), layout: [L.fr(k, n), L.txt("="), L.ffr("a", n), L.txt("+"), L.ffr("b", n)], answer: { a: 1, b: k - 1 },
        math: { op: "sumfr", n, terms: [1, k - 1], total: k }, hint: `Pick a number, then find what goes with it to make ${k}.`,
        explain: `Any two numbers that add up to ${k} work, like 1 and ${k - 1}.` });
    }
    default: {
      const w = pick(rand, [1, 2]), k = int(rand, 1, n - 1);
      const m = [3, 4, 5, 6, 8].includes(n) ? n : 4;
      const nn = m, kk = Math.min(k, nn - 1);
      return ent({ prompt: `${mixedStr(w, kk, nn)} = ${F(w * nn, nn)} + ?/${nn}. Fill in the missing number.`,
        layout: [L.txt(`${mixedStr(w, kk, nn)} = ${w * nn}/${nn} +`), L.ffr("t", nn)], answer: { t: kk },
        math: { op: "mixsplit", w, k: kk, n: nn }, hint: `${wholes(w)} is ${w * nn}/${nn}. What's left over?`,
        explain: `${mixedStr(w, kk, nn)} is ${wholes(w)} and ${F(kk, nn)}. ${wholes(w)} = ${F(w * nn, nn)}.` });
    }
  }
}
/** "1 whole", "2 wholes". */
const wholes = (w) => `${w} whole${w === 1 ? "" : "s"}`;
const partNamePlural = (n) => ({ 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths" }[n] ?? "pieces");

function addsub(i, rand) {
  const n = pick(rand, i < 3 ? [3, 4, 5, 6, 8] : [3, 4, 5, 6, 8, 10, 12]);
  const sub = i % 2 === 1 && i !== 5 && i !== 7;
  const vis = (...ks) => ({ kind: "bars", rows: ks.map((k, x) => ({ k, n, tone: x ? "b" : "" })) });
  const word = (a, b, op) => `${F(a, n)} ${op} ${F(b, n)}`;
  if (i === 7) {
    const k = int(rand, 1, n - 1);
    return ent({ prompt: `One whole is ${F(n, n)}. What is 1 − ${F(k, n)}?`, mode: "value", value: [n - k, n], valueIds: ["t", "b"],
      layout: [L.num(1), L.txt("−"), L.fr(k, n), L.txt("="), L.ffr("t", "b")], answer: { t: n - k, b: n },
      math: { op: "sub", a: [n, n], b: [k, n], r: [n - k, n] }, hint: `Think of 1 as ${n}/${n}. Then subtract the tops.`, explain: `1 = ${F(n, n)}, so ${n} − ${k} = ${n - k}: ${F(n - k, n)}.` });
  }
  if (i === 5) {
    const a = int(rand, Math.ceil(n / 2) + 1, n - 1), b = int(rand, n - a + 1, n - 1);
    return ent({ prompt: `Add: ${word(a, b, "+")}. The answer is more than 1 whole.`, mode: "value", value: [a + b, n], valueIds: ["t", "b"],
      layout: [L.fr(a, n), L.txt("+"), L.fr(b, n), L.txt("="), L.ffr("t", "b")], answer: { t: a + b, b: n },
      math: { op: "add", a: [a, n], b: [b, n], r: [a + b, n] }, hint: "Add the tops. Keep the bottom number the same.", explain: `${a} + ${b} = ${a + b}, and the pieces stay ${n}ths: ${F(a + b, n)}.` });
  }
  if (sub) {
    const a = int(rand, 2, n - 1), b = int(rand, 1, a - 1);
    const r = [a - b, n];
    if (i === 1) return mc(rand, { prompt: `${word(a, b, "−")} = ?`, answer: F(...r), visual: vis(a, b),
      wrongs: [F(a - b, 1), F(a - b, 0 + n - n || 1), F(a - b, n - b), F(a + b, n), F(a - b + 1, n), F(a - b, 2 * n)].filter((s) => !/\/0$|\/1$/.test(s)), math: { op: "sub", a: [a, n], b: [b, n], r },
      hint: "Subtract the tops. The pieces stay the same size, so the bottom stays the same.", explain: `${a} − ${b} = ${a - b}. The bottom stays ${n}: ${F(...r)}.` });
    return ent({ prompt: `Subtract: ${word(a, b, "−")}.`, mode: i === 3 ? "exact" : "value", value: r, valueIds: ["t", "b"],
      layout: i === 3 ? [L.fr(a, n), L.txt("−"), L.fr(b, n), L.txt("="), L.ffr("t", n)] : [L.fr(a, n), L.txt("−"), L.fr(b, n), L.txt("="), L.ffr("t", "b")],
      answer: i === 3 ? { t: a - b } : { t: a - b, b: n }, math: { op: "sub", a: [a, n], b: [b, n], r },
      hint: "Subtract the tops. Keep the bottom number the same.", explain: `${a} − ${b} = ${a - b}, so the answer is ${F(...r)}.` });
  }
  if (i === 6) {
    const x = who(rand), y = who(rand);
    const a = int(rand, 1, n - 2), b = int(rand, 1, n - 1 - a);
    return mc(rand, { prompt: `${x} ate ${F(a, n)} of the pie and ${y} ate ${F(b, n)}. How much did they eat in all?`, answer: F(a + b, n),
      wrongs: [F(a + b, 2 * n), F(a + b + 1, n), F(Math.max(1, a - b || 1) + 0, n) === F(a + b, n) ? F(a + b + 2, n) : F(Math.max(1, Math.abs(a - b)), n), F(a * b || 1, n)], visual: vis(a, b),
      math: { op: "add", a: [a, n], b: [b, n], r: [a + b, n] }, hint: "Add the tops. Keep the bottom.", explain: `${a} + ${b} = ${a + b}, so they ate ${F(a + b, n)} of the pie.` });
  }
  const a = int(rand, 1, n - 2), b = int(rand, 1, n - 1 - a);
  const r = [a + b, n];
  if (i === 0) return mc(rand, { prompt: `${word(a, b, "+")} = ?`, answer: F(...r), visual: vis(a, b),
    wrongs: [F(a + b, 2 * n), F(a + b + 1, n), F(a + b - 1 || a + b + 2, n), F(a + b, n + 1), F(a, n + n)], math: { op: "add", a: [a, n], b: [b, n], r },
    hint: "Add the tops. The pieces stay the same size, so the bottom stays the same.", explain: `${a} + ${b} = ${a + b}. The bottom stays ${n}: ${F(...r)}.` });
  return ent({ prompt: `Add: ${word(a, b, "+")}.`, mode: i === 2 ? "exact" : "value", value: r, valueIds: ["t", "b"],
    layout: i === 2 ? [L.fr(a, n), L.txt("+"), L.fr(b, n), L.txt("="), L.ffr("t", n)] : [L.fr(a, n), L.txt("+"), L.fr(b, n), L.txt("="), L.ffr("t", "b")],
    answer: i === 2 ? { t: a + b } : { t: a + b, b: n }, math: { op: "add", a: [a, n], b: [b, n], r },
    hint: "Add the tops. Keep the bottom number the same.", explain: `${a} + ${b} = ${a + b}, so the answer is ${F(...r)}.` });
}

function mixed(i, rand) {
  const n = pick(rand, i < 4 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8]);
  const w = i < 4 ? int(rand, 1, 3) : int(rand, 2, 5), k = int(rand, 1, n - 1), K = w * n + k;
  const math = { op: "mixconv", w, k, n, K };
  const vis = { kind: "mixed", w, k, n };
  switch (i) {
    case 0: return mc(rand, { prompt: `Write ${mixedStr(w, k, n)} as one fraction.`, answer: F(K, n), visual: vis,
      wrongs: [`${w}${k}/${n}`, F(w + k, n), F(w * n, n), F(K, n + 1), F(K - k + (n - k), n)].filter((s) => s !== F(K, n)), math,
      hint: `Each whole is ${F(n, n)}. Count all the ${partNamePlural(n)}.`, explain: `${w} × ${n} = ${w * n}, and ${w * n} + ${k} = ${K}. So ${mixedStr(w, k, n)} = ${F(K, n)}.` });
    case 1: case 4: return ent({ prompt: `${mixedStr(w, k, n)} = ?/${n}. Fill in the top number.`, visual: vis,
      layout: [L.txt(`${mixedStr(w, k, n)} =`), L.ffr("t", n)], answer: { t: K }, math,
      hint: `${wholes(w)} is ${w} × ${n}. Then add ${k} more.`, explain: `${w} × ${n} = ${w * n}, and ${w * n} + ${k} = ${K}.` });
    case 2: return mc(rand, { prompt: `Write ${F(K, n)} as a mixed number.`, answer: mixedStr(w, k, n), visual: vis,
      wrongs: [mixedStr(w + 1, k, n), mixedStr(w, n - k, n), `${k} ${w}/${n}`, mixedStr(Math.max(1, w - 1), k, n)].filter((s) => s !== mixedStr(w, k, n)), math,
      hint: `How many wholes fit? Each whole is ${n} pieces.`, explain: `${K} ÷ ${n} = ${w} with ${k} left over, so ${F(K, n)} = ${mixedStr(w, k, n)}.` });
    case 3: case 5: return ent({ prompt: `Write ${F(K, n)} as a mixed number.`, visual: vis,
      layout: [L.fr(K, n), L.txt("="), L.fld("w"), L.ffr("t", n)], answer: { w, t: k }, math,
      hints: { w: `How many groups of ${n} fit in ${K}?`, t: "What's left over is the top of the fraction." },
      hint: `Divide ${K} by ${n}. The answer is the whole number; what's left over is the top.`, explain: `${K} ÷ ${n} = ${w} with ${k} left over: ${mixedStr(w, k, n)}.` });
    case 6: return mc(rand, { prompt: `Which one is the same as ${mixedStr(w, k, n)}?`, answer: F(K, n),
      wrongs: [F(K + 1, n), F(K - 1, n), `${w}${k}/${n}`, F(w + k, n)], math, visual: vis,
      hint: "Turn the wholes into pieces first.", explain: `${w} × ${n} + ${k} = ${K}, so it's ${F(K, n)}.` });
    default: {
      const nn = pick(rand, [2, 3, 4]);
      const T = nn + int(rand, 1, nn - 1); // between 1 and 2
      return { type: "place", n: nn, max: 2, tk: T, ticks: true, label: F(T, nn), answer: T,
        prompt: `Tap where ${F(T, nn)} goes on the number line from 0 to 2.`,
        hint: `The line has ${nn} jumps between each whole number. Count ${T} jumps from 0.`,
        explain: `${F(T, nn)} is ${mixedStr(1, T - nn, nn)}: one whole, then ${T - nn} more jump${T - nn > 1 ? "s" : ""}.`, math: { op: "place", n: nn, k: T, max: 2 } };
    }
  }
}

function mixedop(i, rand) {
  const n = pick(rand, [3, 4, 5, 6, 8, 10]);
  const add = [0, 2, 3, 4, 6, 7].includes(i);
  const regroup = i >= 4;
  let w1, k1, w2, k2, w, t;
  if (add) {
    w1 = int(rand, 1, 3); w2 = int(rand, 1, 3);
    if (regroup) { k1 = int(rand, Math.ceil(n / 2), n - 1); k2 = int(rand, n - k1 + 1, n - 1); w = w1 + w2 + 1; t = k1 + k2 - n; }
    else { k1 = int(rand, 1, n - 2); k2 = int(rand, 1, n - 1 - k1); w = w1 + w2; t = k1 + k2; }
  } else if (regroup) {
    w2 = int(rand, 1, 2); w1 = w2 + int(rand, 2, 3); k1 = int(rand, 1, n - 2); k2 = int(rand, k1 + 1, n - 1); w = w1 - w2 - 1; t = k1 + n - k2;
  } else {
    w2 = int(rand, 1, 2); w1 = w2 + int(rand, 1, 3); k2 = int(rand, 1, n - 2); k1 = int(rand, k2 + 1, n - 1); w = w1 - w2; t = k1 - k2;
  }
  const op = add ? "+" : "−";
  const expr = `${mixedStr(w1, k1, n)} ${op} ${mixedStr(w2, k2, n)}`;
  const math = { op: "mixop", sign: add ? 1 : -1, a: [w1, k1, n], b: [w2, k2, n], r: [w, t, n] };
  const how = add ? (regroup ? `Add the wholes, add the pieces. If the pieces make a whole or more, trade ${n} pieces for 1 whole.` : "Add the wholes, then add the pieces.")
    : (regroup ? `You can't take ${k2} pieces from ${k1}. Trade 1 whole for ${n} pieces first.` : "Subtract the wholes, then subtract the pieces.");
  const explain = add ? (regroup ? `${w1} + ${w2} = ${wholes(w1 + w2)}, ${k1} + ${k2} = ${k1 + k2} piece${k1 + k2 === 1 ? "" : "s"}. That's one more whole and ${t} left: ${mixedStr(w, t, n)}.` : `${w1} + ${w2} = ${wholes(w)} and ${k1} + ${k2} = ${t} piece${t === 1 ? "" : "s"}: ${mixedStr(w, t, n)}.`)
    : (regroup ? `Trade a whole for ${n} pieces: ${k1} + ${n} = ${k1 + n} pieces, minus ${k2} is ${t}. Wholes: ${w1 - 1} − ${w2} = ${w}. So ${mixedStr(w, t, n)}.` : `${w1} − ${w2} = ${wholes(w)} and ${k1} − ${k2} = ${t} piece${t === 1 ? "" : "s"}: ${mixedStr(w, t, n)}.`);
  const vis = { kind: "mixed", w: w1, k: k1, n };
  if (i === 2) return mc(rand, { prompt: `${expr} = ?`, answer: mixedStr(w, t, n), visual: vis,
    wrongs: [mixedStr(w + 1, t, n), mixedStr(w, Math.min(t + 1, n - 1), n), mixedStr(Math.max(w - 1, 1), t, n), mixedStr(w, t, n * 2)].filter((s) => s !== mixedStr(w, t, n)), math, hint: how, explain });
  if (i === 6) {
    const x = who(rand);
    return ent({ prompt: add ? `${x} walked ${mixedStr(w1, k1, n)} miles on Saturday and ${mixedStr(w2, k2, n)} miles on Sunday. How far in all?`
      : `${x} had ${mixedStr(w1, k1, n)} yards of ribbon and used ${mixedStr(w2, k2, n)} yards. How much is left?`,
    layout: [L.fld("w"), L.ffr("t", n)], answer: { w, t }, math, hints: {}, hint: how, explain });
  }
  const ids = i === 7 ? [L.fld("w"), L.ffr("t", "b")] : [L.fld("w"), L.ffr("t", n)];
  return ent({ prompt: `${expr} = ?`, layout: [L.txt(`${expr} =`), ...ids], visual: vis, answer: i === 7 ? { w, t, b: n } : { w, t }, math, hint: how, explain });
}

function times(i, rand) {
  const n = pick(rand, [3, 4, 5, 6, 8, 10]);
  const m = i < 3 ? int(rand, 2, 4) : int(rand, 3, 6);
  let k = i === 0 ? 1 : int(rand, 2, n - 1);
  if (i === 0) k = 1;
  const T = m * k;
  const math = { op: "timesw", m, f: [k, n], r: [T, n] };
  const vis = { kind: "groups", times: m, k, n };
  const sum = Array(m).fill(F(k, n)).join(" + ");
  const expl = `${m} × ${F(k, n)} = ${sum} = ${F(T, n)}. Multiply the top by ${m}; the bottom stays ${n}.`;
  const mixedForm = T > n && T % n !== 0;
  switch (i) {
    case 0: return mc(rand, { prompt: `${m} × ${F(1, n)} = ?`, answer: F(m, n), visual: { kind: "groups", times: m, k: 1, n },
      wrongs: [F(1, m * n), F(m, m * n), F(m + 1, n), F(n, m)], math: { op: "timesw", m, f: [1, n], r: [m, n] },
      hint: `${m} groups of ${F(1, n)}. Count the pieces.`, explain: `${m} pieces of ${F(1, n)} make ${F(m, n)}.` });
    case 1: return ent({ prompt: `${m} × ${F(k, n)} = ${sum} = ?/${n}.`, visual: vis, layout: [L.txt(`${m} × ${F(k, n)} =`), L.ffr("t", n)], answer: { t: T }, math, hint: `${m} groups of ${k} pieces: ${m} × ${k}.`, explain: expl });
    case 2: return mc(rand, { prompt: `${m} × ${F(k, n)} = ?`, answer: F(T, n), visual: vis,
      wrongs: [F(T, m * n), F(k + m, n), F(T, n * k), F(k, m * n)].filter((s) => !/^\d+\/0$/.test(s)), math, hint: "Multiply the top number. The pieces stay the same size.", explain: expl });
    case 3: return ent({ prompt: `${m} × ${F(k, n)} = ?`, visual: vis, mode: "value", value: [T, n], valueIds: ["t", "b"], layout: [L.txt(`${m} × ${F(k, n)} =`), L.ffr("t", "b")], answer: { t: T, b: n }, math,
      hint: `Multiply the top by ${m}. Keep the bottom.`, explain: expl });
    case 4: case 6: {
      const kk = int(rand, Math.floor(n / 2) + 1, n - 1), mm = int(rand, 2, 5);
      let TT = mm * kk;
      if (TT % n === 0) return times(i, rand);
      const w = Math.floor(TT / n), t = TT % n;
      return ent({ prompt: `${mm} × ${F(kk, n)} = ${F(TT, n)}. Write it as a mixed number.`, visual: { kind: "groups", times: mm, k: kk, n },
        layout: [L.txt(`${mm} × ${F(kk, n)} = ${F(TT, n)} =`), L.fld("w"), L.ffr("t", n)], answer: { w, t },
        math: { op: "timesw", m: mm, f: [kk, n], r: [TT, n], mixed: [w, t] }, hint: `How many wholes fit in ${TT} pieces of ${partNamePlural(n)}? ${n} pieces make a whole.`,
        explain: `${TT} ÷ ${n} = ${w} with ${t} left over: ${mixedStr(w, t, n)}.` });
    }
    case 5: {
      const x = who(rand), thing = pick(rand, ["cups of flour", "yards of ribbon", "pounds of apples", "cups of juice"]);
      return ent({ prompt: `${x} needs ${F(k, n)} of a ${thing.split(" ")[0] === "cups" ? "cup" : thing.split(" ")[0] === "yards" ? "yard" : "pound"} for each basket. For ${m} baskets, how many ${thing.split(" ")[0]}?`,
        mode: "value", value: [T, n], valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: T, b: n }, math, hint: `${m} groups of ${F(k, n)}: multiply the top by ${m}.`, explain: expl });
    }
    default: return mc(rand, { prompt: `Which is the same as ${m} × ${F(k, n)}?`, answer: F(T, n),
      wrongs: [F(T, m * n), F(k, m * n), F(k + m, n + m), F(T + 1, n), F(k * n, m)], math, visual: vis, hint: "Count how many pieces in all.", explain: expl });
  }
}

const dec = (hundredths) => { const s = (hundredths / 100).toFixed(2); return s.endsWith("0") ? s.slice(0, -1) : s; };
function tenths(i, rand) {
  const k = int(rand, 1, 9);
  switch (i) {
    case 0: return mc(rand, { prompt: "What decimal is shaded?", answer: `0.${k}`, visual: { kind: "bars", rows: [{ k, n: 10 }] },
      wrongs: [`0.0${k}`, `${k}.0`, `0.${k === 9 ? 8 : k + 1}`, `${k}`], math: { op: "tenths", k, answer: `0.${k}` },
      hint: "The bar has 10 equal parts. Each is one tenth, 0.1.", explain: `${k} of 10 parts is ${F(k, 10)}, which is 0.${k}.` });
    case 1: return mc(rand, { prompt: `Which decimal is ${F(k, 10)}?`, answer: `0.${k}`, visual: { kind: "bars", rows: [{ k, n: 10 }] },
      wrongs: [`0.0${k}`, `${k}.0`, `${k}.${k}`, `0.${k}0${k}`], math: { op: "tenths", k, answer: `0.${k}` },
      hint: "Tenths are the first number after the decimal point.", explain: `${F(k, 10)} = 0.${k}: ${k} tenths.` });
    case 2: return ent({ prompt: `Write ${F(k, 10)} as a decimal.`, keys: "dec", layout: [L.fr(k, 10), L.txt("="), L.fld("d")], answer: { d: k / 10 },
      math: { op: "tenths", k, answer: `0.${k}` }, hint: "Tenths go right after the decimal point: 0.__", explain: `${F(k, 10)} = 0.${k}.` });
    case 3: {
      const s = pick(rand, [13, 27, 34, 46, 58, 62, 71, 85, 39, 93]);
      return mc(rand, { prompt: "What fraction of the grid is shaded?", answer: F(s, 100), visual: { kind: "grid", k: s },
        wrongs: [F(s, 10), F(100 - s, 100), F(Number(String(s).split("").reverse().join("")), 100), F(s, 1000 / 10 + 100)].filter((x) => !/^\d+\/200$/.test(x)), math: { op: "hund", s, answer: F(s, 100) },
        hint: "The grid has 100 small squares. Count the shaded ones.", explain: `${s} of 100 squares are shaded: ${F(s, 100)}.` });
    }
    case 4: {
      const t = int(rand, 1, 9);
      return ent({ prompt: `${F(t, 10)} = ?/100. Fill in the top number.`, visual: { kind: "bars", rows: [{ k: t, n: 10 }, { k: t * 10, n: 100, tone: "b" }] },
        layout: [L.fr(t, 10), L.txt("="), L.ffr("t", 100)], answer: { t: t * 10 }, math: { op: "equiv", a: [t, 10], b: [t * 10, 100] },
        hint: "Cut each tenth into 10 smaller pieces. That's × 10 on top and bottom.", explain: `${t} × 10 = ${t * 10}, so ${F(t, 10)} = ${F(t * 10, 100)}.` });
    }
    case 5: {
      const h = pick(rand, [3, 7, 9, 5, 4, 8, 6, 2].map((x) => x)) + (rand() < 0.5 ? 0 : 10 * int(rand, 1, 8));
      return ent({ prompt: `Write ${F(h, 100)} as a decimal.`, keys: "dec", layout: [L.fr(h, 100), L.txt("="), L.fld("d")], answer: { d: h / 100 },
        math: { op: "hund", s: h, answer: dec(h) }, hint: h < 10 ? "Hundredths take two places after the point: 0.0_" : "Hundredths take two places after the decimal point.",
        explain: `${F(h, 100)} = ${(h / 100).toFixed(2)}.` });
    }
    case 6: {
      const s = pick(rand, [45, 6, 72, 18, 35, 90, 9, 64]);
      const d = (s / 100).toFixed(2);
      return mc(rand, { prompt: `Which fraction is the same as ${d}?`, answer: F(s, 100), wrongs: [F(s, 10), F(Number(d.replace(".", "").split("").reverse().join("")) || s + 1, 100), F(s, 1000), F(100 - s, 100)].filter((x) => x !== F(s, 100)),
        math: { op: "hund", s, answer: F(s, 100) }, hint: "Hundredths are the first two numbers after the decimal point.", explain: `${d} is ${s} hundredths: ${F(s, 100)}.` });
    }
    default: {
      const t = int(rand, 1, 9);
      return ent({ prompt: `Write ${t / 10} as tenths and then as hundredths.`, layout: [L.txt(`${t / 10} =`), L.ffr("a", 10), L.txt("="), L.ffr("b", 100)], answer: { a: t, b: t * 10 },
        math: { op: "tenths2", k: t }, hints: { a: "Tenths: the number after the point.", b: "Hundredths: tenths × 10." }, hint: "Tenths first, then multiply by 10.",
        explain: `${t / 10} = ${F(t, 10)} = ${F(t * 10, 100)}.` });
    }
  }
}

function decimals(i, rand) {
  const cmpDec = (a, b, explain, hint) => { // a, b in hundredths
    const answer = a === b ? "=" : a > b ? ">" : "<";
    return mc(rand, { prompt: `Compare ${dec(a)} and ${dec(b)}.`, answer, wrongs: ["<", "=", ">"], n: 3, sym: true, math: { op: "cmpdec", a, b, answer }, hint, explain });
  };
  switch (i) {
    case 0: { let a = int(rand, 1, 9), b; do b = int(rand, 1, 9); while (a === b); const q = cmpDec(a * 10, b * 10, `${a} tenths and ${b} tenths: ${a > b ? "more" : "fewer"} tenths is ${a > b ? "bigger" : "smaller"}.`, "Count the tenths. More tenths is bigger.");
      return { ...q, visual: { kind: "bars", rows: [{ k: a, n: 10 }, { k: b, n: 10, tone: "b" }] } }; }
    case 1: { const t = int(rand, 1, 9), h = pick(rand, [t * 10 - int(rand, 1, 9), t * 10 + int(rand, 1, 9)]);
      const hh = Math.max(1, Math.min(99, h));
      if (hh === t * 10) return decimals(i, rand);
      return cmpDec(t * 10, hh, `${dec(t * 10)} is ${t * 10} hundredths. Compare ${t * 10} and ${hh} hundredths.`, "Make both hundredths: 0.3 is the same as 0.30."); }
    case 2: { const t = int(rand, 1, 9); return cmpDec(t * 10, t * 10, `${t / 10} and ${(t / 10).toFixed(2)} are the same: ${t} tenths is ${t * 10} hundredths.`, "Add a zero at the end: 0.6 = 0.60."); }
    case 3: case 7: {
      let list;
      do { const t = int(rand, 2, 9); list = [t * 10, t * 10 - int(rand, 1, Math.min(9, t * 10 - 1)), int(rand, 1, 9)]; } while (new Set(list).size < 3 || list.some((x) => x < 1 || x > 99));
      if (i === 7) {
        const [a, b] = list; if (rand() < 0.5) return cmpDec(b, a, `Compare in hundredths: ${b} and ${a}.`, "Make both hundredths: 0.4 is 0.40.");
        return cmpDec(a, b, `Compare in hundredths: ${a} and ${b}.`, "Make both hundredths: 0.4 is 0.40.");
      }
      const best = Math.max(...list);
      return mc(rand, { prompt: `Which number is the biggest?`, answer: dec(best), wrongs: list.map(dec), n: 3, math: { op: "biggest", list, answer: best },
        hint: "Write each with hundredths: 0.4 = 0.40. Then compare.", explain: `${dec(best)} = ${best} hundredths, the most.` });
    }
    case 4: {
      let list;
      do { const t = int(rand, 2, 8); list = [t * 10, t * 10 - int(rand, 1, 9), int(rand, 1, 9) * 10 + (rand() < 0.5 ? 0 : 5)]; } while (new Set(list).size < 3 || list.some((x) => x < 1 || x > 99));
      const order = list.map((_, x) => x).sort((x, y) => list[x] - list[y]);
      return { type: "order", items: list.map(dec), order, answer: order.join(","), prompt: "Tap the numbers in order, from the smallest to the biggest.",
        hint: "Write each with hundredths: 0.4 = 0.40.", explain: `From smallest to biggest: ${order.map((x) => dec(list[x])).join(", ")}.`, math: { op: "orderdec", list, order } };
    }
    case 5: { const t = int(rand, 1, 9);
      return { type: "place", n: 10, max: 1, tk: t, ticks: true, label: `0.${t}`, answer: t, prompt: `Tap where 0.${t} goes on the number line.`,
        hint: "The line from 0 to 1 has 10 equal jumps. Each jump is 0.1.", explain: `0.${t} is ${t} tenths: ${t} jumps from 0.`, math: { op: "place", n: 10, k: t, max: 1 } }; }
    default: {
      const t = int(rand, 1, 9), h = int(rand, 1, 9);
      return ent({ prompt: `${F(t, 10)} + ${F(h, 100)} = ? Write the answer as a decimal.`, keys: "dec", layout: [L.fr(t, 10), L.txt("+"), L.fr(h, 100), L.txt("="), L.fld("d")], answer: { d: (t * 10 + h) / 100 },
        math: { op: "tenths-add", t, h }, hint: `${F(t, 10)} = ${F(t * 10, 100)}. Then add the hundredths.`, explain: `${F(t, 10)} = ${F(t * 10, 100)}. ${t * 10} + ${h} = ${t * 10 + h}, so ${F(t * 10 + h, 100)} = ${((t * 10 + h) / 100).toFixed(2)}.` });
    }
  }
}

// ───────── Grade 5 ─────────

const PAIRS_EASY = [[2, 4], [2, 6], [2, 8], [3, 6], [4, 8], [5, 10], [2, 10], [3, 12], [4, 12], [6, 12]];
const PAIRS_HARD = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 8], [4, 6], [5, 6]];
function unlikePair(rand, easy, subtract) {
  for (;;) {
    const [d1, d2] = pick(rand, easy ? PAIRS_EASY : PAIRS_HARD);
    const flip = rand() < 0.5;
    const da = flip ? d2 : d1, db = flip ? d1 : d2;
    const a = [int(rand, 1, da - 1), da], b = [int(rand, 1, db - 1), db];
    const D = lcm(da, db);
    const A = (a[0] * D) / da, B = (b[0] * D) / db;
    if (subtract && A <= B) continue;
    if (!subtract && !easy && A + B > 2 * D) continue;
    if (sameValue(a, b) && subtract) continue;
    return { a, b, D, A, B, r: [subtract ? A - B : A + B, D] };
  }
}
function unlike(i, rand, subtract) {
  const easy = i < 4;
  const { a, b, D, A, B, r } = unlikePair(rand, easy || i === 0, subtract);
  const op = subtract ? "−" : "+";
  const math = { op: subtract ? "sub" : "add", a, b, r };
  const how = `Give them the same bottom number, ${D}: ${F(a[0], a[1])} = ${F(A, D)} and ${F(...b)} = ${F(B, D)}. Then ${subtract ? "subtract" : "add"} the tops.`;
  const explain = `${F(A, D)} ${op} ${F(B, D)} = ${F(r[0], D)}. ${reduce(r)[1] !== D ? `That's also ${F(...reduce(r))}.` : ""}`.trim();
  const vis = { kind: "bars", rows: [{ k: a[0], n: a[1] }, { k: b[0], n: b[1], tone: "b" }] };
  const expr = `${F(...a)} ${op} ${F(...b)}`;
  const trapTop = subtract ? Math.abs(a[0] - b[0]) : a[0] + b[0];
  const wrongs = [F(trapTop, subtract ? Math.abs(a[1] - b[1]) || 1 : a[1] + b[1]), F(trapTop, D), F(r[0] + 1, D), F(Math.max(1, r[0] - 1), D), F(r[0], D * 2)].filter((s) => !sameValue(parseFrac(s), r) && !/\/0$/.test(s));
  if (i === 0) return mc(rand, { prompt: `${expr} = ?`, answer: F(...r), visual: vis, wrongs, math, hint: how, explain });
  if (i === 1) return ent({ prompt: `Rename ${F(...a)} so it has ${D} as the bottom number. ${F(...a)} = ?/${D}.`, visual: vis,
    layout: [L.fr(...a), L.txt("="), L.ffr("t", D)], answer: { t: A }, math: { op: "equiv", a, b: [A, D] }, hint: `${a[1]} × ${D / a[1]} = ${D}. Do the same to the top.`, explain: `${a[0]} × ${D / a[1]} = ${A}.` });
  if (i === 3) return mc(rand, { prompt: `${expr} = ?`, answer: F(...r), wrongs, math, visual: vis, hint: how, explain });
  if (i === 7) {
    const x = who(rand), y = who(rand);
    return ent({ prompt: subtract ? `${x} had ${F(...a)} of a pizza. ${x} gave ${F(...b)} of the pizza to ${y}. How much pizza does ${x} have left?`
      : `${x} ate ${F(...a)} of a pizza and ${y} ate ${F(...b)} of the same pizza. How much did they eat in all?`,
    mode: "value", value: r, valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: r[0], b: D }, math, hint: how, explain });
  }
  return ent({ prompt: `${expr} = ?`, mode: "value", value: r, valueIds: ["t", "b"], visual: i < 4 ? vis : undefined,
    layout: [L.txt(`${expr} =`), L.ffr("t", "b")], answer: { t: r[0], b: D }, math, hint: how, explain });
}

function division(i, rand) {
  const a = int(rand, 1, i < 4 ? 4 : 7), bigger = i >= 5;
  let b = int(rand, 2, 8);
  if (bigger) { b = int(rand, 2, 4); while (a <= b) { return division(i, rand); } }
  else while (b <= a) b = int(rand, 2, 8);
  const r = [a, b], math = { op: "divw", a, b, r };
  const mixedOk = a % b !== 0;
  const kids = who(rand);
  const share = `${a} ÷ ${b}`;
  const expl = `Sharing ${a} among ${b} makes ${F(a, b)} each, because the ${wholes(a)} ${a === 1 ? "is" : "are each"} cut into ${b} pieces and everyone gets one. ${share} = ${F(a, b)}.`;
  switch (i) {
    case 0: return mc(rand, { prompt: `${numWord(a)} pizza${a > 1 ? "s" : ""} shared fairly by ${b} kids. How much does each kid get?`, answer: F(a, b), visual: { kind: "share", pizzas: a, kids: b },
      wrongs: [F(b, a), F(1, b), F(a, a + b), F(a + 1, b)].filter((s) => s !== F(a, b)), math, hint: "Cut each pizza into equal pieces, one for each kid.", explain: expl });
    case 1: return ent({ prompt: `${share} = ?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.txt(`${share} =`), L.ffr("t", "b")], answer: { t: a, b }, math, visual: { kind: "share", pizzas: a, kids: b },
      hint: "The top number is what we share. The bottom number is how many share it.", explain: expl });
    case 2: return mc(rand, { prompt: `${share} = ?`, answer: F(a, b), wrongs: [F(b, a), F(a + b, b), F(1, b * a + 1), F(a, b + 1)].filter((s) => s !== F(a, b)), math,
      hint: "Dividing is sharing. The fraction bar means ÷.", explain: expl });
    case 3: return ent({ prompt: `${kids} shares ${numWord(a)} granola bar${a > 1 ? "s" : ""} with ${b - 1} friends, fairly. What fraction of a bar does each person get?`, mode: "value", value: r, valueIds: ["t", "b"],
      layout: [L.ffr("t", "b")], answer: { t: a, b }, math, hint: `Everyone shares: ${b} people in all.`, explain: expl });
    case 4: return ent({ prompt: `${F(a, b)} means ${a} ÷ ?. Fill in the box.`, layout: [L.fr(a, b), L.txt(`= ${a} ÷`), L.fld("x")], answer: { x: b }, math,
      hint: "The bottom number is what we divide by.", explain: `${F(a, b)} = ${a} ÷ ${b}.` });
    case 5: { const A = b + int(rand, 1, 5), B = b;
      if (A % B === 0) return division(i, rand);
      return ent({ prompt: `${A} ÷ ${B} = ? Write it as a fraction.`, mode: "value", value: [A, B], valueIds: ["t", "b"], layout: [L.txt(`${A} ÷ ${B} =`), L.ffr("t", "b")], answer: { t: A, b: B }, math: { op: "divw", a: A, b: B, r: [A, B] },
        hint: "Top ÷ bottom: the first number goes on top.", explain: `${A} ÷ ${B} = ${F(A, B)}, which is more than 1 whole.` }); }
    case 6: { const B = int(rand, 2, 4), A = B * int(rand, 1, 4) + int(rand, 1, B - 1), w = Math.floor(A / B), t = A % B;
      return ent({ prompt: `${A} ÷ ${B} = ? Write it as a mixed number.`, mode: "value", value: [A, B], proper: true, valueIds: ["w", "t", "b"], layout: [L.txt(`${A} ÷ ${B} =`), L.fld("w"), L.ffr("t", B)], answer: { w, t }, math: { op: "divw", a: A, b: B, r: [A, B] },
        hint: `How many whole groups of ${B} fit in ${A}? What's left over is the top number.`, explain: `${A} ÷ ${B} = ${w} with ${t} left: ${mixedStr(w, t, B)}.` }); }
    default: { const A = int(rand, 3, 9), B = int(rand, 2, 4) + (rand() < 0.5 ? 0 : 2); if (A % B === 0 || A === B) return division(i, rand);
      return ent({ prompt: `${numWord(A)} loaves of bread are shared fairly by ${B} friends. How much does each friend get?`, mode: "value", value: [A, B], layout: [L.ffr("t", "b")], answer: { t: A, b: B }, valueIds: ["t", "b"],
        math: { op: "divw", a: A, b: B, r: [A, B] }, hint: "Loaves ÷ friends.", explain: `${A} ÷ ${B} = ${F(A, B)} of a loaf each.` }); }
  }
}

function timesfrac(i, rand) {
  const unit = i < 2;
  const a = unit ? [1, int(rand, 2, 5)] : [int(rand, 1, 3), int(rand, 2, 5)];
  const b = unit ? [1, int(rand, 2, 5)] : [int(rand, 1, 4), int(rand, 2, 5)];
  for (const f of [a, b]) if (f[0] >= f[1]) f[0] = f[1] - 1;
  const r = [a[0] * b[0], a[1] * b[1]];
  const math = { op: "mul", a, b, r };
  const area = { kind: "area", a, b };
  const expl = `${a[0]} × ${b[0]} = ${r[0]} and ${a[1]} × ${b[1]} = ${r[1]}: ${F(...r)}. In the picture, ${r[0]} of the ${r[1]} little squares are shaded twice.`;
  const wrongs = [F(a[0] + b[0], a[1] + b[1]), F(r[0], a[1] + b[1]), F(r[0] + 1, r[1]), F(a[0] * b[0], a[1]), F(r[0], r[1] + a[1])].filter((s) => !sameValue(parseFrac(s), r));
  switch (i) {
    case 0: return mc(rand, { prompt: `${F(...a)} × ${F(...b)} = ?`, answer: F(...r), visual: area, wrongs, math, hint: "Multiply the tops. Multiply the bottoms.", explain: expl });
    case 1: return ent({ prompt: `${F(...a)} of ${F(...b)} = ? (that's ${F(...a)} × ${F(...b)})`, mode: "value", value: r, valueIds: ["t", "b"], visual: area, layout: [L.txt(`${F(...a)} × ${F(...b)} =`), L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math,
      hint: "Multiply the tops. Multiply the bottoms.", explain: expl });
    case 2: return mc(rand, { prompt: `${F(...a)} × ${F(...b)} = ?`, answer: F(...r), visual: area, wrongs, math, hint: "Tops times tops. Bottoms times bottoms.", explain: expl });
    case 5: {
      const x = who(rand);
      return ent({ prompt: `A pan of lasagna is ${F(...b)} full. ${x} eats ${F(...a)} of what is in the pan. What fraction of the whole pan did ${x} eat?`, mode: "value", value: r, valueIds: ["t", "b"], visual: area, layout: [L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math,
        hint: `"Of" means times: ${F(...a)} × ${F(...b)}.`, explain: expl });
    }
    case 7: {
      const f = pick(rand, [[1, 2], [2, 3], [3, 4], [4, 5], [3, 5], [5, 4], [3, 2], [5, 3], [6, 6], [4, 4]]);
      const answer = f[0] < f[1] ? "less than" : f[0] > f[1] ? "more than" : "equal to";
      const base = pick(rand, [[3, 4], [2, 3], [5, 6]]);
      return mc(rand, { prompt: `Is ${F(...base)} × ${F(...f)} more than, less than, or equal to ${F(...base)}?`, answer: `${answer} ${F(...base)}`, wrongs: ["less than", "more than", "equal to"].map((w) => `${w} ${F(...base)}`), n: 3,
        math: { op: "scale", f, answer }, hint: "Multiplying by a number smaller than 1 makes it smaller. By a number bigger than 1, bigger.", explain: `${F(...f)} is ${f[0] < f[1] ? "less than 1" : f[0] > f[1] ? "more than 1" : "exactly 1"}, so the answer is ${answer} ${F(...base)}.` });
    }
    default: return ent({ prompt: `${F(...a)} × ${F(...b)} = ?`, mode: "value", value: r, valueIds: ["t", "b"], visual: i === 3 ? area : undefined, layout: [L.txt(`${F(...a)} × ${F(...b)} =`), L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math,
      hint: "Multiply the tops. Multiply the bottoms.", explain: expl });
  }
}

function ofset(i, rand) {
  const n = pick(rand, i < 4 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 10]);
  const per = int(rand, 2, i < 4 ? 4 : 6);
  const total = n * per;
  const k = i === 0 || i === 1 ? 1 : int(rand, 1, n - 1);
  const r = k * per;
  const math = { op: "of", f: [k, n], total, r };
  const expl = `${total} ÷ ${n} = ${per} in each group. ${k} group${k > 1 ? "s" : ""} of ${per} = ${r}.`;
  const vis = { kind: "dots", total, groups: n, shaded: k };
  switch (i) {
    case 0: case 2: return mc(rand, { prompt: `What is ${F(k, n)} of ${total}?`, answer: r, visual: vis, wrongs: [per, total - r || per + 1, r + 1, total / 2, k * n, n + k].filter((x) => x !== r && x > 0), math, hint: `Split ${total} into ${n} equal groups. Take ${k}.`, explain: expl });
    case 5: {
      const x = who(rand), thing = pick(rand, ["cookies", "marbles", "stickers", "flowers"]);
      return ent({ prompt: `${x} has ${total} ${thing}. ${F(k, n)} of them are red. How many are red?`, layout: [L.fld("x")], answer: { x: r }, math, hint: `Divide ${total} by ${n}, then multiply by ${k}.`, explain: expl });
    }
    case 7: {
      const t1 = n * per, k2 = int(rand, 1, 2), n2 = pick(rand, [2, 3, 4, 6]);
      const t2 = n2 * int(rand, 3, 8);
      const v1 = r, v2 = (k2 * t2) / n2;
      if (v1 === v2) return ofset(i, rand);
      const a = `${F(k, n)} of ${t1}`, b = `${F(k2, n2)} of ${t2}`;
      if (k2 >= n2) return ofset(i, rand);
      const ans = v1 > v2 ? a : b;
      return mc(rand, { prompt: "Which is more?", answer: ans, wrongs: [a, b], n: 2, math: { op: "ofcmp", a: { f: [k, n], total: t1 }, b: { f: [k2, n2], total: t2 }, answer: v1 > v2 ? "a" : "b", ans },
        hint: "Work out each one. Divide by the bottom, multiply by the top.", explain: `${a} = ${v1} and ${b} = ${v2}. ${ans} is more.` });
    }
    default: return ent({ prompt: `What is ${F(k, n)} of ${total}?`, visual: i < 5 ? vis : undefined, layout: [L.txt(`${F(k, n)} of ${total} =`), L.fld("x")], answer: { x: r }, math,
      hint: `${total} ÷ ${n} = ${per}. Then multiply by ${k}.`, explain: expl });
  }
}

function divunit(i, rand) {
  const n = int(rand, 2, i < 4 ? 4 : 6), m = int(rand, 2, i < 4 ? 3 : 4);
  const r = [1, n * m];
  const math = { op: "divunit", n, m, r };
  const vis = { kind: "split", n, by: m };
  const expl = `Cut ${F(1, n)} into ${m} equal pieces. Each piece is ${F(1, n * m)}, because the whole is now cut into ${n * m} pieces.`;
  switch (i) {
    case 0: case 2: case 6: return mc(rand, { prompt: `${F(1, n)} ÷ ${m} = ?`, answer: F(...r), visual: vis, wrongs: [F(1, n + m), F(m, n), F(1, n), F(m, n * m), F(1, n * m + 1)].filter((s) => s !== F(...r)), math,
      hint: `Cut one ${partNamePlural(n)} piece into ${m} smaller pieces.`, explain: expl });
    case 1: return ent({ prompt: `${F(1, n)} ÷ ${m} = 1/?`, visual: vis, layout: [L.txt(`${F(1, n)} ÷ ${m} =`), L.ffr(1, "b")], answer: { b: n * m }, math, hint: `How many of the small pieces make the whole? ${n} × ${m}.`, explain: expl });
    case 3: case 5: return ent({ prompt: `${F(1, n)} ÷ ${m} = ?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.txt(`${F(1, n)} ÷ ${m} =`), L.ffr("t", "b")], answer: { t: 1, b: n * m }, math, visual: i === 3 ? vis : undefined,
      hint: `The new pieces are smaller. Multiply the bottom: ${n} × ${m}.`, explain: expl });
    case 4: { const x = who(rand), kids = m;
      return ent({ prompt: `${x} has ${F(1, n)} of a pizza left. ${x} shares it equally with ${kids - 1} ${kids === 2 ? "friend" : "friends"}, so ${kids} people eat it. What fraction of the whole pizza does each person get?`,
        mode: "value", value: r, valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: 1, b: n * m }, math, hint: `${F(1, n)} ÷ ${kids}.`, explain: expl }); }
    default: return ent({ prompt: `${F(1, n)} ÷ ${m} = ?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.txt(`${F(1, n)} ÷ ${m} =`), L.ffr("t", "b")], answer: { t: 1, b: n * m }, math,
      hint: `${n} × ${m} gives the new bottom number.`, explain: expl });
  }
}

function divwhole(i, rand) {
  const d = int(rand, 2, i < 4 ? 4 : 8), w = int(rand, 1, i < 4 ? 3 : 5);
  const r = w * d;
  const math = { op: "divwhole", w, d, r };
  const vis = { kind: "pack", whole: w, den: d };
  const expl = `Each whole has ${d} pieces of ${F(1, d)}. ${wholes(w)} ${w === 1 ? "has" : "have"} ${w} × ${d} = ${r} pieces.`;
  switch (i) {
    case 0: case 2: case 6: return mc(rand, { prompt: `How many ${partNamePlural(d)} fit in ${w}? ${w} ÷ ${F(1, d)} = ?`, answer: r, visual: vis, wrongs: [w + d, w, d, r + d, Math.max(1, r - w)].filter((x) => x !== r), math,
      hint: `One whole has ${d} pieces of ${F(1, d)}. How many wholes?`, explain: expl });
    case 5: { const x = who(rand), thing = pick(rand, ["ribbon", "rope", "licorice"]);
      return ent({ prompt: `${x} has ${w} yards of ${thing}. ${x} cuts it into pieces that are ${F(1, d)} of a yard long. How many pieces?`, layout: [L.fld("x")], answer: { x: r }, math, visual: vis, hint: `${w} × ${d}.`, explain: expl }); }
    case 7: { const d2 = int(rand, 5, 8), w2 = int(rand, 2, 4);
      return ent({ prompt: `${w2} ÷ ${F(1, d2)} = ?`, layout: [L.txt(`${w2} ÷ ${F(1, d2)} =`), L.fld("x")], answer: { x: w2 * d2 }, math: { op: "divwhole", w: w2, d: d2, r: w2 * d2 }, hint: `${d2} pieces in each whole. ${w2} wholes.`, explain: `${w2} × ${d2} = ${w2 * d2}.` }); }
    default: return ent({ prompt: `${w} ÷ ${F(1, d)} = ?`, layout: [L.txt(`${w} ÷ ${F(1, d)} =`), L.fld("x")], answer: { x: r }, math, visual: i < 4 ? vis : undefined, hint: `How many ${partNamePlural(d)} are in each whole? Times ${w}.`, explain: expl });
  }
}

function words(i, rand) {
  const x = who(rand), y = who(rand);
  switch (i) {
    case 0: { const { a, b, D, r } = unlikePair(rand, true, false);
      return mc(rand, { prompt: `${x} read ${F(...a)} of a book on Monday and ${F(...b)} of it on Tuesday. How much of the book did ${x} read?`, answer: F(...r), wrongs: [F(a[0] + b[0], a[1] + b[1]), F(r[0] + 1, D), F(Math.max(1, r[0] - 1), D), F(r[0], 2 * D)].filter((s) => !sameValue(parseFrac(s), r)), math: { op: "add", a, b, r },
        hint: "Same bottom number first, then add.", explain: `${F(...a)} + ${F(...b)} = ${F(...r)}.` }); }
    case 1: { const { a, b, r } = unlikePair(rand, true, true);
      return ent({ prompt: `${x} had ${F(...a)} of a gallon of juice and drank ${F(...b)} of a gallon. How much is left?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math: { op: "sub", a, b, r },
        hint: "Same bottom number first, then subtract.", explain: `${F(...a)} − ${F(...b)} = ${F(...r)}.` }); }
    case 2: { const n = pick(rand, [3, 4, 5, 6]), k = int(rand, 1, n - 1), per = int(rand, 2, 5), total = n * per;
      return ent({ prompt: `The parish bake sale has ${total} pies. ${F(k, n)} of them are apple. How many apple pies?`, layout: [L.fld("x")], answer: { x: k * per }, math: { op: "of", f: [k, n], total, r: k * per }, hint: `${total} ÷ ${n}, then × ${k}.`, explain: `${total} ÷ ${n} = ${per}, and ${per} × ${k} = ${k * per}.` }); }
    case 3: { const a = [int(rand, 1, 3), int(rand, 2, 4)], b = [int(rand, 1, 3), int(rand, 3, 5)]; if (a[0] >= a[1]) a[0] = 1; if (b[0] >= b[1]) b[0] = 1;
      const r = [a[0] * b[0], a[1] * b[1]];
      return ent({ prompt: `${y} has ${F(...b)} of a cup of sugar. A recipe uses ${F(...a)} of that sugar. How much of a cup is used?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math: { op: "mul", a, b, r },
        hint: `"Of" means times.`, explain: `${F(...a)} × ${F(...b)} = ${F(...r)}.` }); }
    case 4: { const A = int(rand, 3, 9), B = pick(rand, [2, 4, 5, 8]); if (A % B === 0 || A === B) return words(i, rand);
      return ent({ prompt: `${numWord(A)} pizzas are shared equally by ${B} kids. What fraction of a pizza does each kid get?`, mode: "value", value: [A, B], valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: A, b: B }, math: { op: "divw", a: A, b: B, r: [A, B] },
        hint: "Pizzas ÷ kids.", explain: `${A} ÷ ${B} = ${F(A, B)}.` }); }
    case 5: { const n = pick(rand, [2, 3, 4]), m = pick(rand, [2, 3, 4]);
      return ent({ prompt: `${x} has ${F(1, n)} of a pan of brownies. ${x} cuts it into ${m} equal pieces. What fraction of the whole pan is each piece?`, mode: "value", value: [1, n * m], valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: 1, b: n * m }, math: { op: "divunit", n, m, r: [1, n * m] },
        hint: `${F(1, n)} ÷ ${m}.`, explain: `${F(1, n)} ÷ ${m} = ${F(1, n * m)}.` }); }
    case 6: { const ops = [
      { t: `Mom pours ${F(1, 2)} cup of juice into 3 glasses, the same in each. Which sum finds how much is in each glass?`, ans: "÷", math: "divunit" },
      { t: `A ribbon is ${F(3, 4)} of a yard. ${x} needs 2 ribbons that long. Which sum finds how much ribbon in all?`, ans: "×", math: "timesw" },
      { t: `${x} had ${F(2, 3)} of a pie and ate ${F(1, 6)} of the pie. Which sum finds how much is left?`, ans: "−", math: "sub" },
      { t: `${x} ate ${F(1, 4)} of a pizza and ${y} ate ${F(1, 3)} of it. Which sum finds how much they ate in all?`, ans: "+", math: "add" },
    ];
      const o = pick(rand, ops);
      return mc(rand, { prompt: o.t, answer: o.ans, wrongs: ["+", "−", "×", "÷"], sym: false, math: { op: "operation", answer: o.ans, kind: o.math }, hint: "Is it putting together, taking away, groups of, or sharing?", explain: `The sum is ${o.ans}.` }); }
    default: { const { a, b, r } = unlikePair(rand, false, false);
      return ent({ prompt: `${x} ran ${F(...a)} of a mile and walked ${F(...b)} of a mile. How far in all?`, mode: "value", value: r, valueIds: ["t", "b"], layout: [L.ffr("t", "b")], answer: { t: r[0], b: r[1] }, math: { op: "add", a, b, r },
        hint: `Same bottom number: ${lcm(a[1], b[1])}.`, explain: `${F(...a)} + ${F(...b)} = ${F(...r)}.` }); }
  }
}

const PCT = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 10, 10], [1, 5, 20], [3, 10, 30], [2, 5, 40], [4, 5, 80]];
const pctDec = (p) => (p === 50 ? "0.5" : p % 10 === 0 ? `0.${p / 10}` : `0.${p}`);
function percent(i, rand) {
  const [k, n, p] = pick(rand, i < 2 ? PCT.slice(0, 6) : PCT);
  const math = { op: "pct", frac: [k, n], percent: p, decimal: p / 100 };
  switch (i) {
    case 0: { const s = pick(rand, [10, 20, 25, 30, 40, 50, 60, 75, 80]);
      return mc(rand, { prompt: "Per cent means out of 100. What percent of the grid is shaded?", answer: `${s}%`, visual: { kind: "grid", k: s }, wrongs: [`${100 - s}%`, `${s / 10 | 0 || 5}%`, `${Math.min(s + 10, 90)}%`, `${s * 2 > 100 ? 15 : s * 2}%`], math: { op: "pctgrid", k: s, percent: s },
        hint: "Count the shaded squares. The grid has 100 squares in all.", explain: `${s} of the 100 squares are shaded: ${s} percent.` }); }
    case 1: return mc(rand, { prompt: `Which fraction is the same as ${p}%?`, answer: F(k, n), wrongs: PCT.filter((x) => x[2] !== p).map((x) => F(x[0], x[1])), visual: { kind: "grid", k: p }, math,
      hint: `${p}% is ${p} out of 100. Cut it into fewer, bigger pieces.`, explain: `${p}% = ${F(p, 100)} = ${F(k, n)}.` });
    case 2: { const forms = [`${p}%`, F(k, n), pctDec(p)];
      const oddP = pick(rand, PCT.filter((x) => x[2] !== p)), oddForm = pick(rand, [`${oddP[2]}%`, F(oddP[0], oddP[1]), pctDec(oddP[2])]);
      return mc(rand, { prompt: `Three of these are the same amount. Which one is NOT ${p}%?`, answer: oddForm, wrongs: forms.filter((f) => f !== `${p}%`).concat([`${p}%`]).slice(0, 3), n: 4, math: { op: "pctodd", percent: p, forms, odd: oddForm },
        hint: `${p}% = ${F(k, n)} = ${pctDec(p)}. Find the one that doesn't match.`, explain: `${p}% = ${F(k, n)} = ${pctDec(p)}. ${oddForm} is a different amount.` }); }
    case 3: return ent({ prompt: `${F(k, n)} = ?%. Out of 100, how many?`, layout: [L.fr(k, n), L.txt("="), L.fld("p"), L.txt("%")], answer: { p }, math, visual: { kind: "grid", k: p },
      hint: `Make the bottom 100: ${n} × ${100 / n} = 100. Do the same to the top.`, explain: `${F(k, n)} = ${F(p, 100)} = ${p}%.` });
    case 4: return ent({ prompt: `${p}% as a decimal is 0.?`, keys: "dec", layout: [L.txt(`${p}% =`), L.fld("d")], answer: { d: p / 100 }, math,
      hint: `${p}% is ${F(p, 100)}. Hundredths are two places after the point.`, explain: `${p}% = ${F(p, 100)} = ${(p / 100).toFixed(2)}.` });
    case 5: { const s = pick(rand, [10, 15, 25, 35, 45, 65, 70, 85, 90]);
      return ent({ prompt: "What percent of the grid is shaded?", visual: { kind: "grid", k: s }, layout: [L.fld("p"), L.txt("%")], answer: { p: s }, math: { op: "pctgrid", k: s, percent: s },
        hint: "Count the shaded squares. Out of 100, that's the percent.", explain: `${s} of 100 squares: ${s} percent.` }); }
    case 6: { const [price, pc, tip] = pick(rand, [[20, 10, 2], [30, 10, 3], [50, 10, 5], [40, 10, 4], [60, 10, 6], [20, 50, 10]]);
      return ent({ prompt: `The bill is $${price}. A ${pc}% tip is how many dollars?`, layout: [L.txt(`${pc}% of $${price} = $`), L.fld("x")], answer: { x: tip }, math: { op: "pctof", percent: pc, total: price, r: tip },
        hint: pc === 10 ? "10% is one tenth. Divide by 10." : "50% is one half. Divide by 2.", explain: `${pc}% = ${pc === 10 ? "1/10" : "1/2"}, and $${price} ÷ ${pc === 10 ? 10 : 2} = $${tip}.` }); }
    default: { const [price, pc, pay] = pick(rand, [[8, 50, 4], [12, 50, 6], [20, 25, 15], [16, 25, 12], [40, 50, 20], [10, 20, 8], [50, 20, 40]]);
      return ent({ prompt: `A $${price} toy is ${pc}% off. How many dollars do you pay?`, layout: [L.txt("You pay $"), L.fld("x")], answer: { x: pay }, math: { op: "pctoff", percent: pc, total: price, r: pay },
        hint: `${pc}% off means you take ${pc}% away. Find ${pc}% first.`, explain: `${pc}% of $${price} is $${(price * pc) / 100}. $${price} − $${(price * pc) / 100} = $${pay}.` }); }
  }
}

const G45 = {
  equiv, compare, decompose, addsub, mixed, mixedop, times, tenths, decimals, whole, halfdec: halfDec,
  addunlike: (i, r) => unlike(i, r, false), subunlike: (i, r) => unlike(i, r, true),
  division, timesfrac, ofset, divunit, divwhole, words, percent,
};
export function make45(name, index, rand) {
  const f = G45[name];
  if (!f) throw new Error(`unknown question maker ${name}`);
  return f(index, rand);
}
export const NAMES45 = Object.keys(G45);
