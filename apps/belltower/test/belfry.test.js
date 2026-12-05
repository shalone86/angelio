import { test } from "node:test";
import assert from "node:assert/strict";
import { TOWERS, TOWER_IDS, towerFor, layout, overlayRects, buildScene, proj, towerVox, propVox, PROP_SLUGS } from "../public/js/belfry.js";
import { CHECKLISTS } from "../../../hub/public/js/art-content.js";

// The four voxel towers fit every phone and tablet: the bells hang in the window, the lanes are wide enough to tap,
// and the rope grips and the ringer sit inside the tower's window.
const UPRIGHT = [[360, 600], [390, 640], [414, 700], [390, 844], [430, 932], [600, 980], [768, 1024]];
const SIDEWAYS = [[800, 380], [844, 390], [932, 430], [1100, 560], [1024, 768], [1440, 800]];
const COUNTS = [1, 3, 5, 6, 8, 12, 15];

for (const id of TOWER_IDS) {
  test(`the ${TOWERS[id].name ?? id} fits phones and tablets, both ways up`, () => {
    for (const [W, H] of [...UPRIGHT, ...SIDEWAYS]) {
      const L = layout(TOWERS[id], W, H, { topV: 2 }), R = overlayRects(L), at = `${id} ${W}×${H}`;
      assert.ok(R.lanes.h >= (L.sideways ? 130 : 170), `${at}: lanes ${Math.round(R.lanes.h)} px tall`);
      assert.ok(R.lanes.w >= Math.min(W * 0.45, 240), `${at}: lanes ${Math.round(R.lanes.w)} px wide`);
      assert.ok(R.lanes.x >= 0 && R.lanes.x + R.lanes.w <= W, `${at}: lanes off the screen`);
      assert.ok(R.lanes.y >= 0 && R.lanes.y + R.lanes.h <= H, `${at}: lanes off the screen`);
      assert.ok(R.grips.h >= 28, `${at}: grips ${Math.round(R.grips.h)} px tall`);
      assert.ok(R.grips.y >= R.lanes.y + R.lanes.h - 1, `${at}: grips above the lanes' end`);
      assert.ok(R.ringer.w >= 24 && R.ringer.x >= 0 && R.ringer.y >= 0 && R.ringer.y + R.ringer.h <= H, `${at}: ringer ${JSON.stringify(R.ringer)}`);
      if (!L.sideways) {
        assert.ok(R.ringer.x >= R.lanes.x - 1 && R.ringer.x + R.ringer.w <= R.lanes.x + R.lanes.w + 1, `${at}: ringer outside the window`);
        assert.ok(L.tw <= 64, `${at}: tower ${L.tw} voxels wide`);
      }
      if (id === "eastern") { // the Eastern floor's rhythm part: the wooden board alone, in the middle
        const [b] = buildScene(L, 1, { board: true, town: false }).bells, [cx] = proj(L, b.x, b.y, b.z);
        assert.ok(b.board && Math.abs(cx - (R.lanes.x + R.lanes.w / 2)) < R.lanes.w * 0.1, `${at}: the board`);
      }
      for (const n of COUNTS) {
        if (R.lanes.w / n < 18) continue; // fifteen bells only on wide screens (the Carillon, sideways or a tablet)
        const S = buildScene(L, n, { town: false }), cw = R.lanes.w / n;
        assert.equal(S.bells.length, n, `${at}: ${n} bells`);
        for (const b of S.bells) { // on screen, each bell hangs over its own lane, above the lanes
          const [x0] = proj(L, b.x - b.w / 2, b.y, b.z), [x1] = proj(L, b.x + b.w / 2, b.y, b.z), [, y] = proj(L, b.x, b.y, b.z);
          const cx = (x0 + x1) / 2, lane = R.lanes.x + cw * b.i;
          assert.ok(cx > lane && cx < lane + cw, `${at}: bell ${b.i} of ${n} not over its lane`);
          assert.ok(x0 >= R.lanes.x - 3 && x1 <= R.lanes.x + R.lanes.w + 3, `${at}: bell ${b.i} of ${n} outside the window`);
          assert.ok(y < R.lanes.y + 2, `${at}: bell ${b.i} of ${n} hangs into the lanes`);
        }
      }
    }
  });
}

// Each rope in the tower comes down right over its lane, and stops just above the lanes:
// the page draws the short bit between, so every rope runs whole from its bell to its grip.
test("every rope in the tower lines up with its lane and ends just above it", () => {
  for (const id of TOWER_IDS) for (const [W, H] of [...UPRIGHT, ...SIDEWAYS]) {
    const L = layout(TOWERS[id], W, H, { topV: 2 }), O = overlayRects(L);
    for (const n of [1, 3, 8, 12]) {
      const S = buildScene(L, n, { town: false }), cw = O.lanes.w / n;
      assert.equal(S.ropes.length, n);
      for (const r of S.ropes) {
        const [x0, y0] = proj(L, r.x, r.y0, r.z), [x1] = proj(L, r.x, r.y1, r.z), lane = O.lanes.x + cw * (r.i + 0.5);
        assert.ok(Math.abs(x0 - lane) < 1.5 && Math.abs(x1 - lane) < 1.5, `${id} ${W}x${H} n=${n}: rope ${r.i} is off its lane`);
        const gap = O.lanes.y - y0;
        assert.ok(gap > -6 && gap < 60, `${id} ${W}x${H} n=${n}: rope ${r.i} ends ${Math.round(gap)}px above the lanes`);
      }
    }
  }
});

test("each floor rings in its own tower", () => {
  assert.equal(towerFor("carillon"), "clock");
  assert.equal(towerFor("eastern", { christmas: true, hour: 22 }), "eastern");
  for (const id of ["ding-dong", "clock", "guido", "eight", "lights-out", "change", "medley"]) {
    assert.equal(towerFor(id, { hour: 10 }), "spire", id);
    assert.equal(towerFor(id, { hour: 20 }), "night", `${id} in the evening`);
    assert.equal(towerFor(id, { hour: 5 }), "night", `${id} before dawn`);
    assert.equal(towerFor(id, { christmas: true, hour: 10 }), "night", `${id} at Christmas`);
  }
  assert.equal(towerFor("carillon", { christmas: true, hour: 21 }), "clock");
});

test("every tower and prop downloads as a .vox MagicaVoxel opens (≤ 255 colors, ≤ 256 a side)", () => {
  const models = [...TOWER_IDS.map((id) => [id, towerVox(id)]), ...Object.keys(PROP_SLUGS).map((k) => [k, propVox(k)])];
  for (const [what, m] of models) {
    assert.ok(m && m.voxels.length > 20, `${what}: empty`);
    assert.ok(m.size.every((s) => s >= 1 && s <= 256), `${what}: size ${m.size}`);
    assert.ok(new Set(m.voxels.map((v) => v[3])).size <= 255, `${what}: too many colors`);
    for (const [x, y, z, c] of m.voxels) assert.ok(x >= 0 && y >= 0 && z >= 0 && x < m.size[0] && y < m.size[1] && z < m.size[2] && /^#[0-9a-f]{6}$/.test(c), `${what}: bad voxel`);
  }
  assert.ok(propVox("bell").voxels.some((v) => v[3] === "#ff00ff"), "the bell's band is #ff00ff");
});

test("the towers and props are on his Drawings checklist, each with its download", () => {
  const group = CHECKLISTS.find((g) => g.id === "bell-tower-props");
  assert.ok(group, "Bell Tower: towers and props");
  const slugs = group.items.map((it) => it.slug);
  for (const id of TOWER_IDS) assert.ok(group.items.some((it) => it.slug === `bell-tower-${id}` && it.download === `belltower:${id}`), id);
  for (const [kind, slug] of Object.entries(PROP_SLUGS)) assert.ok(group.items.some((it) => it.slug === slug && it.download === `belltower:${kind}`), slug);
  assert.equal(new Set(slugs).size, slugs.length);
  const everyone = CHECKLISTS.flatMap((g) => g.items.map((it) => it.slug));
  for (const s of slugs) assert.equal(everyone.filter((x) => x === s).length, 1, `${s} used twice on the checklist`);
});
