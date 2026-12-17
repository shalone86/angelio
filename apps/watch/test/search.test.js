import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fold, search, resultLine } from "../public/js/search.js";

const LIB = {
  courses: [{ id: "advent", title: "Advent", emoji: "🕯️", items: ["wait"] }],
  albums: [{ id: "moran", title: "Songs of Joy", emoji: "🎵", items: ["joy"] }],
  lessons: [
    { id: "wait", title: "Why We Wait", tags: ["catholic-kids-video-lessons"] },
    { id: "mary", title: "Mary's Yes", tags: ["prayer"] },
    { id: "broken" }, // no title: skipped, never breaks the page
  ],
  songs: [{ id: "joy", title: "Joy to the World", tags: ["songs-by-anthony-moran"], credits: { sung: ["Kylie Keegan"] } }],
};
const ids = (q) => search(LIB, q).map((r) => r.item.id);

test("fold drops case, accents and punctuation", () => {
  assert.equal(fold("Mary's Sóng!"), "marys song");
});
test("finds by title, a word start, and in any order", () => {
  assert.deepEqual(ids("joy"), ["joy", "moran"]); // the song starts with it, so it comes first
  assert.deepEqual(ids("wor jo"), ["joy"]);
  assert.deepEqual(ids("marys"), ["mary"]);
  assert.deepEqual(ids("Mary’s"), ["mary"]);
});
test("a lesson matches its course, a song its album, tags and singer", () => {
  assert.deepEqual(ids("advent"), ["advent", "wait"]);
  assert.deepEqual(ids("moran"), ["joy"]);
  assert.deepEqual(ids("kylie"), ["joy"]);
  assert.deepEqual(ids("prayer"), ["mary"]);
});
test("catch-all tag words don't match everything", () => {
  assert.deepEqual(ids("catholic"), []);
  assert.deepEqual(ids("kids"), []);
});
test("empty or unknown words find nothing", () => {
  assert.deepEqual(ids("   "), []);
  assert.deepEqual(ids("zebra"), []);
  assert.deepEqual(search({}, "joy"), []);
});
test("result line", () => {
  assert.equal(resultLine(0), "Nothing found. Try another word.");
  assert.equal(resultLine(1), "I found 1.");
  assert.equal(resultLine(5), "I found 5.");
});
test("the real library: a few searches find what a child would expect", () => {
  const lib = JSON.parse(readFileSync(new URL("../public/data/library.json", import.meta.url)));
  for (const item of [...lib.lessons, ...lib.songs].slice(0, 30)) {
    assert.ok(search(lib, item.title).some((r) => r.item.id === item.id), item.title);
  }
});
