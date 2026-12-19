import { test } from "node:test";
import assert from "node:assert/strict";
import { easter, adventStart, christmasSeason, easterSeason, adventSeason, lentSeason, adventWeek } from "../public/js/season.js";
import { TABLES } from "../public/js/tables.js";
import { isItemOpen } from "../public/js/kit/unlocks.js";

test("Easter and the first Sunday of Advent fall where they should", () => {
  assert.equal(easter(2026).toDateString(), new Date(2026, 3, 5).toDateString());
  assert.equal(easter(2027).toDateString(), new Date(2027, 2, 28).toDateString());
  assert.equal(adventStart(2026).toDateString(), new Date(2026, 10, 29).toDateString());
  assert.equal(adventStart(2027).toDateString(), new Date(2027, 10, 28).toDateString());
});

test("Christmas, Easter, Advent and Lent are open in their season, and only then", () => {
  assert.equal(christmasSeason(new Date(2026, 11, 20)), true); assert.equal(christmasSeason(new Date(2026, 11, 5)), false);
  assert.equal(christmasSeason(new Date(2027, 0, 6)), true); assert.equal(christmasSeason(new Date(2027, 0, 7)), false); assert.equal(christmasSeason(new Date(2026, 5, 1)), false);
  assert.equal(easterSeason(new Date(2026, 3, 10)), true); assert.equal(easterSeason(new Date(2026, 3, 4)), false); assert.equal(easterSeason(new Date(2026, 8, 1)), false);
  assert.equal(adventSeason(new Date(2026, 11, 3)), true); assert.equal(adventSeason(new Date(2026, 10, 28)), false); assert.equal(adventSeason(new Date(2026, 11, 25)), false);
  assert.equal(lentSeason(new Date(2026, 1, 18)), true); assert.equal(lentSeason(new Date(2026, 1, 17)), false);
  assert.equal(lentSeason(new Date(2026, 3, 4)), true); assert.equal(lentSeason(new Date(2026, 3, 5)), false);
});

test("the wreath lights one more candle each week of Advent (and three out of season)", () => {
  assert.equal(adventWeek(new Date(2026, 10, 29)), 1); assert.equal(adventWeek(new Date(2026, 11, 5)), 1);
  assert.equal(adventWeek(new Date(2026, 11, 6)), 2); assert.equal(adventWeek(new Date(2026, 11, 13)), 3); assert.equal(adventWeek(new Date(2026, 11, 20)), 4);
  assert.equal(adventWeek(new Date(2026, 11, 24)), 4); assert.equal(adventWeek(new Date(2026, 5, 1)), 3);
});

test("the four seasonal tables are open to everyone in their season, and earned for keeps otherwise", () => {
  const by = Object.fromEntries(TABLES.map((t) => [t.id, t]));
  for (const id of ["christmas", "easter", "advent", "lent"]) assert.equal(typeof by[id].season, "function", `${id} opens in season`);
  assert.equal(by.christmas.season(new Date(2026, 11, 20)), true);
  assert.equal(by.lent.season(new Date(2026, 11, 20)), false);
  const none = { state: { stats: {}, earned: {} }, starsById: () => 0 };
  assert.equal(isItemOpen(by.christmas, none), christmasSeason(new Date()), "closed outside its season until its goal is met");
  assert.equal(isItemOpen(by.lent, { ...none, state: { stats: { sharpEyes: 10 }, earned: {} } }), true, "its goal opens it for keeps");
});
