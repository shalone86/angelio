// Arcade "play first" (kit/playfirst.js): the Games page's ▶ Play (#/play, no stage) starts the next stage, a kid who has never
// played goes straight into the first stage, and the first rounds are taught by a hand, never in Today's Challenge or with two players.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { pickPlay, neverPlayed, firstVisit } from "../public/js/kit/playfirst.js";
import { STAGES, isOpen } from "../public/js/stages.js";

const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const stars = (o) => (st) => o[st.id] ?? 0;
const pick = (o, last) => pickPlay({ stages: STAGES, isOpen, starsOf: stars(o), last }).id;

test("#/play with no stage starts the next stage: the first for a new kid, then the next one under two stars, then the last played", () => {
  assert.equal(pick({}), STAGES[0].id);
  assert.equal(pick({ [STAGES[0].id]: 1 }), STAGES[0].id, "one star isn't finished");
  assert.equal(pick({ [STAGES[0].id]: 2 }), STAGES[1].id);
  const done = {};
  for (const st of STAGES) if (isOpen(STAGES.indexOf(st), stars(done))) done[st.id] = 3;
  for (let i = 0; i < STAGES.length; i++) for (const st of STAGES) if (isOpen(STAGES.indexOf(st), stars(done))) done[st.id] = 3;
  const last = STAGES[STAGES.length - 1].id;
  assert.equal(pick(done, last), last, "everything finished: the one played last");
});
test("the app wires it: #/play (no stage) uses the next stage, #/play/<stage> and Today's Challenge are unchanged, #/menu always shows the menu", () => {
  assert.match(src, /stageId \? stageById\(stageId\) : playStage\(\)/);
  assert.match(src, /const playStage = \(\) => pickPlay\(\{ stages: STAGES, isOpen, starsOf, last: S\.settings\(\)\.lastStage \}\)/);
  assert.match(src, /\[\/\^play\(\?:/);
  assert.match(src, /\[\/\^menu\$\/, \(\) => viewHome\(true\)\]/);
  assert.match(src, /const first = menu \? null : firstVisit\(S, STAGES\);\s*\n\s*if \(first\) \{ location\.replace\(`#\/play\/\$\{first\.id\}`\); return; \}/);
  assert.match(src, /stageId === "daily"/);
  assert.equal((src.match(/showLesson\(/g) ?? []).length, 0, "no lesson card before the first round");
});
test("a kid who never played goes straight into the first, ordinary stage; once a round is played (or a best score) the menu shows", () => {
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  return import("../public/js/kit/store.js?play" + Math.random()).then(async (S) => {
    S.init("x:v1", { best: 0 });
    assert.equal(neverPlayed(S), true);
    const k = await import("../public/js/kit/playfirst.js?fresh" + Math.random());
    assert.equal(k.firstVisit(S, STAGES).id, STAGES[0].id);
    assert.ok(!STAGES[0].endless, "the first stage is an ordinary one");
    assert.equal(k.firstVisit(S, STAGES), null, "only once per page load, so ✕ in the first round shows the menu");
    S.setSetting("lastStage", STAGES[0].id); // starting a round isn't playing one
    assert.equal(neverPlayed(S), true);
    S.finishLevel(STAGES[0].progress ?? "x", 1);
    assert.equal(neverPlayed(S), false);
    delete globalThis.localStorage;
  });
});
test("the first-round hand teaches once per kid, and never with two players or in Today's Challenge", () => {
  assert.match(src, /coachFor\(S/);
  assert.match(src, /(two \|\| daily|daily) \? null : coachFor/);
  assert.match(src, /coach\?\.stop\(\)/);
});
