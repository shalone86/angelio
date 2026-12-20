import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadOnce } from "../public/js/load-once.js";

test("loadOnce shares one load, and forgets a failed one so the next try loads again", async () => {
  let calls = 0, fail = true;
  const load = loadOnce(async () => { calls++; if (fail) throw new Error("flaky"); return "ok"; });
  await assert.rejects(load(), /flaky/);
  fail = false;
  assert.equal(await load(), "ok");
  assert.equal(await load(), "ok");
  assert.equal(calls, 2); // one failed, one good, then shared
});

test("skill search uses it", () => {
  assert.match(fs.readFileSync("public/js/skill-search-ui.js", "utf8"), /loadOnce\(/);
});
