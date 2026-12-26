// Each grade's animal reads its own lessons (kit/host-voice.js), and every line of every set round is recorded.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hostPieces, mixRounds } from "../public/js/host-voice.js";
import { HOST_LINES } from "../public/js/host-lines.js";
import { HOSTS } from "../public/js/things.js";
import { STAGES, ROUNDS, makeStage } from "../public/js/math.js";
import { EST_LEVELS, makeEstLevel } from "../public/js/estimate.js";
import { SENSE_LEVELS } from "../public/js/sense.js";
import { setRound } from "../public/js/senseview.js";
import { spoken } from "../public/js/spoken.js";
import { linesOf } from "../../../tools/host-voices/say-regroup.mjs";

test("every grade has a host, and every recording listed is there", () => {
  for (const s of STAGES) assert.ok(HOSTS[s.world], s.id);
  for (const l of [...EST_LEVELS, ...SENSE_LEVELS]) assert.ok(HOSTS[l.grade], l.id);
  for (const who of Object.values(HOSTS)) {
    const files = new Set(fs.readdirSync(new URL(`../public/said/${who}`, import.meta.url)));
    assert.deepEqual(HOST_LINES[who].split(" ").filter((id) => !files.has(`line-${id}.m4a`)), []);
  }
});
test("each host has recorded every line it can say", async () => {
  assert.deepEqual(Object.entries(await linesOf()).flatMap(([who, list]) => list.filter((x) => !hostPieces(who, x)).map((x) => `${who}: ${x}`)), []);
});
test("a lesson mixes its set rounds: every place comes from a round, nothing is asked twice, and lessons differ", () => {
  const saved = {}; globalThis.localStorage = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = String(v); } };
  const sets = [...STAGES.filter((s) => s.kind !== "meet").map((s) => [s.id, (n) => makeStage(s, n)]), ...EST_LEVELS.map((l) => [l.id, (n) => makeEstLevel(l, n)]), ...SENSE_LEVELS.map((l) => [l.id, (n) => setRound(l, n)])];
  for (const [id, make] of sets) {
    const rounds = Array.from({ length: ROUNDS }, (_, i) => make(i + 1).map((q) => JSON.stringify(q))), plays = Array.from({ length: 12 }, () => mixRounds(id, ROUNDS, make).map((q) => JSON.stringify(q)));
    for (const qs of plays) {
      assert.equal(qs.length, rounds[0].length);
      qs.forEach((q, i) => assert.ok(rounds.some((r) => r[i] === q), id));
      assert.equal(new Set(qs).size, qs.length, `${id} asks the same thing twice`);
    }
    assert.ok(new Set(plays.map((p) => p.join())).size > ROUNDS, `${id}: more lessons than rounds`);
  }
  delete globalThis.localStorage;
});
test("Number Sense rounds have the same kinds in the same places, so a mix keeps every kind", () => {
  for (const l of SENSE_LEVELS) { const kinds = Array.from({ length: ROUNDS }, (_, i) => setRound(l, i + 1).map((q) => q.type).join()); assert.equal(new Set(kinds).size, 1, `${l.id}: ${kinds.join(" / ")}`); }
});
test("money is said in dollars and cents", () => {
  assert.equal(spoken("$0.98"), "98 cents");
  assert.equal(spoken("$4.75 + $2.00"), "4 dollars and 75 cents plus 2 dollars");
});
