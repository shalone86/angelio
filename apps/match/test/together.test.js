// Play together: Take turns (one board, Blue then Red) and Race (two identical boards, each flipped on its own).
import { test } from "node:test";
import assert from "node:assert/strict";
import { stageById } from "../public/js/stages.js";
import { newGame, tick, flip, otherPlayer, starsFor, TOGETHER } from "../public/js/match.js";
import { STAGES } from "../public/js/stages.js";
import { helperById } from "../public/js/helpers.js";
import { readFileSync } from "node:fs";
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
  assert.ok(duo.stage.length > solo.stage.length && duo.stage.star3 === Math.round(solo.stage.star3 * TOGETHER.stars), "a longer round, and 3 stars asks a bit less than solo's");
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

// ── his playtest (Dec 2026): 3 stars was too hard for two; the end screens show the score; Play together again; every stage + helper + card style in the setup ──
// A pretend pair on one board (take turns): the same bot as the solo balance test, `pause` s between flips, remembering `mem` cards.
function bot(stage, skill, seed) {
  const g = newGame({ seed, stage, helper: helperById("starter"), players: 2 }), mem = new Map();
  const rem = (c) => { mem.delete(c.id); mem.set(c.id, c.pairId); while (mem.size > skill.mem) mem.delete(mem.keys().next().value); };
  let actIn = 0.4, lastWave = g.wave;
  while (!g.over && g.t < 400) {
    for (const ev of tick(g, 0.05)) if (ev.type === "wind-swap") for (const id of ev.ids) mem.delete(id);
    if (g.wave !== lastWave) { mem.clear(); lastWave = g.wave; }
    if (g.phase === "peek" && g.peekLeft > 1.8) for (const c of g.cards) if ((seed + c.slot) % 10 < skill.peekTen) rem(c);
    for (const c of g.cards) if (c.faceUp && !c.matched) rem(c);
    if (g.phase !== "play") continue;
    actIn -= 0.05;
    if (actIn > 0) continue;
    actIn = skill.pause;
    if (g.open.length === 1) {
      const o = g.cards.find((c) => c.id === g.open[0]), mate = g.cards.find((c) => c.pairId === o.pairId && c.id !== o.id);
      const knows = mem.has(mate.id) && Math.floor(g.t * 10) % 10 < skill.accTen, others = g.cards.filter((c) => !c.matched && c.id !== o.id);
      flip(g, (knows ? mate : others[Math.floor(g.r() * others.length)]).id);
    } else {
      const byPair = new Map();
      for (const [id, pid] of mem) { const card = g.cards.find((c) => c.id === id); if (card && !card.matched && !card.faceUp) byPair.set(pid, [...(byPair.get(pid) ?? []), id]); }
      const known = [...byPair.values()].find((ids) => ids.length === 2);
      if (known) { flip(g, known[0]); actIn = skill.pause * 0.55; continue; }
      const pool = g.cards.filter((c) => !c.matched && !c.faceUp && !mem.has(c.id)), any = pool.length ? pool : g.cards.filter((c) => !c.matched && !c.faceUp);
      if (any.length) flip(g, any[Math.floor(g.r() * any.length)].id);
    }
  }
  return g;
}
test("take turns: 3 stars within reach of a pair that remembers a few cards; a slower pair still gets 2; the Rush has its own numbers", () => {
  const kid = { pause: 1.4, mem: 4, peekTen: 4, accTen: 7 }, slow = { pause: 2, mem: 3, peekTen: 3, accTen: 6 }, seeds = [1, 2, 3, 7, 42, 11, 13];
  for (const stage of STAGES) {
    const duo = newGame({ seed: 1, stage, players: 2 });
    if (stage.endless) assert.deepEqual([duo.stage.star2, duo.stage.star3], TOGETHER.rush); else assert.equal(duo.stage.star3, Math.round(stage.star3 * TOGETHER.stars));
    const three = seeds.filter((sd) => starsFor(bot(stage, kid, sd)) === 3).length, two = seeds.filter((sd) => starsFor(bot(stage, slow, sd)) >= 2).length;
    if (!stage.endless) assert.ok(three >= 5, `${stage.id}: a pair like the kid bot gets 3 stars on ${three} of 7`);
    assert.ok(two >= (stage.endless ? 4 : 5), `${stage.id}: a slower pair gets 2+ stars on ${two} of 7`);
    assert.equal(starsFor(newGame({ seed: 1, stage, players: 2 })) <= 1, true, `${stage.id}: a board nobody touches`);
  }
  assert.equal(TOGETHER.calmMisses, 9, "calm mode: 3 stars for two allows 9 misses (6 for one)");
});
test("the setup offers every stage, the Patron Helper, card back and table (rows that open the grid); end screens (turns and race) show the shared score and Play together again", () => {
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8"), race = readFileSync(new URL("../public/js/race.js", import.meta.url), "utf8");
  assert.match(src, /stageChoices\(STAGES/); assert.match(src, /pickers: \[\[HELPER_DOCK, previewHelper, \"helper\"\], \[CARD_DOCK, previewDesign, \"design\"\], \[TABLE_DOCK, previewTable, \"table\"\]\]/); assert.match(src, /label: "Your helper"/); assert.match(src, /label: "Card back"/); assert.match(src, /label: "Your table"/);
  assert.match(src, /addPlayTogetherAgain\(app/); assert.match(src, /score: Math\.round\(g\.score\), stars/);
  assert.match(race, /addPlayTogetherAgain\(app/); assert.match(race, /score: Math\.round\(b\.g\.score \+ r\.g\.score\), stars/);
});
