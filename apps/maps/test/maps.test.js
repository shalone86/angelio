import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GRADES, LEVELS, PER_LEVEL, levelById, makeLevel, starsFor, stepPos, checkMirrorGrid, chanceWord, chanceOf } from "../public/js/maps.js";
import { shapeSvg, linesSvg, angleSvg, compassSvg, coordPlaneSvg, volumeSvg, pathOverlaySvg, chanceVisual, barGraphSvg, tallyHtml } from "../public/js/maps-svg.js";
import { stagesFor } from "../public/js/today.js";
import { DEMO_IDS } from "../public/js/watch.js";

test("levels: 29 unique levels across Grades K–5, clean metadata & Watch How coverage", () => {
  assert.equal(LEVELS.length, 29);
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
  for (const l of LEVELS) {
    assert.ok(GRADES.some((g) => g.n === l.grade), l.id);
    assert.ok(l.title && l.emoji && l.teach && l.say && l.example, l.id);
    assert.equal(levelById(l.id), l);
    assert.equal(typeof l.gen, "function", l.id);
    assert.ok(DEMO_IDS.includes(l.id), `missing animated Watch How demo for ${l.id}`);
    if (l.id.endsWith("-intro")) {
      assert.ok(Array.isArray(l.introCards) && l.introCards.length >= 4, `${l.id}: introCards`);
    }
  }
});

test("200 seeded rounds per level: exact count, unambiguous answers, wording & SVG invariants", () => {
  for (const l of LEVELS) {
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeLevel(l, seed);
      assert.equal(qs.length, PER_LEVEL, `${l.id} seed=${seed}`);

      if (l.id === "g2-mirror-grid") {
        assert.equal(new Set(qs.map((q) => q.say)).size, PER_LEVEL, `g2-mirror-grid varied voice lines seed=${seed}`);
      }

      for (const q of qs) {
        assert.ok(q.prompt && q.say && q.hint && q.why, `${l.id}: missing prompt/say/hint/why`);
        assert.ok(!/undefined|NaN/.test(q.prompt + q.say + q.hint + q.why), `${l.id}: bad string`);

        if (l.id === "k1-position" && q.type === "tap-cell") {
          assert.ok(!/^Find the (?!picture)/i.test(q.say), `k1-position confusing Find the anchor phrasing: ${q.say}`);
        }
        if (l.id === "k1-symmetry-yesno") {
          assert.deepEqual(q.choices, ["Match ✓", "No match ✗"]);
          assert.match(q.why, /symmetry/i);
        }
        if (l.id === "g2-compass" && q.type === "choose") {
          assert.ok(q.prompt.includes(" is ___ of the "), `g2-compass unclear phrasing: ${q.prompt}`);
        }
        if (l.id === "g2-map-key" && q.pathLine) {
          assert.deepEqual(q.anchor, q.pathLine[0], "g2-map-key path questions must mark starting square anchor");
          const overlay = pathOverlaySvg({ rows: q.rows, cols: q.cols, pathLine: q.pathLine });
          assert.ok(overlay.includes("<polyline"), "pathOverlaySvg renders polyline");
          const ptsMatch = /points="([^"]+)"/.exec(overlay)?.[1] ?? "";
          const ptsList = ptsMatch.trim().split(/\s+/);
          const [r0, c0] = q.pathLine[0];
          const startCenter = `${c0 * 100 + 50},${r0 * 100 + 50}`;
          assert.ok(!ptsList.includes(startCenter), `dashed line must NOT include starting square center (${startCenter})`);
          const [x0, y0] = ptsList[0].split(",").map(Number);
          assert.ok(
            x0 < c0 * 100 || x0 > (c0 + 1) * 100 || y0 < r0 * 100 || y0 > (r0 + 1) * 100,
            `dashed line start (${x0},${y0}) must lie outside start square [${c0 * 100}..${(c0 + 1) * 100}, ${r0 * 100}..${(r0 + 1) * 100}]`,
          );
        }

        if (q.type === "choose") {
          assert.ok(q.choices.length >= 2 && q.choices.length <= 4, `${l.id}: choice count`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${l.id}: duplicate choices ${q.choices}`);
          assert.ok(q.choices.includes(q.answer), `${l.id}: answer missing ${q.answer}`);
          if (q.shape) {
            const svg = shapeSvg(q.shape, { showDecor: q.showDecor, fold: q.fold, showSym: Boolean(q.revealSymAfter) });
            assert.ok(svg.includes("<svg"), `${l.id}: shapeSvg`);
          }
          if (q.lineKind) assert.ok(linesSvg(q.lineKind).includes("<svg"), `${l.id}: linesSvg`);
          if (q.angle) {
            if (!q.angle.protractor && !q.angle.split) {
              assert.ok(q.angle.deg === 90 || q.angle.deg <= 65 || q.angle.deg >= 115, `${l.id}: borderline angle ${q.angle.deg}`);
            }
            if (q.angle.split) {
              const miss = q.angle.split.total - q.angle.split.known;
              assert.equal(q.answer, `${miss}°`);
            }
            assert.ok(angleSvg(q.angle).includes("<svg"), `${l.id}: angleSvg`);
          }
          if (q.coordRead) {
            const [cx, cy] = q.coordRead.point;
            assert.notEqual(cx, cy, `${l.id}: x must not equal y`);
            assert.ok(q.choices.includes(`(${cy}, ${cx})`), `${l.id}: swap distractor missing`);
            assert.ok(coordPlaneSvg({ points: [{ x: cx, y: cy, label: q.coordRead.label }] }).includes("<svg"));
          }
          if (q.chance) assert.ok(chanceVisual(q.chance).includes("<svg"), `${l.id}: chance picture`);
          if (q.volume) {
            const h = q.volume.heights;
            assert.ok(volumeSvg(h, { dims: q.volume.dims }).includes("<svg"));
            if (!q.volume.dims) {
              // Strictly monotonic columns toward front-bottom-right so no cubes are hidden
              for (let r = 0; r < h.length; r++) {
                for (let c = 0; c < h[r].length; c++) {
                  if (r + 1 < h.length) assert.ok(h[r][c] >= h[r + 1][c], `${l.id}: hidden cube row`);
                  if (c + 1 < h[r].length) assert.ok(h[r][c] >= h[r][c + 1], `${l.id}: hidden cube col`);
                }
              }
            }
          }
        } else if (q.type === "intro-match") {
          assert.ok(q.askType === "visual" || q.askType === "name");
          // 2 choices are fine when every other name is also true of the shape (e.g. a square: see namesClash)
          assert.ok(q.choices.length === 3 || q.choices.length === 2, `${l.id}: 2-3 choices`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${l.id}: duplicate choices`);
          assert.ok(q.choices.includes(q.answer), `${l.id}: answer missing`);
          for (const c of q.choices) {
            const spec = q.choiceSpecs[c];
            assert.ok(spec, `${l.id}: missing choiceSpec ${c}`);
            if (spec.shape) assert.ok(shapeSvg(spec.shape, { showDecor: Boolean(spec.showDecor) }).includes("<svg"));
            if (spec.lineKind) assert.ok(linesSvg(spec.lineKind).includes("<svg"));
            if (spec.angle) assert.ok(angleSvg(spec.angle).includes("<svg"));
            if (spec.coord) assert.ok(coordPlaneSvg(spec.coord).includes("<svg"));
            if (spec.vol) assert.ok(volumeSvg(spec.vol.heights, { dims: spec.vol.dims }).includes("<svg"));
            if (spec.chance) assert.ok(chanceVisual(spec.chance).includes("<svg"));
          }
        } else if (q.type === "spin-experiment") {
          assert.equal(q.outcomes.length, q.spins);
          assert.ok(chanceVisual(q.chance).includes("<svg") && tallyHtml(q.tallies, q.order).includes("tally-row"));
        } else if (q.type === "tap-cell") {
          assert.ok(q.target[0] >= 0 && q.target[0] < q.rows);
          assert.ok(q.target[1] >= 0 && q.target[1] < q.cols);
        } else if (q.type === "walk-grid") {
          assert.ok(q.start[0] >= 0 && q.start[0] < q.rows && q.start[1] >= 0 && q.start[1] < q.cols);
          assert.ok(q.target[0] >= 0 && q.target[0] < q.rows && q.target[1] >= 0 && q.target[1] < q.cols);
          assert.ok(q.start[0] !== q.target[0] || q.start[1] !== q.target[1]);
        } else if (q.type === "mirror-grid") {
          assert.ok(q.leftCells.length >= 3);
          for (const [r, c] of q.leftCells) {
            assert.ok(r >= 0 && r < q.rows && c >= 0 && c < q.cols / 2);
          }
          const exactRight = q.leftCells.map(([r, c]) => `${r},${q.cols - 1 - c}`);
          assert.equal(checkMirrorGrid(exactRight, q.leftCells, q.cols).ok, true);
        } else if (q.type === "plot-point") {
          assert.ok(q.target[0] >= 0 && q.target[0] <= 6 && q.target[1] >= 0 && q.target[1] <= 6);
        } else if (q.type === "build-volume") {
          assert.equal(q.l * q.w, q.perLayer);
          assert.equal(q.perLayer * q.targetLayers, q.targetVolume);
          assert.ok(q.targetLayers >= 2 && q.targetLayers <= 4);
        } else {
          assert.fail(`Unknown question type: ${q.type}`);
        }
      }
    }
  }
  assert.ok(compassSvg().includes("<svg"));
});

test("stepPos and checkMirrorGrid helpers behave cleanly", () => {
  assert.deepEqual(stepPos([0, 0], "up", 4, 4), [0, 0]);
  assert.deepEqual(stepPos([0, 0], "right", 4, 4), [0, 1]);
  assert.deepEqual(stepPos([2, 2], "N", 5, 5), [1, 2]);
  assert.deepEqual(stepPos([2, 2], "W", 5, 5), [2, 1]);

  const left = [[0, 2], [1, 0]];
  const badCheck = checkMirrorGrid(["0,3", "0,5"], left, 6);
  assert.equal(badCheck.ok, false);
  assert.deepEqual(badCheck.keep, ["0,3"]);
  assert.deepEqual(badCheck.wrong, ["0,5"]);
  assert.deepEqual(badCheck.missing, ["1,5"]);
});

test("sw.js ASSETS all exist on disk and starsFor behaves cleanly", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  const block = /const ASSETS = \[([^\]]+)\]/s.exec(sw)?.[1] ?? "";
  const list = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(list.length >= 20, "ASSETS list populated");
  const pub = new URL("../public/", import.meta.url).pathname;
  for (const rel of list) {
    const target = rel === "./" ? "index.html" : rel;
    assert.ok(fs.existsSync(path.join(pub, target)), `missing sw asset: ${rel}`);
  }
  assert.equal(starsFor(0), 3);
  assert.equal(starsFor(1), 2);
  assert.equal(starsFor(3), 2);
  assert.equal(starsFor(4), 1);
});

test("new Meet intros sit right before the levels they introduce", () => {
  const ids = LEVELS.map((l) => l.id);
  for (const [intro, next] of [["g4-coord-intro", "g4-coord-read"], ["g5-volume-intro", "g5-volume"], ["g3-symmetry-intro", "g3-symmetry-lines"]]) {
    assert.equal(ids.indexOf(intro) + 1, ids.indexOf(next), `${intro} must come right before ${next}`);
    const l = levelById(intro), n = levelById(next);
    assert.equal(l.grade, n.grade); assert.equal(l.level, n.level);
    assert.ok(l.introCards.length >= 4);
    assert.ok(DEMO_IDS.includes(intro));
  }
});

test("new intros: 100 seeds of valid questions, with the teaching order we promised", () => {
  for (const id of ["g4-coord-intro", "g5-volume-intro", "g3-symmetry-intro"]) {
    const l = levelById(id);
    for (let seed = 1; seed <= 100; seed++) {
      const qs = makeLevel(l, seed);
      assert.equal(qs.length, PER_LEVEL, `${id} ${seed}`);
      for (const q of qs) {
        assert.ok(q.prompt && q.say && q.hint && q.why, id);
        if (q.type === "choose" || q.type === "intro-match") {
          assert.equal(new Set(q.choices).size, q.choices.length, `${id}: duplicate choices`);
          assert.ok(q.choices.includes(q.answer), `${id}: answer not in choices`);
        }
      }
      if (id === "g4-coord-intro") {
        const reads = qs.filter((q) => q.coordRead);
        assert.equal(reads.length, 2);
        for (const q of reads) {
          const [x, y] = q.coordRead.point;
          assert.ok(q.choices.includes(`(${y}, ${x})`), "swapped-pair trap");
        }
        assert.ok(qs.some((q) => q.type === "plot-point"));
      }
    }
  }
});

test("g5-volume eases in: plain boxes, then building, then stepped stacks last", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const qs = makeLevel(levelById("g5-volume"), seed);
    assert.ok(qs[0].volume?.dims && qs[1].volume?.dims, "first two are plain boxes");
    assert.equal(qs[2].type, "build-volume"); assert.equal(qs[3].type, "build-volume");
    assert.ok(qs[4].volume && !qs[4].volume.dims && qs[5].volume && !qs[5].volume.dims, "stepped stacks last");
  }
});

test("g3-symmetry-lines holds pentagon/hexagon to the last question", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const qs = makeLevel(levelById("g3-symmetry-lines"), seed);
    qs.slice(0, 5).forEach((q) => assert.ok(!["pentagon", "hexagon"].includes(q.shape?.kind), `early hard shape seed=${seed}`));
    assert.ok(["pentagon", "hexagon"].includes(qs[5].shape?.kind));
    assert.ok(qs.some((q) => q.shape?.kind === "parallelogram"), "0-line shape always taught");
  }
});

test("inserted levels keep old progress: ids unchanged and nothing is locked", () => {
  const OLD = ["k1-position", "k1-step-path", "k1-sides-corners", "k1-symmetry-yesno", "k1-find-landmark", "g2-grid-address", "g2-compass", "g2-map-key",
    "g2-polygons-intro", "g2-polygons", "g2-mirror-grid", "g3-lines-intro", "g3-lines", "g3-angles-intro", "g3-angles", "g3-quadrilaterals-intro",
    "g3-quadrilaterals", "g3-symmetry-lines", "g4-coord-read", "g4-coord-plot", "g4-angles-intro", "g4-measure-angles", "g5-volume"];
  for (const id of OLD) assert.ok(levelById(id), `old level id still exists: ${id}`);
  // Progress is stored by level id and every level is open: no code gates on "previous level done".
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(!/locked|unlock|isOpen/i.test(app), "no level locking in app.js");
});

// ───────── Chance ─────────

const CHANCE_IDS = ["g2-chance-intro", "g3-chance-compare", "g4-chance-fraction"];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const reduce = (n, d) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
const sayHasFraction = (s) => /\d\s*\/\s*\d/.test(s);

test("chanceWord: 0 impossible, all certain, exactly half equally likely, less than half unlikely, more than half likely", () => {
  assert.equal(chanceWord(0, 8), "impossible");
  assert.equal(chanceWord(8, 8), "certain");
  assert.equal(chanceWord(4, 8), "equally likely");
  assert.equal(chanceWord(1, 10), "unlikely");
  assert.equal(chanceWord(4, 9), "unlikely");
  assert.equal(chanceWord(5, 9), "likely");
  assert.equal(chanceWord(9, 10), "likely");
});

test("chance stages sit in their grades, after the old ones, with intro cards and demos", () => {
  const ids = LEVELS.map((l) => l.id);
  for (const [id, grade] of [["g2-chance-intro", 2], ["g3-chance-compare", 3], ["g4-chance-fraction", 4]]) {
    const l = levelById(id);
    assert.equal(l.grade, grade); assert.equal(l.level, 3);
    assert.ok(DEMO_IDS.includes(id));
  }
  assert.ok(levelById("g2-chance-intro").introCards.length >= 4);
  assert.ok(ids.indexOf("g2-chance-intro") > ids.indexOf("g2-mirror-grid"));
  assert.ok(ids.indexOf("g3-chance-compare") > ids.indexOf("g3-symmetry-lines"));
  assert.ok(ids.indexOf("g4-chance-fraction") > ids.indexOf("g5-volume"));
});

test("chance: 200 seeds, every bag/spinner is labelled right, choices unique, one right answer, nothing read as 3/8", () => {
  for (const id of CHANCE_IDS) {
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeLevel(levelById(id), seed);
      assert.equal(qs.length, PER_LEVEL);
      for (const q of qs) {
        assert.ok(!sayHasFraction(q.say + q.hint + q.why), `${id}: a fraction would be read badly: ${q.say} ${q.hint} ${q.why}`);
        if (q.type === "spin-experiment") continue;
        assert.equal(new Set(q.choices).size, q.choices.length, `${id}: duplicate choices`);
        assert.equal(q.choices.filter((c) => c === q.answer).length, 1, `${id}: exactly one right answer`);
        if (q.type === "intro-match") continue;
        assert.ok(q.hearChoices, `${id}: choices can be heard`);
        for (const c of q.choices) {
          if (q.choiceSay) assert.ok(q.choiceSay[c] && !sayHasFraction(q.choiceSay[c]), `${id}: spoken form of ${c}`);
        }
        // Likelihood words follow the one rule, recomputed from the picture itself.
        if (id === "g2-chance-intro" && q.chanceColor) {
          const { fav, total } = chanceOf(q.chance, q.chanceColor);
          assert.equal(q.answer.toLowerCase(), chanceWord(fav, total), `${id}: ${q.prompt}`);
          assert.ok(total <= 12);
        }
        if (id === "g2-chance-intro" && q.chance.coin) assert.equal(q.answer, "Equally likely");
        if (id === "g2-chance-intro" && q.chanceColor) {
          const w = chanceWord(...Object.values(chanceOf(q.chance, q.chanceColor)));
          // never offer a neighbour word that is also loosely true
          if (w === "impossible") assert.ok(!q.choices.includes("Unlikely"));
          if (w === "certain") assert.ok(!q.choices.includes("Likely"));
        }
      }
    }
  }
});

test("chance intro cards: every card's picture matches its word", () => {
  const cards = levelById("g2-chance-intro").introCards;
  const want = { impossible: "impossible", unlikely: "unlikely", likely: "likely", certain: "certain", equal: "equally likely" };
  for (const c of cards) {
    assert.equal(c.chance.line, c.id);
    if (c.chance.coin) { assert.equal(c.id, "equal"); continue; }
    const color = c.id === "impossible" ? "red" : c.id === "unlikely" ? "red" : c.id === "likely" ? "red" : "green";
    const { fav, total } = chanceOf(c.chance, color);
    assert.equal(chanceWord(fav, total), want[c.id], c.id);
  }
});

test("g3 compare: the winner always has the bigger share, never a tie; experiment tallies add up", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const qs = makeLevel(levelById("g3-chance-compare"), seed);
    qs.slice(0, 3).forEach((q) => {
      const [a, b] = q.chance.pair.map((p) => chanceOf(p, q.chanceColor));
      assert.notEqual(a.fav / a.total, b.fav / b.total, "no ties");
      assert.equal(a.total, b.total);
      const win = a.fav > b.fav ? 0 : 1;
      assert.equal(q.answer, q.choices.find((c) => c === q.answer));
      assert.ok(q.answer.endsWith(["A", "B"][win]) || (q.answer === ["The spinner", "The bag"][win]), `${q.answer} for ${a.fav} vs ${b.fav}`);
    });
    const ex = qs[3];
    assert.equal(ex.type, "spin-experiment");
    assert.equal(ex.outcomes.length, 20);
    assert.equal(Object.values(ex.tallies).reduce((x, y) => x + y, 0), 20, "tallies sum to the spins");
    const recount = {};
    for (const i of ex.outcomes) { assert.ok(i >= 0 && i < ex.sections.length); recount[ex.sections[i]] = (recount[ex.sections[i]] ?? 0) + 1; }
    for (const c of ex.order) assert.equal(recount[c] ?? 0, ex.tallies[c]);
    const vals = Object.values(ex.tallies).sort((x, y) => y - x);
    assert.ok(vals[0] > vals[1], "one clear winner for the graph question");
    const g = qs[4];
    assert.deepEqual(g.chance.graph.bars.map((b) => b.value), ex.order.map((c) => ex.tallies[c]));
    assert.equal(g.answer.toLowerCase(), ex.top);
    assert.ok(barGraphSvg(g.chance.graph).includes("<rect"));
    assert.equal(makeLevel(levelById("g3-chance-compare"), seed)[3].outcomes.join(), ex.outcomes.join(), "seeded: same seed, same spins");
  }
});

test("g4 fractions: answers are fav/total as counted, no wrong choice has the same value, best bag is truly best", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const qs = makeLevel(levelById("g4-chance-fraction"), seed);
    for (const q of qs) {
      if (q.fraction) {
        const { n, d } = q.fraction;
        assert.equal(q.answer, `${n}/${d}`, "answer is not reduced behind the kid's back");
        const keys = q.choices.map((c) => { const [x, y] = c.split("/").map(Number); return reduce(x, y); });
        assert.equal(new Set(keys).size, q.choices.length, `same-value choices: ${q.choices}`);
        if (q.chance.bag) {
          const total = Object.values(q.chance.bag.counts).reduce((x, y) => x + y, 0);
          assert.equal(total, d, "bottom number is the whole bag");
          assert.ok(Object.values(q.chance.bag.counts).includes(n), "top number is one colour's count");
        }
        if (q.chance.spinner) assert.equal(q.chance.spinner.sections.length, d);
      }
      if (q.bestOf) {
        const { gs, ts } = q.bestOf;
        const v = gs.map((g, i) => g / ts[i]);
        const best = v.indexOf(Math.max(...v));
        assert.equal(q.answer, `Bag ${"ABC"[best]}`);
        assert.equal(v.filter((x) => x === v[best]).length, 1, "a single best bag");
        q.chance.pair.forEach((p, i) => assert.equal(chanceOf(p, q.chanceColor).fav, gs[i]));
      }
    }
    const last = qs[5].bestOf.ts;
    assert.equal(new Set(last).size, 3, "grade 5 compare uses unlike totals");
    assert.equal(new Set(qs[4].bestOf.ts).size, 1, "grade 4 compare uses like totals");
  }
});

test("today.js offers the chance stages for the right grades and keeps the old ones", () => {
  const has = (g, id) => stagesFor(g).some((s) => s.id === id);
  assert.ok(has("2", "g2-chance-intro") && has("2", "g2-polygons"));
  assert.ok(has("3", "g3-chance-compare") && has("3", "g3-lines"));
  assert.ok(has("4", "g4-chance-fraction") && has("5", "g4-chance-fraction") && has("4", "g5-volume"));
  assert.ok(!has("K", "g2-chance-intro"));
});

test("2,000 seeds: shape-name wrong answers are never also true of the shown shape", async () => {
  const { namesClash } = await import("../public/js/maps.js");
  const kindName = { square: "Square", rectangle: "Rectangle", "rect-tall": "Rectangle", rhombus: "Rhombus", parallelogram: "Parallelogram", trapezoid: "Trapezoid" };
  for (const id of ["g3-quadrilaterals", "g2-polygons", "g3-quadrilaterals-intro", "g2-polygons-intro", "g3-symmetry-intro"]) {
    const level = levelById(id);
    for (let seed = 1; seed <= 2000; seed++) {
      for (const q of makeLevel(level, seed)) {
        assert.ok(q.choices.length >= 2 && q.choices.includes(q.answer), `${id} ${seed}`);
        for (const c of q.choices) if (c !== q.answer) assert.ok(!namesClash(c, q.answer), `${id} seed ${seed}: "${c}" is also true of ${q.answer}`);
        const shown = q.shape && kindName[q.shape.kind];
        if (shown && q.type === "choose") for (const c of q.choices) if (c !== q.answer) assert.ok(!namesClash(c, shown), `${id} seed ${seed}: ${c} vs shown ${shown}`);
      }
    }
  }
});

test("marble bags say 'one yellow marble' (singular) and 'nine green marbles'", () => {
  for (const id of ["g2-chance-intro", "g4-chance-fraction"]) {
    const l = levelById(id);
    if (!l) continue;
    for (let seed = 1; seed <= 500; seed++)
      for (const q of makeLevel(l, seed)) for (const f of [q.prompt, q.say]) {
        assert.doesNotMatch(String(f), /\bone \w+ marbles\b/, `${id} ${seed}: ${f}`);
        assert.doesNotMatch(String(f), /\bone \w+ and [^.]*marbles\./, `${id} ${seed}: ${f}`);
      }
  }
});
