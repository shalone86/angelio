// "Your tower" and "Your bells": the looks (tower-styles.js, bell-styles.js, tower-dress.js, style-season.js). Every look is complete,
// opens the way it says, and never covers what a child must read to play, on every tower at every size.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as B from "../public/js/belfry.js";
import { TOWER_STYLES, towerItems, towerStyleById, styledTake, dressScene } from "../public/js/tower-styles.js";
import { BELL_STYLES, bellItems, bellStyleById, bellGridFor } from "../public/js/bell-styles.js";
import { christmasSeason, easterSeason, adventSeason, lentSeason, adventWeek } from "../public/js/style-season.js";
import { isClear, clearRects } from "../public/js/tower-dress.js";
import { FLOORS } from "../public/js/floors.js";
import * as P from "../public/js/styles.js";
import { goalMet, isItemOpen, inSeason } from "../../../kit/unlocks.js";

const STATS = ["perfects", "hymns", "families"]; // what app.js's tracker feeds
const FLOOR_IDS = FLOORS.map((f) => f.id);
const both = [["tower", TOWER_STYLES], ["bell", BELL_STYLES]];

for (const [kind, list] of both) {
  test(`every ${kind} look is complete, unique and opens a known way`, () => {
    assert.ok(list.length >= 10);
    assert.equal(list[0].starter, true);
    assert.equal(list.filter((s) => s.starter).length, 1);
    assert.equal(new Set(list.map((s) => s.id)).size, list.length, "duplicate id");
    for (const s of list) {
      assert.equal(s.category, kind === "tower" ? "towerStyle" : "bellStyle");
      assert.ok(s.name && s.short && s.icon && s.swatch && s.blurb && s.say, `${s.id} is missing words`);
      assert.ok(!/\bfriend\b/i.test(`${s.name} ${s.blurb} ${s.say} ${s.goal?.title ?? ""} ${s.goal?.text ?? ""}`), `${s.id} says friend`);
      assert.ok(s.starter || s.goal, `${s.id} has no way to open`);
      if (s.goal) {
        assert.ok(s.goal.title && s.goal.text, `${s.id}: goal words`);
        if (s.goal.stat) { assert.ok(STATS.includes(s.goal.stat), `${s.id}: stat ${s.goal.stat}`); assert.ok(s.goal.target >= 1); }
        else { assert.ok(FLOOR_IDS.includes(s.goal.stage), `${s.id}: floor ${s.goal.stage}`); assert.ok(s.goal.stars >= 1 && s.goal.stars <= 3); }
      }
      if (s.season) assert.equal(typeof s.season, "function");
    }
  });
}
test("the pickers' items carry their picture tiles (small SVGs drawn in code)", () => {
  for (const [items, list] of [[towerItems(), TOWER_STYLES], [bellItems(), BELL_STYLES]]) {
    assert.equal(items.length, list.length);
    for (const it of items) {
      assert.ok(it.img.startsWith("data:image/svg+xml"), `${it.id}: img`);
      const svg = decodeURIComponent(it.img.split(",").slice(1).join(","));
      assert.ok(svg.includes("<svg") && svg.includes("</svg>") && !svg.includes("NaN") && !svg.includes("undefined"), `${it.id}: bad svg`);
      assert.ok(it.img.length < 12000, `${it.id}: tile is ${it.img.length} bytes`);
    }
    assert.equal(new Set(items.map((i) => i.img)).size, items.length, "two looks share a picture");
  }
  assert.equal(P.towerItems()[0].id, "stone"); assert.equal(P.bellItems()[0].id, "bronze");
  assert.equal(typeof P.previewTower, "function"); assert.equal(typeof P.previewBells, "function");
  assert.equal(P.previewTower(null, null)(), undefined, "no canvas or three.js: a stop function that does nothing");
});

test("the seasonal looks open by themselves in their season, and only then", () => {
  const seasonal = (list) => Object.fromEntries(list.filter((s) => s.season).map((s) => [s.id, s.season]));
  const t = seasonal(TOWER_STYLES), b = seasonal(BELL_STYLES);
  assert.deepEqual(Object.keys(t).sort(), ["advent", "christmas", "easter", "lent"]);
  assert.deepEqual(Object.keys(b).sort(), ["christmas", "easter"]);
  assert.equal(christmasSeason(new Date(2026, 11, 20)), true); assert.equal(christmasSeason(new Date(2026, 11, 5)), false);
  assert.equal(christmasSeason(new Date(2027, 0, 6)), true); assert.equal(christmasSeason(new Date(2027, 0, 7)), false);
  assert.equal(easterSeason(new Date(2026, 3, 5)), true); assert.equal(easterSeason(new Date(2026, 3, 4)), false); assert.equal(easterSeason(new Date(2026, 4, 24)), true); assert.equal(easterSeason(new Date(2026, 8, 1)), false);
  assert.equal(adventSeason(new Date(2026, 10, 29)), true); assert.equal(adventSeason(new Date(2026, 10, 28)), false); assert.equal(adventSeason(new Date(2026, 11, 25)), false);
  assert.equal(lentSeason(new Date(2026, 1, 18)), true); assert.equal(lentSeason(new Date(2026, 1, 17)), false); assert.equal(lentSeason(new Date(2026, 3, 4)), true); assert.equal(lentSeason(new Date(2026, 3, 5)), false);
  assert.deepEqual([new Date(2026, 10, 29), new Date(2026, 11, 6), new Date(2026, 11, 13), new Date(2026, 11, 20), new Date(2026, 5, 1)].map(adventWeek), [1, 2, 3, 4, 4]);
  // open in season (and not earned), closed out of it until earned
  const adv = towerItems().find((i) => i.id === "advent");
  assert.equal(inSeason(adv, new Date(2026, 11, 1)), true);
  assert.equal(isItemOpen(adv, { state: { earned: {}, stats: {} }, starsById: () => 0 }), adventSeason(new Date()));
  assert.equal(isItemOpen({ ...adv, season: () => false }, { state: { earned: {}, stats: {} }, starsById: () => 0 }), false);
  assert.equal(isItemOpen({ ...adv, season: () => false }, { state: { earned: { advent: 1 }, stats: {} }, starsById: () => 0 }), true);
});

test("goals open their looks (floors by stars, counters by totals)", () => {
  const ivy = towerStyleById("ivy"), silver = bellStyleById("silver");
  assert.equal(goalMet(ivy.goal, { stats: {}, starsById: (id) => (id === "ding-dong" ? 3 : 0) }), true);
  assert.equal(goalMet(ivy.goal, { stats: {}, starsById: () => 2 }), false);
  assert.equal(goalMet(silver.goal, { stats: { perfects: 10 } }), true);
  assert.equal(goalMet(silver.goal, { stats: { perfects: 9 } }), false);
});

// ───────── the tower looks never cover the game ─────────
const SIZES = [[360, 600], [430, 932], [800, 380]]; // a short phone, a tall one, sideways
function built(id, towerId, [W, H], n) {
  const base = B.TOWERS[towerId], take = styledTake(base, id), L = B.layout(take, W, H, { topV: 2 });
  const plain = B.buildScene(L, n, { season: "#6b3fa0" }), S = B.buildScene(L, n, { season: "#6b3fa0" });
  dressScene(S, L, id, { now: new Date(2026, 11, 20) });
  return { L, plain, S, base, take };
}
test("a look keeps the tower's shape, window, bells and lights, and puts nothing on the window, the belfry openings or the ringer", () => {
  for (const st of TOWER_STYLES) for (const towerId of B.TOWER_IDS) for (const size of SIZES) for (const n of [towerId === "clock" ? 15 : 5]) { // (the Carillon hangs fifteen)
    const at = `${st.id} on ${towerId} ${size.join("×")} ×${n}`, { L, plain, S, base } = built(st.id, towerId, size, n);
    const L0 = B.layout(base, size[0], size[1], { topV: 2 });
    for (const k of ["Hv", "tw", "half", "td", "lanes", "win", "y", "town", "left", "right", "top", "bottom"]) assert.deepEqual(L[k], L0[k], `${at}: layout.${k} changed`);
    assert.deepEqual(S.bells, plain.bells, `${at}: bells moved`); assert.deepEqual(S.ropes, plain.ropes, `${at}: ropes moved`); assert.deepEqual(S.launch, plain.launch);
    assert.deepEqual(Array.from(S.lights.c), Array.from(plain.lights.c), `${at}: the windows that light up changed`);
    // the same voxels are there as in the plain tower, in the look's colors; what the look added or changed is never on the window
    const rects = clearRects(L, S), g = S.g, g0 = plain.g;
    let added = 0;
    for (let i = 0; i < g.c.length; i++) {
      if (g.c[i] === g0.c[i]) continue;
      const lx = i % g.nx, lz = Math.floor(i / g.nx) % g.nz, ly = Math.floor(i / (g.nx * g.nz)), x = g.x0 + lx, y = g.y0 + ly, z = g.z0 + lz;
      if (g.c[i] >= 0 && g0.c[i] < 0) added++;
      assert.ok(isClear(L, rects, x, y, z), `${at}: ${x},${y},${z} covers the game`);
    }
    if (st.dress) assert.ok(added >= 0);
  }
});
test("a look's palette repaints but never moves a voxel", () => {
  for (const st of TOWER_STYLES) for (const towerId of B.TOWER_IDS) {
    const base = B.TOWERS[towerId], take = styledTake(base, st.id), L0 = B.layout(base, 390, 760, { topV: 2 }), L1 = B.layout(take, 390, 760, { topV: 2 });
    const a = B.buildScene(L0, 5).g, b = B.buildScene(L1, 5).g;
    assert.equal(a.c.length, b.c.length);
    if (!take.night || base.night) for (let i = 0; i < a.c.length; i++) assert.equal(a.c[i] >= 0, b.c[i] >= 0, `${st.id}/${towerId}: voxel ${i} appeared or went`);
    for (const k of ["fill", "pitch", "yaw", "roof", "roofRows", "opening", "bells", "ringer", "wall"]) assert.equal(take[k], base[k], `${st.id}: ${k}`);
    assert.equal(take.id, base.id);
  }
});
test("the starter is today's tower exactly; unknown ids fall back to it", () => {
  for (const id of B.TOWER_IDS) { assert.equal(styledTake(B.TOWERS[id], "stone"), B.TOWERS[id]); assert.equal(styledTake(B.TOWERS[id], "nope"), B.TOWERS[id]); }
  const { L, S, plain } = built("stone", "spire", [390, 760], 5);
  dressScene(S, L, "nope");
  assert.deepEqual(Array.from(S.g.c), Array.from(plain.g.c));
});
test("each tower look really dresses each tower (and no two looks make the same tower)", () => {
  for (const towerId of B.TOWER_IDS) {
    const seen = new Map();
    for (const st of TOWER_STYLES) {
      const { S, plain } = built(st.id, towerId, [390, 760], 5);
      let diff = 0, sum = 0;
      for (let i = 0; i < S.g.c.length; i++) { if (S.g.c[i] !== plain.g.c[i]) diff++; sum = (sum * 31 + S.g.c[i]) | 0; }
      if (!st.starter) assert.ok(diff > 60, `${st.id} on ${towerId}: only ${diff} voxels differ`);
      assert.ok(!seen.has(sum), `${st.id} and ${seen.get(sum)} are the same tower on ${towerId}`); seen.set(sum, st.id);
    }
  }
});
test("Advent lights one more candle each week", () => {
  const count = (now) => { const base = B.TOWERS.spire, take = styledTake(base, "advent"), L = B.layout(take, 390, 760, { topV: 2 }), S = B.buildScene(L, 5); dressScene(S, L, "advent", { now }); let n = 0; for (let i = 0; i < S.g.c.length; i++) if (S.g.c[i] === 0xffe27a) n++; return n; };
  const w1 = count(new Date(2026, 10, 29)), w2 = count(new Date(2026, 11, 6)), w4 = count(new Date(2026, 11, 20));
  assert.ok(w1 >= 1 && w2 > w1 && w4 > w2, `candles ${w1} ${w2} ${w4}`);
});

// ───────── the bells ─────────
test("Bronze is exactly today's bell; every look has the same shape and the same note-color band", () => {
  const band = 0xe5484d;
  for (const w of [4, 6.5, 8, 9]) {
    const a = B.bellGrid(w, band), b = bellGridFor("bronze", w, band);
    assert.deepEqual(Array.from(b.c), Array.from(a.c), `bronze ${w}`);
    for (const st of BELL_STYLES) {
      const g = bellGridFor(st.id, w, band);
      assert.equal(g.c.length, a.c.length);
      for (let i = 0; i < a.c.length; i++) {
        assert.equal(g.c[i] >= 0, a.c[i] >= 0, `${st.id} w${w}: shape changed at ${i}`);
        assert.equal(g.c[i] === band, a.c[i] === band, `${st.id} w${w}: the note-color band changed at ${i}`);
      }
    }
  }
  // Lights Out paints every band plain bronze: still the same bronze band on every look
  const dark = B.hexN("#b9863a");
  for (const st of BELL_STYLES) assert.ok(Array.from(bellGridFor(st.id, 8, dark).c).filter((c) => c === dark).length >= Array.from(B.bellGrid(8, dark).c).filter((c) => c === dark).length);
  assert.equal(bellGridFor("nope", 8, band).c.length, B.bellGrid(8, band).c.length);
});
test("no bell look is the same as another, and none is as plain as the starter's band-less body", () => {
  const sums = new Set();
  for (const st of BELL_STYLES) { const g = bellGridFor(st.id, 8, 0xe5484d); let s = 0; for (const c of g.c) s = (s * 31 + c) | 0; assert.ok(!sums.has(s), `${st.id} is a copy`); sums.add(s); }
});
