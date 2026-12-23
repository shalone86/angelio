import { test } from "node:test";
import assert from "node:assert/strict";
import { SCENES, SCENE_SLUGS, SCENE_PEOPLE, COURSE_SCENE_ITEMS, buildScene, sceneIdForCourse, sceneSlug, loadScene } from "../public/js/course-scenes.js";
import { CHECKLISTS } from "../public/js/art-content.js";
import { writeVox } from "../public/js/voxwrite.js";
import { readVox, MAX_VOX_BYTES } from "../public/js/vox.js";

const onList = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
const group = CHECKLISTS.find((l) => l.id === "watch-course-scenes");

test("every course scene is on his Drawings checklist, with a download, and nothing else is in that group", () => {
  assert.ok(group, "the group 'Watch & Sing course scenes' exists");
  assert.equal(group.title, "Watch & Sing course scenes");
  assert.deepEqual(group.items.map((i) => i.slug).sort(), [...SCENE_SLUGS].sort());
  for (const s of SCENE_SLUGS) assert.ok(onList.has(s), s);
  for (const i of COURSE_SCENE_ITEMS) { assert.match(i.slug, /^course-[a-z-]+$/); assert.equal(i.download, `course:${i.slug.slice(7)}`); }
  assert.equal(new Set([...onList]).size, CHECKLISTS.flatMap((l) => l.items).length, "no slug is listed twice");
});

test("a scene's model is small, made of valid colored voxels, and makes a valid .vox that reads back the same", () => {
  for (const id of Object.keys(SCENES)) {
    const m = buildScene(id), slug = sceneSlug(id);
    assert.equal(buildScene(slug).voxels.length, m.voxels.length, "by slug too");
    assert.ok(m.voxels.length > 500, `${id} has something in it`);
    assert.ok(m.size.every((n) => n >= 1 && n <= 32), id);
    assert.ok(new Set(m.voxels.map((v) => v[3])).size <= 255, `${id} fits a .vox palette`);
    for (const [x, y, z, c] of m.voxels) { assert.ok(x >= 0 && y >= 0 && z >= 0 && x < m.size[0] && y < m.size[1] && z < m.size[2], id); assert.match(c, /^#[0-9a-f]{6}$/i); }
    const bytes = writeVox(m.size, m.voxels);
    assert.ok(bytes.length < MAX_VOX_BYTES);
    const back = readVox(bytes), f = back.frames[0];
    assert.equal(f.voxels.length, m.voxels.length, id);
    const want = new Map(m.voxels.map(([x, y, z, c]) => [`${x},${y},${z}`, c.toLowerCase()]));
    for (const [x, y, z, c] of f.voxels) assert.equal(back.palette[c], want.get(`${x},${y},${z}`), `${id} ${x},${y},${z}`);
  }
});

test("scenes are props only: no character pieces are named, built or on the scene's checklist items", () => {
  const person = /idle|walk|kneel|\bsit\b|bless|cense|priest|monk|nun|saint|bishop|pope|mary|joseph|jesus|shepherd|angel-?figure|child|man\b|woman|baby|person|figure/i;
  for (const [id, s] of Object.entries(SCENES)) {
    assert.ok(s.props.length, id);
    for (const p of s.props) assert.doesNotMatch(p, person, `${id}: ${p}`);
  }
  for (const i of COURSE_SCENE_ITEMS) assert.doesNotMatch(i.slug, /-(idle|walk|kneel|sit|bless|cense|light|point|held)$/, i.slug); // (his characters are named by pose)
});

test("his characters in a scene are named by slug, they are on his lists, and a wanted one he hasn't made falls back to one he has", () => {
  for (const [id, list] of Object.entries(SCENE_PEOPLE)) {
    assert.ok(SCENES[id], id);
    for (const p of list) for (const s of [p.want, ...p.fallback]) assert.ok(onList.has(s), `${id}: ${s} is on his checklist`);
  }
});

test("every course resolves to a scene or the fallback; known courses get theirs", () => {
  const courses = [["advent", "Advent"], ["lent", "Lent"], ["easter", "Easter"], ["prayer", "How to Pray"], ["angels", "Angels"], ["intro-to-byzantine-rite", "Intro to Byzantine Rite"],
    ["all-about-popes", "All About Popes"], ["catholic-saints-for-boys", "Catholic Saints for Boys"], ["catholic-saints-for-girls", "Catholic Saints for Girls"], ["catholic-comics", "Comics"], ["live", "How We Live"]];
  for (const [id, title] of courses) { const s = sceneIdForCourse({ id, title }); assert.ok(s && SCENES[s], id); }
  assert.equal(sceneIdForCourse({ id: "christmas", title: "Christmas" }), "christmas");
  assert.equal(sceneIdForCourse({ id: "the-sacraments", title: "The Sacraments" }), "sacraments");
  assert.equal(sceneIdForCourse({ id: "live", title: "How We Live" }), "live");
  assert.equal(sceneIdForCourse({ id: "the-commandments", title: "The Ten Commandments" }), "live");
  assert.equal(sceneIdForCourse({ id: "stuff", title: "Mystery Course" }), null, "no scene: the page shows the blurred first lesson");
  assert.equal(sceneIdForCourse(undefined), null);
  assert.equal(buildScene("nope"), null);
});

// ── "his upload wins" ──
const artList = (voxels) => ({ voxels });
const fakeGet = (voxels, files) => async (path, kind) => {
  if (path === "/api/art") return artList(voxels);
  const slug = new URL(path, "https://x").searchParams.get("slug");
  if (!files[slug]) throw new Error("404");
  return files[slug];
};
const redBlock = (n) => writeVox([4, 4, 4], Array.from({ length: n }, (_, i) => [i % 4, 0, Math.floor(i / 4) % 4, "#ff0000"]));
const person = () => writeVox([8, 8, 8], [[3, 3, 0, "#255359"], [3, 3, 1, "#cccc99"], [4, 3, 1, "#ffcc99"]]);

test("his upload with the scene's slug replaces the built-in scene (and brings no extra characters)", async () => {
  const mine = await loadScene("easter", fakeGet({}, {}));
  assert.equal(mine.source, "built-in");
  const his = await loadScene("easter", fakeGet({ "course-easter": { saved: "2026-12-01" }, "woman-idle": { saved: "x" } }, { "course-easter": redBlock(6), "woman-idle": person() }));
  assert.equal(his.source, "his");
  assert.equal(his.model.voxels.length, 6);
  assert.ok(his.model.voxels.every((v) => v[3] === "#ff0000"));
  assert.deepEqual(his.people, []);
});

test("if his upload can't be read, or the art store is down, the built-in scene shows", async () => {
  const broken = await loadScene("lent", fakeGet({ "course-lent": { saved: "1" } }, { "course-lent": new Uint8Array([1, 2, 3]) }));
  assert.equal(broken.source, "built-in");
  assert.ok(broken.model.voxels.length > 500);
  const down = await loadScene("lent", async () => { throw new Error("offline"); });
  assert.equal(down.source, "built-in");
  assert.equal(await loadScene("nope", fakeGet({}, {})), null);
});

test("his characters stand in the scene: the wanted one if he has made it, else the stand-in, else nobody", async () => {
  const base = buildScene("easter").voxels.length;
  const none = await loadScene("easter", fakeGet({}, {}));
  assert.equal(none.model.voxels.length, base);
  assert.deepEqual(none.people, [{ want: "mary-magdalene-idle", used: null }]);
  const standIn = await loadScene("easter", fakeGet({ "woman-idle": { saved: "1" } }, { "woman-idle": person() }));
  assert.deepEqual(standIn.people, [{ want: "mary-magdalene-idle", used: "woman-idle" }]);
  assert.equal(standIn.model.voxels.length, base + 3);
  const made = await loadScene("easter", fakeGet({ "woman-idle": { saved: "1" }, "mary-magdalene-idle": { saved: "2" } }, { "woman-idle": person(), "mary-magdalene-idle": redBlock(5) }));
  assert.deepEqual(made.people, [{ want: "mary-magdalene-idle", used: "mary-magdalene-idle" }], "the wanted one takes over");
  assert.equal(made.model.voxels.length, base + 5);
  // the marker colors become ordinary skin and hair, and the character stands on the table-top
  const placed = standIn.model.voxels.slice(base);
  assert.ok(placed.every((v) => v[2] >= 2 && v[0] >= 0 && v[0] < 32));
  assert.ok(!placed.some((v) => v[3] === "#255359" || v[3] === "#cccc99"));
});
