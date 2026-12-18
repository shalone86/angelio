import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GATES, easterSeason, christmasSeason, easterDate } from "../public/js/gates.js";
import { GATE_THEMES } from "../public/js/gate.js";
import { YARD_STYLES, buildYard } from "../public/js/yard.js";
import { LANES } from "../public/js/yard-kit.js";
import { clearWalk, routeAround } from "../public/js/kit/steer.js";
import { isItemOpen } from "../public/js/kit/unlocks.js";
import { STAGES } from "../public/js/stages.js";

// the real three.js, in node (a tiny pretend page for the glow's canvas)
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };

const KEYS = ["grass", "path", "courtyard", "stone", "stoneDk", "door", "iron", "accent", "roof", "chapel", "bush", "bushTop"];
const HEX = /^#[0-9a-f]{6}$/i;

test("there are 20 gate styles with unique ids; every one has a day and a night palette and a yard", () => {
  assert.equal(GATES.length, 20);
  assert.equal(new Set(GATES.map((g) => g.id)).size, 20);
  assert.equal(new Set(GATES.map((g) => g.name)).size, 20, "names are different");
  for (const g of GATES) {
    const t = GATE_THEMES[g.id];
    assert.ok(t, `${g.id} has no GATE_THEMES palette`);
    for (const mode of ["day", "night"]) for (const k of KEYS) assert.match(t[mode]?.[k] ?? "", HEX, `${g.id} ${mode}.${k}`);
    assert.ok(YARD_STYLES.includes(g.id), `${g.id} has no yard builder in yard.js`);
  }
  assert.deepEqual(YARD_STYLES.filter((id) => !GATES.some((g) => g.id === id)), [], "a yard with no gate style");
});

test("every earnable style has a goal a player can reach", () => {
  const stats = new Set(["welcomed", "sent", "quick", "specials", "streak"]), stages = new Set(STAGES.map((s) => s.id));
  for (const g of GATES.filter((x) => !x.starter)) {
    const goal = g.goal; assert.ok(goal?.title && goal?.text, `${g.id} has no goal`);
    if (goal.stat) { assert.ok(stats.has(goal.stat), `${g.id}: nobody counts "${goal.stat}"`); assert.ok(goal.target >= 1 && goal.target <= 500, `${g.id} target`); }
    else if (goal.stage) { assert.ok(stages.has(goal.stage), `${g.id}: no stage ${goal.stage}`); assert.ok([2, 3].includes(goal.stars)); }
    else { assert.equal(typeof goal.check, "function"); assert.equal(typeof goal.progress, "function"); }
  }
  const stat = (s) => GATES.filter((g) => g.goal?.stat === s).map((g) => g.goal.target);
  assert.ok(Math.min(...GATES.filter((g) => g.goal?.stat).map((g) => g.goal.target)) <= 20, "an easy one to start");
});

test("Easter and Christmas open for everyone in their season, and only then", () => {
  const easter = GATES.find((g) => g.id === "easter"), xmas = GATES.find((g) => g.id === "christmas");
  assert.equal(typeof easter.season, "function"); assert.equal(typeof xmas.season, "function");
  assert.deepEqual(easterDate(2026), [3, 5]); // Western Easter 2026: April 5
  assert.equal(easterSeason(new Date(2026, 3, 5)), true); assert.equal(easterSeason(new Date(2026, 4, 20)), true);
  assert.equal(easterSeason(new Date(2026, 7, 1)), false); assert.equal(easterSeason(new Date(2026, 0, 15)), false);
  assert.equal(christmasSeason(new Date(2026, 11, 6)), true); assert.equal(christmasSeason(new Date(2027, 0, 6)), true);
  assert.equal(christmasSeason(new Date(2026, 11, 5)), false); assert.equal(christmasSeason(new Date(2026, 5, 1)), false);
  const none = { state: { earned: {}, stats: {} }, starsById: () => 0 };
  assert.equal(isItemOpen(xmas, none), christmasSeason(new Date()), "open by the calendar, without earning it");
  assert.equal(isItemOpen(gateOf("castle"), none), false);
});
const gateOf = (id) => GATES.find((g) => g.id === id);

// every yard, built for real: day and night, one gate and two
const mats = new Map(), mat = (hex) => { if (!mats.has(hex)) mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return mats.get(hex); };
const basicMat = (hex) => { const k = "b" + hex; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return mats.get(k); };
const box = new THREE.BoxGeometry(1, 1, 1);
const count = (o) => { let meshes = 0, sprites = 0, lights = 0; o.traverse((c) => { if (c.isMesh || c.isInstancedMesh) meshes++; if (c.isSprite) sprites++; if (c.isLight) lights++; }); return { meshes, sprites, lights }; };
const here = (x, z) => ({ x, z });
for (const g of GATES) for (const night of [false, true]) for (const two of [false, true]) {
  test(`yard ${g.id} ${night ? "night" : "day"} ${two ? "two gates" : "one gate"}: builds, stays cheap, keeps the walking lanes clear, and moves`, () => {
    const group = new THREE.Group(), theme = GATE_THEMES[g.id][night ? "night" : "day"];
    const yard = buildYard({ THREE, group, style: g.id, pal: theme, night, two, mat, basicMat, box });
    const c = count(group);
    assert.ok(c.meshes < 460, `${g.id}: ${c.meshes} meshes is a lot for a phone running two gates`);
    assert.ok(c.sprites < (night ? 70 : 40), `${g.id}: ${c.sprites} glows`);
    assert.equal(c.lights, 0, "no lights of its own (the gate has them)");
    assert.ok(yard.boxes() < 3600, `${g.id}: ${yard.boxes()} static blocks`);
    assert.ok(yard.walls.length < 45, `${g.id}: ${yard.walls.length} walls`);
    // what people walk (gate.js): in through the gate to the chapel door, brothers out to the exits, sent away to the sides, the queue down the path
    const inside = [[here(0, 4), here(7.5, 17)], [here(7.5, 17), LANES.chapelDoor], [here(10.5, 16), here(0.8, 5)], [here(0.8, 5), here(2.2, -12)], [here(0, -10), here(0, -75)], [here(LANES.porter.x, LANES.porter.z), here(LANES.dog.x, LANES.dog.z)]];
    for (const [a, b] of inside) assert.ok(clearWalk(a, b, yard.walls, 1.4), `${g.id}: a wall is on the way from ${a.x},${a.z} to ${b.x},${b.z}`);
    // outside they walk round what is in the way (kit/steer.js), but only a little: the exits and the places they are sent to are free, and the way round is short
    const out = [...LANES.exits.map((e) => [here(2.2, -12), e]), ...[1, -1].flatMap((s) => [-13, -25, -45].flatMap((z) => [[here(0, z), here(s * 8.6, z - 3)], [here(s * 8.6, z - 3), here(s * 28, z - 36)]]))];
    const len = (a, route) => route.reduce((t, p, i) => t + Math.hypot(p.x - (i ? route[i - 1].x : a.x), p.z - (i ? route[i - 1].z : a.z)), 0);
    for (const [a, b] of out) {
      for (const w of yard.walls) assert.ok(Math.abs(b.x - w.x) > w.w / 2 + 0.4 || Math.abs(b.z - w.z) > w.d / 2 + 0.4, `${g.id}: a wall stands on ${b.x},${b.z}`);
      const route = routeAround(a, b, yard.walls, 1.4);
      assert.ok(len(a, route) < 1.7 * Math.hypot(b.x - a.x, b.z - a.z) + 6, `${g.id}: the way from ${a.x},${a.z} to ${b.x},${b.z} is a long detour`);
    }
    // something moves
    const snap = () => { const p = []; group.traverse((o) => { if (o.isMesh || o.isGroup || o.isSprite) p.push(o.position.x + o.position.y * 3 + o.position.z * 7 + o.rotation.x + o.rotation.y * 2 + o.rotation.z * 5 + o.scale.x * 11); }); return p; };
    yard.update(1, 0.016); const a = snap(); for (let i = 0; i < 90; i++) yard.update(1 + i * 0.05, 0.05); const b = snap();
    assert.ok(a.some((v, i) => Math.abs(v - b[i]) > 1e-6), `${g.id}: nothing moves`);
  });
}

test("outside the gate the rows match on both sides (x and -x), except where one side is the feature", () => {
  const ONE_SIDED = new Set(["pond", "seaside", "mountain", "roman", "byzantine"]); // pond, sea, stream: deliberately not the same both sides
  for (const g of GATES.filter((x) => !ONE_SIDED.has(x.id))) for (const two of [false, true]) {
    if (two && g.id === "easter") continue; // (its banner poles keep one wall in two-gate mode)
    const group = new THREE.Group(), yard = buildYard({ THREE, group, style: g.id, pal: GATE_THEMES[g.id].day, night: false, two, mat, basicMat, box });
    const out = yard.walls.filter((w) => w.z < -9 && w.z > -64 && Math.abs(w.x) > 8.8 && Math.abs(w.x) < 26 && w.w < 12 && w.d < 12);
    const key = (w, s) => `${Math.round(s * w.x)},${Math.round(w.z)}`, set = new Set(out.map((w) => key(w, 1)));
    for (const w of out) if (!/^(castle)$/.test(g.id) || Math.abs(w.x) > 9) assert.ok(set.has(key(w, -1)), `${g.id}${two ? " (two)" : ""}: wall at ${w.x},${w.z} has no twin at ${-w.x}`);
  }
});

test("every yard and yard module is in the service worker, and gate.js uses the yard", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["yard", "yard-kit", "yard-common", "yard-new"]) assert.ok(sw.includes(`"js/${f}.js"`), `sw.js is missing js/${f}.js`);
  const gate = fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8");
  assert.ok(gate.includes("buildYard(") && gate.includes("walls: yard.walls") && gate.includes("yard.update("));
});
