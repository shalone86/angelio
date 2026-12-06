// Arcade "play first" (kit/playfirst.js): the Games page's ▶ Play (#/play, no stage) starts the next stage,
// a kid who has never played goes straight into the first stage, and #/menu always opens the menu.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { pickPlay, neverPlayed, firstVisit } from "../public/js/kit/playfirst.js";
import { STAGES, isOpen } from "../public/js/stages.js";

const src = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
const stars = (o) => (st) => o[st.id] ?? 0;
const pick = (o, last) => pickPlay({ stages: STAGES, isOpen, starsOf: stars(o), last }).id;

test("#/play with no stage starts the next stage: first for a new kid, then next under two stars, then last played", () => {
  assert.equal(pick({}), STAGES[0].id);
  assert.equal(pick({ [STAGES[0].id]: 1 }), STAGES[0].id);
  assert.equal(pick({ [STAGES[0].id]: 2 }), STAGES[1].id);
  const done = {};
  for (let pass = 0; pass < STAGES.length; pass++) {
    for (const st of STAGES) if (isOpen(STAGES.indexOf(st), stars(done))) done[st.id] = 3;
  }
  const last = STAGES[STAGES.length - 1].id;
  assert.equal(pick(done, last), last);
});

test("app.js wires #/play, #/menu, firstVisit, and pickPlay without showLesson", () => {
  assert.match(src, /stageId \? stageById\(stageId\) : playStage\(\)/);
  assert.match(src, /const playStage = \(\) => pickPlay\(\{ stages: STAGES, isOpen, starsOf, last: S\.settings\(\)\.lastStage \}\)/);
  assert.match(src, /\[\/\^play\(\?:/);
  assert.match(src, /\[\/\^menu\$\/, \(\) => viewHome\(true\)\]/);
  assert.match(src, /const first = menu \? null : firstVisit\(S, STAGES\);\s*\n\s*if \(first\) \{ location\.replace\(`#\/play\/\$\{first\.id\}`\); return; \}/);
  assert.match(src, /stageId === "daily"/);
  assert.equal((src.match(/showLesson\(/g) ?? []).length, 0);
});

test("firstVisit sends a brand-new player into Stage 1 once per load", async () => {
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  const S = await import("../public/js/kit/store.js?play" + Math.random());
  S.init("kitchen-test:v1", { best: 0 });
  assert.equal(neverPlayed(S), true);
  const k = await import("../public/js/kit/playfirst.js?fresh" + Math.random());
  assert.equal(k.firstVisit(S, STAGES).id, STAGES[0].id);
  assert.ok(!STAGES[0].endless);
  assert.equal(k.firstVisit(S, STAGES), null);
  S.finishLevel(STAGES[0].progress, 1);
  assert.equal(neverPlayed(S), false);
  delete globalThis.localStorage;
});
