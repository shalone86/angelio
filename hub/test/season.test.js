import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { easter, seasonOn, adventStart, baptismOfTheLord, cleanSeasons, guessSeasons, seasonsOf, matchesSeason, SEASONS } from "../public/js/season.js";

const iso = (t) => new Date(t).toISOString().slice(0, 10);
const on = (d) => seasonOn(d).id;

test("Easter dates 2025-2030 (anonymous Gregorian algorithm)", () => {
  const want = { 2025: "04-20", 2026: "04-05", 2027: "03-28", 2028: "04-16", 2029: "04-01", 2030: "04-21" };
  for (const [y, md] of Object.entries(want)) assert.equal(iso(easter(+y)), `${y}-${md}`);
});
test("Advent starts on the 4th Sunday before Christmas", () => {
  const want = { 2025: "11-30", 2026: "11-29", 2027: "11-28", 2028: "12-03", 2029: "12-02", 2030: "12-01" };
  for (const [y, md] of Object.entries(want)) assert.equal(iso(adventStart(+y)), `${y}-${md}`);
});
test("Baptism of the Lord, US rule (Monday when Epiphany is Jan 7 or 8)", () => {
  const want = { 2025: "01-12", 2026: "01-11", 2027: "01-10", 2028: "01-09", 2029: "01-08", 2030: "01-13" };
  for (const [y, md] of Object.entries(want)) assert.equal(iso(baptismOfTheLord(+y)), `${y}-${md}`);
});
test("the season on known days", () => {
  const cases = [
    ["2026-11-28", "ordinary"], ["2026-11-29", "advent"], ["2026-11-30", "advent"], ["2026-12-24", "advent"],
    ["2026-12-25", "christmas"], ["2027-01-01", "christmas"], ["2027-01-10", "christmas"], ["2027-01-11", "ordinary"],
    ["2029-01-08", "christmas"], ["2029-01-09", "ordinary"], ["2028-12-31", "christmas"],
    ["2027-02-09", "ordinary"], ["2027-02-10", "lent"], ["2027-03-20", "lent"], // Ash Wednesday 2027 is Feb 10
    ["2027-03-21", "holyweek"], ["2027-03-27", "holyweek"], ["2027-03-28", "easter"], ["2027-05-16", "easter"], ["2027-05-17", "ordinary"],
    ["2026-02-18", "lent"], ["2026-04-05", "easter"], ["2026-05-24", "easter"], ["2026-05-25", "ordinary"],
    ["2025-12-01", "advent"], ["2030-04-21", "easter"], ["2030-03-06", "lent"],
  ];
  for (const [d, id] of cases) assert.equal(on(d), id, d);
  assert.equal(on(new Date(2026, 10, 30)), "advent"); // a Date uses its local day
  assert.equal(on("not a date"), "ordinary");
  assert.equal(on("2026-02-31"), "ordinary");
  assert.equal(SEASONS.holyweek.parent, "lent");
});
test("every season has a label, emoji, color and read-aloud lines", () => {
  for (const s of Object.values(SEASONS)) { assert.ok(s.label && s.emoji && /^#[0-9a-f]{6}$/i.test(s.color)); if (s.id !== "ordinary") assert.ok(s.lines.length >= 3); }
});

test("the keyword guess", () => {
  const g = (title, tags = []) => guessSeasons({ title, tags });
  assert.deepEqual(g("What is an Advent Wreath?"), ["advent"]);
  assert.deepEqual(g("What is a Jesse Tree?"), ["advent"]);
  assert.deepEqual(g("What are Nativity Scenes?"), ["christmas"]);
  assert.deepEqual(g("What is Epiphany?"), ["christmas"]);
  assert.deepEqual(g("What are the Stations of the Cross?"), ["lent"]);
  assert.deepEqual(g("What is Ash Wednesday?"), ["lent"]);
  assert.deepEqual(g("Palm Sunday"), ["lent", "holyweek"]);
  assert.deepEqual(g("The Empty Tomb"), ["easter"]);
  assert.deepEqual(g("Something", ["easter"]), ["easter"]); // tags count
  assert.deepEqual(g("Sign of the Cross"), []); // "cross" alone is not Lent
  assert.deepEqual(g("How to wash your hands"), []); // whole words only
  assert.deepEqual(g("Excellent Angels"), []);
});
test("an explicit tag always wins; an empty list means never seasonal", () => {
  assert.deepEqual(seasonsOf({ title: "What is Lent?", seasons: ["advent"] }), ["advent"]);
  assert.deepEqual(seasonsOf({ title: "What is Lent?", seasons: [] }), []);
  assert.deepEqual(seasonsOf({ title: "What is Lent?" }), ["lent"]);
  assert.deepEqual(seasonsOf({ title: "What is Lent?", seasons: ["bogus"] }), ["lent"]); // only junk: ignored, so guess
  assert.deepEqual(seasonsOf({ title: "Plain", seasons: ["easter", "bogus", "easter"] }), ["easter"]);
  assert.deepEqual(seasonsOf({ title: "Plain", seasons: "advent" }), []);
  assert.equal(matchesSeason({ title: "x", seasons: ["lent"] }, "holyweek"), true); // Holy Week takes Lent's things too
  assert.equal(matchesSeason({ title: "x", seasons: ["holyweek"] }, "lent"), false);
  assert.equal(matchesSeason({ title: "What is Lent?" }, "ordinary"), false);
});
test("cleanSeasons drops unknown values and non-lists", () => {
  assert.deepEqual(cleanSeasons(["lent", "x", 5, "advent", "lent"]), ["advent", "lent"]);
  assert.equal(cleanSeasons("lent"), undefined);
  assert.equal(cleanSeasons(null), undefined);
});
test("today's library: each season has something to show", () => {
  const lib = JSON.parse(fs.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url), "utf8"));
  for (const id of ["advent", "christmas", "lent", "holyweek", "easter"]) {
    const n = [...lib.courses, ...lib.albums, ...lib.lessons, ...lib.songs].filter((x) => matchesSeason(x, id)).length;
    assert.ok(n >= 2, `${id}: ${n}`);
  }
});

import { eligible, ofTheDay } from "../public/js/day-picks.js";
import fs2 from "node:fs";
test("home 'of the day' picks are season-aware", () => {
  const lib = JSON.parse(fs2.readFileSync(new URL("../../apps/watch/public/data/library.json", import.meta.url)));
  const lessons = lib.lessons.filter((x) => !x.hidden);
  assert.ok(lessons.some((l) => /lent/i.test(l.title)));
  for (let d = 1; d <= 24; d++) {
    const day = `2026-12-${String(d).padStart(2, "0")}`;
    for (const salt of [0, 3, 5]) {
      const p = ofTheDay(lessons, salt, day);
      assert.ok(p, day);
      assert.ok(!seasonsOf(p).includes("lent"), `${day}: ${p.title}`);
      assert.ok(matchesSeason(p, "advent"), `${day}: ${p.title}`);
    }
  }
  for (const day of ["2027-02-15", "2027-03-01"]) {
    const pool = eligible(lessons, day);
    assert.ok(pool.length && pool.every((x) => matchesSeason(x, "lent")), day);
  }
  assert.equal(eligible(lessons, "2027-07-15"), lessons); // Ordinary Time unchanged
});

test("storyOrder: Christmas lessons in story order, other 3D lessons next, old videos last", async () => {
  const { storyOrder } = await import("../public/js/season.js");
  const L = [{ id: "old-a" }, { id: "what-is-theophany-3d", lesson3d: "x" }, { id: "new-3d", lesson3d: "x" }, { id: "what-is-christmas-3d", lesson3d: "x" }, { id: "old-b" }];
  assert.deepEqual(storyOrder(L, "christmas").map((l) => l.id), ["what-is-christmas-3d", "what-is-theophany-3d", "new-3d", "old-a", "old-b"]);
  assert.equal(storyOrder(L, "advent"), L);
});

test("christmasComing: Dec 17 through Christmas Eve", async () => {
  const { christmasComing } = await import("../public/js/season.js");
  assert.deepEqual(["2026-12-16", "2026-12-17", "2026-12-24", "2026-12-25", "2027-01-03"].map((d) => christmasComing(d)), [false, true, true, false, false]);
});

test("a holy day's lesson is out from a week before until the day is over, and every one gets its days", async () => {
  const { holyDayOn, HOLY_DAYS } = await import("../public/js/season.js");
  const L = HOLY_DAYS.map((h) => ({ id: h.lesson })), at = (d, list = L) => { const h = holyDayOn(list, d); return h && `${h.lesson.id} ${h.label}`; };
  const only = (id) => [{ id }];
  // 2027: Ash Wednesday is February 10, Easter March 28, the Ascension May 6 (or Sunday, May 9), Pentecost May 16
  const ash = only("what-is-ash-wednesday-3d");
  assert.deepEqual(["2027-02-02", "2027-02-03", "2027-02-10", "2027-02-11"].map((d) => at(d, ash)), [null, "what-is-ash-wednesday-3d Get ready for Ash Wednesday", "what-is-ash-wednesday-3d Today is Ash Wednesday", null]);
  const asc = only("what-is-the-ascension");
  assert.deepEqual(["2027-04-28", "2027-04-29", "2027-05-06", "2027-05-09", "2027-05-10"].map((d) => at(d, asc)?.replace("what-is-the-ascension ", "") ?? null), [null, "Get ready for the Ascension", "Today is the Ascension", "Celebrate the Ascension", null]);
  // New Year's Day starts in the old year; Christmas Day itself belongs to Christmas
  assert.equal(at("2026-12-25"), "what-is-christmas-3d Today is Christmas");
  assert.equal(at("2026-12-26"), "new-years-day-3d Get ready for New Year's Day");
  assert.equal(at("2027-07-15"), null);
  assert.equal(holyDayOn([{ id: "what-is-christmas-3d", hidden: true }], "2026-12-25"), null);   // hidden or not in the library: never
  for (const y of [2027, 2028, 2035]) { // each is up on its own day (unless two share it) and on at least three days in all
    const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(y - 1, 11, 26 + i)).toISOString().slice(0, 10)), n = {};
    for (const d of days) { const h = holyDayOn(L, d); if (h) n[h.name] = (n[h.name] ?? 0) + 1; }
    for (const h of HOLY_DAYS) assert.ok(n[h.name] >= 3, `${y} ${h.name} ${n[h.name]}`);
  }
});
