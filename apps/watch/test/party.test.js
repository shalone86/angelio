// The course parties: open only when every lesson has been watched, and stay open after that (public/js/party.js).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GROW, PARTIES, partyStars, partyFile, partyFor, partyPicture, leftLine, sawIt } from "../public/js/party.js";

const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public");
const course = { id: "pray", items: ["a", "b", "c"] };
const by = (...ids) => ({ watched: (id) => ids.includes(id) });

test("a party opens only when every lesson of the course has been watched, in any order", () => {
  assert.deepEqual(partyFor(course, by()).left, ["a", "b", "c"]);
  assert.equal(partyFor(course, by("a", "c")).open, false);
  assert.deepEqual(partyFor(course, by("c", "a")).left, ["b"]);
  assert.equal(partyFor(course, by("c", "a", "b")).open, true);
});

test("a party once opened stays open when the course gets a new lesson", () => {
  const more = { ...course, items: [...course.items, "d"] };
  assert.equal(partyFor(more, by("a", "b", "c")).open, false);
  assert.equal(partyFor(more, { ...by("a", "b", "c"), been: true }).open, true);
});

test("a party whose last lesson isn't out yet waits for it", () => {
  const n = PARTIES["middle-ages"].lessons, items = Array.from({ length: n }, (_, i) => `m${i}`);
  assert.equal(partyFor({ id: "middle-ages", items: items.slice(1) }, { watched: () => true }), null);
  assert.equal(partyFor({ id: "middle-ages", items }, { watched: () => true }).open, true);
});

test("the party grows with the stars on every lesson, and never gets smaller", () => {
  const all = by("a", "b", "c"), with_ = (s, best) => partyFor(course, { ...all, stars: (id) => s[id] ?? 0, best }).stars;
  assert.equal(with_({}), 1); assert.equal(with_({ a: 3, b: 3 }), 1); assert.equal(with_({ a: 3, b: 2, c: 2 }), 2); assert.equal(with_({ a: 3, b: 3, c: 3 }), 3);
  assert.equal(with_({ a: 1 }, 3), 3); assert.equal(with_({}, "junk"), 1);
  const more = { ...course, items: [...course.items, "d"] }; assert.equal(partyStars(more, { ...all, stars: () => 3 }), 3, "a new lesson, not watched yet, takes nothing away");
  for (const n of [1, 2, 3]) assert.ok(GROW[n]);
});

test("no party for a course that has none, or has no lessons", () => {
  assert.equal(partyFor({ id: "advent", items: ["a"] }, by("a")), null);
  assert.equal(partyFor({ id: "constructor", items: ["a"] }, by("a")), null);
  assert.equal(partyFor({ id: "pray", items: [] }, by()), null);
  assert.equal(partyFor(undefined, by()), null);
});

test("skipping to the end isn't watching; an older lesson page that doesn't say counts", () => {
  assert.equal(sawIt(0.1), false); assert.equal(sawIt(0.79), false); assert.equal(sawIt(0.95), true); assert.equal(sawIt(undefined), true);
  assert.equal(leftLine(1), "Just 1 more lesson to watch!"); assert.equal(leftLine(3), "3 more lessons to watch.");
});

test("every party has its file and picture here, and its sticker is in no app's sticker pool", async () => {
  const ui = fs.readFileSync(path.join(PUB, "js/kit/ui.js"), "utf8"), world = fs.readFileSync(path.join(PUB, "../../../hub/public/stickers/world.js"), "utf8");
  for (const [id, p] of Object.entries(PARTIES)) {
    const b = JSON.parse(fs.readFileSync(path.join(PUB, partyFile(id)), "utf8"));
    assert.equal(b.lesson.kind, "party"); assert.ok(b.kits.includes("party")); assert.ok(b.lesson.sections.at(-1).loop);
    assert.ok(fs.statSync(path.join(PUB, partyPicture(id))).size > 20000);
    const slug = p.sticker.replace("vox:", "");
    assert.ok(!ui.includes(`"${slug}"`), "won only at the party"); assert.ok(world.includes(`"${slug}"`), "the Sticker World knows it");
    assert.ok(fs.existsSync(path.join(PUB, `../../../hub/public/stickers/vox/${slug}.svg`)));
  }
});
