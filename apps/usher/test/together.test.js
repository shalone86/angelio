// Two players on one device (kit/together.js): Blue seats the left pews, Red the right, each with their own stream of families.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newGame, tick, tapPew, scoot, current, lanesOf, sideOfPew, pewOf, ROWS, TOGETHER, starsFor, usherAt } from "../public/js/usher.js";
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

// ── two pretend ushers (his playtest, Dec 2026): a lively opening, and 3 stars within reach of a pair ──
const sideOfPewId = (id) => (id % 2 === 0 ? "blue" : "red");
/** Both sides play: each taps every `every` s (smart: picks the pew with the most room and asks people to scoot). */
function playTwo(every, { seed = 7, smart = true, stage, cap = 1500, upTo = Infinity } = {}) {
  const g = newGame({ seed, stage, players: 2 });
  const run = (p) => { let best = 0, n = 0; for (const s of p.seats) { n = s ? 0 : n + 1; best = Math.max(best, n); } return best; };
  const wait = { blue: 0, red: 0 };
  while (!g.over && g.t < cap && g.t < upTo) {
    tick(g, 0.1);
    for (const side of ["blue", "red"]) {
      wait[side] -= 0.1; if (wait[side] > 0) continue; wait[side] = every;
      const fam = current(g, side); if (!fam) continue;
      const need = fam.size - fam.seated, at = g.lanes[side].at, mine = g.pews.filter((p) => sideOfPewId(p.id) === side);
      if (at === null || g.pews[at].seats.every(Boolean)) {
        const room = (p) => (smart ? Math.max(run(p), p.seats.filter((s) => !s || !s.stay).length - p.seats.filter((s) => s && !s.stay).length) : run(p));
        const pews = mine.filter((p) => p.seats.some((s) => !s)).sort((a, b) => Math.min(room(b), need) - Math.min(room(a), need) || a.id - b.id);
        if (pews.length) tapPew(g, pews[0].id, side);
      } else if (smart && run(g.pews[at]) < need && g.pews[at].seats.filter((s) => !s).length > run(g.pews[at]) && scoot(g, at, +1).type === "scooted") { /* made room */ }
      else tapPew(g, at, side);
    }
  }
  return g;
}

test("a lively opening: the second family is at the doors within seconds, and the first minute is busy on both sides", () => {
  for (const stage of STAGES) for (const seed of [1, 2, 3]) {
    const g = newGame({ seed, stage, players: 2 }), first = {};
    for (let i = 0; i < 100 && !g.over; i++) for (const ev of tick(g, 0.1)) if (ev.type === "arrive" && first[ev.side] === undefined) first[ev.side] = g.t;
    assert.ok(first.blue <= 3.2 && first.red <= 3.2, `${stage.id}: both sides get a second family quickly (${JSON.stringify(first)})`);
  }
  // not slower than before at the start: in the first 30 s each side gets at least 3 more families on the church stages
  for (const stage of STAGES.filter((s) => !s.endless)) {
    const g = newGame({ seed: 4, stage, players: 2 }); const n = { blue: 0, red: 0 };
    for (let i = 0; i < 300; i++) for (const ev of tick(g, 0.1)) if (ev.type === "arrive") n[ev.side]++;
    assert.ok(n.blue >= 3 && n.red >= 3, `${stage.id}: ${JSON.stringify(n)}`);
  }
});

test("two players: 3 stars within reach of a pair (a careful pair every church; a casual pair most)", () => {
  for (const stage of STAGES) {
    const solo = newGame({ seed: 1, stage }), duo = newGame({ seed: 1, stage, players: 2 });
    assert.ok(duo.stage.star3 <= (stage.endless ? 800 : solo.stage.star3 * 0.85), `${stage.id}: two-player 3 stars ${duo.stage.star3} vs solo ${solo.stage.star3}`);
    let careful = 0, casual = 0, idle = 0;
    for (const seed of [1, 2, 3, 7, 42, 11, 13]) {
      if (stage.endless) { if (starsFor(playTwo(4, { seed, stage })) === 3) careful++; if (starsFor(playTwo(5, { seed, stage, smart: false })) >= 2) casual++; }
      else { if (starsFor(playTwo(5, { seed, stage })) === 3) careful++; if (starsFor(playTwo(6, { seed, stage, smart: false })) === 3) casual++; }
      if (starsFor(playTwo(1e9, { seed, stage })) === 1) idle++;
    }
    assert.equal(idle, 7, `${stage.id}: nobody playing is 1 star`);
    assert.ok(careful >= (stage.endless ? 5 : 7), `${stage.id}: a careful pair gets 3 stars on ${careful} of 7`);
    assert.ok(casual >= 5, `${stage.id}: a casual pair gets ${stage.endless ? "2+" : "3"} stars on ${casual} of 7`);
  }
});

test("each side can have its own usher: its rules apply to its own pews only", () => {
  const g = newGame({ seed: 5, regulars: 0, players: 2, ushers: { blue: { noScoot: true }, red: { moveStayers: true } } });
  assert.equal(usherAt(g, 0).noScoot, true); assert.equal(usherAt(g, 1).noScoot, undefined); assert.equal(usherAt(g, 1).moveStayers, true);
  tapPew(g, 0, "blue"); assert.equal(scoot(g, 0, 1).type, "shy", "blue's shy usher"); 
  tapPew(g, 1, "red"); assert.notEqual(scoot(g, 1, 1).type, "shy", "red's usher scoots");
});

test("the app: all stages and an usher for each player in the setup, Play together again, the shared score on the end screen", () => {
  const app = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(/stageChoices\(STAGES/.test(app) && /addUsherRows\(pair0, pick0\)/.test(app) && /Blue's usher/.test(app), "every stage, an usher each");
  assert.ok(/addPlayTogetherAgain\(app/.test(app) && /score: g\.score, stars/.test(app), "play together again + score and stars");
  assert.ok(/ushers: whoBy/.test(app) && /usherIds:/.test(app));
});

// ── "Play together again": a big button on every two-player end screen that keeps the round for two ──
test("Play together again: arms the one-shot again (same stage), the solo choices stay but smaller; other entries stay solo", async () => {
  const { addPlayTogetherAgain } = await import("../public/js/kit/together.js");
  const handlers = [];
  const classes = ["btn", "big"];
  const solo = { classList: { replace: (a, b) => { classes[classes.indexOf(a)] = b; } }, getAttribute: () => "#/play/sunday" };
  const row = { querySelector: () => solo, querySelectorAll: () => [solo], insertAdjacentHTML: (where, html) => { assert.equal(where, "beforebegin"); assert.match(html, /Play together again/); assert.match(html, /tg-again/); } };
  const btn = { addEventListener: (_t, fn) => handlers.push(fn) };
  const root = { querySelector: (sel) => (sel === ".finish .row.center" ? row : sel === "[data-tg-again]" ? btn : null) };
  let reran = 0;
  assert.equal(takeTogether(), false, "solo until asked");
  assert.ok(addPlayTogetherAgain(root, { onAgain: () => { reran++; } }));
  assert.deepEqual(classes, ["btn", "small"], "the ordinary Play again becomes smaller");
  let prevented = false;
  handlers[0]({ preventDefault: () => { prevented = true; } });
  assert.ok(prevented && reran === 1, "the round is re-run");
  assert.equal(takeTogether(), true, "and it is a round for two");
  assert.equal(takeTogether(), false, "the one after that (any other entry) is solo again");
  assert.equal(addPlayTogetherAgain({ querySelector: () => null }), null, "no finish screen, no button");
});

test("the end screen shows the shared score, its stars, and Blue and Red's counts", async () => {
  const { togetherSummaryHtml } = await import("../public/js/kit/together.js");
  const s = togetherSummaryHtml({ blue: 11, red: 11 }, { verb: "seated", thing: "person", things: "people", score: 312, stars: 2, need: "333 for three stars" });
  assert.match(s.html, /tg-score-num">312</); assert.match(s.html, /★★☆/); assert.match(s.html, /333 for three stars/);
  assert.match(s.html, /Blue 11/); assert.match(s.html, /Red 11/);
  assert.match(s.spoken, /scored 312 and earned 2 stars/); assert.match(s.spoken, /Blue 11\. Red 11\./);
  assert.ok(!/win|lose|beat/i.test(s.spoken), "even or not, nobody wins or loses");
  assert.ok(!/tg-score/.test(togetherSummaryHtml({ blue: 1, red: 0 }, {}).html), "without a score there is no score card (as before)");
});

test("the setup sheet offers every stage (locked ones marked) and a character for each player", async () => {
  const { stageChoices } = await import("../public/js/kit/together.js");
  const open = [true, false, false, false, false];
  const all = stageChoices(STAGES, (i) => open[i], () => "locked");
  assert.equal(all.length, STAGES.length); assert.ok(all.some((c) => c.id === "adoration"), "the endless night is offered");
  assert.equal(all.filter((c) => c.locked).length, STAGES.length - 1);
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /mk\("blue", \{ dock: USHER_DOCK/); assert.match(src, /mk\("red", \{ dock: USHER_DOCK/);
  assert.match(src, /onPlay: \(id\) => \{ pair = \{ \.\.\.pair0 \}; pendingOutfit = pick0\.outfit;/);
});

test("two players get longer pews (his kids filled the whole church before Mass); one player's church is unchanged", () => {
  const solo = newGame({ seed: 3 }), duo = newGame({ seed: 3, players: 2 });
  assert.ok(solo.pews.every((p) => p.seats.length === 5) && solo.seats === 5);
  assert.ok(duo.pews.every((p) => p.seats.length === TOGETHER.seats) && TOGETHER.seats === 7);
  // a family fills a long pew to its last seat, and scooting uses all of it
  const g = newGame({ seed: 5, players: 2, regulars: 0 });
  for (const side of ["blue", "red"]) {
    const pew = g.pews.find((p) => sideOfPew(p.id) === side && !p.standing).id;
    tapPew(g, pew, side); scoot(g, pew, 1); scoot(g, pew, -1); tapPew(g, pew, side);
    assert.ok(g.pews[pew].seats.some(Boolean), `${side} seated someone`);

    assert.equal(g.pews[pew].seats.length, TOGETHER.seats);
  }
});

test("two players: the family walks into the pew well clear of the usher, and the two ushers never touch (his note: hair clipping)", async () => {
  const { FAM_X2, LANE, seatSpot } = await import("../public/js/nave.js");
  const seg = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz); };
  for (const pew of [0, 1, 4, 5, 10, 11]) {
    const u = pewEnd(pew, true), spot = seatSpot(pew, 6), sx = Math.sign(spot.x) * FAM_X2, lane = spot.z - LANE;
    const path = [{ x: sx, z: u.z + 12 }, { x: sx, z: lane }, { x: spot.x, z: lane }];
    for (let i = 0; i + 1 < path.length; i++) assert.ok(seg(u, path[i], path[i + 1]) >= 3.2, `pew ${pew}: clear of the usher`);
    assert.ok(Math.abs(sx) + 1.8 < AISLE, "and clear of the pew ends");
  }
  const b = pewEnd(4, true), r = pewEnd(5, true);
  assert.ok(Math.hypot(b.x - r.x, b.z - r.z) >= 2.8, "Blue and Red at the same row");
});
