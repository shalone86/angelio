// Number Sense for grades 4 and 5 (Big Numbers, the classic round on 5 and 6 digits, lives in sense.js).
//   Grade 4: Compare & Order (> < =, greatest, least, three in order) and Ten Times as Much (each place is worth 10 times
//   the place to its right; 3,000 is 30 hundreds).
//   Grade 5: Decimal Places (to thousandths: expanded form, words, places), Compare Decimals (line up the points; longer
//   isn't bigger) and Ten Times & One Tenth.
// Pure (no DOM), tested in Node. Each question carries its own ask, hint and explanation, plus what to say aloud where the
// screen's text doesn't read well: decimals are said in words ("three and four tenths"), signs as "is greater than".
// A whole number is a JS number; a decimal is a string ("3.475"), so its zeros stay exactly as written ("0.70").

import { seeded } from "./math.js";
import { evenOddQuestion, EVENODD_ROUND } from "./sense12.js";
import {
  words, expanded, expandedParts, fmtN, placeInfo, placeClass, placeDigits, placeValue, digitAt, countOf, splitNum,
  makeRound, pickNumber, lookalikes, QUESTIONS_PER_ROUND,
} from "./sense.js";

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const pickOf = (a, rand) => a[Math.floor(rand() * a.length)];
function shuffle(a, rand) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const num = (x) => Number(x);
const isDec = (x) => String(x).includes(".");
const name = (i) => placeInfo(i).name;
const one = (i) => placeInfo(i).one;
/** How a number is said: whole numbers as written (the voice reads them well), decimals in words ("three and four tenths"). */
export const sayNum = (x) => (isDec(x) ? words(x) : fmtN(x));
/** Expanded form said aloud: "3 plus 4 tenths plus 7 hundredths". */
const sayExpanded = (x) => expandedParts(x).map((p) => (p.place >= 0 ? fmtN(p.value) : countOf(p.digit, p.place))).join(" plus ");

// ───────── decimals ─────────

/** A canonical decimal: 0 to 3 digits before the point ("0." when none), 1 to 3 after, not ending in 0. */
export const isCanonical = (s) => /^(0|[1-9]\d{0,2})\.\d{0,2}[1-9]$/.test(String(s));

/** A decimal as a string. `distinct`: no digit twice and no zeros (so "which place is the 4 in?" has one answer). */
export function pickDecimal(rand, { wholeLen = null, fracLen = null, distinct = false } = {}) {
  for (;;) {
    const wl = wholeLen ?? pickOf([0, 1, 1, 2, 3], rand);
    const fl = fracLen ?? pickOf([1, 2, 2, 3, 3], rand);
    const w = wl ? [randInt(rand, 1, 9), ...Array.from({ length: wl - 1 }, () => randInt(rand, 0, 9))] : [];
    const f = Array.from({ length: fl }, () => randInt(rand, 0, 9));
    f[fl - 1] = randInt(rand, 1, 9);
    if (!distinct && fl >= 2 && rand() < 0.3) f[randInt(rand, 0, fl - 2)] = 0; // a zero inside: 4.07, 12.305
    const ds = [...w, ...f];
    if (distinct && (new Set(ds).size !== ds.length || ds.includes(0))) continue;
    return `${w.length ? w.join("") : "0"}.${f.join("")}`;
  }
}

/** Digits and point → a canonical decimal, or null (no digits after the point, or too many digits). */
function build(digs, point) {
  const w = digs.slice(0, point).replace(/^0+/, "") || "0";
  const f = digs.slice(point).replace(/0+$/, "");
  const s = `${w}.${f}`;
  return f && isCanonical(s) ? s : null;
}

/** Decimals that look a lot like s: the point moved, digits swapped, a zero put in or taken out, one place off by one. */
export function decLookalikes(s) {
  const { whole, frac } = splitNum(s);
  const all = (whole === "0" ? "" : whole) + frac;
  const point = whole === "0" ? 0 : whole.length;
  const tricky = new Set(), rest = new Set();
  for (const p of [point - 1, point + 1]) if (p >= 0 && p <= all.length) tricky.add(build(all, p));
  tricky.add(build(`${all.slice(0, point)}0${all.slice(point)}`, point)); // 4.7 → 4.07
  const z = all.indexOf("0", point);
  if (z >= 0) tricky.add(build(all.slice(0, z) + all.slice(z + 1), point)); // 4.07 → 4.7
  for (let i = 0; i + 1 < all.length; i++) {
    const a = [...all];
    [a[i], a[i + 1]] = [a[i + 1], a[i]];
    tricky.add(build(a.join(""), point));
  }
  for (let i = 0; i < all.length; i++) {
    for (const step of [1, -1]) {
      const d = Number(all[i]) + step;
      if (d < 0 || d > 9) continue;
      rest.add(build(all.slice(0, i) + d + all.slice(i + 1), point));
    }
  }
  const ok = (x) => x && x !== s && num(x) !== num(s);
  return { tricky: [...tricky].filter(ok), rest: [...rest].filter((x) => ok(x) && !tricky.has(x)) };
}

/** `k` wrong decimals for s, the trickiest first (point moves, zero mix-ups, swaps), all different in value. */
function decWrongs(s, k, rand) {
  const { tricky, rest } = decLookalikes(s);
  const out = [];
  for (const x of [...shuffle(tricky, rand), ...shuffle(rest, rand)]) if (!out.some((y) => num(y) === num(x))) out.push(x);
  return out.slice(0, k);
}

/** The places a decimal has, biggest first (no leading "0." place). */
const placesOf = (s) => placeDigits(s).filter(({ ch, i }) => !(i === 0 && splitNum(s).whole === "0") && ch !== " ").map((p) => p.i);

const DEC_HINTS = {
  toExpanded: "Not quite. Look at each colored part: which place is it in?",
  fromExpanded: "Not quite. Put each part in its place. Places after the point: tenths, hundredths, thousandths.",
  toWords: "Not quite. Say the number before the point, then and, then the part after it. The last word names the last place.",
  fromWords: "Not quite. The last word tells the last place: tenths, hundredths or thousandths.",
  digitIn: "Not quite. Count from the point: tenths, hundredths, thousandths.",
  placeOf: "Not quite. After the point come tenths, then hundredths, then thousandths.",
  sameValue: "Not quite. A zero at the end of a decimal doesn't change it. A zero in the middle does!",
};

function decQuestion(type, rand) {
  switch (type) {
    case "toExpanded": case "fromExpanded": case "toWords": case "fromWords": {
      let n = pickDecimal(rand);
      while (type.endsWith("Expanded") && expandedParts(n).length < 2) n = pickDecimal(rand); // 0.6's expanded form is just 0.6
      const opts = shuffle([n, ...decWrongs(n, 3, rand)], rand);
      const [show, kind, ask] = {
        toExpanded: ["number", "expanded", "Which one is the expanded form of this number?"],
        fromExpanded: ["expanded", "number", "Put the parts together. Which number is it?"],
        toWords: ["number", "words", "Which words say this number?"],
        fromWords: ["words", "number", "Which number do these words say?"],
      }[type];
      return {
        type, n, key: `${type}:${n}`, ask, show: { kind: show, value: n }, choices: opts.map((v) => ({ kind, value: v })), answer: n,
        explain: `${fmtN(n)} = ${expanded(n)} = ${words(n)}.`,
        explainSay: `${words(n)} is ${sayExpanded(n)}.`,
        hint: DEC_HINTS[type],
      };
    }
    case "digitIn": case "placeOf": case "valueOf": {
      const n = pickDecimal(rand, { distinct: true, fracLen: randInt(rand, 2, 3), wholeLen: randInt(rand, 0, 2) });
      const own = placesOf(n);
      const decs = own.filter((i) => i < 0);
      const place = rand() < 0.8 ? pickOf(decs, rand) : pickOf(own, rand);
      const digit = digitAt(n, place);
      const at = `${digit} is in the ${name(place)} place`;
      if (type === "digitIn") {
        const others = shuffle(own.filter((i) => i !== place).map((i) => digitAt(n, i)), rand).slice(0, 3);
        while (others.length < 3) { // short numbers (0.35): fill with digits it doesn't have
          const x = randInt(rand, 1, 9);
          if (x !== digit && !others.includes(x) && !String(n).includes(String(x))) others.push(x);
        }
        return {
          type, n, key: `${type}:${n}`, ask: `What digit is in the ${name(place)} place?`, show: { kind: "number", value: n, plain: true },
          choices: shuffle([digit, ...others], rand).map((v) => ({ kind: "digit", value: v })), answer: digit, place,
          explain: `The ${name(place)} digit of ${fmtN(n)} is ${digit}.`, explainSay: `The ${name(place)} digit is ${digit}.`, hint: DEC_HINTS.digitIn,
        };
      }
      if (type === "placeOf") {
        const lo = Math.max(-3, Math.min(place - randInt(rand, 1, 2), -1));
        const opts = [lo + 3, lo + 2, lo + 1, lo]; // 4 places in a row, biggest first, around the answer
        return {
          type, n, key: `${type}:${n}`, ask: `What place is the ${digit} in?`, show: { kind: "number", value: n, plain: true, mark: place },
          choices: opts.map((v) => ({ kind: "place", value: v })), answer: place, place, digit,
          explain: `The ${at}.`, hint: DEC_HINTS.placeOf,
        };
      }
      const answer = placeValue(digit, place);
      const near = [place - 1, place + 1, place - 2, place + 2].filter((i) => i >= -3 && i <= 3).slice(0, 3);
      return {
        type, n, key: `${type}:${n}`, ask: `How much is the ${digit} worth in this number?`, show: { kind: "number", value: n, plain: true, mark: place },
        choices: shuffle([answer, ...near.map((i) => placeValue(digit, i))], rand).map((v) => ({ kind: "number", value: v })), answer, place, digit,
        explain: `The ${at}, so it's worth ${fmtN(answer)}${place < 0 ? `: ${countOf(digit, place)}` : ""}.`,
        explainSay: `The ${at}, so it's worth ${place < 0 ? countOf(digit, place) : fmtN(answer)}.`,
        hint: `Not quite. A digit in the ${name(place)} place is worth that many ${name(place)}.`,
      };
    }
    case "sameValue": {
      const n = pickDecimal(rand, { fracLen: randInt(rand, 1, 2), wholeLen: randInt(rand, 0, 2) });
      const answer = `${n}0`; // 3.5 = 3.50
      const { whole, frac } = splitNum(n);
      const w = whole === "0" ? "" : whole;
      const cand = [
        `${whole}.0${frac}`, // 3.05: a zero in the middle changes it
        build(w + frac, (w + frac).length - 1 - frac.length) ?? `${whole}${frac}0`, // the point moved left: 0.35
        String(Number(w + frac)), // the point dropped: 35 (0.08 → 8)
        `${whole}0.${frac}`, // 30.5
      ].filter((x) => num(x) !== num(n) && x !== answer);
      const wrong = [];
      for (const x of cand) if (!wrong.some((y) => num(y) === num(x))) wrong.push(x);
      return {
        type, n, key: `${type}:${n}`, ask: `Which number is the same as ${fmtN(n)}?`, askSay: `Which number is the same as ${words(n)}?`,
        show: { kind: "number", value: n }, choices: shuffle([answer, ...wrong.slice(0, 3)], rand).map((v) => ({ kind: "number", value: v })), answer,
        explain: `${fmtN(n)} = ${answer}. A zero at the end doesn't change a decimal: ${words(n)} is the same as ${words(answer)}.`,
        explainSay: `A zero at the end doesn't change a decimal. ${words(n)} is the same as ${words(answer)}.`,
        hint: DEC_HINTS.sameValue,
      };
    }
  }
  throw new Error(`unknown type ${type}`);
}

// ───────── comparing ─────────

export const signOf = (a, b) => (num(a) > num(b) ? ">" : num(a) < num(b) ? "<" : "=");
const SIGN_WORDS = { ">": "is greater than", "<": "is less than", "=": "is equal to" };

/** The first place (from the left) where a and b have different digits, or null when they're worth the same. */
export function decidingPlace(a, b) {
  const all = [...new Set([...placeDigits(a), ...placeDigits(b)].map((p) => p.i))].sort((x, y) => y - x);
  return all.find((i) => digitAt(a, i) !== digitAt(b, i)) ?? null;
}

/** Why a ? b, on the screen and aloud. */
function compareWhy(a, b) {
  const s = signOf(a, b), A = fmtN(a), B = fmtN(b);
  if (s === "=") {
    const zero = isDec(a) || isDec(b) ? " Zeros at the end of a decimal don't change it." : "";
    return { text: `${A} = ${B}. They're worth the same.${zero}`, say: `${sayNum(a)} is equal to ${sayNum(b)}.${zero}` };
  }
  const la = splitNum(a).whole.replace(/^0$/, "").length, lb = splitNum(b).whole.replace(/^0$/, "").length;
  if (la !== lb && !isDec(a) && !isDec(b)) {
    const big = la > lb ? A : B;
    return { text: `${A} ${s} ${B}. ${big} has more digits, so it's greater.`, say: `${sayNum(a)} ${SIGN_WORDS[s]} ${sayNum(b)}. ${big} has more digits, so it's greater.` };
  }
  const i = decidingPlace(a, b), da = digitAt(a, i), db = digitAt(b, i);
  const why = `The ${name(i)} decide: ${countOf(da, i)} ${da > db ? "is more than" : "is less than"} ${countOf(db, i)}.`;
  return { text: `${A} ${s} ${B}. ${why}`, say: `${sayNum(a)} ${SIGN_WORDS[s]} ${sayNum(b)}. ${why}` };
}

/** A whole number with `places` digits that's `a` with one place changed (not the first digit to 0). */
function changeOne(a, rand, { minPlace = 0 } = {}) {
  const ds = String(a).split("").map(Number);
  for (;;) {
    const k = randInt(rand, 0, ds.length - 1 - minPlace);
    const d = randInt(rand, k === 0 ? 1 : 0, 9);
    if (d === ds[k]) continue;
    const b = [...ds];
    b[k] = d;
    return Number(b.join(""));
  }
}

/** Two whole numbers to compare (4 to 6 digits): one place different, digits swapped, or a different number of digits. */
function wholePair(rand, dig) {
  const r = rand();
  const P = dig ? randInt(rand, dig[0], dig[1]) : randInt(rand, 5, 6);
  let a = pickNumber(P, rand), b;
  if (r < 0.5) b = changeOne(a, rand);
  else if (r < 0.75 || dig) { // digits swapped (grades 1-2 never get the "more digits" trap: their numbers all have the same length)
    const ds = String(a).split("");
    const k = dig ? randInt(rand, 0, ds.length - 2) : randInt(rand, 1, ds.length - 2);
    [ds[k], ds[k + 1]] = [ds[k + 1], ds[k]];
    b = Number(ds.join(""));
    if (b === a || String(b).length !== ds.length) b = changeOne(a, rand);
  } else {
    a = randInt(rand, 100000, 199999); // more digits but a small first digit…
    b = randInt(rand, 90000, 99999); // …is still greater than a big 5-digit number
  }
  return rand() < 0.5 ? [a, b] : [b, a];
}

/** Two decimals to compare, with the classic traps: longer isn't bigger, zeros at the end, a digit in the wrong place. */
function decPair(rand) {
  const r = rand();
  const w = pickOf(["0", "0", String(randInt(rand, 1, 9)), String(randInt(rand, 10, 99))], rand);
  let a, b;
  if (r < 0.35) { // 0.6 vs 0.58 or 0.65
    const t = randInt(rand, 2, 8);
    a = `${w}.${t}`;
    b = `${w}.${t + pickOf([-1, 0, 1], rand)}${randInt(rand, 1, 9)}${rand() < 0.4 ? randInt(rand, 1, 9) : ""}`;
  } else if (r < 0.5) { // 0.7 = 0.70
    a = pickDecimal(rand, { wholeLen: w === "0" ? 0 : w.length, fracLen: randInt(rand, 1, 2) });
    b = `${a}${pickOf(["0", "00"], rand)}`.replace(/(\.\d{3})\d+$/, "$1");
  } else if (r < 0.7) { // 3.04 vs 3.4
    const d = randInt(rand, 1, 9);
    a = `${w}.${d}`;
    b = `${w}.0${d}`;
  } else { // one place different
    a = pickDecimal(rand, { wholeLen: w === "0" ? 0 : w.length, fracLen: randInt(rand, 2, 3) });
    b = pickOf(decLookalikes(a).rest.filter((x) => splitNum(x).whole === splitNum(a).whole), rand) ?? decWrongs(a, 1, rand)[0];
  }
  return rand() < 0.5 ? [a, b] : [b, a];
}

/** A few numbers that look alike, all different in value: for greatest, least and order. */
function family(dec, k, rand, dig) {
  if (dec) {
    const a = pickDecimal(rand, { wholeLen: pickOf([0, 0, 1], rand), fracLen: randInt(rand, 1, 3) });
    const out = [a, ...decWrongs(a, k - 1, rand)];
    return out.length === k ? out : family(dec, k, rand);
  }
  const P = dig ? randInt(rand, dig[0], dig[1]) : randInt(rand, 5, 6);
  const a = pickNumber(P, rand, { distinct: true });
  const others = shuffle(lookalikes(a, P).filter((x) => (dig ? String(x).length === P : String(x).length >= 5)), rand).slice(0, k - 1);
  return others.length === k - 1 ? [a, ...others] : family(dec, k, rand, dig);
}

const CMP_HINTS = {
  whole: "Not quite. Start on the left, at the biggest place. The first place that's different decides.",
  dec: "Not quite. Line up the points. Add zeros so both have the same number of places, then compare from the left.",
};

function compareQuestion(type, rand, dec, dig = null) {
  const hint = dec ? CMP_HINTS.dec : CMP_HINTS.whole;
  switch (type) {
    case "compare": case "mixed": {
      let [a, b] = dec ? decPair(rand) : wholePair(rand, dig);
      let left = { kind: "number", value: a };
      if (type === "mixed") {
        // One side in words or expanded form: is it the same number?
        if (rand() < 0.4) b = a;
        else if (!dec && String(a).length !== String(b).length) b = changeOne(a, rand);
        if (dec && splitNum(a).frac.length !== splitNum(b).frac.length && rand() < 0.5) [a, b] = [b, a];
        if (dec && !isCanonical(a)) a = String(num(a)); // words and expanded form are of a plain decimal
        if (dec && !isCanonical(a)) a = pickDecimal(rand);
        left = { kind: dec || rand() < 0.5 ? "words" : "expanded", value: a };
      }
      const s = signOf(a, b), why = compareWhy(a, b);
      const shown = left.kind === "words" ? `${words(a)} is ${fmtN(a)}. ` : left.kind === "expanded" ? `${expanded(a)} = ${fmtN(a)}. ` : "";
      const said = left.kind === "number" ? "" : `${left.kind === "words" ? words(a) : expanded(a)} is ${sayNum(a)}. `;
      return {
        type, key: `${type}:${a}:${b}`, ask: "Which sign goes in the circle?", show: { kind: "compare", left, right: { kind: "number", value: b } },
        choices: ["<", "=", ">"].map((v) => ({ kind: "sign", value: v })), answer: s,
        explain: shown + why.text, explainSay: said + why.say, hint,
      };
    }
    case "greatest": case "least": {
      const most = type === "greatest";
      const vals = family(dec, 4, rand, dig);
      const sorted = [...vals].sort((x, y) => num(x) - num(y));
      const answer = most ? sorted[3] : sorted[0], next = most ? sorted[2] : sorted[1];
      const why = compareWhy(answer, next);
      return {
        type, key: `${type}:${vals.join("|")}`, ask: `Which number is the ${most ? "greatest" : "least"}?`,
        show: { kind: "text", text: most ? "Greatest ⬆" : "Least ⬇" },
        choices: shuffle(vals, rand).map((v) => ({ kind: "number", value: v })), answer,
        explain: `${fmtN(answer)} is the ${most ? "greatest" : "least"}. ${why.text}`,
        explainSay: `${sayNum(answer)} is the ${most ? "greatest" : "least"}. ${why.say}`, hint,
      };
    }
    case "order": {
      const up = rand() < 0.6;
      const vals = family(dec, 3, rand, dig);
      const sorted = [...vals].sort((x, y) => (up ? num(x) - num(y) : num(y) - num(x)));
      const join = (a) => a.join("|");
      const wrong = [[sorted[1], sorted[0], sorted[2]], [sorted[0], sorted[2], sorted[1]], [...sorted].reverse()];
      const opts = [sorted, ...shuffle(wrong, rand).slice(0, 2)];
      const sign = up ? " < " : " > ";
      return {
        type, key: `${type}:${join(sorted)}`, ask: `Which list goes from ${up ? "least to greatest" : "greatest to least"}?`,
        show: { kind: "list", values: shuffle(vals, rand) },
        choices: shuffle(opts, rand).map((a) => ({ kind: "list", value: join(a) })), answer: join(sorted),
        explain: `${sorted.map(fmtN).join(sign)}.`,
        explainSay: `From ${up ? "least to greatest" : "greatest to least"}: ${sorted.map(sayNum).join(", ")}.`, hint,
      };
    }
  }
  throw new Error(`unknown type ${type}`);
}

// ───────── ten times as much (grade 4) and one tenth (grade 5) ─────────

/** Choices that are the same digit in 4 places in a row (4, 40, 400, 4,000), covering places a and b, inside lo..hi. */
function samedigit(d, a, b, rand, lo = -3, hi = 5) {
  const top = Math.max(a, b), bottom = Math.min(a, b);
  const first = randInt(rand, Math.max(lo, top - 3), Math.min(bottom, hi - 3));
  return shuffle([0, 1, 2, 3].map((k) => placeValue(d, first + k)), rand).map((v) => ({ kind: "number", value: v }));
}
const PLAIN = (vals, rand, keep = false) => (keep ? vals : shuffle(vals, rand)).map((v) => ({ kind: "plain", value: v }));
const REL = [
  { value: "10", label: "10 times as much" },
  { value: "100", label: "100 times as much" },
  { value: "1/10", label: "1/10 as much" },
  { value: "1/100", label: "1/100 as much" },
];
const REL_SAY = { 10: "10 times as much", 100: "100 times as much", "1/10": "one tenth as much", "1/100": "one hundredth as much" };

/** A number with the digit d in places hi and lo and other digits all different from d. Whole if lo ≥ 0, else a decimal. */
function twinNumber(d, hi, lo, rand) {
  const top = Math.max(hi, Math.min(lo >= 0 ? 5 : 1, randInt(rand, Math.max(hi, 0), Math.max(hi, 0) + (lo >= 0 ? 2 : 1))));
  const bottom = Math.min(lo, lo >= 0 ? 0 : randInt(rand, Math.max(lo - 1, -3), lo));
  let s = "";
  for (let i = top; i >= bottom; i--) {
    if (i === -1) s += ".";
    let x;
    if (i === hi || i === lo) x = d;
    else do x = randInt(rand, i === top ? 1 : 0, 9); while (x === d || (i === bottom && i < 0 && x === 0));
    s += x;
  }
  if (bottom >= 0 && top >= 0 && !s.includes(".")) return Number(s);
  return s.startsWith(".") ? `0${s}` : s;
}

const TIMES_HINTS = {
  times10: "Not quite. 10 times as much moves the digit one place to the left.",
  over10: "Not quite. Which number, times 10, makes it? Move the digit one place to the right.",
  howMany: "Not quite. Each place to the left is worth 10 times as much.",
  rename: "Not quite. 10 ones make a ten, 10 tens make a hundred, and 10 hundreds make a thousand.",
  twin: "Not quite. Each place to the left is worth 10 times as much as the place to its right.",
  placeUp: "Not quite. Move one place to the left.",
  renameD: "Not quite. 10 thousandths make a hundredth, 10 hundredths make a tenth, and 10 tenths make a one.",
  twinD: "Not quite. One place to the left is worth 10 times as much. One place to the right is worth 1/10 as much.",
  tenthOf: "Not quite. 1/10 as much moves the digit one place to the right.",
  placeDown: "Not quite. One place to the right is worth 1/10 as much. One place to the left is worth 10 times as much.",
};

function timesQuestion(type, rand) {
  const d = randInt(rand, 1, 9);
  switch (type) {
    case "times10": { // What is 10 times 400?
      const k = randInt(rand, 1, 4), n = placeValue(d, k), answer = placeValue(d, k + 1);
      return {
        type, key: `${type}:${n}`, ask: `What is 10 times ${fmtN(n)}?`, show: { kind: "eq", items: [{ t: "10 ×" }, { n }, { t: "= ?" }] },
        choices: samedigit(d, k, k + 1, rand, 0), answer,
        explain: `10 × ${fmtN(n)} = ${fmtN(answer)}. The ${d} moves one place left, from the ${name(k)} to the ${name(k + 1)}.`, hint: TIMES_HINTS.times10,
      };
    }
    case "over10": { // 4,000 is 10 times what number?
      const k = randInt(rand, 2, 5), n = placeValue(d, k), answer = placeValue(d, k - 1);
      return {
        type, key: `${type}:${n}`, ask: `${fmtN(n)} is 10 times what number?`, show: { kind: "eq", items: [{ t: "10 × ? =" }, { n }] },
        choices: samedigit(d, k - 1, k, rand, 0), answer,
        explain: `10 × ${fmtN(answer)} = ${fmtN(n)}. One place to the right of the ${name(k)} is the ${name(k - 1)}.`, hint: TIMES_HINTS.over10,
      };
    }
    case "howMany": { // 7,000 is how many times as much as 700?
      const gap = rand() < 0.75 ? 1 : 2, k = randInt(rand, 0, 5 - gap);
      const big = placeValue(d, k + gap), small = placeValue(d, k), answer = 10 ** gap;
      return {
        type, key: `${type}:${big}:${small}`, ask: `${fmtN(big)} is how many times as much as ${fmtN(small)}?`,
        show: { kind: "eq", items: [{ n: big }, { t: "= ? ×" }, { n: small }] },
        choices: PLAIN([1, 10, 100, 1000], rand, true), answer,
        explain: `${fmtN(big)} = ${answer} × ${fmtN(small)}. The ${d} is ${gap === 1 ? "one place" : "two places"} to the left, and each place is worth 10 times as much.`,
        hint: TIMES_HINTS.howMany,
      };
    }
    case "rename": { // How many hundreds make 3,000?
      const u = randInt(rand, 1, 3), m = randInt(rand, 1, Math.min(2, 5 - u));
      const total = placeValue(d, u + m), answer = d * 10 ** m;
      return {
        type, key: `${type}:${u}:${total}`, ask: `How many ${name(u)} make ${fmtN(total)}?`,
        show: { kind: "eq", items: [{ n: total }, { t: "= ?" }, { place: u }] },
        choices: PLAIN([d, d * 10, d * 100, d * 1000], rand, true), answer,
        explain: `${fmtN(total)} = ${fmtN(answer)} ${name(u)}. 10 ${name(u - 1)} make 1 ${one(u)}, so count the ${name(u)}: ${fmtN(answer)} × ${fmtN(10 ** u)} = ${fmtN(total)}.`,
        hint: TIMES_HINTS.rename,
      };
    }
    case "twin": { // In 33,152, the left 3 is worth how many times the right 3?
      const gap = rand() < 0.8 ? 1 : 2, lo = randInt(rand, 0, 3), hi = Math.min(lo + gap, 5);
      const n = twinNumber(d, hi, hi - gap, rand);
      const big = placeValue(d, hi), small = placeValue(d, hi - gap), answer = 10 ** gap;
      return {
        type, key: `${type}:${n}`, ask: `The ${d} on the left is worth how many times as much as the ${d} on the right?`,
        show: { kind: "number", value: n, mark: [hi, hi - gap] },
        choices: PLAIN([1, 10, 100, 1000], rand, true), answer,
        explain: `The left ${d} is ${fmtN(big)}. The right ${d} is ${fmtN(small)}. ${fmtN(big)} is ${answer} times as much as ${fmtN(small)}.`,
        hint: TIMES_HINTS.twin,
      };
    }
    case "placeUp": { // Which place is worth 10 times as much as the hundreds?
      const p = randInt(rand, 0, 4), lo = Math.max(0, Math.min(p - 1, 2));
      return {
        type, key: `${type}:${p}`, ask: `Which place is worth 10 times as much as the ${name(p)}?`,
        show: { kind: "eq", items: [{ t: "10 ×" }, { place: p }, { t: "= ?" }] },
        choices: [lo + 3, lo + 2, lo + 1, lo].map((v) => ({ kind: "place", value: v })), answer: p + 1,
        explain: `The ${name(p + 1)}: 1 ${one(p + 1)} is worth 10 ${name(p)}.`, hint: TIMES_HINTS.placeUp,
      };
    }
  }
  throw new Error(`unknown type ${type}`);
}

function tenthQuestion(type, rand) {
  const d = randInt(rand, 1, 9);
  switch (type) {
    case "times10d": { // What is 10 times 0.3?
      const i = randInt(rand, -3, -1), x = placeValue(d, i), answer = placeValue(d, i + 1);
      return {
        type, key: `${type}:${x}`, ask: `What is 10 times ${fmtN(x)}?`, askSay: `What is 10 times ${sayNum(x)}?`,
        show: { kind: "eq", items: [{ t: "10 ×" }, { n: x }, { t: "= ?" }] },
        choices: samedigit(d, i, i + 1, rand, -3, 2), answer,
        explain: `10 × ${fmtN(x)} = ${fmtN(answer)}. The ${d} moves one place left, from the ${name(i)} to the ${name(i + 1)}.`,
        explainSay: `10 times ${sayNum(x)} is ${sayNum(answer)}. The ${d} moves one place left, from the ${name(i)} to the ${name(i + 1)}.`,
        hint: TIMES_HINTS.times10,
      };
    }
    case "tenthOf": { // What is 1/10 of 4?
      const i = randInt(rand, -2, 1), x = placeValue(d, i), answer = placeValue(d, i - 1);
      return {
        type, key: `${type}:${x}`, ask: `What is 1/10 of ${fmtN(x)}?`, askSay: `What is one tenth of ${sayNum(x)}?`,
        show: { kind: "eq", items: [{ t: "1/10 of" }, { n: x }, { t: "= ?" }] },
        choices: samedigit(d, i - 1, i, rand, -3, 2), answer,
        explain: `1/10 of ${fmtN(x)} is ${fmtN(answer)}. The ${d} moves one place right, from the ${name(i)} to the ${name(i - 1)}.`,
        explainSay: `One tenth of ${sayNum(x)} is ${sayNum(answer)}. The ${d} moves one place right, from the ${name(i)} to the ${name(i - 1)}.`,
        hint: TIMES_HINTS.tenthOf,
      };
    }
    case "twinD": { // 5.55: how much is the right 5 worth, compared to the middle one?
      const gap = rand() < 0.8 ? 1 : 2, hi = randInt(rand, -3 + gap, 1), lo = hi - gap;
      const n = twinNumber(d, hi, lo, rand);
      const rightFirst = rand() < 0.5;
      const [me, other] = rightFirst ? [lo, hi] : [hi, lo];
      const answer = rightFirst ? `1/${10 ** gap}` : String(10 ** gap);
      return {
        type, key: `${type}:${n}:${rightFirst}`,
        ask: `How much is the ${d} on the ${rightFirst ? "right" : "left"} worth, next to the ${d} on the ${rightFirst ? "left" : "right"}?`,
        show: { kind: "number", value: n, mark: [hi, lo] },
        choices: REL.map((r) => ({ kind: "rel", value: r.value, label: r.label })), answer,
        explain: `The ${d} on the ${rightFirst ? "right" : "left"} is ${fmtN(placeValue(d, me))}, and the other is ${fmtN(placeValue(d, other))}. So it's worth ${REL.find((r) => r.value === answer).label}.`,
        explainSay: `The ${d} on the ${rightFirst ? "right" : "left"} is ${sayNum(placeValue(d, me))}, and the other is ${sayNum(placeValue(d, other))}. So it's worth ${REL_SAY[answer]}.`,
        hint: TIMES_HINTS.twinD,
      };
    }
    case "placeDown": { // Which place is worth 1/10 as much as the ones?
      const down = rand() < 0.6;
      const p = down ? randInt(rand, -2, 1) : randInt(rand, -3, -1);
      const answer = down ? p - 1 : p + 1;
      const lo = Math.max(-3, Math.min(answer - randInt(rand, 1, 2), -1));
      return {
        type, key: `${type}:${p}:${down}`, ask: `Which place is worth ${down ? "1/10" : "10 times"} as much as the ${name(p)}?`,
        askSay: `Which place is worth ${down ? "one tenth" : "10 times"} as much as the ${name(p)}?`,
        show: { kind: "eq", items: [{ t: down ? "1/10 of" : "10 ×" }, { place: p }, { t: "= ?" }] },
        choices: [lo + 3, lo + 2, lo + 1, lo].map((v) => ({ kind: "place", value: v })), answer,
        explain: down ? `The ${name(answer)}: 10 ${name(answer)} make 1 ${one(p)}.` : `The ${name(answer)}: 1 ${one(answer)} is worth 10 ${name(p)}.`,
        hint: TIMES_HINTS.placeDown,
      };
    }
    case "renameD": { // How many hundredths make 0.4?
      const u = randInt(rand, -3, -1), m = randInt(rand, 1, Math.min(2, 1 - u));
      const total = placeValue(d, u + m), answer = d * 10 ** m;
      return {
        type, key: `${type}:${u}:${total}`, ask: `How many ${name(u)} make ${fmtN(total)}?`, askSay: `How many ${name(u)} make ${sayNum(total)}?`,
        show: { kind: "eq", items: [{ n: total }, { t: "= ?" }, { place: u }] },
        choices: PLAIN([d, d * 10, d * 100, d * 1000], rand, true), answer,
        explain: `${fmtN(total)} = ${fmtN(answer)} ${name(u)}. 10 ${name(u)} make 1 ${one(u + 1)}.`,
        explainSay: `${sayNum(total)} is ${fmtN(answer)} ${name(u)}. 10 ${name(u)} make 1 ${one(u + 1)}.`,
        hint: TIMES_HINTS.renameD,
      };
    }
  }
  throw new Error(`unknown type ${type}`);
}

// ───────── rounds ─────────

/** Each kind's 8 questions: the first stays first (a gentle start), the rest are shuffled. */
export const ROUNDS = {
  compare: ["compare", "compare", "compare", "mixed", "mixed", "greatest", "least", "order"],
  dcompare: ["compare", "compare", "compare", "mixed", "mixed", "greatest", "least", "order"],
  times: ["times10", "over10", "howMany", "rename", "rename", "twin", "twin", "placeUp"],
  decimal: ["toExpanded", "fromExpanded", "toWords", "fromWords", "digitIn", "placeOf", "valueOf", "sameValue"],
  evenodd: EVENODD_ROUND,
  tenth: ["times10d", "tenthOf", "tenthOf", "twinD", "twinD", "placeDown", "renameD", "renameD"],
};
const MAKERS = {
  compare: (t, rand, level) => compareQuestion(t, rand, false, level?.digits ?? null),
  evenodd: evenOddQuestion,
  dcompare: (t, rand) => compareQuestion(t, rand, true),
  times: timesQuestion,
  decimal: decQuestion,
  tenth: tenthQuestion,
};
export const makeQuestion45 = (kind, type, rand = Math.random, level = null) => MAKERS[kind](type, rand, level);

/** A level's round of 8: the classic round (sense.js) for levels with no kind, else this file's. No question twice. */
export function roundFor(level, seed = Date.now()) {
  if (!level.kind) return makeRound(level.places, seed);
  const rand = seeded(seed);
  const [first, ...rest] = ROUNDS[level.kind];
  const seen = new Set();
  return [first, ...shuffle(rest, rand)].slice(0, QUESTIONS_PER_ROUND).map((t) => {
    let q, tries = 0;
    do q = MAKERS[level.kind](t, rand, level); while (seen.has(q.key) && ++tries < 40);
    seen.add(q.key);
    return q;
  });
}

export { placeClass };
