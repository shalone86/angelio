// The Worker's voice: Aura-2 for everything, as WAV, with edge caching.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

let store;
beforeEach(() => {
  store = new Map();
  globalThis.caches = { default: { match: async (r) => store.get(r.url)?.clone(), put: async (r, res) => { store.set(r.url, res); } } };
});
const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
const call = async (env, path) => {
  const res = await worker.fetch(new Request(`https://app.test${path}`), env, ctx);
  await Promise.all(ctx.waits.splice(0));
  return res;
};
const ai = (status = 200) => ({ calls: [], async run(model, input) { this.calls.push({ model, input }); return new Response(status === 200 ? new Uint8Array(2000) : "x", { status }); } });

test("words and sentences both use Aura-2 as WAV, with the chosen voice, cached", async () => {
  const AI = ai();
  for (const t of ["seventeen", "Tap%20the%20ones%20to%20trade"]) {
    const r = await call({ AI }, `/api/tts?text=${t}&voice=luna`);
    assert.equal(r.headers.get("content-type"), "audio/wav");
    assert.equal(r.headers.get("x-voice-source"), "aura");
  }
  await call({ AI }, "/api/tts?text=seventeen&voice=luna");
  assert.equal(AI.calls.length, 2, "repeat comes from the cache");
  assert.ok(AI.calls.every((c) => c.model === "@cf/deepgram/aura-2-en" && c.input.speaker === "luna" && c.input.container === "wav"));
});

test("errors let the app use the device voice", async () => {
  assert.equal((await call({ AI: ai(429) }, "/api/tts?text=Hello")).status, 502);
  assert.equal((await call({}, "/api/tts?text=Hello")).status, 503);
  assert.equal((await call({ AI: ai() }, "/api/tts")).status, 400);
  assert.equal((await (await call({ AI: ai() }, "/api/health")).json()).tts, true);
});

test("sizes.json lists every video, song and picture size from R2, in a few list calls, cached", async () => {
  const objects = { "audio/a-song.mp3": 1_951_807, "files/2023/07/a.mp4": 5_000_000, "files/2024/05/a.mp3": 900, "images/size/w600/2023/06/1.png": 40_000, "studio/2026/12/click-along-a.json": 777, "content/watch/library.json": 10 };
  const MEDIA = { calls: 0, async list({ prefix }) { this.calls++; return { truncated: false, objects: Object.entries(objects).filter(([k]) => k.startsWith(prefix)).map(([key, size]) => ({ key, size })) }; } };
  const r = await call({ MEDIA }, "/data/sizes.json");
  assert.deepEqual(await r.json(), { "files/2023/07/a.mp4": 5_000_000, "files/2024/05/a.mp3": 900, "images/size/w600/2023/06/1.png": 40_000, "audio/a-song.mp3": 1_951_807, "studio/2026/12/click-along-a.json": 777 });
  assert.equal(MEDIA.calls, 4);
  await call({ MEDIA }, "/data/sizes.json");
  assert.equal(MEDIA.calls, 4, "the second ask comes from the edge cache");
});

test("a broken % in a media address is a 400, not a crash", async () => {
  const r = await call({ MEDIA: { get: async () => null } }, "/media/%E0%A4%A");
  assert.equal(r.status, 400);
});
