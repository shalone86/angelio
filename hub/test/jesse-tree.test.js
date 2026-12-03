import { test } from "node:test";
import assert from "node:assert/strict";
import { ORNAMENTS, ORNAMENT_IDS, jesseDay, cleanSave, waiting, openNext, hang, statusLine } from "../public/js/jesse-tree.js";
import { buildOrnament, buildBox, buildTree, buildJesse, JESSE_ITEMS, jesseSlug } from "../public/js/jesse-models.js";
import { CHECKLISTS } from "../public/js/art-content.js";
import { writeVox } from "../public/js/voxwrite.js";
import { readVox, MAX_VOX_BYTES } from "../public/js/vox.js";
import fs from "node:fs";

test("the sheet's 28 ornaments, in order, each with a reading and a line to read aloud", () => {
  assert.equal(ORNAMENTS.length, 28);
  assert.equal(new Set(ORNAMENT_IDS).size, 28);
  assert.equal(ORNAMENT_IDS[0], "creation");
  assert.equal(ORNAMENT_IDS.at(-1), "nativity");
  for (const o of ORNAMENTS) {
    assert.match(o.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(o.name && o.ref && o.line.length > 10, o.id);
  }
});

test("Advent 2026: day 1 is Sunday Nov 29, one box a day, every box left opens on Dec 24", () => {
  assert.deepEqual(jesseDay("2026-11-28"), { show: false, season: "off", year: null, day: null, due: 0 });
  assert.deepEqual(jesseDay("2026-11-29"), { show: true, season: "advent", year: 2026, day: 1, due: 1 });
  assert.deepEqual(jesseDay("2026-12-03"), { show: true, season: "advent", year: 2026, day: 5, due: 5 });
  assert.equal(jesseDay("2026-12-06").due, 8); // Moses on the second Sunday, as on the sheet
  assert.equal(ORNAMENTS[7].id, "moses");
  assert.equal(jesseDay("2026-12-23").due, 25);
  assert.deepEqual(jesseDay("2026-12-24"), { show: true, season: "advent", year: 2026, day: 26, due: 28 });
  assert.deepEqual(jesseDay("2026-12-25"), { show: true, season: "christmas", year: 2026, day: null, due: 28 });
});

test("the tree stays up through the Baptism of the Lord, counted as the Advent before it", () => {
  const jan = jesseDay("2027-01-05");
  assert.equal(jan.show, true); assert.equal(jan.year, 2026); assert.equal(jan.due, 28);
  assert.equal(jesseDay("2027-02-01").show, false);
  assert.equal(jesseDay("2026-07-04").show, false);
  assert.equal(jesseDay("not a date").show, false);
  assert.equal(jesseDay("2026-02-30").show, false);
});

test("boxes open in order, nothing is skipped, and a save only keeps what is real", () => {
  let s = cleanSave(null, 2026);
  assert.deepEqual(s, { year: 2026, opened: [], placed: {} });
  assert.equal(waiting(s, 3).length, 3);
  let r = openNext(s, 3); s = r.save;
  assert.equal(r.ornament.id, "creation");
  r = openNext(s, 3); s = r.save; assert.equal(r.ornament.id, "adam-eve");
  s = hang(s, "creation", [1.234, 20, 3]);
  assert.deepEqual(s.placed.creation, [1.23, 20, 3]);
  assert.equal(hang(s, "noah", [0, 0, 0]), s, "an unopened ornament can't be hung");
  assert.equal(statusLine(jesseDay("2026-11-30"), s), "Day 2 of Advent.");
  assert.equal(statusLine(jesseDay("2026-12-01"), s), "Day 3 of Advent. A box is waiting for you!");
  s = openNext(s, 3).save;
  assert.equal(openNext(s, 3).ornament, null, "no box before its day");
  const back = cleanSave(JSON.parse(JSON.stringify({ ...s, opened: [...s.opened, "made-up"], placed: { ...s.placed, noah: [1, 2, 3], adam: "x" } })), 2026);
  assert.deepEqual(back.opened, ["creation", "adam-eve", "noah"]);
  assert.deepEqual(Object.keys(back.placed), ["creation", "noah"], "a bad spot is dropped");
  assert.deepEqual(cleanSave(s, 2027).opened, [], "a new Advent starts a new tree");
  assert.equal(statusLine(jesseDay("2026-12-26"), { year: 2026, opened: ORNAMENT_IDS, placed: {} }), "Merry Christmas! Your Jesse Tree is finished.");
});

/** A model fits its size, has real colors, fits a .vox palette and reads back the same. */
function checkModel(name, m, max) {
  assert.ok(m.voxels.length > 20, `${name} has something in it`);
  assert.ok(m.size.every((n) => n >= 1 && n <= max), `${name} size ${m.size}`);
  assert.ok(new Set(m.voxels.map((v) => v[3])).size <= 255, `${name} fits a .vox palette`);
  for (const [x, y, z, c] of m.voxels) {
    assert.ok(x >= 0 && y >= 0 && z >= 0 && x < m.size[0] && y < m.size[1] && z < m.size[2], `${name} voxel ${x},${y},${z} inside ${m.size}`);
    assert.match(c, /^#[0-9a-f]{6}$/i);
  }
  const bytes = writeVox(m.size, m.voxels);
  assert.ok(bytes.length < MAX_VOX_BYTES);
  const f = readVox(bytes).frames[0];
  assert.deepEqual(f.size, m.size);
  assert.equal(f.voxels.length, m.voxels.length);
}

test("every ornament, the box and the olive tree are good .vox models", () => {
  for (const id of ORNAMENT_IDS) {
    const m = buildOrnament(id);
    checkModel(id, m, 24);
    assert.equal(m.size[0], 16); assert.equal(m.size[1], 16);
  }
  const { base, lid } = buildBox();
  checkModel("box", base, 16); checkModel("box-lid", lid, 16);
  checkModel("olive-tree", buildTree(), 48);
  assert.equal(buildOrnament("not-one"), null);
  assert.equal(buildJesse("olive-tree").voxels.length, buildTree().voxels.length);
});

test("the Jesse Tree group on his Drawings checklist: the tree, the box, its lid and the 28 ornaments, each to download", () => {
  const group = CHECKLISTS.find((l) => l.id === "jesse-tree");
  assert.ok(group);
  assert.equal(group.items, JESSE_ITEMS);
  assert.deepEqual(group.items.map((i) => i.slug), ["jesse-olive-tree", "jesse-box", "jesse-box-lid", ...ORNAMENT_IDS.map(jesseSlug)]);
  for (const i of group.items) {
    assert.match(i.download, /^jesse:[a-z-]+$/);
    assert.ok(buildJesse(i.download.slice(6)), i.slug);
    assert.match(i.note, /Props only/);
  }
  assert.match(group.note, /never a person/);
});

test("props only: no ornament is a person (his rule: characters are only ever his)", () => {
  const src = fs.readFileSync(new URL("../public/js/jesse-models.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /\b(face|skin|hair|eyes|person|figure)\s*[:=(]/i);
  assert.doesNotMatch(src, /from\s+["'][^"']*(people|kids-card|characters)/);
});

test("the home page has the Jesse Tree panel, hidden until Advent, and loads three.js only from jesse-home.js", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(html, /<section id="jesse"[^>]* hidden/);
  assert.match(html, /src="\/js\/jesse-home\.js"/);
  assert.doesNotMatch(html, /three-r128/);
  const home = fs.readFileSync(new URL("../public/js/jesse-home.js", import.meta.url), "utf8");
  assert.match(home, /import\("\/vendor\/three-r128\.min\.js"\)/);
});
