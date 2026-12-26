import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SCENES, sceneIdForCourse, buildScene } from "../public/js/course-scenes.js";
import { prepare } from "../public/js/scene-draw.js";

// The course scenes are drawn from the same files as Angelio's Drawings page: these are copies (first line: a note).
const same = (mine, theirs) => {
  const copy = fs.readFileSync(new URL(mine, import.meta.url), "utf8").split("\n").slice(1).join("\n");
  assert.equal(copy, fs.readFileSync(new URL(theirs, import.meta.url), "utf8"), `${mine} drifted from ${theirs}`);
};
test("the scenes are Angelio's (hub/public/js/course-scenes.js)", () => same("../public/js/course-scenes.js", "../../../hub/public/js/course-scenes.js"));
test("the .vox reader is Angelio's (hub/public/js/vox.js)", () => same("../public/js/vox.js", "../../../hub/public/js/vox.js"));

test("the season calendar is Angelio's (hub/public/js/season.js)", () => same("../public/js/season.js", "../../../hub/public/js/season.js"));

test("every course in the library gets a scene, or the blurred first lesson as a fallback", () => {
  const lib = JSON.parse(fs.readFileSync(new URL("../public/data/library.json", import.meta.url), "utf8"));
  assert.ok(lib.courses.length > 0);
  for (const c of lib.courses) {
    const id = sceneIdForCourse(c);
    if (id) assert.ok(SCENES[id], `${c.id}: scene ${id} exists`);
    else assert.ok(lib.lessons.find((l) => l.id === c.items[0])?.poster, `${c.id}: no scene, so its first lesson needs a picture`);
  }
  // today's courses all have their own scene, but for these, still to be drawn (they show their first lesson's picture, blurred)
  const TO_DRAW = ["live", "early-church", "middle-ages", "missions-and-reform"];
  assert.deepEqual(lib.courses.filter((c) => !sceneIdForCourse(c) && !TO_DRAW.includes(c.id)).map((c) => c.id), []);
});

test("every scene prepares for drawing: faces to paint, a sane size", () => {
  for (const id of Object.keys(SCENES)) {
    const P = prepare(buildScene(id));
    assert.ok(P.cubes.length > 300 && P.cubes.length < 6000, `${id}: ${P.cubes.length} blocks`);
    assert.ok(P.w > 8 && P.d > 8 && P.h > 8, id);
  }
});

test("the course page uses the scene and keeps its fallback", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(app, /sceneIdForCourse/);
  assert.match(app, /course-stage/);
  assert.match(app, /--hero:url/, "the blurred first-lesson picture stays for courses with no scene");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["js/course-scenes.js", "js/scene-draw.js", "js/scene-hero.js", "js/vox.js"]) assert.ok(sw.includes(`"${f}"`), `${f} is cached offline`);
});
