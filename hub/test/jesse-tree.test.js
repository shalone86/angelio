import { existsSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { ORNAMENTS, ORNAMENT_IDS, STORY, WEEKS, jesseDay, cleanSave, waiting, openNext, hang, statusLine } from "../public/js/jesse-tree.js";
import { buildOrnament, buildBox, buildTree, buildJesse, JESSE_ITEMS, jesseSlug } from "../public/js/jesse-models.js";
import { CHECKLISTS } from "../public/js/art-content.js";
import { writeVox } from "../public/js/voxwrite.js";
import { readVox, MAX_VOX_BYTES } from "../public/js/vox.js";
import { SCENES, CAST_ITEMS, castSlug, buildPiece, buildGround, sceneProps } from "../public/js/jesse-scenes.js";
import { lineId, narration, sentences, clipUrl, jesseLines } from "../public/js/jesse-voice.js";
import { lineId as kitLineId } from "../../kit/tts.js";
import fs from "node:fs";

test("his 28-day plan's ornaments, in order, each with a reading and a line to read aloud", () => {
  assert.equal(ORNAMENTS.length, 28);
  assert.equal(new Set(ORNAMENT_IDS).size, 28);
  assert.equal(ORNAMENT_IDS[0], "creation");
  assert.equal(ORNAMENT_IDS.at(-1), "nativity");
  for (const o of ORNAMENTS) {
    assert.match(o.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(o.name && o.ref && o.line.length > 10, o.id);
    assert.match(o.jesus, /Jesus|Savior/, `${o.id} says how it points to Jesus`);
  }
  assert.match(STORY, /one big story, from Creation to the birth of Jesus/);
});

test("his 28-day plan (Dec 17, 2026): Jesse on day 13, no Nehemiah, four weeks, a reading and a link to Jesus each day", () => {
  assert.deepEqual(ORNAMENT_IDS, ["creation", "adam-eve", "noah", "abraham", "isaac", "jacob", "joseph-egypt",
    "moses", "israelites", "joshua", "ruth", "samuel", "jesse", "young-david",
    "king-david", "solomon", "elijah", "isaiah", "esther", "prophecy", "zechariah",
    "gabriel", "mary", "elizabeth", "john-baptist", "joseph", "magi", "nativity"]);
  const day = (id) => ORNAMENT_IDS.indexOf(id) + 1;
  assert.equal(ORNAMENTS[day("israelites") - 1].name, "Manna in the Desert", "the id stays, so kids' trees keep the ornament");
  assert.equal(ORNAMENTS[day("elizabeth") - 1].name, "The Visitation");
  assert.deepEqual(WEEKS.map((w) => w.from), [1, 8, 15, 22]);
  assert.equal(WEEKS[2].title, "From King David to Zechariah");
  assert.equal(day("king-david"), 15, "King David starts week 3");
  for (const [id, ref] of [["adam-eve", "Genesis 3:15"], ["joseph-egypt", "Genesis 37:28; 50:20"], ["mary", "Luke 1:38"], ["jesse", "Isaiah 11:1-2; Ruth 4:22"]])
    assert.equal(ORNAMENTS[day(id) - 1].ref, ref, id);
  // the USCCB Bible's numbering (Angelio's lessons cite bible.usccb.org), with the other numbering in the note
  const prophecy = ORNAMENTS[day("prophecy") - 1], elijah = ORNAMENTS[day("elijah") - 1];
  assert.equal(prophecy.ref, "Isaiah 9:5-6; Micah 5:1"); assert.match(prophecy.note, /Isaiah 9:6-7 and Micah 5:2/);
  assert.match(elijah.ref, /Malachi 3:23/); assert.match(elijah.note, /Malachi 4:5/);
  for (const o of ORNAMENTS) {
    for (const r of [o.ref, o.to].filter(Boolean)) assert.match(r, /^(\d )?[A-Z][a-z]+( [A-Z][a-z]+)? \d+:\d+/, `${o.id}: ${r}`);
  }
});

test("story people keep the slug they were first filed under, so his uploads stay with their day", () => {
  assert.equal(castSlug("isaiah", "isaiah"), "jesse-cast-17-isaiah", "Isaiah is day 18 now, his upload is 17");
  assert.equal(castSlug("isaiah", "seraph"), "jesse-cast-17-seraph");
  assert.equal(castSlug("jesse", "jesse"), "jesse-cast-13-jesse");
  assert.equal(castSlug("young-david", "david"), "jesse-cast-13-david");
  assert.equal(castSlug("zechariah", "angel"), "jesse-cast-21-angel");
  assert.equal(castSlug("nativity", "jesus"), "jesse-cast-28-jesus");
  const slugs = CAST_ITEMS.map((i) => i.slug);
  assert.equal(new Set(slugs).size, slugs.length, "no two people share a slug");
  for (const f of fs.readdirSync(new URL("../../art/vox/", import.meta.url)).filter((f) => f.startsWith("jesse-cast-")))
    assert.ok(slugs.includes(f.replace(/\.vox$/, "")), `his upload ${f} still has its spot`);
  assert.match(CAST_ITEMS.find((i) => i.slug === "jesse-cast-17-isaiah").label, /^Jesse Tree 18, Isaiah/);
});

test("Advent 2026: day 1 is Sunday Nov 29, one box a day, every box left opens on Dec 24", () => {
  assert.deepEqual(jesseDay("2026-11-28"), { show: false, season: "off", year: null, day: null, due: 0 });
  assert.deepEqual(jesseDay("2026-11-29"), { show: true, season: "advent", year: 2026, day: 1, due: 1 });
  assert.deepEqual(jesseDay("2026-12-03"), { show: true, season: "advent", year: 2026, day: 5, due: 5 });
  assert.equal(jesseDay("2026-12-06").due, 8); // Moses on the second Sunday, as in his plan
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
  for (const f of ["jesse-models.js", "jesse-scenes.js", "jesse-play.js"]) {
    const src = fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(src, /\b(face|skin|hair|eyes|person|figure)\s*[:=(]/i, f);
    assert.doesNotMatch(src, /from\s+["'][^"']*(people|kids-card|characters)/, f);
  }
});

test("a story scene for every day: its pieces are good models, people only as spots for his own", () => {
  assert.deepEqual(Object.keys(SCENES).sort(), [...ORNAMENT_IDS].sort());
  const seen = new Set();
  for (const id of ORNAMENT_IDS) {
    const S = SCENES[id];
    assert.equal(S.sky.length, 2); assert.ok(["push", "orbit", "rise", "pan", "tilt", "ladder"].includes(S.cam), id);
    checkModel(`${id} ground`, buildGround(S.ground), 48);
    for (const p of sceneProps(id)) {
      if (seen.has(p.name)) continue; seen.add(p.name);
      checkModel(`${id} ${p.name}`, buildPiece(p.name), 48);
    }
    for (const f of S.fx) assert.ok(["stars", "light", "glow", "sparkle", "rain", "fire", "dust", "notes", "smoke", "climb", "fish", "birds", "clouds", "frost", "quail", "pillar", "incense", "lamp", "rays"].includes(f.kind), `${id} ${f.kind}`);
    for (const c of S.cast) { assert.match(castSlug(id, c.role), /^jesse-cast-\d\d-[a-z]+(-[a-z]+)?$/); assert.equal(c.at.length, 2); }
  }
  assert.equal(castSlug("creation", "x"), "jesse-cast-01-x");
  assert.equal(castSlug("nativity", "mary"), "jesse-cast-28-mary");
  const group = CHECKLISTS.find((l) => l.id === "jesse-cast");
  assert.deepEqual(group.items.map((i) => i.slug), CAST_ITEMS.map((i) => i.slug)); // same people (some offer his variations)
  for (const i of group.items.filter((x) => x.download)) assert.ok(existsSync(new URL(`../public/studio/variations/${i.download.slice(10)}.vox`, import.meta.url)), i.download);
  assert.equal(CAST_ITEMS.length, ORNAMENT_IDS.reduce((n, id) => n + SCENES[id].cast.length, 0));
  assert.equal(new Set(CAST_ITEMS.map((i) => i.slug)).size, CAST_ITEMS.length);
});

test("the narrator: the family's recordings by the same line ids as the games, Mom then Dad, then the computer voice", () => {
  for (const t of ["Abraham.", STORY, "Mary said yes to God: let it be done to me according to your word."]) assert.equal(lineId(t), kitLineId(t));
  const o = ORNAMENTS.find((x) => x.id === "noah");
  assert.equal(narration(o), `Noah. ${o.line} ${o.jesus}`);
  assert.ok(narration(o, { story: true }).startsWith(STORY));
  assert.deepEqual(sentences("Noah. Two by two! Yes?"), ["Noah.", "Two by two!", "Yes?"]);
  const index = { f: { [lineId("Noah.")]: 3 }, m: { [lineId("Noah.")]: 5, [lineId("Two by two!")]: 1 }, "v-gran": { [lineId("Noah.")]: 9 } };
  assert.equal(clipUrl(index, "Noah.", "m"), `/api/clip?set=m&id=${lineId("Noah.")}&v=5`);
  assert.equal(clipUrl(index, "Noah.", "v-gran", "abc"), `/api/clip?set=v-gran&id=${lineId("Noah.")}&v=9&code=abc`);
  assert.equal(clipUrl(index, "Two by two!", "v-gran"), `/api/clip?set=m&id=${lineId("Two by two!")}&v=1`, "Dad reads what Gran didn't record");
  assert.equal(clipUrl(index, "Noah.", "robot"), null);
  assert.equal(clipUrl(index, "Not recorded.", "f"), null);
});

test("every sentence the Jesse Tree says is on the recording list (admin/lines.json, group Jesse Tree)", () => {
  const lines = JSON.parse(fs.readFileSync(new URL("../public/admin/lines.json", import.meta.url), "utf8"));
  const all = new Set(lines.groups.flatMap((g) => g.lines.map((l) => l.text)));
  const want = jesseLines(ORNAMENTS);
  assert.equal(want[0].text, STORY);
  for (const l of want) assert.ok(all.has(l.text), l.text);
  assert.ok(lines.groups.some((g) => g.name === "Jesse Tree"));
  assert.match(fs.readFileSync(new URL("../../tools/voice-lines.mjs", import.meta.url), "utf8"), /jesseLines\(ORNAMENTS\)/);
});

test("the home page has the Jesse Tree panel, hidden until Advent, and loads three.js only from jesse-home.js", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(html, /<section id="jesse"[^>]* hidden/);
  assert.match(html, /src="\/js\/jesse-home\.js"/);
  assert.doesNotMatch(html, /three-r128/);
  const home = fs.readFileSync(new URL("../public/js/jesse-home.js", import.meta.url), "utf8");
  assert.match(home, /import\("\/vendor\/three-r128\.min\.js"\)/);
});

test("Studio Jesse Tree scene viewer exposes all 28 scenes and is linked in Studio nav", () => {
  const html = fs.readFileSync(new URL("../public/studio/jesse.html", import.meta.url), "utf8");
  assert.match(html, /three-r128\.min\.js/);
  assert.match(html, /src="jesse\.js"/);
  const js = fs.readFileSync(new URL("../public/studio/jesse.js", import.meta.url), "utf8");
  assert.match(js, /storyScene/);
  assert.match(js, /jesse-tree\.js/);
  const studio = fs.readFileSync(new URL("../public/studio/index.html", import.meta.url), "utf8");
  assert.match(studio, /href="jesse\.html"/);
});

test("story-scene people: marker colors become a look, one size per voxel (double-size files at half)", async () => {
  const { dressed, personScale } = await import("../public/js/jesse-play.js");
  assert.deepEqual(dressed([[0, 0, 0, "#0066FF"], [0, 1, 0, "#123456"]]).map((c) => c[3]), ["#2a1a10", "#123456"]);
  const eyes = (n) => Array.from({ length: n }, (_, i) => [i, 0, 0, "#0066ff"]);
  assert.equal(personScale(eyes(4)), 1.5);
  assert.equal(personScale(eyes(16)), 0.75);
});

test("story-scene people step clear of props and of each other", async () => {
  const { clearSpot, footprint } = await import("../public/js/jesse-play.js");
  const cube = [[0, 0, 0, "#fff"]], taken = [footprint(cube, 4, 0, 0)];
  const [x] = clearSpot(cube, 2, 0.5, 0, 0, taken);
  assert.ok(x >= 2.5, `moved clear (x ${x})`);
  const [x2] = clearSpot(cube, 2, x, 0, 0, taken);
  assert.ok(Math.abs(x2 - x) >= 1.5, "the next one steps clear of the first");
});

test("story-scene materials: gold shines as metal, halos glow, angels are known by role", async () => {
  const { materialsOf, isAngel } = await import("../public/js/jesse-play.js");
  const ring = Array.from({ length: 37 }, (_, i) => [i, 9, 0, "#FFD75E"]);
  const m = materialsOf([[0, 0, 0, "#E8B84A"], ...ring, [2, 0, 0, "#123456"]]);
  assert.deepEqual([m.gold.length, m.halo.length, m.plain.length], [1, 37, 1]);
  // Mary's three gold blocks are her trim, not a halo
  const trim = materialsOf([...ring.slice(0, 3), [2, 0, 0, "#123456"]]);
  assert.deepEqual([trim.halo.length, trim.plain.length], [0, 4]);
  assert.ok(isAngel("angel") && isAngel("seraph") && isAngel("gabriel") && !isAngel("mary"));
});
