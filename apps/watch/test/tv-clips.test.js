import test from "node:test";
import assert from "node:assert/strict";
import { shuffle, skipTo } from "../public/js/tv/clips.js";

test("the answers are shuffled, True and False stay put", () => {
  const c = ["a", "b", "c"].map((text) => ({ text })), seen = new Set(Array.from({ length: 200 }, () => shuffle(c).join()));
  assert.equal(seen.size, 6);
  assert.deepEqual(shuffle([{ text: "True" }, { text: "False" }], () => 0), [0, 1]);
});

test("left and right move 10 seconds and never past a question", () => {
  const ask = { askAt: 30 };
  assert.equal(skipTo(5, 10, 40, ask), 15); assert.equal(skipTo(25, 10, 40, ask), 30); assert.equal(skipTo(33, 10, 40, ask), 33);
  assert.equal(skipTo(4, -10, 40, ask), 0); assert.equal(skipTo(35, 10, 40, null), 39);
});
