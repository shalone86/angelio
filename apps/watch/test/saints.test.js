import test from "node:test";
import assert from "node:assert/strict";
import { SECTIONS, groupTitle, isSaintsCourse, saintGroups, saintIds, saintSection, saintSections } from "../public/js/saints.js";
import { PARTIES, partyFor } from "../public/js/party.js";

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

const full = {
  lessons: ["john", "andrew", "lucy", "brigid", "newest"].map((id) => ({ id })),
  courses: [
    { id: "saints-teachers-monks", title: "Saints: Teachers, Monks and Missionaries", items: ["brigid"] },
    { id: "saints-friends-of-jesus", title: "Saints: Friends of Jesus", items: ["john", "andrew"] },
    { id: "saints-brave-martyrs", title: "Saints: Brave Martyrs", items: ["lucy"] },
    { id: "saints-something-new", title: "Saints: Something New", items: ["newest"] },
  ],
};

test("the Saints page has its sections in order, each made of its story groups; a group with no section yet still shows", () => {
  assert.deepEqual(saintSections(full).map((s) => [s.id, s.items]), [
    ["saints-friends-and-martyrs", ["john", "andrew", "lucy"]], ["saints-teachers-and-knights", ["brigid"]], ["saints-something-new", ["newest"]]]);
  assert.deepEqual(saintSections({}), []);
  assert.equal(saintSections(full).flatMap((s) => s.items).length, saintIds(full).size, "every saint once");
});

test("an older link to a story group leads to its section, so both groups end at the same party", () => {
  assert.equal(saintSection(full, "saints-brave-martyrs").id, "saints-friends-and-martyrs");
  assert.equal(saintSection(full, "saints-friends-and-martyrs").title, "Friends and Martyrs");
  assert.equal(saintSection(full, "saints-nobody"), undefined);
});

test("the Friends and Martyrs party opens after the lessons of both groups", () => {
  const s = saintSection(full, "saints-friends-and-martyrs"), by = (...ids) => ({ watched: (id) => ids.includes(id) });
  assert.deepEqual(partyFor(s, by("john", "andrew")).left, ["lucy"]);
  assert.equal(partyFor(s, by("john", "andrew", "lucy")).open, true);
  assert.equal(partyFor(saintSection(full, "saints-teachers-monks"), by("brigid")), null, "no party before the section has its twelve lessons");
  for (const id of Object.keys(PARTIES).filter((id) => id.startsWith("saints-"))) assert.ok(SECTIONS.some((x) => x.id === id), id);
});
