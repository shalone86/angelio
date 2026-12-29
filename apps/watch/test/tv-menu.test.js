import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SERIES, KEYS, IDEAS, tvLibrary, courseRows, partyAt, seasonNow, lessonAfter, topCards, popsUp, findLessons, seriesOf, filmOf } from "../public/js/tv/menu.js";
import { PARTIES } from "../public/js/party.js";

const lib = JSON.parse(fs.readFileSync(new URL("../public/data/library.json", import.meta.url)));
const tv = tvLibrary(lib), rows = courseRows(tv), threeD = lib.lessons.filter((l) => l.lesson3d && !l.hidden);

test("a TV shows the interactive lessons only, each one in a row, and nothing else", () => {
  assert.equal(tv.lessons.length, threeD.length);
  assert.deepEqual([...new Set(rows.flatMap((r) => r.lessons.map((l) => l.id)))].sort(), threeD.map((l) => l.id).sort());
  assert.ok(rows.every((r) => r.lessons.length && r.lessons.every((l) => l.lesson3d && l.poster)));
});

test("the rows of a series stand together, in the order of the tabs", () => {
  const order = rows.map((r) => SERIES.findIndex((s) => s.id === r.series));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.deepEqual([...new Set(rows.map((r) => r.series))], SERIES.map((s) => s.id));
  assert.equal(seriesOf("a-new-course"), "faith");
});

test("every party is there once, open with nothing watched, after the last lesson of its course", () => {
  const p = rows.map((r) => r.party).filter(Boolean).map((x) => x.id);
  assert.equal(new Set(p).size, p.length);
  for (const id of p) { assert.ok(fs.existsSync(new URL(`../public/party/${id}.json`, import.meta.url))); assert.ok(fs.existsSync(new URL(`../public/party/${id}.jpg`, import.meta.url))); }
  for (const id of ["believe", "celebrate", "live", "pray", "saints-friends-and-martyrs"]) assert.ok(p.includes(id), id);
  assert.ok(p.every((id) => PARTIES[id]));
  assert.equal(partyAt(tv, "saints-friends-of-jesus"), null);                      // it shares the martyrs' one
  assert.equal(partyAt(tv, "saints-brave-martyrs").id, "saints-friends-and-martyrs");
});

test("the season: its own lessons, a pop-up once a day, nothing in Ordinary Time", () => {
  const c = seasonNow(tv, "2026-12-27"); assert.equal(c.label, "It's Christmas!"); assert.equal(c.lessons[0].id, "what-is-christmas-3d");
  assert.equal(seasonNow(tv, "2026-12-20").id, "coming"); assert.equal(seasonNow(tv, "2027-07-10"), null);
  for (const [d, id] of [["2027-02-15", "lent"], ["2027-03-24", "holyweek"], ["2027-03-30", "easter"], ["2027-12-01", "advent"]]) assert.equal(seasonNow(tv, d)?.id, id);
  assert.ok(popsUp(c, "2026-12-27", "2026-12-26")); assert.ok(!popsUp(c, "2026-12-27", "2026-12-27")); assert.ok(!popsUp(null, "2027-07-10", ""));
});

test("the first card always plays something, and it moves on with the child", () => {
  const none = topCards(tv), id = (c) => c.lesson?.id;
  assert.equal(id(none[0]), "who-is-god"); assert.equal(none.at(-1).kind, "game");
  assert.equal(id(topCards(tv, { last: "who-is-god" })[0]), "who-is-god");         // stopped halfway: the same one
  const w = new Set(["who-is-god"]); assert.equal(id(topCards(tv, { last: "who-is-god", watched: (x) => w.has(x) })[0]), tv.courses[0].items[1]);
  assert.ok(topCards(tv, { watched: () => true })[0].lesson);
  const s = seasonNow(tv, "2026-12-27"); assert.equal(topCards(tv, { season: s, watched: (x) => x === s.lessons[0].id })[0].lesson.id, s.lessons[1].id);
  assert.equal(lessonAfter(tv, tv.courses[0].items.at(-1)), null);
});

test("the search finds lessons only, and every idea finds some", () => {
  assert.equal(findLessons(tv, "virgin mary")[0].id, "who-is-mary"); assert.deepEqual(findLessons(tv, "zzz"), []); assert.deepEqual(findLessons(tv, " "), []);
  for (const w of IDEAS) assert.ok(findLessons(tv, w).length, w);
  assert.equal(KEYS.length, 28);
});

test("a lesson sent again keeps its last film until it is filmed again", () => {
  const l = { id: "a", lesson3d: "media/studio/2026/12/click-along-new.json" };
  assert.equal(filmOf(l, { films: ["click-along-new", "click-along-old"], of: { a: "click-along-old" } }), "click-along-new");
  assert.equal(filmOf(l, { films: ["click-along-old"], of: { a: "click-along-old" } }), "click-along-old");
  assert.equal(filmOf(l, { films: ["click-along-old"] }), null); assert.equal(filmOf(l, {}), null);
});
