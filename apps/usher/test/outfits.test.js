import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { OUTFITS, outfitById } from "../public/js/outfits.js";
import { USHERS, usherById } from "../public/js/ushers.js";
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

test("OUTFITS defines Parish Classic starter plus 9 earnable 3D usher outfits", () => {
  assert.equal(OUTFITS.length, 10);
  assert.equal(OUTFITS[0].id, "classic");
  assert.equal(OUTFITS[0].starter, true);
  assert.equal(outfitById("unknown").id, "classic");

  for (const o of OUTFITS) {
    for (const k of ["coat", "vest", "pants", "shoes", "trim", "accent", "swatch", "blurb", "say"]) {
      assert.ok(o[k], `${o.id} missing ${k}`);
    }
    const copy = `${o.name} ${o.short} ${o.blurb} ${o.say} ${o.goal?.title ?? ""} ${o.goal?.text ?? ""}`;
    assert.ok(!/\bfriend\b/i.test(copy), `${o.id} mentions friend`);
    assert.ok(!/\b(hat|cap|beret|plume|helmet)\b/i.test(copy), `${o.id} mentions headwear: ${copy}`);
  }

  for (const o of OUTFITS.slice(1)) {
    assert.ok(o.goal?.title && o.goal?.text, `${o.id} missing achievement goal`);
  }
});

test("Usher outfit tracker unlocks milestone outfits live and stage-star outfits on finish", () => {
  withMemStorage(() => {
    S.init(`outfit-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: OUTFITS, starsById, toast: false });

    assert.equal(equippedItem(S, OUTFITS, "outfit", { starsById }).id, "classic");

    tracker.bump("people", 79);
    assert.equal(isItemOpen(outfitById("navy"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("people", 1).map((o) => o.id), ["navy"]);

    assert.equal(tracker.bump("together", 40)[0].id, "crimson");
    assert.equal(tracker.bump("scoots", 48)[0].id, "emerald");
    assert.equal(tracker.bump("quick", 32)[0].id, "swift");

    equipItem(S, "outfit", "pascha");
    assert.equal(equippedItem(S, OUTFITS, "outfit", { starsById }).id, "classic", "locked outfit falls back to classic");
    equipItem(S, "outfit", "navy");
    assert.equal(equippedItem(S, OUTFITS, "outfit", { starsById }).id, "navy");

    starsMap.sunday = 3;
    starsMap.liturgy = 3;
    starsMap.christmas = 3;
    starsMap.pascha = 3;
    starsMap.adoration = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((o) => o.id);
    assert.deepEqual(stageUnlocked, ["knights", "byzantine", "christmas", "pascha", "vigil"]);
  });
});

test("sw.js precaches outfits.js + kit/unlocks.js and nave.js implements all outfit IDs", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/outfits.js"'), "sw.js missing js/outfits.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const nave = fs.readFileSync(new URL("../public/js/nave.js", import.meta.url), "utf8"), pieces = fs.readFileSync(new URL("../public/js/outfit-pieces.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/outfit-pieces.js"') && nave.includes("outfitPieces("), "the outfit pieces are one module, in the game and in sw.js");
  for (const o of OUTFITS.slice(1)) {
    assert.ok(pieces.includes(`"${o.id}"`), `outfit-pieces.js missing outfitId "${o.id}"`);
  }
  for (const u of USHERS) assert.ok(u.model?.length === 4, `${u.id} has no model in ushers.js (nave.js reads it)`);
  assert.ok(nave.includes("usherById(id)") && nave.includes("outfitMap(who, outfit)"));
  assert.match(pieces, /if \(woman\)\s*\{/, "ladies church hats/veils stay gated to women & girls");
});

test("USHERS provides paired man/boy and woman/girl variants for every usher role", () => {
  assert.equal(USHERS.length, 12); // (the four paired roles, then four more with their own tests/ushers.test.js)
  const pairs = [
    ["usher", "usher-woman"],
    ["young", "young-girl"],
    ["experienced", "experienced-woman"],
    ["respected", "respected-woman"],
  ];
  for (const [mId, fId] of pairs) {
    const m = usherById(mId), f = usherById(fId);
    assert.ok(!m.woman, `${mId} is male/boy`);
    assert.equal(f.woman, true, `${fId} is female/girl`);
    assert.equal(m.speed, f.speed);
    assert.equal(m.noScoot, f.noScoot);
    assert.equal(m.autoScoot, f.autoScoot);
    assert.equal(m.moveStayers, f.moveStayers);
    assert.equal(m.opensAfter, f.opensAfter);
  }
});
