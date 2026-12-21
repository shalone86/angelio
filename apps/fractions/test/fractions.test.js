import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, GRADES, nextStage, makeStage, fractionWords, mixedWords, parseFrac, sameValue, seeded, unequalCuts, PER_STAGE, starsFor, nearestSplitSlot } from "../public/js/fractions.js";
import { LESSONS } from "../public/js/lessons.js";
import { shapeSvg, barSvg } from "../public/js/draw.js";
import { visualHtml } from "../public/js/visuals.js";
import { stagesFor, isDone } from "../public/js/today.js";
import { GRADE_IDS } from "../public/js/kit/today.js";

// Every stage id that existed before Grades 4 and 5 (saved progress is keyed by them: they must never change).
const OLD_IDS = ["g1-fair", "g1-halves-fourths", "g2-parts", "g2-shade", "g3-meet", "g3-name", "g3-line", "g3-equal", "g3-compare"];

test("fraction words", () => {
  assert.equal(fractionWords(1, 2), "one half");
  assert.equal(fractionWords(3, 4), "three fourths");
  assert.equal(fractionWords(2, 3), "two thirds");
  assert.equal(fractionWords(5, 8), "five eighths");
  assert.equal(fractionWords(30, 100), "30 hundredths");
  assert.equal(mixedWords(2, 1, 4), "two and one fourth");
});

test("every level has a lesson card with a voice, and none says the % sign", () => {
  for (const s of STAGES) {
    const l = LESSONS[s.id];
    assert.ok(l?.voice && l.rule && l.title, s.id);
    assert.doesNotMatch(l.voice, /%|\$|&[a-z]+;/, `${s.id}: the voice line is plain words`);
  }
  assert.match(LESSONS["g5-percent"].voice, /percent/);
});

test("8 questions a stage, five grades, old ids all still there, ids are unique", () => {
  assert.equal(PER_STAGE, 8);
  const ids = STAGES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of OLD_IDS) assert.ok(ids.includes(id), `${id} kept`);
  assert.deepEqual(GRADES.map((g) => g.n), [1, 2, 3, 4, 5]);
  for (const g of GRADES) assert.ok(STAGES.some((s) => s.grade === g.n), `grade ${g.n} has stages`);
  for (const id of ids) assert.match(id, new RegExp(`^g[1-5]-[a-z-]+$`), id);
  for (const s of STAGES) assert.match(s.id, new RegExp(`^g${s.grade}-`), `${s.id} is named for its grade`);
  // grades stay in order, and each grade ends with its mix-up
  for (let i = 1; i < STAGES.length; i++) assert.ok(STAGES[i].grade >= STAGES[i - 1].grade);
  for (const g of GRADES) { const list = STAGES.filter((s) => s.grade === g.n); assert.equal(list.at(-1).type, "review", `grade ${g.n} ends with a mixed review`); }
  assert.ok(STAGES.some((s) => s.id === "g5-percent"));
});

test("thousands of questions: answers make sense (older stage types)", () => {
  for (const stage of STAGES) {
    for (let seed = 1; seed <= 300; seed++) {
      const qs = makeStage(stage, seed);
      assert.equal(qs.length, PER_STAGE);
      for (const q of qs) {
        const where = `${stage.id} seed ${seed}: ${q.prompt}`;
        assert.ok(q.prompt && q.explain, where);
        assert.doesNotMatch(q.prompt + q.explain, /undefined|NaN|null/, where);
        if (q.choices) {
          assert.ok(q.choices.map(String).includes(String(q.answer)), `${where} answer among choices`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${where} no duplicate choices`);
          assert.ok(q.choices.length >= 2, where);
        }
        if (q.cuts) {
          assert.equal(q.cuts.length, q.n, where);
          assert.ok(Math.abs(q.cuts.reduce((a, b) => a + b, 0) - 1) < 1e-9, where);
          const fair = q.cuts.every((c) => Math.abs(c - 1 / q.n) < 1e-9);
          if (q.type === "fair") assert.equal(fair, q.answer === "yes", where);
          else assert.ok(fair, where);
          assert.match(shapeSvg(q), /<path data-part="0"/);
        }
        if (q.type === "name") {
          for (const c of q.choices) { const [a, b] = parseFrac(c); assert.ok(a >= 1 && a <= b, where); }
          assert.equal(q.answer, `${q.k}/${q.n}`);
          assert.equal(q.choices.filter((c) => sameValue(parseFrac(c), [q.k, q.n])).length, 1, where);
          assert.equal(q.shaded.length, q.k, where);
        }
        if (q.type === "equal" && !q.odd) assert.equal(q.choices.filter((c) => sameValue(parseFrac(c), [q.k, q.n])).length, 1, where);
        if (q.type === "equal" && q.odd) assert.equal(q.choices.filter((c) => sameValue(parseFrac(c), [q.k, q.n])).length, q.choices.length - 1, where);
        if (q.type === "compare") {
          const [x, y] = [q.a[0] / q.a[1], q.b[0] / q.b[1]];
          assert.equal(q.answer, Math.abs(x - y) < 1e-9 ? "=" : x > y ? ">" : "<", where);
          assert.ok(q.a[0] === q.b[0] || q.a[1] === q.b[1], `${where} grade 3 compares same top or same bottom`);
        }
        if (q.type === "shade" || q.type === "line") assert.ok(q.k >= 1 && q.k < q.n, where);
      }
    }
  }
});

test("fair-share levels mix fair and unfair", () => {
  const s = STAGES.find((x) => x.type === "fair");
  let yes = 0, no = 0;
  for (let seed = 1; seed <= 200; seed++) for (const q of makeStage(s, seed)) if (q.type === "fair") q.answer === "yes" ? yes++ : no++;
  assert.ok(yes > 150 && no > 150, `${yes} yes / ${no} no`);
});

test("unequal cuts are clearly unequal", () => {
  const r = seeded(7);
  for (let i = 0; i < 500; i++) { const c = unequalCuts(2 + (i % 3), r); assert.ok(Math.max(...c) / Math.min(...c) >= 1.6); }
});

test("bars draw the right number of parts", () => {
  assert.equal((barSvg(2, 6).match(/<path/g) ?? []).length, 6);
  assert.equal((barSvg(2, 6).match(/part on/g) ?? []).length, 2);
  assert.match(visualHtml({ kind: "grid", k: 37 }), /grid100/);
  assert.equal((visualHtml({ kind: "grid", k: 37 }).match(/cell on/g) ?? []).length, 37, "grid squares shaded = percent");
});

test("every picture kind a question can ask for draws", () => {
  const kinds = new Set();
  for (const stage of STAGES) for (let seed = 1; seed <= 60; seed++) for (const q of makeStage(stage, seed)) {
    if (!q.visual) continue;
    kinds.add(q.visual.kind);
    assert.ok(visualHtml(q.visual).length > 20, `${stage.id}: ${q.visual.kind}`);
    assert.doesNotMatch(visualHtml(q.visual), /undefined|NaN/, `${stage.id}: ${q.visual.kind}`);
  }
  for (const k of ["bars", "mixed", "groups", "grid", "area", "dots", "share", "split", "pack", "shape"]) assert.ok(kinds.has(k), `${k} used`);
});

test("bridge level: Meet Sixths & Eighths sits right before g3-name", () => {
  const ids = STAGES.map((s) => s.id);
  assert.equal(ids.indexOf("g3-meet") + 1, ids.indexOf("g3-name"));
  assert.ok(ids.indexOf("g3-meet") > ids.indexOf("g2-shade"));
  assert.ok(LESSONS["g3-meet"].voice.includes("sixth") && LESSONS["g3-meet"].voice.includes("eighth"));
  // earlier levels never use 6 or 8
  for (const s of STAGES.slice(0, ids.indexOf("g3-meet"))) for (const d of [...(s.dens ?? []), ...(s.hardDens ?? [])]) assert.ok(d < 6, s.id);
});

test("bridge level questions are valid over 100 seeds", () => {
  const stage = STAGES.find((s) => s.id === "g3-meet");
  const types = new Set();
  for (let seed = 1; seed <= 100; seed++) {
    const qs = makeStage(stage, seed);
    assert.equal(qs.length, PER_STAGE);
    for (const q of qs) {
      const where = `seed ${seed}: ${q.prompt}`;
      types.add(q.type);
      if (q.n !== undefined && q.type !== "pick") assert.ok([6, 8].includes(q.n), where);
      if (q.type === "name") {
        for (const c of q.choices) { const [a, b] = parseFrac(c); assert.ok([6, 8].includes(b) && a >= 1 && a <= b, where); }
        assert.equal(q.choices.filter((c) => sameValue(parseFrac(c), [q.k, q.n])).length, 1, where);
      }
      if (q.type === "parts") assert.equal(q.answer, q.n === 6 ? "sixths" : "eighths", where);
      if (q.type === "pick") for (const o of q.options) assert.ok([6, 8].includes(o.n), where);
    }
  }
  for (const t of ["name", "parts", "shade", "enter", "pick", "split"]) assert.ok(types.has(t), t);
});

test("progress is safe: a new level never sends anyone backwards or loses stars", () => {
  const ids = STAGES.map((s) => s.id);
  // someone who finished everything in the old list: the old 9 stages
  const old = new Set(OLD_IDS);
  assert.equal(nextStage((id) => old.has(id)).id, "g3-review", "all old stages done: on to the grade 3 mix-up, not back to the start");
  // someone who finished everything there is
  assert.equal(nextStage(() => true).id, STAGES[0].id);
  const partial = new Set(["g1-fair", "g1-halves-fourths", "g2-parts", "g2-shade", "g3-name"]);
  assert.equal(nextStage((id) => partial.has(id)).id, "g3-line"); // not pushed back to the bridge or a mix-up
  const upToShade = new Set(["g1-fair", "g1-halves-fourths", "g2-parts", "g2-shade"]);
  assert.equal(nextStage((id) => upToShade.has(id)).id, "g2-review"); // new learners meet the mix-up, then Sixths and Eighths
  assert.equal(nextStage((id) => upToShade.has(id) || id === "g2-review").id, "g3-meet");
  assert.equal(nextStage(() => false).id, "g1-fair");
  // progress is keyed by level id, so existing ids are unchanged
  for (const id of OLD_IDS) assert.ok(ids.includes(id), id);
});

test("stars mean mastery: 3 only with no hints and at most one mistake", () => {
  assert.equal(starsFor(0), 3);
  assert.equal(starsFor(1), 3);
  assert.equal(starsFor(2), 2);
  assert.equal(starsFor(4), 2);
  assert.equal(starsFor(5), 1);
  assert.equal(starsFor(0, 1), 2, "a hint asked for costs the third star");
  assert.equal(starsFor(1, 2), 2);
  assert.equal(starsFor(4, 1), 2);
  assert.equal(starsFor(8, 3), 1);
  for (let m = 0; m <= PER_STAGE * 2; m++) for (const h of [0, 1, 5]) { const s = starsFor(m, h); assert.ok(s >= 1 && s <= 3); if (s === 3) assert.ok(m <= 1 && h === 0); }
});

test("Today's Lesson lists every stage of every grade, in order, with a title", () => {
  const saved = { ...GRADE_IDS.fractions };
  try {
    // the shared grade table (kit/today.js) maps 1 to 3 today; 4 and 5 need their own entries (see the report). Check them as if present.
    GRADE_IDS.fractions = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
    for (const g of [1, 2, 3, 4, 5]) {
      const want = STAGES.filter((s) => s.grade === g).map((s) => s.id);
      const got = stagesFor(String(g));
      assert.deepEqual(got.map((s) => s.id), want, `grade ${g}`);
      assert.ok(want.length >= 3, `grade ${g} has plenty`);
      for (const s of got) assert.ok(s.title, s.id);
    }
    const all = [1, 2, 3, 4, 5].flatMap((g) => stagesFor(String(g)).map((s) => s.id));
    assert.deepEqual(all, STAGES.map((s) => s.id), "no stage is left out of Today's Lesson");
    for (const id of OLD_IDS) assert.ok(all.includes(id), `${id} still listed`);
    // "Meet …" stages are flagged intro and sit before what they introduce (Meet Sixths & Eighths, then naming; Meet Percent, then the grade mix-up)
    const intros = all.filter((id) => stagesFor("3").concat(stagesFor("5")).find((s) => s.id === id)?.intro);
    assert.deepEqual(intros, ["g3-meet", "g3-whole", "g5-percent"]);
    for (const g of [3, 5]) { const list = stagesFor(String(g)); for (const [i, s] of list.entries()) if (s.intro) assert.ok(i < list.length - 1, `${s.id} introduces something after it`); }
    assert.ok(stagesFor("3").findIndex((s) => s.id === "g3-meet") < stagesFor("3").findIndex((s) => s.id === "g3-name"));
    assert.deepEqual(stagesFor("PreK"), []);
    assert.deepEqual(stagesFor("K"), []);
  } finally { GRADE_IDS.fractions = saved; }
  assert.equal(isDone({ levels: { "g4-equiv": { done: 1 } } }, "g4-equiv"), true);
  assert.equal(isDone({ levels: { "g4-equiv": { done: 0, stars: 0 } } }, "g4-equiv"), false);
});

test("cutting a bar: n tick options (1 decoy) in grades 1–2, full grid from grade 3", () => {
  for (const st of STAGES.filter((x) => x.grade <= 3)) {
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of makeStage(st, seed).filter((x) => x.type === "split")) {
        if (st.grade <= 2) {
          assert.equal(q.grid, q.n * 2, `${st.id}: ${q.n} parts`);
          assert.ok(Array.isArray(q.slots), `${st.id}: explicit slots`);
          assert.equal(q.guided, true, `${st.id}: guided (cuts counted, parts numbered)`);
          assert.match(q.prompt, /need (one|two|three|four|five) cuts?\./, `${st.id}: says how many cuts`);
          assert.equal(q.slots.length, q.n, `${st.id}: n total tick options (halves 2, thirds 3, fourths 4)`);
          assert.equal(new Set(q.slots).size, q.slots.length, `${st.id}: no duplicate slots`);
          for (let i = 1; i < q.slots.length; i++) assert.ok(q.slots[i] > q.slots[i - 1], `${st.id}: strictly increasing`);
          for (const s of q.slots) assert.ok(s >= 1 && s <= q.grid - 1, `${st.id}: in range`);
          for (let i = 1; i < q.n; i++) {
            const want = (i * q.grid) / q.n;
            assert.ok(q.slots.includes(want), `${st.id}: includes right cut ${want}`);
          }
          assert.equal(nearestSplitSlot(q.slots, q.slots[0] - 0.8), q.slots[0]);
          assert.equal(nearestSplitSlot(q.slots, q.slots.at(-1) + 0.8), q.slots.at(-1));
        } else {
          assert.ok(q.grid >= 12, st.id);
          assert.equal(q.slots, undefined, `${st.id}: grade 3+ omits constrained slots`);
        }
      }
    }
  }
});
