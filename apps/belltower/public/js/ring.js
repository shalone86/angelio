// Bell Tower's rules: timing, points, streaks, the Feast Peal, golden grace notes and "Bring it home". Pure (no DOM,
// no sound): the game calls these, and test/ring.test.js plays whole runs with them.
//
// A miss is gentle: a soft clonk, the right bell rings quietly, and only the streak resets.

export const WIN = { perfect: 0.07, good: 0.15, ok: 0.25 }; // seconds either side of the beat
export const POINTS = { perfect: 100, good: 70, ok: 40 };
export const FEAST_AT = 16, FEAST_SECONDS = 10; // a streak this long rings a Feast Peal: double points for 10 seconds
export const AMEN = 200, GRACE = 50, HOME = 30; // the hidden last note, a golden grace note, ti going home to do
// Stars come from how well each bell was rung (perfect 100, good 70, ok 40, a miss 0), as a share of every bell perfect.
// Streaks, Feast Peals, grace notes and Amen only lift the score, and a ringer's catch only lowers it, so a kid who
// rings well earns the stars whoever rings with them, on short floors and long ones alike.
export const STAR2 = 0.6, STAR3 = 0.85;

export const multFor = (streak, max = 4, step = 4) => Math.min(max, 1 + Math.floor(streak / step)); // (step: King David climbs every 3 bells)
export const windowsFor = (ringer = {}) => {
  const k = ringer.widen ?? 1;
  return { perfect: WIN.perfect * k, good: WIN.good * k, ok: WIN.ok * k };
};

export function newScore(ringer = {}) {
  return {
    r: ringer, score: 0, streak: 0, best: 0, hits: 0, misses: 0, perfects: 0, notes: 0, par: 0, rung: 0,
    feastUntil: -Infinity, feasts: 0, forgiveLeft: ringer.forgive ?? 0, graces: 0, amen: false, homes: 0, people: 0, lastD: null,
  };
}

/** A new hymn: Benedict's forgiveness comes back. */
export const newHymn = (st) => { st.forgiveLeft = st.r.forgive ?? 0; st.lastD = null; };

/** Count n melody notes toward par: what they'd add to `rung` if every one were perfect. */
export function addPar(st, n = 1) { st.notes += n; st.par += n * POINTS.perfect; }

const pointsOf = (st, quality) => (quality === "perfect" ? st.r.perfectPoints ?? POINTS.perfect : POINTS[quality]) * (st.r.pointsScale ?? 1);
export const feasting = (st, now) => now < st.feastUntil;

/** A melody note rung right. quality: perfect | good | ok. Returns what happened, for the screen and the sound. */
export function hit(st, quality, now, d = null) {
  const mult = multFor(st.streak, st.r.maxMult ?? 4, st.r.multStep ?? 4);
  const feast = feasting(st, now);
  let points = Math.round(pointsOf(st, quality) * mult * (feast ? 2 : 1));
  const home = d !== null && st.lastD !== null && ((st.lastD % 7) + 7) % 7 === 6 && d === st.lastD + 1;
  if (home) { points += Math.round(HOME * (st.r.homeScale ?? 1)); st.homes++; } // (St. Romanos: going home pays more)
  st.score += points; st.rung += POINTS[quality]; st.streak++; st.hits++; st.people++;
  if (quality === "perfect") st.perfects++;
  st.best = Math.max(st.best, st.streak);
  st.lastD = d;
  let feastStarted = false, families = 0;
  if (st.streak % 8 === 0) { families = 4; st.people += families; }
  if (!st.r.noFeast && !feast && st.streak > 0 && st.streak % (st.r.feastAt ?? FEAST_AT) === 0) {
    st.feastUntil = now + (st.r.feastSeconds ?? FEAST_SECONDS); st.feasts++; feastStarted = true;
  }
  return { points, mult, feast: feast || feastStarted, feastStarted, home, families };
}

/** A melody note missed or rung on the wrong bell. Benedict keeps the streak on the first miss of each hymn. */
export function miss(st) {
  st.misses++; st.lastD = null;
  if (st.forgiveLeft > 0 && st.streak > 0) { st.forgiveLeft--; return { forgiven: true }; }
  st.streak = 0;
  return { forgiven: false };
}

export function grace(st) { const p = Math.round(GRACE * (st.r.graceScale ?? 1)); st.score += p; st.graces++; return p; }
export function amen(st) { const p = Math.round(AMEN * (st.r.amenScale ?? 1)); st.score += p; st.amen = true; return p; }

/** Stars for a finished run: 1 for finishing, 2 and 3 by how well the bells were rung. */
export const starsFor = (st) => (st.par <= 0 ? 1 : st.rung >= (st.r.star3 ?? STAR3) * st.par ? 3 : st.rung >= (st.r.star2 ?? STAR2) * st.par ? 2 : 1); // (a round for two asks a little less: pair.js)

// ── Timed charts (ropes, staff, the board, held notes) ──

/**
 * Notes [{ d, beats, … }] → a chart: each note gets its time t and length dur in seconds, after a lead-in of `lead`
 * beats. Rests (d null) only take time. grace: { every, bells, rand } adds a golden note between notes now and then.
 */
export function buildChart(notes, { bpm, speed = 1, lead = 2, grace: g = null, hideLast = false } = {}) {
  const beat = 60 / (bpm * speed);
  const out = [];
  let t = lead * beat, gap = 0;
  notes.forEach((n, k) => {
    if (n.d === null) { t += n.beats * beat; return; }
    out.push({ ...n, k, t, dur: n.beats * beat, state: null });
    const next = notes[k + 1];
    if (g && next && n.beats >= 1 && ++gap >= g.every && g.rand() < 0.5) {
      gap = 0;
      out.push({ d: g.bells[Math.floor(g.rand() * g.bells.length)], beats: 0, t: t + (n.beats * beat) / 2, dur: 0, grace: true, state: null });
    }
    t += n.beats * beat;
  });
  out.sort((a, b) => a.t - b.t);
  if (hideLast) { const last = [...out].reverse().find((n) => !n.grace); if (last) last.hidden = true; }
  return { notes: out, beat, end: t };
}

export const melodyNotes = (chart) => chart.notes.filter((n) => !n.grace);

/**
 * A tap on `bell` at time `now`: { note, quality } for a melody note rung right, { note, grace: true } for a golden one,
 * { wrong: note } when another bell's note was due, or null for a tap with nothing near (it just rings).
 */
export function judge(chart, bell, now, win = WIN) {
  let best = null, due = null;
  for (const n of chart.notes) {
    if (n.state || Math.abs(n.t - now) > win.ok) continue;
    if (!n.grace && (!due || n.t < due.t)) due = n;
    if (n.d === bell && (!best || Math.abs(n.t - now) < Math.abs(best.t - now) || (best.grace && !n.grace))) best = n;
  }
  if (best && !best.grace) {
    const dt = Math.abs(best.t - now);
    return { note: best, quality: dt <= win.perfect ? "perfect" : dt <= win.good ? "good" : "ok" };
  }
  if (best?.grace) return { note: best, grace: true };
  if (due) return { wrong: due };
  return null;
}

/** Notes whose time has passed without a tap: marked missed (golden ones just fade) and returned. `only(note)`: just those notes (Play together
 * sweeps each side's notes with its own ringer's timing window). */
export function sweep(chart, now, win = WIN, only = null) {
  const gone = [];
  for (const n of chart.notes) if (!n.state && now > n.t + win.ok && (!only || only(n))) { n.state = n.grace ? "gone" : "miss"; if (!n.grace) gone.push(n); }
  return gone;
}

/** How well a held note was held, 0–1 (released at `now`). A note held to near its end counts as fully held. */
export function heldFor(note, now) {
  if (note.dur <= 0) return 1;
  const r = (now - note.t) / note.dur;
  return r >= 0.75 ? 1 : Math.max(0, r);
}

// ── Follow (the tower rings, you ring it back) ──

/** Check one tap against a phrase: { ok, expected } and the place moves on either way (a miss is gentle). */
export function follow(phrase, pos, bell) {
  const expected = phrase[pos];
  return { ok: expected?.d === bell, expected, done: pos + 1 >= phrase.length };
}
