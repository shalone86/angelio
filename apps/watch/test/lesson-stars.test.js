// His rule: just watching a lesson never gives 3 stars; passing its quiz gives 2.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lessonStars } from "../public/js/today.js";
test("just watching: 2 stars for passing the quiz, 1 without it, never 3", () => {
  const w = (total, right) => lessonStars({ mode: "watch", total, right });
  assert.equal(w(3, 3), 2); assert.equal(w(3, 2), 2); assert.equal(w(3, 1), 1); assert.equal(w(3, 0), 1);
  assert.equal(w(0, 0), 1, "the quiz skipped");
});
test("playing along keeps its 3, 2 or 1", () => {
  const p = (total, right) => lessonStars({ mode: "play", total, right });
  assert.equal(p(8, 8), 3); assert.equal(p(8, 5), 2); assert.equal(p(8, 4), 1);
  assert.equal(lessonStars({ total: 8, right: 8 }), 3, "a lesson page still open from before");
});
test("the lesson page says how it was watched", () => {
  for (const f of ["../public/js/lesson3d/player.js", "../../../workshop/three/player.js"]) assert.match(fs.readFileSync(new URL(f, import.meta.url), "utf8"), /three: "end", total: mine\.length, right, seen, mode \}/);
});
test("a song's star needs most of the song really played", async () => {
  const { heardPart, sawIt } = await import("../public/js/party.js");
  const media = (len, ...r) => ({ duration: len, played: { length: r.length, start: (i) => r[i][0], end: (i) => r[i][1] } });
  assert.ok(sawIt(heardPart(media(100, [0, 100])))); assert.ok(!sawIt(heardPart(media(100, [0, 5], [95, 100])))); assert.ok(!sawIt(heardPart(null)));
});
