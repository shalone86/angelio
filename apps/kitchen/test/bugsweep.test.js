// Bug sweep: stage tags never "0:60", co-op bonus text uses the same points as scoring, renderer force-released.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STAGES } from "../public/js/stages.js";
import { newGame, sidePoints, streakCheer } from "../public/js/kitchen.js";
import { chefById } from "../public/js/chefs.js";

const rd = (f) => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
const tagOf = (len) => `${Math.floor(len / 60)}:${String(len % 60).padStart(2, "0")}`;

test("stage tags: 60 s prints 1:00 (formula in app.js matches), no mm:ss formatter can print :60", () => {
  assert.match(rd("app.js"), /`\$\{Math\.floor\(stg\.length \/ 60\)\}:\$\{String\(stg\.length % 60\)\.padStart\(2, "0"\)\}`/);
  assert.equal(tagOf(60), "1:00"); assert.equal(tagOf(30), "0:30"); assert.equal(tagOf(90), "1:30");
  for (const st of STAGES) if (!st.endless) assert.doesNotMatch(tagOf(st.length), /:60$/);
  assert.doesNotMatch(rd("app.js") + rd("coop-view.js"), /`0:\$\{String/);
});
test("co-op bonus text uses sidePoints (St. Anthony gets +25)", () => {
  const src = rd("coop-view.js");
  assert.doesNotMatch(src, /sideDrink\.pts/);
  assert.equal((src.match(/sidePoints\(/g) ?? []).length, 3);
  const sd = { pts: 20 };
  assert.equal(sidePoints(newGame({ stage: STAGES[0], chef: chefById("anthony"), seed: 1 }), sd), 45);
  assert.equal(sidePoints(newGame({ stage: STAGES[0], chef: chefById("sister"), seed: 1 }), sd), 20);
});
test("kitchen renderer is force-released on dispose", () => {
  assert.match(rd("scene.js"), /renderer\.dispose\(\);\s*\n\s*renderer\.forceContextLoss\?\.\(\);/);
});

test("the streak badge is a cheer, never a ×: it adds no points, so it must not promise any", () => {
  assert.equal(streakCheer(2), "");
  assert.equal(streakCheer(3), "🔥 3");
  assert.equal(streakCheer(7), "🔥 7");
  for (const f of ["app.js", "coop-view.js"]) assert.ok(!/data-combo[^\n]*×/.test(rd(f)), `${f}: no × on the streak badge`);
});
