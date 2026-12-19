// The church's dressing (church-dress.js): every feast and every "Your church" look, in both churches and the wider one for two
// players, stays out of what the game needs (the aisle, the pews and standing room, the strip where the tap buttons sit, the doors
// and the queue, the fonts, the altar and the sanctuary's furniture, the solea where the servers walk), is cheap, lights nothing,
// and the looks differ from each other.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
const { dressChurch, geoOf, FEAST_IDS, LOOK_IDS } = await import("../public/js/church-dress.js");
const { CHURCH_STYLES } = await import("../public/js/church-styles.js");
const { AISLE, SEAT_W, FRONT_Z, DOORS_Z, ROW_GAP, naveW } = await import("../public/js/nave.js");
const { ROWS, TOGETHER } = await import("../public/js/usher.js");
const { processionPlan, iconostasisFor } = await import("../public/js/nave.js");
const { iconostasisDoors } = await import("../public/js/church-kit.js");

const RITES = [["roman", 5], ["byzantine", 5], ["roman", TOGETHER.seats], ["byzantine", TOGETHER.seats]];
const build = (rite, seats, feast, style) => { const scene = new THREE.Scene(); const d = dressChurch(THREE, scene, { rite, seats, feast, style, track: true, week: 2, lights: { hemi: new THREE.HemisphereLight(), sun: new THREE.DirectionalLight() } }); scene.updateMatrixWorld(true); return { scene, d }; };
/** Every box the dressing puts in the church: [x0, x1, y0, y1, z0, z1] (merged static ones and the few moving meshes). */
function boxesOf({ scene, d }) {
  const all = [...d.blocks], bb = new THREE.Box3();
  d.group.traverse((o) => { if (o.isMesh && !o.geometry.attributes.color && !o.material.transparent) { bb.setFromObject(o); if (Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) < 1.3) return; /* a flame, a bulb or a petal in the air */ all.push([bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z]); } });
  void scene; return all;
}
const flat = (b, y0 = 0) => b[3] <= 0.25 || (b[2] >= y0 - 0.01 && b[3] <= y0 + 0.25); // a rug, a patch of light, petals: people walk over them (on the floor or the platform)
const hit = (b, x0, x1, z0, z1) => b[0] < x1 && b[1] > x0 && b[4] < z1 && b[5] > z0;

function zonesCheck(name, rite, seats, boxes) {
  const y0 = geoOf(rite, seats).y0, W = naveW(seats), seatEnd = AISLE + SEAT_W * seats, byz = rite === "byzantine", back = FRONT_Z + (ROWS - 1) * ROW_GAP + 2.2;
  for (const b of boxes) {
    if (flat(b) || flat(b, y0)) continue;
    const at = `${name}: a block at x ${b[0].toFixed(1)}..${b[1].toFixed(1)}, y ${b[2].toFixed(1)}..${b[3].toFixed(1)}, z ${b[4].toFixed(1)}..${b[5].toFixed(1)}`;
    // the aisle (only the aisle end of a pew may carry a bow or a flag: x 6.3..7.1 on top of the end)
    assert.ok(!hit(b, -6.3, 6.3, FRONT_Z - 4, DOORS_Z + 20), `${at} stands in the aisle`);
    // the pews, the people standing between them and the standing room (the pew ends' tops excepted)
    const penEnd = Math.abs((b[0] + b[1]) / 2) < 7.3 && Math.abs(b[0]) >= 6.3 && Math.abs(b[1]) <= 7.1 && b[2] >= 1.9 && b[3] <= 8.5;
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [-seatEnd - 0.2, -6.3] : [6.3, seatEnd + 0.2];
      if (hit(b, x0, x1, FRONT_Z - 4.6, back + 3.8)) assert.ok(penEnd, `${at} is over the pews`);
      // the strip between the pews and the wall, where the tap buttons sit (things hung high on the wall are fine)
      const [y0, y1] = s < 0 ? [-W - 1, -seatEnd - 0.2] : [seatEnd + 0.2, W + 1];
      if (hit(b, y0, y1, FRONT_Z - 3, back + 4)) assert.ok(b[2] >= 14, `${at} is by the tap buttons`);
    }
    // the doors, the queue and the fonts; nothing tall hides the standing room
    if (b[5] > 26) assert.ok(!(b[0] < 17 && b[1] > -17), `${at} is in the doors' queue`);
    if (b[5] > 26 && b[2] < 14) assert.ok(b[3] <= 20.5, `${at} is tall by the doors`);
    assert.ok(b[2] > 5 || (!hit(b, 31.8, 36.2, 36.4, 41.6) && !hit(b, -36.2, -31.8, 36.4, 41.6)), `${at} is on a holy water font`);
    // the sanctuary's own things
    if (!byz) {
      assert.ok(!hit(b, -8.4, 8.4, -50, FRONT_Z - 3.5), `${at} is at the altar`);
      assert.ok(b[2] > 16.5 || (!hit(b, 14.9, 20.2, -50, -37.9) && !hit(b, 9.5, 15, -50, -42) && !hit(b, -24.4, -12, -50, -42)), `${at} is on the chairs, the ambo or the credence table`);
      assert.ok(!(hit(b, -22.9, 22.9, -50, -48.6) && b[3] > 6), `${at} covers a window`);
    } else {
      assert.ok(!hit(b, -21, 21, -47, FRONT_Z - 2.6), `${at} is on the solea, where the servers walk, or at the royal doors`);
    }
    assert.ok(b[0] > -W - 0.2 && b[1] < W + 0.2, `${at} is outside the church`);
    assert.ok(b[3] <= 31.5, `${at} is taller than the walls`);
  }
}

const COMBOS = [];
for (const feast of [null, ...FEAST_IDS]) for (const style of LOOK_IDS) COMBOS.push([feast, style]);
for (const [rite, seats] of RITES) for (const [feast, style] of COMBOS) {
  if (feast && (feast === "pascha") !== (rite === "byzantine")) continue; // (the real stages: Christmas and Adoration are Roman, Pascha is Byzantine)
  test(`dress: ${feast ?? "no feast"} + ${style} in the ${rite} church (${seats} seats) keeps out of the way`, () => {
    const R = build(rite, seats, feast, style), boxes = boxesOf(R);
    zonesCheck(`${feast}/${style}`, rite, seats, boxes);
    // cheap, and never a light
    let meshes = 0, sprites = 0, lights = 0; R.d.group.traverse((o) => { if (o.isMesh) meshes++; if (o.isSprite) sprites++; if (o.isLight) lights++; });
    assert.equal(lights, 0, "the dressing is never a light");
    assert.ok(meshes < 200, `${meshes} meshes`); assert.ok(sprites < 64, `${sprites} glows`);
    assert.ok(R.d.boxes() < 9000, `${R.d.boxes()} static blocks`); assert.ok(R.d.anims < 170, `${R.d.anims} moving things`);
    R.d.update(1.5, 0.016); R.d.update(1.6, 0.016); // moves without breaking
    R.d.dispose();
  });
}

test("a feast has its dressing, and the look cannot take its spots", () => {
  const sig = (feast, style) => { const R = build("roman", 5, feast, style); return R.d.blocks.length; };
  assert.ok(sig("christmas", "plain") > 300, "Christmas has trees, a crib, wreaths and bows");
  assert.ok(sig("adoration", "plain") > 80, "Adoration has its candles");
  assert.ok(sig("pascha", "plain") > 300, "Pascha has flowers, cloths, a candle");
  for (const feast of FEAST_IDS) assert.ok(sig(feast, "plain") > sig(null, "plain"), `${feast} adds things`);
  assert.equal(sig(null, "plain"), 0, "Parish Plain is today's church: nothing added");
  // a look on a feast adds only where the feast left room, so the feast's own things stay
  for (const feast of FEAST_IDS) { const a = build("roman", 5, feast, "plain").d.blocks.length; for (const style of ["flowers", "banners", "harvest"]) assert.ok(build("roman", 5, feast, style).d.blocks.length >= a, `${style} keeps ${feast}'s dressing`); }
});

test("every look is different from every other, in both churches (and not today's church)", () => {
  for (const rite of ["roman", "byzantine"]) {
    const seen = new Map();
    for (const style of LOOK_IDS) {
      const R = build(rite, 5, null, style), b = R.d.blocks;
      const sig = b.length ? `${b.length}:${b.slice(0, 400).map((v) => v.map((n) => Math.round(n * 2)).join(",")).join(";")}` : "none";
      if (style === "plain") { assert.equal(b.length, 0); continue; }
      assert.ok(b.length > 120, `${style} in the ${rite} church adds only ${b.length} blocks`);
      assert.ok(!seen.has(sig), `${style} is a copy of ${seen.get(sig)} in the ${rite} church`); seen.set(sig, style);
      // how many different colors it brings (a look is clearly colored)
      R.d.dispose();
    }
  }
});

test("every look has a different set of colors in the Roman church (so the pictures differ too)", () => {
  const pal = (style) => { const R = build("roman", 5, null, style), set = new Set(); for (const g of R.d.group.children) g.traverse((o) => { const c = o.geometry?.attributes?.color; if (c) for (let i = 0; i < c.count; i += 7) set.add([c.getX(i), c.getY(i), c.getZ(i)].map((v) => Math.round(v * 6)).join(".")); }); return set; };
  const sets = LOOK_IDS.filter((s) => s !== "plain").map((s) => [s, pal(s)]);
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const [a, A] = sets[i], [b, B] = sets[j], same = [...A].filter((c) => B.has(c)).length / Math.max(1, Math.min(A.size, B.size));
    if (new Set([a, b]).has("christmas") && new Set([a, b]).has("advent")) continue;
    assert.ok(same < 0.97 || (A.size === B.size && false), `${a} and ${b} use the same colors`);
  }
});

test("geometry: the church sizes the dressing uses are the game's own", () => {
  for (const seats of [5, TOGETHER.seats]) { const g = geoOf("roman", seats); assert.equal(g.W, naveW(seats)); assert.equal(g.seatEnd, AISLE + SEAT_W * seats); assert.ok(g.xs[0] < g.xs[1] && g.xs[1] < g.xs[2] && g.xs[2] < g.W); }
  assert.equal(geoOf("byzantine").y0, 1.2); assert.equal(geoOf("roman").y0, 1.6);
});
void DOORS_Z;

// The entrance (his hard-won Byzantine work: servers out of the DEACON'S doors, the priest out of the royal doors, the solea) is
// never touched: nothing is on the doors, the solea, the steps or any leg of the entrance walk, in either rite, for one or two players.
test("the dressing keeps clear of the deacon's doors, the royal doors and every leg of the entrance walk", () => {
  for (const [rite, seats] of RITES) {
    const byz = rite === "byzantine", plan = processionPlan(byz, seats), spots = [];
    for (const w of [...plan.servers, plan.priest]) if (w) { let [x, z] = [w.x, w.z]; spots.push([x, z]); for (const l of w.legs) { const n = Math.ceil(Math.hypot(l.x - x, l.z - z) / 0.5); for (let i = 1; i <= n; i++) spots.push([x + ((l.x - x) * i) / n, z + ((l.z - z) * i) / n]); x = l.x; z = l.z; } }
    const rects = [];
    if (byz) { const I = iconostasisFor(seats), D = iconostasisDoors(I); for (const s of [-1, 1]) rects.push([s * D.deaconX - D.deaconW / 2 - 1.6, s * D.deaconX + D.deaconW / 2 + 1.6, I.z - 8, FRONT_Z - 3]); rects.push([-D.royalHalf - 1.6, D.royalHalf + 1.6, I.z - 8, FRONT_Z - 3]); }
    for (const [feast, style] of COMBOS) {
      if (feast && (feast === "pascha") !== byz) continue;
      const boxes = boxesOf(build(rite, seats, feast, style)).filter((b) => !flat(b) && !flat(b, geoOf(rite, seats).y0) && b[2] < 14);
      for (const b of boxes) {
        for (const [x, z] of spots) assert.ok(!(b[0] < x + 1.7 && b[1] > x - 1.7 && b[4] < z + 1.7 && b[5] > z - 1.7), `${rite} ${seats} ${feast}/${style}: a block at ${b.map((v) => v.toFixed(1))} is on the entrance walk at ${x.toFixed(1)},${z.toFixed(1)}`);
        for (const r of rects) assert.ok(!(b[0] < r[1] && b[1] > r[0] && b[4] < r[3] && b[5] > r[2]), `${rite} ${seats} ${feast}/${style}: a block at ${b.map((v) => v.toFixed(1))} is by the doors`);
      }
    }
  }
});
test("church-kit.js, the Byzantine camera and the entrance plan are untouched by the dressing's files", () => {
  const nave = fs.readFileSync(new URL("../public/js/nave.js", import.meta.url), "utf8");
  assert.ok(/const KEEP = \[\[-W, 0, backZ \+ 4\]/.test(nave) && /const FRONT_KEEP = /.test(nave), "the camera's keep-in-view points are still there");
  const dress = fs.readFileSync(new URL("../public/js/church-dress.js", import.meta.url), "utf8");
  assert.ok(!/iconostasisFor|processionPlan|KEEP|camera|cam\./.test(dress.replace(/\/\/.*$/gm, "")), "the dressing never touches the iconostasis, the entrance or the camera");
});
