import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAGES, WORLDS, PROBLEMS_PER_STAGE, REVIEW_KINDS, makeStage, makeItem, itemKey, seeded, plan, addNPlan, regroupCols, crossesZero, fromDigits, digits,
  lengthOf, levelSpec, fits, tradeWhy, missingSolutions, alignLayouts, pointCol, meetTasks, fmtNum, fmtProb, storyFor, countOf, exampleFor, zeroExampleFor, zeroSub, placesFor,
} from "../public/js/math.js";
import { spoken } from "../public/js/spoken.js";
import { introFor } from "../public/js/lessons.js";
import { stagesFor, isDone } from "../public/js/today.js";
import { estForGrade } from "../public/js/estimate.js";

const SEEDS = 300;
const play = STAGES.filter((s) => s.kind !== "meet");
const answerOf = (p) => (p.op === "add" ? p.a + p.b : p.a - p.b);

test("every stage has an id, a title and the right number of steps", () => {
  for (const s of STAGES) {
    assert.match(s.id, /^[\w-]+$/);
    assert.ok(s.title && s.label && s.emoji);
    assert.ok(countOf(s) >= 4, s.id);
  }
  assert.equal(PROBLEMS_PER_STAGE, 8);
  assert.deepEqual(WORLDS.map((w) => w.n), [1, 2, 3, 4, 5]);
  for (const w of WORLDS) assert.ok(STAGES.some((s) => s.world === w.n && s.kind === "meet"), `world ${w.n} meets trading first`);
  for (const n of [1, 2, 3, 4, 5]) assert.equal(STAGES.find((s) => s.world === n).kind, "meet");
});

test("every game problem, every stage, 300 seeds: the arithmetic is right and the columns fit", () => {
  for (const s of play) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const items = makeStage(s, seed);
      assert.equal(items.length, PROBLEMS_PER_STAGE, s.id);
      items.forEach((it, i) => {
        const tag = `${s.id} seed ${seed} #${i} ${it.type}`;
        if (it.type === "add3") {
          const pl = addNPlan(it.nums, it.places);
          assert.equal(fromDigits(pl.cols.map((c) => c.digit)), it.nums.reduce((x, y) => x + y, 0), tag);
          assert.equal(pl.overflow, 0, tag);
          assert.ok(pl.cols.some((c) => c.carryOut > 0), `${tag} has a trade`);
          return;
        }
        if (it.type === "missing" || it.type === "align") return;
        const p = it;
        assert.ok(["game", "need"].includes(p.type), tag);
        const pl = plan(p);
        assert.equal(pl.answer, answerOf(p), tag);
        const digitsOfAnswer = fromDigits(pl.cols.map((c) => c.digit));
        assert.equal(digitsOfAnswer + (p.op === "add" ? pl.overflow * 10 ** p.places : 0), answerOf(p), tag);
        assert.equal(lengthOf(p.a), p.places, `${tag}: top number fills the lanes`);
        if (p.op === "add") assert.ok(p.a + p.b < 10 ** p.places, tag);
        else assert.ok(p.b < p.a, tag);
        if (p.dec) assert.equal(p.dec, 2, tag);
      });
    }
  }
});

test("each kind of stage keeps its promise (trade stages trade, warm-ups don't, ops follow the stage)", () => {
  for (const s of play) {
    for (let seed = 1; seed <= 60; seed++) {
      const items = makeStage(s, seed);
      items.forEach((p, i) => {
        const tag = `${s.id} seed ${seed} #${i}`;
        if (["add", "sub", "mix", "zeros"].includes(s.kind)) {
          if (s.kind !== "zeros") {
          assert.ok(regroupCols(p).length >= 1, `${tag} has no trade`);
          if (s.kind !== "mix") assert.equal(p.op, s.op, tag);
          const d = levelSpec(s, i);
          assert.equal(p.places, d.places, tag);
          assert.ok(fits(p, d), `${tag}: ${p.a} ${p.op} ${p.b}`);
          if (!d.zero) assert.ok(!crossesZero(p), `${tag} borrows across a zero too early`);
          }
        }
        if (s.kind === "zeros") assert.ok(crossesZero(p), `${tag} crosses zeros`);
        if (s.kind === "warm") assert.equal(regroupCols(p).length, 0, `${tag} needs no trade`);
        if (s.kind === "word") {
          assert.ok(p.story && p.story.text && p.story.cue, tag);
          assert.ok(p.story.text.includes(fmtProb(p, p.a)) && p.story.text.includes(fmtProb(p, p.b)), `${tag}: the story has both numbers`);
        }
      });
      if (["mix", "word"].includes(s.kind)) assert.ok(new Set(items.map((p) => p.op)).size === 2, `${s.id} has both operations`);
      assert.equal(new Set(items.map(itemKey)).size, items.length, `${s.id} seed ${seed}: no repeats`);
    }
  }
});

test("later problems are harder than the first ones", () => {
  const regs = (s, i) => { let t = 0; for (let k = 1; k <= 60; k++) t += regroupCols(makeStage(s, k)[i]).length; return t / 60; };
  for (const id of ["2-add", "3-add", "4-add", "5-add"]) {
    const s = STAGES.find((x) => x.id === id);
    assert.ok(regs(s, 7) > regs(s, 0), `${id}: ${regs(s, 7)} vs ${regs(s, 0)}`);
  }
  const first = makeStage(STAGES.find((x) => x.id === "1-add"), 4)[0];
  assert.ok(first.b < 10, "the very first problem has a 1-digit bottom number");
});

test('"does it need a trade?" classifier agrees with the plan, and the why-text names the lane', () => {
  for (const s of play.filter((x) => x.kind === "need")) {
    let yes = 0, no = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed)) {
        const why = tradeWhy(it);
        assert.equal(why.need, regroupCols(it).length > 0, `${s.id} ${it.a} ${it.op} ${it.b}`);
        assert.equal(why.col, why.need ? regroupCols(it)[0] : -1);
        assert.ok(why.text.length > 10 && !/undefined|NaN/.test(why.text));
        why.need ? yes++ : no++;
      }
    }
    assert.ok(yes > SEEDS && no > SEEDS, `${s.id}: a good mix of yes (${yes}) and no (${no})`);
  }
  assert.equal(tradeWhy({ op: "add", a: 47, b: 38, places: 2 }).need, true);
  assert.equal(tradeWhy({ op: "add", a: 23, b: 14, places: 2 }).need, false);
  assert.equal(tradeWhy({ op: "sub", a: 52, b: 17, places: 2 }).need, true);
  assert.equal(tradeWhy({ op: "sub", a: 58, b: 17, places: 2 }).need, false);
  assert.match(tradeWhy({ op: "add", a: 47, b: 38, places: 2 }).text, /15 ones/);
});

test("missing-digit puzzles have exactly one answer, and it is the true one", () => {
  for (const s of play.filter((x) => x.kind === "missing" || x.kind === "review")) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed).filter((x) => x.type === "missing")) {
        const sols = missingSolutions(it);
        assert.equal(sols.length, 1, `${s.id} seed ${seed}: ${JSON.stringify(it.rows)} ${JSON.stringify(it.blanks)}`);
        const truth = it.blanks.map((b) => digits(it.rows[b.row], it.lens[b.row])[b.pos]);
        assert.deepEqual(sols[0], truth);
        assert.equal(it.op === "add" ? it.rows.a + it.rows.b : it.rows.a - it.rows.b, it.rows.c);
        assert.equal(new Set(it.blanks.map((b) => b.pos)).size, it.blanks.length, "blanks are in different columns");
        assert.ok(it.blanks.length >= 1 && it.blanks.length <= 2);
      }
    }
  }
  // the classic: 4_ + _8 = 73 has one answer (45 + 28)
  const it = { op: "add", rows: { a: 45, b: 28, c: 73 }, lens: { a: 2, b: 2, c: 2 }, blanks: [{ row: "a", pos: 0 }, { row: "b", pos: 1 }] };
  assert.deepEqual(missingSolutions(it), [[5, 2]]);
  // two blanks in the same column would not do
  const bad = { op: "add", rows: { a: 45, b: 28, c: 73 }, lens: { a: 2, b: 2, c: 2 }, blanks: [{ row: "a", pos: 0 }, { row: "b", pos: 0 }] };
  assert.ok(missingSolutions(bad).length > 1);
});

test("grade 1 missing digits stay 1st grade size: adding a one-digit number, one box", () => {
  for (const s of play.filter((x) => x.world === 1 && (x.kind === "missing" || x.kind === "review"))) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed).filter((x) => x.type === "missing")) {
        assert.equal(it.op, "add", `${s.id} seed ${seed}`);
        assert.ok(it.rows.b < 10, `${s.id} seed ${seed}: ${JSON.stringify(it.rows)}`);
        assert.equal(it.blanks.length, 1);
      }
    }
  }
});

test("grade 1 add three stays 1st grade size: one-digit numbers (and at most one two-digit one), one trade", () => {
  for (const s of play.filter((x) => x.world === 1 && (x.kind === "add3" || x.kind === "review"))) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed).filter((x) => x.type === "add3")) {
        assert.ok(it.nums.filter((n) => n >= 10).length <= 1, `${s.id} seed ${seed}: ${it.nums}`);
        assert.ok(it.nums.reduce((a, b) => a + b, 0) < 100);
      }
    }
  }
});

test("check-with-the-opposite problems: the mat sum is the opposite, and wrong claims are the classic slip", () => {
  let wrong = 0, right = 0;
  for (const s of play.filter((x) => x.kind === "check")) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed)) {
        const c = it.check;
        assert.ok(c, `${s.id}`);
        assert.equal(it.op, c.op === "add" ? "sub" : "add");
        assert.equal(it.a, c.claim);
        assert.equal(it.b, c.b);
        assert.equal(c.truth, c.op === "add" ? c.a + c.b : c.a - c.b);
        assert.equal(c.right, c.claim === c.truth);
        const back = it.op === "sub" ? it.a - it.b : it.a + it.b;
        assert.equal(back === c.a, c.right, `${s.id}: ${c.a} ${c.op} ${c.b} = ${c.claim}`);
        c.right ? right++ : wrong++;
      }
    }
  }
  assert.ok(right > 200 && wrong > 200, `both kinds appear (${right}/${wrong})`);
});

test("decimals are lined up: stored in hundredths, shown with the point in the same place", () => {
  assert.equal(fmtNum(475, 2, true), "$4.75");
  assert.equal(fmtNum(68, 2), "0.68");
  assert.equal(fmtNum(500, 2), "5.00");
  assert.equal(fmtNum(50003), "50,003");
  assert.equal(fmtNum(2476), "2476");
  assert.equal(fmtNum(1234567 % 1000000), "234,567");
  for (const s of play.filter((x) => x.world === 5 && ["add", "sub", "mix", "need", "word", "review"].includes(x.kind))) {
    for (let seed = 1; seed <= 100; seed++) {
      for (const p of makeStage(s, seed).filter((x) => x.dec && x.type !== "align")) {
        const a = fmtProb(p, p.a), b = fmtProb(p, p.b);
        assert.equal(a.indexOf(".") - a.length, b.indexOf(".") - b.length, `${a} and ${b} have 2 places after the point`);
        assert.match(a, /^\$?\d+\.\d\d$/);
        assert.equal(placesFor(p)[2].name, "ones");
        assert.equal(placesFor(p)[1].name, "tenths");
        // 10 hundredths make 1 tenth: the plan is just the ordinary column plan
        assert.equal(plan(p).answer, answerOf(p));
      }
    }
  }
  const ex = exampleFor(STAGES.find((s) => s.id === "5-add"));
  assert.equal(`${fmtProb(ex, ex.a)} + ${fmtProb(ex, ex.b)}`, "$4.75 + $2.68");
  const z = zeroExampleFor(STAGES.find((s) => s.id === "5-sub"));
  assert.equal(`${fmtProb(z, z.a)} − ${fmtProb(z, z.b)}`, "$5.00 − $2.35");
  assert.ok(crossesZero(z));
});

test('"line up the point" layouts: the right one has the points in a line, the others do not', () => {
  for (const [a, b] of [["3.5", "12.25"], ["7", "0.25"], ["14.5", "3.75"], ["8.25", "6"]]) {
    const [points, right, left] = alignLayouts(a, b);
    assert.equal(points.ok, true);
    assert.equal(pointCol(points.lines[0]), pointCol(points.lines[1]), `${a} ${b}: lined up`);
    assert.equal(points.lines[0].text.length, points.lines[1].text.length);
    const decimals = (l) => l.text.length - 1 - l.text.indexOf(".");
    assert.equal(decimals(points.lines[0]), decimals(points.lines[1]), "same places after the point (zeros fill in)");
    assert.equal(Number(points.lines[0].text), Number(a));
    assert.equal(Number(points.lines[1].text), Number(b));
    assert.ok(points.lines.some((l) => l.pad > 0), "something was padded");
    for (const o of [right, left]) assert.equal(o.ok, false);
  }
  for (const s of play.filter((x) => x.kind === "align")) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const it of makeStage(s, seed)) {
        const [points, right, left] = alignLayouts(it.a, it.b, it.op);
        assert.equal(pointCol(points.lines[0]), pointCol(points.lines[1]));
        assert.notEqual(pointCol(right.lines[0]), pointCol(right.lines[1]), `${it.a} ${it.b} right-aligned is a wrong choice`);
        assert.notEqual(pointCol(left.lines[0]), pointCol(left.lines[1]), `${it.a} ${it.b} left-aligned is a wrong choice`);
        assert.deepEqual([...it.order].sort(), [0, 1, 2]);
        if (it.op === "sub") assert.ok(Number(it.a) > Number(it.b));
      }
    }
  }
});

test("word problems are read aloud with their numbers (money says dollars and cents)", () => {
  for (const s of play.filter((x) => x.kind === "word")) {
    for (let seed = 1; seed <= 100; seed++) {
      for (const p of makeStage(s, seed)) {
        const said = spoken(p.story.text);
        assert.ok(said.length > 20 && !/[<>$]|undefined|NaN/.test(said), said);
        const digitsInSaid = said.match(/\d+/g) ?? [];
        assert.ok(digitsInSaid.length >= 2, `numbers are in the spoken story: ${said}`);
        assert.ok(/\?$/.test(p.story.text), "ends with a question");
        assert.ok(p.story.cue.length > 10);
        if (p.dec) assert.match(said, /dollars?/);
      }
    }
  }
  assert.equal(spoken("$4.75 + $2.68"), "4 dollars and 75 cents plus 2 dollars and 68 cents");
  assert.equal(spoken("$5.00"), "5 dollars");
  assert.equal(spoken("50,003 − 18,476"), "50003 minus 18476");
  assert.equal(spoken("4.75"), "4 point 7 5");
  assert.equal(spoken("27 + 15 = ?"), "27 plus 15 equals what?");
  const sub = storyFor({ op: "sub", a: 5003, b: 1847, places: 4 }, () => 0);
  assert.match(sub.text, /5003/);
  assert.match(sub.cue, /take away/);
});

test("big numbers: 5 and 6 digits, regrouping across several zeros", () => {
  const w4 = STAGES.filter((s) => s.world === 4 && ["add", "sub", "mix", "zeros"].includes(s.kind));
  const seen = new Set();
  for (const s of w4) {
    for (let seed = 1; seed <= 100; seed++) makeStage(s, seed).forEach((p) => { seen.add(p.places); assert.ok(p.places === 5 || p.places === 6); });
  }
  assert.deepEqual([...seen].sort(), [5, 6]);
  let long = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    for (const p of makeStage(STAGES.find((s) => s.id === "4-zeros"), seed)) {
      assert.equal(p.op, "sub");
      const zeros = digits(p.a, p.places).filter((d) => d === 0).length;
      assert.ok(zeros >= 1);
      if (plan(p).cols.some((c) => c.chain.length >= 3)) long++;
    }
  }
  assert.ok(long > SEEDS, "several zeros in a row happen");
  const z = zeroSub(5, 3, seeded(7));
  assert.equal(digits(z.a, 5).filter((d) => d === 0).length, 3);
  assert.ok(crossesZero({ op: "sub", a: z.a, b: z.b, places: 5 }));
  // the example from the plan: 50,003 − 18,476
  const p = plan({ op: "sub", a: 50003, b: 18476, places: 5 });
  assert.equal(p.answer, 31527);
  assert.deepEqual(p.cols[0].chain, [4, 3, 2, 1]);
  assert.equal(placesFor({ places: 6 })[5].name, "hundred-thousands");
});

test("adding three numbers: the carry can be 2", () => {
  const pl = addNPlan([27, 15, 38], 2);
  assert.deepEqual(pl.cols.map((c) => c.sum), [20, 8]);
  assert.deepEqual(pl.cols.map((c) => c.carryOut), [2, 0]);
  let two = 0;
  for (const s of play.filter((x) => x.kind === "add3")) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      makeStage(s, seed).forEach((it, i) => {
        assert.equal(it.nums.length, 3);
        if (addNPlan(it.nums, it.places).cols.some((c) => c.carryOut >= 2)) two++;
        if (i >= 5) assert.ok(addNPlan(it.nums, it.places).cols.some((c) => c.carryOut >= 2) || it.places === 2, `${s.id} #${i}`);
      });
    }
  }
  assert.ok(two > SEEDS);
});

test("meet-trading tasks are consistent: counts add up, answers are among the choices", () => {
  for (const s of STAGES.filter((x) => x.kind === "meet")) {
    const tasks = meetTasks(s);
    assert.equal(countOf(s), tasks.length);
    assert.ok(tasks.some((t) => t.kind === "bundle") && tasks.some((t) => t.kind === "break") && tasks.some((t) => t.kind === "decide"), s.id);
    const PL = placesFor(s);
    for (const t of tasks) {
      assert.ok(PL[t.lane + 1], `${s.id}: lane ${t.lane + 1} exists`);
      if (t.kind === "bundle") {
        assert.ok(t.low >= 10);
        assert.deepEqual(t.after, { low: t.low - 10, high: t.high + 1 });
        assert.equal(t.answer, t.after.high);
        assert.ok(t.choices.includes(t.answer));
      } else if (t.kind === "break") {
        assert.ok(t.high >= 1);
        assert.deepEqual(t.after, { low: t.low + 10, high: t.high - 1 });
        assert.equal(t.answer, t.after.low);
        assert.ok(t.choices.includes(t.answer));
      } else assert.equal(t.yes, t.low >= 10);
      if (t.choices) assert.equal(new Set(t.choices).size, t.choices.length);
    }
  }
  assert.equal(STAGES.find((s) => s.id === "5-meet").dec, 2);
  assert.equal(placesFor(STAGES.find((s) => s.id === "5-meet"))[0].name, "hundredths");
});

test("reviews cover several kinds, and every world has a review list of 8", () => {
  for (const n of [1, 2, 3, 4, 5]) {
    assert.equal(REVIEW_KINDS[n].length, PROBLEMS_PER_STAGE);
    assert.ok(new Set(REVIEW_KINDS[n]).size >= 5);
  }
  const items = makeStage(STAGES.find((s) => s.id === "2-review"), 9);
  assert.ok(new Set(items.map((i) => i.type)).size >= 4);
});

test("every stage has a complete 'How it works' card, with nothing undefined", () => {
  for (const s of STAGES) {
    const c = introFor(s);
    for (const k of ["title", "rule", "voice", "exampleHtml", "emoji"]) {
      assert.ok(c[k], `${s.id}: missing ${k}`);
      assert.doesNotMatch(String(c[k]), /undefined|NaN|\[object/, `${s.id}: ${k}`);
    }
    assert.doesNotMatch(c.voice, /[<>$]/, `${s.id}: the voice has no markup`);
  }
  assert.match(introFor(STAGES.find((s) => s.id === "5-add")).exampleHtml.replace(/<[^>]+>/g, ""), /\$4\.75 \+ \$2\.68/);
  assert.match(introFor(STAGES.find((s) => s.id === "4-sub")).exampleHtml.replace(/<[^>]+>/g, ""), /63,482 − 21,759/);
  assert.match(introFor(STAGES.find((s) => s.id === "4-zeros")).exampleHtml.replace(/<[^>]+>/g, ""), /50,003 − 18,476/);
});

test("Today's Lesson: complete, in order, with the old ids, and about lines for the hub search", () => {
  const all = [];
  for (const g of ["1", "2", "3", "4", "5"]) all.push(...stagesFor(g).map((s) => ({ ...s, g })));
  // the kit's grade table maps 5 to Regroup's world 5 only once kit/today.js has the entry (see the report)
  const g5 = stagesFor("5");
  if (g5.length) assert.ok(g5.every((s) => /^5-/.test(s.id)));
  for (const g of ["1", "2", "3", "4"]) {
    const ids = stagesFor(g).map((s) => s.id);
    const own = STAGES.filter((s) => s.world === Number(g)).map((s) => s.id);
    assert.deepEqual(ids.slice(0, own.length), own, `grade ${g}: own stages first, in order`);
    assert.deepEqual(ids.slice(own.length), estForGrade(g).map((l) => l.id), `grade ${g}: estimation after`);
    for (const s of stagesFor(g)) assert.match(s.id, /^[\w-]+$/);
    assert.equal(new Set(ids).size, ids.length);
  }
  for (const id of ["1-add", "1-sub", "1-mix", "2-add", "2-sub", "2-mix", "3-add", "3-sub", "3-mix"]) {
    assert.ok(all.some((s) => s.id === id), `${id} is still offered`);
  }
  for (const s of all.filter((x) => !x.id.startsWith("est-"))) assert.ok(s.title && s.about, `${s.id} has a title and an about line`);
  assert.ok(stagesFor("2").some((s) => s.id === "est-round-10"));
  assert.ok(stagesFor("4").some((s) => s.id === "4-add") && stagesFor("4").some((s) => s.id === "est-any"));
  assert.deepEqual(stagesFor("PreK"), []);
  assert.equal(isDone({ levels: { "4-add": { done: 1, stars: 2 } } }, "4-add"), true);
  assert.equal(isDone({ levels: { "4-add": { done: 0, stars: 0 } } }, "4-add"), false);
});

test("Today's Lesson: every Meet stage is flagged intro and comes before the stages it introduces", () => {
  for (const g of ["1", "2", "3", "4"]) {
    const list = stagesFor(g);
    const m = list.find((s) => /-meet$/.test(s.id));
    assert.equal(m.intro, true);
    assert.equal(list.indexOf(m), 0, `grade ${g}: Meet first`);
    assert.ok(list.filter((s) => s.intro).every((s) => /meet|est-round-10/i.test(s.id)));
  }
  assert.equal(stagesFor("2").find((s) => s.id === "est-round-10").intro, true);
  assert.ok(!stagesFor("2").find((s) => s.id === "2-add").intro);
});

test("makeItem alone never hangs, whatever the kind", () => {
  const rand = seeded(11);
  for (const s of STAGES.filter((x) => x.kind !== "meet" && x.kind !== "review")) {
    for (let i = 0; i < 8; i++) assert.ok(makeItem(s.kind, s, i, rand, i % 2));
  }
});
