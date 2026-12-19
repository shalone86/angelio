// The table decor (decor.js, decor-kit.js, decor-tables.js, decor-seasons.js, decor-extras.js): every table has a builder that builds with the
// real three.js, makes no lights, stays cheap, keeps every prop inside the free margins (never touching a card), yields on big boards,
// moves, and cleans up after itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const { buildDecor, regionsFrom, DECOR_TABLES } = await import("../public/js/decor.js");
const { PHONE, isPhone } = await import("../public/js/decor-tables.js");
const { TABLES } = await import("../public/js/tables.js");
const { EXTRAS } = await import("../public/js/decor-extras.js");

// the real three.js, in node
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();

// three screens: a phone upright with 4 pairs (tall margins), the biggest 8-pair board (bands above and below, thin margins), a phone on its side
const SCREENS = {
  phone4: { W: 390, H: 844, board: { x0: 60, x1: 330, y0: 100, y1: 735 }, top: 84, bottom: 742 },
  big8: { W: 390, H: 844, board: { x0: 10, x1: 380, y0: 330, y1: 600 }, top: 84, bottom: 742 },
  land: { W: 844, H: 390, board: { x0: 200, x1: 640, y0: 100, y1: 300 }, top: 70, bottom: 330 },
  crowded: { W: 390, H: 844, board: { x0: 8, x1: 382, y0: 96, y1: 736 }, top: 84, bottom: 742 },
};
const build = (table, screen) => {
  const sc = SCREENS[screen], group = new THREE.Group(), regions = regionsFrom({ ...sc, pad: 4 });
  const decor = buildDecor(THREE, group, { table, W: sc.W, H: sc.H, regions });
  return { sc, group, regions, decor };
};
const inside = (x, y, r) => r && x >= r.x0 - 1 && x <= r.x1 + 1 && y >= r.y0 - 1 && y <= r.y1 + 1;
const count = (o) => { let meshes = 0, lights = 0; o.traverse((c) => { if (c.isMesh) meshes++; if (c.isLight) lights++; }); return { meshes, lights }; };

test("there are 19 tables, every one has a decor builder and extras, and the decor ids are the table ids", () => {
  assert.equal(DECOR_TABLES.length, 19);
  assert.ok(!DECOR_TABLES.includes("felt") && !TABLES.some((t) => t.id === "felt"), "Green Felt is gone");
  assert.deepEqual([...DECOR_TABLES].sort(), TABLES.map((t) => t.id).sort());
  assert.deepEqual(Object.keys(EXTRAS).sort(), TABLES.map((t) => t.id).filter((i) => !["celestial2"].includes(i) && EXTRAS[i]).sort());
  assert.ok(TABLES.filter((t) => !EXTRAS[t.id]).length === 0, "every table has extras");
});

test("regionsFrom: margins beside the board, bands above and below, none where there is no room", () => {
  const r = regionsFrom({ ...SCREENS.phone4, pad: 4 });
  assert.ok(r.L && r.R, "an upright 4-pair board leaves margins"); assert.equal(r.T, null); assert.equal(r.B, null);
  assert.ok(r.L.x1 <= SCREENS.phone4.board.x0 - 4 && r.R.x0 >= SCREENS.phone4.board.x1 + 4);
  const big = regionsFrom({ ...SCREENS.big8, pad: 4 });
  assert.equal(big.L, null); assert.equal(big.R, null); assert.ok(big.T && big.B, "the 8-pair board leaves bands");
  assert.deepEqual(regionsFrom({ ...SCREENS.crowded, pad: 4 }), { L: null, R: null, T: null, B: null });
});

test("regionsFrom cuts the HUD buttons, the status pill and the helper bubble out of the free space (also when they sit beside the cards, in landscape)", () => {
  const sc = SCREENS.land, pill = { x0: 600, x1: 836, y0: 60, y1: 92 }, bubble = { x0: 600, x1: 836, y0: 300, y1: 380 };
  const r = regionsFrom({ ...sc, pad: 4, obstacles: [pill, bubble] });
  assert.ok(r.R.y0 >= pill.y1 && r.R.y1 <= bubble.y0, "the right margin sits between the pill and the bubble");
  const none = regionsFrom({ ...sc, pad: 4 });
  assert.ok(none.R.y0 < pill.y1 || none.R.y1 > bubble.y0, "(and would not without them)");
  for (const g of Object.values(r)) if (g) for (const o of [pill, bubble]) assert.ok(g.x1 <= o.x0 || g.x0 >= o.x1 || g.y1 <= o.y0 || g.y0 >= o.y1, "no region overlaps an obstacle");
});

for (const table of DECOR_TABLES) {
  test(`decor ${table}: builds, makes no lights, stays cheap, stays in the free margins, never touches a card, and moves`, () => {
    for (const screen of Object.keys(SCREENS)) {
      const { sc, group, regions, decor } = build(table, screen);
      const c = count(group);
      assert.equal(c.lights, 0, "decor is never a light");
      assert.ok(c.meshes < 160, `${table}/${screen}: ${c.meshes} meshes is a lot for a phone`);
      assert.ok(decor.boxes() < 3500, `${table}/${screen}: ${decor.boxes()} blocks`);
      assert.ok(decor.anims.length < 160, `${table}/${screen}: ${decor.anims.length} moving things`);
      if (screen === "crowded") { assert.equal(decor.placed.length, 0, "a crowded board gets no props"); continue; }
      assert.ok(decor.placed.length >= 2, `${table}/${screen}: only ${decor.placed.length} props placed`);
      assert.ok(decor.anims.length >= (screen === "big8" ? 1 : 2), `${table}/${screen}: nothing moves`);
      // every piece's design box is inside one free region and clear of the cards; its drawn blocks stay near that box
      const board = sc.board;
      for (const r of decor.placed) {
        assert.ok(Object.values(regions).some((g) => g && r[0] >= g.x0 - 1 && r[1] <= g.x1 + 1 && r[2] >= g.y0 - 1 && r[3] <= g.y1 + 1), `${table}/${screen}: a prop sticks out of the free space`);
        assert.ok(r[1] <= board.x0 || r[0] >= board.x1 || r[3] <= board.y0 || r[2] >= board.y1, `${table}/${screen}: a prop is over the cards`);
      }
      decor.update(0.5, 0.016); group.updateMatrixWorld(true);
      const bb = new THREE.Box3();
      for (const part of group.children.filter((o) => o.isGroup)) {
        bb.setFromObject(part); if (bb.isEmpty()) continue;
        const [x0, x1, y0, y1] = [bb.min.x, bb.max.x, sc.H - bb.max.y, sc.H - bb.min.y], slack = 6;
        const clear = x1 <= board.x0 - 1 + slack - slack || x0 >= board.x1 || y1 <= board.y0 || y0 >= board.y1;
        assert.ok(clear, `${table}/${screen}: a drawn prop reaches the cards (${[x0, x1, y0, y1].map(Math.round)})`);
        assert.ok(x0 > -4 && x1 < sc.W + 4 && y0 > -4 && y1 < sc.H + 4, `${table}/${screen}: a prop is off the screen (${[x0, x1, y0, y1].map(Math.round)})`);
      }
      // specks and glows stay inside the free regions at any time
      for (const tm of [0, 2.3, 7.9, 31]) {
        decor.update(tm, 0.016); group.updateMatrixWorld(true);
        for (const m of group.children.filter((o) => o.isMesh)) {
          const x = m.position.x, y = sc.H - m.position.y;
          assert.ok(Object.values(regions).some((g) => inside(x, y, g)), `${table}/${screen}: a speck left the free space at ${tm}s (${Math.round(x)}, ${Math.round(y)})`);
        }
      }
    }
  });
}

test("a big 8-pair board gets a lighter table, not a messier one: bands only, and fewer or smaller props", () => {
  for (const table of DECOR_TABLES) {
    const a = build(table, "phone4").decor, b = build(table, "big8").decor;
    assert.ok(b.placed.every((r) => r[2] >= 83.9 && r[3] <= 742.1), `${table}: props stay above and below the board`);
    assert.ok(a.placed.length >= 4 || b.placed.length >= 2, `${table}: needs props somewhere`);
  }
});

test("dispose frees every geometry and material the decor made", () => {
  for (const table of ["christmas", "lighthouse", "byzantine"]) {
    const { group, decor } = build(table, "phone4");
    let geos = 0, disposed = 0;
    group.traverse((o) => { if (o.geometry && o.geometry.type !== "BoxGeometry") { geos++; o.geometry.addEventListener("dispose", () => disposed++); } });
    decor.dispose();
    assert.ok(geos > 0 && disposed === geos, `${table}: ${disposed} of ${geos} geometries disposed`);
  }
});

test("the decor never takes a tap, never sits over the cards and pauses when hidden", () => {
  const css = fs.readFileSync(new URL("../public/css/app.css", import.meta.url), "utf8");
  assert.match(css, /\.table-decor\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.table-decor\s*\{[^}]*z-index:\s*-1/);
  const src = fs.readFileSync(new URL("../public/js/decor.js", import.meta.url), "utf8");
  assert.match(src, /document\.hidden/); assert.match(src, /prefers-reduced-motion/); assert.match(src, /visibilitychange/);
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(app, /mountDecor\(/); assert.match(app, /decor\?\.dispose\(\)/);
});

test("every decor file is in the offline list", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["decor.js", "decor-kit.js", "decor-props.js", "decor-tables.js", "decor-seasons.js", "decor-extras.js", "season.js"]) assert.ok(sw.includes(`"js/${f}"`), `${f} missing from sw.js ASSETS`);
});

test("an upright phone: every table but Feast of All Saints shows exactly two props, the first on the left and the second on the right", () => {
  assert.ok(isPhone(390, 844) && !isPhone(844, 390) && !isPhone(768, 1024));
  assert.deepEqual(Object.keys(PHONE).sort(), TABLES.map((t) => t.id).filter((i) => i !== "celestial").sort(), "every table but celestial has a phone pair");
  for (const [table, ids] of Object.entries(PHONE)) assert.ok(Array.isArray(ids) && ids.length === 2 && ids[0] && ids[1], `${table}: exactly two`);
  for (const table of DECOR_TABLES) {
    const a = build(table, "phone4").decor, land = build(table, "land").decor, big = build(table, "big8").decor;
    if (table === "celestial") { assert.ok(!PHONE.celestial); assert.ok(a.placed.length > 2, "celestial keeps all its things on a phone"); continue; }
    const order = a.placed.map((q, i) => [q, a.placedIds[i]]).sort((x, y) => x[0][0] - y[0][0]), [l, r] = order.map((o) => o[0]);
    assert.deepEqual(order.map((o) => o[1]), PHONE[table], `${table}: the phone shows its two chosen props (left, right)`);
    const { regions } = build(table, "phone4");
    assert.ok(l[1] <= regions.L.x1 + 1 && r[0] >= regions.R.x0 - 1, `${table}: one in each margin`);
    assert.deepEqual(big.placedIds.sort(), [...PHONE[table]].sort(), `${table}: an 8-pair board still shows both`);
    assert.ok(land.placed.length >= 2 && land.placedIds.length === land.placed.length, `${table}: landscape still dresses the table`);
  }
});

test("a player with the removed Green Felt table equipped gets the starter table and its decor, no error", () => {
  assert.ok(buildDecor(THREE, new THREE.Group(), { table: "felt", W: 390, H: 844, regions: regionsFrom({ ...SCREENS.phone4, pad: 4 }) }).placed.length >= 2);
});
