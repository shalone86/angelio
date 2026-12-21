// Measurement, Time & Money: bar graphs (Grades 3 to 5) and mode, median and mean (Grades 4 to 5).
// Pure (no DOM) and tested in Node (test/stats.test.js). Every question has exactly one right answer:
//   mode   : data sets with exactly one mode (one number appears more times than any other)
//   median : an odd count of numbers, so there is one middle number
//   mean   : numbers that share out evenly, so the mean is a whole number
//   bars   : every bar ends exactly on a number line, so nothing is read "in between"
// A question is the same shape as the other levels' `choose` questions (prompt, say, hint, why, choices, answer);
// `chart` draws a bar graph (measure-svg.js chartSvg) and `dataset` draws number tiles or cube stacks (dataSvg below).
// `dataset.walk` is the animated "Watch how": [{ caption, values, hl }] (scenes.js draws it step by step).

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ───────── small helpers (own copies: this file imports nothing, so measure.js can import it) ─────────
const pick = (a, rand) => a[Math.floor(rand() * a.length)];
const int = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
function shuffle(a, rand) {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** The answer and up to count-1 different wrong choices, as strings, in random order. */
function choicesOf(answer, foils, rand, count = 4) {
  const seen = new Set([String(answer)]);
  const out = [];
  for (const f of shuffle(foils, rand)) {
    const s = String(f);
    if (f != null && !seen.has(s)) { seen.add(s); out.push(s); if (out.length === count - 1) break; }
  }
  return shuffle([String(answer), ...out], rand);
}
const say = (nums) => nums.join(", ");
const sortNum = (a) => [...a].sort((x, y) => x - y);

// ───────── the pictures ─────────

/** A data set as number tiles (kind "tiles") or as stacks of cubes, one stack per number (kind "stacks"). `hl`: indexes to ring.
 *  A value of null is drawn as "?". `labels` name each stack. */
export function dataSvg({ kind = "tiles", values = [], hl = [], labels = [], title = "", size = 320 } = {}) {
  const W = 320;
  const ring = new Set(hl);
  let body = "", H;
  if (kind === "stacks") {
    const n = values.length, colW = Math.min(52, 292 / Math.max(1, n)), cell = 12, gap = 2;
    const top = Math.max(...values.map((v) => v ?? 0), 4);
    H = 44 + top * (cell + gap) + 38;
    const x0 = (W - n * colW) / 2;
    const colors = ["#1d7fe0", "#1ea55b", "#ff8a00", "#8b46d6", "#e5484d"];
    body = values.map((v, i) => {
      const cx = x0 + i * colW + colW / 2, bx = cx - 15;
      let cubes = "";
      for (let k = 0; k < (v ?? 0); k++) cubes += `<rect x="${bx}" y="${(H - 36 - (k + 1) * (cell + gap) + gap).toFixed(1)}" width="30" height="${cell}" rx="3" fill="${colors[i % colors.length]}"/>`;
      const rim = ring.has(i) ? `<rect x="${bx - 5}" y="${(H - 36 - (v ?? 0) * (cell + gap) - 3).toFixed(1)}" width="40" height="${((v ?? 0) * (cell + gap) + 8).toFixed(1)}" rx="8" fill="none" stroke="#16a34a" stroke-width="3"/>` : "";
      return `${cubes}${rim}<text x="${cx}" y="${H - 20}" text-anchor="middle" font-size="15" font-weight="900" fill="#2b2340">${v ?? "?"}</text>
        <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#4f4668">${esc(labels[i] ?? "")}</text>`;
    }).join("");
  } else {
    const n = values.length, tw = n > 8 ? 30 : 34, gap = 4;
    H = 112;
    const x0 = (W - (n * tw + (n - 1) * gap)) / 2;
    body = values.map((v, i) => {
      const x = x0 + i * (tw + gap);
      const on = ring.has(i);
      return `<rect x="${x.toFixed(1)}" y="48" width="${tw}" height="46" rx="9" fill="${v == null ? "#fff3d6" : on ? "#d9f7e4" : "#eaf3ff"}" stroke="${on ? "#16a34a" : "#9cc3ee"}" stroke-width="${on ? 3.5 : 2}"/>
        <text x="${(x + tw / 2).toFixed(1)}" y="79" text-anchor="middle" font-size="20" font-weight="900" fill="#2b2340">${v ?? "?"}</text>`;
    }).join("");
  }
  return `<svg ${NS} viewBox="0 0 ${W} ${H}" width="${size}" height="${Math.round(size * (H / W))}" class="geo-svg data-svg" aria-hidden="true">
    <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#fffdf7" stroke="#d7e6f7" stroke-width="2"/>
    <text x="${W / 2}" y="28" text-anchor="middle" font-size="14" font-weight="900" fill="#135ea9">${esc(title)}</text>
    ${body}
  </svg>`;
}

// ───────── bar graphs ─────────

const BAR_TOPICS = [
  { title: "Pets in Our Class", unit: "pets", who: "pets", labels: ["Dogs", "Cats", "Fish", "Birds", "Frogs"] },
  { title: "Books Read This Week", unit: "books", who: "books", labels: ["Mon", "Tue", "Wed", "Thu", "Fri"] },
  { title: "Lunch Choices", unit: "kids", who: "kids", labels: ["Pizza", "Soup", "Tacos", "Salad", "Fruit"] },
  { title: "Cookies Sold", unit: "cookies", who: "cookies", labels: ["Sam", "Ana", "Leo", "Mia", "Joe"] },
  { title: "Birds at the Feeder", unit: "birds", who: "birds", labels: ["Robin", "Jay", "Dove", "Wren", "Finch"] },
  { title: "Candles Lit", unit: "candles", who: "candles", labels: ["Week 1", "Week 2", "Week 3", "Week 4"] },
];
const barChart = (topic, rows, scale) => ({ kind: "bar", title: topic.title, scale, rows });

/** A bar graph: distinct whole numbers of steps (each bar ends on a number line), 4 or 5 bars. */
function barSet(rand, scales) {
  const topic = pick(BAR_TOPICS, rand);
  const scale = pick(scales, rand);
  const n = Math.min(topic.labels.length, int(rand, 4, 5));
  const ks = shuffle([1, 2, 3, 4, 5, 6], rand).slice(0, n);
  const rows = topic.labels.slice(0, n).map((label, i) => ({ label, value: ks[i] * scale }));
  return { topic, scale, rows, chart: barChart(topic, rows, scale) };
}
const byLabel = (rows, label) => rows.find((r) => r.label === label);
const bigFirst = (rows, rand) => { const [a, b] = shuffle(rows, rand).slice(0, 2); return a.value > b.value ? [a, b] : [b, a]; };

const barQ = (g, o) => ({ type: "choose", chart: g.chart, ...o });

export const BAR_KINDS = {
  read: (g, rand) => {
    const r = pick(g.rows, rand), s = g.scale;
    return barQ(g, {
      prompt: `What number does the ${r.label} bar reach?`, say: `Look at the top of the ${r.label} bar, then follow it across to the numbers on the side. What number does the ${r.label} bar reach?`,
      choices: choicesOf(r.value, [r.value + s, r.value - s, r.value + 2 * s, r.value + 3 * s].filter((x) => x > 0), rand, 4), answer: String(r.value),
      hint: `Go to the top of the ${r.label} bar and look straight across to the number on the side.`, why: `The ${r.label} bar reaches ${r.value}.`,
    });
  },
  compare: (g, rand) => {
    const [hi, lo] = bigFirst(g.rows, rand);
    const [a, b] = rand() < 0.5 ? [hi, lo] : [lo, hi];
    return barQ(g, {
      prompt: `Which is more, ${a.label} or ${b.label}?`, say: `Look at the ${a.label} bar and the ${b.label} bar. Which bar is taller?`,
      choices: shuffle([a.label, b.label], rand), answer: hi.label,
      hint: "The taller bar is more.", why: `${hi.label} is ${hi.value} and ${lo.label} is ${lo.value}. ${hi.label} is more.`,
    });
  },
  tallest: (g, rand) => {
    const most = rand() < 0.5, sorted = [...g.rows].sort((x, y) => x.value - y.value);
    const ans = most ? sorted[sorted.length - 1] : sorted[0];
    return barQ(g, {
      prompt: `Which bar is the ${most ? "tallest" : "shortest"}?`, say: `Which bar is the ${most ? "tallest" : "shortest"}?`,
      choices: shuffle([ans.label, ...shuffle(g.rows.filter((r) => r !== ans).map((r) => r.label), rand).slice(0, 3)], rand), answer: ans.label,
      hint: `Look for the ${most ? "highest" : "lowest"} bar.`, why: `${ans.label} is ${ans.value}, the ${most ? "most" : "least"}.`,
    });
  },
  more: (g, rand) => {
    const [hi, lo] = bigFirst(g.rows, rand), d = hi.value - lo.value, s = g.scale;
    return barQ(g, {
      prompt: `How many more are in the ${hi.label} bar than in the ${lo.label} bar?`, say: `Read both bars. How many more are in the ${hi.label} bar than in the ${lo.label} bar?`,
      choices: choicesOf(d, [hi.value + lo.value, d + s, d - s, hi.value, lo.value].filter((x) => x > 0), rand, 4), answer: String(d),
      hint: `Read ${hi.label} (${hi.value}) and ${lo.label} (${lo.value}). Then take away: ${hi.value} − ${lo.value}.`, why: `${hi.value} − ${lo.value} = ${d} more.`,
    });
  },
  fewer: (g, rand) => {
    const [hi, lo] = bigFirst(g.rows, rand), d = hi.value - lo.value, s = g.scale;
    return barQ(g, {
      prompt: `How many fewer are in the ${lo.label} bar than in the ${hi.label} bar?`, say: `Read both bars. How many fewer are in the ${lo.label} bar than in the ${hi.label} bar?`,
      choices: choicesOf(d, [hi.value + lo.value, d + s, d - s, hi.value, lo.value].filter((x) => x > 0), rand, 4), answer: String(d),
      hint: `Read ${hi.label} (${hi.value}) and ${lo.label} (${lo.value}). Then take away: ${hi.value} − ${lo.value}.`, why: `${hi.value} − ${lo.value} = ${d} fewer.`,
    });
  },
  total: (g, rand) => {
    const [a, b] = shuffle(g.rows, rand).slice(0, 2), t = a.value + b.value, s = g.scale;
    return barQ(g, {
      prompt: `How many are in the ${a.label} bar and the ${b.label} bar together?`, say: `Read both bars and put them together. How many are in the ${a.label} bar and the ${b.label} bar together?`,
      choices: choicesOf(t, [Math.abs(a.value - b.value), t + s, t - s, a.value, b.value].filter((x) => x > 0), rand, 4), answer: String(t),
      hint: `Read ${a.label} (${a.value}) and ${b.label} (${b.value}). Then add them.`, why: `${a.value} + ${b.value} = ${t}.`,
    });
  },
  all: (g, rand) => {
    const t = g.rows.reduce((s, r) => s + r.value, 0), s = g.scale;
    return barQ(g, {
      prompt: "How many are there in all the bars together?", say: "Read every bar and add them all up. How many are there in all the bars together?",
      choices: choicesOf(t, [t + s, t - s, t + 2 * s, Math.max(...g.rows.map((r) => r.value))].filter((x) => x > 0), rand, 4), answer: String(t),
      hint: `Read each bar, then add: ${g.rows.map((r) => r.value).join(" + ")}.`, why: `${g.rows.map((r) => r.value).join(" + ")} = ${t}.`,
    });
  },
  spread: (g, rand) => {
    const v = g.rows.map((r) => r.value), hi = Math.max(...v), lo = Math.min(...v), d = hi - lo, s = g.scale;
    return barQ(g, {
      prompt: "How many more are in the tallest bar than in the shortest bar?", say: "Find the tallest bar and the shortest bar. How many more are in the tallest bar than in the shortest bar?",
      choices: choicesOf(d, [hi + lo, d + s, d - s, hi, lo].filter((x) => x > 0), rand, 4), answer: String(d),
      hint: `The tallest is ${hi} and the shortest is ${lo}. Take away: ${hi} − ${lo}.`, why: `${hi} − ${lo} = ${d} more.`,
    });
  },
};

/** Bar graph with a bar exactly twice as tall as another: "Which bar is twice as tall as X?" (one answer). */
function barTwice(rand, scales) {
  for (;;) {
    const g = barSet(rand, scales);
    const k = (r) => r.value / g.scale;
    const pairs = g.rows.filter((a) => g.rows.filter((b) => k(b) === 2 * k(a)).length === 1);
    if (!pairs.length) continue;
    const base = pick(pairs, rand), twice = g.rows.find((b) => k(b) === 2 * k(base));
    return barQ(g, {
      prompt: `Which bar is twice as tall as the ${base.label} bar?`, say: `Which bar is twice as tall as the ${base.label} bar?`,
      choices: shuffle([twice.label, ...shuffle(g.rows.filter((r) => r !== base && r !== twice).map((r) => r.label), rand).slice(0, 2)], rand), answer: twice.label,
      hint: `${base.label} is ${base.value}. Twice ${base.value} is ${2 * base.value}.`, why: `${base.label} is ${base.value}, and ${twice.label} is ${twice.value}. ${base.value} + ${base.value} = ${twice.value}.`,
    });
  }
}

/** Grade 3: read a bar, compare two bars, how many more. Scales of 1, 2, 5 and 10. */
export function genBarRead(rand) {
  const order = ["read", "read", "compare", "more", "tallest", "total"];
  return order.map((k) => BAR_KINDS[k](barSet(rand, [1, 2, 5, 10]), rand));
}
/** Grades 4-5: how many fewer, put bars together, all the bars, tallest minus shortest, twice as tall. Bigger scales. */
export function genBarProblems(rand) {
  const sc = [5, 10, 20, 25];
  return [
    BAR_KINDS.fewer(barSet(rand, sc), rand), BAR_KINDS.total(barSet(rand, sc), rand), BAR_KINDS.more(barSet(rand, sc), rand),
    BAR_KINDS.all(barSet(rand, sc), rand), BAR_KINDS.spread(barSet(rand, sc), rand), barTwice(rand, sc),
  ];
}

// ───────── mode, median, mean ─────────

const counts = (a) => { const m = new Map(); for (const v of a) m.set(v, (m.get(v) ?? 0) + 1); return m; };
/** The mode when there is exactly one, else null. */
export function modeOf(a) {
  const c = counts(a), top = Math.max(...c.values());
  const tops = [...c].filter(([, k]) => k === top);
  return top >= 2 && tops.length === 1 ? tops[0][0] : null;
}
/** The median of an odd count of numbers (null for an even count: the cards don't teach it). */
export const medianOf = (a) => (a.length % 2 === 1 ? sortNum(a)[(a.length - 1) / 2] : null);
/** The mean when the numbers share out evenly, else null. */
export const meanOf = (a) => { const t = a.reduce((s, v) => s + v, 0); return t % a.length === 0 ? t / a.length : null; };

/** n numbers (1 to 20) with exactly one mode that appears `c` times. */
function modeSet(rand, n, c, hi = 15) {
  for (;;) {
    const m = int(rand, 1, hi), others = shuffle(Array.from({ length: hi }, (_, i) => i + 1).filter((x) => x !== m), rand);
    const out = Array(c).fill(m);
    let i = 0;
    while (out.length < n) { out.push(others[i % others.length]); if (c >= 3 && rand() < 0.4 && out.length < n) out.push(others[i % others.length]); i++; }
    if (out.length === n && modeOf(out) === m && counts(out).get(m) === c) return out;
  }
}
/** n (odd) numbers: whatever the order, the middle one in order is the median. Some repeats are fine. */
function medianSet(rand, n, hi = 20) {
  for (;;) {
    const v = Array.from({ length: n }, () => int(rand, 1, hi));
    if (new Set(v).size >= n - 1) return v;
  }
}
/** n numbers (1 to 12) with a whole-number mean (not all the same). */
function meanSet(rand, n, lo = 2, hi = 8) {
  for (;;) {
    const mu = int(rand, lo, hi);
    const v = Array.from({ length: n - 1 }, () => int(rand, Math.max(1, mu - 4), Math.min(12, mu + 4)));
    const last = mu * n - v.reduce((s, x) => s + x, 0);
    if (last < 1 || last > 12) continue;
    const all = [...v, last];
    if (new Set(all).size >= 2) return shuffle(all, rand);
  }
}

const NAMES = ["Ana", "Ben", "Cy", "Dee", "Eli"];
const dq = (o) => ({ type: "choose", ...o });
const tiles = (values, walk, title = "The numbers", hl = []) => ({ kind: "tiles", values, title, hl, walk });

function modeQ(values, rand, { story, sorted, kindOf = "mode" } = {}) {
  const m = modeOf(values), c = counts(values).get(m), shown = sorted ? sortNum(values) : values;
  const foils = [Math.max(...values), Math.min(...values), ...values.filter((v) => v !== m)];
  const idx = shown.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0);
  return dq({
    text: story, prompt: `What is the mode?`, say: `${story ? `${story}. ` : ""}The numbers are ${say(shown)}. What is the mode? Which number shows up the most?`,
    dataset: tiles(shown, [
      { caption: "The mode is the number that shows up the most. Look for numbers that repeat.", values: shown, hl: [] },
      { caption: `${m} shows up ${c} times. That is more than any other number.`, values: shown, hl: idx },
    ], story ? "Our numbers" : "The numbers"),
    choices: choicesOf(m, foils, rand, 4), answer: String(m),
    hint: "Find the number that shows up the most times.", why: `${m} shows up ${c} times, more than any other number. The mode is ${m}.`,
  });
}
function modeCount(values, rand) {
  const m = modeOf(values), c = counts(values).get(m);
  const idx = values.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0);
  return dq({
    prompt: "How many times does the mode show up?", say: `The numbers are ${say(values)}. How many times does the mode show up?`,
    dataset: tiles(values, [
      { caption: "First find the mode: the number that shows up the most.", values, hl: [] },
      { caption: `The mode is ${m}. Count it: ${m} shows up ${c} times.`, values, hl: idx },
    ]),
    choices: choicesOf(c, [c + 1, c - 1, c + 2, m].filter((x) => x > 0), rand, 4), answer: String(c),
    hint: "Find the mode first. Then count how many times it shows up.", why: `The mode is ${m}, and it shows up ${c} times.`,
  });
}
function modeWhichSet(rand) {
  const m = int(rand, 2, 9);
  const g = [m, m, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== m), rand).slice(0, 3)];
  const bads = [];
  while (bads.length < 2) {
    const m2 = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== m && !bads.some((b) => modeOf(b) === x)), rand);
    const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== m && x !== m2), rand);
    const b = [m, m2, m2, pool[0], pool[1]]; // m shows up once, m2 shows up twice
    if (modeOf(b) === m2) bads.push(b);
  }
  const txt = (a) => say(shuffle(a, rand));
  const choices = shuffle([g, ...bads].map(txt), rand);
  const answer = choices.find((c) => modeOf(c.split(", ").map(Number)) === m);
  return dq({
    prompt: `Which set of numbers has a mode of ${m}?`, say: `Which set of numbers has a mode of ${m}? Look for the set where ${m} shows up the most.`,
    choices, answer,
    hint: `Count how many times ${m} shows up in each set. The mode shows up the most.`, why: `In ${answer}, ${m} shows up twice, more than any other number.`,
  });
}

export function genMode(rand) {
  const subj = pick(["Shoe sizes in our class", "Books read this week", "Goals scored in games", "Stickers each kid got"], rand);
  return [
    modeQ(modeSet(rand, 5, 2), rand, { sorted: true }),
    modeQ(modeSet(rand, 5, 2), rand),
    modeQ(modeSet(rand, 7, 3), rand, { story: subj }),
    modeWhichSet(rand),
    modeCount(modeSet(rand, 7, 3), rand),
    modeQ(modeSet(rand, 9, 3), rand),
  ];
}

function medianQ(values, rand, { sorted, story } = {}) {
  const med = medianOf(values), ord = sortNum(values), shown = sorted ? ord : values, mid = (values.length - 1) / 2;
  const midOfShown = shown[mid];
  const foils = [Math.min(...values), Math.max(...values), ...(midOfShown !== med ? [midOfShown] : []), ...ord.filter((v) => v !== med)];
  const walk = sorted
    ? [{ caption: "The numbers are in order. The median is the one in the middle.", values: ord, hl: [] }, { caption: `${mid} numbers on each side. The middle number is ${med}.`, values: ord, hl: [mid] }]
    : [{ caption: "First put the numbers in order, from smallest to biggest.", values: ord, hl: [] }, { caption: `Now find the middle: ${mid} numbers on each side. The median is ${med}.`, values: ord, hl: [mid] }];
  return dq({
    text: story, prompt: "What is the median?", say: `${story ? `${story}. ` : ""}The numbers are ${say(shown)}. What is the median? Put them in order and find the middle number.`,
    dataset: tiles(shown, walk, story ? "Our numbers" : "The numbers"),
    choices: choicesOf(med, foils, rand, 4), answer: String(med),
    hint: sorted ? "The median is the number in the middle." : "Put the numbers in order first. Then find the number in the middle.",
    why: `In order: ${say(ord)}. The middle number is ${med}.`,
  });
}
function medianSpot(rand) {
  const n = pick([5, 7, 9], rand), place = (n + 1) / 2;
  const ord = (k) => `${k}${k === 1 ? "st" : k === 2 ? "nd" : k === 3 ? "rd" : "th"}`;
  const foils = [place - 1, place + 1, n, 1, place - 2].filter((x) => x >= 1 && x <= n);
  return dq({
    prompt: `${n} numbers are in order. Which one is the median?`, say: `${n} numbers are in order, smallest to biggest. Which place holds the median, the middle number?`,
    choices: choicesOf(ord(place), foils.map(ord), rand, 4), answer: ord(place),
    hint: `The median has the same number of numbers on each side. Try ${place - 1} on one side and ${place - 1} on the other.`, why: `${place - 1} numbers on each side, with the ${ord(place)} in the middle. The median is the ${ord(place)}.`,
  });
}
export function genMedian(rand) {
  const subj = pick(["Points scored", "Ages of the kids on our street", "Cups of water drunk", "Pages read each day"], rand);
  return [
    medianQ(medianSet(rand, 5), rand, { sorted: true }),
    medianQ(medianSet(rand, 7), rand, { sorted: true }),
    medianQ(medianSet(rand, 5), rand),
    medianSpot(rand),
    medianQ(medianSet(rand, 7), rand, { story: subj }),
    medianQ(medianSet(rand, 9), rand),
  ];
}

function meanShare(values, rand) {
  const mu = meanOf(values), n = values.length, total = values.reduce((s, v) => s + v, 0);
  const who = NAMES.slice(0, n);
  return dq({
    prompt: "If they share equally, how many does each one get?", say: `${who.map((w, i) => `${w} has ${values[i]}`).join(", ")}. They put them all together and share equally. How many does each one get?`,
    dataset: { kind: "stacks", values, labels: who, title: "Cubes each kid has", walk: [
      { caption: `Put all the cubes together: ${values.join(" + ")} = ${total}.`, values, hl: values.map((_, i) => i) },
      { caption: `Share ${total} cubes equally among ${n} kids: ${total} ÷ ${n} = ${mu}. Each kid gets ${mu}.`, values: Array(n).fill(mu), hl: [] },
    ] },
    choices: choicesOf(mu, [total, mu + 1, mu - 1, Math.max(...values), mu + 2].filter((x) => x > 0), rand, 4), answer: String(mu),
    hint: `Add all the cubes: ${values.join(" + ")} = ${total}. Then share them among ${n} kids.`, why: `${values.join(" + ")} = ${total}, and ${total} ÷ ${n} = ${mu}. Each kid gets ${mu}. The mean is ${mu}.`,
  });
}
function meanQ(values, rand) {
  const mu = meanOf(values), n = values.length, total = values.reduce((s, v) => s + v, 0);
  return dq({
    prompt: "What is the mean?", say: `The numbers are ${say(values)}. What is the mean? Add them up, then share equally.`,
    dataset: tiles(values, [
      { caption: `Add them all: ${values.join(" + ")} = ${total}.`, values, hl: values.map((_, i) => i) },
      { caption: `Share equally among ${n}: ${total} ÷ ${n} = ${mu}. The mean is ${mu}.`, values, hl: [] },
    ]),
    choices: choicesOf(mu, [total, mu + 1, mu - 1, Math.max(...values), mu + 2].filter((x) => x > 0), rand, 4), answer: String(mu),
    hint: `Add all the numbers. Then divide by how many numbers there are (${n}).`, why: `${values.join(" + ")} = ${total}, and ${total} ÷ ${n} = ${mu}. The mean is ${mu}.`,
  });
}
function meanFromTotal(rand) {
  const n = pick([3, 4, 5, 6], rand), mu = int(rand, 3, 9), total = n * mu;
  return dq({
    prompt: `The total of ${n} numbers is ${total}. What is the mean?`, say: `The total of ${n} numbers is ${total}. What is the mean? Share the total equally among ${n}.`,
    choices: choicesOf(mu, [total, mu + 1, mu - 1, n, mu + 2].filter((x) => x > 0 && x !== mu), rand, 4), answer: String(mu),
    hint: `Share ${total} equally among ${n}: ${total} ÷ ${n}.`, why: `${total} ÷ ${n} = ${mu}. The mean is ${mu}.`,
  });
}
function meanMissing(rand) {
  const n = 3, vals = meanSet(rand, n), mu = meanOf(vals), hide = int(rand, 0, n - 1), miss = vals[hide];
  const shown = vals.map((v, i) => (i === hide ? null : v)), known = vals.filter((_, i) => i !== hide), total = n * mu;
  return dq({
    prompt: `The mean of these 3 numbers is ${mu}. What is the missing number?`, say: `The mean of these 3 numbers is ${mu}. The numbers are ${shown.map((v) => (v == null ? "a missing number" : v)).join(", ")}. What is the missing number?`,
    dataset: tiles(shown, [
      { caption: `The mean is ${mu}, so all 3 numbers must add up to 3 × ${mu} = ${total}.`, values: shown, hl: [] },
      { caption: `${known.join(" + ")} = ${known[0] + known[1]}, and ${total} − ${known[0] + known[1]} = ${miss}. The missing number is ${miss}.`, values: shown, hl: [hide] },
    ], "The numbers"),
    choices: choicesOf(miss, [mu, total, miss + 1, miss - 1, known[0]].filter((x) => x > 0), rand, 4), answer: String(miss),
    hint: `3 numbers with a mean of ${mu} add up to ${total}. Take away the numbers you can see.`, why: `3 × ${mu} = ${total}. ${known.join(" + ")} = ${known[0] + known[1]}, so the missing number is ${total} − ${known[0] + known[1]} = ${miss}.`,
  });
}
export function genMean(rand) {
  return [
    meanShare(meanSet(rand, 3, 2, 6), rand),
    meanShare(meanSet(rand, 4, 2, 6), rand),
    meanQ(meanSet(rand, 4), rand),
    meanFromTotal(rand),
    meanQ(meanSet(rand, 5), rand),
    meanMissing(rand),
  ];
}

// ───────── mix: mode, median or mean? ─────────

/** 5 or 7 numbers with one mode, an odd count (a median) and a whole-number mean. */
function allThree(rand) {
  for (;;) {
    const n = pick([5, 7], rand), v = shuffle(modeSet(rand, n, n === 5 ? 2 : 3, 12), rand);
    if (meanOf(v) !== null && new Set([modeOf(v), medianOf(v), meanOf(v)]).size >= 2) return v;
  }
}
const WORDS = {
  mode: "the number that shows up the most", median: "the middle number when the numbers are in order", mean: "the number you get when you share everything equally",
};
const vocab = (which, rand) => dq({
  prompt: `Which word means ${WORDS[which]}?`, say: `Which word means ${WORDS[which]}?`,
  choices: shuffle(["mode", "median", "mean"], rand), answer: which, hearChoices: true,
  hint: which === "mode" ? "Mode: most." : which === "median" ? "Median: the middle number, after putting them in order." : "Mean: share equally. Add them up, then divide.",
  why: `The ${which} is ${WORDS[which]}.`,
});
function statQ(which, values, rand) {
  const m = { mode: modeOf(values), median: medianOf(values), mean: meanOf(values) };
  const total = values.reduce((s, v) => s + v, 0), ord = sortNum(values);
  const ans = m[which];
  const others = Object.entries(m).filter(([k]) => k !== which).map(([, v]) => v);
  const foils = [...others, Math.max(...values), Math.min(...values), total, ans + 1, ans - 1].filter((x) => x > 0);
  const walks = {
    mode: [{ caption: "The mode shows up the most. Look for numbers that repeat.", values, hl: [] }, { caption: `${ans} shows up the most. The mode is ${ans}.`, values, hl: values.map((v, i) => (v === ans ? i : -1)).filter((i) => i >= 0) }],
    median: [{ caption: "Put the numbers in order, smallest to biggest.", values: ord, hl: [] }, { caption: `The middle number is ${ans}. The median is ${ans}.`, values: ord, hl: [(values.length - 1) / 2] }],
    mean: [{ caption: `Add them all: ${values.join(" + ")} = ${total}.`, values, hl: values.map((_, i) => i) }, { caption: `${total} ÷ ${values.length} = ${ans}. The mean is ${ans}.`, values, hl: [] }],
  };
  const hints = { mode: "Find the number that shows up the most.", median: "Put them in order, then find the number in the middle.", mean: `Add them all up, then divide by ${values.length}.` };
  const whys = { mode: `${ans} shows up the most. The mode is ${ans}.`, median: `In order: ${say(ord)}. The middle number is ${ans}.`, mean: `${values.join(" + ")} = ${total}, and ${total} ÷ ${values.length} = ${ans}.` };
  return dq({
    prompt: `What is the ${which}?`, say: `The numbers are ${say(values)}. What is the ${which}?`,
    dataset: tiles(values, walks[which]), choices: choicesOf(ans, foils.filter((x) => x !== ans), rand, 4), answer: String(ans),
    hint: hints[which], why: whys[which],
  });
}
export function genDataMix(rand) {
  const qs = [vocab(pick(["mode", "median", "mean"], rand), rand)];
  const picks = shuffle(["mode", "median", "mean"], rand);
  for (const w of picks) qs.push(statQ(w, allThree(rand), rand));
  const used = qs[0].answer;
  qs.push(vocab(pick(["mode", "median", "mean"].filter((w) => w !== used), rand), rand));
  qs.push(statQ(pick(["mode", "median", "mean"], rand), allThree(rand), rand));
  return qs;
}
