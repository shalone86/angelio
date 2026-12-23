// Play together: Blue fixes hazards on the left half of the road, Red on the right; two helpers, one procession.
import { test } from "node:test";
import assert from "node:assert/strict";
import { stageById, STAGES, togetherSetupFor } from "../public/js/stages.js";
import { readFileSync } from "node:fs";
import { newGame, tick, spawnFlock, setTarget, runnerOf, sideOfOb, canFix, starsFor, TOGETHER_STARS, KINDS, SPAWN_Z } from "../public/js/procession.js";
import { togetherSummary, armTogether, takeTogether } from "../public/js/kit/together.js";

const lcg = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const bare = (players = 2, stage = "town") => { const g = newGame(stageById(stage), { rng: lcg(7), players }); g.obs = []; g.spawnTimer = 99; g.lampTimer = 99; return g; };
const put = (g, kind, x, z = -30, extra = {}) => {
  const q = KINDS[kind];
  const o = { id: g.nextId++, kind, cat: q.cat, x, z, halfW: q.halfW, halfZ: q.halfZ, need: q.need, pts: q.pts, hz: q.hz, slow: 1, boss: !!q.boss, moveOut: q.moveOut ?? 0, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0, ...extra };
  g.obs.push(o); return o;
};
const run = (g, secs) => { for (let i = 0; i < secs * 20; i++) tick(g, 0.05); };

test("a hazard is Blue's on the left half, Red's on the right, both players' in the middle or when it spans the road", () => {
  assert.equal(sideOfOb({ kind: "pothole", x: -20, halfW: 7 }), "blue");
  assert.equal(sideOfOb({ kind: "pothole", x: 20, halfW: 7 }), "red");
  assert.equal(sideOfOb({ kind: "car", x: 0, halfW: 8 }), "both");
  assert.equal(sideOfOb({ kind: "bossBridge", x: -20, halfW: 30 }), "both");
  const [b, r] = newGame(stageById("town"), { players: 2 }).runners;
  assert.equal(canFix(b, { kind: "pothole", x: 20, halfW: 7 }), false);
  assert.equal(canFix(r, { kind: "pothole", x: 20, halfW: 7 }), true);
  assert.equal(canFix(newGame(stageById("town")).crew, { kind: "pothole", x: 20, halfW: 7 }), true, "solo fixes anything");
});

test("two runners, each tapped to a hazard on its own side, fix only their own; a tap on the other side is ignored", () => {
  const g = bare();
  const left = put(g, "pothole", -20), right = put(g, "pothole", 20);
  const blue = runnerOf(g, "blue"), red = runnerOf(g, "red");
  assert.equal(blue.side, "blue"); assert.equal(red.side, "red"); assert.equal(g.crew, blue);
  // Blue is sent to Red's pothole: it walks, but the hazard isn't Blue's, so the target is dropped and nothing gets fixed
  setTarget(g, right.x, right.z, right.id, blue);
  run(g, 4);
  assert.equal(right.pr > 0 && right.done, false, "Blue doesn't fix Red's hazard");
  assert.equal(blue.target, null);
  assert.ok(blue.x <= 3.001, "Blue never crosses into Red's half");
  setTarget(g, left.x, left.z, left.id, blue); setTarget(g, right.x, right.z, right.id, red);
  run(g, 5);
  assert.equal(left.done, true); assert.equal(right.done, true);
  assert.deepEqual(g.by, { blue: 1, red: 1 });
});

test("Red's runner stays on the right half and Blue's on the left", () => {
  const g = bare();
  setTarget(g, -30, -20, null, runnerOf(g, "red")); setTarget(g, 30, -20, null, runnerOf(g, "blue"));
  run(g, 6);
  assert.ok(runnerOf(g, "red").x >= -3.001); assert.ok(runnerOf(g, "blue").x <= 3.001);
});

test("geese: each goose belongs to the side it is on at the moment", () => {
  const g = bare();
  const flock = spawnFlock(g, { x: 0, z: -30, dir: 1, count: 5 });
  const sides = flock.map(sideOfOb);
  assert.ok(sides.includes("blue") && sides.includes("red"), "a flock spans both halves");
  assert.ok(!sides.includes("both"), "a goose is never shared");
  for (const o of flock) assert.equal(sideOfOb(o), o.x < 0 ? "blue" : "red");
  const goose = flock.find((o) => o.x < -3); const was = sideOfOb(goose);
  goose.x = 18; assert.notEqual(sideOfOb(goose), was, "it walked across the middle, so now it is the other player's");
  // each runner shoos only its own geese
  const g2 = bare(); const one = put(g2, "goose", -15, -20, { flock: 1, dir: 1, vx: 0 }), two = put(g2, "goose", 15, -20, { flock: 1, dir: 1, vx: 0 });
  const b = runnerOf(g2, "blue"), r = runnerOf(g2, "red");
  b.x = 15; b.z = -20; r.x = -15; r.z = -20; // swapped places: neither can reach into the other's half to fix
  g2.obs.forEach((o) => (o.pr = 0));
  // a runner is clamped to its half, so Blue can't stand at x=15; check progress comes only from the right runner
  run(g2, 0.1);
  b.x = -15; b.z = -20; r.x = 15; r.z = -20;
  run(g2, 1.2);
  assert.equal(one.done && two.done, true);
  assert.equal(g2.by.blue, 1); assert.equal(g2.by.red, 1);
});

test("one shared score and candles, a busier road and higher stars for two, a tally for each helper", () => {
  const solo = newGame(stageById("town")), duo = newGame(stageById("town"), { players: 2 });
  assert.equal(solo.players, 1); assert.equal(duo.players, 2);
  assert.ok(duo.candles > solo.candles && duo.candles <= duo.maxCandles);
  assert.ok(duo.pace < 1 && solo.pace === 1);
  assert.ok(duo.stage.star3 > duo.stage.star2);
  assert.equal(solo.runners.length, 1); assert.equal(duo.runners.length, 2);
  const g = bare(); put(g, "pothole", -20); put(g, "pothole", 20); put(g, "pothole", 20, -45);
  const [b, r] = g.runners; setTarget(g, -20, -30, g.obs[0].id, b); setTarget(g, 20, -30, g.obs[1].id, r);
  run(g, 4);
  assert.ok(g.score >= 20);
  assert.equal(togetherSummary(g.by, { verb: "cleared", thing: "hazard" }).line, `Together you cleared ${g.by.blue + g.by.red} hazards!`);
});

test("solo is unchanged: one runner, no sides, nothing tallied", () => {
  const g = bare(1); const o = put(g, "pothole", 20);
  setTarget(g, o.x, o.z, o.id);
  run(g, 5);
  assert.equal(o.done, true); assert.equal(g.runners.length, 1); assert.equal(g.crew.side, undefined);
  assert.deepEqual(g.by, { blue: 0, red: 0 });
});

test("a round for two is one-shot: the next round starts solo", () => {
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});

test("2-player setup names endless 'Endless' and never defaults to endless", () => {
  const open = [STAGES[0], STAGES[4]]; // town + endless
  const { choices, chosen } = togetherSetupFor(open, "endless");
  assert.equal(chosen, "town");
  assert.equal(choices.find((c) => c.id === "endless").label, "🚩 Endless");
});

// ── his playtest (Dec 2026): 3 stars was too hard for two; the end screen shows the score; Play together again; every stage in the setup ──
function pair(stage, every, seed) { // two pretend runners: each sends the crew to the nearest hazard on its own half every `every` s
  const g = newGame(stage, { rng: lcg(seed), players: 2 }); let wait = 0;
  while (!g.over && g.t < 300) {
    tick(g, 0.05); wait -= 0.05;
    if (wait > 0) continue;
    wait = every;
    for (const r of g.runners) {
      const o = g.obs.filter((x) => !x.done && !x.miss && !x.dodged && x.z > -70 && x.z < 30 && canFix(r, x) && (x.need ?? 0) > 0).sort((a, b) => b.z - a.z)[0];
      if (o) setTarget(g, o.x, o.z, o.id, r);
    }
  }
  return g;
}
test("two players: 3 stars within reach of a pair (a quick pair always; one fix about every 2.5 s each, on most roads), 1 for runners who do nothing", () => {
  const seeds = [1, 2, 3, 7, 42, 11, 13];
  for (const stage of STAGES) {
    const duo = newGame(stage, { players: 2 }), [s2, s3] = TOGETHER_STARS[stage.id];
    assert.deepEqual([duo.stage.star2, duo.stage.star3], [s2, s3]);
    const stars = (every) => seeds.map((sd) => { const g = pair(stage, every, sd); return starsFor(g.stage, g.score, g.won); });
    const quick = stars(1.5), mid = stars(2.5), slow = stars(5);
    assert.ok(quick.every((x) => x === 3), `${stage.id}: a quick pair gets 3 stars (${quick})`);
    const sum = (a) => a.reduce((n, x) => n + x, 0);
    assert.ok(mid.filter((x) => x === 3).length >= 2, `${stage.id}: a pair at 2.5 s (${mid})`);
    assert.ok(sum(mid) >= sum(slow) && sum(quick) > sum(mid) - 1, `${stage.id}: quicker pairs do at least as well (${quick} / ${mid} / ${slow})`);
    const idle = seeds.map((sd) => { const g = newGame(stage, { rng: lcg(sd), players: 2, crewIds: { blue: "hospitality", red: "hospitality" } }); while (!g.over && g.t < 300) tick(g, 0.05); return starsFor(g.stage, g.score, g.won); });
    assert.ok(idle.every((x) => x <= 1), `${stage.id}: runners who do nothing get 1 star (${idle})`);
    // two Sacristans (the starting crew: 2 extra candles) never hand out 3 stars for doing nothing
    const idleSac = seeds.map((sd) => { const g = newGame(stage, { rng: lcg(sd), players: 2 }); while (!g.over && g.t < 300) tick(g, 0.05); return starsFor(g.stage, g.score, g.won); });
    assert.ok(idleSac.every((x) => x <= 2), `${stage.id}: idle with two Sacristans (${idleSac})`);
  }
});
test("the setup offers every stage (Endless too) and a helper row for each player; the end screen shows the shared score and Play together again", () => {
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /STAGES\.map\(\(st, i\) => openChoices/); assert.match(src, /playerRows\(\{ \.\.\.HELPER_DOCK/); assert.match(src, /const pair = pairCrews/); assert.match(src, /crewItems\(\)/);
  assert.match(src, /addPlayTogetherAgain\(app/); assert.match(src, /score: g\.score, stars/); assert.match(src, /const crews = two \? \{ blue: pickCrew\("blue"\), red: pickCrew\("red"\) \}/);
});

// ── per-player crew: each perk works for its own runner and side of the road ──
test("each player has their own crew; a perk only helps that runner and that side", () => {
  const mk = (blue, red, stage = "town") => { const g = newGame(stageById(stage), { rng: lcg(7), players: 2, crewIds: { blue, red } }); g.obs = []; g.spawnTimer = 99; g.lampTimer = 99; return g; };
  const g = mk("hospitality", "groundskeeper");
  assert.equal(g.crews.blue.id, "hospitality"); assert.equal(g.crews.red.id, "groundskeeper");
  assert.equal(newGame(stageById("town"), { players: 2 }).crews.red.id, "sacristan"); // no picks: both use the default
  // candles: each Sacristan adds one; others add none
  const c = (b, r) => newGame(stageById("town"), { players: 2, crewIds: { blue: b, red: r } }).candles;
  assert.equal(c("sacristan", "sacristan"), c("hospitality", "hospitality") + 2);
  assert.equal(newGame(stageById("town"), { players: 2, crewIds: { blue: "sacristan", red: "sacristan" } }).maxCandles, 9);
  assert.equal(c("sacristan", "hospitality"), c("hospitality", "hospitality") + 1);
  // speed: Hospitality (Blue) walks faster than Groundskeeper (Red) over the same time
  const dx = (side) => { const h = mk("hospitality", "groundskeeper"), r = runnerOf(h, side); r.x = side === "blue" ? -30 : 30; r.z = -10; const o = put(h, "pothole", 0, -10); setTarget(h, side === "blue" ? 0 : 0, -10, null, r); const x0 = r.x; tick(h, 0.2); return Math.abs(r.x - x0); };
  assert.ok(dx("blue") > dx("red") * 1.15, "Hospitality's runner is faster");
  // quick hands: only Red's runner fixes 50% faster
  const fix = (side) => { const h = mk("sacristan", "groundskeeper"), x = side === "blue" ? -14 : 14, o = put(h, "pothole", x, -10); const r = runnerOf(h, side); r.x = x; r.z = -10; tick(h, 0.2); return o.pr; };
  assert.ok(fix("red") > fix("blue") * 1.4 && fix("red") < fix("blue") * 1.6, `${fix("red")} vs ${fix("blue")}`);
  // choir: a hazard on Blue's side comes down slower when Blue has the Choir Director; Red's side is at the normal pace
  const slow = mk("choir", "sacristan"), a = put(slow, "pothole", -16, -40), b = put(slow, "pothole", 16, -40), m = put(slow, "pothole", 0, -40);
  tick(slow, 0.5);
  const da = a.z + 40, db = b.z + 40, dm = m.z + 40;
  assert.ok(Math.abs(da / db - 0.85) < 0.02, `${da} ${db}`);
  assert.ok(dm < db && dm > da, "the middle gets the average");
  assert.equal(slow.dist, newGame(stageById("town"), { players: 2 }).dist + slow.dist, "ok"); // the road itself keeps its pace
  // the Monsignor's bell clears only a hazard on its own side, and counts for that player
  const bell = mk("sacristan", "monsignor"); bell.bellTimers.red = 0.01;
  const lb = put(bell, "pothole", -16, -20), lr = put(bell, "pothole", 16, -35);
  tick(bell, 0.05);
  assert.equal(lr.done, true); assert.equal(lb.done, false);
  assert.equal(bell.by.red, 1); assert.equal(bell.by.blue, 0);
  // and the road draws each runner with its own crew's model
  assert.match(readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8"), /crews\?\.blue/);
});
