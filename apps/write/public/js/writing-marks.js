// Where a typed answer went wrong, so Writing can highlight the spot without showing the answer (no DOM).
// Used by js/app.js (the write box) and tested in test/marks.test.js.
//
// A mark is { kind, start, end, tip }: start and end count characters of what the child typed.
// A word or letter mark covers start..end; a "something's missing" mark is a spot (start === end).
// Kinds: spell (misspelled word), word (a word that doesn't belong), caps (needs a capital), small (should be
// a small letter), mark (wrong or extra punctuation), space (extra space), missing / missing-end (a spot).

import { evaluateChecklist, checkRealWords, realWordTokens } from "./writing-check.js";

export const MARK_TIPS = {
  spell: "Check the spelling of this word.",
  word: "Check this word.",
  caps: "This letter needs a capital.",
  small: "This should be a small letter.",
  mark: "Check this mark.",
  space: "Take out this space.",
  missing: "Something's missing here.",
  "missing-end": "Something's missing at the end.",
};
export const isSpot = (m) => m.start === m.end;
const MAX_MARKS = 6;

const mk = (kind, start, end = start, tip = MARK_TIPS[kind]) => ({ kind, start, end, tip });
const sameQuotes = (s) => String(s ?? "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

// One word as typed: leading marks, the word itself, trailing marks (with where each sits).
function parseWord(text, start) {
  const lead = /^[^A-Za-z0-9]*/.exec(text)[0];
  const rest = text.slice(lead.length);
  const trail = /[^A-Za-z0-9]*$/.exec(rest)[0];
  const body = rest.slice(0, rest.length - trail.length);
  const bodyStart = start + lead.length;
  return {
    lead, body, trail, start, end: start + text.length, bodyStart,
    trailRanges: trail ? [[bodyStart + body.length, start + text.length]] : [],
    key: body.toLowerCase().replace(/[^a-z0-9]/g, ""),
  };
}

/** The words of a typed sentence. A mark typed after a space ("dog .") joins its word, and the space is noted. */
function typedWords(raw) {
  const words = [];
  const spaces = [];
  for (const m of sameQuotes(raw).matchAll(/\S+/g)) {
    const w = parseWord(m[0], m.index);
    const prev = words.slice(-1)[0];
    if (!w.key && prev) {
      spaces.push([prev.end, w.start]);
      prev.trail += m[0];
      prev.trailRanges.push([w.start, w.end]);
      prev.end = w.end;
      continue;
    }
    words.push(w);
  }
  return { words, spaces };
}

// Letters apart, with a swap of two letters counting as one (dgo / dog).
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
const closeSpelling = (typed, want) => editDistance(typed, want) <= Math.max(1, Math.round(want.length * 0.4));

// Line up the typed words with the answer's words (fewest changes), as a list of steps. When two line-ups cost
// the same, `early` keeps the first copy of a repeated word (directions typed after the sentence are the extra part).
function lineUp(T, A, early = false) {
  const n = T.length, m = A.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j - 1] + (T[i - 1].key === A[j - 1].key ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
  }
  const steps = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (early && i > 0 && d[i][j] === d[i - 1][j] + 1) {
      steps.push({ op: "extra", t: i - 1 }); i--;
    } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (T[i - 1].key === A[j - 1].key ? 0 : 1)) {
      steps.push({ op: T[i - 1].key === A[j - 1].key ? "same" : "swap", t: i - 1, a: j - 1 }); i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      steps.push({ op: "extra", t: i - 1 }); i--;
    } else {
      steps.push({ op: "missing", a: j - 1 }); j--;
    }
  }
  return { cost: d[n][m], steps: steps.reverse() };
}

// What differs between one typed word and the answer's word in the same place.
function wordMarks(t, a, out) {
  if (t.key === a.key) {
    // Same letters: look at capitals letter by letter, then at marks inside the word (don't / dont).
    const tl = [...t.body].map((c, k) => ({ c, at: t.bodyStart + k })).filter((x) => /[A-Za-z0-9]/.test(x.c));
    const al = [...a.body].filter((c) => /[A-Za-z0-9]/.test(c));
    tl.forEach((x, k) => {
      if (x.c === al[k]) return;
      out.push(mk(x.c === x.c.toLowerCase() ? "caps" : "small", x.at, x.at + 1));
    });
    if (t.body.toLowerCase() !== a.body.toLowerCase()) {
      out.push(mk("mark", t.bodyStart, t.bodyStart + t.body.length, "Check the marks in this word."));
    }
  } else if (!t.key) {
    out.push(mk("mark", t.start, t.end));
  } else {
    out.push(mk(closeSpelling(t.key, a.key) ? "spell" : "word", t.bodyStart, t.bodyStart + t.body.length));
  }
  if (t.lead !== a.lead) {
    if (!t.lead) out.push(mk("missing", t.start));
    else out.push(mk("mark", t.start, t.start + t.lead.length));
  }
  if (t.trail !== a.trail) {
    if (!t.trail) out.push(mk("missing", t.end));
    else t.trailRanges.forEach(([s, e]) => out.push(mk("mark", s, e)));
  }
}

// The marks for one accepted answer, or null when the typed words are too far from it to point at a spot.
function marksAgainst(raw, answer) {
  const { words: T, spaces } = typedWords(raw);
  const A = typedWords(answer).words;
  if (!T.length || !A.length) return null;
  let best = null;
  for (const early of [true, false]) {
    const { cost, steps } = lineUp(T, A, early);
    const near = steps.filter((s) => s.op === "same" || (s.op === "swap" && closeSpelling(T[s.t].key, A[s.a].key))).length;
    if (near * 2 < A.length) continue;
    const marks = marksFor(T, A, steps, spaces, raw);
    if (!best || marks.length < best.marks.length) best = { cost, marks };
  }
  return best;
}

function marksFor(T, A, steps, spaces, raw) {
  const out = spaces.map(([s, e]) => mk("space", s, e));
  let lastEnd = null, block = null;
  for (const [k, s] of steps.entries()) {
    if (s.op !== "extra") block = null;
    if (s.op === "same" || s.op === "swap") { wordMarks(T[s.t], A[s.a], out); lastEnd = T[s.t].end; continue; }
    if (s.op === "extra") {
      // Extra words side by side light up as one stretch ("add at the end").
      const t = T[s.t];
      if (block && t.key) block.end = t.bodyStart + t.body.length;
      else if (t.key) out.push(block = mk("word", t.bodyStart, t.bodyStart + t.body.length));
      else out.push(mk("mark", t.start, t.end));
      lastEnd = t.end;
      continue;
    }
    // A word is missing: point at the gap after the word before it (or before the next one).
    const next = steps.slice(k + 1).find((x) => x.t != null);
    out.push(mk("missing", lastEnd ?? (next ? T[next.t].start : 0)));
  }
  // A mark inside a stretch of extra words adds nothing.
  const blocks = out.filter((m) => m.kind === "word" && m.end - m.start > 0);
  return tidy(out.filter((m) => !blocks.some((b) => b !== m && !isSpot(m) && m.start >= b.start && m.end <= b.end)), raw);
}

// One mark per spot, in reading order; a missing spot right after the last thing typed is "at the end".
function tidy(marks, raw) {
  const endAt = sameQuotes(raw).trimEnd().length;
  const seen = new Set();
  return marks
    .map((m) => (m.kind === "missing" && m.start === endAt ? mk("missing-end", m.start) : m))
    .filter((m) => {
      const id = isSpot(m) ? `spot${m.start}` : `${m.kind}${m.start}-${m.end}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .sort((x, y) => x.start - y.start || (isSpot(x) ? 1 : 0) - (isSpot(y) ? 1 : 0))
    .slice(0, MAX_MARKS);
}

/**
 * Typed sentences (copy, fix, combine, edit): the spots where what was typed differs from the closest
 * right answer: a misspelled word, a letter that needs a capital, a wrong or missing mark, a missing word.
 * Returns [] when the sentence is too different to point at a spot (the spoken hint helps then).
 */
export function markTyped(rawInput, item) {
  const accepts = (item.accept?.length ? item.accept : [item.answer]).filter(Boolean);
  let best = null;
  for (const a of accepts) {
    const r = marksAgainst(rawInput, a);
    if (r && (!best || r.cost < best.cost || (r.cost === best.cost && r.marks.length < best.marks.length))) best = r;
  }
  return best?.marks ?? [];
}

const REAL_TIPS = {
  unknown: "Check the spelling of this word.",
  filler: "This is a filler word. Use one that tells something.",
  twice: "This word is typed two times.",
};

/** Free writing: the spots behind the Writer's Checklist pills that didn't pass (capital, end mark, real words). */
export function markFreeWrite(rawInput, item) {
  const raw = sameQuotes(rawInput);
  const first = raw.search(/\S/);
  if (first < 0) return [];
  const failed = new Set(evaluateChecklist(raw, item).filter((c) => !c.ok).map((c) => c.id));
  const out = [];
  if (failed.has("caps")) {
    out.push(/[a-z]/.test(raw[first]) ? mk("caps", first, first + 1) : mk("mark", first, first + 1, "Start with a capital letter."));
  }
  if (failed.has("end")) {
    const end = raw.trimEnd().length;
    if (/[,;:'"]/.test(raw[end - 1])) out.push(mk("mark", end - 1, end, "Check the end mark."));
    else out.push(mk("missing-end", end));
  }
  if (failed.has("words")) {
    const real = checkRealWords(raw);
    const toks = realWordTokens(raw);
    for (const i of real.bad ?? []) {
      const t = toks[i];
      if (t) out.push(mk(real.why === "unknown" ? "spell" : "word", t.start, t.end, REAL_TIPS[real.why]));
    }
  }
  return tidy(out, raw);
}

/**
 * Keep marks in step while the child edits: `removed` characters at `at` were replaced by `added` new ones.
 * A mark the edit touches goes away (they're fixing that spot); marks after it move along.
 */
export function editMarks(marks, at, removed, added) {
  const delta = added - removed;
  const out = [];
  for (const m of marks) {
    if (isSpot(m)) {
      if (at + removed < m.start) out.push({ ...m, start: m.start + delta, end: m.start + delta });
      else if (at > m.start) out.push(m);
      else if (removed > 0 && added === 0 && at + removed === m.start) out.push({ ...m, start: at, end: at });
      continue;
    }
    const wordKind = m.kind === "spell" || m.kind === "word";
    const touches = removed > 0
      ? at < m.end && at + removed > m.start
      : (wordKind ? at >= m.start && at <= m.end : at > m.start && at < m.end);
    if (touches) continue;
    if (at + removed <= m.start) out.push({ ...m, start: m.start + delta, end: m.end + delta });
    else out.push(m);
  }
  return out;
}
