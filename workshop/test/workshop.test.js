// The workshop's own checks that need no packages (the repo-wide npm test runs them; the workshop's big video
// libraries are installed only on the Mac).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inLessonOrder, keepClassic, shelve, watchQuiz, watchLesson } from "../scripts/watch-lesson.mjs";
import { validateLibrary } from "../../hub/public/js/watch-content.js";

test("the .vox reader is the same as Angelio's (scripts/vox.mjs is a copy of hub/public/js/vox.js)", () => {
  const copy = fs.readFileSync(new URL("../scripts/vox.mjs", import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL("../../hub/public/js/vox.js", import.meta.url), "utf8"));
});

test("quiz questions become Watch & Sing questions", () => {
  assert.deepEqual(watchQuiz({ type: "truefalse", question: "Lent is 40 days.", answer: true, why: "It is." }, "x"),
    { type: "choice", q: "Lent is 40 days.", choices: ["True", "False"], answer: 0, why: "It is." });
  const b = watchQuiz({ type: "blank", question: "It began in ____.", accept: ["Antioch"], wrong: ["Rome", "Paris"], why: "Acts 11:26" }, "x");
  assert.equal(b.answer, "Antioch");
  assert.deepEqual([...b.words].sort(), ["Antioch", "Paris", "Rome"]);
  assert.throws(() => watchQuiz({ type: "blank", question: "It began in ____.", accept: ["Antioch"], why: "y" }, "x"), /wrong words/);
  assert.throws(() => watchQuiz({ type: "choice", question: "Q", options: ["a"], answer: 3, why: "y" }, "x"), /answer/);
});

test("a whole lesson goes into the Watch & Sing library and passes its rules", () => {
  const point = (heading, quiz) => ({ kind: "point", name: heading, heading, quote: { lead: "The Catechism says:", text: "God is love.", cite: "Catechism 221", source: "ccc" }, explanation: "So we love too.", quiz });
  const info = {
    lesson: { title: "Who Is God?", replaces: "who-is-god", sources: [{ id: "ccc", label: "Catechism", url: "https://www.vatican.va/archive/ENG0015/__P17.HTM" }] },
    segments: [{ kind: "intro", text: "Hello!" }], points: [],
  };
  info.points = [point("God is love", [{ type: "choice", question: "God is…", options: ["love", "far"], answer: 0, why: "CCC 221" }])];
  info.segments.push(...info.points, { kind: "outro", text: "Bye!" });
  const w = watchLesson(info, { video: "media/studio/2026/11/x.mp4", poster: "media/studio/2026/11/x.png" });
  assert.equal(w.id, "who-is-god");
  assert.deepEqual(w.sources, [{ label: "Catechism 221", url: "https://www.vatican.va/archive/ENG0015/__P17.HTM" }]);
  assert.ok(w.transcript.includes("“God is love.” (Catechism 221)"));
  const lib = { courses: [{ id: "c", title: "C", items: [w.id] }], albums: [], songs: [], lessons: [w] };
  assert.deepEqual(validateLibrary(lib).errors, []);
});

import {withLook, LOOK_MARK} from '../video/voxel-draw.js';
test("a numbered course keeps its lessons in number order in Watch & Sing", () => {
  assert.deepEqual(inLessonOrder(["one", "ten", "nine"], { one: 1, nine: 9, ten: 10 }), ["one", "nine", "ten"]);
  // a lesson without a number stays in its place; a number without a lesson on the shelf adds nothing
  assert.deepEqual(inLessonOrder(["three", "old video", "one"], { one: 1, two: 2, three: 3 }), ["one", "old video", "three"]);
});

test("one workshop course stands as several courses in Watch & Sing, and no lesson is lost", () => {
  const shelves = [{ watch: "x", title: "X", emoji: "1", lessons: [1, 2] }, { watch: "c", title: "C", lessons: [3] }, { watch: "z", title: "Z", lessons: [4] }], numbers = { a: 1, b: 2, d: 3, e: 4 };
  const lib = { lessons: ["a", "b", "d", "e", "old"].map((id) => ({ id })), courses: [{ id: "first", items: ["a"] }, { id: "c", title: "All", emoji: "9", items: ["b", "a", "old", "e", "d"] }, { id: "last", items: [] }] };
  assert.equal(shelve(lib, shelves, numbers), 3);
  assert.deepEqual(lib.courses.map((c) => [c.id, c.items]), [["first", ["a"]], ["x", ["a", "b"]], ["c", ["old", "d"]], ["z", ["e"]], ["last", []]]);
  assert.equal(lib.courses[2].title, "C"); assert.equal(lib.courses[2].emoji, "9", "its own emoji stays");
  const once = JSON.stringify(lib); assert.equal(shelve(lib, shelves, numbers), 0); assert.equal(JSON.stringify(lib), once, "again changes nothing");
  lib.lessons.push({ id: "new" }); assert.throws(() => shelve(lib, shelves, { ...numbers, new: 5 }), /No shelf for lesson 5/);
});
test('a voxel picture\'s look swaps only his marker colors', () => {
  const art = {kind: 'voxel', fps: 4, size: [1, 1, 1], palette: [null, '#255359', '#FAD689', '#0b346e', '#ff77a8', '#24936e'], frames: []};
  const out = withLook(art, {hair: '#1b1410', skin: '#B97F55', chasuble: '#6b3fa0'});
  assert.deepEqual(out.palette, [null, '#1b1410', '#b97f55', '#0b346e', '#6b3fa0', '#24936e']); // eyes not picked: as painted
  assert.equal(withLook(art, undefined), art);
  assert.equal(withLook(art, {hair: 'red'}).palette[1], '#255359'); // only real colors
  assert.equal(LOOK_MARK.hair, '#255359');
  assert.equal(withLook({...art, palette: [null, '#ffcc66']}, {chasuble: '#2e5fa8'}).palette[1], '#2e5fa8'); // a Byzantine phelonion
  assert.deepEqual(withLook({...art, palette: [null, '#cccc99', '#0066ff', '#ffcc99', '#ffcccc']}, {skin: '#5a3622', eyes: '#3f7a4a', shirt: '#c8262f'}).palette,
    [null, '#5a3622', '#3f7a4a', '#c8262f', '#ffcccc']); // his Nov 22 palette; shoes not picked
});

test("a 3D lesson that takes an old video's id leaves the video in Classic Videos", () => {
  const lib = { lessons: [{ id: "a", video: "a.mp4" }, { id: "b", lesson3d: "b.json" }], courses: [{ id: "angels", items: ["a", "b"] }, { id: "believe", items: ["a"] }] };
  assert.equal(keepClassic(lib, "a", "believe"), true);
  assert.deepEqual(lib.lessons.map((l) => l.id), ["a-classic", "a", "b"]);
  assert.deepEqual(lib.courses.map((c) => c.items), [["a-classic", "b"], ["a"]]);
  assert.equal(keepClassic(lib, "a", "believe"), false); assert.equal(keepClassic(lib, "b", "believe"), false); assert.equal(keepClassic(lib, "new", "believe"), false);
});
