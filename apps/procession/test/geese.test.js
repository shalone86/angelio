// The flock of geese: four sculpted geese that fit the road, and a flock whose geese each have their own fix meter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAnimalGroup, variantsOf, animalVariantById, VOX_SCALE } from "../public/js/animals.js";
import { roadScale, ROAD_LENGTH } from "../public/js/critters.js";
import { STAGES, stageById } from "../public/js/stages.js";
import {
  LANE_X, FRONT_Z, SPAWN_Z, KINDS, MOVING_KINDS, GOOSE_GAP, GOOSE_WALK, FLOCK_BONUS, FLOCK_AFTER, FLOCK_EVERY,
  GEESE_INTRO, GEESE_LINES, GEESE_DONE,
  newGame, tick, spawnFlock, canFlock, pickKind,
} from "../public/js/procession.js";

// a tiny stand-in for three.js: enough for buildAnimalGroup to run
const THREE = {
  Group: class { constructor() { this.children = []; this.userData = {}; this.position = { set() {} }; this.scale = { setScalar() {} }; } add(c) { this.children.push(c); } },
  Mesh: class { constructor(g, m) { this.g = g; this.m = m; this.scale = { set() {} }; this.position = { set() {} }; } },
};
const build = (v) => buildAnimalGroup(THREE, v, { box: {}, mat: (c) => c, basicMat: (c) => c });
const lcg = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const bare = (stage = "market", rng = lcg(5)) => { const g = newGame(stageById(stage), { rng }); g.obs = []; g.spawnTimer = 99; g.lampTimer = 99; return g; };
const geese = (g) => g.obs.filter((o) => o.kind === "goose");

test("four geese: grey, white farm, Canada and a gosling, each a goose with a neck, wings and a bill", () => {
  assert.deepEqual(variantsOf("goose").map((v) => v.id), ["goose-a", "goose-b", "goose-c", "goose-d"]);
  assert.deepEqual(variantsOf("goose").map((v) => v.name), ["Grey Goose", "White Farm Goose", "Canada Goose", "Gosling"]);
  for (const v of variantsOf("goose")) {
    const g = build(v), b = g.userData.bounds;
    assert.deepEqual(Object.keys(g.userData.parts).sort(), ["head", "wingL", "wingR"], `${v.id} has a neck/head and two wings that can move`);
    assert.ok(b.w > 0 && b.d > 0 && b.h > 0, v.id);
    assert.ok(v.boxes.length >= 12 && v.boxes.every((x) => x.length >= 7), v.id);
    assert.equal(v.sound, "goose");
  }
  const colors = new Set(variantsOf("goose").map((v) => v.boxes[8][6])); // the body
  assert.equal(colors.size, 4, "four different looks");
  assert.equal(VOX_SCALE.goose, 3);
});

test("geese fit the road: adults about the size of a cat, the gosling half that, none taller than the road's people", () => {
  const len = (id) => { const v = animalVariantById(id), b = build(v).userData.bounds, k = roadScale("goose", b, id); return { d: b.d * k, h: b.h * k }; };
  for (const id of ["goose-a", "goose-b", "goose-c"]) {
    const { d, h } = len(id);
    assert.ok(Math.abs(d - ROAD_LENGTH.goose) < 1e-9, id);
    assert.ok(h < 7.5, `${id} is ${h.toFixed(1)} tall`);
  }
  const g = len("goose-d");
  assert.ok(g.d < ROAD_LENGTH.goose * 0.7 && g.h < 4.5, "a gosling is small");
});

test("a flock is 3 to 5 geese in single file, a lane-width apart, each gosling following an adult", () => {
  for (let seed = 1; seed < 40; seed++) {
    const g = bare("market", lcg(seed));
    const flock = spawnFlock(g, { x: 0, dir: seed % 2 ? 1 : -1 });
    assert.ok(flock.length >= 3 && flock.length <= 5, `flock of ${flock.length}`);
    const adults = flock.filter((o) => !o.gosling), kids = flock.filter((o) => o.gosling);
    assert.ok(adults.length >= 2 && kids.length <= 2);
    const xs = adults.map((o) => o.x).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(Math.abs(xs[i] - xs[i - 1] - GOOSE_GAP) < 1e-9, "one lane-width between adults");
    for (const k of kids) {
      const mum = flock.find((o) => o.id === k.follows);
      assert.ok(mum && !mum.gosling, "a gosling follows an adult");
      assert.ok(Math.sign(mum.x - k.x) === Math.sign(mum.dir), "…walking behind her");
      assert.equal(k.variant, "goose-d");
    }
    assert.ok(["goose-a", "goose-b", "goose-c"].includes(adults[0].variant));
    assert.equal(new Set(adults.map((o) => o.variant)).size, 1, "one adult style per flock");
    assert.ok(flock.every((o) => o.vx === o.dir * GOOSE_WALK && Math.abs(o.vx) < 3 && o.flock === flock[0].flock));
    assert.ok(flock.every((o) => !MOVING_KINDS.has(o.kind) && o.pr === 0 && !o.done));
  }
  assert.ok(KINDS.goose.need < KINDS.pothole.need && KINDS.goose.need < KINDS.wanderer.need, "meters shorter than other single hazards");
});

test("each goose has its own meter: the runner shoos only the nearest goose in reach, and each one honks off the road", () => {
  const g = bare();
  const [a, b] = spawnFlock(g, { x: 0, z: -20, dir: 1, count: 3 }).filter((o) => !o.gosling);
  for (const o of geese(g)) o.vx = 0;
  g.crew.x = a.x + 4; g.crew.z = a.z; // right beside the first, the second a lane away
  for (let i = 0; i < 4; i++) tick(g, 0.05);
  assert.ok(a.pr > 0 && b.pr === 0, "only the nearest goose fills");
  assert.equal(g.crew.fixingId, a.id);
  let fixed = null;
  for (let i = 0; i < 20 && !fixed; i++) fixed = tick(g, 0.05).find((e) => e.type === "fixed");
  assert.ok(fixed && fixed.o === a && a.done, "shooed");
  assert.ok(Math.abs(a.vx) > 20 && Math.sign(a.vx) === a.dir, "and hurries off the way it was walking");
  assert.ok(!b.done && b.pr === 0 && geese(g).filter((o) => !o.done).length === geese(g).length - 1, "the others still have their full meters");
});

test("the flock only stops blocking when every goose is shooed (then a bonus), and geese on the road block their lane", () => {
  const g = bare();
  const flock = spawnFlock(g, { x: 0, z: -30, dir: 1, count: 4 });
  const events = [];
  let clear = null;
  for (const o of flock) { // shoo them one by one, as the runner would
    assert.ok(!clear, "no bonus before the last goose");
    o.pr = o.need;
    g.crew.x = o.x; g.crew.z = o.z;
    for (const e of tick(g, 0.016)) { events.push(e); if (e.type === "flockClear") clear = e; }
    assert.ok(o.done || o.pr >= o.need);
  }
  assert.ok(clear && clear.pts === FLOCK_BONUS && clear.n === 4, "cleared once all four were shooed");
  assert.equal(events.filter((e) => e.type === "flockClear").length, 1);

  // an unshooed goose in the procession's lane costs a candle; one in another lane doesn't; a shooed one never does
  const run = (x, shoo) => {
    const h = bare();
    const o = spawnFlock(h, { x, z: FRONT_Z - 12, dir: 1, count: 3 }).find((m) => !m.gosling);
    h.obs = [o]; o.vx = 0; o.x = x; o.z = FRONT_Z - 4;
    if (shoo) { o.done = true; o.vx = 30; }
    h.procLane = 1; h.procX = LANE_X[1]; h.crew.x = 30; h.crew.z = -60;
    const before = h.candles;
    for (let i = 0; i < 20; i++) tick(h, 0.05);
    return before - h.candles;
  };
  assert.equal(run(LANE_X[1] + 2, false), 1, "blocks its lane");
  assert.equal(run(LANE_X[0], false), 0, "another lane is free");
  assert.equal(run(LANE_X[1] + 2, true), 0, "shooed geese don't");
});

test("geese bumping the procession together cost one candle, not one each", () => {
  const g = bare();
  for (const x of [-4, 4]) { const o = spawnFlock(g, { x, z: FRONT_Z - 6, dir: 1, count: 3 })[0]; o.vx = 0; o.x = x; o.z = FRONT_Z - 5; }
  g.obs.forEach((o, i) => { o.flock = 1; o.x = i ? 6 : -5; o.z = FRONT_Z - 5 - (i > 1 ? 30 : 0); o.vx = 0; });
  g.crew.x = 30; g.crew.z = -60;
  const before = g.candles;
  for (let i = 0; i < 12; i++) tick(g, 0.05);
  assert.equal(before - g.candles, 1);
});

test("a flock never comes in the first minute, never on Parish Town, never right after a big obstacle or another flock", () => {
  assert.ok(!stageById("town").kinds.includes("geese") && !stageById("night").kinds.includes("geese"));
  for (const id of ["market", "river", "endless"]) assert.ok(stageById(id).kinds.includes("geese"), id);

  const g = bare("endless");
  g.elapsed = FLOCK_AFTER - 1;
  assert.equal(canFlock(g), false, "not in the first minute");
  g.elapsed = FLOCK_AFTER + 1;
  assert.equal(canFlock(g), true);
  g.obs = [{ kind: "truck", done: false, z: SPAWN_Z + 10 }];
  assert.equal(canFlock(g), false, "not right after a truck");
  g.obs = [{ kind: "pothole", done: false, z: SPAWN_Z + 10 }];
  assert.equal(canFlock(g), true, "a pothole is no problem");
  g.stormTimer = 3; assert.equal(canFlock(g), false, "not in a storm"); g.stormTimer = 0;
  spawnFlock(g, { x: 0, dir: 1 });
  assert.equal(canFlock(g), false, "not while a flock is on the road");
  g.obs = [];
  g.elapsed += FLOCK_EVERY - 1; assert.equal(canFlock(g), false, "nor soon after");
  g.elapsed += 2; assert.equal(canFlock(g), true);
  const shortStage = bare("river"); shortStage.elapsed = 79; assert.equal(canFlock(shortStage), false, "not in the last seconds of a timed stage");
  shortStage.elapsed = 65; assert.equal(canFlock(shortStage), true);
  // pickKind never offers geese until allowed
  const early = bare("market"); early.elapsed = 10;
  for (let i = 0; i < 300; i++) assert.notEqual(pickKind(early), "geese");
  const late = bare("market", lcg(9)); late.elapsed = 62;
  assert.ok(Array.from({ length: 300 }, () => pickKind(late)).includes("geese"), "once allowed, geese are one of the choices");
});

test("playing Market Day and River Crossing: never a flock before 60 s, at most one a run, and most runs get one", () => {
  for (const id of ["market", "river"]) {
    let runs = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const g = newGame(stageById(id), { rng: lcg(seed) });
      const flocks = [];
      for (let t = 0; t < (g.stage.length - 1) * 20 && !g.over; t++) {
        g.candles = 5; // (never ends the run)
        for (const e of tick(g, 0.05)) if (e.type === "flock") flocks.push({ ...e, at: g.elapsed });
      }
      assert.ok(flocks.length <= 1, `${id} seed ${seed}: ${flocks.length} flocks`);
      for (const f of flocks) assert.ok(f.at >= FLOCK_AFTER && f.n >= 3 && f.n <= 5, `${id} ${f.at}`);
      runs += flocks.length;
    }
    assert.ok(runs >= 12, `${id}: ${runs} of 30 runs had a flock`);
  }
  assert.ok(GEESE_INTRO.includes("flock of geese") && GEESE_INTRO.includes("Shoo each one"));
  assert.ok(GEESE_LINES.length >= 4 && new Set(GEESE_LINES).size === GEESE_LINES.length && GEESE_DONE.length >= 3);
  // Feast Procession: flocks keep coming, at least FLOCK_EVERY seconds apart
  const e = newGame(stageById("endless"), { rng: lcg(11) }), times = [];
  for (let t = 0; t < 300 * 20 && !e.over; t++) { e.candles = 5; for (const ev of tick(e, 0.05)) if (ev.type === "flock") times.push(e.elapsed); }
  assert.ok(times.length >= 3 && times[0] >= FLOCK_AFTER, `endless flocks at ${times.map((x) => x | 0)}`);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= FLOCK_EVERY - 0.1);
  assert.ok(STAGES.every((s) => s.kinds.every((k) => k === "geese" || KINDS[k])));
});

test("over many flocks all three adult styles appear, and goslings turn up", () => {
  const styles = new Set(); let kids = 0;
  for (let seed = 1; seed < 60; seed++) {
    const flock = spawnFlock(bare("market", lcg(seed)), { x: 0 });
    styles.add(flock.find((o) => !o.gosling).variant);
    kids += flock.filter((o) => o.gosling).length;
  }
  assert.deepEqual([...styles].sort(), ["goose-a", "goose-b", "goose-c"]);
  assert.ok(kids > 0);
});
