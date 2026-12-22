// The season card on the home page opens its own season's lessons as a course in Watch & Sing, never the Watch home
// (Shalone, Dec 21, 2026). Watch & Sing builds the course from the same list (season.js seasonLessons).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { seasonCard } from "../public/js/xmas-home.js";
import { seasonLessons, easter } from "../public/js/season.js";

const lib = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url), "utf8"));
const iso = (t) => new Date(t).toISOString().slice(0, 10);

test("each season's card names its own course, and Advent and Ordinary Time have none", () => {
  const e = easter(2027);
  const day = (n) => iso(e + n * 86400000);
  assert.equal(seasonCard("2026-12-20").course, "christmas-coming");
  assert.equal(seasonCard("2026-12-28").course, "christmas");
  assert.equal(seasonCard(day(-30)).course, "lent");
  assert.equal(seasonCard(day(-3)).course, "holyweek");
  assert.equal(seasonCard(day(10)).course, "easter");
  assert.equal(seasonCard("2026-12-05"), null, "Advent has the Jesse Tree card");
  assert.equal(seasonCard("2026-08-01"), null);
});

test("the Christmas course has the season's lessons, its story order first", () => {
  const ids = seasonLessons(lib.lessons, "christmas");
  assert.ok(ids.length >= 8);
  assert.equal(ids[0], "what-is-christmas-3d");
  assert.deepEqual(seasonLessons(lib.lessons, "ordinary"), []);
  assert.deepEqual(seasonLessons([{ id: "x", title: "Easter morning", hidden: true }], "easter"), [], "hidden lessons stay out");
});
