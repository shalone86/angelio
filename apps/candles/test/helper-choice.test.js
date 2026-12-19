// Your helper (helpers.js): who helps beside the priest. Each one has ONE small perk, in the pure rules (game.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HELPERS, helperById, helperItems, helperModels, modelOf } from "../public/js/helpers.js";
import { goalMet } from "../public/js/kit/unlocks.js";
import { STAGES } from "../public/js/stages.js";
import { newGame, tick, tapCandle, tapLamp, tapBigCandle, starsFor, needy, helperLight, blockedNeedy, lightFree, outFree, alongside, helpGap, blockerOf, NO_PERK } from "../public/js/game.js";

const byId = (id) => helperById(id);

test("eight helpers: the altar server is the starter, the others are earned with a goal and each has a perk", () => {
  assert.equal(HELPERS.length, 8);
  assert.equal(new Set(HELPERS.map((h) => h.id)).size, 8);
  assert.equal(HELPERS[0].id, "server");
  assert.ok(HELPERS[0].starter && Object.keys(HELPERS[0].perk).length === 0, "the starter has no perk");
  for (const h of HELPERS.slice(1)) {
    assert.ok(!h.starter && h.goal?.text && (h.goal.stat || h.goal.stage), `${h.id} has a goal`);
    assert.equal(Object.keys(h.perk).length >= 1, true, `${h.id} has a perk`);
    assert.ok(h.blurb.length < 140 && h.say, `${h.id}: short words`);
  }
  assert.equal(helperById("nobody").id, "server", "an unknown one falls back to the server");
  assert.deepEqual(new Set(helperItems().map((i) => i.category)), new Set(["helper"]));
});

test("goals open them: stats and stars", () => {
  const girl = byId("girl"), deacon = byId("deacon");
  assert.equal(goalMet(girl.goal, { stats: { lit: 39 } }), false);
  assert.equal(goalMet(girl.goal, { stats: { lit: 40 } }), true);
  assert.equal(goalMet(deacon.goal, { starsById: (id) => (id === "liturgy" ? 2 : 0) }), false);
  assert.equal(goalMet(deacon.goal, { starsById: (id) => (id === "liturgy" ? 3 : 0) }), true);
});

test("every helper's models are made, published and (the light pose) only where made", () => {
  const published = fs.readFileSync(new URL("../../../hub/public/js/published-variations.js", import.meta.url), "utf8");
  for (const h of HELPERS) {
    if (h.starter) { assert.equal(modelOf(h), "server"); continue; }
    for (const m of helperModels(h)) {
      assert.ok(fs.existsSync(new URL(`../../../hub/public/studio/variations/${m}.vox`, import.meta.url)), `${m}.vox is made`);
      assert.ok(published.includes(m.replace(/-(idle|walk|light)$/, "")) || published.includes("candle-helper"), `${m} is published`);
    }
    assert.equal(helperModels(h).some((m) => m.endsWith("-light")), !!h.light);
  }
});

test("lamp: the sister's lamp burns down more slowly", () => {
  const a = newGame({ seed: 3 }), b = newGame({ seed: 3, perk: byId("sister").perk });
  for (let i = 0; i < 100; i++) { tick(a, 0.1); tick(b, 0.1); }
  assert.ok(b.lamp > a.lamp + 0.05, `${b.lamp} vs ${a.lamp}`);
  assert.ok(1 - b.lamp > (1 - a.lamp) * 0.7 && 1 - b.lamp < (1 - a.lamp) * 0.9, "about a fifth slower");
});

test("warning: the bell boy gives one more second between the creak and the wind", () => {
  const at = (perk) => { const g = newGame({ seed: 4, perk }); g.t = 30; g.nextDraft = 0; const ev = tick(g, 0.1); assert.ok(ev.some((e) => e.type === "creak")); return g.draft.at - g.t; };
  assert.ok(Math.abs(at(NO_PERK) - 2) < 1e-9);
  assert.ok(Math.abs(at(byId("bell").perk) - 3) < 1e-9);
});

test("a person praying: the deacon's candles are worth two points, the priest's still one", () => {
  const prayer = (perk) => {
    const g = newGame({ seed: 5, perk });
    for (let i = 0; i < 300 && !g.people.length; i++) tick(g, 0.1);
    for (let i = 0; i < 21; i++) tick(g, 0.1);
    const p = g.people[0];
    for (const c of g.candles.filter((c) => blockerOf(g, c.id) === p)) { c.active = true; c.lit = false; }
    return { g, p };
  };
  let { g, p } = prayer(byId("deacon").perk);
  const s0 = g.score, n = blockedNeedy(g, p.id).length;
  assert.equal(helperLight(g, p.id).length, n);
  assert.equal(g.score - s0, n * 2);
  ({ g, p } = prayer(byId("deacon").perk));
  const s1 = g.score;
  assert.equal(helperLight(g, p.id, "priest").length, n);
  assert.equal(g.score - s1, n, "the priest has no perk");
  ({ g, p } = prayer(NO_PERK));
  const s2 = g.score; helperLight(g, p.id); assert.equal(g.score - s2, n);
});

test("wax: candles the old brother lights burn 40% longer; one you light yourself is ordinary again", () => {
  const burn = (perk) => { const g = newGame({ seed: 6, perk }); const c = g.candles.find((x) => x.active); c.lit = false; assert.ok(lightFree(g, c.id)); const life0 = c.life; for (let i = 0; i < 50; i++) tick(g, 0.1); return { used: life0 - c.life, c, g }; };
  const plain = burn(NO_PERK), old = burn(byId("old").perk);
  assert.ok(Math.abs(old.used - plain.used / 1.4) < 0.002, `${old.used} vs ${plain.used}`);
  // the priest's light has no perk
  const g = newGame({ seed: 6, perk: byId("old").perk }), c = g.candles.find((x) => x.active); c.lit = false;
  assert.ok(lightFree(g, c.id, "priest")); assert.equal(c.long, 1);
  c.lit = false; assert.ok(lightFree(g, c.id)); assert.equal(c.long, 1.4);
  c.lit = false; tapCandle(g, c.id); assert.equal(c.long, 1, "your own tap");
});

test("he helps by himself more often (grandmother) and the sacristan lights two beside each other", () => {
  assert.equal(helpGap(0), 22);
  assert.ok(helpGap(60, NO_PERK) > helpGap(0), "later, less often");
  assert.ok(Math.abs(helpGap(30, byId("grandmother").perk) - helpGap(30) * 0.7) < 1e-9);
  const g = newGame({ seed: 9 });
  for (const c of g.candles) { c.active = true; c.lit = false; }
  const [first, second, ...rest] = alongside(g, 5, byId("sacristan").perk.lights);
  assert.equal(first, 5); assert.equal(rest.length, 0);
  assert.equal(g.candles[second].rack, g.candles[5].rack, "on the same rack");
  assert.ok(Math.abs(g.candles[second].slot - g.candles[5].slot) <= 2);
  assert.deepEqual(alongside(g, 5, 1), [5], "the others light one");
  g.candles[second].lit = true;
  assert.ok(!alongside(g, 5, 2).includes(second), "never one that is already lit");
  assert.ok(outFree(g).includes(5));
});

test("walking speeds are small, and nobody is in the chapel at night (rules unchanged)", () => {
  for (const h of HELPERS) { const w = h.perk.walk ?? 1; assert.ok(w >= 0.7 && w <= 1.4, `${h.id} walks at ${w}`); }
  const night = STAGES.find((s) => s.id === "adoration");
  const g = newGame({ seed: 2, stage: night, perk: byId("deacon").perk });
  assert.deepEqual(helperLight(g, 1), []);
});

// pretend players (the stars are tuned in game.test.js: each helper must leave them where they were)
const play = (policy, perk, { seed = 7, every = 1, stage } = {}) => {
  const g = newGame({ seed, stage, perk }); let wait = 0;
  while (!g.over) { tick(g, 0.1); wait -= 0.1; if (wait <= 0) { policy(g); wait = every; } }
  return g;
};
const slowKid = (g) => { if (g.stage.taper && g.taper <= 0) return tapBigCandle(g); const out = needy(g).map((id) => g.candles[id]).find((c) => !c.lit); if (out) tapCandle(g, out.id); else if (g.lampOut) tapLamp(g); };
const focused = (g) => {
  if (g.lampOut || g.lamp < 0.3) return tapLamp(g);
  if (g.stage.taper && g.taper <= 0) return tapBigCandle(g);
  const n = needy(g).map((id) => g.candles[id]), pick = n.find((c) => c.lit) ?? n[0];
  if (pick) return tapCandle(g, pick.id);
  const p = g.people.find((x) => g.t >= x.at && blockedNeedy(g, x.id).length);
  if (p) helperLight(g, p.id);
};
test("with any helper: idle gets 1 star, a slow little one 2, a quick focused player 3 (Sunday Mass)", () => {
  for (const h of HELPERS) for (const seed of [1, 2, 3, 7, 42]) {
    assert.equal(starsFor(play(() => {}, h.perk, { seed })), 1, `${h.id} idle ${seed}`);
    assert.equal(starsFor(play(slowKid, h.perk, { seed, every: 2 })), 2, `${h.id} slow ${seed}`);
    assert.equal(starsFor(play(focused, h.perk, { seed, every: 0.8 })), 3, `${h.id} focused ${seed}`);
  }
});
