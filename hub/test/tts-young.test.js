import { test } from "node:test";
import assert from "node:assert/strict";
import { createCutoffTracker, isYoungGrade, setVoiceGrade, voiceIsYoung, isAutoMuted, isVoiceActive, stop, resetCutoffs } from "../../kit/tts.js";
import { setSetting } from "../../kit/store.js";

test("the tracker never mutes when the young flag is set", () => {
  const t = createCutoffTracker({ limit: 5, young: true });
  for (let i = 0; i < 20; i++) {
    t.onStart(i * 1000);
    assert.equal(t.onStop({ now: i * 1000 + 400 }).muted, false);
  }
  const o = createCutoffTracker({ limit: 5 });
  let muted = false;
  for (let i = 0; i < 6; i++) { o.onStart(i * 1000); muted ||= o.onStop({ now: i * 1000 + 400, young: true }).muted; }
  assert.equal(muted, false);
  // older grades unchanged
  const old = createCutoffTracker({ limit: 5 });
  for (let i = 0; i < 4; i++) { old.onStart(i * 1000); old.onStop({ now: i * 1000 + 400 }); }
  old.onStart(5000);
  assert.equal(old.onStop({ now: 5400 }).muted, true);
});

test("grade detection", () => {
  for (const g of ["PreK", "K", "pre-K", "Kindergarten"]) assert.equal(isYoungGrade(g), true, g);
  for (const g of ["1", "2", "5", "", null, undefined, "Kite"]) assert.equal(isYoungGrade(g), false, String(g));
  setVoiceGrade("3");
  assert.equal(voiceIsYoung(), false);
  setVoiceGrade("K");
  assert.equal(voiceIsYoung(), true);
  setVoiceGrade("");
  assert.equal(voiceIsYoung(), false);
});

test("a young stage is never auto-muted by fast stops; an older one still is", () => {
  setSetting("readAloud", true);
  resetCutoffs();
  setVoiceGrade("PreK");
  for (let i = 0; i < 20; i++) stop();
  assert.equal(isAutoMuted(), false);
  assert.equal(isVoiceActive(), true);
  setVoiceGrade("");
});
