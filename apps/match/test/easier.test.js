// An easier start for Saints Match: a longer first look, the friendly glow after misses, and "Meet the six".
// Star scores and points don't change.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STAGES, stageById, meetTheSix } from "../public/js/stages.js";
import { saintById, saintsForStage, meetLine } from "../public/js/saints.js";
import { helperById } from "../public/js/helpers.js";
import { newGame, tick, flip, skipPeek, useHint, starsFor, FLASH_TIME, FIRST_LOOK, GLOW_AFTER, GLOW_TIME, MISMATCH_TIME, CLEAR_DELAY, CALM_WAVES } from "../public/js/match.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} should be ${b}`);
const settle = (g) => { for (let i = 0; i < 100 && g.phase === "peek"; i++) tick(g, 0.1); };
const mateOf = (g, c) => g.cards.find((x) => x.pairId === c.pairId && x.id !== c.id);
// one miss: two face-down cards from different pairs, then wait for them to turn back
function miss(g) {
  const a = g.cards.find((c) => !c.matched && !c.faceUp);
  const b = g.cards.find((c) => !c.matched && !c.faceUp && c.pairId !== a.pairId);
  flip(g, a.id);
  const evs = flip(g, b.id);
  assert.ok(evs.some((e) => e.type === "mismatch"));
  tick(g, MISMATCH_TIME + 0.05);
}
function match(g) {
  const a = g.cards.find((c) => !c.matched && !c.faceUp);
  flip(g, a.id);
  assert.ok(flip(g, mateOf(g, a).id).some((e) => e.type === "match"));
}

test("the first board of a game gets a 4.5-second look; later boards use 3.0s FLASH_TIME; skipPeek ends peek early", () => {
  assert.equal(FIRST_LOOK, 4.5);
  assert.equal(FLASH_TIME, 3.0);
  const g = newGame({ seed: 7, stage: stageById("apostles") });
  near(g.peekLeft, FIRST_LOOK);
  tick(g, FLASH_TIME + 0.05);
  assert.equal(g.phase, "peek", "still looking after three seconds");
  assert.ok(tick(g, 1.5).some((e) => e.type === "peek-end"));
  while (g.phase === "play") match(g);
  assert.equal(g.phase, "clear");
  assert.ok(tick(g, CLEAR_DELAY + 0.05).some((e) => e.type === "deal" && e.wave === 2));
  near(g.peekLeft, FLASH_TIME);

  const fast = skipPeek(g);
  assert.ok(fast.some((e) => e.type === "peek-end"));
  assert.equal(g.phase, "play");
  assert.ok(g.cards.every((c) => !c.faceUp));
});

test("Calm mode has no timer or wind swaps and finishes after 3 boards with generous stars", () => {
  const g = newGame({ seed: 3, stage: stageById("patrons"), calm: true });
  assert.equal(g.calm, true);
  assert.equal(g.swapInterval, 0, "no wind swaps in Calm mode even on Patron Saints");
  tick(g, 300); // long time passing does not end Calm mode
  assert.equal(g.over, false);
  settle(g);
  for (let w = 1; w <= CALM_WAVES; w++) {
    settle(g);
    while (g.phase === "play") match(g);
    if (w < CALM_WAVES) tick(g, CLEAR_DELAY + 0.05);
  }
  assert.equal(g.over, true);
  assert.equal(g.wavesCleared, CALM_WAVES);
  assert.equal(starsFor(g), 3, "0 misses awards 3 stars in Calm mode");
  g.wrong = 8;
  assert.equal(starsFor(g), 2, ">6 misses still awards 2 stars on completion");
});

test("a helper's peek bonus still adds on top of the first look", () => {
  near(newGame({ seed: 1, helper: helperById("lucy") }).peekLeft, FIRST_LOOK + 1.4);
  near(newGame({ seed: 1, helper: helperById("carlo") }).peekLeft, FIRST_LOOK - 0.9);
  near(newGame({ seed: 1, helper: helperById("chrysostom") }).peekLeft, FIRST_LOOK - 0.5);
});

test("three misses in a row, then a first card: its partner glows for free (no points, hint or stars change)", () => {
  const g = newGame({ seed: 5, stage: stageById("apostles"), helper: helperById("anthony") });
  settle(g);
  for (let i = 0; i < GLOW_AFTER; i++) miss(g);
  const before = { score: g.score, wrong: g.wrong, streak: g.streak, stars: starsFor(g), hintUsed: g.hintUsedThisWave };
  const first = g.cards.find((c) => !c.matched && !c.faceUp);
  const evs = flip(g, first.id);
  const glow = evs.find((e) => e.type === "glow");
  assert.ok(glow, "the friendly glow comes on the next first card");
  assert.deepEqual(glow.ids, [mateOf(g, first).id]);
  assert.equal(mateOf(g, first).hinted, true);
  assert.equal(mateOf(g, first).faceUp, false, "it glows, it doesn't turn over");
  near(g.hintLeft, GLOW_TIME);
  assert.deepEqual({ score: g.score, wrong: g.wrong, streak: g.streak, stars: starsFor(g), hintUsed: g.hintUsedThisWave }, before);
  assert.equal(g.missRun, 0, "the run starts again");

  // the glow fades on its own, and St. Anthony's own hint is still there to use
  assert.ok(tick(g, GLOW_TIME + 0.05).some((e) => e.type === "hint-end"));
  assert.equal(mateOf(g, first).hinted, false);
  assert.equal(useHint(g).length, 1, "the free glow used no hint");

  // finding the glowing partner scores like any match
  const m = flip(g, mateOf(g, first).id).find((e) => e.type === "match");
  assert.ok(m && m.points > 0);
});

test("a match in between resets the run, and the next glow needs two new misses", () => {
  const g = newGame({ seed: 9, stage: stageById("apostles") });
  settle(g);
  miss(g);
  match(g);
  assert.equal(g.missRun, 0);
  miss(g);
  const a = g.cards.find((c) => !c.matched && !c.faceUp);
  assert.ok(!flip(g, a.id).some((e) => e.type === "glow"), "only one miss since the match");
  assert.ok(g.cards.every((c) => !c.hinted));
});

test("the miss run counts only on the current board", () => {
  const g = newGame({ seed: 3, stage: stageById("apostles") });
  settle(g);
  miss(g); miss(g);
  while (g.phase === "play") match(g);
  tick(g, CLEAR_DELAY + 0.05);
  assert.equal(g.wave, 2);
  assert.equal(g.missRun, 0, "a new board starts a new run");
});

test("Meet the six: shown under 2 stars, skipped at 2+, for Today's Challenge and for the endless Rush", () => {
  const apostles = stageById("apostles"), rush = stageById("rush");
  assert.equal(meetTheSix(apostles, { stars: 0 }), true);
  assert.equal(meetTheSix(apostles, { stars: 1 }), true);
  assert.equal(meetTheSix(apostles, { stars: 2 }), false);
  assert.equal(meetTheSix(apostles, { stars: 3 }), false);
  assert.equal(meetTheSix(apostles, { stars: 0, daily: true }), false);
  assert.equal(rush.endless, true);
  assert.equal(meetTheSix(rush, { stars: 0 }), false);
  for (const st of STAGES.filter((s) => !s.endless)) assert.equal(meetTheSix(st, { stars: 0 }), true, st.id);
});

test("Meet the six reads each saint and their sign from the saint's own data", () => {
  assert.equal(meetLine(saintById("peter")), "St. Peter: the keys");
  assert.equal(meetLine(saintById("anthony")), "St. Anthony: the lost and found");
  for (const st of STAGES.filter((s) => !s.endless)) {
    const six = saintsForStage(st.id);
    assert.equal(six.length, 6, st.id);
    for (const s of six) assert.ok(meetLine(s).startsWith(`${s.name}: the `), s.id);
  }
});

test("the app shows Meet the six before the round (stage stars, not daily), with Let's play and Skip, and no reload", () => {
  const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(src, /meetTheSix\(stage, \{ daily, stars: starsOf\(stage\) \}\)/);
  const meetAt = src.indexOf("meetTheSix(stage"), gameAt = src.indexOf("g = newGame(");
  assert.ok(meetAt > 0 && gameAt > meetAt, "the meet comes before the game is dealt");
  assert.match(src, /data-meet-play>▶ Let's play!/);
  assert.match(src, /data-meet-skip>Skip/);
  assert.match(src, /endMeet\(\)/, "leaving the page ends the meet");
  const meetSrc = src.slice(src.indexOf("function meetSix("));
  assert.ok(!/location\.(reload|hash|replace)/.test(meetSrc), "no reload or page change");
  assert.match(meetSrc, /speak\(/, "read aloud");
  assert.match(src, /ev\.type === "glow"/, "the app shows the friendly glow");
});

test("Race lanes clear the glow too", () => {
  const src = fs.readFileSync(new URL("../public/js/race.js", import.meta.url), "utf8");
  assert.match(src, /ev\.type === "hint-end"/);
});
