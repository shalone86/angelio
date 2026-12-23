import test from "node:test";
import assert from "node:assert/strict";
import { groupTitle, isSaintsCourse, saintGroups, saintIds } from "../public/js/saints.js";

const lib = {
  lessons: [{ id: "john" }, { id: "andrew" }, { id: "mass" }],
  courses: [
    { id: "celebrate", title: "How We Celebrate", items: ["mass"] },
    { id: "saints-friends-of-jesus", title: "Saints: Friends of Jesus", items: ["andrew", "gone", "john"] },
    { id: "saints-brave-martyrs", title: "Saints: Brave Martyrs", items: [] },
    { id: "catholic-saints-for-boys", title: "Catholic Saints for Boys", items: ["mass"] },
  ],
};

test("the Saints section takes the story groups, in their order; empty groups and the old saints courses stay out", () => {
  const g = saintGroups(lib);
  assert.deepEqual(g.map((x) => x.course.id), ["saints-friends-of-jesus"]);
  assert.deepEqual(g[0].lessons.map((l) => l.id), ["andrew", "john"]);
  assert.equal(isSaintsCourse(lib.courses[3]), false);
  assert.deepEqual(saintGroups({}), []);
  assert.deepEqual([...saintIds(lib)], ["andrew", "john"]);
});

test("a group's title drops the word Saints where the page already says it", () => {
  assert.equal(groupTitle(lib.courses[1]), "Friends of Jesus");
  assert.equal(groupTitle(lib.courses[0]), "How We Celebrate");
});
