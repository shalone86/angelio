import { test } from "node:test";
import assert from "node:assert/strict";

// Stand-ins for the browser: just enough to run Recorder.start/stop in Node.
const tracks = () => { const t = { stopped: 0, stop() { t.stopped++; } }; return t; };
function setup({ recorder = "ok", context = "ok", decode = "ok" } = {}) {
  const track = tracks(), made = { ctxClosed: 0 };
  globalThis.window = globalThis;
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [track] }) } } });
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  globalThis.MediaRecorder = class {
    static isTypeSupported() { return true; }
    constructor() { if (recorder === "throws") throw new Error("unsupported mime"); this.state = "inactive"; this.mimeType = "audio/webm"; }
    start() { this.state = "recording"; }
    stop() { this.state = "inactive"; setTimeout(() => this.onstop?.(), 0); }
  };
  globalThis.AudioContext = class {
    constructor() { if (context === "throws") throw new Error("too many audio contexts"); }
    createMediaStreamSource() { return { connect() {} }; }
    createAnalyser() { return { fftSize: 0, getFloatTimeDomainData() {} }; }
    close() { made.ctxClosed++; }
    async decodeAudioData() { if (decode === "throws") throw new Error("EncodingError"); throw new Error("not reached in these tests"); }
  };
  return { track, made };
}

test("a MediaRecorder that throws releases the mic, goes back to idle, and gives the gentle microphone message", async () => {
  const { track } = setup({ recorder: "throws" });
  const { Recorder } = await import("../public/js/audio.js");
  const r = new Recorder();
  await assert.rejects(() => r.start(), /Could not open the microphone \(unsupported mime\)/);
  assert.equal(r.state, "idle");
  assert.equal(track.stopped, 1, "mic stream stopped");
  // and recording works again afterwards
  setup();
  await r.start();
  assert.equal(r.state, "recording");
});

test("an AudioContext that throws also lets go of the recorder, the mic and the state", async () => {
  const { track } = setup({ context: "throws" });
  const { Recorder } = await import("../public/js/audio.js");
  const r = new Recorder();
  await assert.rejects(() => r.start(), /Could not open the microphone/);
  assert.equal(r.state, "idle");
  assert.equal(track.stopped, 1);
  assert.equal(r.rec, null);
});

test("a denied mic keeps its own message and stays idle", async () => {
  setup();
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { mediaDevices: { getUserMedia: async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); } } } });
  const { Recorder } = await import("../public/js/audio.js");
  const r = new Recorder();
  await assert.rejects(() => r.start(), /permission was blocked/);
  assert.equal(r.state, "idle");
});

test("a recording that can't be decoded comes back as an empty take (\"I didn't hear anything\"), not an error", async () => {
  const { made } = setup({ decode: "throws" });
  const { Recorder } = await import("../public/js/audio.js");
  const r = new Recorder();
  await r.start();
  const take = await r.stop();
  assert.equal(take.speech, false);
  assert.ok(take.wav && take.url, "has something to play back");
  assert.equal(r.state, "idle");
  assert.equal(made.ctxClosed >= 1, true);
});
