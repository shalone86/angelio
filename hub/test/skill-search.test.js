import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TODAY_APPS, GRADE_LABELS } from "../public/js/today.js";
import { buildIndex, search, expandQuery, ABOUT, WHOLE_APPS } from "../public/js/skill-search.js";

const mods = {};
for (const a of Object.keys(TODAY_APPS)) mods[a] = await import(`../../apps/${a}/public/js/today.js`);
const index = buildIndex(mods);
const stages = index.filter((e) => e.kind === "stage");
const ids = (q, o) => search(index, q, o).map((e) => `${e.app}/${e.id}`);
const apps = (q, o) => new Set(search(index, q, o).map((e) => e.app));

test("the index has every stage of every app (all grades), once, linking to a stage that exists", () => {
  const want = new Set();
  for (const a of Object.keys(mods)) for (const g of GRADE_LABELS) for (const s of mods[a].stagesFor(g)) want.add(`${a}/${s.id}`);
  assert.equal(stages.length, want.size);
  assert.deepEqual(new Set(stages.map((e) => `${e.app}/${e.id}`)), want);
  for (const e of stages) {
    assert.equal(e.href, `/${e.app}/#/play/${e.id}`);
    assert.ok(mods[e.app].stagesFor(e.grades[0]).some((s) => s.id === e.id), `${e.href} exists`);
    assert.ok(e.title && e.emoji && e.appName && e.gradeLabel);
  }
});

test("whole apps are included, and every ABOUT line belongs to a real stage", () => {
  for (const w of WHOLE_APPS) assert.ok(index.some((e) => e.kind === "app" && e.title === w.title));
  const have = new Set(stages.map((e) => `${e.app}/${e.id}`));
  for (const k of Object.keys(ABOUT)) assert.ok(have.has(k), `ABOUT has a stale key ${k}`);
  const missing = stages.filter((e) => !e.about);
  // new stages may arrive before their about line (they are still found by title); most should have one
  assert.ok(missing.length <= stages.length * 0.1, `stages without an about line: ${missing.map((e) => e.app + "/" + e.id).join(", ")}`);
});

test("parents' words find the right skills", () => {
  assert.ok(apps("carry").has("regroup") && ids("carry").some((x) => x.startsWith("regroup/")));
  assert.ok(ids("borrowing").includes("regroup/1-sub"));
  assert.ok(ids("commas").includes("grammar/g2-commas-series") && ids("commas").includes("grammar/g3-commas-address"));
  assert.ok(ids("comma").includes("grammar/g2-commas-dates"));
  assert.ok(ids("time").includes("measure/k1-clock-intro") && ids("telling time").includes("measure/g2-clock-5min"));
  assert.ok(ids("times tables").includes("doubles/g2-equal-groups"));
  assert.ok(ids("multiplication").some((x) => x.startsWith("doubles/g2")));
  assert.ok(ids("money").includes("measure/k1-coins-intro") && ids("coins").includes("measure/g2-coins-dollar"));
  assert.ok(ids("rounding").includes("measure/g2-estimate-unit") || ids("rounding").length === 0);
  assert.ok(ids("nouns").includes("grammar/g1-montessori-nouns"));
  assert.ok(ids("sight words").includes("letters/k-sight"));
  assert.ok(ids("short vowels").some((x) => x.startsWith("letters/k-short")));
  assert.ok(ids("blends").includes("read/g1-blends-start") && ids("blends").includes("spell/g1-blends-start"));
  assert.ok(ids("fractions").some((x) => x.startsWith("fractions/")) && ids("halves").includes("fractions/g1-halves-fourths"));
  assert.ok(ids("perimeter").includes("measure/g3-perimeter-area") && ids("volume").includes("maps/g5-volume"));
  assert.ok(ids("coordinates").includes("maps/g4-coord-plot") && ids("graphs").includes("measure/g2-graphs"));
  assert.ok(ids("skip counting").includes("doubles/g1-skip-count"));
  assert.ok(ids("phonics").some((x) => x.startsWith("letters/")));
  assert.ok(ids("capital letters").includes("grammar/g1-cap-start"));
  assert.ok(ids("topic sentence").includes("write/g3-topic"));
  assert.ok(ids("patterns").includes("snap/pattern-ab") && ids("sorting").includes("snap/sort-color"));
  assert.ok(search(index, "speech sounds")[0].app === "articulate" || apps("speech sounds").has("articulate"));
});

test("typos and prefixes still match; unknown words match nothing; the grade filter works", () => {
  assert.ok(ids("multiplcation").some((x) => x.startsWith("doubles/")), "typo");
  assert.ok(ids("fract").some((x) => x.startsWith("fractions/")), "prefix");
  assert.ok(ids("apostrophy").includes("grammar/g2-contractions"), "typo");
  assert.deepEqual(ids("zzzqx"), []);
  assert.deepEqual(search(index, ""), []);
  const g1 = search(index, "fractions", { grade: "1" });
  assert.ok(g1.length && g1.filter((e) => e.kind === "stage").every((e) => e.grades.includes("1")));
});

test("a stage can say its own about line, and a stage with none is found by its title", () => {
  const custom = buildIndex({ regroup: { stagesFor: (g) => (g === "1" ? [{ id: "9-new", title: "Brand New Thing", about: "kangaroo hopping" }, { id: "9-bare", title: "Pelican Practice" }] : []) } });
  assert.equal(search(custom, "kangaroo")[0].id, "9-new");
  assert.equal(search(custom, "pelican")[0].id, "9-bare");
  assert.ok(search(custom, "regrouping").length === 2, "the app's words reach it");
});

const LIB = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url), "utf8"));
const withWatch = buildIndex(mods, LIB);
const wids = (q, o) => search(withWatch, q, o).filter((e) => e.app === "watch");
const watchItems = withWatch.filter((e) => e.kind === "watch");

test("Watch & Sing's lessons, songs, courses and albums are indexed, with routes the app has", () => {
  const visible = (a) => a.filter((x) => !x.hidden);
  const n = visible(LIB.lessons).length + visible(LIB.songs).length;
  assert.ok(watchItems.filter((e) => /^(lesson|song):/.test(e.id)).length === n);
  const lessonIds = new Set(LIB.lessons.map((l) => l.id)), songIds = new Set(LIB.songs.map((s) => s.id));
  const courseIds = new Set(LIB.courses.map((c) => c.id)), albumIds = new Set(LIB.albums.map((a) => a.id));
  for (const e of watchItems) {
    assert.ok(e.title && e.emoji && e.label && e.href.startsWith("/watch/#/"), e.id);
    const p = e.href.slice("/watch/#/".length).split("/");
    if (p[0] === "lesson") assert.ok(lessonIds.has(p[1]));
    else if (p[0] === "song") assert.ok(songIds.has(p[1]));
    else if (p[0] === "course") { assert.ok(courseIds.has(p[1])); if (p[2]) assert.ok(lessonIds.has(p[2])); }
    else if (p[0] === "album") { assert.ok(albumIds.has(p[1])); if (p[2]) assert.ok(songIds.has(p[2])); }
    else assert.fail(`bad route ${e.href}`);
    assert.ok(["🎬", "🎵", "🎓", "💿"].includes(e.emoji));
  }
  assert.ok(watchItems.some((e) => e.emoji === "🎬") && watchItems.some((e) => e.emoji === "🎵"));
});

test("Watch lessons are found by their words, and hidden or broken entries are left out", () => {
  assert.ok(wids("advent")[0].href === "/watch/#/course/advent/what-is-advent" || wids("advent").some((e) => e.href === "/watch/#/course/advent/what-is-advent"));
  assert.ok(wids("christmas tree").some((e) => e.id === "lesson:what-is-a-the-history-of-the-christmas-tree"));
  assert.ok(wids("jesse tree").some((e) => e.id === "lesson:what-is-a-jesse-tree"));
  if (LIB.lessons.concat(LIB.songs).some((x) => /rosary/i.test(x.title))) assert.ok(wids("rosary").length);
  assert.ok(ids("commas").includes("grammar/g2-commas-series"), "skills still found with Watch in the index");
  const lib = { lessons: [{ id: "a", title: "Visible Zebra" }, { id: "b", title: "Hidden Zebra", hidden: true }, { id: "bad id!", title: "Broken Zebra" }, { title: "No id Zebra" }, null], songs: "oops", courses: [{ id: "c", title: "Zebras", items: ["a", "gone"] }] };
  const idx = buildIndex({}, lib);
  assert.deepEqual(search(idx, "zebra").filter((e) => e.kind === "watch").map((e) => e.id).sort(), ["course:c", "lesson:a"]);
  assert.equal(search(idx, "visible zebra")[0].href, "/watch/#/course/c/a");
  assert.ok(buildIndex({}, null).every((e) => e.kind === "app"));
});

test("the Watch & Sing filter shows only Watch; a grade hides Watch items", () => {
  const w = search(withWatch, "advent", { grade: "watch" });
  assert.ok(w.length && w.every((e) => e.app === "watch"));
  assert.ok(search(withWatch, "fractions", { grade: "watch" }).every((e) => e.app === "watch"));
  assert.ok(search(withWatch, "advent", { grade: "2" }).every((e) => e.kind !== "watch"));
});

test("the search lives in the parents section and in the nav bar of every hub page, from one shared script", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const tools = html.slice(html.indexOf('id="parent-tools"'), html.indexOf('id="about"'));
  assert.match(tools, /<button type="button" data-skill-open[^>]*>/);
  assert.match(tools, /Big Number Board/); assert.match(tools, /Show &amp; Copy Board/); assert.match(tools, /Skill Search/);
  assert.ok(html.indexOf("today-banner") < html.indexOf('id="apps"') && !html.includes('id="skill-search"'), "no search bar at the top any more");
  for (const page of ["index.html", "games/index.html", "math/index.html", "reading/index.html", "stickers/index.html", "today/index.html", "kids/index.html", "privacy.html"]) {
    const h = fs.readFileSync(new URL(`../public/${page}`, import.meta.url), "utf8");
    assert.match(h, /<script type="module" src="\/js\/skill-search-ui\.js"><\/script>/, page);
    assert.match(h, /<header/, page);
  }
  const ui = fs.readFileSync(new URL("../public/js/skill-search-ui.js", import.meta.url), "utf8");
  assert.match(ui, /aria-label", "Search skills"/); assert.match(ui, /role", "dialog"/); assert.match(ui, /Escape/); assert.match(ui, /\/watch\/data\/library\.json/);
  assert.match(ui, /sk-open/); assert.match(ui, /🎬 Faith &amp; songs/);
  assert.ok(fs.existsSync(new URL("../public/css/skill-search.css", import.meta.url)));
  assert.ok(expandQuery("carry").length === 1);
});
