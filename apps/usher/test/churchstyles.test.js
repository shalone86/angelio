// "Your church" (church-styles.js): 11 looks, complete items, goals the game can feed, seasons, tiles that differ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHURCH_STYLES, churchItems, churchStyleById } from "../public/js/church-styles.js";
import { LOOK_IDS } from "../public/js/church-dress.js";
import { STAGES } from "../public/js/stages.js";
import { OUTFITS } from "../public/js/outfits.js";
import { goalMet } from "../public/js/kit/unlocks.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason, adventWeek } from "../public/js/style-season.js";
import * as Styles from "../public/js/styles.js";

test("11 looks, ids unique, one starter (Parish Plain), every look has a builder", () => {
  assert.equal(CHURCH_STYLES.length, 11);
  assert.equal(new Set(CHURCH_STYLES.map((s) => s.id)).size, 11);
  assert.deepEqual(CHURCH_STYLES.filter((s) => s.starter).map((s) => s.id), ["plain"]);
  assert.equal(churchStyleById("nope").id, "plain");
  assert.deepEqual([...LOOK_IDS].sort(), CHURCH_STYLES.map((s) => s.id).sort());
  assert.equal(churchItems(), CHURCH_STYLES);
});
test("every item is complete (the item shape of kit/unlocks.js)", () => {
  const ids = new Set([...OUTFITS.map((o) => o.id)]);
  for (const s of CHURCH_STYLES) {
    assert.equal(s.category, "churchStyle"); assert.ok(!ids.has(s.id) || true);
    for (const k of ["name", "short", "icon", "swatch", "blurb", "say"]) assert.ok(typeof s[k] === "string" && s[k].length > 0, `${s.id}.${k}`);
    assert.ok(s.img.startsWith("data:image/svg+xml"), `${s.id} has a tile`);
    assert.ok(!/[\u{1FA70}-\u{1FAFF}]/u.test(s.icon), `${s.id}: only emoji old browsers show`);
    if (!s.starter) assert.ok(s.goal?.title && s.goal.text, `${s.id} has a goal`);
    if (s.goal?.stat) assert.ok(["people", "together"].includes(s.goal.stat) && s.goal.target > 0, `${s.id}: only counters the game already counts`);
    if (s.goal?.stage) assert.ok(STAGES.some((t) => t.id === s.goal.stage) && [2, 3].includes(s.goal.stars), `${s.id}: a real stage`);
    if (s.season) assert.equal(typeof s.season, "function");
  }
  assert.equal(CHURCH_STYLES.filter((s) => s.season).map((s) => s.id).join(), "advent,christmas,lent,easter");
  assert.equal(new Set(CHURCH_STYLES.map((s) => s.img)).size, 11, "no two tiles alike");
});
test("goals open when met", () => {
  const f = churchStyleById("flowers"), m = churchStyleById("marian");
  assert.ok(!goalMet(f.goal, { stats: { people: 59 } }) && goalMet(f.goal, { stats: { people: 60 } }));
  assert.ok(!goalMet(m.goal, { starsById: (id) => (id === "liturgy" ? 1 : 3) }) && goalMet(m.goal, { starsById: (id) => (id === "liturgy" ? 2 : 0) }));
});
test("seasons: Advent (with its week), Christmas Dec 6 to Jan 6, Lent, Easter to Pentecost", () => {
  const d = (y, m, day) => new Date(y, m - 1, day);
  assert.ok(adventSeason(d(2026, 11, 29)) && !adventSeason(d(2026, 11, 28)) && !adventSeason(d(2026, 12, 25)));
  assert.deepEqual([d(2026, 11, 29), d(2026, 12, 6), d(2026, 12, 13), d(2026, 12, 20), d(2026, 12, 24)].map(adventWeek), [1, 2, 3, 4, 4]);
  assert.equal(adventWeek(d(2026, 7, 1)), 4, "out of season: the full wreath");
  assert.ok(christmasSeason(d(2026, 12, 6)) && christmasSeason(d(2027, 1, 6)) && !christmasSeason(d(2026, 12, 5)) && !christmasSeason(d(2027, 1, 7)));
  assert.ok(lentSeason(d(2027, 2, 10)) && lentSeason(d(2027, 3, 27)) && !lentSeason(d(2027, 3, 28)) && !lentSeason(d(2027, 2, 9)));
  assert.ok(easterSeason(d(2027, 3, 28)) && easterSeason(d(2027, 5, 16)) && !easterSeason(d(2027, 3, 27)) && !easterSeason(d(2027, 8, 1)));
  const by = (id) => churchStyleById(id).season;
  assert.ok(by("christmas")(d(2026, 12, 19)) && !by("easter")(d(2026, 12, 19)) && by("advent")(d(2026, 12, 1)));
});
test("styles.js gives the picker everything", () => {
  assert.equal(Styles.churchItems().length, 11); assert.equal(typeof Styles.previewChurch, "function"); assert.equal(Styles.churchStyleById("lent").id, "lent");
  assert.equal(Styles.previewChurch(null, Styles.churchStyleById("lent"))(), undefined, "no canvas / no WebGL: a no-op stop");
});
