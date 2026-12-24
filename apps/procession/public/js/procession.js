// Pure simulation engine for Procession! (3-lane steering + hazard clearing ahead of the parish).
// Runs identically in Node tests and the 3D browser road without touching DOM or Three.js.

import { streetSides, nearestStreet, STREET_HALF } from "./streets.js";
import { crewById } from "./crew.js";
import { stepAgents, turnToward } from "./kit/steer.js"; // the one walking module (kit/steer.js): helpers walk and turn through it

export const LANE_X = [-20, 0, 20];
export const ROAD_HALF = 30;
export const SIDEWALK_X = 34.5;
export const SPAWN_Z = -100;
export const FRONT_Z = 34;
export const CHURCH_STOP_Z = FRONT_Z - 20;
// The parish church's solid walls (road.js draws it with its doors at the church's z): 19 to each side of the road's
// middle, from just in front of the doors (pillars) back 26. The runner can't walk into it; the steps in front are fine.
export const CHURCH = { halfW: 41, front: 0.7, back: 50 }; // his big churches (town-houses.js CHURCHES), 90 voxels across
/** The hall inside the church doors (road.js draws it): the column walks this far in. */
export const CHURCH_HALL = 16;
/** How long the ending takes: the column walks up the road, narrows to fit the doors and goes in (his note, Dec 23: the players
 * clipped through the church at the end). */
export const ARRIVE_T = 3.4;
/** Where the front of the column is, `t` seconds into the ending: from FRONT_Z to CHURCH_HALL - 2 inside the doors. */
export const arrivalZ = (t) => { const k = Math.min(1, t / (ARRIVE_T - 0.4)); return FRONT_Z - (k * (2 - k)) * (FRONT_Z - (CHURCH_STOP_Z - CHURCH_HALL + 2)); };
/** Where each helper waits at the end: beside the doors, out of the column's way (blue on the left, red or one helper on the right). */
export const HELPER_END_X = 15;
export const CREW_R = 2.2;
/** Where a lone helper starts: beside the column's front corner, not in front of its middle where the cross and banners hid it. */
export const RUNNER_START_X = 14;
export const PROC_HALF_W = 8.2;
export const CREW_BOUNDS = { minX: -35, maxX: 35, minZ: -86, maxZ: 22 };
export const MAX_CANDLES = 7;
const SIDES_ = ["blue", "red"];
export const MOVING_KINDS = new Set(["dog", "cat", "wanderer"]);

export const KINDS = {
  pothole:      { halfW: 7.2, halfZ: 5.2, need: 1.20, pts: 10,  hz: true,  cat: "hole",  msg: "They tripped in a pothole!" },
  lamp:         { halfW: 4.5, halfZ: 4.5, need: 0.45, pts: 20,  hz: false, cat: "lamp",  msg: "It was too dark to see the way!" },
  person:       { halfW: 5.0, halfZ: 5.0, need: 0.70, pts: 20,  hz: true,  cat: "crowd", moveOut: 18, msg: "They bumped into someone on the road!" },
  wanderer:     { halfW: 5.0, halfZ: 5.0, need: 0.70, pts: 25,  hz: true,  cat: "crowd", moveOut: 18, msg: "They bumped into a wandering neighbor!" },
  car:          { halfW: 8.2, halfZ: 8.5, need: 2.00, pts: 40,  hz: true,  cat: "crowd", moveOut: 14, msg: "A parked car blocked the lane!" },
  brokenBridge: { halfW: 9.2, halfZ: 6.5, need: 1.40, pts: 25,  hz: true,  cat: "hole",  msg: "Watch out — a broken bridge!" },
  dog:          { halfW: 5.0, halfZ: 4.5, need: 0.65, pts: 30,  hz: true,  cat: "crowd", moveOut: 28, msg: "A playful pup ran right across the path!" },
  cat:          { halfW: 4.6, halfZ: 4.2, need: 0.60, pts: 35,  hz: true,  cat: "crowd", moveOut: 28, msg: "A darting parish cat crossed the path!" },
  // One goose of a flock (spawnFlock): its own meter, a bit shorter than other single hazards. The gosling is smaller still.
  goose:        { halfW: 3.4, halfZ: 3.4, need: 0.50, pts: 45,  hz: true,  cat: "crowd", moveOut: 30, msg: "A goose waddled right into the procession!" },
  truck:        { halfW: 9.2, halfZ: 11.5,need: 2.65, pts: 100, hz: true,  cat: "crowd", moveOut: 13, msg: "A delivery truck blocked the way!" },
  puddle:       { halfW: 6.5, halfZ: 5.5, need: 1.05, pts: 25,  hz: true,  cat: "hole",  msg: "They splashed in a spreading puddle!" },
  bossBridge:   { halfW: 30,  halfZ: 8.5, need: 3.00, pts: 500, hz: true,  cat: "hole",  boss: true, msg: "They had to wade through the river!" },
  bossBand:     { halfW: 17.5,halfZ: 6.5, need: 3.10, pts: 400, hz: true,  cat: "crowd", slow: 0.68, boss: true, moveOut: 26, msg: "A marching band marched into the procession!" },
};

// ── The flock of geese ──
export const GOOSE_WALK = 2.6;        // how fast they waddle across the road (the wanderers walk at 10.5)
export const GOOSE_GAP = 20;          // one lane-width between one goose and the next
export const GOSLING_BEHIND = 7.5;    // a gosling walks this far behind the adult it follows
export const FLOCK_AFTER = 60;        // never before the first minute of a stage
export const GEESE_CHANCE = 0.45;     // chance that a spawn is the flock, once one is allowed
export const FLOCK_EVERY = 40;        // seconds between one flock and the next
export const NEED_GOSLING = 0.40;
export const FLOCK_BONUS = 80;       // for shooing every goose of a flock
export const FLOCK_GRACE = 0.9;       // geese of one flock that bump the procession together cost one candle, not one each
export const GOOSE_ADULTS = ["goose-a", "goose-b", "goose-c"];
// What the crew says (spoken): the first flock ever gets the full explanation, later ones a different line each time.
export const GEESE_INTRO = "A flock of geese! Shoo each one off the road!";
export const GEESE_LINES = ["Geese on the road! Shoo every one!", "Here come the geese! Tap each one to shoo it!", "Honk honk! A flock of geese is crossing!",
  "Waddle waddle! Shoo each goose, one at a time!", "Look, geese! Each one needs its own shoo!"];
export const GEESE_DONE = ["All the geese are shooed! Well done!", "The whole flock is gone! Hooray!", "Not one goose left on the road!", "Honk honk, goodbye geese!"];

// ── Two players (Play together): Blue works the left half of the road, Red the right half ──
// Stars for two (2 stars, 3 stars) by stage, tuned with pretend pairs in test/together.test.js (it was solo's x1.6: too hard): a pair where each
// runner sends the crew to a hazard about every 2.5 s gets 3 stars on most roads, and every 5 s gets 2. (The two runners standing still already
// fix what is close to them and score a few hundred to 1800 on the longer roads, so 2 stars start just above that: an idle pair gets 1.)
export const TOGETHER_STARS = { town: [700, 1300], market: [1250, 1700], river: [1900, 2100], night: [400, 900], endless: [1350, 2200] };
export const TOGETHER = { gap: 0.72, extraCandles: 2, stars: 0.7, mid: 2.5, wide: 12, overlap: 3 };
/** Whose hazard is this? By its x on the road: left of the middle is Blue's, right of it Red's. A hazard in the middle of the road
 * (or a big one that spans it: the river, the band, a wide puddle) is for both. A goose belongs to whichever side it is on right now. */
export function sideOfOb(o) {
  if (o.kind !== "goose" && (o.halfW >= TOGETHER.wide || Math.abs(o.x) < TOGETHER.mid)) return "both";
  return o.x < 0 ? "blue" : "red";
}
/** Each player has their own advance crew; its perk works for that player's runner and that side of the road (the hazards on it).
 * Solo, and a game made without per-side picks, use the one crew. */
export const crewOfSide = (g, side) => (g.players === 2 && side && g.crews?.[side]) || g.crewInfo;
/** How fast hazards come down the road at this hazard: Choir Director's hymn slows the hazards on her own side (those in the middle
 * or spanning the road get the average of the two sides' hymns). Solo it slows the whole road, as before. */
export function hymnOf(g, o) {
  const f = (c) => (c.perk === "slowHymn" ? 0.85 : 1);
  if (g.players !== 2 || !g.crews) return f(g.crewInfo);
  const side = sideOfOb(o);
  return side === "both" ? (f(g.crews.blue) + f(g.crews.red)) / 2 : f(g.crews[side]);
}
/** May this runner fix this hazard? A solo runner (no side) may fix anything. */
export const canFix = (runner, o) => !runner.side || sideOfOb(o) === "both" || sideOfOb(o) === runner.side;
/** The one player a fix counts for when the hazard was "both": the side its middle is on. */
const tallySide = (o) => (o.x < 0 ? "blue" : "red");
// `dir` is the way the helper wants to face (away up the road when standing); `rot` is the way it really faces, turned toward `dir` by kit/steer.js
// (never a snap). `ag` is its walker for stepAgents (made on first use).
const newRunner = (x, side) => ({ x, z: 6, stickX: 0, stickZ: 0, target: null, fixingId: null, moving: false, dir: Math.PI, rot: Math.PI, side });
/** The helper's walker for kit/steer.js, put where the helper stands. */
const walkerOf = (c) => { const a = (c.ag ??= { id: c.side === "red" ? 1 : 0, r: CREW_R * 0.8, goal: null, speed: 36, tol: 1e-6 }); a.x = c.x; a.z = c.z; a.goal = null; return a; };
/** Everyone's walk for this step through stepAgents (the helpers keep clear of each other), then each helper turns toward the way it wants to face. */
function walkRunners(g, step, plans) {
  const walkers = g.runners.map(walkerOf);
  for (const p of plans) { const a = walkers[g.runners.indexOf(p.crew)]; a.goal = p.goal; a.speed = p.speed; }
  stepAgents(walkers, step);
  g.runners.forEach((c, i) => { if (plans.some((p) => p.crew === c && p.goal)) { c.x = walkers[i].x; c.z = walkers[i].z; } });
}
const turnRunners = (g, step) => { for (const c of g.runners) c.rot = turnToward(c.rot ?? Math.PI, c.dir, step); };
const runnerBounds = (r) => (r.side === "blue" ? { ...CREW_BOUNDS, maxX: TOGETHER.overlap } : r.side === "red" ? { ...CREW_BOUNDS, minX: -TOGETHER.overlap } : CREW_BOUNDS);

const BIG_KINDS = new Set(["car", "truck", "brokenBridge", "bossBridge", "bossBand"]);

const STRETCHES = [
  { id: "town",   name: "Parish Town!",       say: "Back in town — faster and busier!" },
  { id: "market", name: "The Market!",        say: "Entering the market: watch for pups and delivery trucks!" },
  { id: "river",  name: "The River!",         say: "Crossing the river: mop puddles and mend bridges!" },
  { id: "wind",   name: "Windy Ridge!",       say: "The wind picks up — watch those street lamps!" },
  { id: "night",  name: "Candlelight Night!", say: "Night falls! Keep every street lamp burning!" },
];

const BOSS_ROTATION = ["bossBridge", "bossBand", "bossTraffic", "bossStorm"];

export function stretchOf(g) {
  if (!g.stage.endless) return g.stage.stretch ?? "town";
  return STRETCHES[g.mins % STRETCHES.length].id;
}

export const isNight = (g) => !!g.stage.night || stretchOf(g) === "night";

export function multiplierOf(g) {
  return 1 + (g.streak >= 50 ? 3 : g.streak >= 25 ? 2 : g.streak >= 10 ? 1 : 0);
}

export function starsFor(stage, score, survived) {
  if (score >= stage.star3 && (stage.endless || survived)) return 3;
  if (score >= stage.star2) return 2;
  return (survived && !stage.endless) || score >= 120 ? 1 : 0;
}

export function newGame(stage, { crewId = "sacristan", crewIds, rng = Math.random, players = 1 } = {}) {
  const two = players === 2;
  // two players: each picks their own crew (`crewIds: {blue, red}`, else both use `crewId`); blue's is also g.crewInfo
  const crews = two ? { blue: crewById(crewIds?.blue ?? crewId), red: crewById(crewIds?.red ?? crewId) } : null;
  const who = crews ? crews.blue : crewById(crewId);
  const sacristans = crews ? SIDES_.filter((x) => crews[x].perk === "candle").length : 0;
  let candles = who.perk === "candle" ? 6 : 5;
  if (two) { // a busier road for two: more candles to share (each Sacristan adds one), and the stars asked for are a bit higher
    candles = Math.min(MAX_CANDLES, 5 + TOGETHER.extraCandles) + sacristans; // the row is already full for two, so each Sacristan adds a candle on top
    const [s2, s3] = TOGETHER_STARS[stage.id] ?? [Math.round(stage.star2 * TOGETHER.stars), Math.round(stage.star3 * TOGETHER.stars)];
    stage = { ...stage, star2: s2, star3: s3 };
  }
  const runners = two ? [newRunner(-14, "blue"), newRunner(14, "red")] : [newRunner(RUNNER_START_X)];

  const g = {
    stage,
    players: two ? 2 : 1,
    by: { blue: 0, red: 0 },
    crewInfo: who,
    crews,
    rng,
    t: 0,
    elapsed: 0,
    mins: 0,
    dist: 0,
    score: 0,
    fixes: 0,
    dodges: 0,
    streak: 0,
    candles,
    maxCandles: MAX_CANDLES + sacristans,

    // Procession column (lane 0..2; lane-steering!)
    procLane: 1,
    procX: LANE_X[1],
    wobble: 0,

    // Advance crew runner(s) — start facing away (-Z, Math.PI) up the road. Two players: [Blue's, Red's]; g.crew is always the first.
    runners,
    crew: runners[0],

    obs: [],
    nextId: 1,

    // Speed & wave timers
    speed: stage.speedStart ?? 11.0,
    speedNow: stage.speedStart ?? 11.0,
    gap: [...(stage.gap ?? [2.6, 1.5])],
    spawnTimer: 1.5,
    pace: two ? TOGETHER.gap : 1,
    lampTimer: stage.night ? 3.2 : 2.2,
    bridgeTimer: stage.bridgeEvery ? stage.bridgeEvery * 0.65 : Infinity,
    windTimer: stage.windEvery ? stage.windEvery * 0.8 : Infinity,
    nextBossAt: stage.bossEvery ?? Infinity,
    bossIdx: 0,
    firedBossAt: new Set(),

    bellTimer: who.perk === "bell" ? 7.0 : Infinity,
    bellTimers: crews ? { blue: crews.blue.perk === "bell" ? 7.0 : Infinity, red: crews.red.perk === "bell" ? 7.0 : Infinity } : null, // each Monsignor rings for their own side
    stormTimer: 0,
    stormTick: 0,
    churchZ: null,
    arriving: false,
    arriveT: 0,
    over: false,
    won: false,
  };

  // Starter pothole right ahead on Center lane
  spawnOb(g, "pothole", LANE_X[1], -22);
  return g;
}

function spawnOb(g, kind, x, z, extra = null) {
  const q = KINDS[kind];
  const o = {
    id: g.nextId++,
    kind,
    cat: q.cat,
    x, z,
    halfW: q.halfW,
    halfZ: q.halfZ,
    need: q.need,
    pts: q.pts,
    hz: q.hz,
    slow: q.slow ?? 1,
    boss: !!q.boss,
    moveOut: q.moveOut ?? 0,
    pr: 0,
    done: false,
    miss: false,
    dodged: false,
    vx: 0,
    targetX: null,
    tintIdx: Math.floor(g.rng() * 5),
    ...extra,
  };
  g.obs.push(o);
  return o;
}

/** A flock of 3-5 geese walking slowly across the road in single file, one lane-width apart (a gosling follows each of its
 * adults a little way behind). Each goose is its own hazard with its own `pr` meter, `variant` (which goose model) and `flock` id.
 * `x` is where the middle of the line is, `dir` which way they walk (1 = to the right). Returns the geese. */
export function spawnFlock(g, { x = 0, z = SPAWN_Z, dir = 1, count = null } = {}) {
  const r = g.rng;
  const n = count ?? 3 + Math.floor(r() * 3);
  const goslings = n >= 5 ? 1 + Math.floor(r() * 2) : n === 4 ? 1 : (r() < 0.5 ? 1 : 0);
  const m = n - goslings;
  const fid = (g.flockId = (g.flockId ?? 0) + 1);
  const style = GOOSE_ADULTS[Math.floor(r() * GOOSE_ADULTS.length)]; // one adult style per flock, never mixed
  const out = [];
  const adults = [];
  for (let i = 0; i < m; i++) {
    const gx = Math.max(-ROAD_HALF - 4, Math.min(ROAD_HALF + 4, x + (i - (m - 1) / 2) * GOOSE_GAP));
    adults.push(spawnOb(g, "goose", gx, z + (r() - 0.5) * 4, { vx: dir * GOOSE_WALK, dir, flock: fid, variant: style, gosling: false }));
  }
  const behind = [0, m - 1, Math.floor(m / 2)];
  for (let i = 0; i < goslings; i++) {
    const mum = adults[behind[i % behind.length]];
    const o = spawnOb(g, "goose", mum.x - dir * GOSLING_BEHIND * (1 + Math.floor(i / 3) * 0.1), mum.z + 1.5 + i,
      { vx: dir * GOOSE_WALK, dir, flock: fid, variant: "goose-d", gosling: true, need: NEED_GOSLING, halfW: 2.8, halfZ: 2.8, follows: mum.id });
    adults.push(o);
  }
  out.push(...adults);
  g.lastFlockAt = g.elapsed;
  return out;
}

/** Is a flock allowed now? Not on a stage's first minute, never two at once or soon after one, never right after another
 * big obstacle (cars, trucks, bridges, bosses, a storm), and not in the last seconds of a timed stage. */
export function canFlock(g) {
  if (g.elapsed < FLOCK_AFTER) return false;
  if (g.lastFlockAt != null && g.elapsed - g.lastFlockAt < FLOCK_EVERY) return false;
  if (g.stormTimer > 0) return false;
  if (!g.stage.endless && g.stage.length - g.elapsed < 8) return false;
  if (g.obs.some((o) => o.kind === "goose" && (!o.done || o.z < SPAWN_Z + 70))) return false;
  if (g.obs.some((o) => BIG_KINDS.has(o.kind) && !o.done && o.z < SPAWN_Z + 60)) return false;
  return true;
}

/** Steer the procession between Left (0), Center (1), and Right (2) lanes. */
export function steerProcession(g, target, relative = true) {
  if (g.over) return false;
  const next = relative
    ? Math.max(0, Math.min(2, g.procLane + target))
    : Math.max(0, Math.min(2, target));
  if (next === g.procLane) return false;
  g.procLane = next;
  return true;
}

/** Tap anywhere on the road or on an obstacle to send the advance crew running there. */
export function setTarget(g, x, z, obId = null, runner = g.crew) {
  if (g.over) return;
  const b = runnerBounds(runner);
  runner.stickX = 0;
  runner.stickZ = 0;
  runner.target = { x: Math.max(b.minX, Math.min(b.maxX, x)), z: Math.max(b.minZ, Math.min(b.maxZ, z)), obId };
}
/** Two players: the runner for "blue" or "red" (the one runner when playing alone). */
export const runnerOf = (g, player) => g.runners.find((r) => r.side === player) ?? g.crew;

/** Continuous directional input (keyboard arrows / WASD / thumb drag). */
export function setStick(g, dx, dz, runner = g.crew) {
  const len = Math.hypot(dx, dz);
  if (len < 0.05) {
    runner.stickX = 0;
    runner.stickZ = 0;
    return;
  }
  runner.stickX = dx / len;
  runner.stickZ = dz / len;
  runner.target = null;
}

/** Something that got out of the way leaves by the nearest side street (streets.js): along the road to it, then out down it.
 * Its side is the one it's nearer (River Crossing: the town's side). `o.exit`: { side, out } (out: it has turned into the street). */
export function leaveByStreet(g, o) {
  const sides = streetSides(g.stage?.id);
  const side = sides.length === 1 ? sides[0] : o.x < 0 ? -1 : o.x > 0 ? 1 : (o.dir ?? (o.id % 2 ? 1 : -1)) < 0 ? -1 : 1;
  o.exit = { side, out: false };
  o.slow = 1; o.vx = 0; o.vz = 0; o.targetX = null;
}
/** One step of leaving (`step` seconds, after the road has carried it along): o.vx, o.vz say which way it goes (road.js turns it). */
export function stepLeaving(g, o, step) {
  const sp = o.moveOut || 14, zs = nearestStreet(g.stage?.id, g.dist || 0, o.z);
  if (!o.exit.out) {
    const dz = zs - o.z, m = Math.min(Math.abs(dz), sp * step);
    o.z += Math.sign(dz) * m; o.vx = 0; o.vz = Math.sign(dz) * sp;
    if (Math.abs(dz) <= m + 1e-6) o.exit.out = true;
  } else {
    o.z = zs; o.x += o.exit.side * sp * step; o.vx = o.exit.side * sp; o.vz = 0;
  }
}

function awardFix(g, o, events, by) {
  if (o.done) return;
  if (g.players === 2) { by = by ?? tallySide(o); g.by[by] += 1; } else by = undefined;
  o.done = true;
  o.pr = o.need;
  g.streak += 1;
  g.fixes += 1;

  const mult = multiplierOf(g);
  const gained = o.pts * mult;
  g.score += gained;
  events.push({ type: "fixed", o, pts: gained, mult, streak: g.streak, by });

  if (o.kind === "goose") {
    const mates = g.obs.filter((m) => m.kind === "goose" && m.flock === o.flock);
    if (mates.every((m) => m.done)) {
      g.score += FLOCK_BONUS;
      events.push({ type: "flockClear", flock: o.flock, pts: FLOCK_BONUS, n: mates.length });
    }
  }
  if (o.moveOut) leaveByStreet(g, o);
  if (g.streak === 10 || g.streak === 25 || g.streak === 50) {
    events.push({ type: "milestone", streak: g.streak, mult });
  }
}

function handleStumble(g, o, events) {
  g.streak = 0;
  g.candles = Math.max(0, g.candles - (o.boss ? 2 : 1));
  g.wobble = 0.75;
  events.push({ type: "stumble", o, candles: g.candles, msg: KINDS[o.kind].msg });

  if (g.candles <= 0) {
    g.over = true;
    g.won = false;
    events.push({ type: "end", won: false, score: g.score, reason: "candles" });
  }
}

function triggerBoss(g, bossKind, events) {
  if (bossKind === "bossBridge") {
    spawnOb(g, "bossBridge", 0, SPAWN_Z);
    events.push({ type: "boss", kind: bossKind, msg: "Washed-out bridge ahead! Fix the river crossing!" });
  } else if (bossKind === "bossBand") {
    spawnOb(g, "bossBand", 0, SPAWN_Z, { vx: 15 });
    events.push({ type: "boss", kind: bossKind, msg: "A marching band crossed the route!" });
  } else if (bossKind === "bossTraffic") {
    const lanes = [0, 1, 2];
    const startLane = lanes[Math.floor(g.rng() * lanes.length)];
    for (let i = 0; i < 5; i++) {
      const lx = LANE_X[(startLane + (i % 2 === 0 ? 0 : 1)) % 3];
      spawnOb(g, "car", lx, SPAWN_Z - i * 19);
    }
    events.push({ type: "boss", kind: bossKind, msg: "Traffic jam ahead — steer & wave cars through!" });
  } else if (bossKind === "bossStorm") {
    g.stormTimer = 18;
    g.stormTick = 2.0;
    events.push({ type: "boss", kind: bossKind, msg: "Thunderstorm! Re-light lamps and watch for potholes!" });
  }
}

export function stepSpawnInterval(g) {
  if (g.stage.endless) {
    const minsFloor = Math.floor(g.elapsed / 60);
    const scale = Math.max(0.28, Math.pow(0.78, minsFloor));
    const [a] = g.gap;
    const base = a * scale;
    return Math.max(0.55, base * (0.75 + g.rng() * 0.5) * (g.pace ?? 1));
  }
  const frac = Math.min(1, g.elapsed / Math.max(1, g.stage.length));
  const [a, b] = g.gap;
  const mean = a + (b - a) * frac;
  return mean * (0.8 + g.rng() * 0.4) * (g.pace ?? 1);
}

export const ANIMALS = ["dog", "cat"];
export const SAME_NEAR = 45;   // road length in which one kind of animal may not repeat
export const ANIMAL_NEAR = 70; // road length in which at most ANIMAL_MAX animals may be
export const ANIMAL_MAX = 2;

/** Which animal comes next: the kind seen less so far (so cats and dogs stay even), never three of one kind
 *  in a row, and not one that is already close by. Returns null when animals are crowded (use something else). */
export function pickAnimal(g, kinds = ANIMALS) {
  const have = ANIMALS.filter((k) => kinds.includes(k));
  const live = g.obs.filter((o) => !o.done && ANIMALS.includes(o.kind) && o.z < SPAWN_Z + ANIMAL_NEAR);
  if (!have.length || live.length >= ANIMAL_MAX) return null;
  const n = (g.animalCount ??= { dog: 0, cat: 0 });
  const last = g.animalRun ?? [];
  let ok = have.filter((k) => !live.some((o) => o.kind === k && o.z < SPAWN_Z + SAME_NEAR));
  if (last.length >= 2 && last[0] === last[1]) ok = ok.filter((k) => k !== last[0]);
  if (!ok.length) return null;
  const fewest = Math.min(...ok.map((k) => n[k]));
  const pool = ok.filter((k) => n[k] === fewest);
  const kind = pool[Math.floor(g.rng() * pool.length)];
  n[kind] += 1;
  g.animalRun = [kind, last[0]];
  return kind;
}

/** What comes next from the stage's kinds. Cats and dogs share ONE slot, so animals are never doubled up. A flock of geese
 * ("geese") is only one of the choices while canFlock says so. */
export function pickKind(g) {
  const list = (g.stage.kinds ?? ["pothole", "person", "car"]).filter((k) => k !== "geese" || canFlock(g));
  if (list.includes("geese") && g.rng() < GEESE_CHANCE) return "geese"; // timed stages have only a short window after the first minute
  const slots = [...new Set(list.map((k) => (ANIMALS.includes(k) ? "animal" : k)))];
  const pick = slots[Math.floor(g.rng() * slots.length)];
  return pick === "animal" ? (pickAnimal(g, list) ?? "pothole") : pick;
}

function spawnNextWave(g, events) {
  const kind = pickKind(g);
  const laneIdx = Math.floor(g.rng() * 3);
  const x = LANE_X[laneIdx];

  if (kind === "geese") {
    const dir = g.rng() < 0.5 ? -1 : 1;
    const geese = spawnFlock(g, { x: (g.rng() - 0.5) * 16, dir });
    g.spawnTimer += 2.5; // room to deal with them before anything else comes
    events.push({ type: "flock", n: geese.length, dir });
  } else if (kind === "person") {
    const side = g.rng() < 0.5 ? -SIDEWALK_X : SIDEWALK_X;
    spawnOb(g, "person", side, SPAWN_Z + 12 + g.rng() * 14, { targetX: x });
  } else if (kind === "wanderer") {
    spawnOb(g, "wanderer", x, SPAWN_Z, { vx: (g.rng() < 0.5 ? -1 : 1) * 10.5 });
  } else if (kind === "dog") {
    spawnOb(g, "dog", x, SPAWN_Z, { vx: (g.rng() < 0.5 ? -1 : 1) * 19 });
  } else if (kind === "cat") {
    const dashDir = laneIdx === 0 ? 1 : laneIdx === 2 ? -1 : (g.rng() < 0.5 ? -1 : 1);
    spawnOb(g, "cat", x, SPAWN_Z, { dashDir, vx: 0, dashPause: 0.35, dashRun: 0 });
  } else {
    const crowded = g.obs.some((o) => !o.done && Math.abs(o.x - x) < 12 && o.z < SPAWN_Z + 16);
    const altX = crowded ? LANE_X[(laneIdx + 1) % 3] : x;
    spawnOb(g, kind, altX, SPAWN_Z);
  }
}

/** Advance simulation by `dt` seconds. Returns array of events for UI/SFX. */
export function tick(g, dt) {
  const events = [];
  if (g.over || dt <= 0) return events;
  const step = Math.min(dt, 0.08);
  g.t += step;

  // Arrival finale at the parish church doors on timed stages
  if (g.arriving) {
    g.speedNow = 0;
    g.wobble = Math.max(0, g.wobble - step);
    g.arriveT += step;
    g.churchZ = CHURCH_STOP_Z;
    const pdx = LANE_X[1] - g.procX;
    const maxProcStep = 56 * step;
    g.procX = Math.abs(pdx) <= maxProcStep ? LANE_X[1] : g.procX + Math.sign(pdx) * maxProcStep;
    const plans = [];
    for (const c of g.runners) {
      const dx = (c.side === "blue" ? -HELPER_END_X : HELPER_END_X) - c.x;
      const dz = CHURCH_STOP_Z + CHURCH.front + CREW_R + 1 - c.z; // on the steps in front of the doors
      const d = Math.hypot(dx, dz);
      if (d > 1) {
        plans.push({ crew: c, goal: { x: c.x + dx, z: c.z + dz }, speed: 36 });
        c.moving = true;
        c.dir = Math.atan2(dx, dz);
      } else {
        c.moving = false;
        c.dir = Math.atan2(-c.x, 0.6); // turned toward the doors and the column going in
      }
    }
    walkRunners(g, step, plans);
    for (const c of g.runners) { outOfChurch(g, c); }
    turnRunners(g, step);
    if (g.arriveT >= ARRIVE_T) {
      g.over = true;
      g.won = g.candles > 0;
      events.push({ type: "end", won: g.won, score: g.score, reason: "finish" });
    }
    return events;
  }

  g.elapsed += step;

  // Timed stage completion -> procession reaches the parish church
  if (!g.stage.endless && g.elapsed >= g.stage.length) {
    g.arriving = true;
    g.arriveT = 0;
    g.churchZ = CHURCH_STOP_Z;
    g.procLane = 1;
    g.speedNow = 0;
    g.obs = [];
    for (const c of g.runners) { c.target = null; c.stickX = 0; c.stickZ = 0; }
    events.push({ type: "church", msg: "We made it to church! The parish bells are ringing!" });
    return events;
  }

  // Timed bosses
  if (Array.isArray(g.stage.bossAt)) {
    for (let i = 0; i < g.stage.bossAt.length; i++) {
      const b = g.stage.bossAt[i];
      if (g.elapsed >= b.t && !g.firedBossAt.has(i)) {
        g.firedBossAt.add(i);
        triggerBoss(g, b.kind, events);
      }
    }
  }

  // Minute milestones & Endless stretch shifts
  const curMin = Math.floor(g.elapsed / 60);
  if (g.stage.endless && curMin > g.mins) {
    g.mins = curMin;
    g.speed = Math.min(g.stage.speedStart * 4, g.speed * 1.2);
    const st = STRETCHES[g.mins % STRETCHES.length];
    events.push({ type: "stretch", mins: g.mins, stretch: st.id, name: st.name, say: st.say });
  }
  if (g.stage.endless && g.elapsed >= g.nextBossAt) {
    g.nextBossAt += g.stage.bossEvery;
    const bossKind = BOSS_ROTATION[g.bossIdx % BOSS_ROTATION.length];
    g.bossIdx += 1;
    triggerBoss(g, bossKind, events);
  }

  g.wobble = Math.max(0, g.wobble - step);

  // Active road speed (Choir Director slows procession 15%)
  const slowHymn = g.players === 2 ? 1.0 : g.crewInfo.perk === "slowHymn" ? 0.85 : 1.0; // two players: the hymn slows each side's own hazards (hymnOf)
  const targetRoadSpeed = g.speed * slowHymn;
  g.speedNow = targetRoadSpeed;
  g.dist += targetRoadSpeed * step;
  const timeLeft = g.stage.endless ? Infinity : Math.max(0, g.stage.length - g.elapsed);
  g.churchZ = !g.stage.endless && timeLeft <= 12 ? CHURCH_STOP_Z - timeLeft * targetRoadSpeed : null;

  // Steer procession smoothly toward lane center
  const destProcX = LANE_X[g.procLane];
  const pdx = destProcX - g.procX;
  const maxProcStep = 56 * step;
  g.procX = Math.abs(pdx) <= maxProcStep ? destProcX : g.procX + Math.sign(pdx) * maxProcStep;

  // Monsignor passive perk: rings Church Bell every 7s to clear closest regular hazard. Two players: each Monsignor rings for their
  // own side of the road (their hazards, and the middle ones) and the fix counts for them.
  const ringBell = (side) => {
    const target = g.obs.filter((o) => !o.done && !o.boss && o.z > SPAWN_Z + 4 && o.z < FRONT_Z - 2 && (!side || sideOfOb(o) === "both" || sideOfOb(o) === side))
      .sort((a, b) => b.z - a.z)[0];
    if (target) {
      awardFix(g, target, events, side ?? undefined);
      events.push({ type: "bell", o: target });
    }
  };
  if (g.bellTimers) {
    for (const side of ["blue", "red"]) {
      g.bellTimers[side] -= step;
      if (g.bellTimers[side] <= 0) { g.bellTimers[side] = 7.0; ringBell(side); }
    }
  } else if (g.crewInfo.perk === "bell") {
    g.bellTimer -= step;
    if (g.bellTimer <= 0) { g.bellTimer = 7.0; ringBell(null); }
  }

  // Advance obstacles, puddles, and moving/patrolling hazards first so tracked targets land cleanly on (x, z)
  for (const o of g.obs) {
    o.z += targetRoadSpeed * (g.players === 2 ? hymnOf(g, o) : 1) * o.slow * step;

    if (!o.done) {
      if (o.targetX != null) {
        const dx = o.targetX - o.x;
        const m = Math.min(Math.abs(dx), 14 * step);
        o.x += Math.sign(dx) * m;
        if (Math.abs(dx) <= m) o.targetX = null;
      }
      if (o.kind === "puddle") {
        o.halfW = Math.min(28.5, o.halfW + 2.3 * step);
        if (o.x - o.halfW < -ROAD_HALF) o.x = -ROAD_HALF + o.halfW;
        if (o.x + o.halfW > ROAD_HALF) o.x = ROAD_HALF - o.halfW;
        o.need = Math.min(2.2, 1.05 + (o.halfW - 6.5) * 0.052);
      }
      if (o.kind === "cat") {
        if ((o.dashPause ?? 0) > 0) {
          o.dashPause -= step;
          o.vx = 0;
          if (o.dashPause <= 0) {
            o.dashDir = o.x < -12 ? 1 : o.x > 12 ? -1 : (g.rng() < 0.5 ? -1 : 1);
            o.vx = o.dashDir * 24;
            o.dashRun = 0.85 + g.rng() * 0.45;
          }
        } else {
          o.dashRun = (o.dashRun ?? 0.9) - step;
          if (o.dashRun <= 0) {
            o.vx = 0;
            o.dashPause = 0.65;
          }
        }
      }
    }

    if (o.exit) stepLeaving(g, o, step);
    else if (o.vx !== 0) {
      o.x += o.vx * step;
      if (!o.done && (MOVING_KINDS.has(o.kind) || o.kind === "bossBand")) {
        const bound = ROAD_HALF - o.halfW;
        if (o.x < -bound) { o.x = -bound; o.vx = Math.abs(o.vx); if (o.kind === "cat") o.dashDir = 1; }
        else if (o.x > bound) { o.x = bound; o.vx = -Math.abs(o.vx); if (o.kind === "cat") o.dashDir = -1; }
      }
    }
  }

  // Crew movement & facing: faces away up road (Math.PI) when idle, fixing, or running forward; faces camera (0) only when walking back toward procession!
  const planned = g.runners.map((crew) => planRunner(g, crew, step, targetRoadSpeed, crewOfSide(g, crew.side).perk === "speed" ? 45 : 36));
  walkRunners(g, step, planned.map((p) => p.plan).filter(Boolean));
  g.runners.forEach((crew, i) => settleRunner(g, crew, planned[i].drift));
  turnRunners(g, step);

  // Check obstacle fixing progress & procession collisions
  const fixRateOf = (crew) => (crewOfSide(g, crew.side).perk === "fastFix" ? 1.5 : 1.0);
  const reachPad = 5.8;
  const inReach = (crew, o) => Math.abs(crew.x - o.x) <= o.halfW + reachPad && Math.abs(crew.z - o.z) <= o.halfZ + reachPad;
  // Geese are shooed one at a time: only the goose nearest each runner (of those in reach, on its side) fills its meter.
  const nearestGoose = new Map(g.runners.map((crew) => [crew, g.obs.filter((o) => o.kind === "goose" && !o.done && inReach(crew, o) && canFix(crew, o))
    .sort((a, b) => Math.hypot(crew.x - a.x, crew.z - a.z) - Math.hypot(crew.x - b.x, crew.z - b.z) || a.id - b.id)[0] ?? null]));

  for (const o of g.obs) {

    if (!o.done) {
      for (const crew of g.runners) {
        if (o.done) break;
        const nearCrew = inReach(crew, o) && canFix(crew, o) && (o.kind !== "goose" || o === nearestGoose.get(crew));
        if (nearCrew) {
          crew.fixingId = o.id;
          o.pr += fixRateOf(crew) * step;
          if (o.pr >= o.need) awardFix(g, o, events, crew.side);
        }
      }
    }

    if (!o.done && o.z + o.halfZ >= FRONT_Z) {
      o.done = true;
      o.miss = true;
      if (o.kind === "lamp") {
        if (isNight(g)) handleStumble(g, o, events);
        else {
          g.streak = 0;
          events.push({ type: "dimLamp", o });
        }
      } else if (Math.abs(o.x - g.procX) < o.halfW + PROC_HALF_W) {
        if (o.kind === "goose" && (g.flockHit?.[o.flock] ?? -1) > g.t) { /* the same flock, the same bump: one candle only */ }
        else {
          if (o.kind === "goose") (g.flockHit ??= {})[o.flock] = g.t + FLOCK_GRACE;
          handleStumble(g, o, events);
        }
      } else {
        o.dodged = true;
        g.dodges += 1;
        events.push({ type: "dodged", o });
      }
    }
  }

  g.obs = g.obs.filter((o) => o.z < FRONT_Z + 38 && Math.abs(o.x) < 62);

  const canSpawn = timeLeft > 6.5 && (g.churchZ == null || g.churchZ < SPAWN_Z - 12);

  // Regular obstacle spawns
  g.spawnTimer -= step;
  if (g.spawnTimer <= 0 && !g.over && canSpawn) {
    g.spawnTimer = stepSpawnInterval(g);
    spawnNextWave(g, events);
  }

  // Street lamps along sidewalks
  g.lampTimer -= step;
  if (g.lampTimer <= 0 && !g.over && canSpawn) {
    g.lampTimer = isNight(g) ? (4.4 + g.rng() * 1.8) : (3.4 + g.rng() * 2.2);
    const lx = g.rng() < 0.5 ? -SIDEWALK_X : SIDEWALK_X, sz = nearestStreet(g.stage?.id, g.dist || 0, SPAWN_Z);
    spawnOb(g, "lamp", lx, Math.abs(sz - SPAWN_Z) < STREET_HALF + 2 ? sz + Math.sign(SPAWN_Z - sz || 1) * (STREET_HALF + 2) : SPAWN_Z); // (never in a side street's mouth)
  }

  // Broken bridges
  if (g.stage.bridgeEvery || stretchOf(g) === "river") {
    g.bridgeTimer -= step;
    if (g.bridgeTimer <= 0 && !g.over && canSpawn) {
      g.bridgeTimer = (g.stage.bridgeEvery || 26) + g.rng() * 8;
      const openLane = Math.floor(g.rng() * 3);
      for (let li = 0; li < 3; li++) {
        if (li !== openLane) spawnOb(g, "brokenBridge", LANE_X[li], SPAWN_Z - 2);
      }
      events.push({ type: "warning", msg: "Broken bridge ahead — steer or plank it!" });
    }
  }

  // Wind gusts extinguish at most one lit lamp well up the road so night runs stay readable & fair
  if (g.stage.windEvery || stretchOf(g) === "wind" || stretchOf(g) === "night") {
    g.windTimer -= step;
    if (g.windTimer <= 0 && !g.over && canSpawn) {
      g.windTimer = (g.stage.windEvery || 24) + g.rng() * 7;
      const lit = g.obs.filter((o) => o.kind === "lamp" && o.done && !o.miss && o.z < FRONT_Z - 26)
        .sort((a, b) => a.z - b.z);
      if (lit[0]) {
        lit[0].done = false;
        lit[0].pr = 0;
        events.push({ type: "wind", count: 1, msg: "A gust of wind blew a street lamp dark!" });
      }
    }
  }

  // Thunderstorm boss tick
  if (g.stormTimer > 0) {
    g.stormTimer -= step;
    g.stormTick -= step;
    if (g.stormTick <= 0 && !g.over) {
      g.stormTick = 2.0;
      for (const o of g.obs) {
        if (o.kind === "lamp" && o.done && !o.miss && o.z < FRONT_Z - 16) {
          o.done = false; o.pr = 0;
        }
      }
      const lx = LANE_X[Math.floor(g.rng() * 3)];
      spawnOb(g, "pothole", lx, SPAWN_Z + 12);
      events.push({ type: "lightning" });
    }
    if (g.stormTimer <= 0 && !g.over) {
      g.score += 300;
      events.push({ type: "stormClear", pts: 300, msg: "The storm cleared! +300 bonus!" });
    }
  }

  return events;
}


/** One runner's walking for this step: thumb-stick, else toward the tapped hazard or spot, else drifting back with the road.
 * It decides where each helper is going; the walking itself is kit/steer.js (walkRunners), so the two helpers keep clear of each other. */
function planRunner(g, crew, step, targetRoadSpeed, crewSpeed) {
  const B = runnerBounds(crew);
  crew.fixingId = null;
  let plan = null, drift = 0;
  if (crew.stickX !== 0 || crew.stickZ !== 0) {
    const m = Math.hypot(crew.stickX, crew.stickZ);
    plan = { crew, goal: { x: crew.x + (crew.stickX / m) * 40, z: crew.z + (crew.stickZ / m) * 40 }, speed: crewSpeed * m };
    drift = targetRoadSpeed * step * 0.35;
    crew.moving = true;
    crew.dir = Math.atan2(crew.stickX, crew.stickZ);
  } else if (crew.target) {
    const tracked = crew.target.obId ? g.obs.find((o) => o.id === crew.target.obId && !o.done && canFix(crew, o)) : null;
    if (crew.target.obId && !tracked) {
      crew.target = null;
      crew.moving = false;
      crew.dir = Math.PI;
    } else {
      if (!tracked) {
        crew.target.z = Math.min(B.maxZ, crew.target.z + targetRoadSpeed * step);
      }
      const tx = Math.max(B.minX, Math.min(B.maxX, tracked ? tracked.x : crew.target.x));
      const tz = Math.max(B.minZ, Math.min(B.maxZ, tracked ? tracked.z : crew.target.z));
      const dx = tx - crew.x, dz = tz - crew.z;
      const d = Math.hypot(dx, dz);
      const stepReach = crewSpeed * step;
      if (tracked && d <= stepReach) {
        crew.x = tx;
        crew.z = tz;
        crew.moving = false;
        crew.dir = Math.PI;
      } else if (d > 0.8) {
        plan = { crew, goal: { x: tx, z: tz }, speed: crewSpeed };
        crew.moving = true;
        crew.dir = Math.atan2(dx, dz);
      } else {
        crew.target = null;
        crew.moving = false;
        crew.dir = Math.PI;
      }
    }
  } else {
    crew.moving = false;
    crew.dir = Math.PI;
    crew.z = Math.min(B.maxZ, crew.z + targetRoadSpeed * step * 0.25);
  }
  return { plan, drift };
}
/** After the walk: the helper stays on the road's bounds and out of the church. */
function settleRunner(g, crew, drift) {
  const B = runnerBounds(crew);
  crew.z += drift;
  crew.x = Math.max(B.minX, Math.min(B.maxX, crew.x));
  crew.z = Math.max(B.minZ, Math.min(B.maxZ, crew.z));
  outOfChurch(g, crew);
}

/** The runner bumps into the church instead of walking through its walls: pushed out the nearest way (its sides or its
 * front; as the church rolls in toward the procession, its front pushes the runner along). */
export function outOfChurch(g, c = g.crew) {
  if (g.churchZ == null) return;
  const zFront = g.churchZ + CHURCH.front + CREW_R, zBack = g.churchZ - CHURCH.back - CREW_R, half = CHURCH.halfW + CREW_R;
  if (c.z <= zBack || c.z >= zFront || Math.abs(c.x) >= half) return;
  const toFront = zFront - c.z, toSide = half - Math.abs(c.x);
  if (toSide < toFront) c.x = Math.sign(c.x || 1) * half; else c.z = zFront;
}
