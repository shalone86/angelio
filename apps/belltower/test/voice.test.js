import { test } from "node:test";
import assert from "node:assert/strict";
import { voiceLine, sentences } from "../public/js/voice.js";
import { nextToRing, runLines } from "../public/js/play.js";
import { buildChart, WIN } from "../public/js/ring.js";
import { FLOORS, planRun, seeded, medleyHymns } from "../public/js/floors.js";
import { pageById } from "../public/js/book.js";
import { RINGERS } from "../public/js/ringers.js";

// A pretend voice: each line takes until the test says it's done.
function fakeVoice() {
  const said = [], pending = [];
  const speak = (line) => new Promise((r) => { said.push(line); pending.push(r); });
  return { said, speak, end: async () => { pending.shift()?.(); await new Promise((r) => setTimeout(r, 0)); } };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

test("a line waits for the one before it instead of cutting it off", async () => {
  const f = fakeVoice(), v = voiceLine(f.speak);
  v.say("Ring the bells the tower rang!");
  v.say("Every tune in the tower is a real hymn.");
  await tick();
  assert.deepEqual(f.said, ["Ring the bells the tower rang!"]);
  await f.end();
  assert.deepEqual(f.said, ["Ring the bells the tower rang!", "Every tune in the tower is a real hymn."]);
});

test("a small line is let go when the voice is busy, and said when it's free", async () => {
  const f = fakeVoice(), v = voiceLine(f.speak);
  v.say("Holy, Holy, Holy.");
  assert.equal(v.say("Your turn!", { soft: true }), false);
  await f.end();
  assert.equal(v.say("Your turn!", { soft: true }), true);
  await tick();
  assert.deepEqual(f.said, ["Holy, Holy, Holy.", "Your turn!"]);
});

test("a newer line with the same key replaces the waiting one; the same line never waits twice", async () => {
  const f = fakeVoice(), v = voiceLine(f.speak);
  v.say("Amen!");
  v.say("Metronome on.", { key: "metro" });
  v.say("Metronome off.", { key: "metro" });
  v.say("Metronome off.", { key: "metro" });
  await f.end(); await f.end();
  assert.deepEqual(f.said, ["Amen!", "Metronome off."]);
});

test("too many waiting: the oldest goes; drop() lets the line finish but forgets the rest", async () => {
  const f = fakeVoice(), v = voiceLine(f.speak, { most: 2 });
  ["A.", "B.", "C.", "D."].forEach((l) => v.say(l));
  await f.end(); await f.end(); await f.end();
  assert.deepEqual(f.said, ["A.", "C.", "D."]);
  const g = fakeVoice(), w = voiceLine(g.speak);
  w.say("You just rang Joy to the World!"); w.say("Lovely ringing!");
  w.drop();
  await g.end(); await g.end();
  assert.deepEqual(g.said, ["You just rang Joy to the World!"]);
});

test("quiet() waits for every line, waiting ones too; clear() forgets them", async () => {
  const f = fakeVoice(), v = voiceLine(f.speak);
  let done = false;
  v.say("One."); v.say("Two.");
  v.quiet().then(() => { done = true; });
  await f.end(); assert.equal(done, false);
  await f.end(); await tick(); assert.equal(done, true);
  const g = fakeVoice(), w = voiceLine(g.speak);
  w.say("One."); w.say("Two.");
  w.clear();
  await g.end();
  assert.deepEqual(g.said, ["One."]);
  assert.equal(w.busy, false);
});

test("a voice that fails never stops the line", async () => {
  const said = [], v = voiceLine((l) => { said.push(l); return Promise.reject(new Error("no voice")); });
  v.say("One."); v.say("Two.");
  await v.quiet();
  assert.deepEqual(said, ["One.", "Two."]);
});

test("sentences: one each, as the voice makes them", () => {
  assert.deepEqual(sentences(["Metronome on. Tick, tock: it keeps the beat!", "Metronome on.", "  "]), ["Metronome on.", "Tick, tock: it keeps the beat!"]);
});

test("the hand points at the next note that can still be caught, never a golden one or the hidden home note", () => {
  const notes = [{ d: 0, beats: 1 }, { d: 2, beats: 1 }, { d: 4, beats: 1 }, { d: 7, beats: 1 }];
  const chart = buildChart(notes, { bpm: 60, lead: 2, grace: { every: 1, bells: [5], rand: () => 0 }, hideLast: true });
  assert.ok(chart.notes.some((n) => n.grace));
  assert.equal(nextToRing(chart, 0).d, 0);
  assert.equal(nextToRing(chart, 2 + WIN.ok - 0.01).d, 0); // still catchable
  chart.notes.find((n) => n.d === 0).state = "hit";
  assert.equal(nextToRing(chart, 2.6).d, 2); // the golden note between them is skipped
  chart.notes.forEach((n) => { if (n.d === 2 || n.d === 4) n.state = "miss"; });
  assert.equal(nextToRing(chart, 4.2), null); // only the hidden home note is left
});

test("every floor's lines are listed for making ahead: its hymns, its labels, the pages not found yet", () => {
  const ctx = { tags: [], rand: seeded(7), plays: 0, hour: 3, angelus: false, ringer: RINGERS[0], speed: 1 };
  for (const f of FLOORS) {
    const run = planRun(f, ctx);
    const lines = runLines(run, { pageLine: (id) => pageById(id)?.line, medley: medleyHymns([]) });
    assert.ok(lines.includes("Your turn!") && lines.includes("Amen!"), f.id);
    for (const p of run.parts) {
      if (p.label) assert.ok(lines.includes(p.label), `${f.id}: ${p.label}`);
      if (p.fact) assert.ok(lines.includes(pageById(p.fact).line), `${f.id}: ${p.fact}`);
    }
    assert.ok(lines.every((l) => typeof l === "string" && l.length), f.id);
  }
  const eight = planRun(FLOORS.find((f) => f.id === "eight"), ctx);
  const learned = eight.parts.map((p) => p.fact).filter(Boolean);
  for (const id of learned) assert.ok(!runLines(eight, { learned, pageLine: (x) => pageById(x)?.line }).includes(pageById(id).line), id);
});
