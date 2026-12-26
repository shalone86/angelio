import test from "node:test";
import assert from "node:assert/strict";
import { historyGroups, historyIds, inYearOrder, learningOrder, lessonGroups } from "../public/js/history.js";

const c = (id, ...items) => ({ id, title: id, items }), L = (...ids) => ids.map((id) => ({ id }));
const lib = { courses: [c("middle-ages", "m1"), c("believe", "b1", "b2"), c("lent-easter", "l1"), c("something-new", "n1"), c("celebrate", "s1", "b2"), c("early-church", "e2", "e1")], lessons: L("e1", "e2", "m1", "b2", "s1", "b1", "l1", "n1", "loose") };
const ids = (groups) => groups.map((g) => [g.course?.id ?? null, g.lessons.map((l) => l.id)]);

test("the courses come in the catechism's order, then the seasons, then a new one, then history oldest first", () =>
  assert.deepEqual(learningOrder(lib.courses).map((x) => x.id), ["believe", "celebrate", "lent-easter", "something-new", "early-church", "middle-ages"]));

test("History has its lessons in the courses' own order, and only a course that has one", () => {
  assert.deepEqual(ids(historyGroups(lib)), [["early-church", ["e2", "e1"]], ["middle-ages", ["m1"]]]);
  assert.deepEqual([...historyIds(lib)], ["e2", "e1", "m1"]);
  assert.deepEqual(historyGroups({}), []);
});

test("all the lessons: every one once, lesson by lesson, the ones in no course last", () => {
  const past = historyIds(lib);
  assert.deepEqual(ids(lessonGroups(lib.lessons.filter((l) => !past.has(l.id)), lib.courses)), [["believe", ["b1", "b2"]], ["celebrate", ["s1"]], ["lent-easter", ["l1"]], ["something-new", ["n1"]], [null, ["loose"]]]);
});

test("the season courses go through the year; a lesson nobody placed stays, at the end", () => {
  const out = inYearOrder({ courses: [c("lent-easter", "new-one", "what-is-easter-3d", "what-is-ash-wednesday-3d"), c("believe", "z", "a")] });
  assert.deepEqual(out.courses.map((x) => x.items), [["what-is-ash-wednesday-3d", "what-is-easter-3d", "new-one"], ["z", "a"]]);
});
