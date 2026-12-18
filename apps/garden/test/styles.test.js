import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STYLES, styleById } from "../public/js/styles.js";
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

test("STYLES defines Abbey Classic starter plus 9 earnable 3D garden & outfit styles", () => {
  assert.equal(STYLES.length, 10);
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
    assert.deepEqual(stageUnlocked, ["francis", "autumn", "cloister", "starlight", "feast"]);
  });
});

test("sw.js precaches styles.js + kit/unlocks.js and plot.js implements all style IDs", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/styles.js"'), "sw.js missing js/styles.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const plot = fs.readFileSync(new URL("../public/js/plot.js", import.meta.url), "utf8");
  for (const st of STYLES.slice(1)) {
    assert.ok(plot.includes(`"${st.id}"`), `plot.js missing styleId "${st.id}"`);
  }
});
