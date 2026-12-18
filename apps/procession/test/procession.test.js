import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, stageById, isOpen } from "../public/js/stages.js";
import { CREW, crewById, crewOpen } from "../public/js/crew.js";
import {
  LANE_X, ROAD_HALF, FRONT_Z, SPAWN_Z, SIDEWALK_X, CHURCH_STOP_Z,
  KINDS, MOVING_KINDS,
  newGame, tick, steerProcession, setTarget, setStick,
  starsFor, multiplierOf,
} from "../public/js/procession.js";

test("Procession catalog has 5 stages, 5 crew, 2-star stage and 3-star crew unlock rules", () => {
  assert.equal(STAGES.length, 5);
  assert.equal(CREW.length, 5);

  const stars0 = () => 0;
  assert.equal(isOpen(0, stars0), true);
  assert.equal(isOpen(1, stars0), false);
  assert.equal(isOpen(4, stars0), false);
  assert.equal(crewOpen(crewById("sacristan"), stars0), true);
  assert.equal(crewOpen(crewById("hospitality"), stars0), false);

  const starsTown2 = (st) => (st.id === "town" ? 2 : 0);
  assert.equal(isOpen(1, starsTown2), true);
  assert.equal(isOpen(4, starsTown2), true);
  assert.equal(crewOpen(crewById("hospitality"), (id) => (id === "town" ? 2 : 0)), false);
  assert.equal(crewOpen(crewById("hospitality"), (id) => (id === "town" ? 3 : 0)), true);

  assert.equal(starsFor(stageById("town"), 900, true), 3);
  assert.equal(starsFor(stageById("town"), 400, true), 2);
  assert.equal(starsFor(stageById("town"), 10, true), 1);
  assert.equal(starsFor(stageById("endless"), 50, false), 0);
});

test("procession lane steering dodges single-lane hazards without losing candles", () => {
  const g = newGame(stageById("town"));
  assert.equal(g.procLane, 1);
  assert.equal(g.candles, 6); // sacristan starts with +1 candle

  assert.equal(steerProcession(g, -1, true), true);
  assert.equal(g.procLane, 0);
  assert.equal(steerProcession(g, -1, true), false);

  g.obs = [{
    id: 99, kind: "car", cat: "crowd", x: LANE_X[1], z: FRONT_Z - 24, halfW: 8.2, halfZ: 8.5,
    need: 2.0, pts: 40, hz: true, slow: 1, boss: false, moveOut: 14, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0,
  }];

  let dodgedEv = null;
  for (let i = 0; i < 60; i++) {
    const ev = tick(g, 0.05);
    dodgedEv ??= ev.find((e) => e.type === "dodged");
  }
  assert.ok(dodgedEv, "car passed safely without hitting left-steered procession");
  assert.equal(g.candles, 6);
  assert.equal(g.dodges, 1);

  steerProcession(g, 0, false);
  g.obs.push({
    id: 100, kind: "car", cat: "crowd", x: LANE_X[0], z: FRONT_Z - 24, halfW: 8.2, halfZ: 8.5,
    need: 2.0, pts: 40, hz: true, slow: 1, boss: false, moveOut: 14, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0,
  });
  let hitEv = null;
  for (let i = 0; i < 60; i++) {
    const ev = tick(g, 0.05);
    hitEv ??= ev.find((e) => e.type === "stumble");
  }
  assert.ok(hitEv);
  assert.equal(g.candles, 5);
});

test("crew facing looks away (PI) when idle, walking ahead, or fixing, and faces screen (0) only when returning toward procession", () => {
  const g = newGame(stageById("town"));
  assert.ok(Math.abs(g.crew.dir - Math.PI) < 0.01, "starts facing away up the road");

  const starter = g.obs[0];
  setTarget(g, starter.x, starter.z, starter.id);
  tick(g, 0.05);
  assert.ok(Math.abs(Math.abs(g.crew.dir) - Math.PI) < 0.15, "faces away while running up to pothole");

  // Reaches right on top of the clicked item (distance === 0), stays facing away while riding/fixing, and finishes in one tap
  let fixedEv = null;
  let minStarterDist = Infinity;
  let postArrivalBadDir = 0;
  for (let i = 0; i < 60; i++) {
    const ev = tick(g, 0.05);
    fixedEv ??= ev.find((e) => e.type === "fixed");
    if (!starter.done) {
      const dist = Math.hypot(g.crew.x - starter.x, g.crew.z - starter.z);
      minStarterDist = Math.min(minStarterDist, dist);
      if (dist <= 0.1 && Math.abs(g.crew.dir - Math.PI) >= 0.01) postArrivalBadDir++;
    }
  }
  assert.ok(fixedEv);
  assert.ok(minStarterDist <= 0.01, `lands squarely on top of item (got minDist=${minStarterDist})`);
  assert.equal(postArrivalBadDir, 0, "keeps facing away (PI) while riding and fixing");
  assert.equal(g.score, 10);
  assert.ok(Math.abs(g.crew.dir - Math.PI) < 0.01, "faces away again once stopped");

  // Dog chase (obId: null) goes to clicked spot (scrolling forward in z) without sideways heat-seeking
  const dog = {
    id: 200, kind: "dog", cat: "crowd", x: -16, z: -20, halfW: 3.4, halfZ: 3.4,
    need: 1.5, pts: 30, hz: true, slow: 1, boss: false, moveOut: 14, pr: 0, done: false, miss: false, dodged: false, vx: 18, targetX: null, tintIdx: 0,
  };
  g.obs.push(dog);
  const clickedX = dog.x;
  setTarget(g, clickedX, dog.z, null);
  for (let i = 0; i < 30; i++) tick(g, 0.05);
  assert.ok(Math.abs(g.crew.x - clickedX) < 1.0 && Math.abs(dog.x - clickedX) > 4, "chases clicked dog spot without heat-seeking sideways");

  // Walk straight back toward the procession (+Z) -> faces toward camera (0)
  setTarget(g, g.crew.x, g.crew.z + 20, null);
  tick(g, 0.05);
  assert.ok(Math.abs(g.crew.dir) < 0.1, "faces camera only while walking back toward procession");

  setStick(g, 0, -1);
  tick(g, 0.05);
  assert.ok(Math.abs(Math.abs(g.crew.dir) - Math.PI) < 0.01);
});

test("unlockable crew passive perks work (Monsignor Church Bell auto-fix, Choir slowHymn, streak multipliers)", () => {
  const gMon = newGame(stageById("market"), { crewId: "monsignor" });
  assert.equal(gMon.candles, 5);
  let bellEv = null;
  for (let i = 0; i < 160; i++) {
    const ev = tick(gMon, 0.05);
    bellEv ??= ev.find((e) => e.type === "bell");
  }
  assert.ok(bellEv, "Monsignor rings Church Bell to clear hazard automatically");

  const gChoir = newGame(stageById("town"), { crewId: "choir" });
  tick(gChoir, 0.05);
  assert.ok(gChoir.speedNow < gChoir.speed);

  gChoir.streak = 25;
  assert.equal(multiplierOf(gChoir), 3);
  assert.ok(SPAWN_Z < 0 && FRONT_Z > 0);
});

test("stationary bossBridge locks 1:1 with road scroll and dynamic moving/expanding hazards behave correctly", () => {
  assert.equal(KINDS.bossBridge.slow ?? 1, 1);
  assert.ok(MOVING_KINDS.has("dog") && MOVING_KINDS.has("cat") && MOVING_KINDS.has("wanderer"));

  const gRiver = newGame(stageById("river"));
  const z0 = -80;
  gRiver.obs.push({
    id: 300, kind: "bossBridge", cat: "hole", x: 0, z: z0,
    halfW: KINDS.bossBridge.halfW, halfZ: KINDS.bossBridge.halfZ, need: KINDS.bossBridge.need,
    pts: 500, hz: true, slow: 1, boss: true, moveOut: 0, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0,
  });
  const dist0 = gRiver.dist;
  for (let i = 0; i < 20; i++) tick(gRiver, 0.05);
  const bridge = gRiver.obs.find((o) => o.id === 300);
  assert.ok(bridge && Math.abs((bridge.z - z0) - (gRiver.dist - dist0)) < 0.01, "bridge travels at exact road speed (zero drift)");

  // Wanderer paces & bounces off road edge; cat alternates dashing & pausing; puddle widens across lanes inside curbs
  const gDyn = newGame(stageById("market"), { rng: () => 0.1 });
  gDyn.obs = [
    { id: 301, kind: "wanderer", cat: "crowd", x: ROAD_HALF - 5.1, z: -40, halfW: 5, halfZ: 5, need: 0.7, pts: 25, hz: true, slow: 1, boss: false, moveOut: 18, pr: 0, done: false, miss: false, dodged: false, vx: 12, targetX: null, tintIdx: 0 },
    { id: 302, kind: "cat", cat: "crowd", x: 0, z: -50, halfW: 4.6, halfZ: 4.2, need: 0.6, pts: 35, hz: true, slow: 1, boss: false, moveOut: 28, pr: 0, done: false, miss: false, dodged: false, vx: 0, dashDir: 1, dashPause: 0.1, dashRun: 0, targetX: null, tintIdx: 0 },
    { id: 303, kind: "puddle", cat: "hole", x: -LANE_X[2], z: -60, halfW: 6.5, halfZ: 5.5, need: 1.05, pts: 25, hz: true, slow: 1, boss: false, moveOut: 0, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0 },
  ];
  // Sidewalk puddle starting at x = -20 grows past 18 halfW and shifts inward to stay within [-ROAD_HALF, ROAD_HALF]
  for (let i = 0; i < 10; i++) tick(gDyn, 0.05);
  const wand1 = gDyn.obs.find((o) => o.id === 301);
  assert.ok(wand1.vx < 0 && Math.abs(wand1.x) <= ROAD_HALF - wand1.halfW + 0.01, "wanderer bounces off right curb");
  for (let i = 0; i < 110; i++) tick(gDyn, 0.05);
  const wand2 = gDyn.obs.find((o) => o.id === 301);
  const cat = gDyn.obs.find((o) => o.id === 302);
  const pud = gDyn.obs.find((o) => o.id === 303);
  assert.ok(wand2.vx > 0 && Math.abs(wand2.x) <= ROAD_HALF - wand2.halfW + 0.01, "wanderer paces back after bouncing off left curb");
  assert.ok(cat.x !== 0, "cat dashes horizontally");
  assert.ok(pud.halfW > 18 && pud.x - pud.halfW >= -ROAD_HALF - 0.01 && pud.x + pud.halfW <= ROAD_HALF + 0.01, "puddle spreads across adjacent lanes inside curbs");
});

test("Candlelight Vigil has fair lamp intervals and wind gust blows out at most one far lamp", () => {
  const g = newGame(stageById("night"));
  assert.ok(KINDS.lamp.need <= 0.5);
  g.obs = [
    { id: 401, kind: "lamp", cat: "lamp", x: SIDEWALK_X, z: -40, halfW: 4.5, halfZ: 4.5, need: KINDS.lamp.need, pts: 20, hz: false, slow: 1, boss: false, moveOut: 0, pr: KINDS.lamp.need, done: true, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0 },
    { id: 402, kind: "lamp", cat: "lamp", x: -SIDEWALK_X, z: -20, halfW: 4.5, halfZ: 4.5, need: KINDS.lamp.need, pts: 20, hz: false, slow: 1, boss: false, moveOut: 0, pr: KINDS.lamp.need, done: true, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: 0 },
  ];
  g.windTimer = 0.02;
  const ev = tick(g, 0.05);
  const windEv = ev.find((e) => e.type === "wind");
  assert.ok(windEv);
  assert.equal(windEv.count, 1, "at most 1 far lamp blown dark per gust");
  assert.equal(g.obs.find((o) => o.id === 401).done, false, "further up-road lamp blown dark");
  assert.equal(g.obs.find((o) => o.id === 402).done, true, "closer lamp stays lit");
});

test("timed stages end at the parish church while Endless never spawns a finish church", () => {
  const g = newGame(stageById("town"));
  g.elapsed = g.stage.length - 6;
  tick(g, 0.05);
  assert.ok(g.churchZ != null && g.churchZ < CHURCH_STOP_Z, "church appears down the road near stage end");
  const z1 = g.churchZ;
  const d1 = g.dist;
  tick(g, 0.05);
  assert.ok(Math.abs((g.churchZ - z1) - (g.dist - d1)) < 0.01, "church approaches 1:1 with road scroll");

  // Crossing stage length starts church arrival finale and ends with win after 2.2s
  g.elapsed = g.stage.length - 0.02;
  const evArrive = tick(g, 0.05);
  assert.equal(g.arriving, true);
  assert.equal(g.churchZ, CHURCH_STOP_Z);
  assert.equal(g.procLane, 1);
  assert.ok(evArrive.some((e) => e.type === "church"));

  let endEv = null;
  for (let i = 0; i < 60; i++) {
    const ev = tick(g, 0.05);
    endEv ??= ev.find((e) => e.type === "end");
  }
  assert.ok(endEv && endEv.won === true && endEv.reason === "finish");

  const gEnd = newGame(stageById("endless"));
  gEnd.elapsed = 120;
  tick(gEnd, 0.05);
  assert.equal(gEnd.churchZ, null);
  assert.equal(gEnd.arriving, false);
});

import { CHURCH, CREW_R, outOfChurch } from "../public/js/procession.js";
test("the runner bumps into the church instead of walking through it, and ends on the steps in front of the doors", () => {
  const g = newGame(stageById("town"), { rng: () => 0.5 });
  const inside = () => g.churchZ != null && Math.abs(g.crew.x) < CHURCH.halfW && g.crew.z < g.churchZ + CHURCH.front && g.crew.z > g.churchZ - CHURCH.back;
  let worst = 0, sawChurch = false;
  while (!g.over && g.t < 400) {
    // hold the stick straight up the road (into the church) the whole time
    setStick(g, 0, -1);
    tick(g, 0.05);
    if (g.churchZ != null) sawChurch = true;
    if (inside()) worst++;
  }
  assert.ok(sawChurch, "the church came into view");
  assert.equal(worst, 0, "never inside its walls");
  assert.ok(g.crew.z >= g.churchZ + CHURCH.front + CREW_R - 0.01, "standing in front of the doors at the end");
  // pushed out the nearest way
  g.churchZ = 0; g.crew.x = 17; g.crew.z = -10; outOfChurch(g); assert.equal(g.crew.x, CHURCH.halfW + CREW_R);
  g.crew.x = 2; g.crew.z = -1; outOfChurch(g); assert.equal(g.crew.z, CHURCH.front + CREW_R);
});

test("road obstacles idle when stopped, procession ignores sideways lane shift, and sacristan walk rate is capped", async () => {
  const fs = await import("node:fs");
  const { MODELS, isObstacleWalking, idleSlugFor, capStepDelta } = await import("../public/js/road.js");
  assert.equal(isObstacleWalking({ kind: "person", targetX: 0, vx: 0 }), true);
  assert.equal(isObstacleWalking({ kind: "person", targetX: null, vx: 0, done: false }), false, "person stopped in road idles");
  assert.equal(isObstacleWalking({ kind: "person", targetX: null, vx: 18, done: true }), true, "person walking off road walks");
  assert.equal(isObstacleWalking({ kind: "wanderer", vx: 10.5 }), true);
  assert.equal(isObstacleWalking({ kind: "wanderer", vx: 0 }), false);
  assert.equal(isObstacleWalking({ kind: "cat", vx: 0 }), false);
  assert.equal(isObstacleWalking({ kind: "cat", vx: 24 }), true);

  assert.equal(idleSlugFor("woman-walk"), "woman-idle");
  assert.equal(idleSlugFor("child-girl-walk"), "child-girl-idle");
  for (const s of ["server-cross-idle", "child-idle", "child-girl-idle", "grandfather-idle", "grandmother-idle"]) {
    assert.ok(MODELS.includes(s), `MODELS includes ${s}`);
  }

  // Sacristan (server-walk: cycleLen = 5.25) running 36 u/s at dt=1/60 without cap would step ~0.27/cycle/frame -> capped at 2.5 cycles/sec
  const cycleLen = 5.25;
  const capped = capStepDelta(36 * (1 / 60) / (1.12 * 2.8), 1 / 60, cycleLen, 2.5);
  assert.ok(capped <= cycleLen * 2.5 * (1 / 60) + 1e-9);
  assert.equal(capStepDelta(0.01, 1 / 60, cycleLen, 2.5), 0.01);

  const src = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /pm\.step\(procGroup\.position\.x/);
  assert.match(src, /pm\.step\(0,\s*procGroup\.position\.z/);
});

test("every unlockable advance crew has bespoke idle and walk slugs in road MODELS", async () => {
  const { CREW } = await import("../public/js/crew.js");
  const { MODELS } = await import("../public/js/road.js");
  const fs = await import("node:fs");
  for (const c of CREW) {
    assert.ok(MODELS.includes(`crew-${c.id}-walk`), `MODELS includes crew-${c.id}-walk`);
    assert.ok(MODELS.includes(`crew-${c.id}-idle`), `MODELS includes crew-${c.id}-idle`);
  }
  const src = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.match(src, /\[`crew-\$\{info\.id\}-walk`,\s*info\.voxWalk,\s*info\.voxIdle,\s*`crew-\$\{info\.id\}-idle`\]/);
});
