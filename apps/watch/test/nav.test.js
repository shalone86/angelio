import { test } from "node:test";
import assert from "node:assert/strict";
import { backTarget, lengthLabel } from "../public/js/nav.js";

test("back goes to the course a lesson came from", () => {
  assert.deepEqual(backTarget({ course: { id: "advent", title: "Advent" }, from: "#/all/songs" }), { href: "#/course/advent", label: "← Advent" });
});
test("back goes to the list or person it was opened from, else home", () => {
  assert.deepEqual(backTarget({ from: "#/all/songs" }), { href: "#/all/songs", label: "← All songs" });
  assert.deepEqual(backTarget({ from: "#/person/shalone-cason" }), { href: "#/person/shalone-cason", label: "← Back" });
  assert.deepEqual(backTarget({ from: "#/" }), { href: "#/", label: "← Back" });
  assert.deepEqual(backTarget({}), { href: "#/", label: "← Back" });
});
test("an album song opened from nowhere known goes to all albums, but from home goes home", () => {
  assert.equal(backTarget({ album: { id: "a" }, from: "" }).href, "#/all/albums");
  assert.equal(backTarget({ album: { id: "a" }, from: "#/" }).href, "#/");
});
test("length label", () => {
  assert.equal(lengthLabel("Song", 97), "Song · 2 min");
  assert.equal(lengthLabel("Song", 40), "Song · 40 sec");
  assert.equal(lengthLabel("Lesson", NaN), "Lesson");
});
