// After a wrong Check, Writing lights up what to fix (writing-marks.js), never the answer itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, checkTypedSentence, checkFreeWrite } from "../public/js/writing.js";
import { markTyped, markFreeWrite, editMarks, MARK_TIPS } from "../public/js/writing-marks.js";
import { checkRealWords, realWordTokens } from "../public/js/writing-check.js";

// Draw marks into the text: [x] for a marked letter, ▢ for a missing spot.
const show = (raw, marks) => {
  let s = "";
  for (let i = 0; i <= raw.length; i++) {
    if (marks.some((m) => m.start === m.end && m.start === i)) s += "▢";
    if (i < raw.length) s += marks.some((m) => m.start !== m.end && i >= m.start && i < m.end) ? `[${raw[i]}]` : raw[i];
  }
  return s;
};
const kinds = (marks) => marks.map((m) => m.kind);
const items = (type) => LEVELS.flatMap((l) => l.items.filter((it) => (it.type ?? l.kind) === type).map((it) => ({ level: l.id, it })));

test("typed sentences: the spot that's wrong lights up", () => {
  const dog = { answer: "The dog ran." };
  const cases = [
    ["the dog ran", "[t]he dog ran▢", ["caps", "missing-end"]],
    ["The dgo ran.", "The [d][g][o] ran.", ["spell"]],
    ["The dog ran .", "The dog ran[ ].", ["space"]],
    ["The dog ran,", "The dog ran[,]", ["mark"]],
    ["THe dog ran.", "T[H]e dog ran.", ["small"]],
    ["The ran.", "The▢ ran.", ["missing"]],
    ["The dog ran fast.", "The dog ran▢ [f][a][s][t].", ["missing", "word"]],
  ];
  for (const [typed, drawn, k] of cases) {
    assert.equal(checkTypedSentence(typed, dog).ok, false, typed);
    const m = markTyped(typed, dog);
    assert.equal(show(typed, m), drawn, typed);
    assert.deepEqual(kinds(m), k, typed);
  }
  // A whole different sentence: nothing to point at, the spoken hint helps instead.
  assert.deepEqual(markTyped("A cat sat on a mat.", dog), []);
});

test("typed sentences: it compares with the closest right answer", () => {
  const rain = { answer: "The rain stopped, so we ran outside.", accept: ["The rain stopped, so we ran outside.", "The rain stopped so we ran outside."] };
  assert.equal(show("The rain stopped we ran outside.", markTyped("The rain stopped we ran outside.", rain)), "The rain stopped▢ we ran outside.");
  assert.equal(show("The rain stopped and we ran outside.", markTyped("The rain stopped and we ran outside.", rain)), "The rain stopped [a][n][d] we ran outside.");
  const can = { answer: "We can't play today." };
  assert.deepEqual(kinds(markTyped("We cant play today.", can)), ["mark"]);
  assert.equal(markTyped("We cant play today.", can)[0].tip, "Check the marks in this word.");
  // Extra spaces at the start or between words don't throw the marks off.
  assert.equal(show("  the dog  ran", markTyped("  the dog  ran", { answer: "The dog ran." })), "  [t]he dog  ran▢");
});

test("directions typed after the sentence light up as one stretch", () => {
  const cat = items("type-sentence").find(({ it }) => it.text === "Short sentence: The cat slept.").it;
  const typed = "The cat slept on the warm rug add at the end: on the warm rug";
  assert.equal(checkTypedSentence(typed, cat).kind, "directions");
  assert.equal(show(typed, markTyped(typed, cat)), "The cat slept on the warm rug▢ [a][d][d][ ][a][t][ ][t][h][e][ ][e][n][d][:][ ][o][n][ ][t][h][e][ ][w][a][r][m][ ][r][u][g]");
  // A word typed twice: just the extra copy lights up.
  assert.equal(show("The dog ran ran.", markTyped("The dog ran ran.", { answer: "The dog ran." })), "The dog [r][a][n] ran.");
});

test("every typed-sentence question: marks stay inside the text and only say where, never what", () => {
  const tips = new Set(Object.values(MARK_TIPS).concat("Check the marks in this word."));
  for (const { level, it } of items("type-sentence")) {
    const answers = it.accept?.length ? it.accept : [it.answer];
    for (const a of answers) assert.deepEqual(markTyped(a, it), [], `${level}: a right answer gets no marks`);
    const a = it.answer;
    const probes = [
      a[0].toLowerCase() + a.slice(1),
      a.replace(/[.!?]$/, ""),
      a.replace(/\b(\w)(\w)(\w+)/, "$2$1$3"), // two letters swapped in the first long word
      it.prefill,
    ].filter((p) => p && checkTypedSentence(p, it).ok === false);
    for (const p of probes) {
      const m = markTyped(p, it);
      for (const x of m) {
        assert.ok(x.start >= 0 && x.end <= p.length && x.start <= x.end, `${level}: ${p}`);
        assert.ok(tips.has(x.tip), `${level}: tip "${x.tip}" is one of the fixed hints`);
        assert.ok(!a.includes(x.tip), `${level}: tip doesn't hold the answer`);
      }
    }
    const lower = a[0].toLowerCase() + a.slice(1);
    if (lower !== a && !answers.includes(lower)) assert.ok(kinds(markTyped(lower, it)).includes("caps"), `${level}: ${lower}`);
    const noEnd = a.replace(/[.!?]$/, "");
    if (noEnd !== a && !answers.includes(noEnd)) assert.deepEqual(markTyped(noEnd, it).at(-1), { kind: "missing-end", start: noEnd.length, end: noEnd.length, tip: MARK_TIPS["missing-end"] }, `${level}: ${noEnd}`);
  }
});

test("every Fix and Edit draft points at something to fix", () => {
  const drafts = items("type-sentence").filter(({ it }) => it.prefill);
  assert.ok(drafts.length >= 10);
  for (const { level, it } of drafts) assert.ok(markTyped(it.prefill, it).length > 0, `${level}: ${it.prefill}`);
});

test("free writing: marks show the capital, end mark and words the checklist turned down", () => {
  const night = LEVELS.find((l) => l.id === "g4-write-vivid").items[6];
  assert.equal(show("the night was so dark i could not see the moon", markFreeWrite("the night was so dark i could not see the moon", night)),
    "[t]he night was so dark i could not see the moon▢");
  assert.equal(show("The blaj blaj blah blah blap was happy.", markFreeWrite("The blaj blaj blah blah blap was happy.", night)),
    "The blaj [b][l][a][j] blah blah blap was happy.");
  assert.equal(markFreeWrite("The blaj blaj blah blah blap was happy.", night)[0].tip, "This word is typed two times.");
  assert.equal(show("The night was so dark that owls hooted,", markFreeWrite("The night was so dark that owls hooted,", night)),
    "The night was so dark that owls hooted[,]");
});

test("free writing stays kind: small typos that pass get no marks", () => {
  const free = items("write-free");
  assert.equal(free.length, 36);
  for (const { level, it } of free) {
    assert.equal(checkFreeWrite(it.sample, it).ok, true, `${level}: sample passes`);
    assert.deepEqual(markFreeWrite(it.sample, it), [], `${level}: a passing sentence gets no marks`);
  }
  const night = LEVELS.find((l) => l.id === "g4-write-vivid").items[6];
  const typos = "The nite was so drak that owls hooted in the tall trees.";
  assert.equal(checkFreeWrite(typos, night).ok, true, "close spellings still pass");
  assert.deepEqual(markFreeWrite(typos, night), []);
});

test("Real words: the words it turns down are found where the child typed them", () => {
  const typed = "  The  zorp-flib quom went home.";
  const res = checkRealWords(typed);
  assert.equal(res.ok, false);
  assert.equal(res.why, "unknown");
  const toks = realWordTokens(typed);
  assert.deepEqual(res.bad.map((i) => typed.slice(toks[i].start, toks[i].end)), ["zorp", "quom"]); // "flib" is close to a real word, so it is let go
  assert.deepEqual(checkRealWords("We went to the park today.").bad, []);
});

test("a mark goes away once the child edits that spot, and the rest move along", () => {
  const marks = [{ kind: "caps", start: 0, end: 1 }, { kind: "spell", start: 4, end: 7 }, { kind: "missing-end", start: 11, end: 11 }];
  // "the dgo ran": type a letter at the very start: everything moves right by one
  assert.deepEqual(editMarks(marks, 0, 0, 1).map((m) => [m.start, m.end]), [[1, 2], [5, 8], [12, 12]]);
  // backspace the "t": the capital mark goes, the others move left
  assert.deepEqual(editMarks(marks, 0, 1, 0).map((m) => m.kind), ["spell", "missing-end"]);
  // type inside the misspelled word: its mark goes
  assert.deepEqual(editMarks(marks, 5, 0, 1).map((m) => m.kind), ["caps", "missing-end"]);
  // type the end mark at the missing spot: that mark goes
  assert.deepEqual(editMarks(marks, 11, 0, 1).map((m) => m.kind), ["caps", "spell"]);
  // backspace the last letter: the missing spot slides left with it
  assert.deepEqual(editMarks(marks, 10, 1, 0).at(-1), { kind: "missing-end", start: 10, end: 10 });
});
