import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TABLES, tableById } from "../public/js/tables.js";
import * as S from "../public/js/kit/store.js";
import {
  createRunTracker,
  equippedItem,
  equipItem,
  goalMet,
  isItemOpen,
  itemProgress,
} from "../public/js/kit/unlocks.js";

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

test("TABLES defines Sunlit Parchment starter plus 18 more table themes (4 in season, 14 earned)", () => {
  assert.equal(TABLES.length, 19);
  assert.equal(new Set(TABLES.map((t) => t.id)).size, 19);
  assert.equal(TABLES[0].id, "parchment");
  assert.equal(TABLES[0].starter, true);
  assert.equal(tableById("missing-id").id, "parchment");

  for (const t of TABLES.slice(1)) {
    assert.ok(t.goal?.title && t.goal?.text, `${t.id} missing achievement goal title/text`);
    assert.ok(t.swatch, `${t.id} missing preview swatch`);
    assert.ok(t.blurb && t.say, `${t.id} missing blurb/say`);
    assert.ok(t.name && t.short && t.icon, `${t.id} missing name/short/icon`);
    assert.ok(/^[a-z]+$/.test(t.id), `${t.id} id is plain`);
    const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");
    assert.ok(css.includes(`data-table="${t.id}"`), `${t.id} has a CSS background`);
  }
});

test("createRunTracker unlocks milestone tables cleanly once threshold is crossed", () => {
  withMemStorage(() => {
    S.init(`unlock-test:${Math.random()}`);
    const starsMap = {};
    const starsById = (id) => starsMap[id] ?? 0;

    const tracker = createRunTracker({ S, items: TABLES, starsById, toast: false });
    assert.equal(equippedItem(S, TABLES, "table", { starsById }).id, "parchment");

    // 49 matches should not unlock Oak Refectory (needs 50)
    tracker.bump("matches", 49);
    assert.equal(tracker.peekFresh().length, 0);
    assert.equal(isItemOpen(tableById("oak"), { state: tracker.state(), starsById }), false);

    // 50th match unlocks Oak Refectory once
    const justUnlocked = tracker.bump("matches", 1);
    assert.deepEqual(justUnlocked.map((x) => x.id), ["oak"]);
    assert.deepEqual(tracker.takeFresh().map((x) => x.id), ["oak"]);
    assert.equal(tracker.takeFresh().length, 0);

    // Extra matches do not re-trigger Oak
    const again = tracker.bump("matches", 10);
    assert.equal(again.length, 0);

    // Equipping a locked table still falls back to open starter; equipping open table sticks
    equipItem(S, "table", "byzantine");
    assert.equal(equippedItem(S, TABLES, "table", { starsById }).id, "parchment");
    equipItem(S, "table", "oak");
    assert.equal(equippedItem(S, TABLES, "table", { starsById }).id, "oak");

    // The dropped Green Felt table ("felt"): a player who still has it saved or equipped gets the starter, with no error
    equipItem(S, "table", "felt");
    assert.equal(TABLES.some((t) => t.id === "felt"), false);
    assert.equal(equippedItem(S, TABLES, "table", { starsById }).id, "parchment");
    assert.equal(tableById("felt").id, "parchment");
  });
});

test("checkNow unlocks stage-star tables when stage stars increase after round", () => {
  withMemStorage(() => {
    S.init(`unlock-stars:${Math.random()}`);
    const starsMap = { eastern: 2, rush: 1 };
    const starsById = (id) => starsMap[id] ?? 0;

    const tracker = createRunTracker({ S, items: TABLES, starsById, toast: false });
    assert.equal(tracker.checkNow({ starsById }).length, 0);

    starsMap.eastern = 3;
    const hitEastern = tracker.checkNow({ starsById });
    assert.deepEqual(hitEastern.map((x) => x.id), ["byzantine"]);

    starsMap.rush = 3;
    const hitRush = tracker.checkNow({ starsById });
    assert.deepEqual(hitRush.map((x) => x.id), ["vigil"]);

    assert.deepEqual(tracker.takeFresh().map((x) => x.id), ["byzantine", "vigil"]);
  });
});

test("itemProgress reports clamped counts, star goals, and Unlocked when earned", () => {
  const state = { stats: { matches: 25, boardsCleared: 24 }, earned: {} };
  const starsById = (id) => (id === "eastern" ? 2 : 0);

  const oakProg = itemProgress(tableById("oak"), { state, starsById });
  assert.deepEqual(oakProg, { cur: 25, max: 50, pct: 50, label: "25 / 50", done: false });

  const stainedProg = itemProgress(tableById("stained"), { state, starsById });
  assert.deepEqual(stainedProg, { cur: 24, max: 60, pct: 40, label: "24 / 60", done: false });

  const byzProg = itemProgress(tableById("byzantine"), { state, starsById });
  assert.deepEqual(byzProg, { cur: 2, max: 3, pct: 67, label: "2 / 3 ★", done: false });
  assert.equal(goalMet(tableById("byzantine").goal, { stats: state.stats, starsById: () => 3 }), true);
});

test("sw.js precaches tables.js + kit/unlocks.js and app.css styles every table", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"js/tables.js"'), "sw.js missing js/tables.js");
  assert.ok(sw.includes('"js/kit/unlocks.js"'), "sw.js missing js/kit/unlocks.js");

  const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");
  for (const t of TABLES.slice(1)) {
    assert.ok(css.includes(`[data-table="${t.id}"]`), `app.css missing styles for [data-table="${t.id}"]`);
  }
});

test("the table preview shows cards at their real shape, two rows of four, inside the box", async () => {
  const { previewBoardSize } = await import("../public/js/tables.js");
  for (const [bw, bh] of [[350, 200], [300, 156], [600, 220]]) {
    const b = previewBoardSize(bw, bh);
    assert.ok(b.w <= bw - 20 + 1 && b.h <= bh - 20 + 1, `${bw}x${bh} fits`);
    const cardW = (b.w - b.gap * 3) / 4, cardH = (b.h - b.gap) / 2;
    assert.ok(Math.abs(cardW / cardH - 0.75) < 0.02, "cards keep their shape");
    assert.ok(cardH > 50, "big enough to see");
  }
});
