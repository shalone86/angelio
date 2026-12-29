// Today's Challenge: the day's own dice are a function (it once got a plain number, and the game never started), the same all day.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { newGame, tick } from "../public/js/procession.js";
import { STAGES } from "../public/js/stages.js";
import { seeded } from "../public/js/decor-kit.js";

test("Today's Challenge starts, and two kids on the same day meet the same road", () => {
  assert.match(fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8"), /daily \? seeded\(`procession:\$\{dateKey\}`\)/);
  const road = (day) => { const g = newGame(STAGES[2], { rng: seeded(`procession:${day}`) }), seen = []; for (let i = 0; i < 1200; i++) { tick(g, 1 / 30); for (const o of g.obs) if (!seen.some((s) => s[0] === o.id)) seen.push([o.id, o.kind]); } return JSON.stringify(seen); };
  assert.ok(JSON.parse(road("2026-12-28")).length > 5);
  assert.equal(road("2026-12-28"), road("2026-12-28"));
  assert.notEqual(road("2026-12-28"), road("2026-12-29"));
});
