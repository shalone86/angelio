// The road's decor (Procession!): what each stage and each banner brings that you can see. `createDecor` is called once by
// road.js (the DECOR HOOK there) and gives back { update(time, dt, dist), dispose(), stats() ... }.
//  - the stage's roadside, drawn into a ring of road tiles that scroll with the road (decor-stages.js)
//  - the banner's things on those same tiles (the verge, over the road), carried by the procession, and in the air (decor-banners.js)
//  - a few falling bits (FX): petals, snow, confetti... one InstancedMesh, FX_MAX at most, none with reduced motion
// Nothing here is a light, nothing allocates per frame, everything is disposed. Rules for where things stand: decor-props.js.
import { makeKit, sharedParts, disposeShared } from "./decor-kit.js";
import { buildStageTile, buildSky, TILE_LEN, STAGE_DECOR_IDS } from "./decor-stages.js";
import { BANNER_DECOR, FX_MAX } from "./decor-banners.js";
import { adventWeek } from "./season.js";
import { tileStreets, TOP as STREET_TOP, SPAN as STREET_SPAN } from "./streets.js";

export { TILE_LEN, STAGE_DECOR_IDS, BANNER_DECOR };
/** How far his (big) church reaches back from its doors: the tiles there are hidden too. */
export const CHURCH_DEEP = 94; // (and its grounds: church-grounds.js GROUNDS.back)
/** How far its grounds reach toward the procession: the tiles there are hidden too. */
export const CHURCH_FRONT = 42;
export const TILES = 5;                                  // 5 x 48: from z +76 down to the haze
const SPAN = TILES * TILE_LEN, TOP = -170; // (the same as streets.js, where the side streets are worked out)               // tile i sits at TOP + ((i * 48 + dist) mod SPAN)
export const FOG = { near: 175, far: 330 };               // the haze starts further away, so the roadside stays crisp up the road

const FX_KINDS = { // size (x, y, z), fall (units/s, negative falls), sway, spin
  petal: { size: [1.0, 0.16, 1.0], vy: -4.2, sway: 2.6, spin: 1.6 }, snow: { size: [0.85, 0.85, 0.85], vy: -3.6, sway: 1.8, spin: 0 },
  confetti: { size: [0.9, 0.12, 0.9], vy: -6.5, sway: 2.2, spin: 6 }, leaf: { size: [1.1, 0.16, 0.8], vy: -3.2, sway: 3.2, spin: 2.2 },
  glint: { size: [0.6, 0.6, 0.6], vy: 1.6, sway: 1.2, spin: 0, twinkle: true }, ember: { size: [0.6, 0.6, 0.6], vy: 6.5, sway: 1.5, spin: 0, twinkle: true },
  streak: { size: [0.16, 0.16, 4.2], vy: 0, vz: 46, sway: 0, spin: 0 }, shaving: { size: [1.0, 0.1, 0.5], vy: -2.8, sway: 2.4, spin: 3 },
  smoke: { size: [1.3, 1.3, 1.3], vy: 3.4, sway: 1.6, spin: 0 },
};
const AREA = { x: [-30, 30], z: [-60, 56], y: [0, 34] };

/**
 * @param {object} o THREE, scene, procGroup (the procession's group: carried things go in it), stageId, flairId, night,
 *   reduced (prefers-reduced-motion), track (the tests ask where every block is), week (Advent week 1-4, else by today's date)
 */
export function createDecor({ THREE, scene, procGroup = null, stageId = "town", flairId = "classic", night = false, reduced = false, track = false, week = null, tiles = TILES, houses = null }) {
  const root = new THREE.Group(); root.name = "decor"; scene.add(root);
  const shared = sharedParts(THREE), kits = [], tileGroups = [], nearGroups = [], kitTile = [];
  const spec = BANNER_DECOR[flairId] ?? BANNER_DECOR.classic;
  for (let i = 0; i < tiles; i++) {
    // a tile is two groups: near the road (hidden where his church stands at the end) and the edge of town (always there)
    const g = new THREE.Group(); root.add(g); tileGroups.push(g);
    const near = new THREE.Group(), far = new THREE.Group(), outer = new THREE.Group(); g.add(near, far, outer); nearGroups.push(near, far);
    const k = makeKit({ THREE, group: near, id: `${stageId}:${flairId}:${i}`, track, shared, still: reduced, houses, streets: tileStreets(stageId, i) }); // (houses: his town houses, town-houses.js)
    const kf = makeKit({ THREE, group: far, id: `${stageId}:${flairId}:${i}:edge`, track, shared, still: reduced, houses, streets: tileStreets(stageId, i) });
    const ko = makeKit({ THREE, group: outer, id: `${stageId}:${flairId}:${i}:outer`, track, shared, still: reduced, houses, streets: tileStreets(stageId, i) });
    const T = { idx: i, night };
    buildStageTile(k, stageId, T, kf, ko);
    spec.road?.(k, T);
    for (const kk of [k, kf, ko]) { kk.finish(); kits.push(kk); kitTile.push(i); }
  }
  const skyGroup = new THREE.Group(); root.add(skyGroup);
  const skyKit = makeKit({ THREE, group: skyGroup, id: `sky:${stageId}`, track, shared, still: true });
  buildSky(skyKit, stageId); skyKit.finish();
  let procKit = null, procGroupOwn = null;
  if (procGroup && spec.proc) {
    procGroupOwn = new THREE.Group(); procGroup.add(procGroupOwn);
    procKit = makeKit({ THREE, group: procGroupOwn, id: `proc:${flairId}`, track, shared, still: reduced });
    spec.proc(procKit, { week: week ?? adventWeek(new Date()) });
    procKit.finish();
  }

  // ── falling bits ──
  let fx = null;
  if (spec.fx && !reduced) {
    const kind = FX_KINDS[spec.fx.kind] ?? FX_KINDS.petal, n = Math.min(FX_MAX, spec.fx.count ?? 30);
    const mesh = new THREE.InstancedMesh(shared.box, new THREE.MeshBasicMaterial({ fog: false }), n);
    mesh.frustumCulled = false; root.add(mesh);
    const rnd = (a, b) => a + Math.random() * (b - a), col = new THREE.Color();
    const P = Array.from({ length: n }, (_, i) => ({ x: rnd(...AREA.x), y: rnd(...AREA.y), z: rnd(...AREA.z), ph: Math.random() * 6.28, s: rnd(0.75, 1.25) }));
    P.forEach((p, i) => mesh.setColorAt(i, col.set(spec.fx.colors[i % spec.fx.colors.length])));
    fx = { mesh, kind, P, o: new THREE.Object3D() };
    root.userData.fx = fx;
  }
  const bounds = { x: AREA.x, y: AREA.y, z: AREA.z };

  // the haze starts further away (put back on dispose)
  const fog = scene.fog, oldFog = fog ? { near: fog.near, far: fog.far } : null;
  if (fog) { fog.near = FOG.near; fog.far = FOG.far; }

  /** `churchZ`: where the parish church stands when it has rolled in (road.js); the tiles it stands on are hidden so nothing hangs in front of its doors. */
  function update(time, dt, dist, churchZ = null) {
    const off = ((dist % SPAN) + SPAN) % SPAN;
    for (let i = 0; i < tileGroups.length; i++) {
      const z = TOP + ((i * TILE_LEN + off) % SPAN);
      tileGroups[i].position.z = z;
      nearGroups[2 * i].visible = nearGroups[2 * i + 1].visible = churchZ == null || z + TILE_LEN < churchZ - CHURCH_DEEP || z > churchZ + CHURCH_FRONT;
    }
    for (const k of kits) k.update(time, dt);
    procKit?.update(time, dt);
    if (fx && dt > 0) {
      const { mesh, kind, P, o } = fx;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.y += kind.vy * dt * p.s; p.z += (kind.vz ?? 0) * dt;
        if (kind.vz) { if (p.z > AREA.z[1]) { p.z = AREA.z[0]; p.x = rnd2(AREA.x); p.y = 5 + Math.random() * 20; } }
        else if (kind.vy < 0 ? p.y < 0 : p.y > AREA.y[1]) { p.y = kind.vy < 0 ? AREA.y[1] : 0; p.x = rnd2(AREA.x); p.z = rnd2(AREA.z); }
        const sw = Math.sin(time * 0.9 + p.ph) * kind.sway;
        o.position.set(p.x + sw, p.y, p.z + Math.cos(time * 0.7 + p.ph) * kind.sway * 0.5);
        o.rotation.set(kind.spin ? time * kind.spin * 0.4 + p.ph : 0, kind.spin ? time * kind.spin * 0.3 + p.ph : 0, 0);
        const tw = kind.twinkle ? 0.5 + 0.5 * Math.abs(Math.sin(time * 3 + p.ph)) : 1;
        o.scale.set(kind.size[0] * p.s * tw, kind.size[1] * p.s * tw, kind.size[2] * p.s * tw);
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  const rnd2 = ([a, b]) => a + Math.random() * (b - a);
  update(0, 0, 0);

  function dispose() {
    for (const k of kits) k.dispose();
    skyKit.dispose();
    procKit?.dispose();
    if (procGroupOwn) procGroup.remove(procGroupOwn);
    if (fx) { fx.mesh.material.dispose(); fx.mesh.dispose?.(); }
    scene.remove(root);
    disposeShared(shared);
    if (fog && oldFog) { fog.near = oldFog.near; fog.far = oldFog.far; }
  }
  const boxes = () => skyKit.boxes() + kits.reduce((s, k) => s + k.boxes(), 0) + (procKit?.boxes() ?? 0);
  const quads = () => kits.reduce((s, k) => s + k.quads(), 0); // (his town houses' faces)
  return { root, kits, kitTile, skyKit, procKit, update, dispose, boxes, quads, bounds, fx, spec, tiles: tileGroups, near: nearGroups };
}
