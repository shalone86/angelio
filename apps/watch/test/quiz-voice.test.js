import { test } from "node:test";
import assert from "node:assert/strict";
import { speak, resetCutoffs } from "../public/js/kit/tts.js";
import { setSetting } from "../public/js/kit/store.js";
import { afterVoice, beforeWhy } from "../public/js/quiz-voice.js";

// A pretend device voice: each line takes `ms` to say, and we note which lines were cut off.
function mockVoice(ms) {
  const said = [], cut = [];
  let current = null, timer = null;
  const synth = {
    speaking: false, pending: false,
    getVoices: () => [{ name: "Test English", lang: "en-US" }],
    resume: () => {},
    speak: (u) => {
      current = u; synth.speaking = true; u.onstart?.();
      timer = setTimeout(() => { synth.speaking = false; current = null; said.push(u.text); u.onend?.(); }, ms);
    },
    cancel: () => {
      clearTimeout(timer); synth.speaking = false;
      const u = current; current = null;
      if (u) { cut.push(u.text); u.onend?.(); }
    },
  };
  return { synth, said, cut };
}

test("the why line waits for the praise to finish instead of cutting it off", async () => {
  const prev = [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance];
  const v = mockVoice(1500); // longer than the old fixed 1.1 s wait, which cut it off
  globalThis.speechSynthesis = v.synth;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  try {
    setSetting("readAloud", true); setSetting("ttsSource", "browser"); resetCutoffs();
    speak("Great job!");
    await beforeWhy({ gap: 10 });
    await speak("Jesus was born in Bethlehem.");
    assert.deepEqual(v.cut, []);
    assert.deepEqual(v.said, ["Great job!", "Jesus was born in Bethlehem."]);
  } finally {
    [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance] = prev;
    setSetting("ttsSource", "auto"); resetCutoffs();
  }
});

test("a long or stuck line never holds the quiz up longer than the cap", async () => {
  const prev = [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance];
  const v = mockVoice(3000);
  globalThis.speechSynthesis = v.synth;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  try {
    setSetting("readAloud", true); setSetting("ttsSource", "browser"); resetCutoffs();
    speak("A very long line.");
    const t = Date.now();
    await afterVoice(150);
    assert.ok(Date.now() - t < 1000);
  } finally {
    v.synth.cancel();
    [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance] = prev;
    setSetting("ttsSource", "auto"); resetCutoffs();
  }
});
