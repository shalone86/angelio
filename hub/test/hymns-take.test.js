import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COUNT_IN, BEFORE, guidePlan, lineTimes, cutTake, encodeWav, takeLead, tonicHz, semisOf, mixMono } from "../public/studio/hymns/take.js";
import { HYMNS } from "../../apps/belltower/public/js/hymns.js";
import { buildTrack } from "../../apps/belltower/public/js/songbook.js";
import { semis } from "../../apps/belltower/public/js/notes.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const holy = HYMNS.find((h) => h.id === "holy-full"), track = buildTrack(holy, 1, "en");

test("the guide: four clicks, then every note of every verse where the Songbook has it", () => {
  const plan = guidePlan(track, holy);
  assert.equal(plan.lead, (COUNT_IN * 60) / holy.bpm);
  assert.equal(plan.ticks.filter((k) => k.count).length, COUNT_IN);
  const notes = track.events.filter((e) => e.d != null);
  assert.equal(plan.tones.length, notes.length);
  assert.equal(plan.tones[0].t, plan.lead + notes[0].t0);
  assert.ok(Math.abs(plan.total - (plan.lead + track.totalSec)) < 1e-9);
  assert.ok(Math.abs(plan.tones[0].hz - 293.66) < 0.1, "do in D");
  assert.ok(Math.abs(guidePlan(track, holy, { octave: -1 }).tones[0].hz - 146.83) < 0.1);
  const bare = guidePlan(track, holy, { click: false, tune: false, countIn: false });
  assert.deepEqual([bare.ticks.length, bare.tones.length, bare.lead], [0, 0, 0]);
  for (let d = -7; d <= 14; d++) assert.equal(semisOf(d), semis(d), `the same scale as Bell Tower at ${d}`);
  assert.ok(Math.abs(tonicHz("Bb") - 233.08) < 0.1);
});

test("the words follow line by line, verse after verse", () => {
  const lines = lineTimes(track);
  assert.equal(lines.length, track.verses * track.perVerse);
  assert.equal(lines[0].t0, 0);
  for (let i = 1; i < lines.length; i++) assert.ok(lines[i].t0 >= lines[i - 1].t1 - 1e-9);
  assert.ok(lines[track.perVerse].t0 > lines[track.perVerse - 1].t1, "a gap between verses");
});

test("a take: cut to the hymn, evened out, and the first note's place carried along", () => {
  const rate = 8000, lead = 3.2, total = 5, pcm = new Float32Array(rate * 12);
  for (let i = Math.round(lead * rate); i < Math.round((lead + total) * rate); i++) pcm[i] = 0.2 * Math.sin(i / 3);
  const cut = cutTake(pcm, rate, lead, total);
  assert.equal(cut.lead, BEFORE);
  assert.ok(Math.abs(cut.pcm.length / rate - (BEFORE + total + 1.2)) < 0.01);
  let peak = 0; for (const v of cut.pcm) peak = Math.max(peak, Math.abs(v));
  assert.ok(peak > 0.9 && peak <= 0.931);
  assert.equal(cutTake(pcm, rate, 0.2, total).lead, 0.2, "nothing to cut before a short lead");
  assert.throws(() => cutTake(new Float32Array(rate * 12), rate, lead, total), /didn't hear/);
  assert.throws(() => cutTake(pcm.subarray(0, 100), rate, 0, total), /too short/);
  assert.ok(Math.abs(takeLead({ guideAt: 10.4, recAt: 10.1, lead: 2.857, latency: 0.03 }) - 3.187) < 1e-9);
  assert.deepEqual([...mixMono([new Float32Array([1, 0]), new Float32Array([0, 1])])], [0.5, 0.5]);
});

test("the saved file is a WAV the server takes", () => {
  const wav = encodeWav(new Float32Array([0, 1, -1, 0.5]), 32000), v = new DataView(wav.buffer);
  assert.equal(String.fromCharCode(...wav.subarray(0, 4)) + String.fromCharCode(...wav.subarray(8, 12)), "RIFFWAVE");
  assert.equal(wav.length, 44 + 8);
  assert.equal(v.getUint32(24, true), 32000);
  assert.deepEqual([v.getInt16(44, true), v.getInt16(46, true), v.getInt16(48, true)], [0, 32767, -32767]);
});

test("the Hymns page is linked from the Studio's other pages", () => {
  for (const f of ["index.html", "reading.html", "fluency.html", "jesse.html", "candles/index.html", "diorama/index.html"]) {
    assert.match(fs.readFileSync(path.join(ROOT, "public/studio", f), "utf8"), /href="(\/studio\/)?hymns\/"/, `studio/${f} has no link to Hymns`);
  }
});
