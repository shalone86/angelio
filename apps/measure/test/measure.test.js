import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  PER_LEVEL, GRADES, LEVELS, levelById, makeLevel, starsFor,
  formatTime, addMinutes, formatMoney, moneyValue, checkMoney,
} from "../public/js/measure.js";
import {
  MONEY_META, fracLabel, compareLengthSvg, rulerSvg, clockSvg, coinSvg,
  moneyTraySvg, scaleSvg, pitcherSvg, chartSvg, calendarSvg, rectGridSvg,
  conversionCardSvg, unitPicSvg, numberLineSvg,
} from "../public/js/measure-svg.js";
import { plural, unitWord, wantsScratch } from "../public/js/measure.js";
import { COMPARE_GEOM } from "../public/js/measure-svg.js";
import { levelScenes, buildScene, sceneKey, evalStep, endOfStep, plainTarget, stepAnimMs, SCENE_TITLES } from "../public/js/scenes.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.resolve(HERE, "../public");

test("curriculum structure: 4 grade bands, 33 unique levels, 8 Montessori intros", () => {
  assert.equal(PER_LEVEL, 6);
  assert.equal(GRADES.length, 4);
  assert.equal(LEVELS.length, 33);

  const ids = LEVELS.map((l) => l.id);
  assert.equal(new Set(ids).size, 33, "every level has a unique id");
  for (const id of ids) {
    assert.equal(levelById(id)?.id, id);
    assert.ok(levelScenes(levelById(id)).length >= 1, `animated scene exists for ${id}`);
  }

  const intros = LEVELS.filter((l) => Array.isArray(l.introCards));
  assert.equal(intros.length, 8);
  for (const l of intros) {
    assert.ok(l.introCards.length >= 5, `${l.id} has >= 5 intro cards`);
    for (const c of l.introCards) {
      assert.ok(c.id && c.name && c.badge && c.clue && c.say, `${l.id}:${c.id} has intro card text`);
      assert.ok(c.coin || c.clock || c.ruler || c.pitcher || c.scale || c.convert || c.unitPic || c.rectGrid, `${l.id}:${c.id} has visual`);
    }
  }
});

test("all 33 levels × 200 seeds produce valid 6-question rounds without undefined/NaN", () => {
  const validTypes = new Set(["choose", "intro-match", "align-ruler", "set-clock", "build-money", "pour-jug", "plot-x"]);

  for (const lvl of LEVELS) {
    for (let seed = 1; seed <= 200; seed++) {
      const qs = makeLevel(lvl, seed);
      assert.equal(qs.length, PER_LEVEL, `${lvl.id} seed ${seed} returns 6 questions`);

      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        assert.ok(validTypes.has(q.type), `${lvl.id} seed ${seed} q${i} valid type ${q.type}`);
        assert.ok(q.prompt && q.say && q.hint && q.why, `${lvl.id} seed ${seed} q${i} text fields non-empty`);
        assert.ok(!/undefined|NaN/.test(`${q.prompt} ${q.say} ${q.hint} ${q.why}`), `${lvl.id} seed ${seed} q${i} clean text`);

        if (q.type === "choose" || q.type === "intro-match" || q.type === "align-ruler") {
          assert.ok(Array.isArray(q.choices) && q.choices.length >= 2, `${lvl.id} q${i} has choices`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${lvl.id} q${i} choices unique`);
          assert.ok(q.choices.includes(q.answer), `${lvl.id} q${i} answer in choices`);
        }

        if (q.type === "intro-match" && q.askType === "visual") {
          for (const c of q.choices) assert.ok(q.choiceSpecs?.[c], `${lvl.id} q${i} choiceSpec for ${c}`);
        }

        if (q.type === "align-ruler") {
          assert.ok(q.ruler && q.ruler.obj && Number.isInteger(q.ruler.startOffset), `${lvl.id} q${i} valid align-ruler`);
        }

        if (q.type === "set-clock") {
          assert.ok(q.stepMinutes > 0 && 60 % q.stepMinutes === 0, `${lvl.id} q${i} clean minute step`);
          assert.match(formatTime(q.targetHour, q.targetMinute), /^\d{1,2}:\d{2}$/);
        }

        if (q.type === "build-money") {
          assert.ok(q.targetCents > 0 && Array.isArray(q.denominations) && q.denominations.length >= 3);
          for (const d of q.denominations) assert.ok(MONEY_META[d], `known denomination ${d}`);
        }

        if (q.type === "pour-jug") {
          assert.ok(q.start >= 0 && q.start <= q.capacity);
          assert.ok(q.target >= 0 && q.target <= q.capacity);
          assert.notEqual(q.start, q.target);
          assert.equal(Math.abs((q.target - q.start) % q.step), 0, `${lvl.id} q${i} reachable pour target`);
        }

        if (q.type === "plot-x") {
          const [min, max] = q.chart.range;
          assert.ok(q.targetVal >= min && q.targetVal <= max, `${lvl.id} q${i} targetVal in range`);
          const steps = (q.targetVal - min) / q.chart.step;
          assert.ok(Math.abs(steps - Math.round(steps)) < 1e-6, `${lvl.id} q${i} targetVal on grid tick`);
        }
      }
    }
  }
});

test("time, money, fraction & star helpers behave accurately", () => {
  assert.equal(formatTime(12, 0), "12:00");
  assert.equal(formatTime(0, 5), "12:05");
  assert.equal(formatTime(3, 60), "4:00");
  assert.deepEqual(addMinutes(11, 45, 50), { hour: 12, minute: 35 });
  assert.deepEqual(addMinutes(12, 20, -30), { hour: 11, minute: 50 });

  assert.equal(formatMoney(45), "45¢");
  assert.equal(formatMoney(100), "$1.00");
  assert.equal(formatMoney(625), "$6.25");
  assert.equal(moneyValue({ quarter: 2, dime: 1, nickel: 1, penny: 2 }), 67);
  assert.deepEqual(checkMoney({ d1: 1, quarter: 1 }, 125), { ok: true, total: 125, diff: 0 });

  assert.equal(fracLabel(2.25), "2¼");
  assert.equal(fracLabel(0.375), "⅜");
  assert.equal(fracLabel(1.5), "1½");
  assert.equal(fracLabel(3), "3");

  assert.equal(starsFor(0), 3);
  assert.equal(starsFor(1), 2);
  assert.equal(starsFor(3), 2);
  assert.equal(starsFor(4), 1);
});

test("SVG renderers produce valid vector markup with zero NaN/undefined", () => {
  const svgs = [
    compareLengthSvg({ kind: "pencil", label: "Pencil", units: 6 }, { kind: "crayon", label: "Crayon", units: 3 }),
    compareLengthSvg({ label: "Blue", units: 4 }, { label: "Red", units: 2 }, { vertical: true }),
    rulerSvg({ unit: "in", max: 5, quarterTicks: true, obj: { kind: "key", units: 2.25 }, rulerOffset: 1, showZeroGuide: true, showAnswer: true }),
    clockSvg({ hour: 4, minute: 45, showMinuteRing: true }),
    coinSvg("quarter"),
    coinSvg("d5"),
    moneyTraySvg({ d5: 1, quarter: 2, dime: 1, penny: 3 }),
    scaleSvg({ left: { e: "🍉", label: "Melon" }, right: { e: "🍓", label: "Berry" }, tilt: -1 }),
    pitcherSvg({ capacity: 4, fill: 2, target: 3, unit: "cups" }),
    chartSvg({ kind: "tally", title: "Pets", rows: [{ label: "Dogs", count: 7 }] }),
    chartSvg({ kind: "picture", title: "Books", icon: "⭐", scale: 2, rows: [{ label: "Mia", value: 6 }] }),
    chartSvg({ kind: "bar", title: "Days", scale: 2, rows: [{ label: "June", value: 6 }, { label: "July", value: 10 }] }),
    chartSvg({ kind: "lineplot", title: "Leaves", unit: "in", range: [1, 3], step: 0.25, points: [1.5, 2.25], interactive: true }),
    calendarSvg({ month: "October", startDow: 2, days: 31, highlightDay: 10, markDays: [{ day: 10, emoji: "🎂" }] }),
    rectGridSvg({ rows: 3, cols: 4, unit: "ft", mode: "both" }),
    conversionCardSvg({ leftText: "1 ft", rightText: "12 in", sub: "3 ft = 36 in" }),
  ];

  for (const s of svgs) {
    assert.ok(s.startsWith("<svg ") && s.endsWith("</svg>"));
    assert.ok(!/NaN|undefined/.test(s), `unexpected NaN/undefined in SVG: ${s.slice(0, 140)}`);
  }
});

test("every mode a level asks has an animated scene that builds, evaluates and draws cleanly", () => {
  for (const lvl of LEVELS) {
    const found = new Set();
    for (let seed = 1; seed <= 60; seed++) for (const q of makeLevel(lvl, seed)) found.add(sceneKey(q));
    const scenes = levelScenes(lvl);
    for (const k of found) assert.ok(scenes.some((s) => s.key === k), `${lvl.id} has a scene for ${k}`);
    for (const { key, q } of scenes) {
      assert.ok(SCENE_TITLES[key], `${key} has a title`);
      const scene = buildScene(key, q, lvl);
      assert.ok(scene.steps.length >= 2, `${lvl.id}/${key} has steps`);
      let base = { state: { ...scene.state0 }, finger: null };
      let total = 0;
      for (const st of scene.steps) {
        assert.ok(st.caption && !/NaN|undefined/.test(st.caption), `${lvl.id}/${key} caption`);
        total += Math.max(3000, stepAnimMs(st.acts) + 400);
        for (const t of [0, 400, 1200, 2500, 4000, Infinity]) {
          const ev = evalStep(base, st.acts, t);
          const html = scene.render(ev.state) + (scene.hud?.(ev.state) ?? "");
          assert.ok(html.includes("<") && !/NaN|undefined/.test(html), `${lvl.id}/${key} draws at ${t}`);
          for (const d of [ev.finger.from, ev.finger.to]) {
            const p = plainTarget(d, ev.state);
            if (p?.svg) assert.ok(p.svg.every(Number.isFinite), `${lvl.id}/${key} finger point is a number`);
          }
        }
        base = endOfStep(base, st.acts);
      }
      assert.ok(total >= 9000 && total <= 40000, `${lvl.id}/${key} lasts ${total} ms`);
    }
  }
});

test("scene timeline: tweens are eased and finish exactly", () => {
  const acts = [{ finger: { pct: [0.5, 0.5] }, tap: true, to: { x: 10 }, ms: 1000 }];
  const base = { state: { x: 0 }, finger: null };
  assert.equal(evalStep(base, acts, 0).state.x, 0);
  const mid = evalStep(base, acts, 800 + 300 + 500).state.x;
  assert.ok(mid > 0 && mid < 10);
  assert.equal(evalStep(base, acts, Infinity).state.x, 10);
});

test("plural helper: 1 cup, 2 cups; short units stay", () => {
  assert.equal(plural(1, "cups"), "1 cup");
  assert.equal(plural(2, "cup"), "2 cups");
  assert.equal(plural(1, "quarts"), "1 quart");
  assert.equal(plural(3, "gallon"), "3 gallons");
  assert.equal(plural(1, "Liters"), "1 Liter");
  assert.equal(plural(1, "liters"), "1 liter");
  assert.equal(plural(1, "pints"), "1 pint");
  for (const u of ["mL", "L", "g", "kg", "oz", "lb", "in", "cm"]) assert.equal(plural(1, u), `1 ${u}`);
  assert.equal(unitWord(2, "mL"), "mL");
});

test("no question, button or hint says '1 cups' or any other '1 <plural>'", () => {
  const bad = /\b1 (cups|quarts|pints|gallons|liters|Liters|days|hours|minutes|weeks|dollars|feet inches|yards|meters|pounds|ounces|grams)\b/;
  for (const lvl of LEVELS) for (let seed = 1; seed <= 60; seed++) for (const q of makeLevel(lvl, seed)) {
    const text = [q.prompt, q.say, q.hint, q.why, q.text, ...(q.choices || [])].join(" | ");
    assert.ok(!bad.test(text), `${lvl.id}: ${text.match(bad)?.[0]}`);
    if (q.type === "pour-jug") {
      assert.ok(!bad.test(pitcherSvg({ capacity: q.capacity, fill: 1, unit: q.unit })), "pitcher label");
    }
  }
  assert.match(pitcherSvg({ capacity: 4, fill: 1, unit: "cups" }), />1 cup</);
});

test("pour jug: the Goal line is hidden until a hint, and the goal is said in words and numbers", () => {
  const plain = pitcherSvg({ capacity: 4, fill: 1, unit: "cups", tickStep: 1 });
  assert.ok(!plain.includes("Goal"));
  assert.ok(pitcherSvg({ capacity: 4, fill: 1, unit: "cups", target: 3 }).includes("Goal"));
  let seen = 0;
  for (let seed = 1; seed <= 20; seed++) for (const q of makeLevel(levelById("g3-pour-weigh"), seed)) {
    if (q.type !== "pour-jug") continue;
    seen++;
    assert.ok(q.prompt.includes(plural(q.target, q.unit)), "prompt names the target");
    assert.match(q.hint, /Goal line/);
    assert.ok(!/Goal line/.test(q.prompt + q.say), "the goal line is only mentioned in the hint");
  }
  assert.ok(seen > 0);
});

test("compare art: labels sit above their bar, inside the viewBox", () => {
  const svg = compareLengthSvg({ kind: "bookmark", label: "Bookmark (6 in)", units: 6 }, { kind: "leaf", label: "Leaf (2 in)", units: 2 });
  const G = COMPARE_GEOM.h;
  const labels = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].filter((m) => /in\)/.test(m[3]));
  assert.equal(labels.length, 2);
  for (const m of labels) {
    const end = Number(m[1]) + m[3].length * 8.5; // generous: 13px bold text
    assert.ok(end <= G.W, `label "${m[3]}" ends at ${end} (viewBox ${G.W})`);
  }
  const barTop = Math.min(...G.barY) - 20;
  assert.ok(Number(labels[0][2]) < G.barY[0] - 13 && Number(labels[0][2]) > 16 && barTop > 16);
});

test("scratchpad button: grades 2-5 questions with numbers, never K-1 or intros", () => {
  const lvl = (id) => levelById(id);
  for (const q of makeLevel(lvl("g3-money-change"), 3)) assert.ok(wantsScratch(lvl("g3-money-change"), q));
  for (const q of makeLevel(lvl("k1-coins-count"), 3)) assert.ok(!wantsScratch(lvl("k1-coins-count"), q));
  for (const q of makeLevel(lvl("g2-ruler-intro"), 3)) assert.ok(!wantsScratch(lvl("g2-ruler-intro"), q));
  assert.ok(makeLevel(lvl("g4-convert-units"), 3).every((q) => wantsScratch(lvl("g4-convert-units"), q)));
});

test("service worker ASSETS all exist on disk in public/", () => {
  const sw = fs.readFileSync(path.join(PUB, "sw.js"), "utf8");
  const match = sw.match(/const ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, "ASSETS array present in sw.js");
  const items = [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(items.length >= 20);
  assert.ok(items.includes("js/scenes.js") && items.includes("js/kit/scratch.js"));
  for (const rel of items) {
    if (rel === "./") continue;
    const abs = path.join(PUB, rel);
    assert.ok(fs.existsSync(abs), `sw.js asset exists: ${rel}`);
  }
});

// ───────── teaching blind spots: bridge levels ─────────

const idsList = () => LEVELS.map((l) => l.id);
const pairs = [
  ["g2-units-intro", "g2-estimate-unit"],
  ["g3-exact-intro", "g3-elapsed-time"],
  ["g3-perimeter-intro", "g3-perimeter-area"],
  ["g5-frac-bridge", "g5-frac-lineplot"],
];

test("new bridge levels sit right before the level they introduce, in the same grade and band", () => {
  const ids = idsList();
  for (const [a, b] of pairs) {
    assert.equal(ids.indexOf(a) + 1, ids.indexOf(b), `${a} is right before ${b}`);
    assert.equal(levelById(a).grade, levelById(b).grade);
    assert.equal(levelById(a).level, levelById(b).level);
  }
  for (const id of ["g2-units-intro", "g3-exact-intro", "g3-perimeter-intro"]) assert.ok(levelById(id).introCards.length >= 6);
});

test("bridge levels: 100 seeds of valid questions (answer among unique choices, plural helper, each mode has a scene)", () => {
  const bad = /\b1 (cups|quarters|hours|minutes|feet|yards|inches|meters|eighths)\b/;
  for (const [a] of pairs) {
    const lvl = levelById(a);
    for (let seed = 1; seed <= 100; seed++) {
      const qs = makeLevel(lvl, seed);
      assert.equal(qs.length, PER_LEVEL);
      for (const q of qs) {
        assert.ok(q.prompt && q.say && q.hint && q.why, `${a} text`);
        const text = [q.prompt, q.say, q.hint, q.why, ...(q.choices || [])].join(" | ");
        assert.ok(!/undefined|NaN/.test(text) && !bad.test(text), `${a}: ${text.slice(0, 120)}`);
        if (q.choices) {
          assert.equal(new Set(q.choices).size, q.choices.length, `${a} choices unique`);
          assert.ok(q.choices.includes(q.answer), `${a} answer among choices`);
        }
        assert.ok(levelScenes(lvl).some((s) => s.key === sceneKey(q)), `${a} has a scene for ${sceneKey(q)}`);
      }
    }
    assert.ok(levelScenes(lvl).length >= 1);
  }
});

test("g3-elapsed-time ramps: exact read, whole hours, 5-minute steps, then crossing the hour", () => {
  const lvl = levelById("g3-elapsed-time");
  for (let seed = 1; seed <= 100; seed++) {
    const [read, hours, fives, fivesSet, cross, crossSet] = makeLevel(lvl, seed);
    assert.ok(/exact minute/.test(read.prompt));
    assert.ok(hours.elapsed.add % 60 === 0 && /hour/.test(hours.prompt), "whole hours");
    assert.ok(fives.elapsed.sm + fives.elapsed.add < 60 && fives.elapsed.add % 5 === 0, "5-minute steps, same hour");
    assert.ok(fivesSet.type === "set-clock" && fivesSet.startMinute + (((fivesSet.targetHour - fivesSet.startHour + 12) % 12) * 60 + fivesSet.targetMinute - fivesSet.startMinute) < 60 + fivesSet.startMinute);
    assert.ok(cross.elapsed.sm + cross.elapsed.add > 60, "crosses the hour");
    assert.match(cross.hint, /next hour/);
    assert.equal(crossSet.type, "set-clock");
    for (const q of [hours, fives, cross]) {
      const end = addMinutes(q.elapsed.sh, q.elapsed.sm, q.elapsed.add);
      assert.equal(q.answer, formatTime(end.hour, end.minute));
    }
  }
  assert.match(lvl.example, /3:40 \+ 30 min/);
  assert.match(lvl.example, /4:10/);
});

test("Meet Exact Minutes: every card's count adds up to its clock", () => {
  for (const c of levelById("g3-exact-intro").introCards) {
    const [h, m] = [c.clock.hour, c.clock.minute];
    assert.ok(c.name.startsWith(formatTime(h, m)));
    assert.match(c.badge, new RegExp(`^${Math.floor(m / 5)} fives \\+ ${m % 5}$`));
  }
});

test("perimeter & area: perimeter first, then area, then mixed; areas say sq ft", () => {
  const lvl = levelById("g3-perimeter-area");
  for (let seed = 1; seed <= 100; seed++) {
    const modes = makeLevel(lvl, seed).map((q) => q.rectGrid.mode);
    assert.deepEqual(modes.slice(0, 4), ["perimeter", "perimeter", "area", "area"]);
    assert.deepEqual([...modes.slice(4)].sort(), ["area", "perimeter"]);
    for (const q of makeLevel(lvl, seed)) if (q.rectGrid.mode === "area") assert.match(q.answer, / sq ft$/);
  }
  const keys = levelScenes(lvl).map((s) => s.key);
  assert.deepEqual(keys.sort(), ["grid", "grid-area"]);
  const intro = levelById("g3-perimeter-intro").introCards;
  assert.ok(intro.some((c) => /square foot/i.test(c.name)) && intro.some((c) => /sq ft/.test(c.say)));
});

test("Meet feet, yards & meters covers all three units with a picture each", () => {
  const cards = levelById("g2-units-intro").introCards;
  for (const word of ["foot", "yard", "meter"]) assert.ok(cards.some((c) => new RegExp(word, "i").test(c.name) && c.unitPic), word);
  for (const c of cards) assert.ok(!/NaN|undefined/.test(unitPicSvg(c.unitPic)));
  assert.match(levelById("g2-estimate-unit").teach, /yard/);
});

test("fraction bridge: answers are right and the number line hops land on them", () => {
  const lvl = levelById("g5-frac-bridge");
  for (let seed = 1; seed <= 100; seed++) {
    for (const q of makeLevel(lvl, seed)) {
      const N = q.numberLine, last = N.jumps[N.jumps.length - 1];
      assert.equal(`${fracLabel(last.to)} in`, q.answer);
      assert.ok(N.from <= Math.min(N.start, last.to) && N.to >= Math.max(N.start, last.to));
      assert.ok(!/NaN|undefined/.test(numberLineSvg({ ...N, progress: 1.5 })));
    }
  }
  const [q1, q2, q3, q4] = makeLevel(lvl, 3);
  assert.ok(q1.numberLine.step === 0.25 && q2.numberLine.step === 0.25 && q3.numberLine.jumps.length >= 2 && /Whole parts/.test(q4.hint));
});

test("saved progress is by level id: inserting levels locks nobody out, and old saves keep their stars", async () => {
  const OLD = ["k1-compare", "k1-coins-intro", "k1-coins-count", "k1-clock-intro", "k1-clock-half", "k1-calendar-tally", "g2-ruler-intro", "g2-ruler-measure", "g2-coins-dollar", "g2-clock-5min", "g2-graphs", "g2-estimate-unit", "g3-elapsed-time", "g3-money-change", "g3-quarter-lineplot", "g3-liquid-mass-intro", "g3-pour-weigh", "g3-perimeter-area", "g4-convert-intro", "g4-convert-units", "g4-schedules", "g5-budget-change", "g5-frac-lineplot"];
  const ids = idsList();
  for (const id of OLD) assert.ok(ids.includes(id), `${id} still exists`);
  assert.equal(ids.length, OLD.length + 10);
  const mem = { "measure:v1": JSON.stringify({ levels: Object.fromEntries(OLD.map((id) => [id, { plays: 1, done: 1, stars: 2 }])), stickers: [], solved: 9, settings: {} }) };
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  const S = await import("../public/js/kit/store.js?measure-progress");
  S.init("measure:v1", {});
  for (const id of OLD) assert.equal(S.progress(id).stars, 2, `${id} keeps its stars`);
  for (const [a] of pairs) assert.equal(S.progress(a).stars, 0, `${a} starts fresh and is playable`);
  assert.equal(S.solved(), 9);
  delete globalThis.localStorage;
});

test("the voice says units in full: \"+5m\" is plus 5 minutes, never 5 meters", async () => {
  const { forVoice } = await import("../public/js/measure-svg.js");
  const cases = {
    "Tap +5m 3 times and watch the blue minute hand move.": "Tap plus 5 minutes 3 times and watch the blue minute hand move.",
    "First the hours. Tap −1 hr 2 times.": "First the hours. Tap minus 1 hour 2 times.",
    "Tap +30m once": "Tap plus 30 minutes once",
    "Count 5 clicks of +5 min forward": "Count 5 clicks of plus 5 minutes forward",
    "Clue: 60 min = 1 hr": "Clue: 60 minutes = 1 hour",
    "1 m = 100 cm": "1 meter = 100 centimeters",
    "about 4 m long": "about 4 meters long",
    "the key ends right at 2 in!": "the key ends right at 2 inches!",
    "Half-Inch (3½ in)": "Half-Inch (3½ inches)",
    "Clue: 1 ft = 12 in — A ruler": "Clue: 1 foot = 12 inches — A ruler",
    "Each square is 1 sq ft.": "Each square is 1 square foot.",
    "10 sq ft": "10 square feet",
    "Clue: 1 L = 1,000 mL": "Clue: 1 liter = 1,000 milliliters",
    "Clue: 16 oz = 1 lb": "Clue: 16 ounces = 1 pound",
    "4 qt = 1 gal": "4 quarts = 1 gallon",
    "Is 7:30 in the morning a.m. or p.m.?": "Is 7:30 in the morning a.m. or p.m.?",
    "We need to make 14¢ in the tray.": "We need to make 14¢ in the tray.",
    "The time is 3:05!": "The time is 3:05!",
  };
  for (const [text, said] of Object.entries(cases)) assert.equal(forVoice(text), said);

  // Nothing the app reads aloud is left with a short unit after a number.
  const SHORT = /(?<![\w:.,])\d[\d,]*(?:\.\d+)?[½¼¾]?\s?(?:m|hr|hrs|min|mins|ft|yd|cm|mm|mL|L|g|kg|oz|lb|lbs|qt|pt|gal|sq)\b/;
  const check = (where, t) => { if (t) assert.ok(!SHORT.test(forVoice(t)), `${where} still says a short unit: ${forVoice(t)}`); };
  for (const lvl of LEVELS) {
    check(`${lvl.id} say`, lvl.say);
    for (const c of lvl.introCards || []) check(`${lvl.id}:${c.id}`, c.say);
    for (let seed = 1; seed <= 40; seed++) for (const q of makeLevel(lvl, seed)) for (const k of ["say", "hint", "why"]) check(`${lvl.id} ${k}`, q[k]);
    for (const { key, q } of levelScenes(lvl)) for (const st of buildScene(key, q, lvl).steps) check(`${lvl.id}/${key} caption`, st.caption);
  }
});

test("dragging the clock hands: geared like a real clock, snapped to the question's step", async () => {
  const { handAngles, pickHand, turnHand, snapClock } = await import("../public/js/measure.js");
  const t = (h, m) => ((h % 12) * 60 + m) % 720;

  assert.deepEqual(handAngles(t(3, 0)), { minute: 0, hour: 90 });
  assert.deepEqual(handAngles(t(6, 30)), { minute: 180, hour: 195 });

  // At 3:00 the long hand points at 12, the short one at 3.
  assert.equal(pickHand(t(3, 0), 5, 70), "minute");
  assert.equal(pickHand(t(3, 0), 85, 30), "hour");
  assert.equal(pickHand(t(3, 0), 200, 60), null, "the empty part of the face picks up nothing");
  assert.equal(pickHand(t(3, 0), 0, 300), null, "outside the clock");
  // Both hands near 12 at 12:00: close to the centre is the short hand, further out the long one.
  assert.equal(pickHand(t(12, 0), 0, 20), "hour");
  assert.equal(pickHand(t(12, 0), 0, 70), "minute");

  // The long hand going past 12 carries the hour, both ways.
  let raw = t(3, 50);
  for (let d = 300; d < 375; d += 5) raw = turnHand(raw, "minute", d % 360, (d + 5) % 360); // 3:50 on past the 12
  assert.equal(snapClock(raw, "minute", 5), t(4, 5));
  raw = t(4, 5);
  raw = turnHand(raw, "minute", 30, 330); // backwards through 12: a short turn of −60°
  assert.equal(snapClock(raw, "minute", 5), t(3, 55));

  // Snapping: 5-minute questions click in fives, half-hour questions in halves.
  assert.equal(snapClock(t(3, 7), "minute", 5), t(3, 5));
  assert.equal(snapClock(t(3, 8), "minute", 5), t(3, 10));
  assert.equal(snapClock(t(3, 20), "minute", 30), t(3, 30));
  assert.equal(snapClock(t(11, 58), "minute", 5), t(12, 0));

  // The short hand moves whole hours and keeps the minutes.
  raw = turnHand(t(3, 15), "hour", 97.5, 127.5); // a turn of 30° = 1 hour
  assert.equal(snapClock(raw, "hour", 5, 15), t(4, 15));
  raw = turnHand(t(1, 30), "hour", 45, 5); // back past 12
  assert.equal(snapClock(raw, "hour", 5, 30), t(12, 30));
});

// Shalone, Dec 2026: "Clocks for 1st and 2nd grade are too hard. They should only ask about hours or minutes, not both."
test("K–2 clocks ask about one hand at a time: the hour or the minutes, never both", async () => {
  const { lockClock, clockButtons } = await import("../public/js/measure.js");
  const t = (h, m) => ((h % 12) * 60 + m) % 720;
  for (const id of ["k1-clock-intro", "k1-clock-half", "g2-clock-5min"]) {
    const lvl = levelById(id);
    for (let seed = 1; seed <= 200; seed++) {
      for (const q of makeLevel(lvl, seed)) {
        if (q.type === "set-clock") {
          assert.ok(q.onlyHand === "hour" || q.onlyHand === "minute", `${id} set-clock moves one hand`);
          if (q.onlyHand === "hour") assert.equal(q.startMinute, q.targetMinute, `${id} hour question keeps the minutes`);
          else assert.equal(q.startHour, q.targetHour, `${id} minute question keeps the hour`);
          assert.notEqual(formatTime(q.startHour, q.startMinute), formatTime(q.targetHour, q.targetMinute));
        } else if (q.clock && !/a\.m\.|p\.m\./.test(q.prompt)) {
          assert.ok(q.ask === "hour" || q.ask === "minute", `${id} clock question asks about one hand`);
          if (q.ask === "hour") assert.ok(q.choices.every((c) => !/:|minute|half/.test(c)), `${id} hour choices name only hours`);
          else assert.ok(q.choices.every((c) => !/:|\d+ o'clock/.test(c)), `${id} minute choices name only minutes`);
        }
      }
    }
  }
  // The other hand stays put, whichever way the kid turns or taps.
  assert.equal(lockClock(t(3, 55) + 10, "minute", t(3, 0)), t(3, 5), "the long hand wraps inside the hour");
  assert.equal(lockClock(t(3, 0) - 30, "minute", t(3, 0)), t(3, 30));
  assert.equal(lockClock(t(5, 40), "hour", t(2, 15)), t(5, 15), "the short hand keeps the minutes");
  assert.equal(lockClock(t(5, 40), null, t(2, 15)), t(5, 40));
  assert.deepEqual(clockButtons(5, "hour"), [-60, 60]);
  assert.deepEqual(clockButtons(30, "minute"), [-30, 30]);
  assert.deepEqual(clockButtons(5, null), [-60, -5, 5, 60]);
  // 3rd grade and up still read whole times.
  assert.ok(makeLevel(levelById("g3-elapsed-time"), 1).some((q) => q.type === "set-clock" && !q.onlyHand));
});

test("g2-clock-5min: '1 time' / '1 five makes', never '1 times' or '1 fives' (1,000 seeds)", () => {
  const l = levelById("g2-clock-5min");
  let sawOne = false;
  for (let seed = 1; seed <= 1000; seed++) for (const q of makeLevel(l, seed)) {
    const t = `${q.hint} ${q.why}`;
    assert.doesNotMatch(t, /\b1 (times|fives)\b/, `seed ${seed}: ${t}`);
    if (/Count by 5s 1 time\./.test(q.hint)) { sawOne = true; assert.match(q.why, /1 five makes 5/); }
  }
  assert.ok(sawOne, "the 1 o'clock-position case is exercised");
});
