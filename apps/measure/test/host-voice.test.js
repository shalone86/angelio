// Each grade's animal reads its own lessons (kit/host-voice.js), and every set round's lines are recorded.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hostKey, hostPieces, mixRounds } from "../public/js/host-voice.js";
import { HOST_LINES } from "../public/js/host-lines.js";
import { HOSTS } from "../public/js/things.js";
import { LEVELS as LESSONS, makeLevel as make, ROUNDS } from "../public/js/measure.js";
import { levelScenes, buildScene } from "../public/js/scenes.js";
import { forVoice } from "../public/js/measure-svg.js";
const voiceOf = forVoice, roundsFor = () => ROUNDS;
import { LEAD_INS, PRAISE, TRY_AGAIN } from "../public/js/kit/vary.js";
import { splitSentences } from "../public/js/kit/tts.js";

const lines = (text) => splitSentences(String(text).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank")).filter((x) => /[\p{L}\p{N}]/u.test(x));
test("every grade has a host, and every recording listed is there", () => {
  for (const l of LESSONS) assert.ok(HOSTS[l.grade], l.id);
  for (const who of Object.values(HOSTS)) {
    const files = new Set(fs.readdirSync(new URL(`../public/said/${who}`, import.meta.url)));
    assert.deepEqual(HOST_LINES[who].split(" ").filter((id) => !files.has(`line-${id}.m4a`)), []);
  }
});
test("the same words are one recording", () => {
  assert.equal(hostKey("💡 Great job!"), hostKey("great  job."));
  assert.equal(hostKey("3"), hostKey("Three."));
  assert.equal(hostKey("It is 90°."), "it is 90 degrees");
  assert.equal(hostPieces("goose", "Great job!").length, 1);
  assert.equal(hostPieces("goose", "Somebody wrote this line yesterday."), null);
});
test("each host has recorded every question and hint of its rounds, and the praise", () => {
  const missing = [];
  for (const l of LESSONS) for (let n = 1; n <= roundsFor(l); n++) for (const q of make(l, n)) for (const t of [q.say ?? q.prompt, q.hint, q.why].filter((x) => typeof x === "string" && x)) for (const s of lines(voiceOf(t))) if (!hostPieces(HOSTS[l.grade], s)) missing.push(`${l.id} ${n}: ${s}`);
  for (const who of Object.values(HOSTS)) for (const t of [...LEAD_INS, ...PRAISE, ...TRY_AGAIN]) for (const s of lines(t)) if (!hostPieces(who, s)) missing.push(`${who}: ${s}`);
  assert.deepEqual(missing, []);
});
test("each host has recorded every caption of its lessons' demos, and every card of the first lessons", () => {
  const missing = [];
  for (const l of LESSONS) for (const t of [...levelScenes(l).flatMap((s) => buildScene(s.key, s.q, l).steps.map((x) => x.caption)), ...(l.introCards ?? []).map((c) => c.say)]) for (const s of lines(voiceOf(t))) if (!hostPieces(HOSTS[l.grade], s)) missing.push(`${l.id}: ${s}`);
  assert.deepEqual(missing, []);
});
test("a lesson mixes its rounds: every place goes through all of them, nothing is asked twice, and all of it is recorded", () => {
  const saved = {}; globalThis.localStorage = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = String(v); } };
  const what = (q) => JSON.stringify([q.say ?? q.prompt, q.answer]);
  for (const l of LESSONS) {
    const K = roundsFor(l), rounds = Array.from({ length: K }, (_, i) => make(l, i + 1)), plays = Array.from({ length: K * 3 }, () => mixRounds(l.id, K, (n) => make(l, n)));
    const twice = (qs) => qs.length - new Set(qs.map(what)).size, worst = Math.max(...rounds.map(twice));
    for (const qs of plays) {
      assert.equal(qs.length, rounds[0].length);
      qs.forEach((q, i) => assert.ok(rounds.some((r) => JSON.stringify(r[i]) === JSON.stringify(q)), l.id));
      assert.ok(twice(qs) <= worst, `${l.id} asks the same thing twice`);
    }
    if (l === LESSONS[0]) assert.ok(new Set(plays.map((qs) => qs.map(what).join())).size > K, "more lessons than rounds");
  }
  delete globalThis.localStorage;
});
