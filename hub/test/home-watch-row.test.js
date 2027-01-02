// The home page's Watch & Sing row (js/day-picks.js lessonsOfTheDay).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lessonsOfTheDay, isClassic, TOPICS } from "../public/js/day-picks.js";
import { seasonOn, matchesSeason, seasonsOf, holyDayOn } from "../public/js/season.js";
import * as watch from "../../apps/watch/public/js/classic.js";

const LIB = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url)));
const lessons = LIB.lessons.filter((l) => !l.hidden);
const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i, 12)).toISOString().slice(0, 10));

test("every day: six different new lessons, one a topic, none from another season", () => {
  for (const day of days) {
    const row = lessonsOfTheDay(lessons, LIB.courses, day), se = seasonOn(day), holy = holyDayOn(lessons, day), from = row.map((l) => l.from);
    assert.equal(new Set(row.map((l) => l.id)).size, 6, day);
    assert.equal(new Set(from).size, 6, `${day} ${from}`);
    assert.ok(from.includes("Saints") && from.includes("History"), day);
    if (holy) { assert.equal(row[0].id, holy.lesson.id, day); assert.equal(from[0], holy.label); row.shift(); }
    else if (se.id !== "ordinary") assert.equal(from[0], se.label, day);
    for (const l of row) {
      assert.ok(!isClassic(l), `${day} ${l.id}`);
      if (se.id !== "ordinary") assert.ok(matchesSeason(l, se.id) || !seasonsOf(l).length, `${day} ${l.id}`);
      assert.ok(!/halloween/i.test(l.title) || day.slice(5, 7) === "10", day);
    }
  }
});
test("the row changes from day to day", () => {
  const ids = (d) => lessonsOfTheDay(lessons, LIB.courses, d).map((l) => l.id);
  const next = ids("2027-07-07"); assert.ok(ids("2027-07-06").every((id) => !next.includes(id)));
});
test("over a year every new lesson of these topics that isn't tied to a season gets its turn", () => {
  const seen = new Set(days.flatMap((d) => lessonsOfTheDay(lessons, LIB.courses, d).map((l) => l.id)));
  const listed = new Set(LIB.courses.filter((c) => TOPICS.some((t) => t.has(c))).flatMap((c) => c.items));
  assert.deepEqual(lessons.filter((l) => listed.has(l.id) && !isClassic(l) && !seasonsOf(l).length && !/halloween/i.test(l.title) && !seen.has(l.id)).map((l) => l.id), []);
});
test("a classic here is a classic in Watch & Sing", () => {
  for (const l of [...LIB.lessons, { classic: true, lesson3d: "x" }, { classic: false }]) assert.equal(isClassic(l), watch.isClassic(l));
});
