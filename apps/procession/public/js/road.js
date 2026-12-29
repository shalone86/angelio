// 3D voxel road & procession renderer (three.js r128, global THREE from vendor/three-r128.min.js).
// Loads Shalone's .vox models from /api/art with crisp procedural 3D stand-ins for road hazards & helpers.
import { readVox, toScene } from "./vox.js";
import { randomLook, recolor } from "./looks.js";
import { buildAnimalGroup, animalVariantById, VOX_SCALE } from "./animals.js";
import { pickVariant, roadScale } from "./critters.js";
import { turnToward } from "./kit/steer.js"; // the one walking module: every turn goes through it (no snapping, no spinning)
import { MARCH, frameAt, drawnCycles, idleFps, leanFor } from "./gait.js";
import { MARCHERS, CREW } from "./crew.js";
import { LANE_X, FRONT_Z, SPAWN_Z, ROAD_HALF, CHURCH_STOP_Z, CHURCH_HALL, ARRIVE_T, arrivalZ, stretchOf, isNight } from "./procession.js";
import { flairById } from "./flair.js";
import { crewFit, accessoryBoxes, beltY } from "./crew-fit.js";
import { buildGrounds } from "./church-grounds.js";
import { PAINT, CAR_SHAPES, carBoxes, truckBoxes, instrumentBoxes, hatBoxes, listBoxes, BAND_COLORS } from "./road-props.js";
import { ROAD_HOUSES, CHURCHES, CHURCH_SCALE, HOUSE_SCALE, houseFaces, glassIds, isChurchDoor, churchGlass } from "./town-houses.js";
import { createDecor } from "./decor.js";
import { makeKit } from "./decor-kit.js"; // DECOR HOOK (part B): what each stage and banner brings to the road (decor.js)

const ART = typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

// The helper is drawn a bit bigger than the column (a new kid has to find it) and stands on a soft disc with a bobbing arrow over its head.
export const HELPER_SCALE = 1.3;
export const CREW_IDS = ["sacristan", "hospitality", "groundskeeper", "choir", "monsignor"];

export const MODELS = [
  "server-cross-walk", "server-cross-idle", "server-candle-walk", "server-candle-idle",
  "priest-mass-walk", "priest-idle", "priest-walk-fast",
  "east-priest-phelonion-walk",
  "server-idle", "server-walk",
  "man-walk", "man-idle", "man-beard-walk", "man-beard-idle",
  "woman-walk", "woman-idle", "child-walk", "child-idle", "child-girl-walk", "child-girl-idle",
  "grandfather-walk", "grandfather-idle", "grandmother-walk", "grandmother-idle",
  ...CREW_IDS.flatMap((id) => [`crew-${id}-walk`, `crew-${id}-idle`]),
  "dog-idle", "dog-walk", "cat-idle", "cat-walk",
  "goose-a", "goose-b", "goose-c", "goose-d", // his geese (Drawings → Procession!: geese); until he draws one, the sculpted goose below

  "procession-pothole", "procession-lamp", "procession-car", "procession-town-car", "procession-truck",
  "procession-bridge", "procession-band", "procession-angel",
];

/** True when a road obstacle is actually moving (stops idling once a road walker reaches targetX). */
export function isObstacleWalking(o) {
  if (!o) return false;
  if (o.exit) return true; // leaving by a side street (procession.js leaveByStreet)
  if (o.kind === "cat") return Math.abs(o.vx ?? 0) > 1;
  if (o.kind === "person" || o.kind === "wanderer" || o.kind === "dog") {
    return o.targetX != null || Math.abs(o.vx ?? 0) > 0.1;
  }
  return false;
}

export const idleSlugFor = (walkSlug) => walkSlug.replace(/-walk$/, "-idle");

/** His town houses (town-houses.js), from the app's own copies in houses/: { name: houseFaces(...) }. Missing ones are left out
 * (the boxy stand-ins stand there instead). */
export async function loadHouses(names = [...ROAD_HOUSES, ...Object.keys(CHURCHES)]) {
  const out = {};
  await Promise.all(names.map(async (n) => {
    try {
      const r = await fetch(`houses/${n}.vox`); if (!r.ok) return;
      const bytes = await r.arrayBuffer(), vox = readVox(bytes);
      const D = CHURCHES[n], h = houseFaces(vox, { glass: D ? churchGlass(n, glassIds(bytes), vox.palette) : glassIds(bytes), skip: D ? isChurchDoor(vox.palette, D) : null }); if (h) out[n] = h;
    } catch { /* the boxy house (or church) stands there */ }
  }));
  return out;
}

export async function loadModels(names = MODELS) {
  const out = {};
  let list = {};
  try { list = (await (await fetch(`${ART}/api/art`)).json()).voxels ?? {}; } catch { return out; }
  await Promise.all(names.filter((n) => list[n]).map(async (n) => {
    try {
      const r = await fetch(`${ART}/api/art/vox?slug=${encodeURIComponent(n)}&v=${encodeURIComponent(list[n].saved)}`);
      if (r.ok) out[n] = { vox: readVox(await r.arrayBuffer()), fps: list[n].fps ?? 4 };
    } catch { /* stand-in used */ }
  }));
  return out;
}

const SEASON_VESTMENT = "#2f8a4c";
const CAR_COLORS = ["#d9403a", "#2b6cb0", "#e39c1e", "#2d9354", "#7b5ca8"];
const CAT_COLORS = ["#e08a38", "#32353d", "#b8afa4", "#d9c2a3", "#4c433b"];
const BAND_ROBES = ["#c8262f", "#e3b341", "#2e5fa8", "#e3b341", "#c8262f"];
const FOLK_SLUGS = ["child-walk", "child-girl-walk", "man-walk", "woman-walk", "grandfather-walk", "grandmother-walk"];

// `closeUp`: a picture of the helper alone, standing on the road facing you (the home screen's helper card; like Convent Kitchen's chef close-up).
export function createRoad(canvas, { models = {}, crewInfo, crews, together = false, flairId = "classic", closeUp = false, houses = null }) {
  const THREE = window.THREE;
  const fl = flairById(flairId).scene;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const skyDay = new THREE.Color("#7ac8ff");
  const skyNight = new THREE.Color("#1b2948");
  const skyMarket = new THREE.Color("#bce4b8");
  const skyRiver = new THREE.Color("#8fd8f8");
  const skyWind = new THREE.Color("#b8cee0");
  scene.background = skyDay.clone();
  scene.fog = new THREE.Fog(skyDay.clone(), 135, 225);

  const cam = new THREE.PerspectiveCamera(42, 1, 1, 420);
  const hemi = new THREE.HemisphereLight("#fff7e2", "#4b6935", 0.96);
  const sun = new THREE.DirectionalLight("#ffe6c0", 0.58);
  sun.position.set(-28, 68, 44);
  scene.add(hemi, sun);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = new Map();
  const mat = (hex, extra = null) => {
    const k = extra ? `${hex}:${JSON.stringify(extra)}` : hex;
    if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color: hex, ...(extra ?? {}) }));
    return mats.get(k);
  };
  const block = (w, h, d, x, y, z, m, parent = scene) => {
    const o = new THREE.Mesh(box, m);
    o.scale.set(w, h, d);
    o.position.set(x, y + h / 2, z);
    parent.add(o);
    return o;
  };

  // His detailed road things (road-props.js): every box of one in a few instanced meshes, solid, glass and lit, so a car is three
  // draw calls. `paint` turns road-props' PAINT colors into this car's own.
  const glassMat = new THREE.MeshLambertMaterial({ color: "#bfe3ff", transparent: true, opacity: 0.5, depthWrite: false });
  const shade = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const propGroup = (build, paint = null, into = new THREE.Group()) => {
    const boxes = listBoxes(build), o = new THREE.Object3D(), col = new THREE.Color();
    const swap = paint ? { [PAINT.body]: paint, [PAINT.dark]: shade(paint, 0.78), [PAINT.light]: "#" + new THREE.Color(paint).lerp(new THREE.Color("#ffffff"), 0.3).getHexString() } : {};
    for (const kind of ["S", "G", "L"]) {
      const list = boxes.filter((b) => b[7] === kind); if (!list.length) continue;
      const m = kind === "G" ? glassMat : kind === "L" ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial();
      const im = new THREE.InstancedMesh(box, m, list.length);
      list.forEach(([w, h, d, x, y, z, hex], i) => {
        o.position.set(x, y + h / 2, z); o.scale.set(w, h, d); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
        if (kind !== "G") im.setColorAt(i, col.set(swap[hex] ?? hex));
      });
      im.renderOrder = kind === "G" ? 2 : 0;
      into.add(im);
    }
    return into;
  };
  // His upload with the slug (procession-car, procession-truck) wins: drawn facing +x, made `len` long.
  const ownProp = (slug, len) => {
    const m = models[slug] && meshFor(slug, {}); if (!m) return null;
    const cells = m.userData.cells?.[0] ?? []; const xs = cells.map((c) => c[0]);
    const long = xs.length ? Math.max(...xs) - Math.min(...xs) + 1 : len;
    m.scale.setScalar(len / long); showFrame(m, 0); return m;
  };

  let haloTex = null;
  function getHaloTex() {
    if (haloTex) return haloTex;
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255, 224, 120, 0.92)");
    g.addColorStop(0.5, "rgba(255, 195, 70, 0.35)");
    g.addColorStop(1, "rgba(255, 180, 40, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    haloTex = new THREE.CanvasTexture(c);
    return haloTex;
  }

  // Static terrain: green grass fields, raised curbs/sidewalks, dark slate asphalt road
  const grassMat = new THREE.MeshLambertMaterial({ color: "#68ac52" });
  const roadMat = new THREE.MeshLambertMaterial({ color: "#4e5766" });
  const walkMat = new THREE.MeshLambertMaterial({ color: "#cfc6b4" });
  block(360, 1.0, 320, 0, -1.0, -30, grassMat);
  block(86, 0.36, 260, 0, -0.30, -24, walkMat);
  block(ROAD_HALF * 2, 0.18, 260, 0, 0, -24, roadMat);

  // Scrolling road lane dashes & roadside trees/houses
  const DASH_STEP = 18;
  const dashes = [];
  const dashMat = new THREE.MeshBasicMaterial({ color: "#ffe169" });
  for (let z = -112; z <= 64; z += DASH_STEP) {
    const row = new THREE.Group();
    row.position.z = z;
    block(1.2, 0.08, 7.5, -10, 0.19, 0, dashMat, row);
    block(1.2, 0.08, 7.5, 10, 0.19, 0, dashMat, row);
    scene.add(row);
    dashes.push(row);
  }

  const sceneries = [];
  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const g = new THREE.Group();
    g.position.set(side * (47 + (i % 3) * 4), 0, -110 + i * 22);
    if (i % 3 === 0 && !Object.keys(houses ?? {}).length) {
      // Little voxel house (until his town houses load: then the roadside's own rows of his houses are the houses, and this is a tree)
      block(10, 7.5, 9, 0, 0, 0, mat("#f0e6d2"), g);
      block(11, 2.5, 10, 0, 7.5, 0, mat("#b5433b"), g);
      block(2.2, 2.2, 0.4, -side * 2, 3.2, 4.6, mat("#f8d774"), g);
    } else {
      // Pine / leaf tree
      block(2.2, 4.5, 2.2, 0, 0, 0, mat("#6b4426"), g);
      block(7.5, 5.0, 7.5, 0, 4.2, 0, mat("#3d8742"), g);
      block(5.2, 3.8, 5.2, 0, 8.8, 0, mat("#4c9c50"), g);
    }
    scene.add(g);
    sceneries.push(g);
  }

  // Destination parish church (rolls in at end of timed stages; doorways sit at local z = 0)
  const churchGroup = new THREE.Group();
  churchGroup.visible = false;
  const churchRoofMat = new THREE.MeshLambertMaterial({ color: "#9c4338" });
  if (!Object.keys(houses ?? {}).length) block(120, 0.24, 72, 0, 0.20, -24, mat("#d8cfb9"), churchGroup); // limestone plaza apron (the stand-in church's)
  // his church's grounds round it: forecourt, parking lots with cars, lawns, trees, lamps and a wall (church-grounds.js)
  if (Object.keys(houses ?? {}).length) {
    const gk = makeKit({ THREE, group: churchGroup, id: "church-grounds" });
    buildGrounds(gk, { night: false });
    gk.finish();
  }
  // his churches (town-houses.js CHURCHES), one or the other each time the procession nears the end (his wish, Dec 23), with their
  // gold doors on hinges; else the stand-in of boxes
  let doorPivots = [];
  const churchLooks = [];  // [{ name, g, doors }]
  for (const name of Object.keys(CHURCHES)) {
    const his = houses?.[name]; if (!his) continue;
    const D = CHURCHES[name], S = CHURCH_SCALE, sx = his.w, sy = his.d, g = new THREE.Group();
    const fileX = (x) => (x - Math.floor(sx / 2)) * S, fileZ = (y) => (sy - 1 - y - Math.floor(sy / 2)) * S; // a voxel's near corner, from the file's numbers
    const doorFront = fileZ(D.y0) + S, z0 = 0.2 - doorFront; // his doors stand where the old ones did (local z 0): the procession walks up to them
    const kit = makeKit({ THREE, group: g, id: "church-" + name });
    const Y = 0.44 - D.z0 * S; // (on the plaza, its doorstep at the plaza: anything under the door goes under the ground)
    kit.townHouse(his, 0, z0, { s: S, pal: his.palette, lit: false, front: true, y: Y });
    kit.finish();
    const x0 = fileX(D.x0), x1 = fileX(D.x0 + D.w), half = (x1 - x0) / 2, high = D.h * S, y0 = Y + D.z0 * S;
    const back = z0 + fileZ(D.y1), thick = doorFront - fileZ(D.y1) - 0.2; // the doors' back face (their hinges) and how thick they are
    // inside the doors: a hall the procession walks into, its floor, walls and ceiling dim and its far end warm with candlelight
    const IN = CHURCH_HALL, wall = mat("#4a3c34"), floor = mat("#7a5232"), glow = new THREE.MeshBasicMaterial({ color: "#ffd98a" });
    block(x1 - x0, 0.3, IN, (x0 + x1) / 2, y0 - 0.1, back - IN / 2, floor, g);
    for (const sx of [x0 - 0.4, x1 + 0.4]) block(0.8, high + 1, IN, sx, y0 - 0.1, back - IN / 2, wall, g);
    block(x1 - x0 + 1.6, 0.6, IN, (x0 + x1) / 2, y0 + high, back - IN / 2, wall, g);
    block(x1 - x0, high, 0.4, (x0 + x1) / 2, y0, back - IN, glow, g); // the far end, lit
    for (const cx of [x0 + half * 0.5, x1 - half * 0.5]) { block(0.6, 3.2, 0.6, cx, y0, back - IN + 1.4, mat("#c9a040"), g); block(0.5, 0.9, 0.5, cx, y0 + 3.2, back - IN + 1.4, glow, g); } // two candlesticks
    // his gold doors, on hinges at their back corners: they swing in (road.js sync), out of the helpers' way beside the door
    const gold = mat(D.colors[0]), seam = mat(D.colors[1] ?? "#d2a53c"), handle = mat("#b8892a");
    const doors = [-1, 1].map((s) => {
      const pv = new THREE.Group();
      pv.position.set(s < 0 ? x0 : x1, y0, back);
      g.add(pv);
      block(half, high, thick, -s * half / 2, 0, thick / 2, gold, pv);
      for (let k = 1; k < 4; k++) block(0.25, high - 1.2, 0.2, -s * (half * k) / 4, 0.6, thick + 0.1, seam, pv); // its planks
      for (const yy of [high * 0.22, high * 0.72]) block(half - 0.8, 0.4, 0.2, -s * half / 2, yy, thick + 0.1, seam, pv); // and bands
      block(0.9, 1.6, 0.6, -s * (half - 1.4), high * 0.45, thick + 0.3, handle, pv); // his handles, one each
      return { pv, s: -s };
    });
    g.visible = false; churchGroup.add(g); churchLooks.push({ name, g, doors });
  }
  if (churchLooks.length) { churchLooks[0].g.visible = true; doorPivots = churchLooks[0].doors; } else buildStandInChurch();
  /** Puts up one of his churches at random (no change while only one has loaded). */
  const pickChurch = (rand = Math.random) => {
    if (churchLooks.length < 2) return churchLooks[0]?.name ?? null;
    const pick = churchLooks[Math.floor(rand() * churchLooks.length)];
    for (const c of churchLooks) c.g.visible = c === pick;
    doorPivots = pick.doors; return pick.name;
  };
  function buildStandInChurch() {
    block(20, 0.25, 2.2, 0, 0.24, 5.0, mat("#cbc1aa"), churchGroup); // step 1
    block(18, 0.45, 2.0, 0, 0.24, 3.4, mat("#dfd6c0"), churchGroup); // step 2
    block(16, 0.65, 2.0, 0, 0.24, 1.8, mat("#ebe3cf"), churchGroup); // threshold step
    block(38, 17, 26, 0, 0.6, -13, mat("#efe6d2"), churchGroup);      // stone nave
    block(40, 2.4, 28, 0, 17.6, -13, churchRoofMat, churchGroup);   // roof eaves
    block(30, 2.6, 26, 0, 20.0, -13, churchRoofMat, churchGroup);   // upper gable
    block(14, 14, 13, 0, 17.0, -4.5, mat("#f2ead8"), churchGroup);  // bell tower
    block(15.2, 2.2, 14.2, 0, 31.0, -4.5, churchRoofMat, churchGroup); // tower crown
    block(10.5, 2.8, 9.5, 0, 33.2, -4.5, churchRoofMat, churchGroup);
    block(6.0, 3.0, 5.5, 0, 36.0, -4.5, churchRoofMat, churchGroup);
    block(1.1, 7.0, 1.1, 0, 39.0, -4.5, mat("#f0c040"), churchGroup); // gold cross
    block(4.6, 1.1, 1.1, 0, 43.2, -4.5, mat("#f0c040"), churchGroup);
    // Warm rose window & belfry arch glow
    block(6.2, 6.2, 0.5, 0, 10.6, 0.1, mat("#7a5c32"), churchGroup);
    const roseCols = ["#f5c242", "#e0483e", "#3d82d6", "#f5c242"];
    for (let i = 0; i < 4; i++) {
      block(2.1, 2.1, 0.55, (i % 2 ? 1.2 : -1.2), 11.4 + Math.floor(i / 2) * 2.4, 0.2,
        new THREE.MeshBasicMaterial({ color: roseCols[i] }), churchGroup);
    }
    block(5.4, 6.2, 0.5, 0, 22.0, 2.1, new THREE.MeshBasicMaterial({ color: "#ffe184" }), churchGroup);
    // Warm golden doorway interior + two hinged church doors + wall lanterns
    block(8.2, 8.8, 0.6, 0, 0.8, -0.9, new THREE.MeshBasicMaterial({ color: "#ffe39a" }), churchGroup);
    block(1.4, 9.6, 1.2, -4.8, 0.6, 0.1, mat("#c9bda4"), churchGroup);
    block(1.4, 9.6, 1.2, 4.8, 0.6, 0.1, mat("#c9bda4"), churchGroup);
    block(11.4, 1.4, 1.4, 0, 9.8, 0.1, mat("#c9bda4"), churchGroup);
    doorPivots = [-1, 1].map((s) => {
      const pv = new THREE.Group();
      pv.position.set(s * 4.2, 0.8, 0.05);
      churchGroup.add(pv);
      block(4.2, 9.0, 0.7, -s * 2.1, 0, 0, mat("#6e411f"), pv);
      block(3.4, 0.5, 0.9, -s * 2.1, 2.2, 0, mat("#3b2616"), pv);
      block(3.4, 0.5, 0.9, -s * 2.1, 6.4, 0, mat("#3b2616"), pv);
      block(0.55, 1.1, 0.95, -s * 0.6, 4.2, 0, mat("#e0b03b"), pv);
      return { pv, s };
    });
    for (const sx of [-6.6, 6.6]) {
      block(1.2, 1.6, 1.2, sx, 7.0, 0.8, mat("#2e333f"), churchGroup);
      block(0.8, 0.9, 0.8, sx, 7.35, 0.8, new THREE.MeshBasicMaterial({ color: "#ffd570" }), churchGroup);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getHaloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9,
      }));
      halo.position.set(sx, 7.9, 1.1);
      halo.scale.set(6.5, 6.5, 1);
      churchGroup.add(halo);
    }
  }
  const churchLight = new THREE.PointLight("#ffd075", 0, 80, 1.4);
  churchLight.position.set(0, 14, 6);
  churchGroup.add(churchLight);
  let churchDoorOpen = 0, churchNow = churchLooks[0]?.name ?? null;
  scene.add(churchGroup);

  // .vox helper (lights held candle tips like apps/candles)
  const candleHalos = [];
  const meshFor = (name, look, vestment = null) => {
    const m = models[name];
    if (!m) return null;
    const g = new THREE.Group();
    const all = m.vox.frames.flatMap((_, f) => toScene(m.vox, f));
    if (!all.length) return null;
    const mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2;
    const cx = mid(0), cz = mid(2);
    const isCandle = /-(light|candle)/.test(name);
    const base = isCandle ? models[name.replace(/-(light|candle)(-walk|-idle)?$/, "-idle")] : null;
    const plain = base ? new Set(base.vox.frames.flatMap((_, f) => toScene(base.vox, f).map((c) => c[3]))) : null;
    g.userData.frames = m.vox.frames.map((_, f) => {
      const cells = toScene(m.vox, f).map(([x, y, z, c]) => [x - cx, y, z - cz, c]);
      (g.userData.cells ??= []).push(cells); // (where his body is on each frame: crew-fit.js fits the flair accessories to it)
      const held = plain ? cells.filter((c) => !plain.has(c[3])) : [];
      const top = held.length ? Math.max(...held.map((c) => c[1])) : -Infinity;
      let tips = held.filter((c) => c[1] === top);
      if (isCandle && !tips.length) {
        const embers = cells.filter((c) => c[3].toLowerCase() === "#ff6666");
        const my = embers.length ? Math.max(...embers.map((c) => c[1])) : -Infinity;
        tips = embers.filter((c) => c[1] === my);
      }
      const tipSet = new Set(tips);
      const body = cells.filter((c) => !tipSet.has(c));
      const fr = new THREE.Group();
      const im = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), body.length);
      im.frustumCulled = false;
      const o = new THREE.Object3D(), col = new THREE.Color();
      body.forEach(([x, y, z, c], i) => {
        o.position.set(x, y, z);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
        const mapped = look?.voxelMap?.[String(c).toLowerCase()];
        im.setColorAt(i, col.set(mapped ?? recolor(c, look, vestment)));
      });
      fr.add(im);
      for (const [x, y, z, c] of tips) {
        const flameCol = new THREE.Color(c).lerp(new THREE.Color("#ffd452"), 0.8);
        const tip = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: flameCol }));
        tip.scale.set(1.05, 1.35, 1.05);
        tip.position.set(x, y + 0.1, z);
        fr.add(tip);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: getHaloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.95,
        }));
        halo.position.set(x, y + 0.55, z);
        halo.scale.set(4.0, 4.0, 1);
        fr.add(halo);
        candleHalos.push({ sprite: halo, phase: Math.random() * Math.PI * 2 });
      }
      fr.visible = f === 0;
      g.add(fr);
      return fr;
    });
    g.userData.fps = m.fps;
    return g;
  };
  const showFrame = (g, k) => { const fr = g?.userData?.frames; if (fr?.length > 1) fr.forEach((m, i) => { m.visible = i === k; }); };
  // Turning: every model turns toward the way it goes through kit/steer.js (the short way round, never a snap). The first time a
  // model is seen it simply faces that way.
  const turned = new WeakSet();
  /** The turn for a thing that faces +x to face the way it goes (o.vx, o.vz). */
  const alongX = (o) => Math.atan2(-(o.vz ?? 0), o.vx ?? 1);
  const turnVis = (node, want, dt, rate = 10) => {
    node.rotation.y = turned.has(node) ? turnToward(node.rotation.y, want, dt, rate) : want;
    turned.add(node);
  };
  const standPerson = (robe, hair = "#3b2818") => {
    const g = new THREE.Group();
    block(2.8, 4.4, 2.0, 0, 0, 0, mat(robe), g);
    block(2.9, 0.5, 2.1, 0, 1.9, 0, mat("#f4efe2"), g);
    block(2.4, 2.3, 2.3, 0, 4.5, 0, mat("#efc6a0"), g);
    block(2.6, 1.0, 2.5, 0, 6.2, -0.1, mat(hair), g);
    g.userData.frames = [];
    return g;
  };
  // His Porter dogs and cats (animals.js + critters.js), in a wrapper that faces +x like the old stand-ins so the trot / dash
  // code below turns and bobs it the same way. null if the builder fails (the stand-ins below are the fallback).
  const porterAnimal = (kind) => {
    try {
      const v = pickVariant(kind);
      if (!v) return null;
      const body = buildAnimalGroup(THREE, v, { box, mat, basicMat: (c) => new THREE.MeshBasicMaterial({ color: c }) });
      body.scale.setScalar(roadScale(kind, body.userData.bounds, v.id));
      body.rotation.y = Math.PI / 2; // the animals face +z, the road's animals face +x
      const wrap = new THREE.Group();
      wrap.add(body);
      return wrap;
    } catch { return null; }
  };
  // One goose of the flock: his own model (goose-a … goose-d, 1 voxel = 1/3 unit like Porter's animals) wins over the sculpted one.
  // face (turned the way it walks) > roll (waddle and hop) > the goose, facing +x like the other road animals.
  const gooseMesh = (o) => {
    const v = animalVariantById(o.variant) ?? animalVariantById("goose-a");
    const face = new THREE.Group(), roll = new THREE.Group();
    face.add(roll);
    const built = buildAnimalGroup(THREE, v, { box, mat, basicMat: (c) => new THREE.MeshBasicMaterial({ color: c }) });
    const k = roadScale("goose", built.userData.bounds, v.id);
    let body = built, parts = built.userData.parts ?? {};
    const own = models[v.id] && meshFor(v.id, {});
    if (own?.userData.frames?.length) { body = own; parts = {}; body.scale.setScalar(k / (VOX_SCALE.goose ?? 1)); }
    else body.scale.setScalar(k);
    body.rotation.y = Math.PI / 2; // the animals face +z, the road's animals face +x
    roll.add(body);
    return { face, roll, parts, own: body === own };
  };
  // `march`: this person walks to the column's beat (the same cycle clock as everyone else in it). Otherwise they walk at the speed he
  // drew their walk (the model's own fps), and stand calmly (gait.js).
  const makePerson = (slugs, look, scale = 1.0, vestment = null, { march = false } = {}) => {
    const g = new THREE.Group();
    const walkSlug = slugs.find((n) => models[n]) ?? null;
    const idleSlug = slugs.slice().reverse().find((n) => models[n]) ?? walkSlug;
    const walkMesh = (walkSlug && meshFor(walkSlug, look, vestment)) || standPerson(look.shirt || "#2e5fa8", look.hair);
    const idleMesh = (idleSlug && meshFor(idleSlug, look, vestment)) || standPerson(look.shirt || "#2e5fa8", look.hair);
    walkMesh.visible = true;
    idleMesh.visible = false;
    g.add(walkMesh, idleMesh);
    g.scale.setScalar(scale);
    let walkCycles = 0, idleT = 0;
    return {
      g, walkMesh, idleMesh, march, walkSlug,
      setWalk(w) { walkMesh.visible = !!w; idleMesh.visible = !w; },
      /** One frame: walking plays the walk (the column's beat `beat`, whole cycles, if it marches; else his drawn speed), standing the calm idle. */
      animate(dt, walking, beat = 0) {
        this.setWalk(walking);
        if (walking) {
          const n = walkMesh.userData.frames?.length || 1;
          if (!march) walkCycles += dt * drawnCycles(walkMesh.userData.fps, n);
          showFrame(walkMesh, frameAt(march ? beat : walkCycles, n));
        } else {
          const n = idleMesh.userData.frames?.length || 1;
          idleT += dt * idleFps(idleMesh.userData.fps) / n;
          showFrame(idleMesh, frameAt(idleT, n));
        }
      },
    };
  };

  // Procession column (steerable left/center/right along LANE_X)
  const procGroup = new THREE.Group();
  procGroup.position.set(0, 0, FRONT_Z);
  scene.add(procGroup);
  procGroup.visible = !closeUp;

  // Warm golden candlelight cast ahead of the candle bearers
  const procLight = new THREE.PointLight(fl.lightColor || "#ffbe5c", 0.75, 42, 1.4);
  procLight.position.set(0, 7.5, 2.2);
  procGroup.add(procLight);

  // Subtle glowing lane guide directly under the procession front (above road y=0.18)
  const laneGuide = new THREE.Mesh(
    new THREE.PlaneGeometry(17.5, 18),
    new THREE.MeshBasicMaterial({ color: fl.laneColor || "#ffd85c", transparent: true, opacity: 0.28, depthWrite: false })
  );
  laneGuide.rotation.x = -Math.PI / 2;
  laneGuide.position.set(0, 0.22, 6.0);
  procGroup.add(laneGuide);
  if (fl.laneTrim) {
    const trimMat = new THREE.MeshBasicMaterial({ color: fl.laneTrim, transparent: true, opacity: 0.48, depthWrite: false });
    for (const sx of [-8.55, 8.55]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 18), trimMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(sx, 0.23, 6.0);
      procGroup.add(strip);
    }
  }

  // Ceremonial twin parish banners flanking the priest & servers inside the procession column
  const bannerGroup = new THREE.Group();
  const bannerFlaps = [];
  const bannerHalos = [];
  const bCfg = fl.banner;
  const addBannerFinial = (parent, x, y, z) => {
    const trimM = mat(bCfg.trim);
    if (bCfg.finial === "cross3") {
      block(0.42, 2.5, 0.42, x, y, z, trimM, parent);
      block(1.05, 0.36, 0.42, x, y + 1.95, z, trimM, parent);
      block(1.8, 0.38, 0.42, x, y + 1.32, z, trimM, parent);
      const foot = block(1.25, 0.34, 0.42, x, y + 0.58, z, trimM, parent);
      foot.rotation.z = 0.28;
    } else if (bCfg.finial === "star") {
      block(0.45, 0.6, 0.45, x, y, z, trimM, parent);
      const d1 = block(1.35, 1.35, 0.38, x, y + 0.6, z, trimM, parent);
      d1.rotation.z = Math.PI / 4;
      block(0.55, 0.55, 0.52, x, y + 1.0, z, mat(bCfg.accent), parent);
    } else if (bCfg.finial === "spear") {
      block(0.65, 0.5, 0.65, x, y, z, trimM, parent);
      block(0.45, 1.4, 0.45, x, y + 0.5, z, mat(bCfg.accent), parent);
      block(0.25, 0.6, 0.25, x, y + 1.9, z, trimM, parent);
    } else {
      block(0.42, 2.1, 0.42, x, y, z, trimM, parent);
      block(1.5, 0.4, 0.42, x, y + 1.25, z, trimM, parent);
    }
  };
  const addBannerEmblem = (parent, x, y, z) => {
    const em = mat(bCfg.accent);
    if (bCfg.emblem === "cross3") {
      block(0.38, 2.3, 0.52, x, y + 0.2, z, em, parent);
      block(1.1, 0.34, 0.54, x, y + 1.95, z, em, parent);
      block(1.85, 0.38, 0.54, x, y + 1.38, z, em, parent);
      const foot = block(1.15, 0.32, 0.54, x, y + 0.62, z, em, parent);
      foot.rotation.z = 0.28;
    } else if (bCfg.emblem === "star") {
      const s = block(1.3, 1.3, 0.52, x, y + 0.7, z, em, parent);
      s.rotation.z = Math.PI / 4;
      block(0.4, 2.2, 0.54, x, y + 0.25, z, em, parent);
      block(2.2, 0.4, 0.54, x, y + 1.15, z, em, parent);
    } else if (bCfg.emblem === "diamond") {
      const d = block(1.55, 1.55, 0.52, x, y + 0.6, z, em, parent);
      d.rotation.z = Math.PI / 4;
    } else if (bCfg.emblem === "chevron") {
      block(1.9, 0.55, 0.52, x, y + 1.5, z, em, parent);
      block(1.5, 0.55, 0.52, x, y + 0.7, z, em, parent);
    } else {
      block(0.42, 2.4, 0.52, x, y + 0.2, z, em, parent);
      block(1.7, 0.42, 0.52, x, y + 1.5, z, em, parent);
    }
  };
  for (const side of [-1, 1]) {
    const px = side * 7.8;
    const pz = 4.6;
    // Upright wooden/gilded banner staff + crossbar
    block(0.48, 13.4, 0.48, px, 0.6, pz, mat(bCfg.pole), bannerGroup);
    block(0.66, 0.85, 0.66, px, 4.0, pz, mat(bCfg.trim), bannerGroup);
    block(4.5, 0.38, 0.44, px, 12.6, pz, mat(bCfg.pole), bannerGroup);
    for (const tip of [-2.25, 2.25]) block(0.55, 0.55, 0.55, px + tip, 12.52, pz, mat(bCfg.trim), bannerGroup);
    addBannerFinial(bannerGroup, px, 14.0, pz);

    const panel = new THREE.Group();
    panel.position.set(px, 7.6, pz);
    bannerGroup.add(panel);
    if (bCfg.style === "pennant") {
      block(3.8, 1.3, 0.32, 0, 3.5, 0, mat(bCfg.cloth), panel);
      block(3.0, 1.3, 0.32, side * 0.4, 2.2, 0, mat(bCfg.cloth), panel);
      block(2.1, 1.3, 0.32, side * 0.85, 0.9, 0, mat(bCfg.cloth), panel);
      block(4.0, 0.36, 0.38, 0, 4.6, 0, mat(bCfg.trim), panel);
      addBannerEmblem(panel, 0, 2.0, 0);
    } else if (bCfg.style === "swallowtail") {
      block(3.8, 3.6, 0.32, 0, 1.2, 0, mat(bCfg.cloth), panel);
      for (const tx of [-1.25, 1.25]) {
        block(1.3, 1.4, 0.32, tx, -0.2, 0, mat(bCfg.cloth), panel);
        block(1.3, 0.38, 0.38, tx, -0.58, 0, mat(bCfg.fringe), panel);
      }
      block(4.05, 0.4, 0.38, 0, 4.5, 0, mat(bCfg.trim), panel);
      block(0.32, 3.6, 0.38, -1.85, 1.2, 0, mat(bCfg.trim), panel);
      block(0.32, 3.6, 0.38, 1.85, 1.2, 0, mat(bCfg.trim), panel);
      addBannerEmblem(panel, 0, 1.4, 0);
    } else {
      // Gonfalon / Labarum full ceremonial drop panel
      block(3.8, 4.8, 0.32, 0, 0.1, 0, mat(bCfg.cloth), panel);
      block(4.05, 0.42, 0.38, 0, 4.58, 0, mat(bCfg.trim), panel);
      block(0.32, 4.8, 0.38, -1.85, 0.1, 0, mat(bCfg.trim), panel);
      block(0.32, 4.8, 0.38, 1.85, 0.1, 0, mat(bCfg.trim), panel);
      for (let t = -1.35; t <= 1.36; t += 0.9) {
        block(0.45, 0.75, 0.34, t, -0.65, 0, mat(bCfg.fringe), panel);
      }
      if (bCfg.style === "labarum") {
        block(3.1, 0.65, 0.36, 0, 3.65, 0, mat(bCfg.accent), panel);
        block(3.1, 0.65, 0.36, 0, 0.25, 0, mat(bCfg.accent), panel);
      }
      addBannerEmblem(panel, 0, 0.95, 0);
    }

    // Fluttering cloth ribbons hanging off crossbar ends
    for (const rSide of [-1, 1]) {
      const rp = new THREE.Group();
      rp.position.set(px + rSide * 2.15, 12.5, pz);
      block(0.32, 2.7, 0.22, 0, -2.7, 0, mat(bCfg.ribbon), rp);
      bannerGroup.add(rp);
      bannerFlaps.push({ mesh: rp, axis: "x", base: 0.12, amp: 0.14, phase: side * 0.9 + rSide * 1.4 });
    }

    // Optional hanging glowing glass lanterns beneath outer crossbar tips
    if (bCfg.lantern) {
      const lx = px + side * 2.2;
      block(0.18, 0.9, 0.18, lx, 11.7, pz, mat(bCfg.trim), bannerGroup);
      block(0.85, 1.1, 0.85, lx, 10.6, pz, new THREE.MeshBasicMaterial({ color: "#ffe27a" }), bannerGroup);
      block(0.95, 0.25, 0.95, lx, 10.45, pz, mat(bCfg.trim), bannerGroup);
      block(0.95, 0.25, 0.95, lx, 11.65, pz, mat(bCfg.trim), bannerGroup);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getHaloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9,
      }));
      halo.position.set(lx, 11.15, pz);
      halo.scale.set(5.2, 5.2, 1);
      bannerGroup.add(halo);
      bannerHalos.push({ sprite: halo, phase: side * 1.3 });
    }
  }
  if (bCfg.bunting) {
    // Festive market bunting cord spanning above the procession between the two poles
    const bCols = bCfg.buntingColors || ["#e03c45", "#ffd166", "#2ba6a4"];
    block(15.6, 0.16, 0.16, 0, 12.2, 4.6, mat("#fff5db"), bannerGroup);
    for (let i = 0; i < 7; i++) {
      const bx = -6.0 + i * 2.0;
      const dip = (1 - Math.pow(bx / 7.8, 2)) * 0.65;
      const pv = new THREE.Group();
      pv.position.set(bx, 12.25 - dip, 4.6);
      block(1.3, 1.35, 0.24, 0, -1.35, 0, mat(bCols[i % bCols.length]), pv);
      block(0.75, 0.65, 0.24, 0, -2.0, 0, mat(bCols[(i + 1) % bCols.length]), pv);
      bannerGroup.add(pv);
      bannerFlaps.push({ mesh: pv, axis: "x", base: 0.1, amp: 0.18, phase: i * 0.85 });
    }
  }
  procGroup.add(bannerGroup);

  const procMembers = [];
  // The nine of the column: the same fixed people every round (crew.js MARCHERS). They march to one beat (gait.js) and lean into a lane change.
  for (const m of MARCHERS) {
    const look = m.server ? { ...m.look, shirt: fl.serverShirt || "#c8262f" } : m.look;
    const p = makePerson(m.slugs, look, 0.96, m.priest ? (fl.vestment || SEASON_VESTMENT) : null, { march: true });
    p.baseZ = m.z; p.baseX = m.x;
    p.g.position.set(m.x, 0, m.z);
    p.g.rotation.y = Math.PI; // face forward (-Z) up the road
    procGroup.add(p.g);
    procMembers.push(p);
  }

  // Player Advance Crew actor(s) — start facing away (-Z, Math.PI) up the road. Two players: his same helper model twice, one in
  // Blue (a blue shirt and a blue ring on the ground) and one in Red.
  const crewActors = [];
  const crewFlaps = [];
  // the cape, sash, pennant or lantern, fitted to his model on every frame (crew-fit.js: they used to sit inside the body on
  // some models and flicker as he walked)
  const attachCrewAccessory = (targetGroup, cfg, frames = []) => {
    if (!cfg?.accessory) return;
    const fit = crewFit(frames), parts = accessoryBoxes(cfg.accessory, fit);
    if (!parts) return;
    const matOf = (k) => (k === "color" ? mat(cfg.accColor) : k === "trim" ? mat(cfg.accTrim) : k === "pole" ? mat("#5c3d22") : k === "frame" ? mat("#3a3e4d")
      : k === "lamp" ? new THREE.MeshBasicMaterial({ color: cfg.accColor }) : mat(cfg.accTrim));
    const put = ([w, h, d, x, y, z, k, rz], parent) => { const o = block(w, h, d, x, y, z, matOf(k), parent); if (rz) o.rotation.z = rz; return o; };
    for (const b of parts.fixed) put(b, targetGroup);
    if (parts.flap) {
      const pv = new THREE.Group();
      pv.position.set(...parts.flap.at);
      for (const b of parts.flap.boxes) put(b, pv);
      targetGroup.add(pv);
      const flap = { cape: { base: 0.16, amp: 0.18, k: 1.3 }, sash: { base: 0.18, amp: 0.2, k: 1.1 }, pennant: { base: 0.25, amp: 0.22, k: 1.2 } }[cfg.accessory];
      crewFlaps.push({ mesh: pv, ...(parts.flap.axis ? { axis: parts.flap.axis } : {}), base: flap.base, amp: flap.amp, phase: crewActors.length * flap.k });
    }
    if (parts.halo) {
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getHaloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.85,
      }));
      halo.position.set(...parts.halo);
      halo.scale.set(4.5, 4.5, 1);
      targetGroup.add(halo);
    }
  };
  const addCrew = (look, ringHex, info = crewInfo, vestment = fl.vestment || SEASON_VESTMENT, accCfg = null) => {
    const slugs = info?.id ? [`crew-${info.id}-walk`, info.voxWalk, info.voxIdle, `crew-${info.id}-idle`] : [info.voxWalk, info.voxIdle];
    const actor = makePerson(slugs, look, HELPER_SCALE, vestment);
    actor.g.rotation.y = Math.PI;
    attachCrewAccessory(actor.g, accCfg, [...(actor.walkMesh.userData.cells ?? []), ...(actor.idleMesh.userData.cells ?? [])]);
    scene.add(actor.g);
    // Subtle reach ring around advance crew
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(8.5, 9.2, 32),
      new THREE.MeshBasicMaterial({ color: ringHex, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.25;
    scene.add(ring);
    // "That's you": a soft filled disc under the helper's feet and (alone) a gold arrow bobbing over its head
    const disc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 28), new THREE.MeshBasicMaterial({ color: ringHex, transparent: true, opacity: 0.5, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.24;
    scene.add(disc);
    let arrow = null;
    if (together) { // a bobbing blue or red diamond over the head, so each helper is easy to tell apart
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.5), new THREE.MeshBasicMaterial({ color: ringHex }));
      gem.scale.y = 1.5; gem.position.y = 14;
      actor.g.add(gem);
    } else {
      arrow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.2, 4), new THREE.MeshBasicMaterial({ color: "#ffc93c" }));
      arrow.rotation.x = Math.PI; // point down at the helper
      arrow.position.y = 11.5;
      actor.g.add(arrow);
    }
    crewActors.push({ actor, ring, disc, arrow });
  };
  const lookOf = (c) => ({ ...(c?.look ?? CREW[0].look) }); // each helper is the same person every round (crew.js)
  if (together) {
    addCrew({ ...lookOf(crews?.blue), shirt: "#2f7de1", dress: "#2f7de1", belt: bCfg.trim || "#f4efe2" }, "#2f7de1", crews?.blue, fl.crew.vestment || SEASON_VESTMENT, { accessory: "cape", accColor: "#2f7de1", accTrim: bCfg.trim || "#f4efe2" });
    addCrew({ ...lookOf(crews?.red), shirt: "#e0453f", dress: "#e0453f", belt: bCfg.trim || "#f4efe2" }, "#e0453f", crews?.red, fl.crew.vestment || SEASON_VESTMENT, { accessory: "cape", accColor: "#e0453f", accTrim: bCfg.trim || "#f4efe2" });
  } else {
    addCrew(
      { ...lookOf(crewInfo), shirt: fl.crew.shirt || "#2e5fa8", dress: fl.crew.dress || "#c8262f", belt: fl.crew.belt || "#f4efe2", voxelMap: fl.crew.voxelMap },
      fl.crew.ring || "#fff1a8",
      crewInfo,
      fl.crew.vestment || fl.vestment || SEASON_VESTMENT,
      fl.crew
    );
  }

  const obMeshes = new Map();
  let bellFxTimer = 0;

  // Church bell gold beam flash
  const bellBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.8, 30, 12),
    new THREE.MeshBasicMaterial({ color: "#ffe170", transparent: true, opacity: 0.55, depthWrite: false })
  );
  bellBeam.visible = false;
  scene.add(bellBeam);

  function buildObstacleMesh(o) {
    const g = new THREE.Group();
    let cat;
    if (o.kind === "pothole") {
      const hole = block(12, 0.24, 8.6, 0, 0.18, 0, mat("#272b34"), g);
      block(8.5, 0.26, 5.5, -0.5, 0.20, 0.3, mat("#161920"), g);
      const patch = block(12.2, 0.28, 8.8, 0, 0.20, 0, mat("#c9b38c"), g);
      patch.visible = false;
      g.userData = { hole, patch };
    } else if (o.kind === "lamp") {
      block(2.4, 1.0, 2.4, 0, 0, 0, mat("#3a404d"), g);
      block(1.1, 11, 1.1, 0, 1.0, 0, mat("#2e333f"), g);
      block(3.2, 0.8, 3.2, 0, 11.8, 0, mat("#2e333f"), g);
      const bulb = block(2.2, 2.4, 2.2, 0, 12.6, 0, new THREE.MeshBasicMaterial({ color: "#4d5669" }), g);
      block(3.6, 0.7, 3.6, 0, 15.0, 0, mat("#2e333f"), g);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: getHaloTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      halo.position.set(0, 13.5, 0);
      halo.scale.set(16, 16, 1);
      halo.visible = false;
      g.add(halo);
      g.userData = { bulb, halo };
    } else if (o.kind === "person" || o.kind === "wanderer") {
      const slug = FOLK_SLUGS[o.tintIdx % FOLK_SLUGS.length];
      const p = makePerson([slug, idleSlugFor(slug), "man-idle"], randomLook(Math.random, { clothes: true }), 1.0, null);
      g.add(p.g);
      g.userData = { actor: p };
    } else if (o.kind === "car") {
      const bodyCol = CAR_COLORS[o.tintIdx % CAR_COLORS.length], shape = CAR_SHAPES[(o.id ?? 0) % CAR_SHAPES.length];
      g.add(ownProp(`procession-${shape}`, 14.5) ?? propGroup((k) => carBoxes(k, shape), bodyCol)); // (his car drawing, or his town-car)
      g.userData = {};
    } else if (o.kind === "truck") {
      g.add(ownProp("procession-truck", 15.5) ?? propGroup((k) => truckBoxes(k)));
      g.userData = {};
    } else if (o.kind === "dog") {
      let pup;
      if (models["dog-walk"] || models["dog-idle"]) {
        const d = makePerson(["dog-walk", "dog-idle"], {}, 0.95);
        g.add(d.g);
        g.userData = { actor: d };
      } else if ((pup = porterAnimal("dog"))) {
        g.add(pup);
        g.userData = { pup, wag: null };
      } else {
        // Stand-in pup, built to read clearly as a DOG next to the cats: bigger, white with brown patches,
        // floppy ears hanging down, a long snout with a black nose, a red collar and a wagging tail.
        pup = new THREE.Group();
        const fur = mat("#f3ead8"), patch = mat("#9a5a24"), dark = mat("#2a1a10");
        block(5.6, 2.6, 3.0, 0, 1.4, 0, fur, pup);                       // body
        block(2.2, 0.3, 3.05, -0.6, 3.75, 0, patch, pup);                // patch on the back
        for (const lx of [-2.0, 2.0]) for (const lz of [-0.9, 0.9]) block(0.9, 1.5, 0.9, lx, 0, lz, fur, pup); // legs
        block(0.5, 0.9, 3.1, 2.55, 3.4, 0, mat("#d8322d"), pup);         // red collar
        block(2.8, 2.6, 2.8, 3.6, 3.2, 0, fur, pup);                     // head
        block(1.8, 1.3, 1.9, 5.5, 3.3, 0, mat("#e6dac2"), pup);          // long snout
        block(0.5, 0.6, 0.8, 6.45, 4.0, 0, dark, pup);                   // nose
        block(0.4, 0.5, 0.5, 4.9, 4.9, 0.7, dark, pup);                  // eyes
        block(0.4, 0.5, 0.5, 4.9, 4.9, -0.7, dark, pup);
        block(1.4, 2.4, 0.5, 3.4, 2.4, 1.55, patch, pup);                // floppy ears hanging down
        block(1.4, 2.4, 0.5, 3.4, 2.4, -1.55, patch, pup);
        const wag = new THREE.Group();
        wag.position.set(-2.9, 3.6, 0);
        block(0.7, 0.7, 2.0, -0.4, 0, 0, patch, wag);                     // tail (wags side to side)
        pup.add(wag);
        pup.scale.setScalar(1.1);
        g.add(pup);
        g.userData = { pup, wag };
      }
    } else if (o.kind === "goose") {
      const gs = gooseMesh(o);
      g.add(gs.face);
      g.userData = { goose: gs };
    } else if (o.kind === "cat" && (models["cat-walk"] || models["cat-idle"])) {
      // His own cat (Drawings → animals: cat-idle / cat-walk) wins over the stand-in below.
      const c = makePerson(["cat-walk", "cat-idle"], {}, 0.8);
      g.add(c.g);
      g.userData = { actor: c };
    } else if (o.kind === "cat" && (cat = porterAnimal("cat"))) {
      g.add(cat);
      g.userData = { cat, tail: null };
    } else if (o.kind === "cat") {
      const coat = CAT_COLORS[o.tintIdx % CAT_COLORS.length];
      cat = new THREE.Group();
      block(4.4, 2.0, 2.3, 0, 0.9, 0, mat(coat), cat);
      for (const lx of [-1.5, 1.5]) for (const lz of [-0.7, 0.7]) block(0.7, 1.0, 0.7, lx, 0, lz, mat("#f4efe2"), cat);
      block(2.3, 2.1, 2.3, 2.1, 2.1, 0, mat(coat), cat);
      block(0.7, 1.1, 0.7, 2.0, 4.0, 0.85, mat(coat), cat);
      block(0.7, 1.1, 0.7, 2.0, 4.0, -0.85, mat(coat), cat);
      const eyeMat = new THREE.MeshBasicMaterial({ color: "#fff08a" });
      block(0.3, 0.55, 0.55, 3.2, 2.9, 0.55, eyeMat, cat);
      block(0.3, 0.55, 0.55, 3.2, 2.9, -0.55, eyeMat, cat);
      const tail = new THREE.Group();
      tail.position.set(-2.1, 2.1, 0);
      block(0.7, 2.5, 0.7, 0, 0, 0, mat(coat), tail);
      block(0.7, 0.8, 0.7, -0.4, 2.2, 0, mat("#f4efe2"), tail);
      cat.add(tail);
      g.add(cat);
      g.userData = { cat, tail };
    } else if (o.kind === "puddle") {
      // A puddle (his note, Dec 23: the water needs a detail upgrade): wet, darker ground round an uneven pool, deeper blue in
      // the middle, the sky in it, a glint that slides, rings that spread, and a splash when the procession walks into it.
      // Same size as before (13 x 10.6 at the start: the game spreads it by stretching it across the road).
      const wet = [[15.2, 11.6, 0, 0], [12.6, 13.2, 0.4, 0], [9.0, 2.0, -4.6, 6.6], [7.0, 1.8, 3.8, -6.4], [2.0, 6.0, 7.8, -1.8], [1.8, 5.0, -7.8, 2.2]]
        .map(([w, d, x, z], i) => block(w, 0.04, d, x, i < 2 ? 0.24 : 0.22, z, mat("#141a24", { transparent: true, opacity: i < 2 ? 0.34 : 0.22, depthWrite: false }), g)); // (see-through, so any ground looks wet: tarmac, bricks, stone)
      const pool = [[13.0, 7.6, 0, 0], [10.6, 10.6, 0.3, 0], [11.8, 9.2, -0.2, 0.3], [4.6, 1.6, -3.4, 5.5], [3.6, 1.4, 4.0, -5.6], [1.4, 4.4, 6.9, -1.2], [1.4, 3.6, -6.9, 1.6]]
        .map(([w, d, x, z]) => block(w, 0.06, d, x, 0.28, z, mat("#4aa6ee"), g));   // its shallow edge, uneven
      const deep = [[10.6, 5.6, 0, 0], [8.0, 8.0, 0.2, 0.1]].map(([w, d, x, z]) => block(w, 0.06, d, x, 0.30, z, mat("#2a7fd6"), g));
      const sky = [[5.2, 1.0, -1.2, -1.8], [3.0, 0.8, 1.6, 0.2], [1.6, 0.7, -2.6, 1.6], [2.2, 0.6, 2.8, 2.4]]
        .map(([w, d, x, z]) => block(w, 0.04, d, x, 0.36, z, mat("#bfe6ff"), g));    // the sky in it
      const gleam = block(2.4, 0.04, 0.8, -1, 0.40, -0.5, mat("#ffffff"), g);
      const ripples = [0, 1].map((n) => { const r = new THREE.Group(); r.position.set(n ? 2.4 : -2.2, 0.39, n ? 1.6 : -1.2);
        r.userData.bars = [0, 1, 2, 3].map(() => block(1, 0.03, 0.2, 0, 0, 0, mat("#d2ebfb"), r)); g.add(r); return r; });
      const drops = Array.from({ length: 9 }, (_, i) => { const d = block(0.7, 0.7, 0.7, 0, 0, 0, mat(i % 3 ? "#9fd4ff" : "#ffffff"), g); d.visible = false;
        const a = (i / 9) * Math.PI * 2; d.userData = { dx: Math.cos(a) * (4 + (i % 3) * 1.2), dz: Math.sin(a) * (3.5 + (i % 2) * 1.5), up: 6 + (i % 4) * 1.2 }; return d; });
      const crown = block(6.0, 0.9, 6.0, 0, 0.3, 0, mat("#cfeeff"), g); crown.visible = false;
      g.userData = { wet, pool, deep, sky, gleam, ripples, drops, crown, splashT: -1, goneT: 0 };
    } else if (o.kind === "brokenBridge") {
      block(18.8, 0.24, 12.2, 0, 0.19, 0, mat("#1f74b3"), g);
      block(14.5, 0.26, 2.4, 0, 0.21, 0, mat("#69c2f7"), g);
      for (const sz of [-6.1, 6.1]) block(19.4, 0.45, 1.2, 0, 0.18, sz, mat("#7d766b"), g);
      for (const sx of [-9.3, 9.3]) block(0.9, 0.65, 12.4, sx, 0.20, 0, mat("#5c3a1d"), g);
      const planks = [];
      for (let i = 0; i < 4; i++) {
        const pl = block(4.0, 0.45, 11.4, -6.8 + i * 4.5, 0.43, 0, mat("#a8703b"), g);
        pl.visible = false;
        planks.push(pl);
      }
      g.userData = { planks };
    } else if (o.kind === "bossBridge") {
      block(360, 0.24, 15.6, 0, 0.19, 0, mat("#1f74b3"), g);
      for (const rz of [-3.0, 3.0]) block(360, 0.26, 2.0, 0, 0.21, rz, mat("#58b8f0"), g);
      for (const sz of [-7.8, 7.8]) block(86, 0.58, 1.6, 0, 0.18, sz, mat("#8c857a"), g);
      for (const sx of [-31, 31]) block(1.2, 1.9, 16.0, sx, 0.20, 0, mat("#6b4423"), g);
      for (const sx of [-34.5, 34.5]) {
        block(1.4, 4.2, 1.4, sx, 0.20, 7.2, mat("#f4efe2"), g);
        block(1.8, 1.2, 1.8, sx, 4.4, 7.2, mat("#d9403a"), g);
      }
      const planks = [];
      for (let i = 0; i < 10; i++) {
        const pl = block(5.4, 0.55, 14.2, -27 + i * 6.0, 0.45, 0, mat("#b5783f"), g);
        pl.visible = false;
        planks.push(pl);
      }
      g.userData = { planks };
    } else if (o.kind === "bossBand") {
      // the marching band (his ask, Dec 23): his people in red coats with white belts and tall hats, a drum major with a mace in
      // front, then two rows of four: trumpets, trombones, drums, a tuba and cymbals. They march across the road (+x).
      const members = [], own = models["procession-band"];
      const BAND = [["mace", 13, 0], ...[["trumpet", "trombone", "snare", "tuba"], ["trumpet", "cymbals", "bass-drum", "trombone"]]
        .flatMap((row, r) => row.map((kind, i) => [kind, 5 - i * 6.5, r ? -3.2 : 3.2]))];
      BAND.forEach(([kind, x, z], i) => {
        const slug = FOLK_SLUGS[(i * 5 + 2) % FOLK_SLUGS.length];
        const look = { ...randomLook(Math.random), shirt: BAND_COLORS.coat, dress: BAND_COLORS.coat, belt: BAND_COLORS.trim, shoes: "#1b1410" };
        const p = own ? makePerson(["procession-band"], look, 0.92, null, { march: true }) : makePerson([slug, idleSlugFor(slug)], look, 0.92, null, { march: true });
        if (!own) {
          const cells = p.walkMesh.userData.cells ?? [], fit = crewFit(cells), all = cells.flat();
          const head = all.filter((c) => c[1] > fit.chin), top = head.length ? Math.max(...head.map((c) => c[1])) + 0.5 : 7.5;
          const hw = head.length ? Math.max(...head.map((c) => Math.abs(c[0]))) + 0.5 : 2, hd = head.length ? Math.max(...head.map((c) => Math.abs(c[2]))) + 0.5 : 2;
          const f = { chin: fit.chin, top, hw, hd, front: fit.chestFront, belt: beltY(fit.chin) };
          propGroup((k) => { instrumentBoxes(k, kind, f); hatBoxes(k, f, BAND_COLORS, { major: kind === "mace" }); }, null, p.g);
        }
        p.g.rotation.y = Math.PI / 2; // (his people face +z; the band marches toward +x)
        p.g.position.set(x, 0, z);
        g.add(p.g);
        members.push(p);
      });
      g.userData = { members };
    }
    return g;
  }

  let decor = null; // DECOR HOOK (part B)
  let time = 0, disposed = false, marchT = 0, prevProcX = LANE_X[1], slideNow = 0;

  const camPlay = { pos: new THREE.Vector3(), look: new THREE.Vector3() }, camEnd = { pos: new THREE.Vector3(), look: new THREE.Vector3() }, camLook = new THREE.Vector3();
  let endCam = 0; // 0 the play camera, 1 the ending's (the whole church)
  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    // Frame all 3 lanes + entire procession column clearly above the bottom controls on phones & desktop
    const narrow = Math.max(0, 1 - cam.aspect);
    if (closeUp) { // the helper near the camera, a little above its eyes, the road behind
      cam.position.set(0, 10 + narrow * 3, 40 + narrow * 12);
      cam.lookAt(0, 5.5, 0);
    } else {
      camPlay.pos.set(0, 82 + narrow * 46, 114 + narrow * 44); camPlay.look.set(0, 0, 2 + narrow * 6);
      // at the end the camera rises and steps back so his whole church shows, towers and crosses too
      camEnd.pos.set(0, 64 + narrow * 44, 176 + narrow * 105); camEnd.look.set(0, 40 + narrow * 6, -8);
      placeCam(endCam);
    }
    cam.updateProjectionMatrix();
  }
  function placeCam(k) {
    cam.position.lerpVectors(camPlay.pos, camEnd.pos, k);
    camLook.lerpVectors(camPlay.look, camEnd.look, k); cam.lookAt(camLook);
  }
  resize();

  // Road plane raycasting for tap / drag controls
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const roadPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPt = new THREE.Vector3();

  function pickRoadPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    raycaster.setFromCamera(ndc, cam);
    if (!raycaster.ray.intersectPlane(roadPlane, hitPt)) return null;
    return { x: hitPt.x, z: hitPt.z };
  }

  const tmpVec = new THREE.Vector3();
  function project(x, y, z) {
    tmpVec.set(x, y, z).project(cam);
    return {
      x: (tmpVec.x * 0.5 + 0.5) * (canvas.clientWidth || innerWidth),
      y: (-tmpVec.y * 0.5 + 0.5) * (canvas.clientHeight || innerHeight),
    };
  }

  let lastDt = performance.now();
  function sync(g) {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.08, (now - lastDt) / 1000);
    lastDt = now;
    time += dt;

    // Sky & lighting shift by stretch / night
    const night = isNight(g);
    const stId = stretchOf(g);
    const targetSky = night ? skyNight : stId === "market" ? skyMarket : stId === "river" ? skyRiver : stId === "wind" ? skyWind : skyDay;
    scene.background.lerp(targetSky, 0.08);
    scene.fog.color.copy(scene.background);
    hemi.intensity = night ? 0.62 : 0.96;
    sun.intensity = night ? 0.36 : 0.58;
    grassMat.color.setHex(night ? 0x2d4a3a : stId === "wind" ? 0x5c8b4e : 0x68ac52);
    roadMat.color.setHex(night ? 0x3b4559 : 0x4e5766);
    churchRoofMat.color.setHex(night ? 0x5c353a : 0x9c4338);

    // ── DECOR HOOK (part B): the stage's roadside and the banner's things, built on the first frame (it knows the stage), scrolled with the road ──
    if (!decor) decor = createDecor({ THREE, scene, procGroup, stageId: g.stage.id, flairId, night: !!g.stage.night, houses, reduced: typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches });
    decor.update(time, dt, g.dist || 0, g.churchZ ?? null);
    // ── end DECOR HOOK ──

    // Show destination parish church when approaching or arriving
    const hasChurch = g.churchZ != null && g.churchZ > -145;
    if (hasChurch && !churchGroup.visible) churchNow = pickChurch(); // a new one each time the end comes in sight
    churchGroup.visible = hasChurch;
    if (hasChurch) churchGroup.position.set(0, 0, g.churchZ);
    const wantDoor = g.arriving ? 1 : (g.churchZ != null && g.churchZ > -45 ? 0.35 : 0);
    churchDoorOpen += (wantDoor - churchDoorOpen) * Math.min(1, dt * 6);
    for (const dp of doorPivots) dp.pv.rotation.y = dp.s * churchDoorOpen * 1.45;
    churchLight.intensity = hasChurch ? (night ? 2.2 : 1.1) * (0.4 + 0.6 * churchDoorOpen) : 0;

    // Scroll lane dashes & roadside trees smoothly
    const dashSpan = dashes.length * DASH_STEP;
    const offset = g.dist % dashSpan;
    for (let i = 0; i < dashes.length; i++) {
      let z = -112 + i * DASH_STEP + offset;
      while (z > 56) z -= dashSpan;
      dashes[i].position.z = z;
      dashes[i].visible = g.churchZ == null || z > g.churchZ + 8;
    }
    const scSpan = sceneries.length * 22;
    const scOff = g.dist % scSpan;
    for (let i = 0; i < sceneries.length; i++) {
      let z = -110 + i * 22 + scOff;
      while (z > 66) z -= scSpan;
      sceneries[i].position.z = z;
      sceneries[i].visible = !Object.keys(houses ?? {}).length && g.stage.id !== "river" && (g.churchZ == null || Math.abs(z - g.churchZ + 12) > 22); // only until his houses load (then the roadside has its own trees, and these would stand in the side streets); River Crossing brings its own town (decor-river.js): these would stand in its water
    }

    // Update procession column + steering bank + church entrance march
    const procZ = g.arriving ? arrivalZ(g.arriveT) : FRONT_Z;
    if (!closeUp) { const want = g.arriving ? Math.min(1, g.arriveT / 1.8) : 0, k = want * want * (3 - 2 * want); if (k !== endCam) { endCam = k; placeCam(k); } }
    // at the end the column narrows to go through the doors, two by two, and each one is gone once well inside (the hall is dim)
    const narrowAt = (z) => (g.arriving ? Math.max(0.5, Math.min(1, (z - CHURCH_STOP_Z) / 10)) : 1), goneAt = CHURCH_STOP_Z - CHURCH_HALL + 4;
    procGroup.position.set(g.procX, 0, procZ);
    const lean = (LANE_X[g.procLane] - g.procX) * 0.014;
    procGroup.rotation.z = g.wobble > 0 ? Math.sin(time * 28) * 0.08 : -lean;
    const walkingProc = !g.over;
    // Everyone in the column steps to the same beat, a lane change included (the feet never stop for a slide), and leans into it a little
    // (turned through kit/steer.js, then straightens again).
    const slide = dt > 0 ? (g.procX - prevProcX) / dt : 0;
    prevProcX = g.procX;
    slideNow += (slide - slideNow) * Math.min(1, dt * 12);
    const wantYaw = Math.PI - leanFor(slideNow), beat = marchT * MARCH;
    if (walkingProc) marchT += dt;
    for (const pm of procMembers) {
      pm.g.visible = !g.arriving || procZ + pm.baseZ >= goneAt;
      pm.g.position.x = pm.baseX * narrowAt(procZ + pm.baseZ);
      pm.g.rotation.y = turnToward(pm.g.rotation.y, wantYaw, dt, 7);
      pm.animate(dt, walkingProc, beat);
    }
    bannerGroup.visible = !g.arriving || procZ + 4.6 >= goneAt;
    bannerGroup.scale.x = narrowAt(procZ + 4.6);
    for (const f of bannerFlaps) {
      f.mesh.rotation[f.axis || "x"] = f.base + Math.sin(time * (walkingProc ? 4.8 : 2.2) + f.phase) * f.amp;
    }
    for (const bh of bannerHalos) {
      const s = (night ? 6.4 : 4.6) + Math.sin(time * 7 + bh.phase) * 0.4;
      bh.sprite.scale.set(s, s, 1);
    }
    const litProc = g.candles > 0;
    for (const ch of candleHalos) {
      ch.sprite.visible = litProc;
      if (litProc) {
        const baseS = night ? 5.8 : 3.8;
        const s = baseS + Math.sin(time * 9 + ch.phase) * 0.45;
        ch.sprite.scale.set(s, s, 1);
      }
    }
    procLight.intensity = litProc ? (night ? 1.85 : 0.75) + Math.sin(time * 10) * 0.12 : 0;

    // Crew position, smooth facing rotation, & reach ring
    (g.runners ?? [g.crew]).forEach((c0, i) => {
      // (close-up: the helper stands still at the middle of the road, turned toward you, swaying a little)
      const c = closeUp ? { x: 0, z: 0, rot: Math.sin(time * 0.9) * 0.45, moving: false } : c0;
      const { actor, ring, disc, arrow } = crewActors[i] ?? crewActors[0];
      actor.g.position.set(c.x, 0, c.z);
      actor.g.rotation.y = c.rot ?? c.dir; // (the game turns it through kit/steer.js)
      actor.animate(dt, c.moving);
      const flp = crewFlaps[i];
      if (flp) flp.mesh.rotation[flp.axis || "x"] = flp.base + Math.sin(time * (c.moving ? 9.5 : 3.0) + flp.phase) * (c.moving ? flp.amp : flp.amp * 0.35);
      ring.position.set(c.x, 0.25, c.z);
      disc.position.set(c.x, 0.24, c.z);
      if (arrow) arrow.visible = !closeUp;
      if (arrow) arrow.position.y = (11.5 + Math.sin(time * 4.2) * 0.7) / 1; // bobs over the head
      ring.material.opacity = c.fixingId ? 0.6 : together ? 0.4 : 0.24;
      ring.visible = !closeUp;
    });

    if (bellFxTimer > 0) {
      bellFxTimer -= dt;
      bellBeam.visible = true;
      bellBeam.material.opacity = Math.max(0, bellFxTimer * 1.2);
    } else bellBeam.visible = false;

    // Obstacles sync
    const liveObs = new Set(g.obs.map((o) => o.id));
    for (const [id, mesh] of obMeshes) {
      if (!liveObs.has(id)) { scene.remove(mesh); obMeshes.delete(id); }
    }
    for (const o of g.obs) {
      let mesh = obMeshes.get(o.id);
      if (!mesh) {
        mesh = buildObstacleMesh(o);
        scene.add(mesh);
        obMeshes.set(o.id, mesh);
      }
      mesh.position.set(o.x, 0, o.z);
      const frac = Math.min(1, o.pr / Math.max(0.01, o.need));

      if (o.kind === "pothole") {
        mesh.userData.hole.visible = !o.done;
        mesh.userData.patch.visible = !!o.done;
      } else if (o.kind === "lamp") {
        const lit = o.done && !o.miss;
        mesh.userData.bulb.material.color.setHex(lit ? 0xffe46b : 0x4d5669);
        mesh.userData.halo.visible = lit;
      } else if (o.kind === "puddle") {
        const u = mesh.userData, sx = o.halfW / 6.5;
        // mopped: it dries away in a moment; walked into: it stays under their feet and splashes up
        if (o.done && !o.miss) u.goneT += dt;
        if (o.miss && u.splashT < 0) u.splashT = 0;
        const dry = Math.max(0, 1 - u.goneT / 0.35);
        mesh.scale.set(sx * (0.6 + 0.4 * dry), 1, 0.6 + 0.4 * dry);
        mesh.visible = dry > 0;
        u.gleam.position.set(-1 + Math.sin(time * 1.3 + o.id) * 2.2, 0.42, -0.5 + Math.sin(time * 3 + o.id) * 0.6);
        u.gleam.scale.x = (2.4 + Math.sin(time * 5 + o.id) * 0.8) / sx; // (it stays a glint while the puddle stretches)
        u.ripples.forEach((r, n) => { // rings that spread and thin out, one after the other
          const f = ((time * 0.55 + n * 0.5 + o.id * 0.13) % 1), R0 = 0.4 + f * 2.8, th = 0.22 * (1 - f) + 0.04;
          r.userData.bars.forEach((b, i) => { const along = i < 2, sg = i % 2 ? 1 : -1; b.scale.set(along ? th / sx : 2 * R0 / sx, 0.03, along ? 2 * R0 : th); b.position.set(along ? sg * R0 / sx : 0, 0, along ? 0 : sg * R0); });
          r.visible = f < 0.92;
        });
        if (u.splashT >= 0) { // the splash: drops thrown up and out, a crown of spray, then the water settles
          u.splashT += dt; const t = u.splashT % 0.9, k = t / 0.9, show = u.splashT < 2.7;
          u.drops.forEach((d) => { d.visible = show; d.position.set((d.userData.dx * k) / sx, 0.4 + d.userData.up * 4 * k * (1 - k), d.userData.dz * k); d.scale.set(1 / sx, 1, 1).multiplyScalar(0.95 * (1 - 0.5 * k)); });
          u.crown.visible = show && k < 0.5; u.crown.scale.set(6 * (0.6 + k * 1.4) / sx, 0.9 * (1 - k * 1.6), 6 * (0.6 + k * 1.4));
        }
      } else if (o.kind === "brokenBridge" || o.kind === "bossBridge") {
        const planks = mesh.userData.planks;
        const shown = o.done ? planks.length : Math.floor(frac * planks.length);
        planks.forEach((p, i) => { p.visible = i < shown; });
      } else if (o.kind === "person" || o.kind === "wanderer" || o.kind === "dog") {
        const a = mesh.userData.actor;
        const pup = mesh.userData.pup;
        const facing = o.exit ? Math.atan2(o.vx, o.vz) : o.vx !== 0 ? (o.vx > 0 ? Math.PI / 2 : -Math.PI / 2) : o.targetX != null ? Math.sign(o.targetX - o.x) * (Math.PI / 2) : 0;
        if (a) {
          turnVis(a.g, facing, dt);
          a.animate(dt, isObstacleWalking(o));
        } else if (pup) {
          turnVis(pup, o.exit ? alongX(o) : o.vx < 0 ? Math.PI : 0, dt);
          pup.position.y = Math.abs(Math.sin(time * 14)) * 0.45;
          if (mesh.userData.wag) mesh.userData.wag.rotation.y = Math.sin(time * 18) * 0.7;
        }
      } else if (o.kind === "goose") {
        const gs = mesh.userData.goose, { head, wingL, wingR } = gs.parts;
        const ph = o.id * 1.7, run = o.done;
        if (o.exit) turnVis(gs.face, alongX(o), dt); else gs.face.rotation.y = (o.dir ?? 1) < 0 ? Math.PI : 0;
        // waddle: roll side to side and bob along the way; shooed: hop and hurry
        gs.roll.rotation.x = Math.sin(time * (run ? 24 : 5.2) + ph) * (run ? 0.16 : 0.1);
        gs.roll.position.y = run ? Math.abs(Math.sin(time * 18 + ph)) * 1.1 : Math.abs(Math.sin(time * 5.2 + ph)) * 0.18;
        const flap = run ? 0.95 + Math.sin(time * 34 + ph) * 0.65 : frac > 0 ? 0.32 + Math.sin(time * 26 + ph) * 0.22 * frac : 0;
        if (wingL) wingL.rotation.z = -flap;
        if (wingR) wingR.rotation.z = flap;
        if (head) head.rotation.x = run ? -0.45 : Math.sin(time * 5.2 + ph + 1.2) * 0.13 + frac * 0.2; // neck bob (beak up when shooed)
      } else if (o.kind === "cat" && mesh.userData.actor) {
        const a = mesh.userData.actor;
        turnVis(a.g, o.exit ? Math.atan2(o.vx, o.vz) : (o.vx !== 0 ? o.vx : o.dashDir ?? 1) < 0 ? -Math.PI / 2 : Math.PI / 2, dt);
        a.animate(dt, isObstacleWalking(o));
      } else if (o.kind === "cat") {
        const { cat, tail } = mesh.userData;
        turnVis(cat, o.exit ? alongX(o) : (o.vx !== 0 ? o.vx : o.dashDir ?? 1) < 0 ? Math.PI : 0, dt);
        const dashing = Math.abs(o.vx) > 1;
        cat.position.y = dashing ? Math.abs(Math.sin(time * 16)) * 0.45 : 0;
        if (tail) tail.rotation.z = Math.sin(time * (dashing ? 14 : 6) + o.id) * 0.25;
      } else if (o.kind === "bossBand") {
        mesh.userData.members?.forEach((p) => p.animate(dt, true, time * MARCH)); // all in step
        turnVis(mesh, o.exit || o.vx < 0 ? alongX(o) : 0, dt); // (it faces +x; turned the way it marches)
      } else if (o.kind === "car" || o.kind === "truck") {
        if (o.exit) turnVis(mesh, alongX(o), dt); else mesh.rotation.y = 0; // it drives along the road to a side street, then down it
      }
    }

    R.render(scene, cam);
  }

  function flashBellAt(x, z) {
    bellBeam.position.set(x, 15, z);
    bellFxTimer = 0.65;
  }

  return {
    sync,
    resize,
    pickRoadPoint,
    project,
    flashBellAt,
    church: () => churchNow, // which of his churches stands at the end now
    pickChurch: (rand) => (churchNow = pickChurch(rand)),
    dispose() {
      disposed = true;
      decor?.dispose(); // DECOR HOOK (part B)
      R.dispose();
      R.forceContextLoss?.(); // hand the WebGL context back (browsers keep only about 16)
    },
  };
}
