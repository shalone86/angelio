// Settings → Voice: one pick, Ashley or Shalone.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const box = {};
globalThis.window = {};
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); } };
const { reader, READERS } = await import("../public/js/tts.js"), { setSetting } = await import("../public/js/store.js");

test("Ashley until somebody picks; the home page's pick counts; the pick in Settings wins", () => {
  assert.deepEqual(Object.values(READERS).map((r) => r.name), ["Ashley", "Shalone"]);
  assert.equal(reader(), "f");
  box["angelio:voice"] = "m"; assert.equal(reader(), "m");
  setSetting("reader", "f"); assert.equal(reader(), "f");
  box["angelio:voice"] = "robot"; setSetting("reader", "m"); assert.equal(reader(), "m");
  setSetting("reader", ""); assert.equal(reader(), "f");
});
test("no Mom or Dad, and no old voice choices, on Articulate's pages", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(!/Mom’s|Dad’s|ttsSource|serverVoice/.test(app));
});
