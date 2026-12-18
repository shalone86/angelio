// Keeping clear: the one place that decides how Angelio's 3D people and animals walk, so nobody walks through anybody
// or anything and nobody circles or twitches (his note, Dec 18: "characters spinning around each other or clipping into
// things, can we have site wide code that fixes this once and for all?"). kit/ master: every app carries an identical
// copy (`npm run kit-sync`). Pure math on a flat floor (x, z): no THREE, tested in hub/test/steer.test.js.
//
//   stepAgents(agents, dt, { walls })  a game's walkers, each frame: around each other, around the furniture
//   routeAround(from, to, walls, r)    the way round the furniture, as points to walk to in turn
//   turnToward(rot, want, dt)          turning to face the way they walk: the short way round, never a snap or a spin
//   planClashes(walkers, { walls })    a scripted entrance checked on paper (in a test) before anyone sees it
//
// A wall is a box on the floor that nobody walks through: { x, z, w, d } (its middle, its width along x, its depth
// along z). A pew, a rack, an altar, a stretch of iconostasis between two doors: all walls.
//
// An agent is { x, z, r?, goal: { x, z } | null, speed, fixed?, tol?, ignore? }: someone with no goal (or fixed) is
// standing still but is still something to walk around. (`ignore`: a walker who never steers around others, like a
// server on his way to a candle; the others still walk around him.) Each step, every walker heads for its goal and:
//  - goes round the walls (routeAround), and is never moved into one,
//  - steers around whoever is in front of it (keeping to its right when it's head-on, like a road), and holds the
//    side it picked until they're clearly on the other one (changing its mind every frame is two people dancing),
//  - slows when someone is right in its way, and is pushed apart if two overlap,
//  - stops beside someone who is standing on the spot it was going to (instead of circling them),
//  - and if it makes no progress for a moment ("stuck"), ignores the other people for a moment so it always gets there.
// stepAgents moves them and returns the ones that arrived this step. Each agent also gets vx, vz and `heading` (the way
// it is really going; unchanged while it is only being nudged): turn the model with turnToward(rot, heading, dt).
export const RADIUS = 1.5;
/** How fast anyone turns (radians a second): half a turn in about a third of a second. */
export const TURN = 9;

// <route> (the 3D lessons carry this part too: workshop/three/core.js, checked by hub/test/steer.test.js)
const grow = (w, by) => ({ x0: w.x - w.w / 2 - by, x1: w.x + w.w / 2 + by, z0: w.z - w.d / 2 - by, z1: w.z + w.d / 2 + by });
const within = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
/** Does the straight walk from (ax, az) to (bx, bz) go through box b (not just along its edge)? */
function crosses(b, ax, az, bx, bz) {
  let t0 = 0, t1 = 1;
  for (const [p, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [az, bz - az, b.z0, b.z1]]) {
    if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) return false; continue; }
    let u0 = (lo - p) / d, u1 = (hi - p) / d;
    if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
    if (t1 - t0 < 1e-9) return false;
  }
  return true;
}

/** Is the straight walk from `from` to `to` clear of every wall, for someone `r` wide (half their width)? */
export function clearWalk(from, to, walls = [], r = 0) {
  return walls.every((w) => !crosses(grow(w, r), from.x, from.z, to.x, to.z));
}

/**
 * The way from `from` to `to` round the walls, for someone `r` wide: [{ x, z }, …] to walk to in turn, ending at `to`.
 * Straight there when nothing is in the way (so a walk that was already clear doesn't change); else the shortest way
 * round the walls' corners, `pad` clear of them. A wall either end is already standing in may be walked out of (or
 * into): the way is only kept clear of the others. If there is no way round at all, straight there (never stuck).
 */
export function routeAround(from, to, walls = [], r = 0, pad = 0.25) {
  const end = { x: to.x, z: to.z };
  if (!walls.length) return [end];
  const hard = walls.map((w) => grow(w, r)), soft = walls.map((w) => grow(w, r + pad));
  const mine = new Set(hard.filter((b) => within(b, from.x, from.z) || within(b, to.x, to.z)));
  const clear = (a, b) => hard.every((h) => mine.has(h) || !crosses(h, a.x, a.z, b.x, b.z));
  if (clear(from, end)) return [end];
  const nodes = [from, end];
  for (const s of soft) for (const [x, z] of [[s.x0, s.z0], [s.x0, s.z1], [s.x1, s.z0], [s.x1, s.z1]]) if (!hard.some((h) => within(h, x, z))) nodes.push({ x, z });
  const n = nodes.length, far = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  far[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && far[i] < Infinity && (u < 0 || far[i] < far[u])) u = i;
    if (u < 0 || u === 1) break;
    done[u] = true;
    for (let v = 1; v < n; v++) {
      if (done[v]) continue;
      const d = far[u] + Math.hypot(nodes[v].x - nodes[u].x, nodes[v].z - nodes[u].z);
      if (d < far[v] && clear(nodes[u], nodes[v])) { far[v] = d; prev[v] = u; }
    }
  }
  if (far[1] === Infinity) return [end];
  const path = [];
  for (let i = 1; i > 0; i = prev[i]) path.unshift({ x: nodes[i].x, z: nodes[i].z });
  return path;
}
// </route>

/** Turn from `rot` toward `want` (radians around y, as three.js): the short way round, at most `rate` radians a second. */
export function turnToward(rot, want, dt, rate = TURN) {
  if (want == null || !Number.isFinite(want)) return rot;
  const d = Math.atan2(Math.sin(want - rot), Math.cos(want - rot)), most = rate * dt;
  return Math.abs(d) <= most ? rot + d : rot + Math.sign(d) * most;
}

export function stepAgents(agents, dt, { walls = [] } = {}) {
  const arrived = [];
  const arrive = (a, snap) => { if (snap) { a.x = a.goal.x; a.z = a.goal.z; } a.goal = null; a.vx = a.vz = 0; a.bestDist = null; a.sides = null; a.route = a.routeFor = null; arrived.push(a); };
  for (const a of agents) {
    if (!a.goal || a.fixed) { a.vx = a.vz = 0; continue; }
    a.ghost = Math.max(0, (a.ghost ?? 0) - dt);
    const ra = a.r ?? RADIUS, speed = a.speed ?? 14;
    // the way round the walls: worked out once for each goal, then walked point by point
    let tx = a.goal.x, tz = a.goal.z, rest = 0;
    if (walls.length) {
      if (a.routeFor !== a.goal || a.routeWalls !== walls) { a.route = routeAround(a, a.goal, walls, ra); a.routeFor = a.goal; a.routeWalls = walls; }
      while (a.route.length > 1 && Math.hypot(a.route[0].x - a.x, a.route[0].z - a.z) < 0.4) a.route.shift();
      tx = a.route[0].x; tz = a.route[0].z;
      for (let i = 1; i < a.route.length; i++) rest += Math.hypot(a.route[i].x - a.route[i - 1].x, a.route[i].z - a.route[i - 1].z);
    }
    const last = !rest;
    const gx = tx - a.x, gz = tz - a.z, dist = Math.hypot(gx, gz);
    if (last && dist <= (a.tol ?? 0.5)) { arrive(a, true); continue; }
    const dx = dist > 1e-9 ? gx / dist : 0, dz = dist > 1e-9 ? gz / dist : 0;
    let sx = 0, sz = 0, slow = 1, taken = false;
    if (!a.ghost && !a.ignore) {
      const sides = (a.sides ??= new Map());
      for (const b of agents) {
        if (b === a) continue;
        const rx = b.x - a.x, rz = b.z - a.z, d = Math.hypot(rx, rz), rr = ra + (b.r ?? RADIUS);
        if (d >= rr * 1.9) { sides.delete(b); continue; }
        // they're standing on the spot I'm going to, and I'm beside them: this is as near as I get
        if (last && (b.fixed || !b.goal) && d < rr * 1.15 && Math.hypot(a.goal.x - b.x, a.goal.z - b.z) < rr * 0.9) { taken = true; break; }
        if (d < 1e-6) { sx += (a.id ?? 0) % 2 ? 0.6 : -0.6; continue; }                       // exactly on top of each other: nudge apart
        if (d < rr) { const k = (rr - d) * 6 / d; sx -= rx * k; sz -= rz * k; }               // overlapping: push apart
        const ahead = rx * dx + rz * dz;
        if (ahead < -0.3 * rr) continue;                                                       // behind me: not my problem
        const lat = rx * dz - rz * dx;                                                         // + : they're to my right of the way I'm going
        // head-on (or nearly): keep right; else go away from them. Once picked, the side holds until they are clearly
        // on the other one (a side that flips every frame is two people dancing in front of each other)
        const was = sides.get(b), toRight = lat < (was === true ? 0.6 : was === false ? 0.2 : 0.4) * rr;
        sides.set(b, toRight);
        const px = toRight ? dz : -dz, pz = toRight ? -dx : dx;                                // my right (or left) as a direction
        const near = Math.min(1, Math.max(0, 1 - (d - rr) / (rr * 0.9)));
        sx += px * near * speed * 1.7; sz += pz * near * speed * 1.7;
        if (Math.abs(lat) < rr * 0.8 && ahead < rr * 1.3) slow = Math.min(slow, Math.max(0.3, (d - rr * 0.5) / rr));
      }
    }
    if (taken) { arrive(a, false); a.short = true; continue; }
    a.short = false;
    let vx = dx * speed * slow + sx, vz = dz * speed * slow + sz;
    const v = Math.hypot(vx, vz), cap = speed * 1.25;
    if (v > cap) { vx *= cap / v; vz *= cap / v; }
    const reach = Math.hypot(vx, vz) * dt; if (reach > dist && dist > 0) { vx *= dist / reach; vz *= dist / reach; } // never overshoot the goal
    const ox = a.x, oz = a.z;
    a.x += vx * dt; a.z += vz * dt;
    // never into a wall: whoever was pushed or steered into one slides along it instead (one already standing in it may walk out)
    for (const w of walls) {
      const b = grow(w, ra);
      if (!within(b, a.x, a.z) || within(b, ox, oz)) continue;
      const out = [[a.x - b.x0, -1, 0], [b.x1 - a.x, 1, 0], [a.z - b.z0, 0, -1], [b.z1 - a.z, 0, 1]].sort((p, q) => p[0] - q[0])[0];
      a.x += out[1] * out[0]; a.z += out[2] * out[0];
    }
    if (dt > 0) { vx = (a.x - ox) / dt; vz = (a.z - oz) / dt; }
    a.vx = vx; a.vz = vz;
    if (Math.hypot(vx, vz) > speed * 0.3) a.heading = Math.atan2(vx, vz); // really going somewhere: that's the way it faces
    // no progress toward the goal for a moment: walk through the other people for a moment, so nobody is ever stuck
    const nd = Math.hypot(tx - a.x, tz - a.z) + rest;
    if (a.bestDist == null || nd < a.bestDist - 0.25) { a.bestDist = nd; a.stuckT = 0; }
    else if ((a.stuckT = (a.stuckT ?? 0) + dt) > 1.2) { a.ghost = 0.9; a.stuckT = 0; a.bestDist = nd; a.routeFor = null; }
  }
  return arrived;
}

/** Where a scripted walker ({ at, x, z, legs: [{ x, z, speed }] }) is at time t: { x, z, moving }, or null before it appears. */
export function planAt(w, t) {
  if (!w || t < (w.at ?? 0)) return null;
  let x = w.x, z = w.z, tt = t - (w.at ?? 0);
  for (const l of w.legs ?? []) {
    const d = Math.hypot(l.x - x, l.z - z), dur = Math.max(0.12, d / (l.speed || 1));
    if (tt < dur) return { x: x + (l.x - x) * (tt / dur), z: z + (l.z - z) * (tt / dur), moving: true };
    tt -= dur; x = l.x; z = l.z;
  }
  return { x, z, moving: false };
}

/**
 * A scripted entrance (a procession, people coming out of a door) checked before anyone sees it: walks every walker
 * ({ name, r, at, x, z, legs }) in small steps and returns what goes wrong, each once: ["server 1 walks into the
 * iconostasis at 2.1 s", "server 1 and priest meet at 4.0 s"]. Walls may have a `name`. Empty: all clear.
 */
export function planClashes(walkers, { walls = [], step = 0.05, end = null } = {}) {
  const W = walkers.filter(Boolean), out = new Map();
  const until = end ?? Math.max(0, ...W.map((w) => (w.at ?? 0) + (w.legs ?? []).reduce((n, l, i, L) => { const p = i ? L[i - 1] : w; return n + Math.max(0.12, Math.hypot(l.x - p.x, l.z - p.z) / (l.speed || 1)); }, 0))) + 0.5;
  for (let t = 0; t <= until; t += step) {
    const now = W.map((w) => { const p = planAt(w, t); return p && { ...p, name: w.name ?? "someone", r: w.r ?? RADIUS }; }).filter(Boolean);
    for (let i = 0; i < now.length; i++) {
      const a = now[i];
      for (const w of walls) { const k = `${a.name}|${w.name ?? "a wall"}`; if (!out.has(k) && within(grow(w, a.r - 0.01), a.x, a.z)) out.set(k, `${a.name} walks into ${w.name ?? "a wall"} at ${t.toFixed(1)} s`); }
      for (let j = i + 1; j < now.length; j++) { const b = now[j], k = `${a.name}&${b.name}`; if (!out.has(k) && Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - 0.01) out.set(k, `${a.name} and ${b.name} meet at ${t.toFixed(1)} s`); }
    }
  }
  return [...out.values()];
}
