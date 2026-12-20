// Mass Usher's rules (his notes: ROADMAP.md, "Mass Usher"). Pure (no screen), tested in test/usher.test.js; the
// screen (app.js) only draws what happens here.
//
// Families arrive at the front doors before Mass. Tap a pew: you walk the family there. At the pew, swipe along it so
// the people already sitting scoot down (toward the wall or the aisle) and make room; tap the pew again to seat as
// many of the family as fit. Anyone left over: tap another pew. When the whole family is seated you go back to the
// doors for the next one. A family seated together scores the most; split it and it scores less, and less again the
// farther apart the parts are. Some people won't scoot (they like their spot). When the clock reaches Mass, the round ends.

export const ROUND = 120;          // seconds until Mass
export const QUICK = 8;            // a family seated within 8 seconds of reaching the front of the line: +3 a person
export const ROWS = 5, SEATS = 5;  // five rows, a pew on each side of the aisle; seat 0 is by the aisle, 4 by the wall
// Standing room at the back: one more "row" (row ROWS), five places on each side, worth less than a seat.
export const STAND_POINTS = 4;     // a person standing (10 seated)
export const isStanding = (id) => pewOf(id).row === ROWS;
export const RAMP = 240;           // an endless night gets busier over four minutes
export const COLORS = ["#e0453f", "#2e5fa8", "#2f8a4c", "#e3b341", "#8a5cc2", "#e07a2e", "#2a9a9a", "#d65a9a"];

/** A small seeded random (mulberry32), so a round can be replayed (tests, today's game). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The rules of the first stage (stages.js has every stage; newGame takes any of them).
export const SUNDAY = { regulars: 0.3, every: [10, 5], biggest: [3, 6], star2: 120, star3: 380 };

/** How busy it is p of the way to Mass (0 → 1): how often families arrive and how big they are. */
export function difficulty(p, stage = SUNDAY) {
  const q = Math.max(0, Math.min(1, p)), past = Math.max(0, p - 1), [e0, e1] = stage.every, [b0, b1] = stage.biggest;
  // an endless night keeps getting busier past the ramp (p > 1): families come faster and a little bigger
  return { every: Math.max(1.6, e0 + (e1 - e0) * q - past * 2), biggest: b0 + Math.round((b1 - b0) * q) + Math.min(2, Math.floor(past)) };
}
/** How far along it is: 0 → 1 to Mass; an endless night keeps counting past 1. */
const progress = (g) => (g.stage.endless ? g.t / RAMP : g.t / g.length);
/** How long someone stays at an endless night before going home (later in the night, longer). */
const stayTime = (g) => { const [a, b] = g.stage.stayFor; return (a + g.r() * (b - a)) * (1 + Math.max(0, g.t / RAMP - 1) * 0.6); };

// The kinds of people (his models <kind>-walk / <kind>-sit / <kind>-poses): who sits alone and who comes as a family or monastery pair.
export const KINDS_ALONE = ["man", "woman", "man", "woman", "grandfather", "grandmother", "monk", "nun", "priest"];
const pick = (list, r) => list[Math.floor(r() * list.length) % list.length];
/** A family of `size`: one or two grown-ups (sometimes grandparents, or a pair/trio of monks or nuns), then children. */
export function familyKinds(size, r) {
  if (size === 1) return [pick(KINDS_ALONE, r)];
  const roll = r();
  if ((size === 2 || size === 3) && roll < 0.14) return Array(size).fill(roll < 0.07 ? "monk" : "nun");
  const out = roll < 0.78 ? ["man", "woman"] : [pick(["man", "woman"], r), pick(["grandfather", "grandmother"], r)];
  while (out.length < size) out.push(pick(["child", "child-girl"], r));
  return out.slice(0, size);
}

/** pew id → {row, side}; side 0 = left of the aisle, 1 = right. */
export const pewOf = (id) => ({ row: Math.floor(id / 2), side: id % 2 });

// TOGETHER (two players on one device, kit/together.js): split down the aisle. Blue seats the left pews, Red the right
// pews, each with their own usher at the front and their own stream of families at the doors. One shared score.
// Each side has half the room, so each side's families come more slowly than solo's, but not at first: the second family
// is at the doors a couple of seconds in and the pace starts lively (`everyStart` times the stage's gap), then eases to
// `every` times the gap by `rampBy` of the way to Mass (his playtest, Dec 2026: it was too slow at the beginning).
// Stars: 2 players need `stars` times solo's score (it was 1.15: too hard; tuned with pretend pairs in test/together.test.js:
// a careful pair, one tap every 5 s each, gets 3 stars on every church, a casual one every 6 s on most). The endless night
// (no clock: a longer night scores more) asks `endlessStar3` for 3 stars (a pair tapping every 4 s each gets there). Its pace
// doesn't start lively: the line at the doors is what ends the night.
// `seats`: two players get longer pews, 7 seats instead of 5 (his note, Dec 18: his kids filled the whole church before Mass).
export const TOGETHER = { seats: 7, every: 1.7, everyStart: 0.7, rampBy: 0.35, firstGap: 2.4, regulars: 0.75, stars: 0.8, endlessStar3: 800 };
/** Two players: how much longer than solo's gap a side waits for its next family, `p` (0 → 1) of the way to Mass. */
export const togetherPace = (p, endless = false) => endless ? TOGETHER.every : TOGETHER.everyStart + (TOGETHER.every - TOGETHER.everyStart) * Math.max(0, Math.min(1, p / TOGETHER.rampBy));
export const SIDES = ["blue", "red"];
/** Which player a pew belongs to: the left pews (even ids) are Blue's, the right pews Red's. */
export const sideOfPew = (id) => (pewOf(id).side === 0 ? "blue" : "red");
/** The lines of families at the doors: just the game itself when solo, one for each side when two play. */
export const lanesOf = (g) => (g.players === 2 ? SIDES.map((s) => g.lanes[s]) : [g]);
/** The line a pew's family comes from (`side`: "blue" | "red"; ignored when solo). */
const laneOf = (g, side) => (g.players === 2 ? g.lanes[side] : g);

export function newGame({ seed = 1, length = ROUND, stage = SUNDAY, regulars, usher = {}, players = 1, ushers = {} } = {}) {
  const r = rng(seed), two = players === 2, seats = two ? TOGETHER.seats : SEATS; // how many sit in a pew
  stage = { ...SUNDAY, ...stage };
  if (two) stage = { ...stage, star2: Math.round(stage.star2 * TOGETHER.stars), star3: stage.endless ? TOGETHER.endlessStar3 : Math.round(stage.star3 * TOGETHER.stars) };
  regulars ??= stage.regulars * (two ? TOGETHER.regulars : 1);
  if (stage.endless) length = Infinity;
  // the pews, with some regulars already sitting here and there (some of them won't scoot: "stay")
  const pews = Array.from({ length: (ROWS + 1) * 2 }, (_, id) => ({ id, ...pewOf(id), standing: isStanding(id), seats: Array(seats).fill(null) }));
  let pid = 1;
  for (const p of pews) if (!p.standing) for (let s = 0; s < seats; s++) if (r() < regulars) p.seats[s] = { family: 0, stay: r() < 0.3, pid: pid++, kind: pick(KINDS_ALONE, r) };
  const g = { r, t: 0, length, stage, usher, pews, nextPid: pid, left: 0, queue: [], nextFamily: 1, nextArrival: 0, families: {}, at: null, group: null,
    score: 0, together: 0, split: 0, seatedPeople: 0, over: false, players: two ? 2 : 1, seats };
  if (two) {
    // each side: its own line at the doors, its own pew it's at, and its own tally of the people it seated
    g.lanes = Object.fromEntries(SIDES.map((side) => [side, { side, queue: [], at: null, nextArrival: 0, usher: ushers[side] ?? usher }])); // (each side can have its own usher)
    g.by = { blue: { people: 0, families: 0 }, red: { people: 0, families: 0 } };
  }
  if (stage.endless) for (const p of pews) for (const who of p.seats) if (who) who.until = stayTime(g) * (0.3 + r() * 0.7); // already praying a while
  for (const lane of lanesOf(g)) arrive(g, lane);
  return g;
}

function arrive(g, lane = g) {
  const d = difficulty(progress(g), g.stage), id = g.nextFamily++;
  const size = 1 + Math.floor(g.r() * d.biggest);
  const fam = { id, size, color: COLORS[(id - 1) % COLORS.length], parts: [], seated: 0, stay: Array.from({ length: size }, () => g.r() < 0.15),
    kinds: familyKinds(size, g.r), pids: Array.from({ length: size }, () => g.nextPid++) };
  if (lane.side) fam.side = lane.side;
  g.families[id] = fam; lane.queue.push(id);
  if (lane.queue.length === 1) fam.front = g.t; // first in line: the clock for "quick!" starts
  lane.nextArrival = g.t + (g.players === 2 && g.t === 0 ? TOGETHER.firstGap : d.every * (g.players === 2 ? togetherPace(progress(g), g.stage.endless) : 1)) * (0.8 + g.r() * 0.4);
  return fam;
}

/** Move time on. Returns what happened: [{type: 'arrive' | 'end', …}]. */
export function tick(g, dt) {
  const ev = [];
  if (g.over) return ev;
  g.t = Math.min(g.length, g.t + dt);
  for (const lane of lanesOf(g)) if (g.t >= lane.nextArrival && g.t < g.length - 5) { const f = arrive(g, lane); ev.push({ type: "arrive", id: f.id, size: f.size, side: lane.side }); }
  if (g.stage.endless) {
    // people finish praying and go home, one by one (their seat is free again)
    for (const p of g.pews) p.seats.forEach((who, s) => {
      if (who?.until != null && g.t >= who.until) { p.seats[s] = null; g.left++; ev.push({ type: "leave", pew: p.id, seat: s, pid: who.pid }); }
    });
    // the night is over when the line at the doors gets too long
    if (lanesOf(g).some((l) => l.queue.length >= g.stage.maxLine)) { g.over = true; ev.push({ type: "end", reason: "line", time: g.t }); }
    return ev;
  }
  // every seat and standing place is taken: Mass starts now, even with time left
  if (g.pews.every((p) => p.seats.every(Boolean))) {
    g.over = true;
    const waiting = waitingPeople(g);
    ev.push({ type: "end", reason: "full", waiting, left: g.length - g.t });
    return ev;
  }
  if (g.t >= g.length) {
    g.over = true;
    ev.push({ type: "end", waiting: waitingPeople(g) });
  }
  return ev;
}

const waitingPeople = (g) => lanesOf(g).reduce((n, l) => n + l.queue.reduce((m, id) => m + g.families[id].size - g.families[id].seated, 0), 0);
/** The usher whose pew this is: the game's one usher, or (two players) the one on that pew's side. */
export const usherAt = (g, pewId) => (g.players === 2 ? g.lanes[sideOfPew(pewId)].usher : g.usher);
/** The family being seated now (the first in line; `side` is Blue's or Red's line when two play), or null. */
export const current = (g, side) => { const l = laneOf(g, side); return l.queue.length ? g.families[l.queue[0]] : null; };
const empties = (p) => p.seats.filter((s) => !s).length;

/** Tap a pew. With a family to seat: walk them there ({type: 'walk'}); tapped again at that pew: seat them.
 * When two play, `player` is whose finger it was: a pew only answers its own side (the other side's taps do nothing). */
export function tapPew(g, id, player) {
  const p = g.pews[id];
  if (g.over || !p) return { type: "none" };
  if (g.players === 2 && player !== sideOfPew(id)) return { type: "other-side" };
  const lane = laneOf(g, sideOfPew(id)), fam = current(g, sideOfPew(id));
  if (!fam) return { type: "none" };
  if (lane.at !== id) { lane.at = id; return { type: "walk", pew: id }; }
  return seat(g, id);
}

export const isChild = (kind) => /^child/.test(kind);
/** Monks or nuns who came together ("monks" / "nuns"), or null for a family. */
export const religious = (fam) => (fam.size > 1 && fam.kinds.every((k) => k === "monk") ? "monks" : fam.size > 1 && fam.kinds.every((k) => k === "nun") ? "nuns" : null);
/** Who of the family sits now when only `n` fit (their places in the family, in line order). Children are never left
 * without a grown-up (his note, Dec 18): one sits with them, and one stays with the children still waiting. Only when
 * the grown-ups run out (a third pew) can children end up by themselves, as few as possible. */
export function whoSits(fam, n) {
  const rest = fam.kinds.map((_, i) => i).filter((i) => !fam.done?.[i]);
  if (n >= rest.length) return rest;
  const ups = rest.filter((i) => !isChild(fam.kinds[i])), kids = rest.filter((i) => isChild(fam.kinds[i]));
  let best = null;
  for (let a = Math.min(ups.length, n); a >= Math.max(0, n - kids.length); a--) {
    const k = n - a, alone = (a === 0 ? k : 0) + (ups.length - a === 0 ? kids.length - k : 0);
    if (!best || alone < best.alone) best = { a, k, alone };
  }
  return [...ups.slice(0, best.a), ...kids.slice(0, best.k)];
}

/** Seat as many of the family as fit in this pew, together where possible (the longest run of empty seats first). */
export function seat(g, id) {
  const side = sideOfPew(id), lane = laneOf(g, side), fam = current(g, side), p = g.pews[id];
  if (!fam || lane.at !== id) return { type: "none" };
  let left = fam.size - fam.seated;
  if (!empties(p)) return { type: "full", pew: id };
  const placed = [], reserved = p.seats.slice();
  while (left > 0 && reserved.some((s) => !s)) {
    // Reserve the same seats as before, then assign people from the wall toward the aisle.
    let best = null;
    for (let s = 0; s < reserved.length; s++) {
      if (reserved[s]) continue;
      let e = s; while (e + 1 < reserved.length && !reserved[e + 1]) e++;
      if (!best || e - s > best[1] - best[0]) best = [s, e];
      s = e;
    }
    const run = [];
    for (let s = best[0]; s <= best[1] && left > 0; s++) { reserved[s] = true; left--; run.push(s); }
    fam.parts.push({ pew: id, seats: run });
    placed.push(...run);
  }
  // The person at the front of the walking line takes the deepest seat, even across separate gaps.
  const who = whoSits(fam, placed.length);
  fam.done ??= [];
  for (const s of [...placed].sort((a, b) => b - a)) {
    const i = who.shift();
    p.seats[s] = { family: fam.id, stay: fam.stay[i], pid: fam.pids[i], kind: fam.kinds[i], ...(g.stage.endless ? { until: g.t + stayTime(g) } : {}) };
    fam.done[i] = true; fam.seated++;
  }
  g.seatedPeople += placed.length;
  if (g.by) g.by[side].people += placed.length;
  if (fam.seated < fam.size) return { type: "some", pew: id, placed, left: fam.size - fam.seated };
  // the whole family is seated: score it (a little more if quick), and back to the doors for the next one
  const u = usherAt(g, id), quick = g.t - (fam.front ?? g.t) <= (u.quickWindow ?? QUICK); // (the Greeter chats: a longer window; Hospitality's is much shorter)
  const points = familyPoints(fam, u) + (quick ? 3 * fam.size : 0);
  g.score += points;
  if (fam.parts.length === 1) g.together++; else g.split++;
  if (g.by) g.by[side].families++;
  lane.queue.shift(); lane.at = null;
  if (lane.queue.length) g.families[lane.queue[0]].front = g.t;
  return { type: "seated", pew: id, placed, points, quick, together: fam.parts.length === 1, family: fam.id };
}

/** A family's points: 10 a person seated together (4 a person standing at the back; 7 with Hospitality); split, 8 less for each extra part
 * and 3 less for each row (or the aisle) between the parts (half as much with the Choir Member); never less than 2 a person. */
export function familyPoints(fam, u = {}) {
  const base = fam.parts.reduce((n, part) => n + part.seats.length * (isStanding(part.pew) ? (u.standPoints ?? STAND_POINTS) : 10), 0) || fam.size * 10;
  if (fam.parts.length <= 1) return base;
  let apart = 0;
  for (let i = 1; i < fam.parts.length; i++) {
    const a = pewOf(fam.parts[i - 1].pew), b = pewOf(fam.parts[i].pew);
    apart += Math.abs(a.row - b.row) + (a.side !== b.side ? 1 : 0);
  }
  return Math.max(fam.size * 2, Math.round(base - (u.splitCut ?? 1) * (8 * (fam.parts.length - 1) + 3 * apart))); // (the Choir Member: a split loses half as much)
}

/** Swipe along a pew: everyone who'll scoot slides `dir` (+1 toward the wall, -1 toward the aisle) as far as they can,
 * keeping their order; someone who won't scoot (stay) stays, and the others stop at them. Only at the pew you're at. */
export function scoot(g, id, dir) {
  const p = g.pews[id];
  if (g.over || !p || laneOf(g, sideOfPew(id)).at !== id) return { type: "none" };
  const u = usherAt(g, id);
  if (u.noScoot) return { type: "shy", pew: id }; // the young usher doesn't ask anyone to scoot
  const firm = (who) => who.stay && !u.moveStayers; // the respected usher moves even people who like their spot
  const before = JSON.stringify(p.seats);
  const n = p.seats.length, order = dir > 0 ? [...Array(n).keys()].reverse() : [...Array(n).keys()];
  const out = Array(n).fill(null);
  let to = order[0];
  const next = (s) => s - dir; // the next seat away from the end they slide to
  for (const s of order) {
    const who = p.seats[s];
    if (!who) continue;
    if (firm(who)) { out[s] = who; to = next(s); continue; }
    while (out[to]) to = next(to);
    out[to] = who; to = next(to);
  }
  p.seats = out;
  return { type: JSON.stringify(out) === before ? "nothing" : "scooted", pew: id };
}

/** The longest run of empty seats in a pew. */
export const longestRun = (p) => { let best = 0, n = 0; for (const s of p.seats) { n = s ? 0 : n + 1; best = Math.max(best, n); } return best; };
/** The experienced usher: on reaching a pew, people scoot whichever way makes the most room (or the room the family
 * needs, toward the wall if both do). */
export function autoScoot(g, id) {
  const p = g.pews[id], fam = current(g, sideOfPew(id));
  if (!usherAt(g, id).autoScoot || g.over || !p || laneOf(g, sideOfPew(id)).at !== id || !fam) return { type: "none" };
  const need = fam.size - fam.seated, before = p.seats;
  const tryDir = (dir) => { p.seats = before; scoot(g, id, dir); const run = longestRun(p), seats = p.seats; p.seats = before; return { dir, run, seats }; };
  const [wall, aisle] = [tryDir(+1), tryDir(-1)];
  const pick = Math.min(wall.run, need) >= Math.min(aisle.run, need) ? wall : aisle;
  if (pick.run <= longestRun(p)) return { type: "nothing", pew: id };
  p.seats = pick.seats;
  return { type: "scooted", pew: id, dir: pick.dir };
}

/** Stars: two for seating families steadily, three for seating them quickly and together. Tuned in the tests. */
export const STAR2 = 120, STAR3 = 400; // Sunday Mass's; each stage has its own (stages.js)
export const starsFor = (g) => (g.score >= g.stage.star3 ? 3 : g.score >= g.stage.star2 ? 2 : 1);
