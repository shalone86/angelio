import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STYLES, styleById } from "../public/js/styles.js";
import { STAGES } from "../public/js/stages.js";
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

test("STYLES defines 20 unique Convent Kitchen styles covering milestones and stage stars", () => {
  assert.equal(STYLES.length, 20);
  assert.equal(STYLES[0].id, "classic");
  assert.equal(STYLES[0].starter, true);
  assert.equal(styleById("unknown").id, "classic");

  const validStages = new Set(STAGES.map((s) => s.id));
  const ids = new Set();
  for (const st of STYLES) {
    assert.ok(!ids.has(st.id), `duplicate style id: ${st.id}`);
    ids.add(st.id);
    assert.equal(st.category, "kitchenStyle");
    assert.ok(st.swatch && st.blurb && st.say, `${st.id} missing swatch/blurb/say`);
    assert.ok(st.scene?.canopy && st.scene?.counterTop && st.scene?.counterTrim, `${st.id} missing canopy/counter palette`);
    assert.ok(st.scene?.chef?.apron && st.scene?.chef?.apronTrim, `${st.id} missing chef apron palette`);
    const copy = `${st.name} ${st.short} ${st.blurb} ${st.say} ${st.goal?.title ?? ""} ${st.goal?.text ?? ""}`;
    assert.ok(!/\bfriend\b/i.test(copy), `${st.id} mentions friend`);
    if (st.goal?.stage) assert.ok(validStages.has(st.goal.stage), `invalid stage ${st.goal.stage}`);
  }

  for (const st of STYLES.slice(1)) {
    assert.ok(st.goal?.title && st.goal?.text, `${st.id} missing goal copy`);
  }
});

test("Convent Kitchen tracker unlocks milestone styles live and stage 3-star styles on finish", () => {
  withMemStorage(() => {
    S.init(`kitchen-styles-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: STYLES, starsById, toast: false });

    assert.equal(equippedItem(S, STYLES, "kitchenStyle", { starsById }).id, "classic");

    tracker.bump("dishes", 31);
    assert.equal(isItemOpen(styleById("herb"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("dishes", 1).map((x) => x.id), ["herb"]);

    assert.equal(tracker.bump("chops", 60)[0].id, "chop");
    assert.equal(tracker.bump("sideDrinks", 12)[0].id, "kettle");
    assert.equal(tracker.maxStat("bestStreak", 7)[0].id, "streak");

    equipItem(S, "kitchenStyle", "jubilee");
    assert.equal(equippedItem(S, STYLES, "kitchenStyle", { starsById }).id, "classic", "locked style falls back to classic");
    equipItem(S, "kitchenStyle", "herb");
    assert.equal(equippedItem(S, STYLES, "kitchenStyle", { starsById }).id, "herb");

    for (const st of STAGES) starsMap[st.id] = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((x) => x.id);
    assert.deepEqual(stageUnlocked, ["citrus", "marian", "terracotta", "banquet", "jubilee", "joseph", "harvest", "monastery", "nonna", "snowy"]);
  });
});

test("the new styles' goals use every stat and stages the game tracks, and four styles open in their season", () => {
  const stats = new Set(STYLES.map((s) => s.goal?.stat).filter(Boolean)), stages = new Set(STYLES.map((s) => s.goal?.stage).filter(Boolean));
  for (const stat of ["dishes", "chops", "sideDrinks", "bestStreak"]) assert.ok(stats.has(stat), `no style uses ${stat}`);
  for (const stage of ["cold", "chop", "melt", "measure", "bake", "blend", "roast", "endless"]) assert.ok(stages.has(stage), `no style uses ${stage}`);
  const seasonal = STYLES.filter((s) => s.season).map((s) => s.id);
  assert.deepEqual(seasonal, ["christmas", "easter", "advent", "lent"]);
  const open = (id, d) => isItemOpen(styleById(id), { state: { stats: {}, earned: {} }, starsById: () => 0 }, d);
  assert.equal(styleById("christmas").season(new Date(2026, 11, 20)), true);
  assert.equal(styleById("christmas").season(new Date(2026, 5, 20)), false);
  assert.equal(typeof open("lent"), "boolean");
  for (const st of STYLES) assert.ok(/^url\("data:image\/svg/.test(st.swatch), `${st.id}: no little pot and kettle on its tile`);
});

test("sw.js precaches styles.js + kit/unlocks.js and scene/app/coop-view wire them cleanly", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/styles.js"'), "sw.js missing js/styles.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const scene = fs.readFileSync(new URL("../public/js/scene.js", import.meta.url), "utf8");
  assert.match(scene, /from\s+["']\.\/styles\.js["']/);
  assert.match(scene, /styleId\s*=\s*["']classic["']/);
  assert.match(scene, /look\?\.voxelMap/);

  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  const coop = fs.readFileSync(new URL("../public/js/coop-view.js", import.meta.url), "utf8");
  assert.ok(!/\bfriend\b/i.test(app), "app.js mentions friend");
  assert.ok(!/\bfriend\b/i.test(coop), "coop-view.js mentions friend");
  for (const sym of ["renderUnlockDock", "wireUnlockDock", "createRunTracker", "mountUnlockReveal", "clearToasts"]) {
    assert.ok(app.includes(sym), `app.js missing ${sym}`);
  }
  assert.ok(coop.includes("createRunTracker") && coop.includes("mountUnlockReveal"), "coop-view.js missing unlocks wiring");
});
