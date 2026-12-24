// The end of a stage (his note, Dec 23: "The player characters clip thru the church when the stage ends"): the helpers walk to
// the steps beside the doors, out of the column's way and outside the walls, and the column narrows and walks in through the doors.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const P = await import("../public/js/procession.js");
const { stageById } = await import("../public/js/stages.js");
const { CHURCHES, CHURCH_SCALE } = await import("../public/js/town-houses.js");
const { MARCHERS } = await import("../public/js/crew.js");

const BODY = 3.5; // half a person across, at the column's size
const doorHalf = Math.min(...Object.values(CHURCHES).map((D) => (D.w * CHURCH_SCALE) / 2));

test("the column fits through either church's doors once it narrows, and the helpers wait clear of it", () => {
  const widest = Math.max(...MARCHERS.map((m) => Math.abs(m.x))) * 0.5 + BODY; // road.js narrowAt: half as wide at the doors
  assert.ok(widest < doorHalf, `the column is ${widest} each side, the doors ${doorHalf}`);
  assert.ok(P.HELPER_END_X - P.CREW_R > doorHalf + 0.5, "the helpers stand past the door's edge");
  assert.ok(P.arrivalZ(P.ARRIVE_T) <= P.CHURCH_STOP_Z - P.CHURCH_HALL + 2 + 1e-6, "the front of the column ends inside the hall");
  assert.ok(P.arrivalZ(P.ARRIVE_T) + Math.max(...MARCHERS.map((m) => m.z)) < P.CHURCH_STOP_Z, "and the last of it is through the doors");
});

for (const players of [1, 2]) test(`${players} player${players > 1 ? "s" : ""}: at the end each helper is on the steps beside the doors, never inside the church or the column`, () => {
  let seed = 3; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const g = P.newGame(stageById("town"), { rng, players });
  let ending = 0;
  while (!g.over && g.t < 600) {
    g.candles = 99; // (nobody plays: keep going to the end)
    P.tick(g, 0.05);
    if (!g.arriving) continue;
    ending++;
    for (const c of g.runners) {
      const inside = Math.abs(c.x) < P.CHURCH.halfW && c.z < P.CHURCH_STOP_Z + P.CHURCH.front && c.z > P.CHURCH_STOP_Z - P.CHURCH.back;
      assert.ok(!inside, `a helper is inside the church at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`);
    }
  }
  assert.ok(ending > 0 && g.won, "the stage ended at the church");
  for (const c of g.runners) {
    assert.ok(Math.abs(Math.abs(c.x) - P.HELPER_END_X) < 1.1, `beside the doors (${c.x.toFixed(1)})`);
    assert.ok(c.z > P.CHURCH_STOP_Z + P.CHURCH.front && c.z < P.CHURCH_STOP_Z + 8, `on the steps (${c.z.toFixed(1)})`);
  }
  if (players === 2) assert.ok(g.runners[0].x * g.runners[1].x < 0, "one each side");
});

test("road.js narrows the column at the doors and keeps people in sight until they're well inside", () => {
  const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.match(road, /pm\.g\.position\.x = pm\.baseX \* narrowAt\(procZ \+ pm\.baseZ\)/);
  assert.match(road, /goneAt = CHURCH_STOP_Z - CHURCH_HALL \+ 4/);
  assert.match(road, /const procZ = g\.arriving \? arrivalZ\(g\.arriveT\)/);
});

test("at the end the camera rises and steps back to show the whole church, then a new round starts on the play camera", () => {
  const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.match(road, /const want = g\.arriving \? Math\.min\(1, g\.arriveT \/ 1\.8\) : 0/);
  assert.match(road, /camEnd\.pos\.set\(/);
});
