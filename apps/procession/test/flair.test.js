import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FLAIR, flairById } from "../public/js/flair.js";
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

test("FLAIR defines 10 unique banner flair & crew outfit styles covering milestones and all 5 routes", () => {
  assert.equal(FLAIR.length, 10);
  assert.equal(FLAIR[0].id, "classic");
  assert.equal(FLAIR[0].starter, true);
  assert.equal(flairById("missing").id, "classic");

  const ids = new Set();
  for (const fl of FLAIR) {
    assert.ok(!ids.has(fl.id), `duplicate flair id: ${fl.id}`);
    ids.add(fl.id);
    assert.equal(fl.category, "flair");
    assert.ok(fl.swatch && fl.blurb && fl.say, `${fl.id} missing swatch/blurb/say`);
    assert.ok(fl.scene?.vestment && fl.scene?.serverShirt && fl.scene?.laneColor && fl.scene?.lightColor, `${fl.id} missing procession scene palette`);
    assert.ok(fl.scene?.banner?.cloth && fl.scene?.banner?.trim && fl.scene?.banner?.finial, `${fl.id} missing banner spec`);
    assert.ok(fl.scene?.crew?.shirt && fl.scene?.crew?.dress && fl.scene?.crew?.accessory, `${fl.id} missing crew spec`);
    const copy = `${fl.name} ${fl.short} ${fl.blurb} ${fl.say} ${fl.goal?.title ?? ""} ${fl.goal?.text ?? ""}`;
    assert.ok(!/\bfriend\b/i.test(copy), `${fl.id} mentions friend`);
  }

  for (const fl of FLAIR.slice(1)) {
    assert.ok(fl.goal?.title && fl.goal?.text, `${fl.id} missing goal copy`);
  }
  const stageGoals = new Set(FLAIR.filter((f) => f.goal?.stage).map((f) => f.goal.stage));
  for (const st of STAGES) {
    assert.ok(stageGoals.has(st.id), `missing 3-star flair unlock for route ${st.id}`);
  }
});

test("Procession tracker unlocks milestone flair live and route 3-star flair on finish", () => {
  withMemStorage(() => {
    S.init(`procession-flair-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;
    const tracker = createRunTracker({ S, items: FLAIR, starsById, toast: false });

    assert.equal(equippedItem(S, FLAIR, "flair", { starsById }).id, "classic");

    tracker.bump("fixes", 59);
    assert.equal(isItemOpen(flairById("marian"), { state: tracker.state(), starsById }), false);
    assert.deepEqual(tracker.bump("fixes", 1).map((x) => x.id), ["marian"]);

    assert.equal(tracker.bump("dodges", 32)[0].id, "swift");
    assert.equal(tracker.bump("flocks", 6)[0].id, "flocks");
    assert.equal(tracker.maxStat("bestStreak", 15)[0].id, "streak");

    equipItem(S, "flair", "byzantine");
    assert.equal(equippedItem(S, FLAIR, "flair", { starsById }).id, "classic", "locked flair falls back to classic");
    equipItem(S, "flair", "marian");
    assert.equal(equippedItem(S, FLAIR, "flair", { starsById }).id, "marian");

    for (const st of STAGES) starsMap[st.id] = 3;
    const stageUnlocked = tracker.checkNow({ starsById }).map((x) => x.id);
    assert.deepEqual(stageUnlocked, ["feast", "market", "river", "vigil", "byzantine"]);
  });
});

test("sw.js precaches flair.js + kit/unlocks.js and road.js / app.js wire flair & unlocks cleanly", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/flair.js"'), "sw.js missing js/flair.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const road = fs.readFileSync(new URL("../public/js/road.js", import.meta.url), "utf8");
  assert.match(road, /from\s+["']\.\/flair\.js["']/);
  assert.match(road, /flairId\s*=\s*["']classic["']/);
  assert.match(road, /look\?\.voxelMap/);

  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.ok(!/\bfriend\b/i.test(app), "app.js mentions friend");
  for (const sym of ["renderUnlockDock", "wireUnlockDock", "createRunTracker", "mountUnlockReveal", "clearToasts"]) {
    assert.ok(app.includes(sym), `app.js missing ${sym}`);
  }
});
