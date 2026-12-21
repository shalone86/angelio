import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { FLAIR, flairById } from "../public/js/flair.js";
import { STAGES } from "../public/js/stages.js";
import * as S from "../public/js/kit/store.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason } from "../public/js/season.js";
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

test("FLAIR defines 22 unique banner flair & crew outfit styles covering milestones, seasons and all 5 routes", () => {
  assert.equal(FLAIR.length, 22);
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

test("the first 10 banners keep their ids and how they are earned; 4 more open in their season; 8 more are earned with road goals", () => {
  assert.deepEqual(FLAIR.slice(0, 10).map((f) => f.id), ["classic", "marian", "swift", "flocks", "streak", "feast", "market", "river", "vigil", "byzantine"]);
  const goals = Object.fromEntries(FLAIR.slice(1, 10).map((f) => [f.id, JSON.stringify(f.goal)]));
  assert.equal(goals.marian, JSON.stringify({ title: "Way Clearer", text: "Clear 60 road hazards", stat: "fixes", target: 60 }));
  assert.equal(goals.byzantine, JSON.stringify({ title: "Feast Champion", text: "Get 3★ in Feast Procession", stage: "endless", stars: 3 }));
  const seasonal = FLAIR.filter((f) => f.season);
  assert.deepEqual(seasonal.map((f) => f.id), ["christmas", "easter", "advent", "lent"]);
  assert.deepEqual(FLAIR.slice(14).map((f) => f.id), ["corpus", "francis", "guadalupe", "harvest", "joseph", "pentecost", "allsaints", "rogation"]);
  const stats = new Set(["fixes", "dodges", "flocks", "bestStreak"]);
  for (const f of FLAIR.slice(10)) assert.ok(stats.has(f.goal?.stat) && f.goal.target > 0, `${f.id}: earn it with a stat the game already counts`);
  const d = (y, m, day) => new Date(y, m, day);
  const open = (id, now) => FLAIR.find((f) => f.id === id).season(now);
  assert.equal(open("christmas", d(2026, 11, 25)), true); assert.equal(open("christmas", d(2026, 5, 1)), false);
  assert.equal(open("easter", d(2026, 3, 10)), true); assert.equal(open("easter", d(2026, 11, 25)), false);
  assert.equal(open("advent", d(2026, 11, 10)), true); assert.equal(open("advent", d(2026, 5, 1)), false);
  assert.equal(open("lent", d(2026, 2, 10)), true); assert.equal(open("lent", d(2026, 11, 10)), false);
  assert.equal(christmasSeason(d(2027, 0, 6)) && easterSeason(d(2026, 4, 1)) && adventSeason(d(2026, 11, 1)) && lentSeason(d(2026, 2, 1)), true);
});

test("a seasonal banner is also earned for keeps with its goal (whatever the date)", () => {
  withMemStorage(() => {
    S.init(`procession-flair-season:${Math.random()}`);
    const starsById = () => 0, tracker = createRunTracker({ S, items: FLAIR, starsById, toast: false });
    assert.deepEqual(tracker.bump("fixes", 119).map((x) => x.id).filter((id) => id === "christmas"), []);
    assert.ok(tracker.bump("fixes", 1).some((x) => x.id === "christmas"), "120 fixes earn the Christmas banner");
    assert.ok(tracker.state().earned.christmas);
    assert.ok(tracker.maxStat("bestStreak", 20).some((x) => x.id === "lent"));
    assert.equal(isItemOpen(flairById("lent"), { state: tracker.state(), starsById }), true);
  });
});

test("every banner has a picture tile (img) for the picker: a small SVG data URL in its own colors", () => {
  for (const f of FLAIR) {
    assert.ok(/^data:image\/svg\+xml;utf8,/.test(f.img), `${f.id} has no img`);
    const svg = decodeURIComponent(f.img.split(",").slice(1).join(","));
    assert.ok(svg.startsWith("<svg") && svg.includes(f.scene.banner.cloth), `${f.id}: the tile isn't drawn in its cloth color`);
    assert.ok(f.img.length < 9000, `${f.id}: the tile is ${f.img.length} bytes`);
  }
  assert.equal(new Set(FLAIR.map((f) => f.img)).size, 22);
});
