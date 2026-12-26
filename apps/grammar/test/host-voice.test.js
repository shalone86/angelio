// Each grade's animal reads its own lessons (kit/host-voice.js), and every line the lessons can say is recorded.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hostPieces } from "../public/js/host-voice.js";
import { HOST_LINES } from "../public/js/host-lines.js";
import { HOSTS } from "../public/js/things.js";
import { STAGES, makeStage } from "../public/js/grammar.js";
import { aloud, askChoices } from "../public/js/aloud.js";
import { linesOf } from "../../../tools/host-voices/say-grammar.mjs";

test("every grade has a host, and every recording listed is there", () => {
  for (const s of STAGES) assert.ok(HOSTS[s.world], s.id);
  for (const who of Object.values(HOSTS)) {
    const files = new Set(fs.readdirSync(new URL(`../public/said/${who}`, import.meta.url)));
    assert.deepEqual(HOST_LINES[who].split(" ").filter((id) => !files.has(`line-${id}.m4a`)), []);
  }
});
test("each host has recorded every line it can say", () => {
  assert.deepEqual(Object.entries(linesOf()).flatMap(([who, list]) => list.filter((x) => !hostPieces(who, x)).map((x) => `${who}: ${x}`)), []);
});
test("a question always has its choices in the same order, and scrambled words are never already right", () => {
  const order = new Map();
  for (const s of STAGES) for (let seed = 1; seed <= 60; seed++) for (const q of makeStage(s, seed)) {
    if (q.scrambled) assert.notDeepEqual(q.scrambled, q.targetWords);
    if (!q.choices || q.mode === "proof") continue; // proofreading marks are pictures, not read
    const id = JSON.stringify([s.id, q.key, q.instruction, q.answer, [...q.choices].sort()]), now = q.choices.join("|");
    assert.equal(order.get(id) ?? now, now, id); order.set(id, now);
  }
});
test("the right answer isn't always in the same place", () => {
  for (const s of STAGES) {
    const at = new Set();
    for (let seed = 1; seed <= 60; seed++) for (const q of makeStage(s, seed)) if (q.choices?.length > 1) at.add(q.choices.indexOf(q.answer));
    assert.ok(at.size !== 1, `${s.id}: always place ${[...at]}`);
  }
});
test("lines are said the way a person would", () => {
  assert.equal(aloud("We went to St. Mary with Mr. Lee."), "We went to Saint Mary with Mister Lee.");
  assert.equal(aloud('What word does "Dr." stand for?'), "What word does D, R, with a period, stand for?");
  assert.equal(aloud("Words ending in -ch add -es: bench → benches!"), "Words ending in C H add E S: bench becomes benches!");
  assert.equal(askChoices(["I", "me"]), "Is it I, or me?");
  assert.equal(askChoices([".", "?"]), "Is it a period, or a question mark?");
  assert.equal(askChoices(["We ate, and left.", "We ate and, left."]), "Look closely at each one!");
});
test("words that are also names in JavaScript (at, with, every, find) have an id of their own", async () => {
  const { hostKey } = await import("../public/js/host-voice.js");
  for (const w of ["at", "with", "every", "find", "map", "join"]) assert.equal(hostKey(w), w);
  assert.equal(hostKey("3"), "three");
});
