import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/stages.js";
import { newGame, tick, tapCandle, tapBigCandle, tapLamp, swipe, starsFor, taperOf, sideOfRack, sideOfCandle, chainBonus, TOGETHER } from "../public/js/game.js";
import { PLAYERS, sideOfX, newTally, addTally, tallyTotal, togetherSummary, armTogether, takeTogether } from "../public/js/kit/together.js";

const stageById = (id) => STAGES.find((s) => s.id === id);
const clear = (g) => { g.people = []; g.nextPerson = Infinity; for (const c of g.candles) { c.active = true; c.lit = false; c.life = 0; } };

test("every candle spot is Blue's (left) or Red's (right): Roman, Byzantine and the Adoration chapel", () => {
  for (const id of ["sunday", "liturgy", "christmas", "pascha", "adoration"]) {
    const g = newGame({ seed: 1, stage: stageById(id), players: 2 });
    const blue = g.candles.filter((c) => sideOfCandle(g, c.id) === "blue"), red = g.candles.filter((c) => sideOfCandle(g, c.id) === "red");
    assert.equal(blue.length, red.length, id);
    assert.equal(blue.length + red.length, g.candles.length);
    assert.ok(blue.every((c) => c.rack % 2 === 0) && red.every((c) => c.rack % 2 === 1), id);
  }
  assert.deepEqual([0, 1, 2, 3].map(sideOfRack), ["blue", "red", "blue", "red"]); // chapel: racks 0, 2 left; 1, 3 right
});

test("the racks' sides match the church's x: even racks stand left of the aisle, odd ones right", async () => {
  const { LAYOUT, CHAPEL_RACKS } = await import("../public/js/church.js").catch(() => ({}));
  if (!LAYOUT) return; // church.js needs a browser's THREE; skip if it can't load
  [...LAYOUT.racks, ...CHAPEL_RACKS].forEach((r, i) => { const rack = i % (i < 2 ? 2 : 4); assert.equal(sideOfRack(i < 2 ? i : i - 2) === "blue", r.x < 0); });
});

test("taps: your own side lights, the other side does nothing", () => {
  const g = newGame({ seed: 3, stage: stageById("sunday"), players: 2 }); clear(g);
  const left = g.candles.find((c) => c.rack === 0).id, right = g.candles.find((c) => c.rack === 1).id;
  assert.equal(tapCandle(g, right, "blue").type, "other-side");
  assert.equal(g.candles[right].lit, false);
  assert.equal(g.score, 0);
  assert.equal(tapCandle(g, left, "blue").type, "lit");
  assert.equal(tapCandle(g, left, "red").type, "other-side");
  assert.equal(tapCandle(g, right, "red").type, "lit");
});

test("one shared score and combo, a tally for each side", () => {
  const g = newGame({ seed: 3, stage: stageById("sunday"), players: 2 }); clear(g);
  const mine = (rack) => g.candles.filter((c) => c.rack === rack).map((c) => c.id);
  for (const id of mine(0).slice(0, 3)) tapCandle(g, id, "blue");
  for (const id of mine(1).slice(0, 2)) tapCandle(g, id, "red");
  assert.equal(g.by.blue.lit, 3); assert.equal(g.by.red.lit, 2);
  assert.equal(g.lit, 5);
  assert.equal(g.combo, 5); // the combo is shared
  assert.equal(g.by.blue.points + g.by.red.points, g.score);
  assert.equal(chainBonus(g, 0, "blue"), 0);
  const s = swipe(g, [mine(0)[3], mine(0)[4], mine(0)[5]], "blue");
  assert.equal(s.chain, 3); assert.ok(g.by.blue.lit === 6);
});

test("each player has a taper; the big candle lights both", () => {
  const stage = stageById("liturgy");
  const g = newGame({ seed: 3, stage, players: 2 }); clear(g);
  const b = g.candles.filter((c) => c.rack === 0).map((c) => c.id);
  for (let i = 0; i < stage.taper; i++) tapCandle(g, b[i], "blue");
  assert.equal(taperOf(g, "blue"), 0); assert.equal(taperOf(g, "red"), stage.taper);
  assert.equal(tapCandle(g, b[stage.taper], "blue").type, "no-taper");
  assert.equal(tapBigCandle(g).type, "taper");
  assert.equal(taperOf(g, "blue"), stage.taper);
  assert.equal(tapBigCandle(g).type, "full");
});

test("with two players it is a bit busier, and the stars scale with it", () => {
  const solo = newGame({ seed: 5, stage: stageById("sunday") }), two = newGame({ seed: 5, stage: stageById("sunday"), players: 2 });
  assert.ok(two.stage.burn > solo.stage.burn && two.stage.maxPeople > solo.stage.maxPeople);
  assert.equal(two.stage.star3, Math.round(solo.stage.star3 * TOGETHER.stars), "3 stars for two: a fraction of solo's (it was 1.7 times)");
  for (let i = 0; i < 100; i++) { tick(solo, 0.1); tick(two, 0.1); }
  assert.ok(two.candles.filter((c) => c.active).length >= solo.candles.filter((c) => c.active).length);
  // never tapping still gets one star; two kids tapping a lot get 3 stars, one kid alone doesn't coast through
  const g = newGame({ seed: 7, stage: stageById("sunday"), players: 2 });
  while (!g.over) tick(g, 0.1);
  assert.equal(starsFor(g), 1);
});

test("two quick kids (and a slow pair) get their stars; a solo round is untouched", () => {
  const run = (players, every, stage) => {
    const g = newGame({ seed: 7, stage, players }); let wait = 0, who = 0;
    while (!g.over) {
      tick(g, 0.1); wait -= 0.1;
      if (wait <= 0) {
        wait = every;
        for (const p of players === 2 ? ["blue", "red"] : [undefined]) {
          if (g.stage.taper && taperOf(g, p) <= 0) { tapBigCandle(g); continue; }
          if (g.lampOut || g.lamp < 0.3) { tapLamp(g); continue; }
          const c = g.candles.find((c) => c.active && (!c.lit || c.life < 0.25) && (players === 1 || sideOfRack(c.rack) === p) && !g.people.some((q) => g.t >= q.at && q.rack === c.rack && (c.slot === q.slot || c.slot === q.slot + 1)));
          if (c) tapCandle(g, c.id, p);
        }
      }
    }
    return g;
  };
  for (const stage of STAGES) {
    assert.ok(starsFor(run(2, 0.8, stage)) >= 2, `${stage.id} quick pair`);
    assert.ok(starsFor(run(2, 2, stage)) >= 1);
  }
  assert.equal(newGame({ seed: 1 }).players, 1);
});

test("the shared module: sides by screen half, tallies, the 'together' summary (never ranks), solo again next round", () => {
  assert.equal(sideOfX(10, 400), "blue"); assert.equal(sideOfX(199, 400), "blue"); assert.equal(sideOfX(200, 400), "red"); assert.equal(sideOfX(390, 400), "red");
  assert.equal(PLAYERS.blue.side, "left"); assert.equal(PLAYERS.red.side, "right");
  const t = newTally(); addTally(t, "blue", 14); addTally(t, "red", 12); addTally(t, "green", 5);
  assert.equal(tallyTotal(t), 26);
  const s = togetherSummary(t, { verb: "lit", thing: "candle" });
  assert.equal(s.line, "Together you lit 26 candles!"); assert.equal(s.split, "Blue 14 · Red 12");
  assert.match(s.spoken, /Blue 14\. Red 12\./);
  assert.equal(togetherSummary({ blue: 1, red: 0 }, { verb: "lit", thing: "candle" }).line, "Together you lit 1 candle!");
  const seen = new Set(Array.from({ length: 40 }, () => togetherSummary(t, {}).cheer)); assert.ok(seen.size > 1, "varied cheers");
  assert.equal(takeTogether(), false);
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false); // one round only
});

test("the other side's taps do nothing, quietly: no 'your friend's' message in the app", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(!/friend/i.test(app));
  assert.ok(/r\.type === "other-side"\) return false/.test(app));
});

// ── his playtest (Dec 2026): 3 stars was too hard for two; the end screen shows the score; Play together again; every stage in the setup ──
import { readFileSync } from "node:fs";
function pair(every, stage, seed = 7) { // two pretend kids: each taps every `every` s (lamp and taper when they need it, else a candle on their own side)
  const g = newGame({ seed, stage, players: 2 }); let wait = 0;
  while (!g.over && g.t < 2000) {
    tick(g, 0.1); wait -= 0.1;
    if (wait > 0) continue;
    wait = every;
    for (const p of ["blue", "red"]) {
      if (g.stage.taper && taperOf(g, p) <= 0) { tapBigCandle(g); continue; }
      if (g.lampOut || g.lamp < 0.3) { tapLamp(g); continue; }
      const c = g.candles.find((c) => c.active && (!c.lit || c.life < 0.25) && sideOfRack(c.rack) === p && !g.people.some((q) => g.t >= q.at && q.rack === c.rack && (c.slot === q.slot || c.slot === q.slot + 1)));
      if (c) tapCandle(g, c.id, p);
    }
  }
  return g;
}
test("two players: 3 stars within reach of a pair (about one tap every 1.6 s each); a slower pair still gets 2; never tapping 1", () => {
  const seeds = [1, 2, 3, 7, 42, 11, 13];
  for (const stage of STAGES) {
    const solo = newGame({ seed: 1, stage }), duo = newGame({ seed: 1, stage, players: 2 });
    assert.ok(duo.stage.star3 < solo.stage.star3 + 1 && duo.stage.star3 === Math.round(solo.stage.star3 * TOGETHER.stars), `${stage.id}: ${duo.stage.star3} vs solo ${solo.stage.star3}`);
    const three = seeds.filter((sd) => starsFor(pair(1.6, stage, sd)) === 3).length, slow = seeds.filter((sd) => starsFor(pair(2.5, stage, sd)) >= 2).length;
    assert.ok(three >= 6, `${stage.id}: a pair tapping every 1.6 s gets 3 stars on ${three} of 7`);
    assert.equal(slow, 7, `${stage.id}: a pair at 2.5 s gets at least 2 stars`);
    assert.equal(starsFor(pair(1e9, stage)), 1, `${stage.id}: idle`);
  }
});
test("the setup offers every church and the night chapel; the end screen shows the shared score and Play together again", () => {
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /stageChoices\(STAGES/); assert.match(src, /addPlayTogetherAgain\(app/); assert.match(src, /score: g\.score, stars/);
});
test("the opening is lively: each side has candles to light from the first seconds", () => {
  for (const stage of STAGES) {
    const g = newGame({ seed: 3, stage, players: 2 });
    for (let i = 0; i < 20; i++) tick(g, 0.1);
    const side = (s) => g.candles.filter((c) => c.active && sideOfRack(c.rack) === s).length;
    assert.ok(side("blue") >= 3 && side("red") >= 3, `${stage.id}: blue ${side("blue")}, red ${side("red")} candles to light after 2 s`);
  }
});
