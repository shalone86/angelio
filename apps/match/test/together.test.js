// Play together: Take turns (one board, Blue then Red) and Race (two identical boards, each flipped on its own).
import { test } from "node:test";
import assert from "node:assert/strict";
import { stageById } from "../public/js/stages.js";
import { newGame, tick, flip, otherPlayer } from "../public/js/match.js";
import { armTogether, takeTogether, togetherSummary } from "../public/js/kit/together.js";

const stage = stageById("apostles");
const settle = (g) => { for (let i = 0; i < 100 && g.phase === "peek"; i++) tick(g, 0.1); };
const pairOf = (g) => { const c = g.cards.find((x) => !x.matched && !x.faceUp); return [c, g.cards.find((x) => x.pairId === c.pairId && x.id !== c.id)]; };
const wrongPair = (g) => { const a = g.cards.find((x) => !x.matched && !x.faceUp); return [a, g.cards.find((x) => x.pairId !== a.pairId && !x.matched && !x.faceUp)]; };

test("take turns: Blue starts, a match keeps the turn, a miss passes it, with a tally for each", () => {
  const g = newGame({ seed: 3, stage, players: 2 }); settle(g);
  assert.equal(g.players, 2); assert.equal(g.turn, "blue");
  let [a, b] = pairOf(g);
  flip(g, a.id); const ev = flip(g, b.id);
  assert.equal(ev.find((e) => e.type === "match").by, "blue");
  assert.equal(g.turn, "blue", "a match keeps the turn");
  [a, b] = wrongPair(g);
  flip(g, a.id); const miss = flip(g, b.id);
  assert.equal(miss.find((e) => e.type === "mismatch").turn, "red");
  assert.equal(g.turn, "red", "a miss passes the turn");
  tick(g, 1);
  [a, b] = pairOf(g); flip(g, a.id); flip(g, b.id);
  assert.deepEqual(g.by, { blue: 1, red: 1 });
  assert.equal(g.turn, "red");
  assert.equal(otherPlayer("red"), "blue");
});

test("take turns: one shared score, a longer round and higher stars; solo is unchanged", () => {
  const solo = newGame({ seed: 3, stage }), duo = newGame({ seed: 3, stage, players: 2 });
  assert.equal(solo.players, 1); assert.deepEqual(solo.by, { blue: 0, red: 0 });
  assert.ok(duo.stage.length > solo.stage.length && duo.stage.star3 > solo.stage.star3);
  settle(duo); const [a, b] = pairOf(duo); flip(duo, a.id); flip(duo, b.id);
  assert.ok(duo.score > 0, "one shared score");
  settle(solo); const [c, d] = wrongPair(solo); flip(solo, c.id); flip(solo, d.id);
  assert.equal(solo.turn, "blue", "alone there are no turns to pass");
});

test("race: two boards from the same seed have the same cards, and each is its own game", () => {
  const mk = () => newGame({ seed: 77, stage, single: true, wave: 2, helper: { ...stage, noSwap: true } });
  const blue = mk(), red = mk();
  assert.deepEqual(blue.cards.map((c) => c.pairId + c.kind), red.cards.map((c) => c.pairId + c.kind));
  assert.equal(blue.cards.length, 12);
  settle(blue); settle(red);
  const [a, b] = pairOf(blue); flip(blue, a.id); flip(blue, b.id);
  assert.equal(blue.matches, 1); assert.equal(red.matches, 0);
  assert.ok(red.cards.every((c) => !c.matched && !c.faceUp), "Red's board is untouched by Blue's flips");
});

test("race: a board stops the moment its last pair is found (no clock, no next wave)", () => {
  const g = newGame({ seed: 5, stage, single: true, wave: 2 });
  settle(g);
  let done = null;
  for (let i = 0; i < 12 && !g.over; i++) { const [a, b] = pairOf(g); flip(g, a.id); const ev = flip(g, b.id); if (ev.some((e) => e.type === "board-done")) done = ev; }
  assert.ok(done, "board-done fired"); assert.equal(g.over, true); assert.equal(g.matches, 6); assert.equal(g.wave, 2);
  assert.deepEqual(tick(g, 5), []);
});

test("the 'found' summary never ranks, and the next round is solo again", () => {
  const s = togetherSummary({ blue: 6, red: 5 }, { verb: "found", thing: "pair", cheer: "Great memories!" });
  assert.equal(s.line, "Together you found 11 pairs!"); assert.equal(s.split, "Blue 6 · Red 5");
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});
