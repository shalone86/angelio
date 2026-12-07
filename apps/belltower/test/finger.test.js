// Dec 7: a finger in the middle of the bells at "Your turn!" confused kids. In play, the only finger is the pointing
// hand (kit/point.js), and it comes only after a quiet spell with no tap; any tap hides it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { WAIT_MS } from "../public/js/kit/point.js";

const src = (f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const HANDS = /[👆👇👈👉☝🫵🖐✋🤚]/u;

test("the cue in the middle of the bells never shows a finger (not at Your turn, not anywhere)", () => {
  const cues = [...src("play.js").matchAll(/view\.cue\(([^)]*)\)/g)].map((m) => m[1]);
  assert.ok(cues.length >= 3, "found the cues");
  for (const c of cues) assert.doesNotMatch(c, HANDS, `cue ${c}`);
  assert.doesNotMatch(src("tower.js"), HANDS, "the tower draws no finger of its own");
});

test("in play the hand waits for the voice and a few quiet seconds with no tap", () => {
  const app = src("app.js");
  const inPlay = app.match(/const handInPlay = \(\) => \{([\s\S]*?)\n  \};/)?.[1];
  assert.ok(inPlay, "found the hand in play");
  assert.match(inPlay, /pointTo\(/);
  assert.match(inPlay, /quiet: quietAll/, "it waits for the voice to finish");
  assert.doesNotMatch(inPlay, /wait:/, "it keeps the kit's quiet spell");
  assert.ok(WAIT_MS >= 3000, "a few seconds, not straight away");
});
