import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RACKS, OLD_GLASS, glassOf, rackById, christmasSeason, easterSeason, adventSeason, lentSeason } from "../public/js/racks.js";
import * as S from "../public/js/kit/store.js";
import { createRunTracker, equippedItem, equipItem, isItemOpen } from "../public/js/kit/unlocks.js";

function withMemStorage(fn) {
  const mem = {};
  const prev = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; },
  };
  try {
    return fn(mem);
  } finally {
    if (prev === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prev;
  }
}

test("RACKS defines Parish Classic starter plus 19 earnable 3D rack styles", () => {
  assert.equal(RACKS.length, 20);
  assert.equal(new Set(RACKS.map((r) => r.id)).size, 20);
  assert.equal(new Set(RACKS.map((r) => r.name)).size, 20);
  assert.equal(RACKS[0].id, "classic");
  assert.equal(RACKS[0].starter, true);
  assert.equal(rackById("unknown").id, "classic");

  for (const r of RACKS.slice(1)) {
    assert.ok(r.goal?.title && r.goal?.text, `${r.id} missing achievement goal`);
    assert.ok(r.swatch && r.blurb && r.say, `${r.id} missing swatch/blurb/say`);
  }
});

test("Candle Rack tracker unlocks milestone racks live and stage-star racks on finish", () => {
  withMemStorage(() => {
    S.init(`rack-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: RACKS, starsById, toast: false });

    assert.equal(equippedItem(S, RACKS, "rack", { starsById }).id, "classic");

    tracker.bump("lit", 79);
    assert.equal(isItemOpen(rackById("wrought"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("lit", 1).map((r) => r.id), ["wrought"]);

    tracker.bump("jit", 39);
    assert.equal(tracker.bump("jit", 1)[0].id, "brass");

    assert.equal(tracker.bump("lampTends", 48)[0].id, "ruby");
    assert.equal(tracker.bump("chains", 24)[0].id, "marble");

    equipItem(S, "rack", "emerald");
    assert.equal(equippedItem(S, RACKS, "rack", { starsById }).id, "classic", "locked rack falls back to classic");
    equipItem(S, "rack", "wrought");
    assert.equal(equippedItem(S, RACKS, "rack", { starsById }).id, "wrought");

    starsMap.liturgy = 3;
    starsMap.christmas = 3;
    starsMap.pascha = 3;
    starsMap.adoration = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((r) => r.id);
    assert.deepEqual(stageUnlocked, ["byzantine", "christmas", "pascha", "vigil", "corpus", "souls"]);
  });
});

test("sw.js precaches racks.js + kit/unlocks.js and church.js implements all rack styles", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/racks.js"'), "sw.js missing js/racks.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const church = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8") + fs.readFileSync(new URL("../public/js/rack-shapes.js", import.meta.url), "utf8");
  for (const r of RACKS.slice(1)) {
    assert.ok(church.includes(`"${r.id}"`) || church.includes(`${r.id}:`), `church.js / rack-shapes.js missing rackStyle "${r.id}"`);
  }
});

test("every earnable style has a goal a player can reach, using only what the game counts", () => {
  const stats = new Set(["lit", "jit", "lampTends", "chains"]), stages = new Set(["sunday", "liturgy", "christmas", "pascha", "adoration"]);
  for (const r of RACKS.filter((x) => !x.starter)) {
    const g = r.goal; assert.ok(g?.title && g?.text, `${r.id} has no goal`);
    if (g.stat) { assert.ok(stats.has(g.stat), `${r.id}: nobody counts "${g.stat}"`); assert.ok(g.target >= 1 && g.target <= 500); }
    else { assert.ok(stages.has(g.stage), `${r.id}: no stage ${g.stage}`); assert.ok([2, 3].includes(g.stars)); }
    assert.ok(!/^[\u{1F900}-\u{1FAFF}]/u.test(r.icon), `${r.id}: a newer emoji`);
  }
  assert.ok(Math.min(...RACKS.filter((r) => r.goal?.stat).map((r) => r.goal.target)) <= 15, "an easy one to start");
});

test("Christmas and Pascha, Advent and Lent open for everyone in their season, and only then", () => {
  for (const id of ["christmas", "pascha", "advent", "lent"]) assert.equal(typeof rackById(id).season, "function");
  assert.equal(christmasSeason(new Date(2026, 11, 20)), true); assert.equal(christmasSeason(new Date(2026, 5, 1)), false);
  assert.equal(easterSeason(new Date(2026, 3, 10)), true); assert.equal(easterSeason(new Date(2026, 8, 1)), false);
  assert.equal(adventSeason(new Date(2026, 11, 3)), true); assert.equal(adventSeason(new Date(2026, 10, 28)), false); assert.equal(adventSeason(new Date(2026, 11, 25)), false);
  assert.equal(lentSeason(new Date(2026, 1, 18)), true); assert.equal(lentSeason(new Date(2026, 1, 17)), false); assert.equal(lentSeason(new Date(2026, 3, 4)), true); assert.equal(lentSeason(new Date(2026, 3, 5)), false);
  const none = { state: { earned: {}, stats: {} }, starsById: () => 0 };
  for (const id of ["christmas", "pascha", "advent", "lent"]) assert.equal(isItemOpen(rackById(id), none), Boolean(rackById(id).season(new Date())), `${id}: open by the calendar`);
  assert.equal(isItemOpen(rackById("may"), none), false);
});

test("each style's tile shows little candles in that style's glass colors, drawn into its swatch", () => {
  const church = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8");
  // the older ten colors are copied from church.js: they must agree
  const block = church.slice(church.indexOf("const GLASS_PALETTES = {"), church.indexOf("const RACK_WAX"));
  for (const [id, cols] of Object.entries(OLD_GLASS)) assert.ok(block.includes(`${id}: ${JSON.stringify(cols).replace(/,/g, ", ")}`), `${id} glass colors match church.js`);
  for (const r of RACKS) {
    assert.equal(glassOf(r.id).length, 3, `${r.id} has three glass colors`);
    assert.ok(r.swatch.startsWith('url("data:image/svg+xml,'), `${r.id} swatch starts with the candles picture`);
    assert.ok(r.swatch.includes("linear-gradient("), `${r.id} keeps its own gradient under the candles`);
    const svg = decodeURIComponent(r.swatch.slice(r.swatch.indexOf(",") + 1, r.swatch.indexOf('")')));
    for (const c of glassOf(r.id)) assert.ok(svg.includes(`fill="${c}"`), `${r.id} draws ${c}`);
    assert.ok(!/[<>]/.test(r.swatch), `${r.id} swatch is safe inside a style attribute`);
  }
});
