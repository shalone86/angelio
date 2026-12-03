// Two players on one device (kit/together.js): Blue seats the left pews, Red the right, each with their own stream of families.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newGame, tick, tapPew, scoot, current, lanesOf, sideOfPew, pewOf, ROWS, TOGETHER, starsFor } from "../public/js/usher.js";
import { STAGES } from "../public/js/stages.js";
import { sideOfX, togetherSummary, armTogether, takeTogether, newTally } from "../public/js/kit/together.js";
import { TWO, pewEnd, SEAT_W, AISLE } from "../public/js/nave.js";

const two = (o = {}) => newGame({ seed: 5, regulars: 0, players: 2, ...o });

test("every pew belongs to a side: the left pews to Blue, the right pews to Red (standing room too)", () => {
  const g = two();
  assert.equal(g.pews.length, (ROWS + 1) * 2);
  for (const p of g.pews) assert.equal(sideOfPew(p.id), p.side === 0 ? "blue" : "red");
  assert.equal(g.pews.filter((p) => sideOfPew(p.id) === "blue").length, ROWS + 1);
  assert.equal(g.pews.filter((p) => sideOfPew(p.id) === "red").length, ROWS + 1);
  // and on screen: Blue's pews are left of the aisle (x < 0), Red's right (x > 0); each usher stays on their own half
  for (const p of g.pews) assert.equal(pewEnd(p.id, true).x < 0, sideOfPew(p.id) === "blue");
  assert.ok(TWO.blue.axis < 0 && TWO.red.axis > 0 && TWO.blue.home < 0 && TWO.red.home > 0);
  assert.ok(pewOf(0).side === 0 && AISLE > 0 && SEAT_W > 0);
});

test("two separate streams of families: each side has its own line, queue and arrivals", () => {
  const g = two();
  const [blue, red] = lanesOf(g);
  assert.equal(blue.side, "blue"); assert.equal(red.side, "red");
  assert.equal(blue.queue.length, 1); assert.equal(red.queue.length, 1);
  assert.notEqual(blue.queue[0], red.queue[0]);
  assert.equal(current(g, "blue").side, "blue"); assert.equal(current(g, "red").side, "red");
  const seen = { blue: 0, red: 0 };
  for (let i = 0; i < 600 && !g.over; i++) for (const ev of tick(g, 0.1)) if (ev.type === "arrive") seen[ev.side]++;
  assert.ok(seen.blue >= 3 && seen.red >= 3, `both sides get families (${JSON.stringify(seen)})`);
  assert.ok(g.families[blue.queue[0]].side === "blue" && g.families[red.queue[0]].side === "red");
  // a side's families only ever sit in that side's pews
  for (const side of ["blue", "red"]) for (const id of lanesOf(g).find((l) => l.side === side).queue) assert.equal(g.families[id].side, side);
});

test("solo is unchanged: one line, no sides", () => {
  const g = newGame({ seed: 5 });
  assert.equal(g.players, 1); assert.equal(lanesOf(g).length, 1); assert.equal(lanesOf(g)[0], g);
  assert.equal(tapPew(g, 0).type, "walk"); assert.equal(g.at, 0);
  assert.equal(tapPew(g, 1).type, "walk", "solo: any pew, either side");
});

test("tap ownership: a pew only answers its own side; the other side's taps do nothing, quietly", () => {
  const g = two();
  assert.equal(tapPew(g, 1, "blue").type, "other-side"); // pew 1 is on the right: Red's
  assert.equal(tapPew(g, 0, "red").type, "other-side");  // pew 0 is on the left: Blue's
  assert.equal(tapPew(g, 0).type, "other-side", "no finger, no answer");
  assert.equal(g.lanes.blue.at, null); assert.equal(g.lanes.red.at, null);
  assert.equal(g.score, 0);
  assert.equal(tapPew(g, 0, "blue").type, "walk"); assert.equal(g.lanes.blue.at, 0); assert.equal(g.lanes.red.at, null);
  assert.equal(tapPew(g, 3, "red").type, "walk"); assert.equal(g.lanes.red.at, 3);
  // each side picks, scoots and seats on its own
  assert.equal(scoot(g, 0, 1).type !== "none", true);
  assert.equal(scoot(g, 1, 1).type, "none", "red isn't at pew 1");
  assert.equal(tapPew(g, 0, "blue").type === "seated" || tapPew(g, 0, "blue").type === "some", true);
  assert.equal(g.lanes.red.at, 3, "blue's seating doesn't move red's usher");
  assert.equal(tapPew(g, 3, "red").type === "seated" || g.lanes.red.at === 3, true);
});

test("the side of a finger: the half of the screen it first touched", () => {
  assert.equal(sideOfX(10, 800), "blue"); assert.equal(sideOfX(399, 800), "blue");
  assert.equal(sideOfX(400, 800), "red"); assert.equal(sideOfX(790, 800), "red");
});

test("one shared score; a tally for each side", () => {
  const g = two();
  for (const [pew, side] of [[0, "blue"], [1, "red"]]) {
    const fam = current(g, side); fam.size = 2; fam.kinds = fam.kinds.slice(0, 2); fam.pids = fam.pids.slice(0, 2); fam.stay = [false, false];
    assert.equal(tapPew(g, pew, side).type, "walk");
    assert.equal(tapPew(g, pew, side).type, "seated");
  }
  assert.equal(g.by.blue.people, 2); assert.equal(g.by.red.people, 2);
  assert.equal(g.by.blue.families, 1); assert.equal(g.by.red.families, 1);
  assert.ok(g.score >= 40, "one shared score");
  assert.equal(g.seatedPeople, 4);
  const t = newTally(); t.blue = g.by.blue.people; t.red = g.by.red.people;
  const sum = togetherSummary(t, { verb: "seated", thing: "person", things: "people" });
  assert.equal(sum.line, "Together you seated 4 people!"); assert.equal(sum.split, "Blue 2 · Red 2");
  assert.ok(/Blue 2\. Red 2\./.test(sum.spoken) && !/win|lose|beat/i.test(sum.spoken), "never ranks");
});

test("busier for two, and a bit harder for stars", () => {
  const solo = newGame({ seed: 1, stage: STAGES[0] }), duo = newGame({ seed: 1, stage: STAGES[0], players: 2 });
  assert.equal(duo.stage.star2, Math.round(solo.stage.star2 * TOGETHER.stars)); assert.equal(duo.stage.star3, Math.round(solo.stage.star3 * TOGETHER.stars));
  assert.equal(starsFor({ ...duo, score: duo.stage.star3 }), 3);
  // together they get more families than a solo usher does (each side half the pace, two sides)
  const count = (g) => { let n = 0; for (let i = 0; i < 1100 && !g.over; i++) for (const ev of tick(g, 0.1)) if (ev.type === "arrive") n++; return n; };
  assert.ok(count(duo) > count(solo));
});

test("a round can end (full or time) with both sides and the endless night ends when either line is too long", () => {
  const g = two({ stage: STAGES.find((s) => s.endless) });
  let end = null;
  for (let i = 0; i < 6000 && !end; i++) end = tick(g, 0.1).find((e) => e.type === "end");
  assert.equal(end?.reason, "line");
  assert.ok(lanesOf(g).some((l) => l.queue.length >= g.stage.maxLine));
});

test("one-shot: the round for two is taken once, the next one is solo again", () => {
  assert.equal(takeTogether(), false);
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});

test("the app has the chip, no 'friend's side' message, a color on each usher", () => {
  const app = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(/togetherChip\(\)/.test(app) && /takeTogether\(\)/.test(app) && /!daily && takeTogether/.test(app), "chip, one-shot, Today's Challenge solo");
  assert.ok(!/friend/i.test(app), "taps on the other side do nothing, quietly");
  const nave = readFileSync(new URL("../public/js/nave.js", import.meta.url), "utf8");
  assert.ok(/RingGeometry/.test(nave) && /TWO\[id\]\.color/.test(nave));
});
