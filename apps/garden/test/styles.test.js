import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STYLES, styleById, easterDate } from "../public/js/styles.js";
import * as S from "../public/js/kit/store.js";
import { createRunTracker, equippedItem, equipItem, isItemOpen, inSeason, nextUnlock, renderUnlockDock } from "../public/js/kit/unlocks.js";
import { DECOR_IDS } from "../public/js/decor.js";
import { hasOutfit } from "../public/js/outfits.js";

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

test("STYLES defines Abbey Classic starter plus 19 earnable 3D garden & outfit styles", () => {
  assert.equal(STYLES.length, 20);
  assert.equal(new Set(STYLES.map((s) => s.id)).size, STYLES.length, "style ids are unique");
  assert.equal(STYLES[0].id, "classic");
  assert.equal(STYLES[0].starter, true);
  assert.equal(styleById("unknown").id, "classic");

  for (const st of STYLES) {
    assert.ok(st.outfit?.robe && st.outfit?.apron && st.outfit?.trim, `${st.id} missing outfit palette`);
    assert.ok(st.day?.grass && st.night?.grass && st.day?.stone && st.night?.stone, `${st.id} missing day/night palette`);
    assert.ok(st.swatch && st.blurb && st.say, `${st.id} missing swatch/blurb/say`);
    const copy = `${st.name} ${st.short} ${st.blurb} ${st.say} ${st.goal?.title ?? ""} ${st.goal?.text ?? ""}`;
    assert.ok(!/\bfriend\b/i.test(copy), `${st.id} mentions friend`);
  }

  for (const st of STYLES.slice(1)) {
    assert.ok(st.goal?.title && st.goal?.text, `${st.id} missing achievement goal`);
  }
});

test("Garden Givers tracker unlocks milestone styles live and stage-star styles on finish", () => {
  withMemStorage(() => {
    S.init(`garden-style-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: STYLES, starsById, toast: false });

    assert.equal(equippedItem(S, STYLES, "gardenStyle", { starsById }).id, "classic");

    tracker.bump("shooed", 79);
    assert.equal(isItemOpen(styleById("sunflower"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("shooed", 1).map((x) => x.id), ["sunflower"]);

    assert.equal(tracker.bump("picked", 100)[0].id, "cottage");
    assert.equal(tracker.bump("delivered", 40)[0].id, "bees");
    assert.equal(tracker.bump("quick", 48)[0].id, "swift");

    equipItem(S, "gardenStyle", "feast");
    assert.equal(equippedItem(S, STYLES, "gardenStyle", { starsById }).id, "classic", "locked style falls back to classic");
    equipItem(S, "gardenStyle", "sunflower");
    assert.equal(equippedItem(S, STYLES, "gardenStyle", { starsById }).id, "sunflower");

    starsMap.garden = 3;
    starsMap.orchard = 3;
    starsMap.herbs = 3;
    starsMap.vigil = 3;
    starsMap.endless = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((x) => x.id);
    assert.deepEqual(stageUnlocked, ["francis", "autumn", "cloister", "starlight", "feast", "mary"]);
  });
});

test("sw.js precaches the style files, and every style has its scenery and its outfit", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["js/styles.js", "js/outfits.js", "js/decor.js", "js/kit/unlocks.js"]) assert.ok(sw.includes(`"${f}"`), `sw.js missing ${f}`);
  for (const st of STYLES.slice(1)) {
    assert.ok(DECOR_IDS.includes(st.id), `decor.js has no scene for "${st.id}"`);
    assert.ok(hasOutfit(st.id), `outfits.js has no outfit for "${st.id}"`);
  }
  const decor = fs.readFileSync(new URL("../public/js/decor.js", import.meta.url), "utf8");
  for (const id of DECOR_IDS) assert.ok(new RegExp(`\\n    ${id}\\(\\) \\{`).test(decor), `decor.js lists "${id}" but doesn't build it`);
});

test("the home dock stays one row: the next style to earn is the closest one", () => {
  withMemStorage(() => {
    S.init(`garden-style-next:${Math.random()}`);
    const starsById = () => 0;
    const tracker = createRunTracker({ S, items: STYLES, starsById, toast: false });
    tracker.bump("delivered", 30);
    tracker.bump("shooed", 10);
    assert.equal(nextUnlock(STYLES, { state: tracker.state(), starsById }).id, "bees");
    const html = renderUnlockDock({ items: STYLES, category: "gardenStyle", label: "Garden Style", S, starsById, compact: true });
    assert.equal((html.match(/<button/g) ?? []).length, 1, "one button, however many styles there are");
    assert.ok(html.includes("Honeybee Apiary") && html.includes("30 / 40"));
    const secret = renderUnlockDock({ items: STYLES, category: "gardenStyle", label: "Garden Style", S, starsById, compact: true, surprise: true });
    assert.ok(!secret.includes("Honeybee Apiary") && secret.includes("A surprise") && secret.includes("30 / 40"), "a surprise: how to earn it shows, its name does not");
  });
});

test("Christmas and Easter open by themselves in their seasons, and close again after", () => {
  const xmas = styleById("christmas"), easter = styleById("easter"), at = (y, m, d) => new Date(y, m - 1, d);
  assert.deepEqual([easterDate(2026), easterDate(2026, true), easterDate(2027), easterDate(2027, true)], [[3, 5], [3, 12], [2, 28], [4, 2]]);
  assert.deepEqual([at(2026, 12, 5), at(2026, 12, 6), at(2026, 12, 25), at(2027, 1, 6), at(2027, 1, 7)].map((d) => inSeason(xmas, d)), [false, true, true, true, false]);
  // 2027: Easter is March 28 in the West and May 2 in the East, so it runs from March 28 to June 20
  assert.deepEqual([at(2027, 3, 27), at(2027, 3, 28), at(2027, 5, 16), at(2027, 6, 20), at(2027, 6, 21)].map((d) => inSeason(easter, d)), [false, true, true, true, false]);
  assert.equal(inSeason(styleById("bees"), at(2026, 12, 25)), false);
  const open = isItemOpen(xmas, { state: { stats: {}, earned: {} }, starsById: () => 0 });
  assert.equal(open, inSeason(xmas), "open today only if it is the season today");
});

test("Mary's Garden opens with 2 stars on every stage", () => {
  const mary = styleById("mary"), all = { garden: 2, orchard: 3, herbs: 2, vigil: 2, endless: 2 };
  assert.equal(isItemOpen(mary, { state: { stats: {}, earned: {} }, starsById: (id) => all[id] }), true);
  assert.equal(isItemOpen(mary, { state: { stats: {}, earned: {} }, starsById: (id) => (id === "vigil" ? 1 : 2) }), false);
});
