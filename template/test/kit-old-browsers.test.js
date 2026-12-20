// Old-browser safety (Safari < 16.4 can't parse a regex lookbehind: one such line leaves every app blank) and the kit fixes of the bug sweep.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { splitSentences } from "../public/js/kit/tts.js";
import { mergeEntry, canon } from "../public/js/kit/sync-merge.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const jsIn = (dir, skip = () => false) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules" && !skip(p)) out.push(...jsIn(p, skip)); } else if (e.name.endsWith(".js")) out.push(p);
  }
  return out;
};

test("no regex lookbehind in the kit, the apps' own scripts, the hub's scripts and games", () => {
  const files = [...jsIn(path.join(root, "kit")), ...jsIn(path.join(root, "hub/public/js")), ...jsIn(path.join(root, "hub/public/games"))];
  for (const a of fs.readdirSync(path.join(root, "apps"))) files.push(...jsIn(path.join(root, "apps", a, "public/js"), (p) => p.endsWith(`${path.sep}js${path.sep}kit`)));
  const bad = files.filter((f) => !/apps[\\/]usher[\\/]public[\\/]js[\\/](nave|church-kit)\.js$/.test(f) && /\(\?<[=!]/.test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(bad.map((f) => path.relative(root, f)), []);
});

test("the kit uses no Array.prototype.at (Safari < 15.4)", () => {
  const bad = jsIn(path.join(root, "kit")).filter((f) => /\.at\(-/.test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(bad.map((f) => path.relative(root, f)), []);
});

test("splitSentences gives exactly the pieces the old lookbehind split gave", () => {
  const old = (t) => String(t).split(/(?<=[.!?])\s+/);
  for (const t of ["Hi! How are you? Fine.", "3.5 apples", "Great job! ", " leading space. Next", "no punctuation", "Wait... what?", "", "a.  b?\n\nc!", "Stop.Go. Now", "?! ok", "end. ", "tab.\tafter"])
    assert.deepEqual(splitSentences(t), old(t), JSON.stringify(t));
});

test("sync: an earned unlock never re-locks, stats keep the higher count, either way round", () => {
  const older = { settings: { lastLesson: "x0", unlocks: { stats: { dishes: 120 }, earned: { chef: 1000 }, equipped: { hat: "chef", pet: "cat" } } } };
  const newer = { settings: { lastLesson: "x1", unlocks: { stats: { dishes: 3 }, earned: {}, equipped: { hat: "plain" } } } };
  const e = (t, o) => ({ v: JSON.stringify(o), t });
  const ab = mergeEntry("kitchen:v1", e(10, older), e(20, newer)), ba = mergeEntry("kitchen:v1", e(20, newer), e(10, older));
  assert.deepEqual(ab, ba);
  const s = JSON.parse(ab.v).settings;
  assert.equal(s.lastLesson, "x1");
  assert.equal(s.unlocks.stats.dishes, 120);
  assert.equal(s.unlocks.earned.chef, 1000);
  assert.deepEqual(s.unlocks.equipped, { hat: "plain", pet: "cat" });
  assert.equal(ab.v, canon(JSON.parse(ab.v))); // canonical
  const tie1 = mergeEntry("kitchen:v1", e(5, older), e(5, newer)), tie2 = mergeEntry("kitchen:v1", e(5, newer), e(5, older));
  assert.deepEqual(tie1, tie2);
  assert.equal(JSON.parse(tie1.v).settings.unlocks.earned.chef, 1000);
});

test("api health: a failure is retried after 30 s, a success stays cached", async () => {
  const { health, HEALTH_RETRY_MS } = await import("../public/js/kit/api.js");
  const realFetch = globalThis.fetch, realNow = Date.now;
  let calls = 0, ok = false, clock = 1e12;
  globalThis.fetch = async () => { calls++; if (!ok) throw new Error("offline"); return { ok: true, json: async () => ({ tts: true }) }; };
  Date.now = () => clock;
  try {
    assert.equal((await health()).tts, false); assert.equal(calls, 1);
    ok = true; clock += HEALTH_RETRY_MS - 1;
    assert.equal((await health()).tts, false); assert.equal(calls, 1);
    clock += 2;
    assert.equal((await health()).tts, true); assert.equal(calls, 2);
    clock += 10 * HEALTH_RETRY_MS;
    assert.equal((await health()).tts, true); assert.equal(calls, 2);
  } finally { globalThis.fetch = realFetch; Date.now = realNow; }
});
