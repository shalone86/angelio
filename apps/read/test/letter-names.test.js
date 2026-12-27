// A letter's name is Mom's or Dad's own recording, with the host saying the words around it (never a computer voice once they recorded it).
import test from "node:test";
import assert from "node:assert/strict";
import { setLineIndex } from "../public/js/kit/tts.js";
import { hostPieces, letterParts } from "../public/js/host-voice.js";
import { HOSTS } from "../public/js/things.js";

const show = (s) => letterParts(s)?.map((p) => p.text ?? `<${p.letters.join("")}>`).join(" ") ?? null;

test("a line about a letter's name splits around the letter; any other line stays whole", () => {
  assert.equal(show("Big A, little a."), "Big <a> little <a>");
  assert.equal(show("b is a consonant!"), "<b> is a consonant");
  assert.equal(show("a is a vowel!"), "<a> is a vowel");
  assert.equal(show("C, h says"), "<ch> says");
  assert.equal(show("They are called vowels: a, e, i, o, u."), "They are called vowels: <aeiou>");
  for (const s of ["Change the y to i.", "Great job!", "I says hello to a dog.", "A cat is big."]) assert.equal(show(s), null, s);
});

test("a recorded letter name is used only when every letter in the line has one", () => {
  const who = Object.values(HOSTS).find((h) => hostPieces(h, "says"));
  if (!who) return; // Read's hosts aren't recorded yet
  setLineIndex({ f: { "name-l": 1 }, m: {} });
  assert.ok(!hostPieces(who, "L, y says")?.some((p) => /name-/.test(p.clip ?? "")), "y is missing, so the host says the whole line");
  setLineIndex({ f: { "name-l": 1, "name-y": 2 }, m: {} });
  const clips = hostPieces(who, "L, y says").filter((p) => p.clip);
  assert.deepEqual(clips.map((p) => /id=(name-\w)/.exec(p.clip)?.[1] ?? "host"), ["name-l", "name-y", "host"]);
  setLineIndex(null);
});
