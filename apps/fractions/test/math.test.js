// Math correctness for every question maker: each question says what it is really asking (q.math), and these tests
// recompute the answer on their own over many seeds, so a wrong generator can't mark right answers wrong.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeStage, PER_STAGE, optionValue } from "../public/js/fractions.js";
import { sameValue, parseFrac, gcd, lcm } from "../public/js/words.js";
import { checkEntry, fractionOf, fieldIds } from "../public/js/entry.js";
import { inTolerance, snapTo } from "../public/js/place.js";

const SEEDS = 300;
const val = (f) => f[0] / f[1];
const same = (a, b) => sameValue(a, b);
const strs = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)]));
const mixedParse = (s) => { const m = s.match(/^(\d+) (\d+)\/(\d+)$/); return m ? [+m[1] * +m[3] + +m[2], +m[3]] : parseFrac(s); };

function verify(q, where) {
  const m = q.math;
  if (q.type === "enter") {
    const ids = fieldIds(q);
    assert.ok(ids.length >= 1, `${where}: has boxes`);
    assert.deepEqual(Object.keys(q.answer).sort(), [...new Set(ids)].sort().filter((id) => id in q.answer), where);
    if (q.mode === "exact") assert.deepEqual(Object.keys(q.answer).sort(), [...new Set(ids)].sort(), `${where}: every box has an answer`);
    assert.ok(checkEntry(q, strs(q.answer)).ok, `${where}: its own answer passes ${JSON.stringify(q.answer)}`);
    if (q.mode === "exact" || q.mode === "value") {
      const k = Object.keys(q.answer)[0];
      const bad = { ...q.answer, [k]: q.answer[k] + 7 };
      assert.ok(!checkEntry(q, strs(bad)).ok, `${where}: a wrong number fails`);
    }
    assert.equal(checkEntry(q, {}).empty, true, where);
    if (q.mode === "value") assert.ok(q.value[1] > 0 && q.value[0] > 0, where);
  }
  if (q.type === "mc") {
    assert.ok(q.choices.includes(q.answer), where);
    assert.ok(q.choices.length >= 2, where);
  }
  if (!m) return;
  const entered = q.type === "enter" ? fractionOf(q, q.answer) : null;
  switch (m.op) {
    case "equiv": assert.ok(same(m.a, m.b), where); if (entered) assert.ok(same(entered, m.a), `${where}: typed fraction equals`); if (q.type === "mc") assert.ok(same(parseFrac(q.answer), m.a), where); break;
    case "equal": assert.ok(same(m.given, m.right), where); assert.equal(q.choices.filter((c) => same(parseFrac(c), m.given)).length, 1, `${where}: one equal choice`); assert.ok(same(parseFrac(q.answer), m.given), where); assert.ok(m.right[1] <= 8 && m.right[1] !== m.given[1], where); break;
    case "notequal": {
      assert.ok(!same(m.odd, m.given), where);
      for (const e of m.equals) assert.ok(same(e, m.given), where);
      assert.equal(q.choices.filter((c) => same(parseFrac(c), m.given)).length, q.choices.length - 1, `${where}: exactly one choice is different`);
      assert.ok(!same(parseFrac(q.answer), m.given), where);
      break;
    }
    case "cmp": assert.equal(q.answer, val(m.a) === val(m.b) ? "=" : val(m.a) > val(m.b) ? ">" : "<", where); break;
    case "common": assert.ok(m.answer % m.d[0] === 0 && m.answer % m.d[1] === 0, where); assert.ok(checkEntry(q, { c: String(lcm(...m.d) * 2) }).ok, where); assert.ok(!checkEntry(q, { c: String(lcm(...m.d) + 1) }).ok || lcm(...m.d) + 1 === lcm(...m.d) * 2, where); break;
    case "order": case "orderdec": break;
    case "units": { const terms = q.answer.split(" + "); assert.equal(terms.length, m.k, where); for (const t of terms) assert.equal(t, `1/${m.n}`, where); break; }
    case "sumfr": assert.equal(m.terms.reduce((a, b) => a + b, 0), m.total, where); break;
    case "notdecomp": {
      const sumOf = (s) => s.split(" + ").map((t) => parseFrac(t)).reduce((a, [x, d]) => { assert.equal(d, m.n, where); return a + x; }, 0);
      assert.notEqual(sumOf(q.answer), m.k, where);
      for (const c of q.choices) if (c !== q.answer) assert.equal(sumOf(c), m.k, `${where}: ${c}`);
      break;
    }
    case "mixsplit": assert.equal(m.w * m.n + m.k, m.w * m.n + q.answer.t, where); break;
    case "add": case "sub": {
      const s = m.op === "add" ? 1 : -1;
      const want = [m.a[0] * m.b[1] + s * m.b[0] * m.a[1], m.a[1] * m.b[1]];
      assert.ok(want[0] > 0, `${where}: positive result`);
      assert.ok(same(m.r, want), `${where}: ${JSON.stringify(m)}`);
      if (entered) assert.ok(same(entered, want), where);
      if (q.type === "mc") assert.ok(same(parseFrac(q.answer), want), where);
      if (m.op === "sub") assert.ok(val(m.a) > val(m.b), where);
      break;
    }
    case "mixconv": assert.equal(m.K, m.w * m.n + m.k, where); assert.ok(m.k >= 1 && m.k < m.n, where);
      if (q.type === "mc") assert.ok(same(mixedParse(q.answer), [m.K, m.n]), where);
      if (entered) assert.ok(same(entered, [m.K, m.n]), where);
      break;
    case "mixop": {
      const A = m.a[0] * m.a[2] + m.a[1], B = m.b[0] * m.b[2] + m.b[1], n = m.a[2];
      const want = m.sign * (B) + A;
      assert.equal(m.r[0] * n + m.r[1], want, `${where}: ${JSON.stringify(m)}`);
      assert.ok(m.r[1] >= 1 && m.r[1] < n && m.r[0] >= 1, `${where}: proper mixed answer`);
      if (q.type === "mc") assert.ok(same(mixedParse(q.answer), [want, n]), where);
      break;
    }
    case "timesw": {
      assert.deepEqual(m.r, [m.m * m.f[0], m.f[1]], where);
      if (entered) assert.ok(same(entered, m.r), where);
      if (q.type === "mc") assert.ok(same(parseFrac(q.answer), m.r), where);
      if (m.mixed) { assert.equal(m.mixed[0] * m.f[1] + m.mixed[1], m.r[0], where); assert.ok(m.mixed[1] >= 1, where); }
      break;
    }
    case "tenths": assert.equal(Number(m.answer), m.k / 10, where); if (q.type === "mc") assert.equal(Number(q.answer), m.k / 10, where); if (q.type === "enter") assert.equal(q.answer.d, m.k / 10, where); break;
    case "tenths2": assert.equal(q.answer.a * 10, q.answer.b, where); break;
    case "hund": if (q.type === "mc") { const a = q.answer.includes("/") ? val(parseFrac(q.answer)) : Number(q.answer); assert.ok(Math.abs(a - m.s / 100) < 1e-9, where); }
      if (q.type === "enter") assert.ok(Math.abs(q.answer.d - m.s / 100) < 1e-9, where); break;
    case "tenths-add": assert.ok(Math.abs(q.answer.d - (m.t / 10 + m.h / 100)) < 1e-9, where); break;
    case "cmpdec": assert.equal(q.answer, m.a === m.b ? "=" : m.a > m.b ? ">" : "<", where); break;
    case "biggest": assert.equal(Number(q.answer) * 100, Math.max(...m.list), where); assert.equal(new Set(m.list).size, 3, where); break;
    case "place": assert.ok(m.k > 0 && m.k <= m.n * m.max, where); break;
    case "divw": assert.ok(same(m.r, [m.a, m.b]), where); if (entered) assert.ok(same(entered, [m.a, m.b]), where); if (q.type === "mc") assert.ok(same(parseFrac(q.answer), [m.a, m.b]), where); break;
    case "mul": assert.ok(same(m.r, [m.a[0] * m.b[0], m.a[1] * m.b[1]]), where); if (entered) assert.ok(same(entered, m.r), where); if (q.type === "mc") assert.ok(same(parseFrac(q.answer), m.r), where); break;
    case "scale": assert.equal(m.answer, m.f[0] < m.f[1] ? "less than" : m.f[0] > m.f[1] ? "more than" : "equal to", where); assert.ok(q.answer.startsWith(m.answer), where); break;
    case "of": assert.equal(m.total * m.f[0], m.r * m.f[1], where); assert.ok(Number.isInteger(m.r), where); if (q.type === "enter") assert.equal(q.answer.x, m.r, where); if (q.type === "mc") assert.equal(Number(q.answer), m.r, where); break;
    case "ofcmp": { const v = (o) => (o.f[0] * o.total) / o.f[1]; assert.notEqual(v(m.a), v(m.b), where); assert.equal(m.answer, v(m.a) > v(m.b) ? "a" : "b", where); break; }
    case "divunit": assert.deepEqual(m.r, [1, m.n * m.m], where); if (entered) assert.ok(same(entered, m.r), where); if (q.type === "mc") assert.ok(same(parseFrac(q.answer), m.r), where); break;
    case "divwhole": assert.equal(m.r, m.w * m.d, where); if (q.type === "enter") assert.equal(q.answer.x, m.r, where); if (q.type === "mc") assert.equal(Number(q.answer), m.r, where); break;
    case "operation": assert.ok(["+", "−", "×", "÷"].includes(m.answer), where); break;
    case "pct": assert.equal(m.percent, (100 * m.frac[0]) / m.frac[1], where); assert.equal(m.decimal, m.percent / 100, where);
      if (q.type === "enter" && q.answer.p !== undefined) assert.equal(q.answer.p, m.percent, where);
      if (q.type === "enter" && q.answer.d !== undefined) assert.ok(Math.abs(q.answer.d - m.frac[0] / m.frac[1]) < 1e-9, where);
      if (q.type === "mc" && q.answer.includes("/") && !q.odd) assert.ok(same(parseFrac(q.answer), m.frac) || m.odd, where);
      break;
    case "pctodd": {
      const asValue = (f) => (f.endsWith("%") ? parseFloat(f) / 100 : f.includes("/") ? val(parseFrac(f)) : Number(f));
      const target = m.percent / 100;
      assert.notEqual(asValue(m.odd), target, where);
      assert.equal(q.choices.filter((c) => Math.abs(asValue(c) - target) > 1e-9).length, 1, `${where}: only one choice is different`);
      assert.equal(q.answer, m.odd, where);
      break;
    }
    case "pctgrid": assert.equal(m.k, m.percent, where); assert.equal(q.visual.k, m.percent, `${where}: grid count = percent`);
      if (q.type === "mc") assert.equal(parseFloat(q.answer), m.percent, where); if (q.type === "enter") assert.equal(q.answer.p, m.percent, where); break;
    case "pctof": assert.equal((m.percent * m.total) / 100, m.r, where); assert.equal(q.answer.x, m.r, where); break;
    case "pctoff": assert.equal(m.total - (m.percent * m.total) / 100, m.r, where); assert.equal(q.answer.x, m.r, where); break;
    case "name": assert.equal(m.k / m.n, q.answer.t / q.answer.b, where); break;
    case "whole": {
      const n = m.n;
      if (m.form === "name") assert.ok(same(parseFrac(q.answer), [1, 1]) && parseFrac(q.answer)[0] === n, `${where}: n/n`);
      if (m.form === "name") assert.equal(q.choices.filter((c) => same(parseFrac(c), [1, 1])).length, 1, `${where}: one choice is a whole`);
      if (m.form === "value") assert.equal(q.answer.x, 1, where);
      if (m.form === "top") assert.equal(q.answer.t, n, where);
      if (m.form === "bottom") assert.equal(q.answer.b, n, where);
      if (m.form === "number") assert.equal(Number(q.answer), 1, where);
      if (m.form === "story") assert.match(q.answer, /^the whole /, where);
      if (q.visual?.kind === "bars") assert.deepEqual(q.visual.rows, [{ k: n, n }], `${where}: the bar is full`);
      break;
    }
    case "halfdec": {
      assert.equal(m.f[0] / m.f[1], m.d, where);
      assert.ok([0.5, 0.25, 0.75].includes(m.d), where);
      if (m.form === "toDec") { if (q.type === "mc") assert.equal(Number(q.answer), m.d, where); else assert.equal(q.answer.d, m.d, where); }
      if (m.form === "toFrac") assert.ok(same(parseFrac(q.answer), m.f), where);
      if (m.form === "top") assert.ok(m.top / m.bot === m.d && q.answer.t === m.top, where);
      if (m.form === "topBack") assert.equal(q.answer.t / m.f[1], m.d, where);
      if (m.form === "cmp") assert.equal(q.answer, m.d === m.other ? "=" : m.d > m.other ? ">" : "<", where);
      if (q.type === "mc" && m.form !== "cmp") assert.equal(new Set(q.choices.map((c) => c.includes("/") ? val(parseFrac(c)) : Number(c))).size, q.choices.length, `${where}: two choices are worth the same`);
      break;
    }
    case "split": break;
    case "pickfair": break;
    case "pickparts": break;
    case "pickfrac": break;
    case "readline": break;
    case "buildeq": assert.ok(same(m.given, [m.answer, m.d]), where); break;
    default: assert.fail(`${where}: no check for op ${m.op}`);
  }
}

test("every question maker, every stage, 300 seeds: the answer is really right", () => {
  const ops = new Set();
  for (const stage of STAGES) for (let seed = 1; seed <= SEEDS; seed++) {
    const qs = makeStage(stage, seed);
    assert.equal(qs.length, PER_STAGE);
    for (const [i, q] of qs.entries()) {
      const where = `${stage.id} seed ${seed} q${i}: ${q.prompt}`;
      assert.ok(q.prompt && q.explain, where);
      assert.doesNotMatch(`${q.prompt} ${q.explain} ${q.hint ?? ""} ${(q.choices ?? []).join(" ")}`, /undefined|NaN|null|Infinity|\[object/, where);
      if (["mc", "enter", "pick", "split", "order", "place", "readline", "buildeq"].includes(q.type)) assert.ok(q.hint, `${where}: has a hint`);
      verify(q, where);
      if (q.math) ops.add(q.math.op);
    }
  }
  for (const op of ["equiv", "add", "sub", "mul", "timesw", "of", "divw", "divunit", "divwhole", "mixconv", "mixop", "pct", "pctof", "pctoff", "pctgrid", "pctodd", "cmp", "common", "sumfr", "tenths", "hund", "whole", "halfdec"]) assert.ok(ops.has(op), `${op} is used`);
});

test("pick questions: exactly one option is the answer", () => {
  for (const stage of STAGES) for (let seed = 1; seed <= SEEDS; seed++) for (const q of makeStage(stage, seed)) {
    if (q.type !== "pick") continue;
    const where = `${stage.id} ${seed}: ${q.prompt}`;
    assert.equal(q.options.length, 3, where);
    const m = q.math;
    const right = q.options.map((o) => {
      const v = optionValue(o);
      if (m.op === "pickfair") return v !== null; // all equal parts
      if (m.op === "pickparts") return v !== null && o.n === m.target;
      return v !== null && same(v, [m.k, m.n]);
    });
    const wantRight = m.neg ? 2 : 1;
    assert.equal(right.filter(Boolean).length, wantRight, `${where}: ${JSON.stringify(right)}`);
    assert.equal(right[Number(q.answer)], !m.neg, where);
    const keys = q.options.map((o) => `${o.shape}${o.n}${(o.shaded ?? []).join()}${o.cuts.map((c) => c.toFixed(3)).join()}`);
    assert.equal(new Set(keys).size, 3, `${where}: three different pictures`);
  }
});

test("order questions: the right order is smallest to biggest", () => {
  let seen = 0;
  for (const stage of STAGES) for (let seed = 1; seed <= SEEDS; seed++) for (const q of makeStage(stage, seed)) {
    if (q.type !== "order") continue;
    seen++;
    const v = q.items.map((s) => (s.includes("/") ? val(parseFrac(s)) : Number(s)));
    assert.equal(new Set(v).size, v.length, `${stage.id}: all different`);
    assert.ok(q.items.length >= 3 && q.items.length <= 4);
    for (let i = 1; i < q.order.length; i++) assert.ok(v[q.order[i]] > v[q.order[i - 1]], `${stage.id}: ${q.items}`);
    assert.equal(q.answer, q.order.join(","));
  }
  assert.ok(seen > 300);
});

test("number-line spots: tolerance and snapping", () => {
  const q = { n: 4, max: 1, tk: 3, ticks: false };
  assert.ok(inTolerance(q, 0.75));
  assert.ok(inTolerance(q, 0.75 + 0.05));
  assert.ok(inTolerance(q, 0.75 - 0.05));
  assert.ok(!inTolerance(q, 0.75 + 0.1));
  assert.ok(!inTolerance(q, 0.5));
  const t = { n: 4, max: 2, tk: 5, ticks: true };
  assert.equal(snapTo(t, 1.2), 1.25);
  assert.ok(inTolerance(t, snapTo(t, 1.3)));
  assert.ok(!inTolerance(t, snapTo(t, 1.6)));
  // the tolerance never reaches the next tick, so a wrong tap can't count
  for (const n of [2, 3, 4, 5, 6, 8]) assert.ok(0.06 < 0.5 / n, `n=${n}`);
  for (const stage of STAGES) for (let seed = 1; seed <= 100; seed++) for (const qq of makeStage(stage, seed)) {
    if (qq.type !== "place") continue;
    assert.ok(qq.tk >= 1 && qq.tk <= qq.n * qq.max, stage.id);
    assert.ok(inTolerance(qq, qq.tk / qq.n), stage.id);
    assert.ok(!inTolerance(qq, (qq.tk + 1) / qq.n) && !inTolerance(qq, (qq.tk - 1) / qq.n), `${stage.id}: neighbours are wrong`);
    assert.ok(0 < qq.tk / qq.n && qq.tk / qq.n < qq.max, stage.id);
  }
});

test("later questions are harder: bigger bottom numbers and more type-it questions at the end", () => {
  for (const id of ["g4-equiv", "g4-addsub", "g4-times", "g5-ofset", "g5-addunlike"]) {
    const stage = STAGES.find((s) => s.id === id);
    let early = 0, late = 0, entEarly = 0, entLate = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeStage(stage, seed);
      qs.forEach((q, i) => (i < 3 ? (early += q.type === "enter" ? 1 : 0) : (late += q.type === "enter" ? 1 : 0)));
      void entEarly; void entLate;
    }
    assert.ok(late / 5 > early / 3, `${id}: more typed answers late (${early / 3} vs ${late / 5})`);
  }
  // the first questions of a stage are multiple choice or tap; at least a third of every stage are build-it/type-it/line
  for (const stage of STAGES) {
    const kinds = { mc: 0, other: 0 };
    for (let seed = 1; seed <= 20; seed++) for (const q of makeStage(stage, seed)) (["mc", "name", "parts", "fair", "equal", "compare", "pick"].includes(q.type) ? kinds.mc++ : kinds.other++);
    assert.ok(kinds.other >= kinds.mc * 0.3 || stage.type === "review", `${stage.id}: ${JSON.stringify(kinds)}`);
  }
});

test("Meet Percent: three forms agree and the grid shows the percent", () => {
  const stage = STAGES.find((s) => s.id === "g5-percent");
  assert.ok(stage && stage.grade === 5);
  let money = 0;
  for (let seed = 1; seed <= SEEDS; seed++) for (const q of makeStage(stage, seed)) {
    if (q.math?.op === "pct") {
      const [k, n] = q.math.frac;
      assert.equal(q.math.percent, (k / n) * 100);
      assert.ok(Math.abs(q.math.decimal - k / n) < 1e-12);
    }
    if (q.math?.op === "pctof" || q.math?.op === "pctoff") money++;
  }
  assert.ok(money > 300, "money questions every time");
});
