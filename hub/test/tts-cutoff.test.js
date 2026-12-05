import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CUTOFF_MUTE_LIMIT,
  createCutoffTracker,
  speak,
  stop,
  isAutoMuted,
  isVoiceActive,
  clearAutoMute,
  resetCutoffs,
  voiceTurnedOnByKid,
  isVoiceKeptOn,
  forgetVoiceKeptOn,
} from "../../kit/tts.js";
import { settings, setSetting } from "../../kit/store.js";

test("createCutoffTracker auto-mutes after 5 consecutive cutoffs while protecting slow players and single programmatic stops", () => {
  assert.equal(CUTOFF_MUTE_LIMIT, 5);
  const t = createCutoffTracker({ limit: 5, minElapsedMs: 150, windowMs: 45000 });

  // Same-tick programmatic stop (< 150ms) does not increment streak
  t.onStart(1000);
  assert.deepEqual(t.onStop({ now: 1050 }), { cutoff: false, streak: 0, muted: false });
  assert.equal(t.getStreak(), 0);

  // Explicit user mute / cleanup stop({ count: false }) never counts
  t.onStart(2000);
  assert.deepEqual(t.onStop({ count: false, now: 2600 }), { cutoff: false, streak: 0, muted: false });
  assert.equal(t.getStreak(), 0);

  // 4 fast cutoffs leave voice enabled; finishing 1 line naturally resets streak
  for (let i = 0; i < 4; i++) {
    const base = 10000 + i * 1000;
    t.onStart(base);
    const res = t.onStop({ now: base + 400 });
    assert.equal(res.cutoff, true);
    assert.equal(res.muted, false);
    assert.equal(res.streak, i + 1);
  }
  t.onStart(15000);
  t.onFinish();
  assert.equal(t.getStreak(), 0);

  // 5 consecutive cutoffs within the window triggers auto-mute on the 5th interruption
  for (let i = 0; i < 4; i++) {
    const base = 20000 + i * 1000;
    t.onStart(base);
    assert.equal(t.onStop({ now: base + 400 }).muted, false);
  }
  t.onStart(25000);
  assert.deepEqual(t.onStop({ now: 25400 }), { cutoff: true, streak: 5, muted: true });
  assert.equal(t.getStreak(), 0);

  // Cutoffs separated by longer than windowMs reset before accumulating to mute
  t.onStart(30000);
  assert.equal(t.onStop({ now: 30500 }).streak, 1);
  t.onStart(90000);
  assert.equal(t.onStop({ now: 90500 }).streak, 1);
});

test("auto-mute is temporary per level and resets on clearAutoMute without overriding manual mute", async () => {
  const prevSynth = globalThis.speechSynthesis;
  const prevUtt = globalThis.SpeechSynthesisUtterance;
  let currentUtt = null;
  const mockSynth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ name: "Test English", lang: "en-US" }],
    resume: () => {},
    speak: (u) => {
      currentUtt = u;
      mockSynth.speaking = true;
      u.onstart?.();
    },
    cancel: () => {
      mockSynth.speaking = false;
      const u = currentUtt;
      currentUtt = null;
      u?.onend?.();
    },
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = mockSynth;

  try {
    setSetting("readAloud", true);
    resetCutoffs();
    assert.equal(isAutoMuted(), false);
    assert.equal(isVoiceActive(), true);

    for (let i = 0; i < 5; i++) {
      speak(`Fast skip line ${i}`);
      await new Promise((r) => setTimeout(r, 175));
      stop({ count: true });
    }

    assert.equal(isAutoMuted(), true);
    assert.equal(isVoiceActive(), false);
    // Saved readAloud preference stays true while autoMuted
    assert.equal(settings().readAloud, true);

    // Entering a new game/level clears temporary auto-mute
    assert.equal(clearAutoMute(), true);
    assert.equal(isAutoMuted(), false);
    assert.equal(isVoiceActive(), true);
    assert.equal(clearAutoMute(), false);

    // Intentional manual mute remains off even across clearAutoMute()
    setSetting("readAloud", false);
    clearAutoMute();
    assert.equal(isVoiceActive(), false);
  } finally {
    setSetting("readAloud", true);
    resetCutoffs();
    globalThis.speechSynthesis = prevSynth;
    globalThis.SpeechSynthesisUtterance = prevUtt;
  }
});

test("a kid who turns the voice back on after an auto-pause keeps it on for the rest of the game", async () => {
  const prevSynth = globalThis.speechSynthesis;
  const prevUtt = globalThis.SpeechSynthesisUtterance;
  let currentUtt = null;
  const mockSynth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ name: "Test English", lang: "en-US" }],
    resume: () => {},
    speak: (u) => { currentUtt = u; mockSynth.speaking = true; u.onstart?.(); },
    cancel: () => { mockSynth.speaking = false; const u = currentUtt; currentUtt = null; u?.onend?.(); },
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = mockSynth;
  const skipFive = async (tag) => {
    for (let i = 0; i < 5; i++) {
      speak(`${tag} line ${i}`);
      await new Promise((r) => setTimeout(r, 175));
      stop({ count: true });
    }
  };

  try {
    setSetting("readAloud", true);
    forgetVoiceKeptOn();
    resetCutoffs();

    // Turning the voice on when it never paused itself changes nothing: auto-pause still works.
    assert.equal(voiceTurnedOnByKid(), false);
    assert.equal(isVoiceKeptOn(), false);
    await skipFive("Before");
    assert.equal(isAutoMuted(), true);

    // The kid taps 🔊 (what wireVoiceToggle does): voice is back and kept on.
    assert.equal(voiceTurnedOnByKid(), true);
    setSetting("readAloud", true);
    resetCutoffs();
    assert.equal(isVoiceActive(), true);
    assert.equal(isVoiceKeptOn(), true);

    // Skipping fast again no longer pauses it.
    await skipFive("After");
    assert.equal(isAutoMuted(), false);
    assert.equal(isVoiceActive(), true);

    // A new level in the same game keeps it on too.
    clearAutoMute();
    await skipFive("Next level");
    assert.equal(isAutoMuted(), false);
    assert.equal(isVoiceActive(), true);

    // The kid can still turn it off on purpose.
    setSetting("readAloud", false);
    assert.equal(isVoiceActive(), false);

    // A fresh game starts with auto-pause working again.
    setSetting("readAloud", true);
    forgetVoiceKeptOn();
    resetCutoffs();
    await skipFive("Fresh game");
    assert.equal(isAutoMuted(), true);
  } finally {
    setSetting("readAloud", true);
    forgetVoiceKeptOn();
    resetCutoffs();
    globalThis.speechSynthesis = prevSynth;
    globalThis.SpeechSynthesisUtterance = prevUtt;
  }
});
