// Bar graphs and mode, median, mean: every question has exactly one right answer, worked out here from what's on screen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, levelById, makeLevel, PER_LEVEL, seeded } from "../public/js/measure.js";
import { modeOf, medianOf, meanOf, dataSvg } from "../public/js/stats.js";
import { levelScenes, sceneKey, buildScene } from "../public/js/scenes.js";
import { chartSvg, barGeom } from "../public/js/measure-svg.js";

const NEW = ["g3-bar-graphs", "g4-bar-problems", "g4-mode", "g4-median", "g5-mean", "g5-data-mix"];
const SEEDS = 600;
const rows = (q) => q.chart.rows;
const val = (q, label) => rows(q).find((r) => r.label === label).value;

test("the new levels are in the right grade and teaching order, with a teach card and Meet titles where an idea starts", () => {
  const ids = LEVELS.map((l) => l.id), at = (id) => ids.indexOf(id);
  for (const id of NEW) { const l = levelById(id); assert.ok(l, id); assert.ok(l.teach && l.say && l.example, `${id}: teach card`); }
  assert.ok(at("g3-quarter-lineplot") < at("g3-bar-graphs") && at("g3-bar-graphs") < at("g3-liquid-mass-intro"));
  assert.equal(levelById("g3-bar-graphs").grade, 3);
  assert.ok(at("g2-graphs") < at("g3-bar-graphs"), "after the 2nd grade bar graph level");
  assert.ok(at("g4-schedules") < at("g4-bar-problems") && at("g4-bar-problems") < at("g5-budget-change"));
  // mode, then median, then mean, then the mix; all after the graphs and plots they use
  assert.ok(at("g5-frac-lineplot") < at("g4-mode") && at("g4-mode") < at("g4-median") && at("g4-median") < at("g5-mean") && at("g5-mean") < at("g5-data-mix"));
  for (const id of ["g4-mode", "g4-median", "g5-mean"]) assert.match(levelById(id).title, /^Meet /);
  for (const id of NEW) assert.equal(levelById(id).grade, id === "g3-bar-graphs" ? 3 : 4, id);
});

test("every new level: 6 questions, one right answer among unique choices, clean text, a scene that draws", () => {
  for (const id of NEW) {
    const lvl = levelById(id);
    for (let seed = 1; seed <= SEEDS; seed++) {
      const qs = makeLevel(lvl, seed);
      assert.equal(qs.length, PER_LEVEL, `${id} ${seed}`);
      for (const [i, q] of qs.entries()) {
        const w = `${id} seed ${seed} q${i}: ${q.prompt}`;
        assert.equal(q.type, "choose", w);
        assert.ok(q.prompt && q.say && q.hint && q.why, w);
        assert.doesNotMatch([q.prompt, q.say, q.hint, q.why, ...q.choices].join(" | "), /undefined|NaN|null|Infinity/, w);
        assert.ok(q.choices.length >= (q.prompt.startsWith("Which is more") ? 2 : 3) && q.choices.length <= 4, `${w}: ${q.choices.length} choices`);
        assert.equal(new Set(q.choices).size, q.choices.length, `${w}: duplicate choices`);
        assert.equal(q.choices.filter((c) => c === q.answer).length, 1, `${w}: one right answer`);
        assert.ok(levelScenes(lvl).some((s) => s.key === sceneKey(q)), `${w}: a scene`);
      }
    }
  }
  for (const id of NEW) for (const { key, q } of levelScenes(levelById(id))) {
    const sc = buildScene(key, q, levelById(id));
    assert.ok(sc.steps.length >= 3, `${id}/${key}`);
    const html = sc.render({ ...sc.state0, w: 1 }) + sc.render({ ...sc.state0, w: 2 });
    assert.doesNotMatch(html, /NaN|undefined/);
  }
});

/** Check a bar-graph question's answer from the bars. */
function checkBar(q, w) {
  const R = rows(q), scale = q.chart.scale;
  const { tickStep } = barGeom({ rows: R, scale });
  assert.equal(tickStep, scale, `${w}: every bar ends on a number line`);
  for (const r of R) { assert.equal(r.value % scale, 0, w); assert.ok(r.value > 0 && r.value <= 6 * scale, w); }
  assert.equal(new Set(R.map((r) => r.value)).size, R.length, `${w}: no two bars the same`);
  assert.ok(R.length >= 4 && R.length <= 5, w);
  const mentioned = R.filter((r) => new RegExp(`\\b${r.label}\\b`).test(q.prompt));
  const a = Number(q.answer);
  const p = q.prompt;
  let m;
  if ((m = p.match(/^What number does the (.+) bar reach\?$/))) assert.equal(a, val(q, m[1]), w);
  else if ((m = p.match(/^Which is more, (.+) or (.+)\?$/))) assert.equal(q.answer, val(q, m[1]) > val(q, m[2]) ? m[1] : m[2], w);
  else if ((m = p.match(/^Which bar is the (tallest|shortest)\?$/))) {
    const vals = R.map((r) => r.value), t = m[1] === "tallest" ? Math.max(...vals) : Math.min(...vals);
    assert.equal(val(q, q.answer), t, w);
  } else if (/tallest bar than in the shortest/.test(p)) assert.equal(a, Math.max(...R.map((r) => r.value)) - Math.min(...R.map((r) => r.value)), w);
  else if ((m = p.match(/^How many more are in the (.+) bar than in the (.+) bar\?$/))) { assert.equal(a, val(q, m[1]) - val(q, m[2]), w); assert.ok(a > 0, w); }
  else if ((m = p.match(/^How many fewer are in the (.+) bar than in the (.+) bar\?$/))) { assert.equal(a, val(q, m[2]) - val(q, m[1]), w); assert.ok(a > 0, w); }
  else if ((m = p.match(/^How many are in the (.+) bar and the (.+) bar together\?$/))) assert.equal(a, val(q, m[1]) + val(q, m[2]), w);
  else if (/in all the bars together/.test(p)) assert.equal(a, R.reduce((s, r) => s + r.value, 0), w);
  else if ((m = p.match(/^Which bar is twice as tall as the (.+) bar\?$/))) {
    const base = val(q, m[1]);
    assert.equal(R.filter((r) => r.value === 2 * base).length, 1, `${w}: exactly one twice as tall`);
    assert.equal(val(q, q.answer), 2 * base, w);
  } else assert.fail(`${w}: unknown bar question`);
  void mentioned;
  for (const c of q.choices) if (/^\d+$/.test(c)) assert.ok(Number(c) > 0, `${w}: ${c}`);
}
test("bar graph levels: every answer is right, bars end on number lines, no two bars the same", () => {
  for (const id of ["g3-bar-graphs", "g4-bar-problems"]) {
    const kinds = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) for (const [i, q] of makeLevel(levelById(id), seed).entries()) {
      checkBar(q, `${id} ${seed} q${i}: ${q.prompt}`);
      kinds.add(q.prompt.replace(/\d+/g, "X").split(" ").slice(0, 3).join(" "));
      assert.match(chartSvg(q.chart), /<svg/);
    }
    assert.ok(kinds.size >= 4, `${id}: variety`);
  }
});
test("Grade 3 bar graphs start by reading one bar; Grade 4 problems use bigger scales", () => {
  const scales3 = new Set(), scales4 = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    assert.match(makeLevel(levelById("g3-bar-graphs"), seed)[0].prompt, /^What number does the .+ bar reach\?$/);
    for (const q of makeLevel(levelById("g3-bar-graphs"), seed)) scales3.add(q.chart.scale);
    for (const q of makeLevel(levelById("g4-bar-problems"), seed)) scales4.add(q.chart.scale);
  }
  assert.deepEqual([...scales3].sort((a, b) => a - b), [1, 2, 5, 10]);
  assert.deepEqual([...scales4].sort((a, b) => a - b), [5, 10, 20, 25]);
});

const nums = (q) => q.dataset.values;
test("mode: exactly one mode every time, the answer is it, and the other choices are not", () => {
  for (let seed = 1; seed <= SEEDS; seed++) for (const [i, q] of makeLevel(levelById("g4-mode"), seed).entries()) {
    const w = `mode ${seed} q${i}: ${q.prompt}`;
    if (q.dataset) {
      const v = nums(q);
      const m = modeOf(v);
      assert.notEqual(m, null, `${w}: one mode in ${v}`);
      assert.ok(v.length >= 5 && v.length <= 9 && v.every((x) => x >= 1 && x <= 20), w);
      if (/^What is the mode/.test(q.prompt)) { assert.equal(Number(q.answer), m, w); for (const c of q.choices) if (c !== q.answer) assert.notEqual(Number(c), m, w); }
      else if (/How many times/.test(q.prompt)) assert.equal(Number(q.answer), v.filter((x) => x === m).length, w);
      else assert.fail(w);
    } else {
      const m = Number(q.prompt.match(/mode of (\d+)/)[1]);
      assert.equal(q.choices.filter((c) => modeOf(c.split(", ").map(Number)) === m).length, 1, `${w}: one set has that mode`);
      for (const c of q.choices) assert.notEqual(modeOf(c.split(", ").map(Number)), null, `${w}: every set has exactly one mode`);
      assert.equal(modeOf(q.answer.split(", ").map(Number)), m, w);
    }
  }
  assert.equal(modeOf([1, 1, 2, 2, 3]), null, "two modes: not a question");
  assert.equal(modeOf([1, 2, 3]), null);
});
test("median: an odd count of numbers, the answer is the middle one in order, others are not", () => {
  for (let seed = 1; seed <= SEEDS; seed++) for (const [i, q] of makeLevel(levelById("g4-median"), seed).entries()) {
    const w = `median ${seed} q${i}: ${q.prompt}`;
    if (q.dataset) {
      const v = nums(q);
      assert.equal(v.length % 2, 1, `${w}: odd count`);
      assert.ok(v.length >= 5 && v.length <= 9 && v.every((x) => x >= 1 && x <= 20), w);
      assert.equal(Number(q.answer), medianOf(v), w);
      for (const c of q.choices) if (c !== q.answer) assert.notEqual(Number(c), medianOf(v), w);
      if (i < 2) assert.deepEqual(v, [...v].sort((a, b) => a - b), `${w}: the first two are already in order`);
    } else {
      const n = Number(q.prompt.match(/^(\d+) numbers/)[1]), place = (n + 1) / 2;
      assert.ok(q.answer.startsWith(String(place)), w);
      assert.equal(q.choices.filter((c) => c.startsWith(String(place)) && /^\d+(st|nd|rd|th)$/.test(c)).length >= 1, true);
    }
  }
  assert.equal(medianOf([1, 2, 3, 4]), null, "even count: not asked");
});
test("mean: shares out evenly, the answer is a whole number, the missing number is exactly one", () => {
  for (let seed = 1; seed <= SEEDS; seed++) for (const [i, q] of makeLevel(levelById("g5-mean"), seed).entries()) {
    const w = `mean ${seed} q${i}: ${q.prompt}`;
    if (q.dataset && /missing/.test(q.prompt)) {
      const mu = Number(q.prompt.match(/mean of these 3 numbers is (\d+)/)[1]), v = nums(q), known = v.filter((x) => x != null);
      assert.equal(v.filter((x) => x == null).length, 1, w);
      assert.equal(Number(q.answer) + known.reduce((s, x) => s + x, 0), 3 * mu, w);
      assert.ok(Number(q.answer) >= 1 && Number(q.answer) <= 12, w);
    } else if (q.dataset) {
      const v = nums(q), mu = meanOf(v);
      assert.notEqual(mu, null, `${w}: shares evenly ${v}`);
      assert.equal(Number(q.answer), mu, w);
      assert.ok(v.length >= 3 && v.length <= 5 && v.every((x) => x >= 1 && x <= 12), w);
      assert.ok(new Set(v).size >= 2, `${w}: not all the same`);
      assert.ok(mu >= 2 && mu <= 8, w);
      for (const c of q.choices) if (c !== q.answer) assert.notEqual(Number(c), mu, w);
    } else {
      const [, n, total] = q.prompt.match(/total of (\d+) numbers is (\d+)/).map(Number);
      assert.equal(Number(q.answer) * n, total, w);
    }
  }
  assert.equal(meanOf([1, 2]), null, "doesn't share evenly: not asked");
});
test("mix: each statistic is asked of a set that has exactly one mode, a middle number and an even mean", () => {
  const asked = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const qs = makeLevel(levelById("g5-data-mix"), seed);
    for (const [i, q] of qs.entries()) {
      const w = `mix ${seed} q${i}: ${q.prompt}`;
      if (!q.dataset) {
        assert.deepEqual([...q.choices].sort(), ["mean", "median", "mode"], w);
        const word = q.prompt.match(/means (.+)\?/)[1];
        assert.equal(q.answer, { "the number that shows up the most": "mode", "the middle number when the numbers are in order": "median", "the number you get when you share everything equally": "mean" }[word], w);
        asked.add("vocab");
        continue;
      }
      const v = nums(q), which = q.prompt.match(/What is the (\w+)\?/)[1];
      assert.notEqual(modeOf(v), null, w); assert.notEqual(medianOf(v), null, w); assert.notEqual(meanOf(v), null, w);
      const right = { mode: modeOf(v), median: medianOf(v), mean: meanOf(v) }[which];
      assert.equal(Number(q.answer), right, w);
      for (const c of q.choices) if (c !== q.answer) assert.notEqual(Number(c), right, w);
      asked.add(which);
    }
    assert.equal(qs.filter((q) => !q.dataset).length, 2, "two vocabulary questions");
    assert.equal(new Set(qs.filter((q) => !q.dataset).map((q) => q.answer)).size, 2, "two different words");
  }
  assert.deepEqual([...asked].sort(), ["mean", "median", "mode", "vocab"]);
});
test("the pictures draw: tiles with a ?, stacks with names, a ring on the answer", () => {
  assert.match(dataSvg({ kind: "tiles", values: [3, null, 5], hl: [1] }), /\?/);
  assert.equal((dataSvg({ kind: "stacks", values: [3, 5], labels: ["Ana", "Ben"] }).match(/<rect/g) ?? []).length, 1 + 3 + 5);
  assert.doesNotMatch(dataSvg({ kind: "tiles", values: [1, 2, 3, 4, 5, 6, 7, 8, 9] }), /NaN|undefined/);
});
test("no old-browser syntax in the new module", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("../public/js/stats.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /\(\?<[=!]|structuredClone|\.at\(-/);
});
void seeded;
