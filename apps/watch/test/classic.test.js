import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isClassic, isClassicCourse, seasonMix, split } from "../public/js/classic.js";
import { search } from "../public/js/search.js";
import { backTarget } from "../public/js/nav.js";

const N = (id, title = id) => ({ id, title, lesson3d: `${id}.json` }), O = (id, title = id) => ({ id, title, video: `${id}.mp4` });
const lib = { lessons: [O("a"), O("b"), N("c"), N("d"), O("e")], courses: [{ id: "old", title: "Old", items: ["a", "b", "c"] }, { id: "new", title: "New", items: ["c", "d"] }] };

test("an old video is a classic, a 3D lesson isn't, and the library can say otherwise", () => {
  assert.equal(isClassic(O("a")), true); assert.equal(isClassic(N("a")), false);
  assert.equal(isClassic({ ...O("a"), classic: false }), false); assert.equal(isClassic(undefined), false);
});
test("a course is a classic when most of its lessons are", () => {
  assert.equal(isClassicCourse(lib.courses[0], lib.lessons), true); assert.equal(isClassicCourse(lib.courses[1], lib.lessons), false);
  assert.equal(isClassicCourse({ items: [] }, lib.lessons), false);
});
test("every lesson and course is in exactly one place", () => {
  const s = split(lib);
  assert.deepEqual(s.lessons.map((l) => l.id), ["c", "d"]); assert.deepEqual(s.courses.map((c) => c.id), ["new"]);
  assert.deepEqual(s.classic.courses.map((c) => c.id), ["old"]); assert.deepEqual(s.classic.loose.map((l) => l.id), ["e"]);
});
test("the real library: no old video is lost", () => {
  const real = JSON.parse(readFileSync(new URL("../public/data/library.json", import.meta.url))), s = split(real);
  assert.equal(s.lessons.length + s.classic.lessons.length, real.lessons.length);
  const shown = new Set([...s.classic.courses.flatMap((c) => c.items), ...s.classic.loose.map((l) => l.id)]);
  for (const l of s.classic.lessons) assert.ok(shown.has(l.id), l.id);
});
test("a season shows its classics after the new ones, until it has enough new ones", () => {
  assert.deepEqual(seasonMix(lib.lessons, 3).map((l) => l.id), ["c", "d", "a", "b", "e"]);
  assert.deepEqual(seasonMix(lib.lessons, 2).map((l) => l.id), ["c", "d"]);
  assert.deepEqual(seasonMix([O("a")]).map((l) => l.id), ["a"]);
});
test("search: the new lesson comes first, and the classic is still found", () => {
  const two = { lessons: [N("n", "What Are Angels?"), O("o", "What are Angels")], courses: [] };
  assert.deepEqual(search(two, "angels").map((r) => r.item.id), ["n", "o"]);
  const group = { ...two, courses: [{ id: "g", title: "Angels", items: ["o"] }] };
  assert.equal(search(group, "angels")[0].item.id, "n");   // even before a classic course with exactly that name
  assert.deepEqual(search({ lessons: [O("o", "What are Seraphim")] }, "seraphim").map((r) => r.item.id), ["o"]);
});
test("the back pill goes back to Classic Videos", () => {
  assert.deepEqual(backTarget({ from: "#/classic" }), { href: "#/classic", label: "← Classic Videos" });
});
