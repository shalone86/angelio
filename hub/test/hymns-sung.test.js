import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import { cleanSung } from "../worker/studio.js";

const files = new Map();
const r2 = {
  async get(k) {
    const f = files.get(k);
    if (f == null) return null;
    const bytes = typeof f === "string" ? new TextEncoder().encode(f) : f;
    return { body: bytes, size: bytes.length, text: async () => new TextDecoder().decode(bytes), json: async () => JSON.parse(new TextDecoder().decode(bytes)), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  },
  async put(k, v) { files.set(k, typeof v === "string" ? v : new Uint8Array(v.buffer ?? v)); },
  async delete(k) { files.delete(k); },
};
const env = { ADMIN_KEY: "secret", WATCH_MEDIA: r2, CODES: { get: async () => null }, ASSETS: { fetch: async () => new Response("hub") } };
const admin = (path, init = {}, key = "secret") => worker.fetch(new Request(`https://angelio.org/api/admin/studio${path}`, { ...init, headers: { "x-admin-key": key, ...(init.headers ?? {}) } }), env);
const wav = (n = 100) => { const b = new Uint8Array(44 + n); b.set(new TextEncoder().encode("RIFF"), 0); b.set(new TextEncoder().encode("WAVE"), 8); return b; };
const pub = (path) => worker.fetch(new Request(`https://angelio.org${path}`), env);

test("the list of recordings keeps only hymns, languages and numbers that make sense", () => {
  assert.deepEqual(cleanSung({ "holy-full": { en: { lead: "2.8571", saved: "2026-12-21T00:00:00Z", bytes: 10.4, extra: 1 }, EN: { saved: "x" } }, "Bad Id": { en: { saved: "x" } }, x: { en: { lead: 1 } } }),
    { "holy-full": { en: { lead: 2.857, saved: "2026-12-21T00:00:00Z", bytes: 10 } } });
  assert.equal(cleanSung({ a: { en: { saved: "s", synthetic: true } } }).a.en.synthetic, true, "a cloned voice stays marked");
  assert.ok(!("synthetic" in cleanSung({ a: { en: { saved: "s", synthetic: "x" } } }).a.en));
  assert.equal(cleanSung({ a: { en: { saved: "s", do: 48 } } }).a.en.do, 48);
  assert.ok(!("do" in cleanSung({ a: { en: { saved: "s", do: 900 } } }).a.en));
  assert.deepEqual(cleanSung(null), {});
  assert.equal(cleanSung({ a: { en: { lead: -5, saved: "s" } } }).a.en.lead, 0);
});

test("a hymn recording: saved with the admin key, heard by anyone, the old take kept", async () => {
  assert.equal((await admin("/hymns/audio?id=holy-full&lang=en&lead=2.86", { method: "POST", body: wav() }, "wrong")).status, 401);
  assert.deepEqual(await (await pub("/api/hymns/sung")).json(), {});
  assert.equal((await pub("/api/hymns/audio?id=holy-full&lang=en")).status, 404);
  assert.equal((await admin("/hymns/audio?id=holy-full&lang=en", { method: "POST", body: new Uint8Array(80) })).status, 400); // not a WAV
  assert.equal((await admin("/hymns/audio?id=Bad!&lang=en", { method: "POST", body: wav() })).status, 400);

  const saved = await (await admin("/hymns/audio?id=holy-full&lang=en&lead=2.86", { method: "POST", body: wav(100) })).json();
  assert.equal(saved.sung["holy-full"].en.lead, 2.86);
  assert.equal(saved.sung["holy-full"].en.bytes, 144);
  const list = await pub("/api/hymns/sung");
  assert.equal(list.headers.get("access-control-allow-origin"), "*");
  assert.equal((await list.json())["holy-full"].en.lead, 2.86);
  const audio = await pub("/api/hymns/audio?id=holy-full&lang=en&v=1");
  assert.equal(audio.headers.get("content-type"), "audio/wav");
  assert.equal(audio.headers.get("accept-ranges"), "bytes");
  assert.equal((await audio.arrayBuffer()).byteLength, 144);

  await admin("/hymns/audio?id=holy-full&lang=en&lead=3", { method: "POST", body: wav(200) }); // a new take
  assert.ok([...files.keys()].some((k) => k.startsWith("content/hymns/history/holy-full-en-")));
  assert.equal((await (await admin("/hymns")).json()).sung["holy-full"].en.bytes, 244);
});

test("a hymn recording: its timing can be nudged, and it can be taken down", async () => {
  const nudged = await (await admin("/hymns/lead", { method: "POST", body: JSON.stringify({ id: "holy-full", lang: "en", lead: 2.95 }) })).json();
  assert.equal(nudged.sung["holy-full"].en.lead, 2.95);
  assert.equal((await admin("/hymns/lead", { method: "POST", body: JSON.stringify({ id: "nope", lang: "en", lead: 1 }) })).status, 404);
  const gone = await (await admin("/hymns/remove", { method: "POST", body: JSON.stringify({ id: "holy-full", lang: "en" }) })).json();
  assert.deepEqual(gone.sung, {});
  assert.equal((await pub("/api/hymns/audio?id=holy-full&lang=en")).status, 404);
  assert.deepEqual(await (await pub("/api/hymns/sung")).json(), {});
});

test("a cloned voice stays marked when its timing is nudged, and the mark goes when he records the hymn himself", async () => {
  files.set("content/hymns/sung.json", JSON.stringify({ joyful: { en: { lead: 0.6, saved: "s", bytes: 9, synthetic: true } } }));
  files.set("content/hymns/audio/joyful-en.wav", wav());
  const nudged = await (await admin("/hymns/lead", { method: "POST", body: JSON.stringify({ id: "joyful", lang: "en", lead: 0.7 }) })).json();
  assert.equal(nudged.sung.joyful.en.synthetic, true);
  const own = await (await admin("/hymns/audio?id=joyful&lang=en&lead=1", { method: "POST", body: wav(50) })).json();
  assert.ok(!("synthetic" in own.sung.joyful.en));
});

test("a recording can sing only the first verses, in its own key", async () => {
  const s = await (await admin("/hymns/audio?id=joyful&lang=en&lead=1&verses=1&do=53", { method: "POST", body: wav(50) })).json();
  assert.equal(s.sung.joyful.en.verses, 1);
  assert.equal(s.sung.joyful.en.do, 53);
  const nudged = await (await admin("/hymns/lead", { method: "POST", body: JSON.stringify({ id: "joyful", lang: "en", lead: 0.7 }) })).json();
  assert.equal(nudged.sung.joyful.en.verses, 1, "kept when its timing is nudged");
  const all = await (await admin("/hymns/audio?id=joyful&lang=en&lead=1", { method: "POST", body: wav(50) })).json();
  assert.ok(!("verses" in all.sung.joyful.en) && !("do" in all.sung.joyful.en), "a new take of every verse");
  assert.ok(!("verses" in cleanSung({ a: { en: { saved: "s", verses: "x" } } }).a.en));
});
