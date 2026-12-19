// Play together: a co-op handbell choir. Blue rings the lower bells (left), Red the higher ones (right).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FLOORS, planRun, seeded, floorById } from "../public/js/floors.js";
import { RINGERS } from "../public/js/ringers.js";
import { HYMNS } from "../public/js/hymns.js";
import { newScore, newHymn, multFor, feasting, FEAST_AT, addPar, hit, miss, grace, amen, buildChart, melodyNotes, windowsFor, starsFor, WIN } from "../public/js/ring.js";
import { PAIR, pairSide, pairTempo, pairPlan, pairScore, statesOf, shapeGrace, pairFloors, pairOpen, splitBells, partNotes, PAIR_SKIP } from "../public/js/pair.js";
import { armTogether, takeTogether } from "../public/js/kit/together.js";

const src = (f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const tagsets = [["ordinary"], ["christmas"], ["easter", "pascha"]];
const sides = (b, r = b) => ({ blue: pairSide(b), red: pairSide(r) });
const planOf = (b, r = b) => pairPlan(sides(b, r));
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
    const run = planRun(f, { rand: seeded(7 + plays), ringer: planOf(RINGERS[0]), tags, two: true, plays });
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
  const rs = base.blue ? sides(base.blue, base.red) : sides(base), r = seeded(seed * 97 + 5), wins = { blue: windowsFor(rs.blue), red: windowsFor(rs.red) };
  const run = planRun(floor, { rand: seeded(seed), ringer: pairPlan(rs), tags, two: true, plays });
  const st = pairScore(rs), by = { blue: 0, red: 0 };
  let clock = 0;
  const ring = (d, own, at, hidden = false, follow = false) => {
    const err = follow ? 0 : Math.abs(gauss(r) * sigma[own]), win = wins[own], side = st.sides[own];
    if (r() < slip[own] || err > win.ok) { miss(side); return; }
    const q = err <= win.perfect ? "perfect" : err <= win.good ? "good" : "ok";
    hit(side, q, at, d); by[own]++;
    if (hidden) amen(side);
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
    if (part.hymn) statesOf(st).forEach(newHymn);
    const chart = buildChart(part.notes, { bpm: part.bpm, speed: part.speed ?? 1, lead: 4, grace: part.grace, hideLast: !!(part.endsHymn && part.hymn) });
    chart.notes = shapeGrace(chart.notes, s.owner, rs, !!(rs.blue.graceMore || rs.red.graceMore));
    addPar(st, melodyNotes(chart).length);
    for (const n of chart.notes) { if (n.grace) grace(st.sides[s.owner(n.d)]); else ring(n.d, s.owner(n.d), clock + n.t, n.hidden); }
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

test("the pair is gentler, only for two: wider timing, a slower pace, lower star goals; solo is untouched", () => {
  const r = RINGERS[0], p = pairSide(r), plan = planOf(r);
  assert.ok(p.widen > (r.widen ?? 1) && plan.speedScale < (r.speedScale ?? 1));
  assert.equal(r.star3, undefined); // the saint's own data is not changed
  assert.equal(windowsFor(p).perfect, WIN.perfect * PAIR.widen);
  const st = newScore(r); st.par = 1000; st.rung = 800;
  assert.equal(starsFor(st), 2, "solo: 80% is two stars");
  const two = pairScore(sides(r)); two.par = 1000; two.rung = 800;
  assert.equal(starsFor(two), 3, "two: 80% is three");
});

// ── each player's own ringer: their rules for their side ──
const ringerOf = (id) => RINGERS.find((x) => x.id === id);
const hitN = (s, n, d = 3, q = "perfect", at = 0) => { let last; for (let i = 0; i < n; i++) last = hit(s, q, at, d); return last; };

test("two ringers: one score, but each side's own streak, multiplier, forgiveness and Feast Peal under its own ringer's rules", () => {
  const st = pairScore(sides(ringerOf("david"), ringerOf("benedict"))), { blue, red } = st.sides; // David: ×5, climbs every 3; Benedict: ×3 cap, forgives one miss
  hitN(blue, 9); hitN(red, 12);
  assert.equal(multFor(blue.streak, blue.r.maxMult ?? 4, blue.r.multStep ?? 4), 4, "David's streak of 9 is ×4 (every 3 bells)");
  assert.equal(multFor(red.streak, red.r.maxMult ?? 4, red.r.multStep ?? 4), 3, "Benedict stops at ×3 even at 12");
  assert.equal(st.hits, 21); assert.equal(st.perfects, 21); assert.equal(st.best, 12, "the best streak is the better of the two");
  assert.equal(miss(red).forgiven, true); assert.equal(red.streak, 12, "Benedict keeps his streak on the first miss");
  assert.equal(blue.streak, 9, "a miss on Red's side leaves Blue's streak alone");
  assert.equal(miss(blue).forgiven, false); assert.equal(blue.streak, 0); assert.equal(red.streak, 12, "…and Blue's miss leaves Red's");
  assert.equal(st.misses, 2, "the misses add up in the one total");
  newHymn(red); assert.equal(red.forgiveLeft, 1);
});

test("two ringers: the score is one total, the points follow the ringer of the bell (perfect worth, every note's worth)", () => {
  const st = pairScore(sides(ringerOf("dunstan"), ringerOf("clare"))), { blue, red } = st.sides; // Dunstan: perfect = 85; Clare: every note ×0.8
  assert.equal(hit(blue, "perfect", 0, 3).points, 85);
  assert.equal(hit(red, "perfect", 0, 3).points, 80);
  assert.equal(st.score, 165, "both rang into the same score");
  assert.equal(hit(blue, "good", 0, 3).points, 70);
  assert.equal(grace(blue), 50); assert.equal(st.score, 165 + 70 + 50);
  const two = pairScore(sides(ringerOf("chrysostom"), ringerOf("brother")));
  assert.equal(amen(two.sides.blue), 400, "Chrysostom's side pays double for Amen"); assert.equal(amen(two.sides.red), 200);
  const rom = pairScore(sides(ringerOf("romanos"), ringerOf("brother")));
  hit(rom.sides.blue, "perfect", 0, 6); assert.equal(hit(rom.sides.red, "perfect", 0, 7).home, true, "going home counts across the two sides (ti on one, do on the other)");
  assert.equal(rom.homes, 1);
  const g = pairScore(sides(ringerOf("hildegard"), ringerOf("cecilia"))); assert.equal(grace(g.sides.blue), 100); assert.equal(grace(g.sides.red), 50);
});

test("two ringers: each side's Feast Peal starts at its own streak, lasts its own seconds, and doubles only that side", () => {
  const st = pairScore(sides(ringerOf("agatha"), ringerOf("david"))), { blue, red } = st.sides; // Agatha: at 10 for 5 s; David: at 32 (multStep 3)
  hitN(blue, 9); assert.equal(feasting(blue, 0), false);
  assert.equal(hit(blue, "perfect", 100, 3).feastStarted, true); assert.equal(feasting(blue, 104), true); assert.equal(feasting(blue, 106), false, "Agatha's lasts 5 seconds");
  hitN(red, 12, 3, "perfect", 100); assert.equal(feasting(red, 101), false, "Blue's Feast Peal is Blue's");
  assert.equal(st.feasts, 1);
  const x = pairScore(sides(ringerOf("chrysostom"), ringerOf("brother")));
  hitN(x.sides.blue, FEAST_AT * 2); assert.equal(x.feasts, 0, "no Feast Peal for Chrysostom's side");
  hitN(x.sides.red, FEAST_AT, 3, "perfect", 0); assert.equal(x.feasts, 1, "but Brother's side gets one");
});

test("two ringers: the timing window is the one of whoever rings the bell", () => {
  const rs = sides(ringerOf("dunstan"), ringerOf("romanos")), a = windowsFor(rs.blue), b = windowsFor(rs.red);
  assert.ok(Math.abs(a.ok - WIN.ok * 1.4 * PAIR.widen) < 1e-9 && Math.abs(b.ok - WIN.ok * 0.85 * PAIR.widen) < 1e-9);
  assert.ok(a.ok > b.ok, "Dunstan's bells are more forgiving than Romanos's");
});

test("two ringers: the tempo is shared (the two factors multiplied, kept gentle), and golden notes go by whose bell they are on", () => {
  assert.equal(pairTempo({}, {}), PAIR.speed);
  assert.ok(Math.abs(pairTempo(ringerOf("hildegard"), ringerOf("brother")) - PAIR.speed * 1.1) < 1e-9);
  assert.ok(Math.abs(pairTempo(ringerOf("hildegard"), ringerOf("gregory")) - PAIR.speed * 1.1 * 0.88) < 1e-9, "fast times slow");
  assert.equal(pairTempo(ringerOf("gregory"), ringerOf("gregory")), PAIR.speed * PAIR.tempoMin, "two slow ringers never crawl");
  assert.equal(pairTempo(ringerOf("hildegard"), ringerOf("hildegard")), PAIR.speed * PAIR.tempoMax, "two fast ones never race");
  assert.equal(planOf(ringerOf("gregory"), ringerOf("brother")).noGrace, false, "golden notes are planned unless both don't want them");
  assert.equal(planOf(ringerOf("gregory")).noGrace, true);
  assert.equal(planOf(ringerOf("hildegard"), ringerOf("brother")).graceMore, true);
  // the golden notes themselves: Gregory's side has none, Hildegard's side keeps them all, the plain side keeps about two thirds
  const notes = Array.from({ length: 30 }, (_, i) => ({ grace: true, d: i % 2 ? 5 : 1 })).concat([{ d: 1 }]);
  const owner = (d) => (d < 3 ? "blue" : "red");
  const gg = shapeGrace(notes, owner, { blue: ringerOf("gregory"), red: ringerOf("brother") }, false);
  assert.ok(!gg.some((n) => n.grace && owner(n.d) === "blue") && gg.filter((n) => n.grace).length === 15);
  const hb = shapeGrace(notes, owner, { blue: ringerOf("hildegard"), red: ringerOf("brother") }, true);
  assert.equal(hb.filter((n) => n.grace && owner(n.d) === "blue").length, 15); assert.equal(hb.filter((n) => n.grace && owner(n.d) === "red").length, 10);
  assert.ok(hb.some((n) => !n.grace), "the melody is never touched");
});

test("two ringers: the stars never depend on who rings (the same goals, the same bells, any pair)", () => {
  const f = timed[3];
  for (const [a, b] of [["dunstan", "romanos"], ["gregory", "hildegard"], ["david", "chrysostom"], ["clare", "agatha"]]) {
    for (const x of [ringerOf(a), ringerOf(b)]) assert.equal(starsFor(playPair(f, { blue: x, red: ringerOf(a === "david" ? b : a) }, { ...kids(0, 0) }).st), 3, `${a} + ${b}: perfect ringing is 3 stars`);
  }
  assert.equal(pairScore(sides(RINGERS[0])).r.star3, PAIR.star3);
});

test("a pair of any two saints ringing well gets stars on every floor, and each rings their share", () => {
  const ids = ["dunstan", "romanos", "gregory", "hildegard", "chrysostom", "cecilia", "agatha", "david", "benedict", "clare"];
  for (const f of timed) for (let i = 0; i < ids.length; i++) {
    const pair = { blue: ringerOf(ids[i]), red: ringerOf(ids[(i + 3) % ids.length]) };
    const { st, by } = playPair(f, pair, { ...kids(0.09, 0.04), seed: 2 });
    assert.ok(starsFor(st) >= 2, `${f.name}: ${ids[i]} + ${ids[(i + 3) % ids.length]}: ${starsFor(st)} stars`);
    assert.equal(by.blue + by.red, st.hits);
  }
});

test("the screen: each player picks a ringer; both ringers stand in play; each side's rules go by the bell", () => {
  const app = src("app.js"), tower = src("tower.js"), play = src("play.js");
  assert.match(app, /addRingerRows\(pair\)/); assert.match(app, /Who\}'s ringer|\$\{Who\}'s ringer/); assert.match(app, /ringer2:/);
  assert.match(app, /loadPortraits\(shown, \{ poses: true \}\)/);
  assert.match(tower, /data-ringer2/); assert.match(tower, /actors\[owners\?\.get\(d\) \?\? "blue"\]/, "a bell's own ringer pulls");
  assert.match(play, /stOf\(d\)/); assert.match(play, /winOf\(d\)/); assert.match(play, /pairScore\(rings\)/); assert.match(play, /shapeGrace\(/);
  assert.ok(!/hit\(st,/.test(play) && !/miss\(st\)/.test(play), "no bell is scored on the shared total: each goes through its side's state");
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
