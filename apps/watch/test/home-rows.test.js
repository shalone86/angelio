import test from "node:test";
import assert from "node:assert/strict";
import { HOME_ROWS, mixCourses, oneRow, showSeasonBox } from "../public/js/home-rows.js";

const ids = (l) => l.map((x) => x.id), of = (...l) => l.map((id) => ({ id }));

test("the rows that play on one tap come before the ones you click into", () => {
  const at = (k) => HOME_ROWS.indexOf(k);
  for (const play of ["lessons", "saints", "history", "songs"]) for (const open of ["courses", "albums", "classic"]) assert.ok(at(play) >= 0 && at(play) < at(open), `${play} before ${open}`);
  assert.ok(!HOME_ROWS.includes("hymns"), "the hymns are on angelio.org/sing/ (his ask, Jan 1, 2027)");
});

test("the Lessons row has every lesson once, the courses taking turns", () => {
  const lessons = of("c3", "c2", "c1", "p2", "p1", "loose");
  const mixed = mixCourses(lessons, [{ id: "c", items: ["c1", "c2", "c3"] }, { id: "p", items: ["p1", "p2"] }]);
  assert.deepEqual(ids(mixed), ["c3", "p2", "loose", "c2", "p1", "c1"]);
  assert.deepEqual(ids(mixed).sort(), ids(lessons).sort());
  assert.deepEqual(mixCourses([], []), []);
});

test("Advent and the Christmas lessons share one row, nothing twice", () => {
  assert.deepEqual(ids(oneRow(of("jesse", "nicholas", "christmas"), of("christmas", "vigil"))), ["jesse", "christmas", "nicholas", "vigil"]);
  assert.deepEqual(ids(oneRow(of("lent"), []), ), ["lent"]);
});

test("the Advent box comes down as December 24 begins; the Christmas box goes up on the 25th", () => {
  assert.equal(showSeasonBox("advent", new Date(2026, 11, 23, 23, 59)), true);
  assert.equal(showSeasonBox("advent", new Date(2026, 11, 24, 0, 0)), false);
  assert.deepEqual([["advent", "2026-12-23"], ["advent", "2026-12-24"], ["christmas", "2026-12-25"], ["ordinary", "2026-07-01"]].map((a) => showSeasonBox(...a)), [true, false, true, false]);
});
