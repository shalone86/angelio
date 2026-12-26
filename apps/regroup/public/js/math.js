// Regrouping math, kept pure so it can be tested in Node (npm test).
// Digits are stored least-significant first: digits(347, 3) → [7, 4, 3] (ones, tens, hundreds).

export const PLACES = [
  { key: "ones", name: "ones", Name: "Ones", one: "one", letter: "O", value: 1 },
  { key: "tens", name: "tens", Name: "Tens", one: "ten", letter: "T", value: 10 },
  { key: "hundreds", name: "hundreds", Name: "Hundreds", one: "hundred", letter: "H", value: 100 },
  { key: "thousands", name: "thousands", Name: "Thousands", one: "thousand", letter: "Th", value: 1000 },
];
/** Places for the big-number world (5 and 6 digits): the 4 above plus two more. */
export const INT_PLACES = [
  ...PLACES,
  { key: "tenthousands", name: "ten-thousands", Name: "Ten-thousands", one: "ten-thousand", letter: "TTh", value: 10000 },
  { key: "hundredthousands", name: "hundred-thousands", Name: "Hundred-thousands", one: "hundred-thousand", letter: "HTh", value: 100000 },
];
/** Places for the decimal world: lane 0 is hundredths, lane 2 is ones. A problem stores its numbers in hundredths (4.75 → 475). */
export const DEC_PLACES = [
  { key: "hundredths", name: "hundredths", Name: "Hundredths", one: "hundredth", letter: "0.01", value: 0.01 },
  { key: "tenths", name: "tenths", Name: "Tenths", one: "tenth", letter: "0.1", value: 0.1 },
  { key: "ones", name: "ones", Name: "Ones", one: "one", letter: "1", value: 1 },
  { key: "tens", name: "tens", Name: "Tens", one: "ten", letter: "10", value: 10 },
];
/** The names of a problem's (or stage's) lanes. It has `dec` when it is a decimal one. */
export const placesFor = (p) => (p?.dec ? DEC_PLACES : INT_PLACES);

/** "1 ten", "12 ones" */
export const count = (n, i, PL = PLACES) => `${n} ${n === 1 ? PL[i].one : PL[i].name}`;

/** A number as it is written: 50003 → "50,003" (commas from 5 digits up), decimals with their point, money with $. */
export function fmtNum(n, dec = 0, money = false) {
  const unit = 10 ** dec;
  const whole = Math.floor(n / unit);
  let s = whole >= 10000 ? whole.toLocaleString("en-US") : String(whole);
  if (dec) s += `.${String(n % unit).padStart(dec, "0")}`;
  return money ? `$${s}` : s;
}
export const fmtProb = (p, n) => fmtNum(n, p?.dec || 0, !!p?.money);

export const WORLDS = [
  { n: 1, places: 2, title: "Tens & Ones", emoji: "🐸", blurb: "10 ones make 1 ten." },
  { n: 2, places: 3, title: "Hundreds, Tens & Ones", emoji: "🦊", blurb: "10 tens make 1 hundred." },
  { n: 3, places: 4, title: "Thousands, Hundreds, Tens & Ones", emoji: "🐳", blurb: "10 hundreds make 1 thousand." },
  { n: 4, places: 6, title: "Big Numbers", emoji: "🚀", blurb: "10 thousands make 1 ten-thousand. 10 ten-thousands make 1 hundred-thousand." },
  { n: 5, places: 4, dec: 2, title: "Decimals & Money", emoji: "🪙", blurb: "10 hundredths make 1 tenth. 10 tenths make 1 one." },
];

export const OPS = {
  add: { title: "Add", emoji: "➕", sign: "+" },
  sub: { title: "Take away", emoji: "➖", sign: "−" },
  mix: { title: "Mix it up", emoji: "🔀" },
};

export const PROBLEMS_PER_STAGE = 8;

/** The kinds of stage. add / sub / mix are the original three (ids like "2-add"); the rest are new, each with its own id. */
export const KINDS = {
  meet: { label: "Meet trading", emoji: "👋" },
  warm: { label: "No trade needed", emoji: "🌤️" },
  need: { label: "Trade or not?", emoji: "🤔" },
  align: { label: "Line up the point", emoji: "📍" },
  add: { label: "Add", emoji: "➕" },
  sub: { label: "Take away", emoji: "➖" },
  zeros: { label: "Across the zeros", emoji: "0️⃣" },
  mix: { label: "Mix it up", emoji: "🔀" },
  missing: { label: "Missing digits", emoji: "🕵️" },
  check: { label: "Check it", emoji: "🔍" },
  word: { label: "Story problems", emoji: "📖" },
  add3: { label: "Add three", emoji: "3️⃣" },
  review: { label: "Mixed review", emoji: "🏆" },
};
/** Which stages each world has, in the order a kid meets them. */
export const WORLD_KINDS = {
  1: ["meet", "warm", "need", "add", "sub", "mix", "missing", "check", "word", "add3", "review"],
  2: ["meet", "warm", "need", "add", "sub", "mix", "missing", "check", "word", "add3", "review"],
  3: ["meet", "warm", "need", "add", "sub", "mix", "missing", "check", "word", "add3", "review"],
  4: ["meet", "need", "add", "sub", "zeros", "mix", "check", "word", "review"],
  5: ["meet", "align", "need", "add", "sub", "mix", "check", "word", "review"],
};
const KIND_OP = { add: "add", sub: "sub", zeros: "sub", add3: "add", align: "add" };
export const TRADE_KINDS = ["add", "sub", "mix"];
/** The kinds a kid can "Watch how": played on the mat, with a worked example. */
export const WATCH_KINDS = ["add", "sub", "mix", "zeros"];
const kindLabel = (kind, w) => (kind === "meet" ? (w.n === 4 ? "Meet big places" : w.n === 5 ? "Meet decimal places" : "Meet trading") : KINDS[kind].label);

export const STAGES = WORLDS.flatMap((w) => WORLD_KINDS[w.n].map((kind) => {
  const s = { id: `${w.n}-${kind}`, world: w.n, kind, op: KIND_OP[kind] ?? "mix", places: w.places, label: kindLabel(kind, w), emoji: KINDS[kind].emoji };
  if (w.dec) s.dec = w.dec;
  s.title = `${s.label}: ${w.title}`;
  return s;
}));
export const stageById = (id) => STAGES.find((s) => s.id === id);
export const stagesOfWorld = (n) => STAGES.filter((s) => s.world === n);
/** Is it one of the three original trading stages (add / take away / mix)? */
export const isTrade = (s) => TRADE_KINDS.includes(s.kind);
/** How many steps a stage has (a "meet" stage counts its own tasks). */
export const countOf = (s) => (s.kind === "meet" ? meetTasks(s).length : PROBLEMS_PER_STAGE);

export function digits(n, len) {
  const d = [];
  for (let i = 0; i < len; i++) d.push(Math.floor(n / 10 ** i) % 10);
  return d;
}
export const fromDigits = (d) => d.reduce((s, x, i) => s + x * 10 ** i, 0);
export const lengthOf = (n) => String(Math.abs(n)).length;

/** Column-by-column plan for a + b (right to left). */
export function addPlan(a, b, places) {
  const A = digits(a, places), B = digits(b, places);
  const cols = [];
  let carry = 0;
  for (let i = 0; i < places; i++) {
    const sum = A[i] + B[i] + carry;
    cols.push({ i, top: A[i], bot: B[i], carryIn: carry, sum, digit: sum % 10, regroup: sum >= 10 });
    carry = sum >= 10 ? 1 : 0;
  }
  return { cols, answer: a + b, overflow: carry };
}

/** Column-by-column plan for adding any number of numbers (the carry can be 2). */
export function addNPlan(nums, places) {
  const D = nums.map((n) => digits(n, places));
  const cols = [];
  let carry = 0;
  for (let i = 0; i < places; i++) {
    const ds = D.map((d) => d[i]);
    const sum = ds.reduce((s, x) => s + x, 0) + carry;
    cols.push({ i, ds, carryIn: carry, sum, digit: sum % 10, carryOut: Math.floor(sum / 10) });
    carry = Math.floor(sum / 10);
  }
  return { cols, answer: nums.reduce((s, x) => s + x, 0), overflow: carry };
}

/**
 * Column-by-column plan for a − b (right to left), the standard US algorithm.
 * A column that is short "trades" with the nearest column on its left that has something;
 * zeros in between become 10 and then 9 (borrowing across zeros). `chain` lists the columns
 * that each give 1 to the column on their right, from left to right.
 */
export function subPlan(a, b, places) {
  const work = digits(a, places), B = digits(b, places);
  const cols = [];
  for (let i = 0; i < places; i++) {
    const before = work[i];
    const chain = [];
    if (work[i] < B[i]) {
      let j = i + 1;
      while (j < places && work[j] === 0) j++;
      if (j >= places) throw new Error("a must be larger than b");
      for (let k = j; k > i; k--) {
        work[k] -= 1;
        work[k - 1] += 10;
        chain.push(k);
      }
    }
    cols.push({ i, top: before, work: work[i], bot: B[i], digit: work[i] - B[i], regroup: chain.length > 0, chain });
  }
  return { cols, answer: a - b };
}

export const plan = (p) => (p.op === "add" ? addPlan(p.a, p.b, p.places) : subPlan(p.a, p.b, p.places));
export const regroupCols = (p) => plan(p).cols.filter((c) => c.regroup).map((c) => c.i);
export const crossesZero = (p) => p.op === "sub" && plan(p).cols.some((c) => c.chain.length > 1);

/** Small seeded random generator so a stage can be replayed (and tested). */
export function seeded(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const randDigits = (rand, len) => randInt(rand, 10 ** (len - 1), 10 ** len - 1);
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOf = (a, rand) => a[Math.floor(rand() * a.length)];

/**
 * How hard problem `index` (0-based) of a stage is. Problems start easy (the bottom number has
 * fewer digits, one trade, in the ones) and grow toward several trades.
 *   bLen:  digits in the bottom number
 *   cols:  exact columns that must regroup (or null)
 *   min/max: how many columns regroup
 *   zero:  subtraction may borrow across a zero
 *   needZero: subtraction must borrow across a zero (its own makers; min and max don't apply)
 */
export function difficulty(places, index) {
  const i = Math.min(index, 7);
  if (places === 2) {
    return [
      { bLen: 1, cols: [0] }, { bLen: 1, cols: [0] }, { bLen: 1, cols: [0] }, { bLen: 2, cols: [0] },
      { bLen: 2, cols: [0] }, { bLen: 2, cols: [0] }, { bLen: 2, cols: [0] }, { bLen: 2, cols: [0] },
    ][i];
  }
  if (places === 3) {
    return [
      { bLen: 2, cols: [0] }, { bLen: 2, cols: [0] }, { bLen: 3, cols: [1] }, { bLen: 3, min: 1, max: 1 },
      { bLen: 3, min: 2, max: 2 }, { bLen: 3, min: 2, max: 2 }, { bLen: 3, min: 2, max: 2, zero: true, needZero: true }, { bLen: 3, min: 2, max: 2, zero: true, needZero: true },
    ][i];
  }
  if (places === 4) {
    return [
      { bLen: 3, min: 1, max: 1 }, { bLen: 3, min: 1, max: 1 }, { bLen: 4, min: 1, max: 2 }, { bLen: 4, min: 2, max: 2 },
      { bLen: 4, min: 2, max: 3, zero: true }, { bLen: 4, min: 3, max: 3, zero: true }, { bLen: 4, min: 3, max: 3, zero: true, needZero: true }, { bLen: 4, min: 3, max: 3, zero: true, needZero: true },
    ][i];
  }
  if (places === 5) {
    return [
      { bLen: 4, min: 1, max: 1 }, { bLen: 4, min: 1, max: 2 }, { bLen: 5, min: 2, max: 2 }, { bLen: 5, min: 2, max: 3 },
      { bLen: 5, min: 3, max: 3, zero: true }, { bLen: 5, min: 3, max: 4, zero: true }, { bLen: 5, min: 3, max: 4, zero: true, needZero: true }, { bLen: 5, min: 4, max: 4, zero: true, needZero: true },
    ][i];
  }
  return [
    { bLen: 5, min: 1, max: 2 }, { bLen: 5, min: 2, max: 3 }, { bLen: 6, min: 2, max: 3 }, { bLen: 6, min: 3, max: 4 },
    { bLen: 6, min: 3, max: 4, zero: true }, { bLen: 6, min: 4, max: 4, zero: true }, { bLen: 6, min: 4, max: 5, zero: true, needZero: true }, { bLen: 6, min: 4, max: 5, zero: true, needZero: true },
  ][i];
}

/** Decimal stages: numbers are stored in hundredths (4.75 → 475), so the same column rules apply. */
export function decDifficulty(index) {
  return [
    { places: 3, bLen: 2, cols: [0] }, // 4.75 + 0.68: a 0 in the ones place
    { places: 3, bLen: 3, cols: [0] },
    { places: 3, bLen: 3, cols: [1] },
    { places: 3, bLen: 3, min: 1, max: 1 },
    { places: 3, bLen: 3, min: 2, max: 2 },
    { places: 4, bLen: 4, min: 1, max: 2 },
    { places: 4, bLen: 4, min: 2, max: 3, zero: true, needZero: true },
    { places: 4, bLen: 4, min: 3, max: 3, zero: true, needZero: true },
  ][Math.min(index, 7)];
}

/** A "no trade needed" warm-up problem: nothing regroups. */
function warmSpec(places, index, dec = 0) {
  const bLen = index < 3 ? Math.max(1, places - 1) : places;
  return { places, bLen, none: true, ...(dec ? { dec } : {}) };
}

/** The shape of problem `index` of a stage: { places, dec?, bLen, … }. */
export function levelSpec(stage, index) {
  if (stage.kind === "warm") return warmSpec(stage.places, index, stage.dec);
  if (stage.dec) return { dec: stage.dec, ...decDifficulty(index) };
  if (stage.world === 4) {
    const places = index < 4 ? 5 : 6;
    return { places, ...difficulty(places, index) };
  }
  return { places: stage.places, ...difficulty(stage.places, index) };
}

/** The operation of problem `index` in a stage ("mix" alternates, starting with add or sub). */
export function opFor(stage, index, mixStart = 0) {
  if (stage.op !== "mix") return stage.op;
  return (index + mixStart) % 2 ? "sub" : "add";
}

/**
 * A subtraction with zeros in the way (50003 − 18476): the top number is a lead digit, some digits, `z` zeros,
 * then a ones digit that is too small, so the trade has to pass through every zero.
 */
export function zeroSub(places, z, rand, bLen = places) {
  const zeros = Math.min(Math.max(1, z), places - 2);
  for (let tries = 0; tries < 5000; tries++) {
    const lead = randInt(rand, 1, 9);
    const mid = [];
    for (let k = 0; k < places - 2 - zeros; k++) mid.push(randInt(rand, 1, 9));
    const d0 = randInt(rand, 1, 7);
    const a = Number([lead, ...mid, ...Array(zeros).fill(0), d0].join(""));
    const b = randDigits(rand, bLen);
    if (b >= a) continue;
    if (digits(b, places)[0] <= d0) continue;
    const p = { op: "sub", a, b, places };
    if (crossesZero(p)) return { a, b };
  }
  return null;
}

export function makeProblem(stage, index, rand = Math.random, mixStart = 0) {
  const op = opFor(stage, index, mixStart);
  const d = levelSpec(stage, index);
  const { places } = d;
  const extra = {};
  if (d.dec) { extra.dec = d.dec; if (stage.kind === "word" || index % 2 === 1) extra.money = true; }
  if (op === "sub" && d.needZero) {
    const z = zeroSub(places, stage.kind === "zeros" ? Math.min(places - 2, 1 + Math.floor(index / 2)) : 1 + (index >= 7 && places >= 4 ? 1 : 0), rand, Math.min(d.bLen, places));
    if (z) return { type: "game", op, a: z.a, b: z.b, places, ...extra };
  }
  for (let tries = 0; tries < 30000; tries++) {
    const a = randDigits(rand, places);
    const b = randDigits(rand, d.bLen);
    if (op === "add" && a + b >= 10 ** places) continue;
    if (op === "sub" && b >= a) continue;
    const p = { type: "game", op, a, b, places, ...extra };
    if (fits(p, d)) return p;
  }
  // Never expected, but a stage must never hang.
  return op === "add" ? { type: "game", op, a: 10 ** (places - 1) + 7, b: 5, places, ...extra } : { type: "game", op, a: 10 ** (places - 1) + 3, b: 6, places, ...extra };
}

export function fits(p, d) {
  const rc = regroupCols(p);
  if (d.none) return rc.length === 0 && !(p.op === "sub" && digits(p.b, p.places)[0] === 0);
  if (!rc.length) return false;
  if (p.op === "sub" && d.needZero) return crossesZero(p) && digits(p.b, p.places)[0] !== 0;
  if (d.cols && (rc.length !== d.cols.length || d.cols.some((c) => !rc.includes(c)))) return false;
  if (d.min && rc.length < d.min) return false;
  if (d.max && rc.length > d.max) return false;
  if (p.op === "sub") {
    if (!d.zero && crossesZero(p)) return false;
    // Keep the bottom number's ones from being 0 (nothing to do in the very first step).
    if (digits(p.b, p.places)[0] === 0) return false;
  }
  return true;
}

// ───────────────────────── do I need to trade? ─────────────────────────

/** Does a + b or a − b need a trade, which column first, and why (on screen and read aloud). */
export function tradeWhy(p) {
  const PL = placesFor(p);
  const pl = plan(p);
  const col = pl.cols.find((c) => c.regroup);
  const lenB = lengthOf(p.b);
  if (p.op === "add") {
    if (!col) return { need: false, col: -1, text: "Every lane adds up to 9 or less. No trade!" };
    const terms = [col.carryIn ? 1 : null, col.top, col.i < lenB ? col.bot : null].filter((x) => x !== null);
    return { need: true, col: col.i, text: `${terms.join(" + ")} = ${col.sum} ${PL[col.i].name}. That's 10 or more, so we trade!` };
  }
  if (!col) return { need: false, col: -1, text: "Every top digit is big enough to take away. No trade!" };
  return { need: true, col: col.i, text: `${col.top} − ${col.bot}: not enough ${PL[col.i].name}! We have to trade.` };
}

// ───────────────────────── word problems ─────────────────────────

const STORIES = {
  add: [
    "Mom baked {a} cookies for the parish picnic. Dad baked {b} more. How many cookies in all?",
    "The choir sang {a} songs on Saturday and {b} songs on Sunday. How many songs did they sing?",
    "The church has {a} candles. The hall has {b} more candles. How many candles are there together?",
    "Sam read {a} pages last week and {b} pages this week. How many pages did he read?",
    "A farm has {a} hens and {b} chicks. How many birds are on the farm?",
    "Lily picked {a} apples in the morning and {b} apples after lunch. How many apples did she pick?",
    "At Mass, {a} people sat on the left side and {b} people sat on the right side. How many people came?",
    "The bakery sold {a} rolls before noon and {b} rolls after noon. How many rolls did it sell?",
  ],
  sub: [
    "The church had {a} prayer cards. The children gave out {b} of them. How many are left?",
    "Dad had {a} nails. He used {b} to fix the fence. How many nails are left?",
    "There were {a} balloons at the party. {b} of them floated away. How many balloons are left?",
    "The library has {a} books. {b} books were checked out. How many books are still on the shelves?",
    "Grandma baked {a} loaves of bread. She gave {b} loaves to the food pantry. How many loaves did she keep?",
    "A garden has {a} flowers. The kids picked {b} for the altar. How many flowers are left in the garden?",
    "The parish picnic had {a} hot dogs. The kids ate {b}. How many hot dogs are left?",
    "Tom had {a} stamps in his collection. He gave {b} stamps to his friend. How many stamps does Tom have now?",
  ],
  bigAdd: [
    "A pilgrimage walked {a} steps on the first day and {b} steps on the second day. How many steps in all?",
    "A parish website had {a} visitors last year and {b} visitors this year. How many visitors altogether?",
    "A school collected {a} cans for the food drive in the fall and {b} cans in the spring. How many cans did it collect?",
    "A big library has {a} books in English and {b} books in other languages. How many books does it have?",
  ],
  bigSub: [
    "A new cathedral needs {a} bricks. The workers have laid {b} bricks. How many bricks are still needed?",
    "A food drive wants to collect {a} cans. So far there are {b} cans. How many more cans does it need?",
    "A town had {a} people. {b} of them moved away. How many people are still there?",
    "A stadium has {a} seats. {b} seats are taken. How many seats are empty?",
  ],
  moneyAdd: [
    "Lily bought a rosary for {a} and a card for {b}. How much did she spend?",
    "A pie costs {a} and a jug of milk costs {b}. How much do they cost together?",
    "Sam saved {a} in January and {b} in February. How much did he save?",
    "At the parish bake sale, Mia earned {a} on Saturday and {b} on Sunday. How much did she earn?",
  ],
  moneySub: [
    "Tom had {a}. He bought a toy for {b}. How much money does he have left?",
    "Grandma had {a} in her purse. She put {b} in the collection basket. How much is left?",
    "Dad had {a}. He paid {b} for bread and eggs. How much does he have now?",
    "Lily had {a}. She spent {b} at the bake sale. How much is left?",
  ],
};
const CUE = { add: "The two amounts get put together, so we add.", sub: "Some goes away, so we take away." };

/** A short story for a + b or a − b: { text, cue }. The numbers are written as the kid will see them. */
export function storyFor(p, rand = Math.random) {
  const key = p.dec ? (p.op === "add" ? "moneyAdd" : "moneySub") : p.places >= 5 ? (p.op === "add" ? "bigAdd" : "bigSub") : p.op;
  const text = pickOf(STORIES[key], rand).replace("{a}", fmtProb(p, p.a)).replace("{b}", fmtProb(p, p.b));
  return { text, cue: CUE[p.op] };
}
export const STORY_TEMPLATES = STORIES;

// ───────────────────────── adding three numbers ─────────────────────────

/** Grade 1 "Add three" (no blocks): three one-digit numbers that make 10 to 20 (7 + 5 + 8), then a two-digit number and two one-digit ones (24 + 7 + 5). Always one trade. */
function makeAdd3Grade1(index, rand) {
  for (let tries = 0; tries < 20000; tries++) {
    const nums = index < 4
      ? [randInt(rand, 2, 9), randInt(rand, 2, 9), randInt(rand, 2, 9)]
      : [randInt(rand, 11, 79), randInt(rand, 2, 9), randInt(rand, 2, 9)];
    const total = nums[0] + nums[1] + nums[2];
    if (index < 4 && (total < 10 || total > 20)) continue;
    const pl = addNPlan(nums, 2);
    if (pl.overflow || pl.cols[0].carryOut !== 1) continue;
    return { type: "add3", nums: index < 4 ? shuffle(nums, rand) : nums, places: 2 };
  }
  return { type: "add3", nums: [7, 5, 8], places: 2 };
}

function makeAdd3(stage, index, rand) {
  if (stage.world === 1) return makeAdd3Grade1(index, rand);
  const P = stage.places;
  const hi = Math.floor((10 ** P - 1) / 3);
  for (let tries = 0; tries < 20000; tries++) {
    const lo = index >= 3 ? 10 ** (P - 2) : 10 ** (P - 1);
    const nums = [randInt(rand, 10 ** (P - 1), hi), randInt(rand, lo, hi), randInt(rand, lo, hi)];
    const pl = addNPlan(nums, P);
    const regroups = pl.cols.filter((c) => c.carryOut > 0).length;
    if (pl.overflow || regroups < Math.min(index < 3 ? 1 : 2, P - 1)) continue;
    if (index >= 5 && !pl.cols.some((c) => c.carryOut >= 2)) continue;
    if (index < 3 && regroups > 1) continue;
    return { type: "add3", nums: shuffle(nums, rand), places: P };
  }
  return { type: "add3", nums: [27, 15, 38].map((n) => n * 10 ** (P - 2)).map((n) => Math.min(n, 10 ** P - 1)), places: P };
}

// ───────────────────────── missing digits ─────────────────────────

/** All the ways to fill the blanks (digit lists) that make the sum true. A blank at the front of a number can't be 0. */
export function missingSolutions(item) {
  const { op, rows, lens, blanks } = item;
  const out = [];
  const total = 10 ** blanks.length;
  for (let k = 0; k < total; k++) {
    const vals = blanks.map((_, j) => Math.floor(k / 10 ** j) % 10);
    const cur = { a: rows.a, b: rows.b, c: rows.c };
    let ok = true;
    blanks.forEach((bl, j) => {
      const d = vals[j];
      if (bl.pos === lens[bl.row] - 1 && d === 0) ok = false;
      const old = digits(rows[bl.row], lens[bl.row])[bl.pos];
      cur[bl.row] += (d - old) * 10 ** bl.pos;
    });
    if (!ok) continue;
    if ((op === "add" ? cur.a + cur.b : cur.a - cur.b) === cur.c) out.push(vals);
  }
  return out;
}

function makeMissing(stage, index, rand, mixStart) {
  // Grade 1 keeps it to 1st grade size: adding only, a one-digit number (37 + ? = 41), one box at a time.
  const g1 = stage.world === 1;
  const base = { ...stage, kind: "mix", op: g1 ? "add" : "mix" };
  for (let tries = 0; tries < 400; tries++) {
    const p = makeProblem(base, g1 ? Math.min(index, 2) : index, rand, mixStart);
    const c = p.op === "add" ? p.a + p.b : p.a - p.b;
    const rows = { a: p.a, b: p.b, c };
    const lens = { a: lengthOf(p.a), b: lengthOf(p.b), c: lengthOf(c) };
    const nBlank = g1 || index < 4 ? 1 : 2;
    const cells = [];
    for (const row of ["a", "b", "c"]) for (let pos = 0; pos < lens[row]; pos++) cells.push({ row, pos });
    const blanks = [];
    for (const cell of shuffle(cells, rand)) {
      if (blanks.length < nBlank && !blanks.some((x) => x.pos === cell.pos)) blanks.push(cell);
    }
    if (blanks.length < nBlank) continue;
    blanks.sort((x, y) => x.pos - y.pos);
    const item = { type: "missing", op: p.op, places: p.places, rows, lens, blanks };
    const sols = missingSolutions(item);
    const truth = blanks.map((bl) => digits(rows[bl.row], lens[bl.row])[bl.pos]);
    if (sols.length === 1 && sols[0].every((d, j) => d === truth[j])) return item;
  }
  const p = { op: "add", a: 27, b: 15 };
  const rows = { a: p.a, b: p.b, c: 42 };
  return { type: "missing", op: "add", places: 2, rows, lens: { a: 2, b: 2, c: 2 }, blanks: [{ row: "c", pos: 0 }] };
}

// ───────────────────────── check with the opposite ─────────────────────────

/**
 * Somebody says a + b = c (or a − b = c) and we check it with the opposite: c − b should give a back.
 * A wrong claim is the classic mistake: forgetting the trade (so the next lane is 1 off).
 * The playable part is `p`, the opposite problem on the mat.
 */
function makeCheck(stage, index, rand, mixStart) {
  const base = { ...stage, kind: "mix", op: "mix" };
  const P = stage.world === 4 ? 5 : stage.places;
  for (let tries = 0; tries < 500; tries++) {
    const p = makeProblem({ ...base, places: P, world: stage.world === 4 ? 1 : stage.world }, Math.min(index, 7), rand, mixStart);
    const first = regroupCols(p)[0];
    const right = rand() < 0.5;
    const c = p.op === "add" ? p.a + p.b : p.a - p.b;
    const claim = right ? c : p.op === "add" ? c - 10 ** (first + 1) : c + 10 ** (first + 1);
    const back = p.op === "add" ? { op: "sub", a: claim, b: p.b } : { op: "add", a: claim, b: p.b };
    if (back.op === "sub" && !(claim > p.b)) continue;
    if (back.op === "add" && claim + p.b >= 10 ** p.places) continue;
    if (claim < 10 ** (p.places - 1) || claim >= 10 ** p.places) continue;
    const game = { type: "game", op: back.op, a: back.a, b: back.b, places: p.places };
    if (p.dec) game.dec = p.dec;
    if (p.money) game.money = true;
    return { ...game, check: { op: p.op, a: p.a, b: p.b, claim, right, truth: c } };
  }
  return { type: "game", op: "sub", a: 42, b: 15, places: 2, check: { op: "add", a: 27, b: 15, claim: 42, right: true, truth: 42 } };
}

// ───────────────────────── lining up decimals ─────────────────────────

const decText = (n) => String(n);
/**
 * Three ways to write a + b: points lined up (the right one), last digits lined up, first digits lined up.
 * Each line is { text, pad }: the last `pad` characters are zeros (or the point) added to fill the gap.
 */
export function alignLayouts(aStr, bStr, op = "add") {
  const parts = (s) => { const [i, f = ""] = s.split("."); return { i, f, hasPoint: s.includes(".") }; };
  const A = parts(aStr), B = parts(bStr);
  const fl = Math.max(A.f.length, B.f.length), il = Math.max(A.i.length, B.i.length);
  const lined = (x) => {
    const pad = fl - x.f.length;
    const text = `${x.i.padStart(il)}${fl ? "." : ""}${x.f.padEnd(fl, "0")}`;
    return { text, pad: pad + (!x.hasPoint && fl ? 1 : 0) };
  };
  const width = Math.max(aStr.length, bStr.length);
  const right = (s) => ({ text: s.padStart(width), pad: 0 });
  const left = (s) => ({ text: s.padEnd(width), pad: 0 });
  return [
    { id: "points", ok: true, op, lines: [lined(A), lined(B)] },
    { id: "right", ok: false, op, lines: [right(aStr), right(bStr)] },
    { id: "left", ok: false, op, lines: [left(aStr), left(bStr)] },
  ];
}
/** The column where the decimal point is in a line of an alignLayouts() option (or the end, for a whole number). */
export const pointCol = (line) => { const k = line.text.indexOf("."); return k < 0 ? line.text.length : k; };

function makeAlign(stage, index, rand) {
  for (let tries = 0; tries < 2000; tries++) {
    const mk = () => {
      const il = randInt(rand, 1, index < 3 ? 1 : 2), fl = randInt(rand, 0, 2);
      const i = String(randInt(rand, il === 1 ? 1 : 10, 10 ** il - 1));
      const f = fl ? String(randInt(rand, 1, 10 ** fl - 1)).padStart(fl, "0").replace(/0+$/, "") || "5" : "";
      return f ? `${i}.${f}` : i;
    };
    const a = mk(), b = mk();
    const op = index % 3 === 2 ? "sub" : "add";
    const fa = (a.split(".")[1] ?? "").length, fb = (b.split(".")[1] ?? "").length;
    if (fa === fb) continue;
    if (op === "sub" && Number(a) <= Number(b)) continue;
    const opts = alignLayouts(a, b, op);
    // the wrong ones must really be different from the right one
    if (opts.slice(1).some((o) => o.lines.every((l, k) => l.text.trim() === opts[0].lines[k].text.trim() && false))) continue;
    if (opts[1].lines.map(pointCol).join() === opts[0].lines.map(pointCol).join()) continue;
    if (opts[2].lines.map(pointCol).join() === opts[0].lines.map(pointCol).join()) continue;
    if (new Set(opts.map((o) => o.lines.map((l) => l.text).join("|"))).size < 3) continue;
    return { type: "align", op, a, b, order: shuffle([0, 1, 2], rand), places: stage.places, dec: stage.dec };
  }
  return { type: "align", op: "add", a: "3.5", b: "12.25", order: [0, 1, 2], places: stage.places, dec: stage.dec };
}

// ───────────────────────── a stage's items ─────────────────────────

const GAME_KINDS = ["add", "sub", "mix", "warm", "zeros", "word"];

/** One question of a kind, at difficulty `index`. */
export function makeItem(kind, stage, index, rand = Math.random, mixStart = 0) {
  const st = { ...stage, kind, op: KIND_OP[kind] ?? "mix" };
  if (kind === "zeros") return makeZeros(st, index, rand);
  if (kind === "need") return makeNeed(st, index, rand);
  if (kind === "missing") return makeMissing(st, index, rand, mixStart);
  if (kind === "check") return makeCheck(st, index, rand, mixStart);
  if (kind === "add3") return makeAdd3(st, index, rand);
  if (kind === "align") return makeAlign(st, index, rand);
  if (kind === "word") {
    // The stories say "{b} pages", "{b} loaves"...: a 1 would read "1 pages", so a story never uses a 1.
    let p = makeProblem({ ...st, op: "mix" }, index, rand, mixStart);
    for (let t = 0; t < 200 && !p.dec && (p.a === 1 || p.b === 1); t++) p = makeProblem({ ...st, op: "mix" }, index, rand, mixStart);
    return { ...p, story: storyFor(p, rand) };
  }
  return makeProblem(kind === "warm" ? { ...st, op: "mix" } : st, index, rand, mixStart);
}

/** Subtraction across zeros (a stage of its own in the big-number world). */
function makeZeros(stage, index, rand) {
  const places = index < 4 ? 5 : 6;
  const z = Math.min(places - 2, 2 + Math.floor(index / 3));
  const r = zeroSub(places, z, rand, places - (index % 2));
  const [a, b] = r ? [r.a, r.b] : [50003, 18476];
  return { type: "game", op: "sub", a, b, places: r ? places : 5 };
}

/** "Do I need to trade?": about half do. */
function makeNeed(stage, index, rand) {
  const want = rand() < 0.5;
  const base = { ...stage, kind: want ? "mix" : "warm", op: "mix" };
  const op = rand() < 0.5 ? "add" : "sub";
  const p = makeProblem({ ...base, op }, index, rand, 0);
  return { type: "need", op: p.op, a: p.a, b: p.b, places: p.places, ...(p.dec ? { dec: p.dec } : {}), ...(p.money ? { money: true } : {}) };
}

/** Which kinds a review shows, in order (the later ones are harder). */
export const REVIEW_KINDS = {
  1: ["need", "add", "sub", "missing", "word", "check", "add3", "mix"],
  2: ["need", "add", "sub", "missing", "word", "check", "add3", "mix"],
  3: ["need", "add", "sub", "missing", "word", "check", "add3", "mix"],
  4: ["need", "add", "sub", "zeros", "word", "check", "add", "sub"],
  5: ["align", "need", "add", "sub", "word", "check", "add", "sub"],
};

export const itemKey = (it) => [it.type, it.op, it.a, it.b, it.nums?.join("+"), it.check?.claim, it.blanks?.map((b) => `${b.row}${b.pos}`).join(""), it.rows ? `${it.rows.a},${it.rows.b}` : ""].join(":");

/** How many set rounds each stage, estimation lesson and Number Sense lesson has: every line is recorded, and a lesson mixes them (host-voice.js mixRounds). */
export const ROUNDS = 3;

/** The items of a stage (what `app.js` plays), replayable from a seed. */
export function makeStage(stage, seed = Date.now(), avoidKeys = []) {
  const rand = seeded(seed);
  const avoid = new Set(avoidKeys);
  const mixStart = Math.floor(rand() * 2);
  const out = [];
  const n = PROBLEMS_PER_STAGE;
  for (let i = 0; i < n; i++) {
    const kind = stage.kind === "review" ? REVIEW_KINDS[stage.world][i] : stage.kind;
    let it, tries = 0;
    do {
      it = makeItem(kind, stage, i, rand, mixStart);
      tries++;
    } while (
      (tries < 200 && out.some((q) => itemKey(q) === itemKey(it))) ||
      (tries < 40 && avoid.has(itemKey(it)))
    );
    out.push(it);
  }
  return out;
}

// ───────────────────────── meet trading ─────────────────────────

/**
 * The steps of a "Meet trading" stage, each on two lanes (`lane` and the one to its left):
 * bundle 10 → 1, break 1 → 10, and "can we trade?" questions. Fixed numbers (a first lesson).
 */
export function meetTasks(stage) {
  const pairs = { 1: [0], 2: [1], 3: [2], 4: [3, 4], 5: [0, 1] }[stage.world] ?? [0];
  const tasks = [];
  pairs.forEach((lane, k) => {
    const b = k === 0 ? { low: 13, high: 2 } : { low: 14, high: 4 };
    const bAns = b.high + 1;
    tasks.push({ kind: "bundle", lane, low: b.low, high: b.high, after: { low: b.low - 10, high: bAns }, answer: bAns, ask: "high", choices: [...new Set([bAns, b.high, b.low])].sort((x, y) => x - y) });
    const r = k === 0 ? { low: 2, high: 3 } : { low: 5, high: 2 };
    const rAns = r.low + 10;
    tasks.push({ kind: "break", lane, low: r.low, high: r.high, after: { low: rAns, high: r.high - 1 }, answer: rAns, ask: "low", choices: [...new Set([rAns, r.low, r.high])].sort((x, y) => x - y) });
  });
  const L = pairs[0];
  tasks.push({ kind: "decide", lane: L, low: 7, high: 1, yes: false });
  tasks.push({ kind: "decide", lane: L, low: 12, high: 1, yes: true });
  return tasks;
}

// ───────────────────────── examples ─────────────────────────

const EXAMPLES = {
  1: { places: 2, add: { a: 27, b: 15 }, sub: { a: 42, b: 17 } },
  2: { places: 3, add: { a: 258, b: 167 }, sub: { a: 432, b: 158 }, zero: { a: 402, b: 158 } },
  3: { places: 4, add: { a: 2476, b: 1658 }, sub: { a: 5203, b: 1847 }, zero: { a: 5003, b: 1847 } },
  4: { places: 5, add: { a: 34258, b: 21479 }, sub: { a: 63482, b: 21759 }, zero: { a: 50003, b: 18476 } },
  5: { places: 3, dec: 2, money: true, add: { a: 475, b: 268 }, sub: { a: 725, b: 368 }, zero: { a: 500, b: 235 } },
};
const exFlags = (e) => ({ places: e.places, ...(e.dec ? { dec: e.dec, money: !!e.money } : {}) });

/** A fixed, friendly example for the "Watch how" lesson of each stage. */
export function exampleFor(stage) {
  const e = EXAMPLES[stage.world];
  const op = stage.op === "mix" ? "add" : stage.op;
  return { op, ...exFlags(e), ...e[op] };
}

/** The "borrow across a zero" example: the zero has nothing to give, so it passes the trade along. */
export function zeroExampleFor(stage) {
  const e = EXAMPLES[stage.world];
  return e?.zero ? { op: "sub", ...exFlags(e), ...e.zero } : null;
}
/** Does this stage's Watch how also show the zero example? (Only where zero-crossing problems can appear.) */
export const hasZeroDemo = (stage) => !!EXAMPLES[stage.world]?.zero && stage.op !== "add" && ["sub", "mix", "zeros"].includes(stage.kind);

/**
 * Stars for a finished stage: 3 only with no hints and at most 1 mistake, 2 for a few mistakes, otherwise 1.
 * (A giant sticker still needs no mistakes at all.)
 */
export function starsFor(mistakes, hints = 0) {
  if (hints === 0 && mistakes <= 1) return 3;
  return mistakes <= 4 ? 2 : 1;
}
