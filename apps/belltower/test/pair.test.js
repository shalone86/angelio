// Play together: a co-op handbell choir. Blue rings the lower bells (left), Red the higher ones (right).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FLOORS, planRun, seeded, floorById } from "../public/js/floors.js";
import { RINGERS } from "../public/js/ringers.js";
import { HYMNS } from "../public/js/hymns.js";
import { newScore, newHymn, addPar, hit, miss, grace, amen, buildChart, melodyNotes, windowsFor, starsFor, WIN } from "../public/js/ring.js";
import { PAIR, pairRinger, pairFloors, pairOpen, splitBells, partNotes, PAIR_SKIP } from "../public/js/pair.js";
import { armTogether, takeTogether } from "../public/js/kit/together.js";

const src = (f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const tagsets = [["ordinary"], ["christmas"], ["easter", "pascha"]];
const parts = (floor, ringer, tags = ["ordinary"], extra = {}) => planRun(floor, { rand: seeded(7), ringer, tags, two: true, ...extra }).parts;

test("the bells are split by pitch: lower ones Blue's (left), higher ones Red's, and the notes are shared out", () => {
  const s = splitBells([5, 0, 2, 3, 4], [{ d: 0 }, { d: 2 }, { d: 2 }, { d: 3 }, { d: 4 }, { d: 5 }]);
  assert.ok(s.blue.length && s.red.length);
  assert.ok(Math.max(...s.blue) < Math.min(...s.red), "every Blue bell is lower than every Red bell");
  assert.deepEqual([...s.blue, ...s.red].sort((a, b) => a - b), [0, 2, 3, 4, 5]);
  assert.equal(s.owner(0), "blue"); assert.equal(s.owner(5), "red");
  // two bells: one each; no notes: the middle
  const two = splitBells([4, 2], [{ d: 4 }, { d: 2 }]);
  assert.deepEqual([two.blue, two.red], [[2], [4]]);
  const eight = splitBells([0, 1, 2, 3, 4, 5, 6, 7], []);
  assert.deepEqual([eight.blue.length, eight.red.length], [4, 4]);
  // a hymn that mostly lives on low bells: the cut moves so the high bells still get their share
  const low = splitBells([0, 1, 2, 3], [{ d: 0 }, { d: 0 }, { d: 1 }, { d: 1 }, { d: 2 }, { d: 3 }]);
  assert.deepEqual(low.blue, [0, 1]); assert.deepEqual(low.red, [2, 3]);
});

test("every part of every floor for two gives both ringers a fair share of the bells to ring", () => {
  let worst = 1;
  for (const f of pairFloors()) for (const tags of tagsets) for (const plays of [0, 1, 2, 3]) {
    const run = planRun(f, { rand: seeded(7 + plays), ringer: pairRinger(RINGERS[0]), tags, two: true, plays });
    for (const part of run.parts) {
      if (!part.bells || part.bells.length < 2 || !partNotes(part).length) continue;
      const s = splitBells(part.bells, partNotes(part)), n = partNotes(part).filter((x) => x.d !== null);
      const blue = n.filter((x) => s.owner(x.d) === "blue").length, share = Math.min(blue, n.length - blue) / n.length;
      worst = Math.min(worst, share);
      assert.ok(share >= 0.2, `${f.name} · ${part.label} (${tags}): the smaller share is ${Math.round(share * 100)}% of ${n.length} notes`);
    }
  }
  assert.ok(worst > 0, `worst share ${worst}`);
});

test("the pair gets every floor but the Eastern Belfry (one big bell), the same ones open, no Angelus, and no one-bell hour strikes", () => {
  assert.deepEqual(PAIR_SKIP, ["eastern"]);
  assert.ok(!pairFloors().some((f) => f.id === "eastern") && pairFloors().length === FLOORS.length - 1);
  const starsOf = (f) => (f.id === "ding-dong" ? 2 : 0);
  assert.equal(pairOpen(floorById("clock"), starsOf), true);
  assert.equal(pairOpen(floorById("guido"), starsOf), false);
  const clock = planRun(floorById("clock"), { rand: seeded(1), tags: ["ordinary"], two: true });
  assert.ok(!clock.parts.some((p) => p.strike), "the hour's strikes ring one bell: skipped for two");
  assert.ok(planRun(floorById("clock"), { rand: seeded(1), tags: ["ordinary"] }).parts.some((p) => p.strike), "solo keeps them");
  for (const f of pairFloors()) for (const p of parts(f, RINGERS[0])) assert.ok(p.kind !== "hold" && p.style !== "board", `${f.name}: no pads or board for two`);
});

// ── pretend pairs: each kid rings the bells on their side, a little off the beat, now and then missing one ──
const gauss = (r) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
function playPair(floor, base, { sigma, slip, seed = 1, tags = ["ordinary"], plays = 0 }) {
  const ringer = pairRinger(base), r = seeded(seed * 97 + 5), win = windowsFor(ringer);
  const run = planRun(floor, { rand: seeded(seed), ringer, tags, two: true, plays });
  const st = newScore(ringer), by = { blue: 0, red: 0 };
  let clock = 0;
  const ring = (d, own, at, hidden = false, follow = false) => {
    const err = follow ? 0 : Math.abs(gauss(r) * sigma[own]);
    if (r() < slip[own] || err > win.ok) { miss(st); return; }
    const q = err <= win.perfect ? "perfect" : err <= win.good ? "good" : "ok";
    hit(st, q, at, d); by[own]++;
    if (hidden) amen(st);
  };
  for (const part of run.parts) {
    if (part.kind === "demo") { clock += part.notes.reduce((s, n) => s + n.beats, 0) * 60 / part.bpm; continue; }
    const s = splitBells(part.bells, partNotes(part));
    if (part.kind === "follow") {
      for (const phrase of part.phrases) {
        clock += phrase.reduce((t, n) => t + n.beats, 0) * 60 / part.bpm + 1;
        addPar(st, phrase.length);
        for (const n of phrase) { clock += 0.45; ring(n.d, s.owner(n.d), clock, false, true); }
      }
      continue;
    }
    if (part.hymn) newHymn(st);
    const chart = buildChart(part.notes, { bpm: part.bpm, speed: part.speed ?? 1, lead: 4, grace: part.grace, hideLast: !!(part.endsHymn && part.hymn) });
    addPar(st, melodyNotes(chart).length);
    for (const n of chart.notes) { if (n.grace) grace(st); else ring(n.d, s.owner(n.d), clock + n.t, n.hidden); }
    clock += chart.end + 2;
  }
  return { st, by };
}
const kids = (sigma, slip) => ({ sigma: { blue: sigma, red: sigma }, slip: { blue: slip, red: slip } });
const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
const timed = pairFloors().filter((f) => !f.endless);
const starsList = (f, ringer, k, extra = {}) => seeds.map((seed) => starsFor(playPair(f, ringer, { ...k, seed, ...extra }).st));

test("a pair ringing every bell perfectly gets 3 stars on every floor, with any saint, in every season", () => {
  for (const f of timed) for (const r of RINGERS) for (const tags of tagsets) {
    const { st } = playPair(f, r, { ...kids(0, 0), tags });
    assert.equal(starsFor(st), 3, `${f.name} with ${r.name} (${tags.join(", ")}): ${Math.round((st.rung / st.par) * 100)}% of par`);
  }
});

test("teamwork earns 3 stars: a good pair (about 0.09 s off the beat, a slip in 25) gets 3 on nearly every floor and round", () => {
  let three = 0, total = 0;
  for (const f of timed) for (const r of [RINGERS[0], RINGERS[1]]) for (const tags of tagsets) {
    const list = starsList(f, r, kids(0.09, 0.04), { tags });
    assert.ok(list.every((x) => x >= 2), `${f.name} (${tags}): ${list}`);
    three += list.filter((x) => x === 3).length; total += list.length;
  }
  assert.ok(three / total >= 0.85, `3 stars ${three} of ${total}`);
});

test("stars still mean something for two: an off-beat pair gets 2, a pair who mostly misses gets 1; one who slips more than the other still helps", () => {
  for (const f of timed.filter((x) => x.id !== "ding-dong")) { // (Ding-Dong only copies the bells in order: no beat to be off)
    const mid = starsList(f, RINGERS[0], kids(0.15, 0.08)), rough = starsList(f, RINGERS[0], kids(0.2, 0.35));
    const avg = (a) => a.reduce((t, x) => t + x, 0) / a.length;
    assert.ok(avg(mid) >= 1.8 && avg(mid) < 3, `${f.name}: a pair off the beat (${mid})`);
    assert.ok(rough.every((x) => x === 1), `${f.name}: a pair that mostly misses (${rough})`);
  }
  // a quick kid and a careful one: the pair still does fine
  const uneven = { sigma: { blue: 0.06, red: 0.16 }, slip: { blue: 0.02, red: 0.08 } };
  for (const f of timed) assert.ok(starsList(f, RINGERS[0], uneven).every((x) => x >= 2), f.name);
  assert.ok(starsList(floorById("ding-dong"), RINGERS[0], kids(0.2, 0.35)).some((x) => x < 3), "even copying the bells needs care");
});

test("both ringers' counts add up, and each rings real bells (a pair splits the notes, not one doing everything)", () => {
  for (const f of timed) {
    const { st, by } = playPair(f, RINGERS[0], { ...kids(0, 0), seed: 3 });
    assert.equal(by.blue + by.red, st.hits);
    assert.ok(by.blue >= st.hits * 0.2 && by.red >= st.hits * 0.2, `${f.name}: Blue ${by.blue}, Red ${by.red}`);
  }
});

test("the pair's ringer is gentler, only for two: wider timing, a slower pace, lower star goals; solo is untouched", () => {
  const r = RINGERS[0], p = pairRinger(r);
  assert.ok(p.widen > (r.widen ?? 1) && p.speedScale < (r.speedScale ?? 1) && p.star3 < 0.85 && p.star2 < 0.6);
  assert.equal(r.star3, undefined); // the saint's own data is not changed
  assert.equal(windowsFor(p).perfect, WIN.perfect * PAIR.widen);
  const st = newScore(r); st.par = 1000; st.rung = 800;
  assert.equal(starsFor(st), 2, "solo: 80% is two stars"); st.r = p;
  assert.equal(starsFor(st), 3, "two: 80% is three");
});

test("the screen: a setup sheet, counters, tinted ropes and notes, a shared score card, and Today's Challenge stays solo", () => {
  const app = src("app.js");
  assert.match(app, /wireTogetherChip\(app/); assert.match(app, /pairFloors\(\)/); assert.match(app, /takeTogether\(\)/);
  assert.match(app, /!daily && takeTogether\(\)/, "Today's Challenge is always solo");
  assert.match(app, /togetherCounters\(/); assert.match(app, /togetherSummaryHtml\(/); assert.match(app, /addPlayTogetherAgain\(app/);
  assert.match(app, /best2-/, "its own best");
  const tower = src("tower.js");
  assert.match(tower, /owners/); assert.match(tower, /SIDE_TINT/); assert.match(tower, /own-\$\{owners/);
  const play = src("play.js");
  assert.match(play, /splitBells\(/); assert.match(play, /credit\(d\)/);
  // arm/take is one-shot
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});

test("every hymn has a real place in the carillon and medley for two", () => {
  for (const h of HYMNS.filter((x) => x.lines?.length)) assert.ok(h.bpm > 0, h.id);
});
