import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import {
  GRID, STAGE_BOX_COST, mysteryBoxCost, CATEGORIES, BASES, DEFAULT_BASES, STARTER_BASE_IDS, PIECES, STARTER_IDS,
  pieceById, baseById, cleanScene, mergeBases, isLightPiece, SEASON_PIECES,
} from "../public/games/diorama/catalog.js";
import { ANIMAL_VARIANTS, animalVariantById } from "../public/games/diorama/animals.js";
import {
  BELLS_KEY, DIORAMA_KEY, loadBells, saveBells, defaultDiorama, loadDiorama, saveDiorama,
  demoDiorama, topWorldTabs, canOpenBox, openPrizeBox, placePiece, movePiece, rotatePiece, removePiece,
  setGlow, getWorldMood, setWorldMood, clearBase, setBase,
} from "../public/games/diorama/store.js";
import { bellsForRound, awardBells, loadBells as kitLoadBells } from "../../kit/stickers.js";

const memStore = (init = {}) => {
  const m = { ...init };
  return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } };
};

test("diorama catalog has 263 pieces (including old Saint John, 3 Jesus figures, 21 Mass Porter people, 13 Candle Rack people, 13 Convent Kitchen chefs, 38 animals, 26 kitchen foods, 8 Bell Tower pieces, 25 Garden Givers props, 3 church decor props, 5 Convent Kitchen things, 11 Saints Match table things, 20 Procession road things (cars, truck, band things and the church lot too), 9 Bell Tower tower things, 10 Mass Usher church things, 4 Bell Tower ringers, 7 Mass Usher people, 11 things to carry and 5 decorations), 15 worlds (chapel, meadow, theater free), valid categories, and clean merge", () => {
  assert.equal(GRID, 8);
  assert.equal(STAGE_BOX_COST, 120);
  assert.equal(BASES.length, 15);
  assert.equal(DEFAULT_BASES.length, 15);
  assert.deepEqual(STARTER_BASE_IDS, ["chapel", "meadow", "theater"]);
  assert.equal(new Set(BASES.map((b) => b.id)).size, 15);
  for (const b of BASES) {
    assert.ok(b.name && b.short && b.emoji && b.backdropSlug && b.style && b.palette?.sky && b.palette?.tileA);
  }

  assert.equal(PIECES.length, 263);
  assert.equal(PIECES.filter((p) => p.food).length, 26);
  assert.equal(PIECES.filter((p) => p.item).length, 13);
  assert.equal(STARTER_IDS.length, 6);
  assert.equal(new Set(PIECES.map((p) => p.id)).size, 263);
  const catIds = new Set(CATEGORIES.map((c) => c.id).filter((id) => id !== "all"));
  for (const p of PIECES) {
    assert.ok(catIds.has(p.category), `${p.id} category ${p.category}`);
    assert.ok(["common", "special", "rare"].includes(p.rarity), `${p.id} rarity ${p.rarity}`);
    assert.ok(p.name && p.blurb && Array.isArray(p.vox) && p.vox.length > 0, `${p.id} metadata`);
    if (p.animal) assert.ok(animalVariantById(p.animal), `${p.id} links valid animal ${p.animal}`);
    assert.equal(pieceById(p.id), p);
  }
  const catalogAnimals = new Set(PIECES.filter((p) => p.animal).map((p) => p.animal));
  assert.equal(catalogAnimals.size, 38); // (8 of the 22 newer cats)
  for (const av of ANIMAL_VARIANTS) if (!/^cat-(neat|fluffy|kitten)/.test(av.id)) assert.ok(catalogAnimals.has(av.id), `catalog missing animal ${av.id}`);

  const custom = cleanScene({ id: "My Forest!", name: "Secret Woods", emoji: "🌲", style: "cabin", palette: { sky: "#123456" } });
  assert.equal(custom.id, "my-forest");
  assert.equal(custom.palette.sky, "#123456");
  const merged = mergeBases(DEFAULT_BASES, [custom, { id: "moon", name: "Blue Moon", emoji: "🌕" }]);
  assert.equal(merged.length, 16);
  assert.equal(baseById("my-forest", merged).name, "Secret Woods");
  assert.equal(baseById("moon", merged).name, "Blue Moon");
});

test("shared kit bellsForRound and awardBells accumulate cleanly across arcade rounds", () => {
  const store = memStore();
  assert.deepEqual([bellsForRound(1), bellsForRound(2), bellsForRound(3)], [25, 40, 60]);
  assert.deepEqual([bellsForRound(1, true), bellsForRound(2, true), bellsForRound(3, true)], [50, 65, 85]);

  store.setItem(DIORAMA_KEY, JSON.stringify({ ...defaultDiorama(), welcomeClaimed: true, opened: 12 })); // next Mystery Box: 40
  let r = awardBells(30, store);
  assert.deepEqual([r.added, r.bells, r.earned, r.spent, r.ready, r.box.cost, r.box.need], [30, 30, 30, 0, false, 40, 10]);
  r = awardBells(70, store);
  assert.deepEqual([r.added, r.bells, r.earned, r.spent, r.ready], [70, 100, 100, 0, true]);
  assert.deepEqual(kitLoadBells(store), { bells: 100, earned: 100, spent: 0 });
  const { l, ...fields } = loadBells(store); // the ledger `l` rides along for sync
  assert.deepEqual(fields, { bells: 100, earned: 100, spent: 0 }); assert.ok(l);
});

test("Prize Box unlocks every figurine, world (12) and drawn pose with zero duplicates until complete", () => {
  let bells = { bells: 0, earned: 0, spent: 0 };
  let dio = defaultDiorama();
  assert.deepEqual(dio.unlockedBases, ["chapel", "meadow", "theater"]);

  const wCheck = canOpenBox(bells, dio);
  assert.equal(wCheck.ok, true);
  assert.equal(wCheck.free, true);
  assert.equal(wCheck.reason, "welcome");
  assert.equal(wCheck.remaining, 269);

  const wOpen = openPrizeBox(bells, dio, () => 0.2);
  assert.equal(wOpen.ok, true);
  assert.equal(wOpen.free, true);
  assert.equal(wOpen.bells.bells, 0);
  assert.equal(wOpen.diorama.welcomeClaimed, true);
  assert.equal(wOpen.kind, "piece", "the welcome box gives a figure");
  assert.equal(wOpen.diorama.unlocked.length + wOpen.diorama.unlockedBases.length, 10);

  bells = wOpen.bells;
  dio = wOpen.diorama;
  assert.equal(canOpenBox(bells, dio).reason, "need-bells");
  assert.equal(canOpenBox(bells, dio).need, 25);

  // Give enough bells for all remaining boxes (pieces + worlds) and 2 drawn poses
  const poseRewards = [{ body: "child", pose: "wave" }, { body: "child", pose: "peek" }];
  let price = 0;
  for (let n = 0; n < 270; n++) price += mysteryBoxCost(n);
  bells = { bells: price, earned: price, spent: 0 };
  let step = 0;
  let sawBase = false, sawPiece = false, sawPose = false;
  const left = () => poseRewards.filter((p) => !(dio.poses?.[p.body] ?? []).includes(p.pose));
  while (dio.unlocked.length < PIECES.length || dio.unlockedBases.length < BASES.length || left().length) {
    const r = openPrizeBox(bells, dio, () => ((step++ * 37) % 100) / 100, BASES, { poseRewards: left() });
    if (r.kind === "pose") sawPose = true;
    assert.equal(r.ok, true);
    assert.equal(r.free, false);
    if (r.kind === "base") sawBase = true;
    if (r.kind === "piece") sawPiece = true;
    bells = r.bells;
    dio = r.diorama;
  }

  assert.ok(sawBase && sawPiece && sawPose, "boxes unbox bases, figurines and poses");
  assert.equal(bells.bells, 0);
  assert.equal(bells.spent, price);
  assert.deepEqual([...dio.poses.child].sort(), ["peek", "wave"]);
  assert.equal(new Set(dio.unlocked).size, 263);
  assert.equal(new Set(dio.unlockedBases).size, 15);
  assert.equal(canOpenBox({ bells: 500, earned: 500, spent: 0 }, dio).reason, "complete");
  assert.equal(openPrizeBox({ bells: 500, earned: 500, spent: 0 }, dio).ok, false);
});

test("diorama board placement checks unlocked worlds, unlimited piece copies, v1 migration, and persistence", () => {
  let dio = defaultDiorama();
  // Switching or placing on a locked world is refused until unlocked
  assert.equal(setBase(dio, "moon").reason, "locked");
  assert.equal(placePiece(dio, "moon", "parish-boy", 0, 0).reason, "locked-base");

  // Unlock a world & switch into it
  dio = { ...dio, unlockedBases: [...dio.unlockedBases, "garden"] };
  dio = setBase(dio, "garden").diorama;
  assert.equal(dio.base, "garden");

  // Multiple copies on chapel are allowed
  let r = placePiece(dio, "chapel", "prop-pew", 0, 0, 0);
  assert.equal(r.ok, true);
  dio = r.diorama;
  const uid1 = r.item.uid;

  r = placePiece(dio, "chapel", "prop-pew", 1, 0, 1);
  assert.equal(r.ok, true);
  dio = r.diorama;

  assert.equal(placePiece(dio, "chapel", "parish-boy", 0, 0).reason, "occupied");
  assert.equal(placePiece(dio, "chapel", "prop-altar", 7, 7).reason, "locked");
  assert.equal(placePiece(dio, "chapel", "parish-boy", 8, 0).reason, "out-of-bounds");
  assert.equal(placePiece(dio, "chapel", "parish-boy", -1, 0).reason, "out-of-bounds");

  r = rotatePiece(dio, "chapel", uid1, 3);
  assert.equal(r.item.rot, 3);
  r = rotatePiece(r.diorama, "chapel", uid1, 2);
  assert.equal(r.item.rot, 1);
  dio = r.diorama;

  assert.equal(movePiece(dio, "chapel", uid1, 1, 0).reason, "occupied");
  r = movePiece(dio, "chapel", uid1, 6, 7);
  assert.equal(r.ok, true);
  assert.deepEqual([r.item.gx, r.item.gz], [6, 7]);
  dio = r.diorama;

  dio = removePiece(dio, "chapel", uid1).diorama;
  assert.ok(!dio.placed.chapel.some((x) => x.uid === uid1));
  dio = clearBase(dio, "chapel").diorama;
  assert.equal(dio.placed.chapel.length, 0);

  // v1 migration preserves bases where user had already placed items
  const store = memStore({
    [DIORAMA_KEY]: JSON.stringify({
      unlocked: ["priest-feast"],
      base: "courtyard",
      placed: {
        chapel: [{ uid: "a", id: "priest-feast", gx: 2, gz: 2, rot: 9 }],
        courtyard: [{ uid: "b", id: "parish-boy", gx: 1, gz: 1, rot: 0 }],
      },
    }),
  });
  const migrated = loadDiorama(store);
  assert.ok(migrated.unlockedBases.includes("chapel") && migrated.unlockedBases.includes("courtyard"));
  assert.equal(migrated.base, "courtyard");
  assert.equal(migrated.placed.chapel[0].rot, 1);

  saveBells({ bells: 140, earned: 240, spent: 100 }, store);
  saveDiorama(dio, store);
  assert.deepEqual(loadBells(store), { bells: 140, earned: 240, spent: 100 });
  assert.equal(loadDiorama(store).base, "garden");
  assert.ok(BELLS_KEY === "angelio:bells");
});

test("Studio Diorama API reads, cleans, backs up history, and serves public scenes", async () => {
  const files = new Map();
  let n = 0;
  const WATCH_MEDIA = {
    async get(key) { const f = files.get(key); return f ? { body: f.body, httpEtag: `"${f.etag}"`, json: async () => JSON.parse(f.body), text: async () => f.body } : null; },
    async put(key, body) { const etag = `e${++n}`; files.set(key, { body: String(body), etag }); return { etag }; },
  };
  const env = { ADMIN_KEY: "secret", CODES: { get: async () => null }, WATCH_MEDIA, ASSETS: { fetch: async () => new Response("hub") } };

  const initPub = await (await worker.fetch(new Request("https://angelio.org/api/diorama/scenes"), env)).json();
  assert.deepEqual(initPub, { scenes: [] });

  const unauth = await worker.fetch(new Request("https://angelio.org/api/admin/studio/diorama", { headers: { "x-admin-key": "wrong" } }), env);
  assert.equal(unauth.status, 401);

  const post1 = await worker.fetch(new Request("https://angelio.org/api/admin/studio/diorama", {
    method: "POST",
    headers: { "x-admin-key": "secret" },
    body: JSON.stringify({ scenes: [{ name: "Nazareth Home", emoji: "🏠", style: "cabin", palette: { sky: "#ffeedd" } }] }),
  }), env);
  const j1 = await post1.json();
  assert.equal(j1.ok, true);
  assert.equal(j1.scenes.length, 1);
  assert.equal(j1.scenes[0].id, "nazareth-home");

  await worker.fetch(new Request("https://angelio.org/api/admin/studio/diorama", {
    method: "POST",
    headers: { "x-admin-key": "secret" },
    body: JSON.stringify({ scenes: [{ id: "nazareth-home", name: "Nazareth Workshop", emoji: "🪚" }] }),
  }), env);
  assert.ok([...files.keys()].some((k) => k.startsWith("content/diorama/history/")));

  const pub = await (await worker.fetch(new Request("https://angelio.org/api/diorama/scenes"), env)).json();
  assert.equal(pub.scenes[0].name, "Nazareth Workshop");
});

test("topWorldTabs prioritizes populated and most-viewed unlocked worlds while keeping active world visible", () => {
  let dio = defaultDiorama();
  // Only the three free worlds unlocked -> chapel (has figures) first
  assert.deepEqual(topWorldTabs(dio).map((b) => b.id), ["chapel", "meadow", "theater"]);

  // Unlock 5 more worlds, empty except chapel and moon
  dio = {
    ...dio,
    unlockedBases: ["chapel", "garden", "courtyard", "meadow", "moon", "fuji"],
    views: { chapel: 1, garden: 10, courtyard: 8, moon: 4, fuji: 2 },
  };
  dio = placePiece(dio, "moon", "parish-boy", 1, 1).diorama;
  dio = placePiece(dio, "fuji", "parish-boy", 2, 2).diorama;

  // Populated worlds (chapel, moon, fuji) outrank empty garden/courtyard even when garden has more views
  let tabs = topWorldTabs(dio, BASES, 3).map((b) => b.id);
  assert.deepEqual(tabs, ["moon", "fuji", "chapel"]);

  // Switching to courtyard bumps views and keeps active courtyard visible in top 3
  dio = setBase(dio, "courtyard").diorama;
  assert.equal(dio.views.courtyard, 9);
  tabs = topWorldTabs(dio, BASES, 3).map((b) => b.id);
  assert.ok(tabs.includes("courtyard"));
  assert.equal(tabs.length, 3);
});

test("demoDiorama unlocks all 263 pieces and 15 worlds with valid seeded builds", () => {
  const demo = demoDiorama(BASES);
  assert.equal(demo.unlocked.length, 263);
  assert.equal(demo.unlockedBases.length, 15);
  assert.equal(demo.welcomeClaimed, true);
  assert.deepEqual(topWorldTabs(demo, BASES, 3).map((b) => b.id), ["chapel", "fuji", "moon"]);

  for (const [bid, items] of Object.entries(demo.placed)) {
    assert.ok(baseById(bid, BASES));
    const seen = new Set();
    for (const it of items) {
      assert.ok(pieceById(it.id), `valid piece ${it.id}`);
      assert.ok(it.gx >= 0 && it.gx < GRID && it.gz >= 0 && it.gz < GRID);
      const key = `${it.gx},${it.gz}${it.on ? `+${it.on}` : ""}`;
      assert.ok(!seen.has(key), `duplicate tile ${bid}:${key}`);
      seen.add(key);
    }
  }
});

test("three free scenes for new saves and for older one-scene saves; purchases stay", () => {
  const fresh = loadDiorama(memStore());
  assert.deepEqual([...fresh.unlockedBases].sort(), ["chapel", "meadow", "theater"]);
  assert.equal(fresh.tourSeen, false);

  // An older save that only had chapel (and a bought world) gets meadow and theater too, nothing is lost.
  const old = memStore({ [DIORAMA_KEY]: JSON.stringify({ version: 2, unlocked: ["prop-pew"], unlockedBases: ["chapel", "moon"], welcomeClaimed: true, base: "moon", placed: {} }) });
  const loaded = loadDiorama(old);
  assert.deepEqual([...loaded.unlockedBases].sort(), ["chapel", "meadow", "moon", "theater"]);
  assert.equal(loaded.base, "moon");
  assert.equal(loaded.tourSeen, true, "players who already opened their box have seen the basics");

  // Meadow can be used right away and is not a Prize Box reward.
  assert.equal(setBase(fresh, "meadow").ok, true);
  assert.equal(placePiece(fresh, "meadow", "parish-boy", 1, 1).ok, true);
  const rewards = canOpenBox({ bells: 0 }, fresh);
  assert.equal(rewards.remaining, 269);

  // The tour flag survives saving and opening a box.
  const seen = { ...fresh, tourSeen: true };
  assert.equal(openPrizeBox({ bells: 0 }, seen, () => 0.1).diorama.tourSeen, true);
});

test("hand tour has spoken steps with varied nudge lines and a Help button", async () => {
  const { TOUR_STEPS, TOUR_DONE_LINES } = await import("../public/games/diorama/tour.js");
  assert.deepEqual(TOUR_STEPS.map((s) => s.id), ["pick", "place", "hop", "bells"]);
  for (const s of TOUR_STEPS) assert.ok(s.lines.length >= 1 && s.lines.every((l) => l.length > 10), s.id);
  for (const s of TOUR_STEPS.filter((x) => !x.manual)) assert.ok(s.lines.length >= 3, `${s.id} has varied nudges`);
  assert.ok(TOUR_DONE_LINES.length >= 3);
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../public/games/diorama/index.html", import.meta.url), "utf8");
  assert.match(html, /id="help-btn"/);
  const sw = readFileSync(new URL("../public/games/sw.js", import.meta.url), "utf8");
  assert.match(sw, /diorama\/tour\.js/);
});

test("geese are in the diorama on their checklist slugs goose-a..d", () => {
  for (const id of ["goose-a", "goose-b", "goose-c", "goose-d"]) {
    const p = PIECES.find((x) => x.animal === id);
    assert.ok(p, `diorama has ${id}`);
    assert.deepEqual(p.vox, [id]);
  }
});

// ───────── herd, counting, early box prices ─────────
import { herdOf, pieceWords, isCountMilestone, countLine, groupTapLine, staggerDelays } from "../public/games/diorama/herd.js";
import { boxCostFor } from "../public/games/diorama/catalog.js";
import { boxesOpened, nextBoxCost } from "../public/games/diorama/store.js";

test("herd: tapping selects only copies of the same piece, tapped one first", () => {
  const items = [
    { uid: "a", id: "animal-horse-a" }, { uid: "b", id: "prop-sheep" }, { uid: "c", id: "animal-horse-a" },
    { uid: "d", id: "animal-horse-b" }, { uid: "e", id: "animal-horse-a" },
  ];
  assert.deepEqual(herdOf(items, "c").map((x) => x.uid), ["c", "a", "e"]);
  assert.deepEqual(herdOf(items, "b").map((x) => x.uid), ["b"]);
  assert.deepEqual(herdOf(items, "zzz"), []);
  const d = staggerDelays(6, () => 0.5);
  assert.equal(d[0], 0);
  for (let i = 1; i < d.length; i++) { const gap = d[i] - d[i - 1]; assert.ok(gap >= 30 && gap <= 60, `gap ${gap}`); }
});

test("herd: plural names, milestones and varied lines", () => {
  const w = (id) => pieceWords(pieceById(id));
  assert.deepEqual(w("prop-sheep"), ["sheep", "sheep"]);
  assert.deepEqual(pieceWords({ name: "Brave Goose", animal: "goose-a" }), ["goose", "geese"]);
  const horse = PIECES.find((p) => p.animal && animalVariantById(p.animal).kind === "horse");
  assert.equal(pieceWords(horse)[1], "horses");
  assert.equal(pieceWords({ name: "Cherry Pony" })[1], "cherry ponies");
  assert.equal(pieceWords({ name: "Church Bench" })[1], "church benches");
  assert.equal(pieceWords({ name: "Mouse", plural: "Mice" })[1], "mice");
  assert.deepEqual([1, 2, 3, 4, 5, 6, 9, 10, 11, 15, 20, 25].filter(isCountMilestone), [3, 5, 10, 15, 20, 25]);
  assert.equal(countLine(2, horse), null);
  assert.equal(countLine(4, horse), null);
  const lines = new Set([0, 0.4, 0.9].map((r) => countLine(15, horse, r)));
  assert.equal(lines.size, 3);
  assert.ok(lines.has("You have 15 horses!") && lines.has("Look, 15 horses!") && lines.has("That's a herd of 15 horses!"));
  assert.equal(groupTapLine(2, horse), null);
  assert.match(groupTapLine(12, horse, 0), /^12 horses hop!$/);
});

test("box price: 25 bells for the first 10 paid boxes, then 30 ... 75; welcome box does not count; ledger spend matches", () => {
  assert.deepEqual([0, 1, 9, 10, 11, 18, 19, 30].map(boxCostFor), [25, 25, 25, 30, 35, 70, 75, 75]);
  let bells = { bells: 2000, earned: 2000, spent: 0 };
  let dio = defaultDiorama();
  assert.equal(canOpenBox(bells, dio).free, true);
  let r = openPrizeBox(bells, dio, () => 0.1);
  assert.ok(r.free); assert.equal(r.bells.bells, 2000); // welcome is free
  dio = r.diorama; assert.equal(boxesOpened(dio), 0); assert.equal(canOpenBox(bells, dio).cost, 25);
  const costs = [];
  for (let i = 0; i < 13; i++) {
    const c = canOpenBox(bells, dio); costs.push(c.cost);
    r = openPrizeBox(bells, dio, () => 0.3);
    assert.ok(r.ok);
    assert.equal(bells.bells - r.bells.bells, c.cost);
    bells = r.bells; dio = r.diorama;
  }
  assert.deepEqual(costs, [25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 30, 35, 40]);
  assert.equal(boxesOpened(dio), 13);
  // need-more message uses the right price
  const poor = canOpenBox({ bells: 20, earned: 20, spent: 0 }, { ...defaultDiorama(), welcomeClaimed: true });
  assert.deepEqual([poor.ok, poor.cost, poor.need], [false, 25, 5]);
  const late = canOpenBox({ bells: 20, earned: 20, spent: 0 }, { ...dio });
  assert.deepEqual([late.cost, late.need], [45, 25]);
});

test("box count survives a save that lost it or a synced copy: derived from unlocks, stored value wins when larger", () => {
  let dio = defaultDiorama(); dio = { ...dio, welcomeClaimed: true };
  assert.equal(boxesOpened(dio), 0);
  const extra = PIECES.filter((p) => !p.starter).slice(0, 6).map((p) => p.id);
  const six = { ...dio, opened: 0, unlocked: [...dio.unlocked, ...extra] };
  assert.equal(boxesOpened(six), 5); // 6 extras minus the welcome one
  assert.equal(nextBoxCost(six), 25);
  assert.equal(nextBoxCost({ ...dio, opened: 12 }), 40);
  // Stage Boxes and free ribbon boxes don't raise the Mystery price; won poses do (they came from Mystery Boxes)
  assert.equal(boxesOpened({ ...six, stageBoxes: 2, freeOpened: 1 }), 2);
  assert.equal(boxesOpened({ ...six, poses: { child: ["wave", "peek"] } }), 7);
  assert.equal(loadDiorama(memStore({ [DIORAMA_KEY]: JSON.stringify({ ...dio, opened: 3 }) })).opened, 3);
});

test("Bell Tower's towers and props are in the diorama on the game's checklist slugs, made in code until he uploads his", async () => {
  const { BELFRY_KINDS, belfryVox, belfryModel } = await import("../public/games/diorama/belfry-props.js");
  const fs = await import("node:fs");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const slugs = new Set(CHECKLISTS.find((l) => l.id === "bell-tower-props").items.map((i) => i.slug));
  const pieces = PIECES.filter((p) => p.belfry);
  assert.deepEqual(pieces.map((p) => p.belfry).sort(), [...BELFRY_KINDS].sort());
  for (const p of pieces) {
    assert.ok(slugs.has(p.vox[0]), `${p.id} uses checklist slug ${p.vox[0]}`);
    const v = belfryVox(p.belfry);
    assert.ok(v.voxels.length > 20, `${p.belfry} has voxels`);
    assert.ok(v.voxels.length < 4000, `${p.belfry} stays light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.belfry} voxels in bounds`);
    assert.ok(belfryModel(p.belfry).vox.frames[0].voxels.length === v.voxels.length);
    if (["spire", "clock", "eastern", "night"].includes(p.belfry)) {
      assert.ok(v.size[0] <= 16 && v.size[1] <= 16, `${p.belfry} stands on one tile`);
      assert.ok(v.size[2] > 30, `${p.belfry} is a tall tower`);
    }
  }
  // the code-made bell has no pink band; his upload's pink band turns gold on the table
  assert.ok(!belfryVox("bell").voxels.some((v) => v[3] === "#ff00ff"));
  assert.equal(pieceById("prop-church-bell").swap["#ff00ff"], "#e3b341");
});

test("Garden Givers' props and animals are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { GARDEN_KINDS, gardenVox, gardenModel } = await import("../public/games/diorama/garden-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const list = CHECKLISTS.find((l) => l.id === "garden-props").items;
  const slugs = new Set(list.map((i) => i.slug));
  const pieces = PIECES.filter((p) => p.garden);
  assert.deepEqual(pieces.map((p) => p.garden).sort(), [...GARDEN_KINDS].sort());
  assert.equal(list.length, GARDEN_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-garden-${p.garden}`);
    assert.ok(slugs.has(p.vox[0]), `${p.id} uses checklist slug ${p.vox[0]}`);
    assert.equal(list.find((i) => i.slug === p.vox[0]).download, `gardenprop:${p.garden}`);
    const v = gardenVox(p.garden);
    assert.ok(v.voxels.length > 50, `${p.garden} has voxels`);
    assert.ok(v.voxels.length < 4000, `${p.garden} stays light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.garden} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.garden} stands on the ground`);
    assert.equal(gardenModel(p.garden).vox.frames[0].voxels.length, v.voxels.length);
    assert.ok(p.fit && p.blurb && ["props", "nature", "animals"].includes(p.category), p.id);
  }
  // the diorama already has these, so they are not made twice
  assert.ok(!GARDEN_KINDS.some((k) => ["pumpkin", "hen", "duck", "lamb", "cat", "christmas-tree", "lantern", "candle"].includes(k)));
  // the front of the sunflower (its face) is toward the viewer: y = 0 is the front
  const sun = gardenVox("sunflower").voxels, face = sun.filter(([, , , c]) => c === "#522f15");
  assert.ok(Math.min(...face.map((v) => v[1])) === 0, "the flower's face is at the front");
});

test("Candle Rack's crib, Mary statue and grotto are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { CHURCH_KINDS, churchVox } = await import("../public/games/diorama/church-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.game === "Candle Rack").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.church);
  assert.deepEqual(pieces.map((p) => p.church).sort(), [...CHURCH_KINDS].sort());
  for (const p of pieces) {
    assert.equal(p.id, `prop-church-${p.church}`);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.id} uses checklist slug ${p.vox[0]}`);
    assert.equal(it.download, `churchprop:${p.church}`);
    const v = churchVox(p.church);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 4000, `${p.church} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.church} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.church} stands on the ground`);
    assert.ok(p.fit && p.blurb && p.category === "props", p.id);
  }
  // the tree, the Advent wreath and the manger already exist as Seasons items: not made twice
  assert.ok(!CHURCH_KINDS.some((k) => ["tree", "wreath", "advent-wreath", "manger"].includes(k)));
  for (const id of ["season-christmas-tree", "season-advent-wreath", "season-manger"]) assert.ok(SEASON_PIECES.some((p) => p.id === id), id);
});

test("Convent Kitchen's hearth, dome oven, pot rack, gingerbread house and St. Joseph's table are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { KITCHEN_KINDS, kitchenVox } = await import("../public/games/diorama/kitchen-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.id === "kitchen-things").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.kitchen);
  assert.deepEqual(pieces.map((p) => p.kitchen).sort(), [...KITCHEN_KINDS].sort());
  assert.equal(items.length, KITCHEN_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-kitchen-${p.kitchen}`);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.id} uses checklist slug ${p.vox[0]}`);
    assert.equal(it.download, `kitchenprop:${p.kitchen}`);
    const v = kitchenVox(p.kitchen);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 4000, `${p.kitchen} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.kitchen} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.kitchen} stands on the ground`);
    assert.ok(p.fit && p.blurb && p.category === "props", p.id);
  }
  // the cat, the Advent wreath and the bee skep already exist (Ginger Tabby, Seasons, Straw Beehive): not made twice
  assert.ok(!KITCHEN_KINDS.some((k) => ["cat", "advent-wreath", "wreath", "skep", "beehive"].includes(k)));
  for (const id of ["season-advent-wreath", "prop-garden-beehive", "cat-a"]) assert.ok(SEASON_PIECES.some((p) => p.id === id) || PIECES.some((p) => p.id === id || p.animal === id), id);
});

test("Saints Match's table things are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { MATCH_KINDS, matchVox } = await import("../public/games/diorama/match-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.id === "match-things").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.match);
  assert.equal(MATCH_KINDS.length, 11);
  assert.deepEqual(pieces.map((p) => p.match).sort(), [...MATCH_KINDS].sort());
  assert.equal(items.length, MATCH_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-match-${p.match}`);
    assert.deepEqual(p.vox, [`match-${p.match}`]);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.vox[0]} is on the checklist`);
    assert.equal(it.download, `matchprop:${p.match}`);
    const v = matchVox(p.match);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 4000, `${p.match} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.match} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.match} stands on the ground`);
  }
  // the crib, Advent wreath, tree, bells, lamb and egg already exist: not made twice
  assert.ok(!MATCH_KINDS.some((k) => ["crib", "advent-wreath", "wreath", "tree", "bell", "lamb", "egg"].includes(k)));
  for (const id of ["prop-church-crib", "season-advent-wreath", "season-christmas-tree", "prop-church-bell", "prop-bell-tower", "prop-sheep", "prop-garden-easter-egg"]) assert.ok(SEASON_PIECES.some((p) => p.id === id) || PIECES.some((p) => p.id === id), id);
});

test("new light props, per-piece glow brightness, and per-world moods persist cleanly", async () => {
  const fs = await import("node:fs");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const slugs = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
  for (const s of ["diorama-bg-theater", "diorama-campfire", "diorama-lantern-post"]) {
    assert.ok(slugs.has(s), `checklist includes ${s}`);
  }
  assert.equal(isLightPiece("prop-campfire"), true);
  assert.equal(isLightPiece("prop-lantern-post"), true);
  assert.equal(isLightPiece("prop-pew"), false);
  assert.equal(isLightPiece({ id: "parish-boy", hold: "item-taper" }), true);

  const store = memStore();
  let d = defaultDiorama();
  const camp = placePiece(d, "theater", "prop-campfire", 3, 3, 0);
  assert.equal(camp.ok, true);
  d = camp.diorama;
  const pew = placePiece(d, "theater", "prop-pew", 4, 4, 0);
  d = pew.diorama;

  assert.equal(setGlow(d, "theater", pew.item.uid, 1.5).reason, "not-light");
  const g1 = setGlow(d, "theater", camp.item.uid, 5.0);
  assert.equal(g1.ok, true);
  assert.equal(g1.item.glow, 2);
  const g2 = setGlow(g1.diorama, "theater", camp.item.uid, 1.0);
  assert.equal(g2.item.glow, undefined, "default glow omits property");
  const g3 = setGlow(g2.diorama, "theater", camp.item.uid, 0.45);

  const m = setWorldMood(g3.diorama, "theater", { time: 22.5, weather: "snow", style: "comic", lightBoost: 1.6, curtain: 40 });
  assert.equal(m.ok, true);
  saveDiorama(m.diorama, store);
  const reloaded = loadDiorama(store);
  assert.equal(reloaded.placed.theater.find((x) => x.uid === camp.item.uid).glow, 0.45);
  assert.deepEqual(getWorldMood(reloaded, "theater"), {
    time: 22.5, weather: "snow", mood: "default", style: "comic", lightBoost: 1.6, curtain: 40, cycle: false,
  });
});

test("Mass Porter's 21 people are people pieces whose models are published variations with a plain hair/skin/eyes look", async () => {
  const { PUBLISHED_VARIATIONS } = await import("../public/js/published-variations.js");
  const pieces = PIECES.filter((p) => p.id.startsWith("porter-"));
  assert.equal(pieces.length, 21);
  for (const p of pieces) {
    assert.equal(p.category, "people");
    assert.ok(p.vox.every((s) => PUBLISHED_VARIATIONS[s]), `${p.id} models are served by /api/art`);
    assert.ok(/^#[0-9a-f]{6}$/i.test(p.look.hair) && /^#[0-9a-f]{6}$/i.test(p.look.skin) && /^#[0-9a-f]{6}$/i.test(p.look.eyes), p.id);
  }
});

test("Candle Rack's 7 helpers and 6 praying people are people pieces on his Drawings checklist, with published models", async () => {
  const { PUBLISHED_VARIATIONS } = await import("../public/js/published-variations.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const slugs = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
  const pieces = PIECES.filter((p) => /^candle-(helper|pray)-/.test(p.id));
  assert.equal(pieces.length, 13);
  assert.equal(pieces.filter((p) => p.id.startsWith("candle-helper-")).length, 7);
  for (const p of pieces) {
    assert.equal(p.category, "people");
    assert.ok(p.vox.every((s) => PUBLISHED_VARIATIONS[s] && slugs.has(s)), `${p.id}: models are served by /api/art and on the checklist`);
    assert.ok(/^#[0-9a-f]{6}$/i.test(p.look.hair) && /^#[0-9a-f]{6}$/i.test(p.look.skin) && /^#[0-9a-f]{6}$/i.test(p.look.eyes), p.id);
  }
});

test("Convent Kitchen's 13 chefs are people pieces on his Drawings checklist, with published models", async () => {
  const { PUBLISHED_VARIATIONS } = await import("../public/js/published-variations.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const slugs = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
  const pieces = PIECES.filter((p) => p.id.startsWith("kitchen-chef-"));
  assert.equal(pieces.length, 13);
  for (const p of pieces) {
    assert.equal(p.category, "people");
    assert.ok(p.vox.every((s) => PUBLISHED_VARIATIONS[s] && slugs.has(s)), `${p.id}: models are served by /api/art and on the checklist`);
    assert.ok(/^#[0-9a-f]{6}$/i.test(p.look.hair) && /^#[0-9a-f]{6}$/i.test(p.look.skin) && /^#[0-9a-f]{6}$/i.test(p.look.eyes), p.id);
  }
});

test("Mass Porter's carried props are in the diorama on checklist slugs, can be held, and have a sticker", async () => {
  const { CARRY_KINDS, carryVox } = await import("../public/js/carry-props.js");
  const { voxModel } = await import("../public/games/diorama/garden-props.js");
  const { canHold } = await import("../public/games/diorama/rules.js");
  const fs = await import("node:fs");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const slugs = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
  const pieces = PIECES.filter((p) => p.carry);
  assert.deepEqual(pieces.map((p) => p.carry).sort(), [...CARRY_KINDS].sort());
  for (const p of pieces) {
    assert.equal(p.id, `prop-porter-${p.carry}`);
    assert.equal(p.vox[0], `porter-${p.carry}`);
    assert.ok(slugs.has(p.vox[0]), `${p.vox[0]} is on his Drawings checklist`);
    assert.equal(p.category, "items");
    assert.equal(voxModel(carryVox(p.carry)).vox.frames[0].voxels.length, carryVox(p.carry).voxels.length);
    assert.ok(canHold(PIECES.find((q) => q.category === "people").id, p.id).ok, `${p.name} can be held`);
    assert.ok(fs.existsSync(new URL(`../public/stickers/vox/${p.vox[0]}.svg`, import.meta.url)), `${p.vox[0]}.svg exists (node tools/vox-stickers.mjs)`);
  }
});

test("Procession!'s road things are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { PROCESSION_KINDS, processionVox } = await import("../public/games/diorama/procession-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.id === "procession-things").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.procession);
  assert.equal(PROCESSION_KINDS.length, 20);
  assert.deepEqual(pieces.map((p) => p.procession).sort(), [...PROCESSION_KINDS].sort());
  assert.equal(items.length, PROCESSION_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-procession-${p.procession}`);
    assert.deepEqual(p.vox, [`procession-${p.procession}`]);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.vox[0]} is on the checklist`);
    assert.equal(it.download, `procprop:${p.procession}`);
    const v = processionVox(p.procession);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 4000, `${p.procession} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.procession} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.procession} stands on the ground`);
  }
  // the wagon, sheaves, hay, pumpkins, palms and the boat already exist: not made twice
  for (const id of ["prop-wagon", "prop-garden-wheat-sheaf", "prop-garden-hay-bale", "prop-match-pumpkins", "prop-match-sailboat"]) assert.ok(PIECES.some((p) => p.id === id), id);
});

test("Mass Usher's church things are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { USHER_KINDS, usherVox } = await import("../public/games/diorama/usher-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.id === "usher-things").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.usher);
  assert.equal(USHER_KINDS.length, 10);
  assert.deepEqual(pieces.map((p) => p.usher).sort(), [...USHER_KINDS].sort());
  assert.equal(items.length, USHER_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-usher-${p.usher}`);
    assert.deepEqual(p.vox, [`usher-${p.usher}`]);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.vox[0]} is on the checklist`);
    assert.equal(it.download, `usprop:${p.usher}`);
    const v = usherVox(p.usher);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 5500, `${p.usher} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.usher} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.usher} stands on the ground`);
  }
  // the crib, tree, paschal candle, Advent wreath, veiled cross, lilies and Mary already exist: not made twice
  const { SEASON_PIECES } = await import("../public/games/diorama/catalog.js");
  for (const id of ["prop-church-crib", "prop-church-mary", "prop-pew", "prop-procession-canopy", "prop-match-egg-basket"]) assert.ok(PIECES.some((p) => p.id === id), id);
  for (const id of ["season-christmas-tree", "season-paschal-candle", "season-advent-wreath", "season-veiled-cross", "season-lilies"]) assert.ok(SEASON_PIECES.some((p) => p.id === id), id);
});

test("Bell Tower's tower things are in the diorama on checklist slugs, made in code until he uploads his", async () => {
  const { BELLTOWER_KINDS, belltowerVox } = await import("../public/games/diorama/belltower-props.js");
  const { CHECKLISTS } = await import("../public/js/art-content.js");
  const items = CHECKLISTS.filter((l) => l.id === "belltower-things").flatMap((l) => l.items);
  const pieces = PIECES.filter((p) => p.belltower);
  assert.equal(BELLTOWER_KINDS.length, 9);
  assert.deepEqual(pieces.map((p) => p.belltower).sort(), [...BELLTOWER_KINDS].sort());
  assert.equal(items.length, BELLTOWER_KINDS.length);
  for (const p of pieces) {
    assert.equal(p.id, `prop-belltower-${p.belltower}`);
    assert.deepEqual(p.vox, [`belltower-${p.belltower}`]);
    const it = items.find((i) => i.slug === p.vox[0]);
    assert.ok(it, `${p.vox[0]} is on the checklist`);
    assert.equal(it.download, `btprop:${p.belltower}`);
    const v = belltowerVox(p.belltower);
    assert.ok(v.voxels.length > 300 && v.voxels.length < 4500, `${p.belltower} is light for phones (${v.voxels.length})`);
    assert.ok(v.voxels.every(([x, y, z, c]) => x >= 0 && y >= 0 && z >= 0 && x < v.size[0] && y < v.size[1] && z < v.size[2] && /^#[0-9a-f]{6}$/.test(c)), `${p.belltower} voxels in bounds`);
    assert.ok(v.voxels.some(([, , z]) => z === 0), `${p.belltower} stands on the ground`);
  }
  // the crib, Advent wreath, pumpkins, snowman, lilies, veiled cross and church bell already exist: not made twice
  const { SEASON_PIECES } = await import("../public/games/diorama/catalog.js");
  for (const id of ["prop-church-crib", "prop-match-pumpkins", "prop-garden-snowman", "prop-church-bell"]) assert.ok(PIECES.some((p) => p.id === id), id);
  for (const id of ["season-advent-wreath", "season-veiled-cross"]) assert.ok(SEASON_PIECES.some((p) => p.id === id), id);
});
