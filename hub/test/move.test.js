import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import { ALPHABET, newMoveCode, MOVE_MAX_BYTES } from "../worker/move.js";

const fakeKV = () => {
  const m = new Map(), puts = [];
  return { m, puts, get: async (k) => (m.has(k) ? m.get(k) : null), put: async (k, v, o) => { puts.push([k, o]); m.set(k, v); }, delete: async (k) => { m.delete(k); } };
};
const call = (env, path, body, ip = "1.1.1.1") => worker.fetch(new Request(`https://angelio.org${path}`, {
  method: body ? "POST" : "GET", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: body ? JSON.stringify(body) : undefined,
}), env).then(async (r) => ({ status: r.status, cache: r.headers.get("cache-control"), body: await r.json() }));
const good = { kid: { name: "Mia", face: "🦄", color: "#ffd166", grade: "2", mathGrade: "3" }, data: { "grammar:v1": '{"a":1}', "angelio:stickers": "{}" } };

test("create → get returns it and deletes it; the second get is a kind 404", async () => {
  const env = { CODES: fakeKV() };
  const made = await call(env, "/api/move", good);
  assert.equal(made.status, 200); assert.equal(made.cache, "no-store");
  assert.match(made.body.code, /^[A-Z]{6}$/); assert.equal(made.body.ttl, 600);
  const typed = ` ${made.body.code.slice(0, 3).toLowerCase()} ${made.body.code.slice(3).toLowerCase()} `;
  const got = await call(env, `/api/move/${encodeURIComponent(typed)}`);
  assert.equal(got.status, 200); assert.deepEqual(got.body, good);
  assert.equal(env.CODES.m.has(`move:${made.body.code}`), false);
  const again = await call(env, `/api/move/${made.body.code}`);
  assert.equal(again.status, 404); assert.equal(again.body.error, "That code didn't work. Codes last 10 minutes.");
  assert.equal((await call(env, "/api/move/ABC")).status, 404);
});

test("KV is told to delete it after 600 seconds", async () => {
  const env = { CODES: fakeKV() };
  const made = await call(env, "/api/move", good);
  const put = env.CODES.puts.find(([k]) => k === `move:${made.body.code}`);
  assert.deepEqual(put[1], { expirationTtl: 600 });
});

test("bad keys, non-strings, and the size limit are refused with a kind 400", async () => {
  const env = { CODES: fakeKV() };
  for (const data of [{ "angelio:voice": "x" }, { "angelio:code": "x" }, { "angelio:kid:abc": "x" }, { "grammar:v1": 5 }, { "grammar:v1": { a: 1 } }, ["x"]]) {
    const r = await call(env, "/api/move", { kid: good.kid, data });
    assert.equal(r.status, 400, JSON.stringify(data)); assert.ok(r.body.error);
  }
  assert.equal((await call(env, "/api/move", { kid: good.kid })).status, 400);
  const big = await call(env, "/api/move", { kid: good.kid, data: { "grammar:v1": "x".repeat(MOVE_MAX_BYTES + 1) } });
  assert.equal(big.status, 400); assert.match(big.body.error, /too much/);
  const ok = await call(env, "/api/move", { kid: good.kid, data: { "grammar:v1": "x".repeat(MOVE_MAX_BYTES - 100) } });
  assert.equal(ok.status, 200);
  assert.equal([...env.CODES.m.keys()].filter((k) => k.startsWith("move:")).length, 1); // nothing stored for the refused ones
});

test("codes use 6 unambiguous letters", () => {
  assert.ok(!/[IOL01]/.test(ALPHABET)); assert.equal(new Set(ALPHABET).size, ALPHABET.length);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) { const c = newMoveCode(); assert.match(c, /^[A-HJKMNP-Z]{6}$/); for (const ch of c) seen.add(ch); }
  assert.equal(seen.size, ALPHABET.length);
});

test("the kid's details are tidied (name length, bad color, bad grade)", async () => {
  const env = { CODES: fakeKV() };
  const made = await call(env, "/api/move", { kid: { name: "  " + "M".repeat(40), face: "🦄", color: "red", grade: "9" }, data: {} });
  const got = await call(env, `/api/move/${made.body.code}`);
  assert.equal(got.body.kid.name.length, 20); assert.equal(got.body.kid.color, ""); assert.equal(got.body.kid.grade, "");
});

test("rate limit: more than 10 creates or 20 lookups in 10 minutes from one address → 429", async () => {
  const env = { CODES: fakeKV() };
  for (let i = 0; i < 10; i++) assert.equal((await call(env, "/api/move", good)).status, 200);
  assert.equal((await call(env, "/api/move", good)).status, 429);
  assert.equal((await call(env, "/api/move", good, "2.2.2.2")).status, 200); // someone else is fine
  const counter = env.CODES.puts.filter(([k]) => k === "movehit:1.1.1.1");
  assert.deepEqual(counter[0][1], { expirationTtl: 600 });
  for (let i = 0; i < 20; i++) assert.equal((await call(env, "/api/move/ABCDEF", null, "3.3.3.3")).status, 404);
  assert.equal((await call(env, "/api/move/ABCDEF", null, "3.3.3.3")).status, 429);
});

test("a broken % in the code is a kind 400, not a 500", async () => {
  const env = { CODES: fakeKV() };
  assert.equal((await call(env, "/api/move/%E0%A4%A")).status, 400);
});
