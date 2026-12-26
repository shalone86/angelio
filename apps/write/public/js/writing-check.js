// Pure typing, keyboard guidance, and Writer's Checklist helpers (no DOM).
// Used by js/writing.js, js/app.js, and tested in test/writing.test.js and test/real-words.test.js.

import { wordKind } from "./writing-words.js";

export const QWERTY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const ALL_LETTERS = new Set(QWERTY_ROWS.flat());
const TYPEABLE_RE = /^[A-Za-z ,'.?!]+$/;
export const isTypeable = (s) => typeof s === "string" && s.length > 0 && TYPEABLE_RE.test(s);

/** Normalize smart quotes and extra spaces while preserving case and punctuation. */
export const normalizeSpaces = (s) => String(s ?? "")
  .replace(/[’‘]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/\s+/g, " ")
  .trim();

const normPrefix = (s) => String(s ?? "").replace(/[’‘]/g, "'").replace(/^\s+/, "").replace(/ {2,}/g, " ");

/**
 * Catch a missed capital letter, comma, or apostrophe right as the child types, before they go way past it.
 * Never blocks any valid accepted prefix (including optional commas or capitals).
 */
export function detectMissedMark(prev, ch, item) {
  const rawCh = ch === "’" || ch === "‘" ? "'" : ch;
  if (!rawCh || rawCh.length !== 1 || !item) return null;
  const accepts = (item.accept?.length ? item.accept : [item.answer]).filter(Boolean).map(normalizeSpaces);
  const p = normPrefix(prev);
  const next = p + rawCh;
  if (accepts.some((a) => a.startsWith(next))) return null;
  const matching = accepts.filter((a) => a.startsWith(p) && a.length > p.length);
  if (!matching.length) return null;

  if (/^[a-z]$/.test(rawCh) && matching.every((a) => a[p.length] === rawCh.toUpperCase())) {
    return {
      kind: "caps", key: "shift", expected: rawCh.toUpperCase(),
      tip: "This letter needs a capital.",
      msg: "You forgot a capital letter! Tap ⇧ Shift first.",
      voice: "You forgot a capital letter! Tap Shift first.",
    };
  }
  if (matching.every((a) => /[,!]/.test(a[p.length])) && matching.some((a) => a[p.length] === ",")) {
    const skipsComma = matching.some((a) => {
      const rest = a.slice(p.length + 1);
      return (rawCh === " " && rest.startsWith(" ")) || (rest.trimStart() && rawCh.toLowerCase() === rest.trimStart()[0].toLowerCase());
    });
    if (skipsComma) {
      return {
        kind: "comma", key: ",", expected: ",",
        tip: "A comma goes here.",
        msg: "You forgot a comma! Tap , here.",
        voice: "You forgot a comma! Tap the comma key here.",
      };
    }
  }
  if (matching.every((a) => a[p.length] === "'")) {
    const skipsApos = matching.some((a) => a[p.length + 1] && rawCh.toLowerCase() === a[p.length + 1].toLowerCase());
    if (skipsApos) {
      return {
        kind: "apostrophe", key: "'", expected: "'",
        tip: "An apostrophe goes here.",
        msg: "You forgot an apostrophe! Tap ' here.",
        voice: "You forgot an apostrophe! Tap the apostrophe key here.",
      };
    }
  }
  return null;
}

/** Catch a lowercase first letter right away on open-ended writing when a capital is required. */
export function detectMissedFreeMark(prev, ch, item) {
  if (item?.checklist && !item.checklist.includes("caps")) return null;
  if (String(prev ?? "").trim() !== "" || !/^[a-z]$/.test(ch)) return null;
  return {
    kind: "caps", key: "shift", expected: ch.toUpperCase(),
    tip: "Start with a capital letter.",
    msg: "You forgot a capital letter! Tap ⇧ Shift first.",
    voice: "You forgot a capital letter! Tap Shift first.",
  };
}

/**
 * Given the live `typed` string, exact `target`, and current `shiftOn` state, return which
 * keyboard key should gently glow for beginners: `"shift"`, `"back"`, `"check"`, `" "`,
 * a punctuation mark, or a lowercase letter `"a".."z"`.
 */
export function nextGuidedKey(typed, target, shiftOn = false) {
  if (!target) return null;
  if (typed === target) return "check";
  if (!target.startsWith(typed)) return "back";
  const ch = target[typed.length];
  if (/^[A-Z]$/.test(ch)) return shiftOn ? ch.toLowerCase() : "shift";
  if (ALL_LETTERS.has(ch.toLowerCase())) return ch.toLowerCase();
  return ch;
}

// ───────── The words on a card vs. the directions ─────────
// A card's `text` holds only words to read or work on. A line may start with a label ("Short sentence: The cat
// slept."), which shows as a small chip, never as part of the sentence. What to DO goes in the card's `todo`, which
// shows in its own ✏️ box below; words the child should type go in [brackets] there and show as word chips.

/** Labels that may start a line of a card's text. */
export const PASSAGE_LABELS = [
  "Plain sentence", "Short sentence", "Fix", "Run-on", "Telling sentence", "Opinion", "Reason", "Draft",
  "Wordy", "Topic", "Earlier", "Step 1", "Question",
];
const LABEL_RE = new RegExp(`^(${PASSAGE_LABELS.map((l) => l.replace(/[-]/g, "\\$&")).join("|")}):\\s*(.*)$`);

/** The lines of a card's text: [{ label, text }] (label null for a plain line). */
export const passageLines = (text) => String(text ?? "").split("\n").map((line) => {
  const m = LABEL_RE.exec(line);
  return m ? { label: m[1], text: m[2] } : { label: null, text: line };
});

/** A todo split into direction words and [words to type]: [{ text, word }]. */
export const todoParts = (todo) => String(todo ?? "").split(/(\[[^\]]*\])/).filter(Boolean)
  .map((p) => (/^\[.*\]$/.test(p) ? { text: p.slice(1, -1), word: true } : { text: p, word: false }));

/** The todo as one plain line, to read aloud. */
export const todoVoice = (todo) => todoParts(todo).map((p) => p.text).join("");

const plain = (s) => normalizeSpaces(String(s ?? "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/'/g, ""));

/** Runs of 3+ direction words from the card's todo ("add at the end"), minus any the right answers use. */
export function directionPhrases(item) {
  if (!item?.todo) return [];
  const own = [item.answer, item.sample, item.starter, ...(item.accept ?? [])].filter(Boolean).map(plain);
  return todoParts(item.todo).filter((p) => !p.word)
    .flatMap((p) => p.text.split(/[.!?:;,()/]+/)).map(plain)
    .filter((s) => s.split(" ").length >= 3 && !own.some((o) => o.includes(s)));
}

/** Did the child type the directions (or a label) as part of the sentence? Returns what they typed, or null. */
export function typedDirections(rawInput, item, { labels = true } = {}) {
  const t = plain(rawInput);
  if (!t) return null;
  const phrase = directionPhrases(item).find((p) => ` ${t} `.includes(` ${p} `));
  if (phrase) return { phrase };
  if (!labels) return null;
  const own = [item.answer, ...(item.accept ?? [])].filter(Boolean).map(plain);
  const label = passageLines(item.text).map((l) => l.label).filter(Boolean)
    .find((l) => (t === plain(l) || t.startsWith(`${plain(l)} `)) && !own.some((o) => o.startsWith(plain(l))));
  return label ? { label } : null;
}

const DIRECTIONS_TYPE = "The ✏️ words tell you what to do. Don't type them, just the sentence!";
const DIRECTIONS_FREE = "The ✏️ words tell you what to do. Write your own words instead!";

const stripEnd = (s) => s.replace(/[.?!]+$/, "");
const stripInnerPunct = (s) => normalizeSpaces(s.replace(/[,']/g, ""));

/** Check an exact/multi-variant typed sentence and return friendly diagnostic feedback. */
export function checkTypedSentence(rawInput, item) {
  const typed = normalizeSpaces(rawInput);
  if (!typed) return { ok: false, empty: true, msg: "Type your sentence first, then tap Check!" };

  const accepts = (item.accept?.length ? item.accept : [item.answer]).filter(Boolean).map(normalizeSpaces);
  if (accepts.includes(typed)) return { ok: true, matched: typed };

  const dir = typedDirections(typed, item);
  if (dir?.phrase) return { ok: false, kind: "directions", msg: DIRECTIONS_TYPE };
  if (dir?.label) return { ok: false, kind: "label", msg: `Leave out "${dir.label}". It's a label, not part of the sentence!` };

  if (accepts.includes(normalizeSpaces(typed.replace(/\s+([.?!,])/g, "$1")))) {
    return { ok: false, kind: "space", msg: "Almost! Take out the extra space before the punctuation mark." };
  }
  if (accepts.some((a) => a.toLowerCase() === typed.toLowerCase())) {
    return { ok: false, kind: "caps", msg: "Almost! Check your capital letters (use ⇧ Shift).", voice: "Almost! Check your capital letters. Use the Shift key." };
  }
  if (accepts.some((a) => stripEnd(a) === stripEnd(typed))) {
    return { ok: false, kind: "end", msg: "Great words! Check the ending mark (. ? !).", voice: "Great words! Check the ending mark." };
  }
  if (accepts.some((a) => stripInnerPunct(a) === stripInnerPunct(typed))) {
    return { ok: false, kind: "punct", msg: "So close! Check your comma or apostrophe (, ').", voice: "So close! Check your comma or apostrophe." };
  }
  if (accepts.some((a) => stripEnd(a).toLowerCase() === stripEnd(typed).toLowerCase())) {
    return { ok: false, kind: "caps-end", msg: "Good words! Check your capital letter at the start and ending mark (. ? !).", voice: "Good words! Check your capital letter at the start, and the ending mark." };
  }

  const tw = typed.split(" ").filter(Boolean);
  for (const a of accepts) {
    const aw = a.split(" ").filter(Boolean);
    if (tw.length !== aw.length) continue;
    const diffs = [];
    for (let i = 0; i < tw.length; i++) {
      if (stripEnd(tw[i]).replace(/,$/, "").toLowerCase() !== stripEnd(aw[i]).replace(/,$/, "").toLowerCase()) diffs.push(i);
    }
    if (diffs.length === 1) {
      const bad = stripEnd(tw[diffs[0]]).replace(/,$/, "");
      return { ok: false, kind: "spelling", msg: `So close! Check the word "${bad}".` };
    }
  }

  return { ok: false, kind: "other", msg: item.hint };
}

// ───────── Grade 3–5 Writer's Checklist (free writing) ─────────

// Words a writer may repeat on purpose ("very very", "drip drip drip", "knock knock").
const REPEAT_OK = new Set([
  "very", "really", "so", "far", "more", "round", "on", "again", "no", "yes", "ha", "bye", "now", "come", "go",
  "knock", "tick", "tock", "drip", "drop", "ding", "dong", "boom", "bang", "buzz", "tap", "splash", "plop", "woof",
  "meow", "ho", "la", "choo", "beep", "honk", "zoom", "clap", "chop", "hop", "yum", "wow", "pitter", "patter",
  "boo", "hip", "hooray", "tweet", "chirp", "hoot", "baa", "moo", "oink", "quack", "ribbit", "achoo", "flap", "thump",
  "crunch", "crack", "pop", "puff", "huff", "zzz", "shh", "toot", "clink", "clank", "bong", "rumble",
]);

const quote = (w) => `"${w}"`;

/**
 * The words of a sentence for the Real words check, each with where it sits in the typed text
 * ({ core, letters, breakAfter, start, end }), so a wrong one can be highlighted (writing-marks.js).
 */
export function realWordTokens(rawInput) {
  // Same length as the input (one quote for one quote), so start and end point into what the child typed.
  const s = String(rawInput ?? "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const toks = [];
  for (const m of s.matchAll(/\S+/g)) {
    // A part ends a phrase when it ends in punctuation ("Boom! Boom!" is not a typed-twice mistake).
    const pieces = [];
    let off = m.index;
    for (const bit of m[0].split(/([-–—/]+)/)) {
      if (bit && !/^[-–—/]+$/.test(bit)) pieces.push({ p: bit, at: off });
      off += bit.length;
    }
    pieces.forEach(({ p, at }, i) => {
      const core = p.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9']+$/g, "").replace(/'+$/, "");
      if (!core) return;
      const start = at + (/^[^A-Za-z0-9]*/.exec(p)[0].length);
      toks.push({ core, letters: core.replace(/'/g, ""), breakAfter: i === pieces.length - 1 && /[,.;:!?"]$/.test(p), start, end: start + core.length });
    });
  }
  return toks;
}

/**
 * The "Real words" check: no made-up or filler words, no word typed twice in a row, and not the same
 * few words over and over. Kind to young spellers: small typos count as real words (see writing-words.js),
 * capitalized names count, and one word it doesn't know (two in a long sentence) is let go.
 * `bad` lists the words it turned down (their places in realWordTokens), so they can be highlighted.
 */
export function checkRealWords(rawInput) {
  const toks = realWordTokens(rawInput);
  if (!toks.length) return { ok: false, failMsg: "Write a sentence with real words.", bad: [] };

  for (let i = 1; i < toks.length; i++) {
    const a = toks[i - 1].letters.toLowerCase();
    const b = toks[i].letters.toLowerCase();
    if (a === b && !toks[i - 1].breakAfter && !REPEAT_OK.has(a)) {
      return { ok: false, why: "twice", bad: [i], failMsg: `You typed ${quote(toks[i].letters)} two times in a row. Take one out!` };
    }
  }

  const unknown = [];
  const unknownAt = [];
  let names = 0;
  for (const [i, t] of toks.entries()) {
    if (/\d/.test(t.letters)) continue; // numbers are fine
    if (!/^[A-Za-z]+$/.test(t.letters)) { unknown.push(t.core); unknownAt.push(i); continue; }
    const kind = wordKind(t.letters);
    if (kind === "filler") return { ok: false, why: "filler", bad: [i], failMsg: `${quote(t.letters)} is a filler word. Use a word that tells something!` };
    if (kind === "known" || kind === "close") continue;
    // A capital letter can start a name (Leo, Rex, Grandma Rose). Two per sentence.
    if (/^[A-Z][a-z]+$/.test(t.letters) && /[aeiouy]/i.test(t.letters) && names < 2) { names++; continue; }
    unknown.push(t.letters); unknownAt.push(i);
  }
  const allowed = toks.length >= 12 ? 2 : 1;
  if (unknown.length > allowed) {
    const two = unknown.slice(0, 2).map(quote);
    return {
      ok: false,
      why: "unknown",
      bad: unknownAt,
      failMsg: unknown.length === 1 || two[0] === two[1]
        ? `Hmm, I don't know the word ${two[0]}. Check the spelling, or use a word you know.`
        : `Hmm, I don't know the words ${two[0]} and ${two[1]}. Check the spelling, or use words you know.`,
    };
  }

  const lower = toks.map((t) => t.letters.toLowerCase());
  const unique = new Set(lower).size;
  if (unique < Math.min(4, lower.length) || (lower.length >= 8 && unique / lower.length < 0.5)) {
    return { ok: false, why: "repeat", bad: [], failMsg: "Try not to use the same words over and over. Add a new idea!" };
  }
  return { ok: true, failMsg: "", bad: [] };
}

function normPlain(s) {
  return normalizeSpaces(s).toLowerCase().replace(/[.?!,'"]/g, "");
}

function isCopiedFrom(typed, sources = []) {
  if (!sources?.length) return false;
  const nt = normPlain(typed);
  const tw = nt.split(" ").filter(Boolean);
  for (const src of sources) {
    const ns = normPlain(src);
    if (!ns) continue;
    if (nt === ns) return true;
    const sw = ns.split(" ").filter(Boolean);
    if (sw.length >= 4 && nt.includes(ns) && tw.length <= sw.length + 2) return true;
    if (sw.length >= 4 && Math.abs(tw.length - sw.length) <= 1) {
      let same = 0;
      const limit = Math.min(tw.length, sw.length);
      for (let i = 0; i < limit; i++) if (tw[i] === sw[i]) same++;
      if (same / Math.max(tw.length, sw.length) >= 0.85) return true;
    }
  }
  return false;
}

function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchStem(text, stem) {
  if (stem instanceof RegExp) return stem.test(text);
  const s = String(stem);
  if (/\s/.test(s)) return text.toLowerCase().includes(s.toLowerCase());
  if (s.length <= 2) return new RegExp(`\\b${escRe(s)}\\b`, "i").test(text);
  return new RegExp(`\\b${escRe(s)}`, "i").test(text);
}

function checkSkillRule(typed, words, rules, item) {
  if (typedDirections(typed, item, { labels: false })) return { ok: false, failMsg: DIRECTIONS_FREE };
  if (isCopiedFrom(typed, rules.notCopyOf)) {
    return { ok: false, failMsg: rules.copyMsg ?? "Write your own new sentence instead of copying the example!" };
  }
  if (rules.avoidWord) {
    const hasAvoid = new RegExp(`\\b${escRe(rules.avoidWord)}\\b`, "i").test(typed);
    const hasVivid = (rules.vividStems ?? []).some((st) => matchStem(typed, st));
    if (hasVivid) return { ok: true, failMsg: "" };
    // A longer sentence may show it in its own way, but it still has to be about the prompt's scene.
    const onTopic = (rules.topicStems ?? []).some((st) => matchStem(typed, st));
    if (!hasAvoid && onTopic && words.length >= (rules.creativeWords ?? 8)) return { ok: true, failMsg: "" };
    if (hasAvoid) {
      return { ok: false, failMsg: `Show it with sights, sounds, or actions instead of using the word "${rules.avoidWord}"!` };
    }
    if (!onTopic && rules.topicMsg) return { ok: false, failMsg: rules.topicMsg };
    return { ok: false, failMsg: rules.skillMsg ?? item.hint };
  }
  if (rules.becauseReason) {
    // "because" followed by at least two more words (a starter alone must not pass)
    if (/\bbecause\s+\S+\s+\S+/i.test(typed)) return { ok: true, failMsg: "" };
    if (/\bbecause\b/i.test(typed)) return { ok: false, failMsg: rules.skillMsg ?? "Nice start! Now tell WHY: finish the sentence after 'because'." };
    return { ok: false, failMsg: rules.skillMsg ?? "Use the word 'because' to tell WHY." };
  }
  if (rules.groups?.length) {
    const minGroups = rules.minGroups ?? rules.groups.length;
    let hits = 0;
    let firstFail = null;
    for (const g of rules.groups) {
      const patterns = Array.isArray(g) ? g : g.words;
      const hit = patterns.some((st) => matchStem(typed, st));
      if (hit) hits++;
      else if (!firstFail && !Array.isArray(g) && g.failMsg) firstFail = g.failMsg;
    }
    if (hits >= minGroups) return { ok: true, failMsg: "" };
    return { ok: false, failMsg: (minGroups === rules.groups.length && firstFail) ? firstFail : (rules.skillMsg ?? item.hint) };
  }
  if (rules.mustAny?.length) {
    const hit = rules.mustAny.some((st) => matchStem(typed, st));
    if (hit) return { ok: true, failMsg: "" };
    return { ok: false, failMsg: rules.skillMsg ?? item.hint };
  }
  return { ok: true, failMsg: "" };
}

/** Live evaluation for the Writer's Checklist badges (`Aa Capital`, `.?! End mark`, words, `Real words`, skill). */
export function evaluateChecklist(rawInput, item) {
  const typed = normalizeSpaces(rawInput);
  const rules = item.rules ?? {};
  const minWords = rules.minWords ?? 5;
  const maxWords = rules.maxWords ?? 32;
  const words = typed ? typed.split(/\s+/).filter(Boolean) : [];

  const capsOk = /^[A-Z]/.test(typed);
  const endOk = /[.!?]$/.test(typed);
  const tooShort = words.length < minWords;
  const tooLong = words.length > maxWords;
  const lengthOk = !tooShort && !tooLong;
  const lenFail = tooShort
    ? `Write a full sentence (at least ${minWords} words).`
    : `Keep it to one clear sentence (${maxWords} words or fewer).`;

  const real = typed ? checkRealWords(typed) : { ok: false, failMsg: "Write a sentence with real words." };
  const skill = typed ? checkSkillRule(typed, words, rules, item) : { ok: false, failMsg: rules.skillMsg ?? item.hint };

  const all = [
    { id: "caps", label: "Aa Capital", ok: capsOk, failMsg: "Start with a capital letter (use ⇧ Shift).", voice: "Start with a capital letter. Use the Shift key." },
    { id: "end", label: ".?! End mark", ok: endOk, failMsg: "Finish with a period (.), question mark (?), or exclamation mark (!).", voice: "Finish with a period, a question mark, or an exclamation mark." },
    { id: "length", label: `${minWords}+ words`, ok: lengthOk, failMsg: lenFail },
    { id: "words", label: "Real words", ok: real.ok, failMsg: real.failMsg },
    { id: "skill", label: item.skillLabel ?? "On topic", ok: lengthOk && skill.ok, failMsg: skill.failMsg },
  ];
  // A guided level can show just some pills (item.checklist: ["words", "skill"]) to keep the first step small.
  return item.checklist ? all.filter((c) => item.checklist.includes(c.id)) : all;
}

/** Final check when the child taps ✓ Check on an open-ended `write-free` question. */
export function checkFreeWrite(rawInput, item) {
  const typed = normalizeSpaces(rawInput);
  if (!typed) return { ok: false, empty: true, checks: evaluateChecklist("", item), msg: "Write your sentence first, then tap Check!" };
  const checks = evaluateChecklist(typed, item);
  const failed = checks.find((c) => !c.ok);
  return { ok: !failed, empty: false, typed, checks, msg: failed?.failMsg ?? "", voice: failed?.voice ?? failed?.failMsg };
}

const SOUNDS = { a: "ah", b: "buh", c: "kuh", d: "duh", e: "eh", f: "fff", g: "guh", h: "huh", i: "ih", j: "juh", k: "kuh", l: "lll", m: "mmm", n: "nnn", o: "aw", p: "puh", q: "kwuh",
  r: "rrr", s: "sss", t: "tuh", u: "uh", v: "vvv", w: "wuh", x: "ks", y: "yuh", z: "zzz" };
/** A letter as Mom's or Dad's recording of its sound (js/clips.js): never a computer voice for one letter. */
export const letterSound = (ch) => `{{${SOUNDS[ch.toLowerCase()] ?? ch}}}`;

/** A line as it is said. Letters to sound out ("d, o, g") are the family's recorded sounds, and marks in brackets are left out:
 * "Break after 'noon' (. Dad) or join with ', but Dad'." */
export const aloud = (text) => String(text ?? "")
  .replace(/\b[a-z]{2,3}(?:, [a-z]{2,3})+ — (?=[a-z], [a-z]\b)/g, "") // "duh, aw, guh — d, o, g": the recordings say it once
  .replace(/\b[a-z](?:, (?:then )?[a-z])+\b(?! \w)/g, (run) => run.replace(/\b[a-z]\b/g, letterSound))
  .replace(/ — (?=[a-z]+\.$)/, ". ")
  .replace(/\b(Break|Split) after ('[^']+') (?:\([^)]*\)|with '\. \w+'),? or join with (?:\.{3}|[^.])*\.?/i, "$1 after $2, and start a new sentence there. Or join the two with a comma and a joining word.");
