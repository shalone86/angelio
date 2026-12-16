// Two cooks, one kitchen (kit/together.js): the pure rules for "Play together" in Convent Kitchen. No DOM.
//
// Blue cooks at the left counter and Red at the right one, each with their own chef. In the middle is ONE shared rail
// of orders: a guest's order can be cooked by either side. A cook taps an order to take it to their own station (it
// stays on the rail marked with their color), cooks it with the same rules as solo (kitchen.js does every tap), and
// serving it feeds the shared guests, the shared score, the shared hearts and the shared streak.
import { stageById } from "./stages.js";
import { chefById } from "./chefs.js";
import { newGame, assignDish, idleCook, pickNextDish, mulberry32, tick as tickCook } from "./kitchen.js";
import { SIDES } from "./kit/together.js";

// How a kitchen for two differs from a solo one. Orders wait longer (there are more of them at once), the rail holds
// three, the next order comes quickly. The stars are lower than twice the solo goals: a pair can't be twice as fast,
// since they also pick orders. Tuned with pretend cooks in test/coop.test.js.
export const COOP = { patience: 1.8, rail: 3, firstOrders: 2, spawnAfter: 1.6, thirdAt: 4, star2: 1.1, star3: 1.2 };

/** The stage as played by two: more patience per order, and star goals a pair can reach with teamwork. */
export function coopStage(stage) {
  const st = typeof stage === "string" ? stageById(stage) : stage;
  return {
    ...st,
    orderPatience: Math.round(st.orderPatience * COOP.patience),
    star2: Math.round(st.star2 * COOP.star2 / 10) * 10,
    star3: Math.round(st.star3 * COOP.star3 / 10) * 10,
  };
}

const basePatience = (co) => {
  let base = co.stage.orderPatience; // already scaled for two by coopStage
  if (co.stage.endless) base = Math.max(10 * COOP.patience, base - Math.floor(co.t / 30) * 5 * COOP.patience);   // faster every 30 s
  return base;
};

/** A new kitchen for two. `chefs` is {blue, red} (chef objects or ids). */
export function newCoop({ stage, chefs = {}, expertTimers = false, seed = null } = {}) {
  const stg = coopStage(stage);
  const rng = seed != null ? mulberry32(seed) : Math.random;
  const co = {
    stage: stg, rng, t: 0, over: false,
    orders: [], nextOrderId: 1, dealt: 0, lastDish: null, spawnAt: 0,
    hearts: stg.endless ? (stg.maxHearts ?? 3) : 0, maxHearts: stg.endless ? (stg.maxHearts ?? 3) : 0,
    streak: 0, bestStreak: 0, dishesDone: 0, wrong: 0, lost: 0,
    by: { blue: { dishes: 0, points: 0 }, red: { dishes: 0, points: 0 } },
    players: {},
  };
  co.served = (g, dish, pts, speedBonus, events) => {
    const who = g.player;
    g.score += pts;
    co.dishesDone += 1;
    co.streak += 1;
    if (co.streak > co.bestStreak) co.bestStreak = co.streak;
    co.by[who].dishes += 1;
    co.by[who].points += pts;
    const i = co.orders.findIndex((o) => o.by === who && o.dish.id === dish.id);
    if (i >= 0) co.orders.splice(i, 1);
    co.spawnAt = Math.max(co.spawnAt, co.t + COOP.spawnAfter);
    events.push({ type: "serve", player: who, dish, points: pts, speedBonus, banner: { badge: `+${pts} pts`, title: dish.name, body: dish.liner, error: false } });
  };
  for (const id of SIDES) {
    const g = newGame({ stage: stg, chef: chefs[id] ? (typeof chefs[id] === "string" ? chefById(chefs[id]) : chefs[id]) : chefById("sister"), expertTimers, rng, co });
    g.player = id;
    co.players[id] = g;
  }
  for (let i = 0; i < COOP.firstOrders; i++) addOrder(co);
  co.spawnAt = COOP.thirdAt;
  return co;
}

function addOrder(co) {
  let dish = null;
  for (let tries = 0; tries < 5; tries++) {
    dish = pickNextDish({ stage: co.stage, dishesDone: co.dealt, rng: co.rng }, co.lastDish);
    if (!co.orders.some((o) => o.dish.id === dish.id) || co.stage.featured.length + co.stage.pool.length < 3) break;
  }
  co.dealt += 1;
  co.lastDish = dish.id;
  const p = basePatience(co);
  const o = { id: co.nextOrderId++, dish, patience: p, max: p, by: null };
  co.orders.push(o);
  return o;
}

export const orderOf = (co, id) => co.orders.find((o) => o.id === id);
export const isIdle = (g) => !g.dish;
/** The order a player is cooking, if any. */
export const heldBy = (co, who) => co.orders.find((o) => o.by === who) ?? null;

/** `who` taps an order on the rail to cook it at their own station. */
export function takeOrder(co, who, orderId) {
  const events = [];
  const g = co.players[who], o = orderOf(co, orderId);
  if (!g || !o || co.over) return { events, ok: false };
  if (o.by === who) return { events, ok: false };
  if (o.by) {
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", player: who, badge: "Taken!", title: `${o.by === "blue" ? "Blue" : "Red"} is cooking that one`, body: "Pick another order from the middle.", error: true, soft: true });
    return { events, ok: false, why: "taken" };
  }
  if (!isIdle(g)) {
    events.push({ type: "sfx", name: "error" });
    events.push({ type: "banner", player: who, badge: "Busy!", title: "Finish your dish first", body: "Then pick the next order from the middle.", error: true, soft: true });
    return { events, ok: false, why: "busy" };
  }
  if (g.chef.id === "patient" && !o.boosted) { o.boosted = true; o.patience *= 1.5; o.max *= 1.5; } // St. Benedict's guests wait longer, at his own counter
  o.by = who;
  assignDish(g, o.dish, o.patience, o.max);
  events.push({ type: "sfx", name: "pop", idx: 1 }, { type: "taken", player: who, order: o });
  return { events, ok: true };
}

/** Orders still waiting for a cook. */
export const openOrders = (co) => co.orders.filter((o) => !o.by);

export const coopScore = (co) => Math.round(co.players.blue.score + co.players.red.score);
export function coopStars(co) {
  const score = coopScore(co);
  if (score >= co.stage.star3) return 3;
  if (score >= co.stage.star2) return 2;
  if (co.dishesDone >= 1 || score > 0 || !co.stage.endless) return 1;
  return 0;
}
export const coopTimeLeft = (co) => (co.stage.endless ? Infinity : Math.max(0, co.stage.length - co.t));

/** Move the kitchen on by `dt` seconds. Returns {events}; a `finish` event ends the round. */
export function coopTick(co, dt) {
  const events = [];
  if (co.over || dt <= 0) return { events };
  co.t += dt;
  // each cook's own station (timers, side drinks, auto-chef); the round's end and the guests' patience are the rail's
  for (const id of SIDES) {
    const res = tickCook(co.players[id], dt);
    for (const ev of res.events) {
      if (ev.type === "finish" || ev.type === "timeout") continue;
      if (ev.type === "burn") co.streak = 0;
      events.push({ ...ev, player: id });
    }
  }
  if (!co.stage.endless && co.t >= co.stage.length) {
    co.t = co.stage.length;
    co.over = true;
    for (const id of SIDES) co.players[id].over = true;
    events.push({ type: "finish" });
    return { events };
  }
  // the guests' patience: every order on the rail waits, whether or not someone has taken it
  for (const o of [...co.orders]) {
    o.patience -= dt;
    if (o.patience > 0) continue;
    co.orders.splice(co.orders.indexOf(o), 1);
    co.streak = 0;
    co.lost += 1;
    co.spawnAt = Math.max(co.spawnAt, co.t + COOP.spawnAfter);
    if (o.by) idleCook(co.players[o.by]);
    events.push({ type: "sfx", name: "error" });
    if (co.stage.endless) {
      co.hearts = Math.max(0, co.hearts - 1);
      if (co.hearts <= 0) {
        co.over = true;
        for (const id of SIDES) co.players[id].over = true;
        events.push({ type: "finish" });
        return { events };
      }
      events.push({ type: "timeout", hearts: co.hearts, order: o });
      events.push({ type: "banner", badge: "Missed Order!", title: `${co.hearts} Heart${co.hearts === 1 ? "" : "s"} Left`, body: "Keep cooking, together! A new order is up.", error: true });
    } else {
      events.push({ type: "timeout", order: o });
      events.push({ type: "banner", badge: "Fresh Order!", title: "A guest moved along", body: "No worries, here's the next dish!", error: true });
    }
  }
  // new orders come to the rail
  if (co.orders.length < COOP.rail && co.t >= co.spawnAt) {
    addOrder(co);
    co.spawnAt = co.t + COOP.spawnAfter;
    events.push({ type: "sfx", name: "pop", idx: 0 }, { type: "newOrder" });
  }
  return { events };
}
