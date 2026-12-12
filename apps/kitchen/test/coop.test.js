import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES } from "../public/js/stages.js";
import { CHEFS, chefById, introForTwo, houseOfTwo } from "../public/js/chefs.js";
import { currentStep, tapIngredient, tapStation, measureAdd, measurePour, tick } from "../public/js/kitchen.js";
import { newCoop, coopTick, takeOrder, coopScore, coopStars, coopStage, openOrders, heldBy } from "../public/js/coop.js";

// a pretend kid: one tap every `gap` seconds, takes the first free order when idle
function kidAct(g) {
  if (g.measuring) { if (g.measuring.current < g.measuring.target) measureAdd(g); else measurePour(g); return; }
  if (g.cooking) return;
  const step = currentStep(g);
  if (!step) return;
  if (step.type === "gather") tapIngredient(g, step.needs.find((i) => !g.gathered.includes(i)));
  else if (step.type === "measure") tapIngredient(g, step.ing);
  else tapStation(g, step.station);
}
function play(stageId, { gap = 0.9, seed = 5, chefs = { blue: "sister", red: "novice" }, kids = ["blue", "red"] } = {}) {
  const stage = STAGES.find((s) => s.id === stageId);
  const co = newCoop({ stage, chefs, seed });
  const next = { blue: 0.4, red: 0.9 };
  let guard = 0;
  while (!co.over && guard++ < 20000) {
    coopTick(co, 0.1);
    for (const who of kids) {
      next[who] -= 0.1;
      if (next[who] > 0 || co.over) continue;
      next[who] = gap;
      const g = co.players[who];
      if (!g.dish) { const o = openOrders(co)[0]; if (o) takeOrder(co, who, o.id); } else kidAct(g);
    }
    if (co.stage.endless && co.t > 240) break;
  }
  return co;
}

test("two cooks start with orders on a shared rail and an idle counter each", () => {
  const co = newCoop({ stage: STAGES[0], chefs: { blue: "sister", red: "novice" }, seed: 1 });
  assert.equal(co.orders.length, 2);
  assert.equal(co.players.blue.dish, null);
  assert.equal(co.players.red.chef.id, "novice");
});

test("an order goes to the cook who taps it; the other side can't take it; a busy cook is told gently", () => {
  const co = newCoop({ stage: STAGES[0], chefs: { blue: "sister", red: "novice" }, seed: 1 });
  const [a, b] = co.orders;
  assert.ok(takeOrder(co, "blue", a.id).ok);
  assert.equal(co.players.blue.dish.id, a.dish.id);
  assert.equal(takeOrder(co, "red", a.id).why, "taken");
  assert.equal(takeOrder(co, "blue", b.id).why, "busy");
  assert.equal(co.players.red.dish, null);
  assert.ok(takeOrder(co, "red", b.id).ok);
  assert.equal(heldBy(co, "red").id, b.id);
  // a cook with no dish taps stations: quietly nothing
  const co2 = newCoop({ stage: STAGES[0], seed: 2 });
  assert.deepEqual(tapStation(co2.players.red, "board").events, []);
  assert.deepEqual(tapIngredient(co2.players.red, "lime").events, []);
});

test("serving feeds one shared score, streak and rail; each side keeps a tally", () => {
  const co = play("cold", { seed: 3 });
  assert.ok(co.dishesDone >= 2);
  assert.equal(co.by.blue.dishes + co.by.red.dishes, co.dishesDone);
  assert.equal(co.by.blue.points + co.by.red.points, coopScore(co) - 0);
  assert.ok(co.by.blue.dishes > 0 && co.by.red.dishes > 0, "both cooks serve");
});

test("a guest who waits too long leaves; in Endless that costs a shared heart", () => {
  const co = newCoop({ stage: STAGES.find((s) => s.id === "endless"), seed: 4 });
  takeOrder(co, "blue", co.orders[0].id);
  let hearts = co.hearts;
  for (let i = 0; i < 2000 && co.hearts === hearts; i++) coopTick(co, 0.1);
  assert.ok(co.hearts < hearts, "a guest leaving costs a heart");
  assert.equal(co.players.blue.dish, null, "the cook's counter is cleared");
  assert.ok(co.orders.length <= 3);
});

test("St. Benedict's patience applies only at his own counter", () => {
  const co = newCoop({ stage: STAGES[0], chefs: { blue: "patient", red: "sister" }, seed: 1 });
  const [a, b] = co.orders, base = a.max;
  takeOrder(co, "blue", a.id); takeOrder(co, "red", b.id);
  assert.equal(a.max, base * 1.5);
  assert.equal(b.max, base);
});

test("the intro follows both picks", () => {
  const sis = chefById("sister"), mon = chefById("novice"), mon2 = chefById("autochop");
  assert.equal(houseOfTwo(sis, chefById("autoskillet")), "sisters");
  assert.equal(houseOfTwo(mon, mon2), "brothers");
  assert.equal(houseOfTwo(sis, mon), "cooks");
  assert.match(introForTwo(sis, sis), /^The sisters are cooking/);
  assert.match(introForTwo(mon, mon2), /^The brothers are cooking/);
  assert.match(introForTwo(sis, mon), /^The cooks are making/);
});

test("stars for a pair: kids with teamwork 3-star every timed stage, slower kids still get 2, one cook alone can't 3-star", () => {
  for (const st of STAGES.filter((s) => !s.endless)) {
    const two = coopStage(st);
    assert.ok(two.star3 < st.star3 * 2 && two.star2 < st.star2 * 2, st.id);
    const best = (o) => Math.max(...[1, 2, 3].map((seed) => coopStars(play(st.id, { seed, ...o }))));
    const worst = (o) => Math.min(...[1, 2, 3].map((seed) => coopStars(play(st.id, { seed, ...o }))));
    assert.equal(best({ gap: 1.5 }), 3, `${st.id}: a pair earns 3 stars`);
    assert.ok(worst({ gap: 2.6 }) >= 2, `${st.id}: slower kids still get 2`);
    assert.ok(best({ gap: 2, kids: ["blue"] }) <= 2, `${st.id}: one cook alone is not enough for 3`);
  }
});

import fs from "node:fs";
const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const view = fs.readFileSync(new URL("../public/js/coop-view.js", import.meta.url), "utf8");
const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

test("Play together is wired like the other arcade games: chip, setup with a chef per player, one-shot, solo Today's Challenge", () => {
  assert.match(app, /\$\{togetherChip\(\)\}/);
  assert.match(app, /openTogetherSetup\(\{[\s\S]*?perPlayer: true[\s\S]*?armTogether\(\)/);
  assert.match(app, /const two = armed && !daily;/);
  assert.match(app, /viewPlayTogether\(/);
  assert.match(view, /addPlayTogetherAgain\(app/);
  assert.match(view, /togetherSummaryHtml\(/);
  assert.match(sw, /js\/coop\.js/); assert.match(sw, /js\/coop-view\.js/);
});

test("a finger belongs to its own half: a card's left half is Blue's, the right half Red's", () => {
  assert.match(view, /sideOfX\(e\.clientX - r\.left, r\.width\)/);
});
