// Each grade's animal reads its own lessons (kit/host-voice.js), and every set round's lines are recorded.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hostKey, hostPieces, mixRounds } from "../public/js/host-voice.js";
import { HOST_LINES } from "../public/js/host-lines.js";
import { HOSTS } from "../public/js/things.js";
import { STAGES, makeStage, SET_ROUNDS } from "../public/js/doubles.js";
import { makeSenseRound } from "../public/js/sense.js";
import { spoken } from "../public/js/kit/speech.js";
import { WORKED_KINDS } from "../public/js/tables.js";
import { splitSentences } from "../public/js/kit/tts.js";

const lines = (text) => splitSentences(String(text).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank")).filter((x) => /[\p{L}\p{N}]/u.test(x));
test("every grade has a host, and every recording listed is there", () => {
  for (const l of STAGES) assert.ok(HOSTS[l.world], l.id);
  for (const who of Object.values(HOSTS)) {
    const files = new Set(fs.readdirSync(new URL(`../public/said/${who}`, import.meta.url)));
    assert.deepEqual(HOST_LINES[who].split(" ").filter((id) => !files.has(`line-${id}.m4a`)), []);
  }
});
test("the same words are one recording", () => {
  assert.equal(hostKey("💡 Great job!"), hostKey("great  job."));
  assert.equal(hostKey("3"), hostKey("Three."));
  assert.equal(hostKey("It is 90°."), "it is 90 degrees");
  assert.equal(hostPieces("cow", "Great job!").length, 1);
  assert.equal(hostPieces("cow", "Somebody wrote this line yesterday."), null);
});
test("each host has recorded every question and answer sentence it can be dealt", () => {
  const missing = new Set();
  const need = (grade, text) => { for (const s of lines(spoken(text))) if (!hostPieces(HOSTS[grade], s)) missing.add(`${HOSTS[grade]}: ${s}`); };
  for (const s of STAGES) for (let n = 1; n <= (SET_ROUNDS[s.id] ?? 200); n++) for (const q of makeStage(s, n)) {
    for (const t of [q.say || q.instruction, q.questionVoice || q.instruction, WORKED_KINDS.includes(q.kind) ? q.spoken : q.hint, q.hintSay || q.hint, q.tryHint].filter(Boolean)) need(s.world, t);
  }
  for (const g of [1, 2, 3]) for (let n = 1; n <= 30; n++) for (const q of makeSenseRound(g, n)) for (const t of [q.speak || q.prompt, q.explain]) need(g, t);
  assert.deepEqual([...missing], []);
});
test("the big review stages mix their set rounds, and ask nothing twice", () => {
  const saved = {}; globalThis.localStorage = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = String(v); } };
  const what = (q) => JSON.stringify([q.say ?? q.instruction, q.answer]);
  for (const [id, K] of Object.entries(SET_ROUNDS)) {
    const make = (n) => makeStage(id, n), plays = Array.from({ length: K * 3 }, () => mixRounds(id, K, make));
    for (const qs of plays) { assert.equal(qs.length, make(1).length); assert.equal(new Set(qs.map(what)).size, qs.length, id); }
    assert.ok(new Set(plays.map((qs) => qs.map(what).join())).size > K, "more lessons than rounds");
  }
  delete globalThis.localStorage;
});
