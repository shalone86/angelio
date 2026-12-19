// The church's decor for each rack style (decor.js): every style builds in each of the three rooms, stays cheap, keeps what
// the game needs clear (the aisle, the lanes, the racks' candles, the lamp, where everyone waits and the entrance), is
// matching on both sides, never lights the room, and moves a little.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
globalThis.location ??= { hostname: "angelio.org" }; // church.js asks where it runs
const { LAYOUT, SPOTS, CHAPEL_RACKS, romanRoom, byzantineRoom, romanProcession, byzantineProcession, route } = await import("../public/js/church.js");
const { buildDecor, DECOR_STYLES } = await import("../public/js/decor.js");
const { RACKS } = await import("../public/js/racks.js");
const { clearWalk } = await import("../public/js/kit/steer.js");

// the real three.js, in node (a tiny pretend page for the glows' canvas)
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("../public/vendor/three-r128.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };

const ROOMS = [["roman", { rite: "roman" }], ["byzantine", { rite: "byzantine" }], ["chapel", { rite: "roman", chapel: true }]];
const build = (style, room, extra = {}) => { const scene = new THREE.Scene(); return { scene, decor: buildDecor(THREE, scene, { style, ...room, track: true, ...extra }) }; };
const count = (o) => { let meshes = 0, sprites = 0, lights = 0; o.traverse((c) => { if (c.isMesh) meshes++; if (c.isSprite) sprites++; if (c.isLight) lights++; }); return { meshes, sprites, lights }; };
const lo = (b) => b[3] <= 0.2; // a flat rug or a carpet on the floor: people walk over it

// where the racks stand (their footprint with room for the people kneeling), per room
const rackZones = (room) => (room.chapel
  ? CHAPEL_RACKS.map((r) => (r.rot ? { x0: r.x - 4.4, x1: r.x + 4.4, z0: r.z - 8.4, z1: r.z + 8.4 } : { x0: r.x - 7.2, x1: r.x + 7.2, z0: r.z - 4.6, z1: r.z + 2.8 }))
  : LAYOUT.racks.map((r) => ({ x0: r.x - 7.2, x1: r.x + 7.2, z0: -4.6, z1: 2.8 })));
const inZone = (b, z, pad = 0) => b[0] < z.x1 + pad && b[1] > z.x0 - pad && b[4] < z.z1 + pad && b[5] > z.z0 - pad;

test("there are 20 rack styles, each with decor, and the decor ids are the rack ids", () => {
  assert.equal(DECOR_STYLES.length, 20);
  assert.deepEqual([...DECOR_STYLES].sort(), RACKS.map((r) => r.id).sort());
});

for (const style of DECOR_STYLES) for (const [name, room] of ROOMS) for (const dark of [false, true]) {
  test(`decor ${style} in the ${name} church${dark ? " (dark)" : ""}: builds, stays cheap, lights nothing, keeps everything clear, and moves`, () => {
    const { scene, decor } = build(style, room, { dark });
    const c = count(decor.group);
    assert.ok(c.meshes < 150, `${style}: ${c.meshes} meshes is a lot for a phone`);
    assert.ok(c.sprites < 36, `${style}: ${c.sprites} glows`);
    assert.equal(c.lights, 0, "decor is never a light (a dark church stays dark)");
    assert.ok(decor.boxes() < 4500, `${style}: ${decor.boxes()} static blocks`);
    assert.ok(decor.anims < 140, `${style}: ${decor.anims} moving things`);
    assert.ok(decor.walls.length < 24, `${style}: ${decor.walls.length} walls`);
    const sp = name === "byzantine" ? byzantineRoom(SPOTS.byzantine) : romanRoom(SPOTS.roman);
    const blocks = decor.blocks, solid = blocks.filter((b) => !lo(b));
    const all = [...solid];
    // dynamic meshes too (their real boxes)
    scene.updateMatrixWorld(true);
    const bb = new THREE.Box3();
    decor.group.traverse((o) => { if (o.isMesh && !o.geometry.attributes.color && !o.material.transparent) { bb.setFromObject(o); all.push([bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z]); } });
    const low = all.filter((b) => b[2] < 9.5); // what stands at people's height (hanging lamps and banners are higher)
    // 1. the racks: nothing at candle height in or over them (the candles burn up to 6.4)
    for (const z of rackZones(room)) for (const b of all) assert.ok(!(inZone(b, z) && b[2] < 6.8 && b[3] > 0.15), `${style}: something stands in the rack's space at ${b.map((v) => v.toFixed(1))}`);
    // 2. nothing tall in front of the racks (the camera looks from the front, slightly down)
    for (const b of all) if (b[4] > 2.6 && b[2] < 9 && Math.abs((b[0] + b[1]) / 2) < 23.5) assert.ok(b[3] <= (b[4] < 8.5 ? 5.6 : 8.2), `${style}: a ${b[3].toFixed(1)}-high thing in front of the racks at z ${b[4].toFixed(1)}`);
    // 3. the aisle and the lanes people walk (the aisle, the lane in front of the racks, the lane behind them): nothing but flat rugs
    for (const b of low) {
      if (b[3] <= 0.2) continue;
      assert.ok(!(b[0] < 5.4 && b[1] > -5.4 && b[5] > -8.2), `${style}: something stands in the aisle at ${b.map((v) => v.toFixed(1))}`);
      if (!room.chapel) assert.ok(!(b[2] < 8 && b[5] > 4.6 && b[4] < 7.4 && b[0] < 22 && b[1] > -22), `${style}: something stands in the lane in front of the racks at ${b.map((v) => v.toFixed(1))}`);
      if (!room.chapel) assert.ok(!(b[2] < 8 && b[5] > -8 && b[4] < -5.2 && b[0] < 17 && b[1] > -17 && b[4] > -9.5), `${style}: something stands in the lane behind the racks at ${b.map((v) => v.toFixed(1))}`);
      assert.ok(!(b[1] > -24.6 && b[0] < -21 && b[5] > 1.6 && b[4] < 10.4) , `${style}: something stands at the door at ${b.map((v) => v.toFixed(1))}`);
    }
    // 4. where the priest and the server wait, the big candle and where everyone ends up: nothing within the people's reach
    const spots = [sp.priestHome, sp.serverHome, sp.big, sp.endPriest, sp.endCandleL, sp.endCandleR, sp.endCross].filter(Boolean);
    for (const s of spots) for (const b of low) assert.ok(!(b[0] < s.x + 2.1 && b[1] > s.x - 2.1 && b[4] < s.z + 2.1 && b[5] > s.z - 2.1 && b[2] < 8 && b[3] > 0.2), `${style}: something stands by ${s.x},${s.z} where someone waits (${b.map((v) => v.toFixed(1))})`);
    // 5. the sanctuary lamp: nothing near it
    const L = sp.lamp;
    for (const b of all) assert.ok(!(b[0] < L.x + 3 && b[1] > L.x - 3 && b[2] < L.y + 4 && b[3] > L.y - 4 && b[4] < L.z + 3 && b[5] > L.z - 3), `${style}: something hangs by the sanctuary lamp`);
    // 6. the floor things are walls, and the walls are on the floor of the room, not in the sanctuary
    for (const w of decor.walls) { assert.ok(Math.abs(w.x) < 24 && w.z > -16 && w.z < 16, `${style}: a wall outside the room at ${w.x},${w.z}`); assert.ok(w.w > 0 && w.d > 0 && w.name); }
    for (const b of solid) if (b[2] < 0.5 && b[3] > 0.6 && b[3] < 14 && Math.abs(b[1] - b[0]) < 6 && b[5] > -15 && !(room.chapel && b[5] < -6)) {
      const cx = (b[0] + b[1]) / 2, cz = (b[4] + b[5]) / 2;
      assert.ok(decor.walls.some((w) => Math.abs(cx - w.x) <= w.w / 2 + 0.6 && Math.abs(cz - w.z) <= w.d / 2 + 0.6), `${style}: a standing block at ${cx.toFixed(1)},${cz.toFixed(1)} has no wall (people would walk through it)`);
    }
    // 7. everyone's walks (the helpers to the racks; the entrance) are clear of the walls
    const walls = decor.walls, r = 1.4;
    const legs = [];
    if (name === "roman") { const p = romanProcession(sp); for (const v of Object.values(p)) { let [x, z] = v.from; for (const [nx, nz] of v.legs) { legs.push([{ x, z }, { x: nx, z: nz }]); [x, z] = [nx, nz]; } } }
    if (name === "byzantine") { const p = byzantineProcession(sp); for (const v of Object.values(p)) { let [x, z] = v.from; for (const [nx, nz] of v.legs) { legs.push([{ x, z }, { x: nx, z: nz }]); [x, z] = [nx, nz]; } } }
    if (!room.chapel) for (const rk of LAYOUT.racks) for (const h of [sp.priestHome, sp.serverHome]) { let [x, z] = [h.x, h.z]; for (const [nx, nz] of route(h.x, h.z, rk.x, 3.6)) { legs.push([{ x, z }, { x: nx, z: nz }]); [x, z] = [nx, nz]; } }
    if (!room.chapel) legs.push([{ x: -23, z: 6 }, { x: -13, z: 6 }], [{ x: 0, z: 14 }, { x: 0, z: -6.6 }], [{ x: -17, z: -6.6 }, { x: 17, z: -6.6 }], [{ x: -21, z: 6 }, { x: 21, z: 6 }]);
    for (const [a, b] of legs) assert.ok(clearWalk(a, b, walls, r), `${style}: a wall is on the way from ${a.x.toFixed(1)},${a.z.toFixed(1)} to ${b.x.toFixed(1)},${b.z.toFixed(1)}`);
    // 8. something moves
    const snap = () => { const p = []; decor.group.traverse((o) => { if (o.isMesh || o.isGroup || o.isSprite) p.push(o.position.x + o.position.y * 3 + o.position.z * 7 + o.rotation.x + o.rotation.y * 2 + o.rotation.z * 5 + o.scale.x * 11 + o.scale.y * 13); }); return p; };
    decor.update(1, 0.016); const a = snap(); for (let i = 0; i < 120; i++) decor.update(1 + i * 0.05, 0.05); const b = snap();
    assert.ok(a.some((v, i) => Math.abs(v - b[i]) > 1e-6), `${style}: nothing moves`);
  });
}

test("the two sides of the church match (x and -x), except where one side is the feature", () => {
  const ONE_SIDED = new Set(["lourdes"]); // a spring runs beside one of the two grottos
  for (const style of DECOR_STYLES.filter((s) => !ONE_SIDED.has(s))) for (const [name, room] of ROOMS) {
    const { decor } = build(style, room), key = (w, s) => `${Math.round(s * w.x)},${Math.round(w.z)}`, set = new Set(decor.walls.map((w) => key(w, 1)));
    for (const w of decor.walls) assert.ok(set.has(key(w, -1)), `${style} (${name}): the wall at ${w.x},${w.z} has no twin at ${-w.x}`);
  }
});

test("the Byzantine church gets icon stands, never a statue of Mary or an angel in front of the icons", () => {
  for (const style of DECOR_STYLES) { const { decor } = build(style, { rite: "byzantine" }); for (const w of decor.walls) assert.ok(!/statue|angel|grotto/.test(w.name) || style === "lourdes", `${style}: ${w.name} in the Byzantine church`); }
});

test("church.js uses the decor: its walls are walls, it is updated every frame, every rack has its shape", () => {
  const church = fs.readFileSync(new URL("../public/js/church.js", import.meta.url), "utf8");
  assert.ok(church.includes("buildDecor(") && church.includes("...decor.walls") && church.includes("decor.update("));
  assert.ok(church.includes("rackShape("), "church.js doesn't call rackShape");
  const shapes = fs.readFileSync(new URL("../public/js/rack-shapes.js", import.meta.url), "utf8");
  for (const r of RACKS) assert.ok(church.includes(`"${r.id}"`) || shapes.includes(`"${r.id}"`) || shapes.includes(`${r.id}:`), `no rack shape for ${r.id}`);
});

test("every decor file is in the service worker", () => {
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  for (const f of ["decor", "decor-kit", "decor-props", "rack-shapes"]) assert.ok(sw.includes(`"js/${f}.js"`), `sw.js is missing js/${f}.js`);
});
