import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RACKS, rackById } from "../public/js/racks.js";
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

test("RACKS defines Parish Classic starter plus 9 earnable 3D rack styles", () => {
  assert.equal(RACKS.length, 10);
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

    equipItem(S, "rack", "christmas");
    assert.equal(equippedItem(S, RACKS, "rack", { starsById }).id, "classic", "locked rack falls back to classic");
    equipItem(S, "rack", "wrought");
    assert.equal(equippedItem(S, RACKS, "rack", { starsById }).id, "wrought");

    starsMap.liturgy = 3;
    starsMap.christmas = 3;
    starsMap.pascha = 3;
    starsMap.adoration = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((r) => r.id);
    assert.deepEqual(stageUnlocked, ["byzantine", "christmas", "pascha", "vigil"]);
  });
});

test("sw.js precaches racks.js + kit/unlocks.js and church.js implements all rack styles", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/racks.js"'), "sw.js missing js/racks.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const church = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8");
  for (const r of RACKS.slice(1)) {
    assert.ok(church.includes(`"${r.id}"`), `church.js missing rackStyle "${r.id}"`);
  }
});
