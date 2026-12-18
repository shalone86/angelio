import { test } from "node:test";
import assert from "node:assert/strict";
import { stepAgents, RADIUS, routeAround, clearWalk, turnToward, planClashes } from "../../kit/steer.js";

const agent = (id, x, z, gx, gz, speed = 14, extra = {}) => ({ id, x, z, goal: gx == null ? null : { x: gx, z: gz }, speed, ...extra });
// run until everyone with a goal has arrived (or `max` seconds), returning the closest any two came and when it ended
function run(agents, max = 20, dt = 0.05) {
  let min = Infinity, t = 0;
  for (; t < max; t += dt) {
    stepAgents(agents, dt);
    for (let i = 0; i < agents.length; i++) for (let j = i + 1; j < agents.length; j++) min = Math.min(min, Math.hypot(agents[i].x - agents[j].x, agents[i].z - agents[j].z));
    if (agents.every((a) => !a.goal)) break;
  }
  return { min, t };
}

test("two people walking straight at each other go past with room to spare", () => {
  const a = agent(1, 0, -20, 0, 20), b = agent(2, 0, 20, 0, -20);
  const { min, t } = run([a, b]);
  assert.ok(!a.goal && !b.goal, "both arrived");
  assert.ok(min > RADIUS * 1.5, `they stayed ${min.toFixed(2)} apart`);
  assert.ok(t < 6, `and got there in ${t.toFixed(1)} s`);
});

test("someone walks around a person standing in the way", () => {
  const stander = agent(9, 0, 0, null, null, 0, { fixed: true }), a = agent(1, 0, -25, 0, 25);
  const { min } = run([stander, a]);
  assert.ok(!a.goal, "arrived");
  assert.ok(min > RADIUS * 1.4, `passed ${min.toFixed(2)} away`);
});

test("a crowd crossing both ways on a path all gets through, without walking through each other much", () => {
  const crowd = [];
  for (let i = 0; i < 6; i++) crowd.push(agent(i, -3 + (i % 3) * 3, -30 - i * 4, -3 + (i % 3) * 3, 30 + i * 3.5, 14 + i));
  for (let i = 0; i < 6; i++) crowd.push(agent(10 + i, 3 - (i % 3) * 3, 30 + i * 4, 3 - (i % 3) * 3, -30 - i * 3.5, 14 + i));
  const { min, t } = run(crowd, 30);
  assert.ok(crowd.every((a) => !a.goal), "everyone arrived");
  assert.ok(min > RADIUS * 0.7, `the closest two came ${min.toFixed(2)} apart`);
  assert.ok(t < 15, `in ${t.toFixed(1)} s`);
});

test("people standing in a line are walked around; people leaving use the other side", () => {
  const line = [0, 1, 2, 3].map((i) => agent(50 + i, ((i * 7) % 3) - 1, -17 - i * 7, null, null, 0, { fixed: true }));
  const leaver = agent(1, 0, -10, 3.8, -75, 18);                  // sent away: walks to the right side of the path, then down it
  const { min } = run([...line, leaver], 20);
  assert.ok(leaver.goal === null && leaver.z < -70 || !leaver.goal, "got away");
  assert.ok(min > RADIUS * 1.3, `${min.toFixed(2)} from the closest person in line`);
});

test("nobody is ever stuck: someone boxed in by people standing still still gets where they're going", () => {
  const wall = [-3, 0, 3].map((x, i) => agent(20 + i, x, 0, null, null, 0, { fixed: true, r: 2.5 }));
  const a = agent(1, 0, -10, 0, 10);
  const { t } = run([...wall, a], 20);
  assert.ok(!a.goal, "arrived");
  assert.ok(t < 12, `after ${t.toFixed(1)} s`);
});

test("a person with no goal stays put, and arriving snaps to the goal", () => {
  const s = agent(1, 5, 5, null, null, 0), w = agent(2, 0, 0, 0, 10);
  let got = [];
  for (let i = 0; i < 20 && !got.includes(w); i++) got = stepAgents([s, w], 0.2);
  assert.deepEqual([s.x, s.z], [5, 5]);
  assert.ok(got.includes(w) && w.z === 10 && w.goal === null);
});

test("someone who ignores the others walks straight, and the others still walk around them", () => {
  const server = agent(1, 0, -20, 0, 20, 10, { ignore: true }), p = agent(2, 0, 20, 0, -20, 10);
  const { min } = run([server, p]);
  assert.ok(!server.goal && !p.goal);
  assert.ok(Math.abs(server.x) < 0.01 || server.x === 0, "he went straight");
  assert.ok(min > RADIUS * 1.2, `and the other went around (${min.toFixed(2)} apart)`);
});

// ── walls, routes, turning, scripted entrances (Dec 18: "spinning around each other or clipping into things") ──
const rack = { x: 0, z: 0, w: 14, d: 4, name: "the rack" };
const inWall = (w, a, r) => a.x > w.x - w.w / 2 - r + 0.02 && a.x < w.x + w.w / 2 + r - 0.02 && a.z > w.z - w.d / 2 - r + 0.02 && a.z < w.z + w.d / 2 + r - 0.02;

test("a clear walk stays a straight walk; a blocked one goes round the corner", () => {
  assert.deepEqual(routeAround({ x: -20, z: 10 }, { x: 20, z: 10 }, [rack], 1.5), [{ x: 20, z: 10 }]);
  const path = routeAround({ x: 0, z: -10 }, { x: 0, z: 10 }, [rack], 1.5);
  assert.ok(path.length === 3, `round one end: ${JSON.stringify(path)}`);
  let p = { x: 0, z: -10 };
  for (const q of path) { assert.ok(clearWalk(p, q, [rack], 1.5), "each leg is clear"); p = q; }
  assert.deepEqual(path.at(-1), { x: 0, z: 10 });
});

test("the way through a door in a long wall", () => {
  // an iconostasis wall to wall with a door 6 wide at x = 12
  const walls = [{ x: -19.5, z: 0, w: 57, d: 1 }, { x: 31.5, z: 0, w: 33, d: 1 }];
  const path = routeAround({ x: -10, z: -6 }, { x: -10, z: 6 }, walls, 1.2);
  assert.ok(path.length >= 2 && path.every((q) => Math.abs(q.z) > 1.2 || (q.x > 9 && q.x < 15)), JSON.stringify(path));
  assert.ok(path.some((q) => q.x > 9 && q.x < 15), "goes through the door");
});

test("walkers go round a wall and are never inside it, even when shoved", () => {
  const a = agent(1, 0, -12, 0, 12, 10, { r: 1.5 }), pusher = agent(2, 9, -4, -9, -4, 10, { r: 1.5 });
  const walls = [rack];
  for (let t = 0; t < 20 && (a.goal || pusher.goal); t += 0.05) {
    stepAgents([a, pusher], 0.05, { walls });
    for (const w of [a, pusher]) assert.ok(!inWall(rack, w, 1.5), `in the rack at ${t.toFixed(2)} (${w.x.toFixed(2)}, ${w.z.toFixed(2)})`);
  }
  assert.ok(!a.goal && !pusher.goal, "both arrived");
});

test("someone is standing on my spot: I stop beside them instead of circling them", () => {
  const stander = agent(9, 0, 0, null, null, 0, { fixed: true }), a = agent(1, 0, -20, 0.5, 0.2, 10);
  let turned = 0, last = null, t = 0;
  for (; t < 10 && a.goal; t += 0.05) {
    stepAgents([stander, a], 0.05);
    if (last != null && a.heading != null) turned += Math.abs(Math.atan2(Math.sin(a.heading - last), Math.cos(a.heading - last)));
    last = a.heading;
  }
  assert.ok(!a.goal && a.short, "stopped short");
  assert.ok(t < 3, `right away (${t.toFixed(1)} s), not after circling`);
  assert.ok(Math.hypot(a.x, a.z) > RADIUS * 1.6, "beside, not inside");
  assert.ok(turned < Math.PI, `without spinning (turned ${turned.toFixed(2)})`);
});

test("two people passing never change their minds about the side (no dancing or spinning)", () => {
  for (const off of [0, 0.3, 0.59, 0.61, 1.2, -1.19]) {
    const a = agent(1, off, -20, off, 20, 10), b = agent(2, 0, 20, 0, -20, 12);
    let flips = 0, sa = 0;
    for (let t = 0; t < 12 && (a.goal || b.goal); t += 1 / 60) {
      stepAgents([a, b], 1 / 60);
      const s = Math.sign(Math.round((a.vx ?? 0) * 10)); if (s && sa && s !== sa) flips++; if (s) sa = s;
    }
    assert.ok(!a.goal && !b.goal, `arrived (offset ${off})`);
    assert.ok(flips <= 2, `offset ${off}: swerved ${flips} times`);
  }
});

test("turning is the short way round and never a snap", () => {
  assert.ok(Math.abs(turnToward(3.1, -3.1, 0.016) - 3.1) < 0.09 && turnToward(3.1, -3.1, 0.016) > 3.1, "across the back the short way");
  assert.equal(turnToward(1, 1.01, 0.1), 1.01);
  assert.ok(Math.abs(turnToward(0, Math.PI, 0.016)) <= 9 * 0.016 + 1e-9);
  assert.equal(turnToward(0.5, null, 0.1), 0.5);
});

test("a scripted entrance is checked on paper: walls and each other", () => {
  const through = [{ name: "server", r: 1.2, x: 0, z: -10, legs: [{ x: 0, z: 10, speed: 5 }] }];
  assert.match(planClashes(through, { walls: [rack] })[0], /server walks into the rack/);
  const round = [{ name: "server", r: 1.2, x: 0, z: -10, legs: routeAround({ x: 0, z: -10 }, { x: 0, z: 10 }, [rack], 1.2).map((p) => ({ ...p, speed: 5 })) }];
  assert.deepEqual(planClashes(round, { walls: [rack] }), []);
  const two = [{ name: "a", r: 1, x: -10, z: 9, legs: [{ x: 10, z: 9, speed: 5 }] }, { name: "b", r: 1, at: 0.5, x: 10, z: 9, legs: [{ x: -10, z: 9, speed: 5 }] }];
  assert.match(planClashes(two)[0], /a and b meet/);
});

test("the games that walk people around each other use the kit's steering, and save it for trips", async () => {
  const fs = await import("node:fs");
  const games = { porter: "gate.js", candles: "church.js", usher: "nave.js" };
  for (const [app, file] of Object.entries(games)) {
    assert.match(fs.readFileSync(new URL(`../../apps/${app}/public/js/${file}`, import.meta.url), "utf8"), /from "\.\/kit\/steer\.js"/, `${app} imports kit/steer.js`);
    assert.match(fs.readFileSync(new URL(`../../apps/${app}/public/sw.js`, import.meta.url), "utf8"), /js\/kit\/steer\.js/, `${app} sw.js lists kit/steer.js`);
    assert.ok(!fs.existsSync(new URL(`../../apps/${app}/public/js/steer.js`, import.meta.url)), `${app} has no copy of its own`);
  }
});

// ── the 3D lessons (his videos): the same route code, inside workshop/three/core.js ──
const fsSync = await import("node:fs");
const coreSrc = fsSync.readFileSync(new URL("../../workshop/three/core.js", import.meta.url), "utf8");
const between = (src) => src.slice(src.indexOf("// <route>"), src.indexOf("// </route>")).split("\n").slice(1).map((l) => l.trim().replace(/^export /, "")).filter(Boolean).join("\n");

test("the 3D lessons carry the kit's route code, word for word", () => {
  const kit = fsSync.readFileSync(new URL("../../kit/steer.js", import.meta.url), "utf8");
  assert.ok(between(kit).includes("function routeAround"));
  assert.equal(between(coreSrc), between(kit), "workshop/three/core.js <route> drifted from kit/steer.js: copy it over, then node tools/lesson3d-sync.mjs");
});

test("a lesson walk: straight when it's clear (nothing changes), round the furniture when it isn't", () => {
  const g = {}; new Function("window", "globalThis", coreSrc)(undefined, g);
  const { walkWay, walkAlong } = g.LessonCore;
  const table = [[0, 0, 1.6, 0.9, 0.5]];                                      // [x, z, width, depth, height], as a set's `solids`
  assert.deepEqual(walkWay([-2, 0, 1.5], [2, 0, 1.5], table), [[2, 1.5]], "past the table: straight");
  assert.deepEqual(walkWay([-2, 0, 1.5], [2, 0, 1.5], undefined), [[2, 1.5]], "a set with no furniture: straight");
  const from = [0, 0, -2], way = walkWay(from, [0, 0, 2], table);
  assert.ok(way.length > 1, "through the table: round it");
  for (let k = 0; k <= 1.0001; k += 0.01) {
    const { pos } = walkAlong(from, way, Math.min(1, k));
    assert.ok(Math.abs(pos[0]) >= 0.8 + 0.18 - 1e-6 || Math.abs(pos[2]) >= 0.45 + 0.18 - 1e-6, `in the table at ${k.toFixed(2)}: ${pos}`);
  }
  const near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 1e-9);
  assert.ok(near(walkAlong(from, way, 1).pos, [0, 0, 2]) && near(walkAlong(from, way, 0).pos, [0, 0, -2]), "starts and ends on the marks");
});
