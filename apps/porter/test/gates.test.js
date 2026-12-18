import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GATES, gateById } from "../public/js/gates.js";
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

test("GATES defines Abbey Stone starter plus 19 earnable 3D gatehouse styles with house-neutral wording", () => {
  assert.equal(GATES.length, 20);
  assert.equal(GATES[0].id, "classic");
  assert.equal(GATES[0].starter, true);
  assert.equal(gateById("unknown").id, "classic");

  for (const g of GATES.slice(1)) {
    assert.ok(g.goal?.title && g.goal?.text, `${g.id} missing achievement goal`);
    assert.ok(g.swatch && g.blurb && g.say, `${g.id} missing swatch/blurb/say`);
  }

  // Keep wording compatible with both brothers' monastery & sisters' convent, and never use "friend".
  for (const g of GATES) {
    const copy = `${g.name} ${g.short} ${g.blurb} ${g.say} ${g.goal?.title ?? ""} ${g.goal?.text ?? ""}`;
    assert.ok(!/\b(brother|monk|monastery|abbot|friend)\b/i.test(copy), `${g.id} wording clash: ${copy}`);
  }
});

test("Porter gatehouse tracker unlocks milestone gates live and stage-star gates on finish", () => {
  withMemStorage(() => {
    S.init(`gate-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: GATES, starsById, toast: false });

    assert.equal(equippedItem(S, GATES, "gate", { starsById }).id, "classic");

    tracker.bump("welcomed", 59);
    assert.equal(isItemOpen(gateById("cobble"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("welcomed", 1).map((g) => g.id), ["cobble"]);

    tracker.bump("sent", 59);
    assert.equal(tracker.bump("sent", 1)[0].id, "rose");

    assert.equal(tracker.bump("quick", 48)[0].id, "lanterns");
    assert.equal(tracker.bump("specials", 40)[0].id, "sunflower");
    assert.equal(tracker.maxStat("streak", 15)[0].id, "belfry");

    equipItem(S, "gate", "feast");
    assert.equal(equippedItem(S, GATES, "gate", { starsById }).id, "classic", "locked gate falls back to classic");
    equipItem(S, "gate", "rose");
    assert.equal(equippedItem(S, GATES, "gate", { starsById }).id, "rose");

    starsMap.sunday = 3;
    starsMap.guests = 3;
    starsMap.night = 3;
    starsMap.feast = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((g) => g.id);
    assert.deepEqual(stageUnlocked, ["roman", "byzantine", "winter", "feast", "easter", "desert", "mountain", "castle"]);
  });
});

test("sw.js precaches gates.js + kit/unlocks.js and gate.js implements all gatehouse styles", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/gates.js"'), "sw.js missing js/gates.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const gate = fs.readFileSync(new URL("../public/js/gate.js", import.meta.url), "utf8");
  for (const g of GATES.slice(1)) {
    assert.ok(new RegExp(`\\b${g.id}\\b`).test(gate), `gate.js has no palette for gateStyle "${g.id}"`);
  }
});
