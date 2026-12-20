// Blind spots (Dec 2026): a card says what a term means before the questions use it. docs/wip/learning-gaps/blind-spots.md
import { test } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, levelById } from "../public/js/writing.js";

const both = (id, re, what) => { const l = levelById(id); assert.ok(l, id); assert.match(l.teach, re, `${id} card shows ${what}`); };
const said = (id, re, what) => assert.match(levelById(id).say, re, `${id} card says ${what}`);

test("Complete Sentence? connects naming part / action part to who-or-what / what happened, before Build and Finish use them", () => {
  both("g1-complete", /who or what<\/b>.*naming part<\/b>.*what happened is the <b>action part/, "naming and action part");
  said("g1-complete", /naming part.*action part/, "naming and action part");
  const ids = LEVELS.map((l) => l.id);
  for (const later of ["g1-build", "g1-finish"]) assert.ok(ids.indexOf("g1-complete") < ids.indexOf(later), later);
});

test("Stretch the Sentence explains run-on and fragment on its card, shown and spoken", () => {
  both("g2-expand", /run-on<\/b> is two sentences squished together/, "run-on");
  both("g2-expand", /fragment<\/b> is a sentence with a part missing/, "fragment");
  said("g2-expand", /run-on, which is two sentences squished together.*fragment, which is a sentence with a part missing/, "both");
});

test("Be the Editor lists fragment, run-on, comma splice, and says what the subject is", () => {
  both("g4-revise", /fragment<\/b> is missing a part, like the <b>subject<\/b> \(who or what\)/, "fragment and subject");
  both("g4-revise", /run-on<\/b> squishes two sentences together/, "run-on");
  both("g4-revise", /comma splice<\/b> joins two sentences with only a comma/, "comma splice");
  said("g4-revise", /comma splice joins two sentences with only a comma/, "comma splice");
});

test("Fix & Type says what a comma and an apostrophe do", () => {
  both("g2-fix-type", /comma<\/b> goes between items in a list.*apostrophe<\/b> takes the place of missing letters/, "comma and apostrophe");
  said("g2-fix-type", /comma goes between the items in a list.*apostrophe takes the place of missing letters/, "comma and apostrophe");
});

test("Let Them Talk says who the narrator is", () => {
  both("g5-dialogue", /narrator<\/b> is the voice telling the story/, "narrator");
  said("g5-dialogue", /narrator is the voice telling the story/, "narrator");
});

test("every term the hints use is on the level's card", () => {
  for (const [id, terms] of [["g2-expand", ["run-on", "fragment"]], ["g4-revise", ["run-on", "comma splice", "fragment"]], ["g1-complete", ["naming part", "action part"]]]) {
    const l = levelById(id), items = JSON.stringify(l.items).toLowerCase();
    for (const t of terms) if (items.includes(t)) assert.ok(l.teach.toLowerCase().includes(t), `${id}: "${t}" is on the card`);
  }
});
