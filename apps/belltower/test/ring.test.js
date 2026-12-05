import { test } from "node:test";
import assert from "node:assert/strict";
import {
  WIN, POINTS, FEAST_AT, FEAST_SECONDS, AMEN, GRACE, HOME, multFor, windowsFor, newScore, newHymn, addPar, hit, miss,
  grace, amen, starsFor, buildChart, melodyNotes, judge, sweep, heldFor, follow, feasting,
} from "../public/js/ring.js";
import { FLOORS, planRun, seeded } from "../public/js/floors.js";
import { RINGERS } from "../public/js/ringers.js";

test("streaks climb to ×4 (or a ringer's own top)", () => {
  assert.deepEqual([0, 3, 4, 8, 12, 40].map((s) => multFor(s)), [1, 1, 2, 3, 4, 4]);
  assert.equal(multFor(40, 3), 3);
});

test("a ringer can widen the timing", () => {
  assert.deepEqual(windowsFor(), WIN);
  assert.ok(windowsFor({ widen: 1.4 }).ok > WIN.ok);
});

test("hits score by quality and streak, misses only reset the streak", () => {
  const st = newScore();
  assert.equal(hit(st, "perfect", 0).points, POINTS.perfect);
  assert.equal(hit(st, "good", 1).points, POINTS.good);
  for (let i = 0; i < 2; i++) hit(st, "ok", 2 + i);
  assert.equal(hit(st, "perfect", 5).points, POINTS.perfect * 2); // streak 4: ×2
  const before = st.score;
  assert.deepEqual(miss(st), { forgiven: false });
  assert.equal(st.streak, 0);
  assert.equal(st.score, before);
  assert.equal(st.best, 5);
});

test("ti going home to do earns a bonus", () => {
  const st = newScore();
  hit(st, "perfect", 0, 6);
  assert.ok(hit(st, "perfect", 1, 7).home);
  assert.equal(st.homes, 1);
  hit(st, "perfect", 2, -1);
  assert.equal(hit(st, "perfect", 3, 0).points, POINTS.perfect + HOME);
  assert.ok(!hit(st, "perfect", 4, 2).home);
});

test("a long streak rings a Feast Peal: double points for a while, then it ends", () => {
  const st = newScore();
  let r;
  for (let i = 0; i < FEAST_AT; i++) r = hit(st, "perfect", i * 0.1);
  assert.ok(r.feastStarted);
  const t = (FEAST_AT - 1) * 0.1;
  assert.ok(feasting(st, t + 1));
  assert.equal(hit(st, "perfect", t + 1).points, POINTS.perfect * 4 * 2);
  assert.ok(!feasting(st, t + FEAST_SECONDS + 0.01));
  const noFeast = newScore({ noFeast: true });
  for (let i = 0; i < FEAST_AT; i++) r = hit(noFeast, "perfect", i);
  assert.ok(!r.feastStarted);
  const later = newScore({ feastAt: 20 });
  for (let i = 0; i < FEAST_AT; i++) r = hit(later, "perfect", i);
  assert.ok(!r.feastStarted);
});

test("every eighth bell in a row brings a family to church", () => {
  const st = newScore();
  let r;
  for (let i = 0; i < 8; i++) r = hit(st, "ok", i);
  assert.equal(r.families, 4);
  assert.equal(st.people, 12);
});

test("St. Benedict keeps the streak on the first miss of each hymn", () => {
  const st = newScore({ forgive: 1 });
  hit(st, "perfect", 0); hit(st, "perfect", 1);
  assert.deepEqual(miss(st), { forgiven: true });
  assert.equal(st.streak, 2);
  assert.deepEqual(miss(st), { forgiven: false });
  assert.equal(st.streak, 0);
  newHymn(st);
  hit(st, "perfect", 2);
  assert.deepEqual(miss(st), { forgiven: true });
});

test("grace notes, Amen and stars", () => {
  const st = newScore({ graceScale: 2, amenScale: 2 });
  assert.equal(grace(st), GRACE * 2);
  assert.equal(amen(st), AMEN * 2);
  assert.ok(st.amen);
  assert.equal(starsFor(newScore()), 1);
  const s = newScore();
  addPar(s, 4);
  assert.equal(s.par, 400);
  s.rung = 239; assert.equal(starsFor(s), 1);
  s.rung = 240; assert.equal(starsFor(s), 2);
  s.rung = 339; assert.equal(starsFor(s), 2);
  s.rung = 340; assert.equal(starsFor(s), 3);
  s.score = 99999; s.rung = 0; assert.equal(starsFor(s), 1); // stars come from ringing well, not from the score
});

test("a chart times each note after the lead-in, skips rests and hides the last note", () => {
  const notes = [{ d: 0, beats: 1 }, { d: null, beats: 1 }, { d: 2, beats: 2 }, { d: 4, beats: 1 }];
  const c = buildChart(notes, { bpm: 60, lead: 2, hideLast: true });
  assert.equal(c.beat, 1);
  assert.deepEqual(c.notes.map((n) => n.t), [2, 4, 6]);
  assert.deepEqual(c.notes.map((n) => n.dur), [1, 2, 1]);
  assert.equal(c.end, 7);
  assert.ok(c.notes[2].hidden && !c.notes[0].hidden);
  assert.equal(buildChart(notes, { bpm: 60, speed: 2 }).beat, 0.5);
});

test("golden grace notes sit between melody notes, and never count as melody", () => {
  const notes = Array.from({ length: 30 }, (_, i) => ({ d: i % 3, beats: 1 }));
  const c = buildChart(notes, { bpm: 60, grace: { every: 2, bells: [0, 1, 2], rand: seeded(3) } });
  const golden = c.notes.filter((n) => n.grace);
  assert.ok(golden.length > 0);
  assert.equal(melodyNotes(c).length, 30);
  for (const g of golden) assert.ok(!c.notes.some((n) => !n.grace && n.t === g.t));
});

test("judging a tap: perfect, good, ok, the wrong bell, or nothing near", () => {
  const c = () => buildChart([{ d: 0, beats: 1 }, { d: 2, beats: 1 }], { bpm: 60, lead: 1 });
  assert.equal(judge(c(), 0, 1.02).quality, "perfect");
  assert.equal(judge(c(), 0, 1.1).quality, "good");
  assert.equal(judge(c(), 0, 0.8).quality, "ok");
  assert.equal(judge(c(), 2, 1.0).wrong.d, 0);
  assert.equal(judge(c(), 0, 1.5), null);
  const chart = c();
  assert.deepEqual(sweep(chart, 1.1), []);
  assert.deepEqual(sweep(chart, 1.3).map((n) => n.d), [0]);
  assert.equal(chart.notes[0].state, "miss");
});

test("held notes and following a phrase", () => {
  const n = { t: 1, dur: 2 };
  assert.equal(heldFor(n, 2), 0.5);
  assert.equal(heldFor(n, 2.6), 1);
  assert.equal(heldFor(n, 0), 0);
  const phrase = [{ d: 4 }, { d: 2 }];
  assert.deepEqual(follow(phrase, 0, 4), { ok: true, expected: phrase[0], done: false });
  assert.equal(follow(phrase, 1, 4).ok, false);
  assert.ok(follow(phrase, 1, 2).done);
});

// Plays a whole round the way play.js does, every bell on time. quality(i) picks how each melody note is rung
// (null: missed). The clock runs like the real thing, so Feast Peals end when they should.
function playRound(floor, ringer, quality = () => "perfect", ctx = {}) {
  const run = planRun(floor, { rand: seeded(7), ringer, ...ctx });
  const st = newScore(ringer);
  let clock = 0, i = 0;
  const ring = (d, at, hidden = false) => {
    const q = quality(i++);
    if (!q) { miss(st); return; }
    hit(st, q, at, d);
    if (hidden) amen(st);
  };
  for (const part of run.parts) {
    if (part.kind === "demo") { clock += part.notes.reduce((s, n) => s + n.beats, 0) * 60 / part.bpm; continue; }
    if (part.kind === "follow") {
      for (const phrase of part.phrases) {
        clock += phrase.reduce((s, n) => s + n.beats, 0) * 60 / part.bpm + 1; // the tower rings it first
        addPar(st, phrase.length);
        for (const n of phrase) { clock += 0.45; ring(n.d, clock); }
      }
      continue;
    }
    if (part.hymn) newHymn(st);
    const hold = part.kind === "hold";
    const chart = buildChart(part.notes, { bpm: part.bpm, speed: part.speed ?? 1, lead: 4, grace: hold ? null : part.grace, hideLast: !!(part.endsHymn && part.hymn) });
    addPar(st, melodyNotes(chart).length);
    const start = clock;
    for (const n of chart.notes) {
      if (n.grace) grace(st);
      else ring(n.d, start + n.t, n.hidden);
    }
    clock = start + chart.end + 2;
  }
  return st;
}

const timedFloors = FLOORS.filter((f) => !f.endless);

test("ringing every bell perfectly earns 3 stars on every floor, with every ringer", () => {
  for (const f of timedFloors) for (const r of RINGERS) {
    for (const tags of [["ordinary"], ["christmas"], ["easter", "pascha"]]) {
      const st = playRound(f, r, undefined, { tags, angelus: f.id === "clock" });
      assert.equal(starsFor(st), 3, `${f.name} with ${r.name} (${tags.join(", ")}): ${Math.round((st.score / st.par) * 100)}% of par`);
    }
  }
});

test("stars follow how well the bells are rung, the same on every floor and with every ringer", () => {
  for (const f of timedFloors) for (const r of RINGERS) {
    const at = `${f.name} with ${r.name}`;
    assert.equal(starsFor(playRound(f, r, (i) => (i % 8 === 7 ? null : "perfect"))), 3, `${at}: a slip now and then`);
    assert.equal(starsFor(playRound(f, r, (i) => (i % 9 === 8 ? null : "good"))), 2, `${at}: mostly good`);
    assert.equal(starsFor(playRound(f, r, (i) => (i % 4 === 3 ? null : "ok"))), 1, `${at}: late and missing`);
  }
});
