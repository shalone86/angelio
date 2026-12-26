// The home page's Watch & Sing row (js/day-picks.js lessonsOfTheDay).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lessonsOfTheDay, isClassic } from "../public/js/day-picks.js";
import { seasonOn, matchesSeason, seasonsOf } from "../public/js/season.js";
import * as watch from "../../apps/watch/public/js/classic.js";

const LIB = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url)));
const lessons = LIB.lessons.filter((l) => !l.hidden);
const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i, 12)).toISOString().slice(0, 10));

test("every day: six different new lessons, none from another season", () => {
  for (const day of days) {
    const row = lessonsOfTheDay(lessons, LIB.courses, 6, day), se = seasonOn(day).id;
    assert.equal(new Set(row.map((l) => l.id)).size, 6, day);
    for (const l of row) {
      assert.ok(!isClassic(l), `${day} ${l.id}`);
      if (se !== "ordinary") assert.ok(matchesSeason(l, se) || !seasonsOf(l).length, `${day} ${l.id}`);
    }
  }
});
test("the row changes from day to day, and shows several courses", () => {
  const key = (d) => lessonsOfTheDay(lessons, LIB.courses, 6, d).map((l) => l.id).join();
  assert.notEqual(key("2027-07-06"), key("2027-07-07"));
  assert.ok(new Set(lessonsOfTheDay(lessons, LIB.courses, 6, "2027-07-06").map((l) => l.from)).size >= 5);
});
test("over a year every new lesson that isn't tied to a season gets its turn", () => {
  const seen = new Set(days.flatMap((d) => lessonsOfTheDay(lessons, LIB.courses, 6, d).map((l) => l.id)));
  assert.deepEqual(lessons.filter((l) => !isClassic(l) && !seasonsOf(l).length && !/halloween/i.test(l.title) && !seen.has(l.id)).map((l) => l.id), []);
});
test("Halloween only in October", () => {
  const has = (d) => lessonsOfTheDay(lessons, LIB.courses, 200, d).some((l) => /halloween/i.test(l.title));
  assert.ok(has("2027-10-20")); assert.ok(!has("2026-12-26")); assert.ok(!has("2027-07-06"));
});
test("a classic here is a classic in Watch & Sing", () => {
  for (const l of [...LIB.lessons, { classic: true, lesson3d: "x" }, { classic: false }]) assert.equal(isClassic(l), watch.isClassic(l));
});
