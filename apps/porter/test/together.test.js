// Two players on one device (kit/together.js): two gates side by side, Blue's at the left and Red's at the right.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newDuo, tickDuo, welcome, sendAway, waiting, brotherInGate, ringBell, duoScore, duoTally, starsForDuo, starsFor, newGame, TOGETHER, SIDES } from "../public/js/porter.js";
import { STAGES } from "../public/js/stages.js";
import { PORTERS, porterById } from "../public/js/porters.js";
import { armTogether, takeTogether, sideOfX, togetherSummary, stageChoices } from "../public/js/kit/together.js";

const read = (f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const src = read("app.js"), duoSrc = read("duo-view.js"), gateSrc = read("gate.js");

// a pretend pair: each side answers after `delay` s (right, with a slip now and then if `err`), waiting for brothers crossing the gate
function playDuo(delay, { seed = 7, stage = STAGES[0], err = 0, cap = 600, strat = "right", porters } = {}) {
  const d = newDuo({ seed, stage, porters });
  const slip = (() => { let a = seed * 7919 + 13; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; })();
  const seen = { blue: 0, red: 0 }, who = { blue: null, red: null };
  while (!d.over && d.t < cap) {
    tickDuo(d, 0.1);
    for (const s of SIDES) {
      const g = d.lanes[s], v = waiting(g);
      if (v !== who[s]) { who[s] = v; seen[s] = 0; }
      if (!v || strat === "idle") continue;
      seen[s] += 0.1; if (seen[s] < delay) continue;
      const r = v.answer === "away" ? "away" : "welcome", act = strat === "welcome" || strat === "away" ? strat : slip() < err ? (r === "away" ? "welcome" : "away") : r;
      if (act === "welcome" && brotherInGate(g)) continue;
      if (act === "welcome") welcome(g); else sendAway(g);
    }
  }
  return d;
}

test("two gates: each side is a whole game of its own, with its own line, brothers, combo and porter", () => {
  const d = newDuo({ seed: 3, porters: { blue: porterById("dog"), red: porterById("bell") } });
  assert.deepEqual(SIDES, ["blue", "red"]);
  assert.ok(d.lanes.blue !== d.lanes.red && d.lanes.blue.porter.dog && d.lanes.red.porter.bell);
  const sides = new Set();
  for (let i = 0; i < 400; i++) for (const e of tickDuo(d, 0.1)) if (e.type === "arrive" || e.type === "brother-start") sides.add(`${e.type}-${e.side}`);
  for (const k of ["arrive-blue", "arrive-red", "brother-start-blue", "brother-start-red"]) assert.ok(sides.has(k), `${k} happened`);
  assert.notDeepEqual(d.lanes.blue.queue.map((v) => v.def), d.lanes.red.queue.map((v) => v.def), "two different lines of visitors");
});

test("answers on one side only change that side; the score is shared", () => {
  const d = newDuo({ seed: 5 });
  while (!waiting(d.lanes.blue) || !waiting(d.lanes.red)) tickDuo(d, 0.1);
  const red0 = d.lanes.red.score;
  d.lanes.blue.front.answer = "in"; d.lanes.red.front.answer = "in";
  const b = welcome(d.lanes.blue)[0];
  assert.ok(b.correct && b.points > 0);
  assert.equal(d.lanes.red.score, red0); assert.ok(waiting(d.lanes.red), "red's visitor is still at red's gate");
  welcome(d.lanes.red);
  assert.equal(duoScore(d), Math.round(d.lanes.blue.score + d.lanes.red.score));
  assert.deepEqual(duoTally(d), { blue: 1, red: 1 });
  const sum = togetherSummary(duoTally(d), { verb: "helped", thing: "visitor" });
  assert.equal(sum.line, "Together you helped 2 visitors!"); assert.equal(sum.split, "Blue 1 · Red 1");
});

test("the round ends at the bell for both; the feast day ends when either gate's line is too long", () => {
  const d = playDuo(1.5, { seed: 2, strat: "right" });
  assert.ok(d.over && d.endReason === "bell" && d.lanes.blue.over && d.lanes.red.over);
  const feast = STAGES.find((s) => s.endless), idle = playDuo(1, { stage: feast, strat: "idle" });
  assert.equal(idle.endReason, "line");
  assert.ok(SIDES.some((s) => idle.lanes[s].queue.length >= feast.maxLine));
  assert.deepEqual(tickDuo(idle, 0.1), [], "nothing after the end");
});

test("one-shot: the round for two is taken once, the next one is solo again", () => {
  assert.equal(takeTogether(), false);
  armTogether(); assert.equal(takeTogether(), true); assert.equal(takeTogether(), false);
});

test("two players: 3 stars within reach of a pair (documented numbers)", () => {
  for (const stage of STAGES) {
    const duo = newDuo({ stage }), solo = newGame({ stage });
    assert.equal(duo.stage.star3, stage.endless ? TOGETHER.endlessStar3 : Math.round(stage.star3 * TOGETHER.stars));
    assert.equal(duo.stage.star2, Math.round(stage.star2 * TOGETHER.stars));
    assert.ok(duo.stage.star3 <= solo.stage.star3, `${stage.id}: two-player 3 stars ${duo.stage.star3} <= solo ${solo.stage.star3}`);
    let careful = 0, slow = 0;
    for (const seed of [1, 2, 3, 7, 42, 11, 13]) {
      assert.equal(starsForDuo(playDuo(1, { seed, stage, strat: "idle" })), 1, `${stage.id} idle`);
      // (the endless feast day is the exception: it adds up for as long as the day lasts, so even answering everything the same way scores a lot; same as solo's score there)
      if (!stage.endless) for (const s of ["welcome", "away"]) assert.ok(starsForDuo(playDuo(0.5, { seed, stage, strat: s })) < 3, `${stage.id} always ${s}`);
      if (starsForDuo(playDuo(2, { seed, stage, err: 0.1 })) === 3) careful++;   // 2 s to answer, slips 1 time in 10
      if (starsForDuo(playDuo(2.5, { seed, stage })) === 3) slow++;              // slow but always right
      assert.ok(starsForDuo(playDuo(3.5, { seed, stage, err: 0.1 })) >= 2, `${stage.id} a slow, slipping pair still gets 2 stars (seed ${seed})`);
    }
    assert.equal(slow, 7, `${stage.id}: a slow but right pair gets 3 stars on ${slow} of 7`);
    assert.ok(careful >= (stage.endless ? 3 : 5), `${stage.id}: a careful pair (2 s, 1 slip in 10) gets 3 stars on ${careful} of 7`);
  }
});

test("every porter can play each side of every timed stage and beat an idle pair", () => {
  for (const p of PORTERS) for (const stage of STAGES.slice(0, 3)) {
    const d = playDuo(1.5, { seed: 7, stage, porters: { blue: p, red: porterById("porter") } });
    assert.ok(duoScore(d) > 300, `${p.id} on ${stage.id}: ${duoScore(d)}`);
  }
  const bell = newDuo({ porters: { blue: porterById("bell"), red: porterById("porter") } });
  assert.equal(ringBell(bell.lanes.blue).length, 1); assert.equal(ringBell(bell.lanes.red).length, 0, "only the bell sister's side has a bell");
});

test("the setup offers every stage and a porter for each player; end screen: score, counts, Play together again", () => {
  assert.match(src, /stageChoices\(STAGES/); assert.match(src, /playerRows\(\{ items: porterItems\(\)[^;]*pick: both, thing: "porter"/); assert.match(src, /category: "gate"[^}]*preview: previewGate, pick: shared, key: "gate"/);
  assert.match(src, /takeTogether\(\)/); assert.match(src, /togetherChip\(\)/); assert.match(src, /!daily && takeTogether/);
  assert.match(duoSrc, /addPlayTogetherAgain\(app/); assert.match(duoSrc, /score, stars/); assert.match(duoSrc, /togetherSummaryHtml\(tally/);
  const all = stageChoices(STAGES, (i) => i === 0, () => "locked");
  assert.equal(all.length, STAGES.length); assert.ok(all[0].locked === undefined && all[1].locked === "locked", "locked ones are shown with their reason");
});

test("two gates side by side: Blue left, Red right; taps only work on your own half; no 'friend's side' messages", () => {
  assert.ok(sideOfX(100, 1000) === "blue" && sideOfX(900, 1000) === "red");
  assert.match(gateSrc, /makeUnit\(porters\.blue \?\? who, -GATE_GAP, false/); assert.match(gateSrc, /makeUnit\(porters\.red \?\? who, GATE_GAP, true/);
  assert.match(duoSrc, /const s = dn\.s/, "a finger keeps the side it began on");
  assert.match(duoSrc, /data-side="\$\{side\}"/, "each side's buttons carry their side");
  assert.ok(!/friend/i.test(duoSrc + src));
  assert.match(duoSrc, /gate\.lanes\[s\]\.isGate/);
});
