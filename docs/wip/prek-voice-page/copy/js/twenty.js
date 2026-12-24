// PreK Math "To 20" (Kindergarten): count 11 to 20, teen numbers as "ten and some more", make 10, bridge to 20.
// Pure question making (no DOM, no kit imports), seeded; tested in test/twenty.test.js. twenty-view.js shows them.
// Every picture comes from tenFrameHtml() below, so the tests can count the dots the child will really see.

export const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
  "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
export const word = (n) => NUM_WORDS[n];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export const TWENTY_LEVELS = [
  { id: "teens-count", topic: "twenty", type: "teen-count", title: "Count to 20", emoji: "🔟" },
  { id: "teens-ten", topic: "twenty", type: "teen-ten", title: "Ten and some more", emoji: "🔢" },
  { id: "teens-match", topic: "twenty", type: "teen-match", title: "Match the number", emoji: "🔗" },
  { id: "make-10", topic: "twenty", type: "make-ten", title: "Make 10", emoji: "🧩" },
  { id: "bridge-20", topic: "twenty", type: "bridge", title: "Bridge to 20", emoji: "🌉" },
];

/** A ten-frame as HTML: 10 cells, the first `a` hold blue dots, the next `b` yellow dots; `off` more yellow dots wait hidden
 *  (they show when the empty boxes are filled). Dots that are drawn: class="dot a" / class="dot b" (hidden ones say "dot b off"). */
export function tenFrameHtml(a, b = 0, { off = 0, cls = "" } = {}) {
  let cells = "";
  for (let i = 0; i < 10; i++) {
    const dot = i < a ? `<i class="dot a"></i>` : i < a + b ? `<i class="dot b"></i>` : i < a + b + off ? `<i class="dot b off"></i>` : "";
    cells += `<span class="tcell">${dot}</span>`;
  }
  return `<div class="tf ${cls}">${cells}</div>`;
}
/** How a number 11 to 20 is drawn: [dots in the first frame, dots in the second]: a full ten, then the rest in yellow. */
export const framesOf = (n) => [Math.min(n, 10), Math.max(0, n - 10)];
/** One picture of n (1 to 20): one ten-frame up to 10, two frames after (the first full, in blue; the extras in yellow). */
export function pictureHtml(n, cls = "") {
  const [x, y] = framesOf(n);
  return n <= 10 ? `<div class="tfs ${cls}">${tenFrameHtml(n, 0, { cls })}</div>` : `<div class="tfs ${cls}">${tenFrameHtml(x, 0, { cls })}${tenFrameHtml(0, y, { cls })}</div>`;
}
/** Count the visible dots in some HTML from the functions above (used by the tests and by nothing else). */
export const dotsIn = (html) => (html.match(/class="dot [ab]"/g) ?? []).length;

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Three different choices in lo..hi that include `answer`, close to it (±1, ±2), in order. */
export function choicesNear(answer, lo, hi, rand) {
  const set = new Set([answer]);
  const near = shuffle([answer - 2, answer - 1, answer + 1, answer + 2].filter((x) => x >= lo && x <= hi), rand);
  while (set.size < 3 && near.length) set.add(near.shift());
  for (let x = lo; set.size < 3 && x <= hi; x++) set.add(x);
  return [...set].sort((a, b) => a - b);
}

/** Question `k` of a level: { type, n/…, choices (numbers), answer (index into choices), say (spoken), prompt (shown), hint, reveal, right } */
export function makeTwentyQuestion(level, k, rand) {
  switch (level.type) {
    case "teen-count": {
      const n = k < 2 ? randInt(rand, 11, 14) : randInt(rand, 11, 20);
      const choices = choicesNear(n, 11, 20, rand);
      return { type: "teen-count", n, frames: framesOf(n), choices, answer: choices.indexOf(n),
        say: "How many dots are there? Count them all. Tap each dot, then pick the number.", prompt: "How many?",
        hint: "The first frame is full: that's ten. Now count on the yellow dots, one at a time.",
        right: `${cap(word(n))}! Ten and ${word(n - 10)} more is ${word(n)}.`, reveal: `It's ${n}. Ten in the full frame, and ${n - 10} more: ${word(n)}.` };
    }
    case "teen-ten": {
      const n = randInt(rand, 11, 19), e = n - 10;
      if (k % 2 === 0) {
        const choices = choicesNear(n, 11, 19, rand);
        return { type: "teen-ten", ask: "ten", n, extra: e, frames: framesOf(n), choices, answer: choices.indexOf(n),
          say: `Ten and ${word(e)} more. What number is that?`, prompt: `10 + ${e}`,
          hint: `A full frame is ten. Count the yellow dots: ten and the yellow dots.`,
          right: `Ten and ${word(e)} is ${word(n)}!`, reveal: `Ten and ${word(e)} is ${word(n)}. It's ${n}.` };
      }
      const choices = choicesNear(n, 11, 19, rand);
      return { type: "teen-ten", ask: "name", n, extra: e, frames: framesOf(n), choices, answer: choices.indexOf(n),
        say: `Which number says ${word(n)}?`, prompt: "Which number?",
        hint: `The picture helps: a full ten and some more. Count the yellow dots.`,
        right: `${cap(word(n))} is ten and ${word(e)}!`, reveal: `${cap(word(n))} is ${n}: ten and ${word(e)}.` };
    }
    case "teen-match": {
      const n = randInt(rand, 11, 20);
      const choices = choicesNear(n, 11, 20, rand);
      return { type: "teen-match", n, choices, answer: choices.indexOf(n),
        say: `Look at the number ${word(n)}. Which picture shows ${word(n)} dots?`, prompt: `${n}`,
        hint: n === 20 ? "Twenty is two full frames: ten and ten." : `Look for a full frame of ten, then the yellow dots: ${n - 10} of them.`,
        right: `${cap(word(n))} dots!`, reveal: n === 20 ? "Twenty is two full frames: ten and ten." : `${cap(word(n))} is ten and ${word(n - 10)}. Here it is.` };
    }
    case "make-ten": {
      const d = k < 2 ? randInt(rand, 5, 9) : randInt(rand, 1, 9), need = 10 - d;
      const choices = choicesNear(need, 1, 9, rand);
      return { type: "make-ten", have: d, need, choices, answer: choices.indexOf(need),
        say: `${cap(word(d))} dots are in the ten-frame. How many more dots make ten?`, prompt: `${d} and ? make 10`,
        hint: "Count the empty boxes. Each empty box needs one more dot.",
        right: `${cap(word(d))} and ${word(need)} make ten!`, reveal: `${cap(word(d))} and ${word(need)} more make ten. ${need} empty ${need === 1 ? "box" : "boxes"}.` };
    }
    case "bridge": {
      const a = k < 2 ? randInt(rand, 8, 9) : randInt(rand, 6, 9);
      const lo = 11 - a, hi = k < 2 ? 5 : 9, b = randInt(rand, lo, Math.max(lo, hi)), fill = 10 - a, rest = b - fill, sum = a + b;
      const choices = choicesNear(sum, 11, 20, rand);
      return { type: "bridge", a, b, fill, rest, sum, choices, answer: choices.indexOf(sum),
        say: `${cap(word(a))} dots in the first frame, and ${word(b)} more dots. Tap the dots to fill the first frame to ten!`, prompt: `${a} + ${b}`,
        hint: `Fill the first frame to ten: ${a} and ${fill} make ten. Then count on the ${rest} that are left.`,
        right: `${cap(word(a))} and ${word(fill)} make ten. Ten and ${word(rest)} is ${word(sum)}!`, reveal: `${a} + ${b} = ${sum}. ${cap(word(a))} and ${word(fill)} make ten, and ${word(rest)} more is ${word(sum)}.` };
    }
  }
  throw new Error(`unknown level type ${level.type}`);
}

/** Five questions, never the same number twice in a level. */
export function makeTwentyLevel(level, seed = Date.now(), per = 5) {
  let t = seed >>> 0;
  const rand = () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  const key = (q) => q.n ?? q.have ?? `${q.a}+${q.b}`;
  const out = [];
  for (let k = 0; k < per; k++) {
    let q, tries = 0;
    do q = makeTwentyQuestion(level, k, rand);
    while (tries++ < 60 && out.some((p) => key(p) === key(q)));
    out.push(q);
  }
  return out;
}
