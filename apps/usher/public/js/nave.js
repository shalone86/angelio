// The church on screen for Mass Usher (three.js r128, global THREE from vendor/three-r128.min.js): the nave seen from
// the back, rows of pews either side of the aisle, the altar far away, the doors close to you. It draws what usher.js
// says. His MagicaVoxel models come from angelio.org (/api/art), the same way as Candle Rack's: the usher, the people
// walking and sitting (the Mass Usher checklists on the Drawings page). Until a pose is made, his boy and girl stand
// in (bigger for grown-ups), then plain boxes. Everyone's hair, skin, eyes and clothes are their own (looks.js); a
// family wears the family's color.
import { readVox, toScene } from "./vox.js";
import { randomLook, recolor } from "./looks.js";
import { createWalker, tagWalk, showWalk } from "./kit/walk.js";
import { turnToward } from "./kit/steer.js";
import { ROWS, SEATS, pewOf, lanesOf } from "./usher.js";
import { outfitById } from "./outfits.js";
import { dressChurch } from "./church-dress.js";
import { usherById, usherLook, outfitMap } from "./ushers.js";
import {
  SEASON, altarVox, tabernacleVox, lampVox, amboVox, chairVox, credenceVox,
  buildSegmentedWall, addStainedGlassToWall, buildCrucifix,
  buildFullByzantineIconostasis, buildByzantineSanctuary,
  addByzantineWallIcons, addVoxelMysticalSupper, addByzantineDomeLight, iconostasisDoors,
} from "./church-kit.js";

const ART = typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

// Where things stand (1 unit = one voxel; his people are 8 tall, scaled down slightly here so 5×5 pews stay clear).
export const SEAT_W = 6.6, AISLE = 6.6, ROW_GAP = 10.6, FRONT_Z = -30, DOORS_Z = 33;
export const LANE = 4.2, WALK_GAP = 5.0, ENTRY_STAGGER = 0.24; // pew walking corridor, single-file gap, and staggered entry
export const ENTRY_SPEED = 14;
// A follower must gain enough path distance at the 90° turn to retain WALK_GAP in straight-line distance.
export const entryDelay = (i) => i * Math.max(ENTRY_STAGGER, (Math.SQRT2 - 1) * WALK_GAP / ENTRY_SPEED);
const KINDS = ["man", "woman", "grandfather", "grandmother", "child", "child-girl", "monk", "nun", "priest", "east-priest"];
const QUIET = ["#6b6b6b", "#7a6a58", "#5a5a66", "#8a8478", "#4f5a52", "#6a5a5a"];
const GIRLISH = new Set(["woman", "grandmother", "child-girl", "nun", "woman-veil", "woman-hat", "grandmother-veil"]);
const SIZE = { man: 0.95, woman: 0.94, grandfather: 0.92, grandmother: 0.90, child: 0.81, "child-girl": 0.81, monk: 0.95, nun: 0.94, priest: 0.97, "east-priest": 0.97 };

/** Optional church hat or chapel veil for women/grandmothers at Mass (never men), and rite-appropriate priest. */
export function churchVariant(kind, { byzantine = false, rng = Math.random } = {}) {
  if (kind === "priest") return byzantine ? "east-priest" : "priest";
  if (kind === "woman") {
    const t = rng();
    return t < 0.35 ? "woman-veil" : t < 0.60 ? "woman-hat" : "woman";
  }
  if (kind === "grandmother") return rng() < 0.45 ? "grandmother-veil" : "grandmother";
  return kind;
}

const DOOR_ARC = [
  [-6.8, 5.2], [0, 5.8], [6.8, 5.2],
  [-10.2, 10.6], [-3.4, 11.2], [3.4, 11.2], [10.2, 10.6],
  [0, 16.4],
];
/** Semicircle offsets (relative to the usher at the doors) so waiting families never clump on top of each other. */
export const doorOffsets = (n) => Array.from({ length: n }, (_, i) => DOOR_ARC[i] ?? [((i % 4) - 1.5) * 6.8, 16.4 + Math.floor((i - 7) / 4) * 5.6]);

export const SIT_FRAME = 5;

/** Gentle breathing bounce & sway for single-frame seated voxel characters so they don't look frozen. */
export function sitMotion(time, phase = 0, tempo = 2.6) {
  const s = Math.sin(time * tempo + phase);
  const w = Math.sin(time * (tempo * 0.62) + phase * 1.7);
  const nod = Math.sin(time * (tempo * 0.45) + phase);
  return {
    y: Math.max(0, s) * 0.22,
    sx: 1 - s * 0.02,
    sy: 1 + s * 0.035,
    sz: 1 - s * 0.02,
    rz: w * 0.055,
    rx: nod * 0.025,
  };
}

/** Where things sit on one frame of his person (cells: [x, y, z, color] as meshFor centers them; his heads are 4 voxels tall):
 * the top of the head, the shoulder line S, the chest (front, width), the yoke just under the head, the back, the head. */
export function fitOf(cells) {
  if (!cells?.length) return null;
  const span = (list, k) => { const v = list.map((c) => c[k]); return [Math.min(...v) - 0.5, Math.max(...v) + 0.5]; };
  const top = Math.max(...cells.map((c) => c[1])) + 0.5, S = top - 4;
  const pick = (f) => { const l = cells.filter(f); return l.length ? l : cells; };
  const chest = pick((c) => c[1] > S - 2 && c[1] < S - 1), yoke = pick((c) => c[1] > S - 1 && c[1] < S);
  const body = pick((c) => c[1] < S), head = pick((c) => c[1] > S);
  const [x0, x1] = span(chest, 0), [z0, z1] = span(chest, 2), [yx0, yx1] = span(yoke, 0), [yzb, yzf] = span(yoke, 2);
  const [hx0, hx1] = span(head, 0), [hzb, hzf] = span(head, 2), crown = pick((c) => c[1] > top - 2.5);
  const [cx0, cx1] = span(crown, 0), [czb, czf] = span(crown, 2);
  return { cxc: (cx0 + cx1) / 2, chw: (cx1 - cx0) / 2, czc: (czb + czf) / 2, cd: czf - czb, top, S, xc: (x0 + x1) / 2, hw: (x1 - x0) / 2, zf: z1, zc: (z0 + z1) / 2, back: span(body, 2)[0],
    yxc: (yx0 + yx1) / 2, yhw: (yx1 - yx0) / 2, yzf, yzb, hxc: (hx0 + hx1) / 2, hhw: (hx1 - hx0) / 2, hzf, hzb };
}
/** The stand-in's body (a 3×5×2 block with a 2.4 head), until his model is made. */
export const STANDIN_FIT = { cxc: 0, chw: 1.2, czc: 0, cd: 2.2, top: 7.4, S: 5, xc: 0, hw: 1.5, zf: 1, zc: 0, back: -1, yxc: 0, yhw: 1.5, yzf: 1, yzb: -1, hxc: 0, hhw: 1.2, hzf: 1.1, hzb: -1.1 };

/** Floor height under a spot: the sanctuary is raised (Roman: two steps up to a 1.6 platform; Byzantine: a step to the 1.2 amvon). */
export function groundAt(z, byz = false) {
  if (byz) return z < FRONT_Z - 4.5 ? 1.2 : z < FRONT_Z - 2.9 ? 0.6 : 0;
  return z < FRONT_Z - 5 ? 1.6 : z < FRONT_Z - 2.9 ? 1.0 : z < FRONT_Z - 0.8 ? 0.5 : 0;
}
/** Where people stand when Mass begins: in the space in front of their seat (clear of their pew and the one ahead). */
export const STAND_Z = 3.4;
export const SERVER_SCALE = 0.85, PRIEST_SCALE = 1.06;
/** Half the church's width (wall to wall is twice this), and the Byzantine iconostasis across it (its doors: church-kit.js). */
export const naveW = (seats = SEATS) => AISLE + SEAT_W * seats + 5;
export const NAVE_W = naveW();
// (set back far enough that a server can walk along the solea in front of it, clear of the front row standing up)
/** (`seats`: how many sit in a pew: two players' church is wider.) */
export const iconostasisFor = (seats = SEATS) => ({ width: naveW(seats) * 2, z: FRONT_Z - 11.1, yBase: 1.2, height: 25.5 });
export const ICONOSTASIS = iconostasisFor();
export const HOLY_TABLE_Z = FRONT_Z - 18.6;
/**
 * The entrance at the start of Mass (or the Divine Liturgy), as plain numbers so a test can walk it and check nobody walks
 * through anybody, the altar, the pews or the iconostasis (his note: the altar boys clipped through the server and the altar).
 * Each walker: when they appear (`at`, seconds), where, and the legs they walk in order ({x, z, speed}). They end facing the people.
 * Roman: the cross between the two candles up the aisle, the priest behind; the servers stand before the altar, the priest at
 * the foot of the steps. Byzantine: the servers come out of the deacon's doors, one on each side (his note, Dec 18: not
 * the royal doors, those are the priest's), then the priest out of the royal doors, who censes the church down the aisle
 * and back. `door`: which deacon's door opens for that server (-1 left, 1 right).
 */
export function processionPlan(byz, seats = SEATS) {
  const F = FRONT_Z, D = DOORS_Z, back = F + ROWS * ROW_GAP;
  if (byz) {
    // out of his door, along the solea (halfway between the iconostasis and the front row), then forward to his spot
    const ICON = iconostasisFor(seats), dx = iconostasisDoors(ICON).deaconX - 0.1, iz = ICON.z, sol = F - 8;
    const server = (side) => ({ at: 0.9, door: side, x: side * dx, z: iz - 4.5, legs: [{ x: side * dx, z: sol, speed: 5 }, { x: side * 4.8, z: sol, speed: 5 }, { x: side * 4.8, z: F - 4.9, speed: 5 }] });
    return {
      servers: [null, server(-1), server(1)],
      priest: { at: 5.6, x: 0, z: iz - 1.8, legs: [{ x: 0, z: back, speed: 8 }, { x: 0, z: F - 4.8, speed: 8 }] },
    };
  }
  return {
    servers: [
      { at: 0, x: 0, z: D + 4, legs: [{ x: 0, z: F - 4.1, speed: 6 }, { x: 0, z: F - 6.4, speed: 6 }] },
      { at: 1.2, x: -4.25, z: D + 4, legs: [{ x: -4.25, z: F - 4.8, speed: 6 }] },
      { at: 1.2, x: 4.25, z: D + 4, legs: [{ x: 4.25, z: F - 4.8, speed: 6 }] },
    ],
    priest: { at: 1.2, x: 0, z: D + 11, legs: [{ x: 0, z: F + 0.1, speed: 6 }] },
  };
}

/** A standing person drawn in one frame: a slow breath (a little taller, a little sway), smaller than sitting's. */
export function idleMotion(time, phase = 0, tempo = 2.6) {
  const s = Math.sin(time * tempo * 0.8 + phase), w = Math.sin(time * tempo * 0.5 + phase * 1.3);
  return { y: 0, sx: 1 - s * 0.012, sy: 1 + s * 0.025, sz: 1 - s * 0.012, rz: w * 0.03, rx: 0 };
}

const shapeKeys = new WeakMap();
const shapeKey = (fr) => {
  if (!fr || typeof fr !== "object") return "";
  if (!shapeKeys.has(fr)) shapeKeys.set(fr, (fr.voxels ?? []).map((v) => v.join(",")).sort().join(";"));
  return shapeKeys.get(fr);
};
/** True when frame `i` of a `<body>-poses` file has its own drawing (not empty, and not an undrawn MagicaVoxel copy). */
export function frameDrawn(frames = [], i) {
  const fr = frames[i];
  if (!fr?.voxels?.length) return false;
  if (i === 0) return true;
  const k = shapeKey(fr);
  return k !== shapeKey(frames[i - 1]) && k !== shapeKey(frames[0]);
}

/** Ordered model candidates for a seated parishioner (standalone `-sit`, frame 5 of `<body>-poses`, then kneel/idle fallbacks). */
export function sitCandidates(kind, bearded = false) {
  const kid = GIRLISH.has(kind) ? "child-girl" : "child";
  const k = bearded ? "man-beard" : kind;
  const fb = bearded ? ["man"]
    : /^woman-(veil|hat)$/.test(kind) ? ["woman"]
    : kind === "grandmother-veil" ? ["grandmother", "woman"]
    : kind === "grandfather" ? ["old-man", "man"]
    : kind === "grandmother" ? ["woman"]
    : kind === "monk" ? ["man"]
    : kind === "nun" ? ["woman"]
    : kind === "priest" || kind === "east-priest" ? ["man"]
    : [];
  const posesSlugs = [k, ...fb];
  return [
    { slug: `${k}-sit`, sit: true },
    ...posesSlugs.map((s) => ({ slug: `${s}-poses`, frames: [SIT_FRAME], sit: true })),
    ...fb.map((f) => ({ slug: `${f}-sit`, sit: true })),
    `${k}-kneel`,
    ...fb.map((f) => `${f}-kneel`),
    `${k}-idle`,
    ...fb.map((f) => `${f}-idle`),
    { slug: `${kid}-sit`, sit: true },
    { slug: `${kid}-poses`, frames: [SIT_FRAME], sit: true },
    `${kid}-kneel`,
  ];
}

/** Every model the game asks for (whichever exist are used; his boy and girl stand in for the rest). */
export const MODELS = ["usher-idle", "usher-walk", "usher-point",
  ...["usher-woman", "usher-young", "usher-young-girl", "usher-old", "usher-old-woman", "usher-respected", "usher-respected-woman"].flatMap((u) => [`${u}-idle`, `${u}-walk`, `${u}-point`]),
  "server-idle", "server-walk", "priest-idle", "priest-walk-fast", "priest-mass-idle", "priest-mass-walk", "priest-kneel", "priest-poses",
  "server-cross-walk", "server-cross-idle", "server-candle-walk", "server-candle-idle",
  "east-priest-cense", "east-priest-idle", "east-priest-walk", "east-priest-poses", "east-priest-phelonion-idle", "east-priest-phelonion-walk", "east-server-ripidion-walk", "east-server-ripidion-idle", "east-server-candle-walk", "east-server-candle-idle", "east-server-idle",
  "old-man-poses",
  ...["woman-veil", "woman-hat", "grandmother-veil"].flatMap((k) => [`${k}-idle`, `${k}-walk`, `${k}-poses`]),
  ...["man-beard", ...KINDS].flatMap((k) => [`${k}-walk`, `${k}-sit`, `${k}-poses`, `${k}-kneel`, `${k}-idle`])];

export async function loadModels(names = MODELS) {
  const out = {};
  let list = {};
  try { list = (await (await fetch(`${ART}/api/art`)).json()).voxels ?? {}; } catch { return out; }
  await Promise.all(names.filter((n) => list[n]).map(async (n) => {
    try {
      const r = await fetch(`${ART}/api/art/vox?slug=${n}&v=${encodeURIComponent(list[n].saved)}`);
      if (r.ok) out[n] = { vox: readVox(await r.arrayBuffer()), fps: list[n].fps ?? 4 };
    } catch { /* that one stays a stand-in */ }
  }));
  return out;
}

/** Where a seat is: x across (seat 0 by the aisle), z along the nave (the front row nearest the altar). */
export function seatSpot(pew, s) {
  const { row, side } = pewOf(pew), x = AISLE + SEAT_W / 2 + s * SEAT_W;
  return { x: side === 0 ? -x : x, z: FRONT_Z + row * ROW_GAP };
}
/** Where you stand to seat a pew: across the aisle facing its open lane so the family turns in cleanly. */
// Two players: the usher steps to the middle of the aisle and the family comes up nearer the pews (FAM_X2), so nobody
// brushes past his hair (his note, Dec 18); Blue stands a little behind Red, so the two never touch at the same row.
export const FAM_X2 = 4.2;
export const pewEnd = (pew, two = false) => { const { row, side } = pewOf(pew), z = FRONT_Z + row * ROW_GAP; return two ? { x: side === 0 ? -0.8 : 0.8, z: z - (side === 0 ? 0.3 : 2.7) } : { x: side === 0 ? 3.2 : -3.2, z: z - 1.5 }; };
// Two players: each usher stays on their own half of the aisle (Blue left, Red right), families come in at their own side of the doors.
export const TWO = { blue: { color: "#2f7de1", home: -7, axis: -2.2 }, red: { color: "#e0453f", home: 7, axis: 2.2 } };
export const doorOffsets2 = (n) => doorOffsets(n).map(([x, z]) => [x * 0.55, z]);

export function createNave(canvas, { models = {}, rite = "roman", night = false, usherId = "usher", speed = 1, two = false, usherIds = {}, speeds = {}, outfitId = "classic", seats = SEATS, churchStyle = "plain", feast = null }) {
  const outfit = outfitById(outfitId);
  const BYZ = rite === "byzantine";
  const THREE = window.THREE;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(night ? "#0b0a1a" : "#2a2036");
  const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = new Map();
  const mat = (hex) => { if (!mats.has(hex)) mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return mats.get(hex); };
  const block = (w, h, d, x, y, z, m, parent = scene) => { const o = new THREE.Mesh(box, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  let time = 0;
  const timers = [];
  /** Wait on the game's own clock (so a paused game waits too). */
  const later = (sec) => new Promise((done) => (sec > 0 ? timers.push({ at: time + sec, done }) : done()));

  // ── light and the room (Roman: latin.js pieces & stained glass; Byzantine: 3-tier iconostasis, sanctuary & Voxel Relief Mystical Supper) ──
  const hemi = new THREE.HemisphereLight(BYZ ? "#ffe8c8" : "#fff4e0", BYZ ? "#4a3020" : "#5a4a40", night ? 0.38 : 0.85); scene.add(hemi);
  const sun = new THREE.DirectionalLight(BYZ ? "#ffe8c8" : "#ffe6c0", night ? 0.12 : 0.45); sun.position.set(-30, 50, 30); scene.add(sun);
  const W = naveW(seats), backZ = FRONT_Z + ROWS * ROW_GAP;
  const royal = [], deacon = [];
  let doorsOpen = false;
  const deaconOpen = new Set(); // the deacon's doors that are open (their side: -1 or 1)
  if (!BYZ) {
    for (let x = -W; x < W; x += 5.5) {
      for (let z = FRONT_Z - 19; z < DOORS_Z + 18; z += 5.5) {
        const ix = Math.round(x / 5.5), iz = Math.round(z / 5.5);
        const tw = Math.min(5.5, W - x), td = Math.min(5.5, DOORS_Z + 18 - z);
        block(tw, 0.5, td, x + tw / 2, -0.5, z + td / 2, mat((ix + iz) & 1 ? "#cfc4b0" : "#b2a690"));
      }
    }
    block(7.0, 0.12, DOORS_Z - FRONT_Z + 28, 0, 0, (DOORS_Z + 14 + FRONT_Z - 14) / 2, mat("#a8323a")); // aisle carpet
    if (two) for (const sx of [-1, 1]) {
      const m = new THREE.MeshBasicMaterial({ color: sx < 0 ? TWO.blue.color : TWO.red.color, transparent: true, opacity: 0.3, depthWrite: false });
      block(W - AISLE + 0.5, 0.05, DOORS_Z - FRONT_Z + 6, sx * (AISLE + (W - AISLE) / 2 - 0.25), 0.03, (DOORS_Z + FRONT_Z) / 2 + 3, m);
    }
    block(W * 2, 1.6, 14, 0, 0, FRONT_Z - 12, mat("#c8b898"));
    block(W * 2, 1.0, 2.2, 0, 0, FRONT_Z - 4.0, mat("#bfae8c"));
    block(W * 2, 0.5, 2.2, 0, 0, FRONT_Z - 1.9, mat("#b5a482"));
    block(48, 0.1, 11.5, 0, 1.6, FRONT_Z - 12.2, mat("#8a2a32"));
    const V = 0.05 * 9.5;
    const addLat = (vox, x, y, z, ry = 0, scale = 1) => {
      const m = vox.mesh(THREE, V * scale, { mat: { emissive: new THREE.Color("#141008") } });
      const g = new THREE.Group(); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g;
    };
    addLat(altarVox(), 0, 1.6, FRONT_Z - 12.5);
    for (const x of [-5.2, 5.2]) {
      block(0.5, 2.0, 0.5, x, 7.6, FRONT_Z - 14.3, mat("#fbf6ea"));
      block(0.95, 0.35, 0.95, x, 7.4, FRONT_Z - 14.3, mat("#d4a436"));
      block(0.32, 0.6, 0.32, x, 9.6, FRONT_Z - 14.3, new THREE.MeshBasicMaterial({ color: "#ffb347" }));
    }
    if (!night) {
      addLat(tabernacleVox(SEASON.green), 0, 1.6, FRONT_Z - 17.2, 0, 1.25);
      addLat(lampVox(), 4.5, 1.6, FRONT_Z - 17.0);
      const lampLight = new THREE.PointLight("#ff3040", 0.5, 16);
      lampLight.position.set(7.1, 11.0, FRONT_Z - 16.7);
      scene.add(lampLight);
    } else {
      const gold = mat("#e0b33e"), M = new THREE.Group(); M.position.set(0, 7.8, FRONT_Z - 12.5); scene.add(M);
      block(2.4, 0.5, 1.6, 0, 0, 0, gold, M); block(0.5, 2.4, 0.5, 0, 0.5, 0, gold, M);
      for (let i = 0; i < 16; i++) { const ray = new THREE.Mesh(box, gold), a = (i / 16) * Math.PI * 2, len = i % 2 ? 1.3 : 2; ray.scale.set(0.28, len, 0.25); ray.position.set(Math.sin(a) * (1.25 + len / 2), 4.5 + Math.cos(a) * (1.25 + len / 2), 0); ray.rotation.z = -a; M.add(ray); }
      const host = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24), new THREE.MeshBasicMaterial({ color: "#fffaf0" })); host.rotation.x = Math.PI / 2; host.position.set(0, 4.5, 0.1); M.add(host);
      const l = new THREE.PointLight("#ffe6a8", 1.1, 40, 1.4); l.position.set(0, 5, 3); M.add(l);
    }
    buildCrucifix(THREE, scene, { x: 0, y: 21.5, z: FRONT_Z - 18.4, scale: 8.8 });
    addLat(chairVox(true), -21.5, 1.6, FRONT_Z - 15.2, 0.35);
    addLat(chairVox(false), -14.8, 1.6, FRONT_Z - 15.8, 0.25);
    addLat(amboVox(SEASON.green), 17.5, 1.6, FRONT_Z - 9.5, -0.15);
    addLat(credenceVox(), 12.2, 1.6, FRONT_Z - 14.2, -0.3, 0.62);
    const GW = 24, GH = 34, GV = 0.62, ww = GW * GV, bh = GH * GV, bs = 7.5, wx = [-15.5, 15.5];
    const back = buildSegmentedWall(THREE, scene, {
      len: W * 2, height: 30, thick: 1.2, color: "#e9dfcc",
      openings: wx.map((x) => ({ x, w: ww, y: bs, h: bh })), cx: 0, cz: FRONT_Z - 19, ry: 0,
    });
    addStainedGlassToWall(THREE, scene, back, {
      motif: "chalice", x: wx[0], y: bs, gw: GW, gh: GH, gv: GV, wallHex: "#e9dfcc",
      tint: "#c8d8ff", target: [-6, 2, FRONT_Z - 5], withBeam: !night, spotIntensity: 0.7, spotDist: 45,
    });
    addStainedGlassToWall(THREE, scene, back, {
      motif: "dove", x: wx[1], y: bs, gw: GW, gh: GH, gv: GV, wallHex: "#e9dfcc",
      tint: "#ffd6c8", target: [6, 2, FRONT_Z - 5], withBeam: !night, spotIntensity: 0.7, spotDist: 45,
    });
    const sideZ = [-14, 6, 24], sgw = 12, sgh = 26, sgv = 0.56, swW = sgw * sgv, swH = sgh * sgv;
    const midZ = (DOORS_Z + 18 + FRONT_Z - 20) / 2;
    const leftWall = buildSegmentedWall(THREE, scene, {
      len: DOORS_Z - FRONT_Z + 38, height: 30, thick: 1.2, color: "#e9dfcc",
      openings: sideZ.map((z) => ({ x: -(z - midZ), w: swW, y: 7, h: swH })),
      cx: -W, cz: midZ, ry: Math.PI / 2,
    });
    const rightWall = buildSegmentedWall(THREE, scene, {
      len: DOORS_Z - FRONT_Z + 38, height: 30, thick: 1.2, color: "#e9dfcc",
      openings: sideZ.map((z) => ({ x: z - midZ, w: swW, y: 7, h: swH })),
      cx: W, cz: midZ, ry: -Math.PI / 2,
    });
    sideZ.forEach((z, i) => {
      addStainedGlassToWall(THREE, scene, leftWall, {
        motif: ["cross", "chalice", "dove"][i % 3], x: -(z - midZ), y: 7, gw: sgw, gh: sgh, gv: sgv, wallHex: "#e9dfcc",
        tint: "#c8d8ff", target: null, withBeam: false,
      });
      addStainedGlassToWall(THREE, scene, rightWall, {
        motif: ["dove", "cross", "chalice"][i % 3], x: z - midZ, y: 7, gw: sgw, gh: sgh, gv: sgv, wallHex: "#e9dfcc",
        tint: "#ffd6c8", target: null, withBeam: false,
      });
    });
    block(24, 0.3, 14, 0, 0, DOORS_Z + 5, mat("#7a5a3a"));
    for (const sx of [-1, 1]) {
      block(3.8, 3.2, 3.2, sx * 34, 0, DOORS_Z + 6, mat("#d9d0c0"));
      block(4.4, 0.5, 3.8, sx * 34, 3.2, DOORS_Z + 6, mat("#eee7da"));
    }
  } else {
    // Byzantine floor, deep sanctuary behind iconostasis (Holy Table + High Place chairs), 3-tier wall-to-wall iconostasis, Voxel Relief Mystical Supper, side icons, dome light
    for (let x = -W; x < W; x += 5.5) {
      for (let z = FRONT_Z - 26; z < DOORS_Z + 18; z += 5.5) {
        const ix = Math.round(x / 5.5), iz = Math.round(z / 5.5);
        const tw = Math.min(5.5, W - x), td = Math.min(5.5, DOORS_Z + 18 - z);
        block(tw, 0.5, td, x + tw / 2, -0.5, z + td / 2, mat((ix + iz) & 1 ? "#8f6753" : "#b7a286"));
      }
    }
    block(7.0, 0.12, DOORS_Z - FRONT_Z + 28, 0, 0, (DOORS_Z + 14 + FRONT_Z - 14) / 2, mat("#a8323a"));
    if (two) for (const sx of [-1, 1]) {
      const m = new THREE.MeshBasicMaterial({ color: sx < 0 ? TWO.blue.color : TWO.red.color, transparent: true, opacity: 0.3, depthWrite: false });
      block(W - AISLE + 0.5, 0.05, DOORS_Z - FRONT_Z + 6, sx * (AISLE + (W - AISLE) / 2 - 0.25), 0.03, (DOORS_Z + FRONT_Z) / 2 + 3, m);
    }
    block(W * 2, 1.2, 22, 0, 0, FRONT_Z - 15.5, mat("#9c8a6c")); // sanctuary amvon
    block(W * 2, 0.6, 2.2, 0, 0, FRONT_Z - 4.0, mat("#9c8a6c"));
    block(W * 2, 56, 1, 0, 0, FRONT_Z - 26.5, mat("#c8b090"));
    for (const sx of [-1, 1]) block(1, 56, DOORS_Z - FRONT_Z + 46, sx * W, 0, (DOORS_Z + 18 + FRONT_Z - 28) / 2, mat("#d8c4a0"));
    block(24, 0.3, 14, 0, 0, DOORS_Z + 5, mat("#7a5a3a"));
    const built = buildFullByzantineIconostasis(THREE, scene, iconostasisFor(seats));
    royal.push(...built.royal); deacon.push(...built.deacon);
    buildByzantineSanctuary(THREE, scene, { yBase: 1.2, altarZ: HOLY_TABLE_Z, synthrononZ: FRONT_Z - 23.2, chairSpread: 6.8, scale: 5.8 });
    addVoxelMysticalSupper(THREE, scene, { width: W * 2 - 1, height: 36, yBottom: 16.5, z: FRONT_Z - 25.8 });
    const naveIconZ = [-24, -11, 2, 15, 28];
    addByzantineWallIcons(THREE, scene, {
      wallX: W - 0.6, side: 1,
      items: naveIconZ.map((z, i) => ({ z, yBottom: 8.5, w: 6.4, h: 9.2, k: i })),
    });
    addByzantineWallIcons(THREE, scene, {
      wallX: -W + 0.6, side: -1,
      items: naveIconZ.map((z, i) => ({ z, yBottom: 8.5, w: 6.4, h: 9.2, k: i + 3 })),
    });
    addByzantineDomeLight(THREE, scene, {
      sources: [[-18, 56, -24], [0, 58, -22], [18, 56, -24]],
      targets: [[-11, 1.5, -34], [0, 1.5, -28], [11, 1.5, -34]],
      spotIntensity: 0.95, spotDist: 78, beamRTop: 2.8, beamRBot: 7.4, beamOp: 0.06,
    });
  }

  // ── pews: a seat and a low back (people's heads and shoulders show above it), one tap area each ──
  const pewHits = [], pewGlow = [];
  for (let id = 0; id < (ROWS + 1) * 2; id++) {
    const { side, row } = pewOf(id), first = seatSpot(id, 0), last = seatSpot(id, seats - 1), cx = (first.x + last.x) / 2, len = seats * SEAT_W;
    if (row === ROWS) {
      // standing room at the back: a rug where five people can stand (no pew)
      block(len, 0.15, 3.4, cx, 0, first.z, mat("#b8a27a"));
      const hit = block(len + 1.5, 9, 5, cx, 0, first.z, new THREE.MeshBasicMaterial({ visible: false })); hit.userData.pew = id; pewHits.push(hit);
      const glow = block(len + 0.6, 0.3, 4, cx, 0.3, first.z, new THREE.MeshBasicMaterial({ color: "#ffd75e", transparent: true, opacity: 0, depthWrite: false })); pewGlow.push(glow);
      continue;
    }
    block(len, 2, 3, cx, 0, first.z, mat("#8a5a2e"));
    block(len, 1.1, 0.6, cx, 2, first.z + 1.8, mat("#7a4c24")); // a low back: the family's clothes show above it
    block(0.6, 3.6, 3.6, side === 0 ? -AISLE - 0.1 : AISLE + 0.1, 0, first.z + 0.3, mat("#6a4020")); // the end by the aisle
    const hit = block(len + 1.5, 9, ROW_GAP - 0.4, cx, 0, first.z + 0.4, new THREE.MeshBasicMaterial({ visible: false })); hit.userData.pew = id; pewHits.push(hit);
    const glow = block(len + 0.6, 0.3, 4, cx, 4.3, first.z + 0.4, new THREE.MeshBasicMaterial({ color: "#ffd75e", transparent: true, opacity: 0, depthWrite: false })); pewGlow.push(glow);
  }

  // ── the church dressed (church-dress.js): the stage's feast (always) and the equipped "Your church" look, added on top ──
  const dress = dressChurch(THREE, scene, { rite, seats, feast: feast ?? (night ? "adoration" : null), style: churchStyle, lights: { hemi, sun } });

  // ── his models, each person in their own colors ──
  const meshFor = (spec, look) => {
    const name = typeof spec === "string" ? spec : spec.slug;
    const m = models[name];
    if (!m) return null;
    const frameIdx = typeof spec === "object" && spec.frames
      ? spec.frames.filter((i) => frameDrawn(m.vox?.frames, i))
      : m.vox.frames.map((_, i) => i);
    if (!frameIdx.length) return null;
    const g = new THREE.Group();
    const all = frameIdx.flatMap((f) => toScene(m.vox, f));
    const mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2;
    const cx = all.length ? mid(0) : 0, cz = all.length ? mid(2) : 0;
    // a candle in his hands (a server's): its tip glows, like Candle Rack (the top of whatever isn't in the plain idle pose)
    const base = /-candle/.test(name) && models[name.replace(/-candle(-walk|-idle)?$/, "-idle")];
    const plain = base ? new Set(base.vox.frames.flatMap((_, f) => toScene(base.vox, f).map((c) => c[3]))) : null;
    g.userData.frames = frameIdx.map((f, idx) => {
      const cells = toScene(m.vox, f).map(([x, y, z, c]) => [x - cx, y, z - cz, c]);
      const held = plain ? cells.filter((c) => !plain.has(c[3])) : [];
      const top = held.length ? Math.max(...held.map((c) => c[1])) : Infinity;
      const tips = held.filter((c) => c[1] === top), body = cells.filter((c) => !tips.includes(c));
      const fr = new THREE.Group();
      fr.userData.fit = fitOf(cells);
      // a censer (his #ccffff voxel in a censing pose): incense smoke rises from it
      const censer = /cense/.test(name) ? cells.find((c) => c[3] === "#ccffff") : null;
      if (censer) fr.userData.censer = new THREE.Vector3(censer[0], censer[1] + 0.6, censer[2]);
      const im = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), body.length);
      const o = new THREE.Object3D(), col = new THREE.Color();
      body.forEach(([x, y, z, c], i) => {
        const low = c.toLowerCase();
        const colHex = low === "#00ff00" ? (look.skin ?? "#cccc99") : (look.voxelMap?.[low] ?? recolor(c, look, null));
        o.position.set(x, y, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(colHex));
      });
      fr.add(im);
      for (const [x, y, z, c] of tips) {
        const t = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color("#ffc94a"), 0.75) })); t.position.set(x, y, z); fr.add(t);
        const halo = new THREE.Sprite(haloMat()); halo.position.set(x, y + 0.4, z); halo.scale.set(2.6, 2.6, 1); halo.userData.halo = true; fr.add(halo);
      }
      fr.visible = idx === 0; g.add(fr); return fr;
    });
    g.userData.fps = m.fps;
    g.userData.slug = name;
    g.userData.isSit = Boolean(typeof spec === "object" && spec.sit);
    tagWalk(g, name, all); // its stride, so it can step by the distance walked (kit/walk.js) instead of its own fps
    return g;
  };
  // a soft warm glow (a sprite that always faces the camera), shared by every glowing candle tip
  let haloTex = null;
  function haloMat() {
    if (!haloTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,150,1)"); gr.addColorStop(0.35, "rgba(255,170,60,.55)"); gr.addColorStop(1, "rgba(255,140,40,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); haloTex = new THREE.CanvasTexture(c);
    }
    return new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  }
  // incense smoke: soft gray-white puffs from a censer (Candle Rack's)
  const smoke = [];
  let smokeTex = null;
  function puff(at) {
    if (!smokeTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(245,245,250,.9)"); gr.addColorStop(0.5, "rgba(225,225,235,.45)"); gr.addColorStop(1, "rgba(220,220,230,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); smokeTex = new THREE.CanvasTexture(c);
    }
    if (smoke.length > 60) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.55 }));
    s.position.copy(at); scene.add(s); smoke.push({ s, life: 0, seed: Math.random() * 6 });
  }
  const standIn = (hex, sit) => { const g = new THREE.Group(); block(3, sit ? 3.5 : 5, 2, 0, 0, 0, mat(hex), g); block(2.4, 2.4, 2.2, 0, sit ? 3.5 : 5, 0, mat("#e9c4a0"), g); g.userData.frames = []; return g; };
  const animate = (g, t) => { const fr = g.userData.frames; if (fr?.length > 1) { const k = Math.floor(t * g.userData.fps) % fr.length; fr.forEach((m, i) => { m.visible = i === k; }); } };

  // An actor: a person with a few poses (each the first of his models that exists), who walks, sits and scoots.
  const actors = [];
  function actor(poses, look, scale = 1, hex = "#5f7f9e") {
    const a = { g: new THREE.Group(), poses: {}, move: null, look, walker: createWalker(), phase: Math.random() * Math.PI * 2, tempo: 2.3 + Math.random() * 0.7 };
    for (const [k, names] of Object.entries(poses)) { const m = names.map((n) => meshFor(n, look)).find(Boolean); if (m) { m.userData.walkModel = k === "walk" || /-walk/.test(m.userData.slug); m.visible = false; a.poses[k] = m; a.g.add(m); } }
    for (const k of Object.keys(poses)) if (!a.poses[k]) { const st = standIn(hex, k === "sit"); st.visible = false; a.poses[k] = st; a.g.add(st); }
    a.g.scale.setScalar(scale);
    a.pose = (k) => { for (const [n, m] of Object.entries(a.poses)) m.visible = n === k; a.now = k; };
    const sitY = () => (a.poses.sit?.userData?.isSit ? 1.45 : 1.2);
    a.place = (x, z, pose, turn = Math.PI) => { a.walker.x = null; a.face = null; a.g.position.set(x, pose === "sit" ? sitY() : groundAt(z, BYZ), z); a.g.rotation.y = turn; a.pose(pose === "stand" ? "idle" : pose); a.move = null; };
    /** Walk (or slide, when seated) to x, z after an optional staggered delay; resolves on arrival. */
    a.goTo = (x, z, speed = 16, pose = "walk", end = pose, delay = 0) => new Promise((done) => {
      const to = new THREE.Vector3(x, end === "sit" ? sitY() : groundAt(z, BYZ), z);
      a.face = null;
      a.move = { from: null, to, speed, t: 0, dur: 0.12, delay, pose, end, done };
      if (delay <= 0) {
        a.move.from = a.g.position.clone();
        a.move.dur = Math.max(0.12, a.move.from.distanceTo(to) / speed);
        a.pose(pose);
        if (pose === "walk") { const dx = x - a.move.from.x, dz = z - a.move.from.z; if (Math.hypot(dx, dz) > 0.1) a.face = Math.atan2(dx, dz); }
      } else {
        a.pose("idle");
      }
    });
    scene.add(a.g); actors.push(a);
    return a;
  }
  const personPoses = (kind) => {
    const resolved = churchVariant(kind, { byzantine: BYZ });
    const kid = GIRLISH.has(resolved) ? "child-girl" : "child";
    const bearded = resolved === "man" && (models["man-beard-walk"] || models["man-beard-kneel"] || models["man-beard-sit"] || models["man-beard-poses"]) && Math.random() < 0.5;
    const k = bearded ? "man-beard" : resolved;
    const fb = bearded ? ["man"]
      : /^woman-(veil|hat)$/.test(resolved) ? ["woman"]
      : resolved === "grandmother-veil" ? ["grandmother", "woman"]
      : resolved === "priest" ? ["man"]
      : resolved === "east-priest" ? ["priest", "man"]
      : [];
    const walkList = resolved === "priest"
      ? ["priest-walk-fast", "priest-walk", "priest-mass-walk", "man-walk", `${kid}-walk`]
      : resolved === "east-priest"
      ? ["east-priest-walk", "east-priest-phelonion-walk", "priest-walk-fast", "man-walk", `${kid}-walk`]
      : [`${k}-walk`, ...fb.map((f) => `${f}-walk`), `${kid}-walk`];
    return {
      walk: walkList,
      sit: sitCandidates(resolved, bearded),
      idle: [`${k}-idle`, ...walkList, ...fb.map((f) => `${f}-idle`), `${kid}-idle`, `${kid}-walk`],
    };
  };
  const person = (kind, color, older) => {
    const look = randomLook(Math.random, { older, clothes: true });
    if (kind === "monk") {
      const habit = Math.random() < 0.5 ? "#5a3b26" : "#24242b";
      look.shirt = habit; look.dress = habit; look.belt = "#d8c7a0";
    } else if (kind === "nun") {
      const habit = Math.random() < 0.5 ? "#24242b" : "#5a3b26";
      look.hair = "#1c1c22"; look.shirt = habit; look.dress = habit; look.belt = "#d8c7a0";
    } else if (kind === "priest") {
      look.shirt = "#151518"; look.dress = "#151518"; look.belt = "#151518";
    } else {
      // a family wears its bright color; everyone else, quiet Sunday colors, so families stand out
      const quiet = QUIET[Math.floor(Math.random() * QUIET.length)];
      look.shirt = color ?? quiet; look.dress = color ?? quiet;
    }
    const a = actor(personPoses(kind), look, SIZE[kind] ?? 1, color ?? "#7d8a96");
    // a family's color on their backs, so you can see who's together from behind (except clergy/monastics)
    if (color && kind !== "monk" && kind !== "nun" && kind !== "priest") block(2.6, 1.8, 0.4, 0, 2.4, -1.6, mat(color), a.g);
    return a;
  };

  // you: the usher (his server stands in until the usher's poses are made)
  // which usher you picked (ushers.js): his models when he makes them, stand-ins until then
  // (two players: each can pick their own usher, `usherIds: {blue, red}`, each with its own walking speed in `speeds`)
  /** An outfit's pieces on ONE frame of a pose (`a`: where that frame's shoulders, chest, back and head are, from fitOf), so
   * they bob with the body and sit on it instead of floating in the head (his check on a phone, Dec 2026). */
  function attachUsherOutfit(g, fit, { woman = false, a = STANDIN_FIT } = {}) {
    const id = fit.id, S = a.S, top = a.top, yw = a.yhw * 2, yd = a.yzf - a.yzb, yz = (a.yzf + a.yzb) / 2;
    const chestX = a.xc + a.hw * 0.42, front = a.zf + 0.12, back = a.back - 0.2, bw = Math.max(2.4, a.hw * 2 + 0.2);
    const basicMat = (hex) => { const k = "basic:" + hex; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return mats.get(k); };
    const badge = (hex, s = 0.55) => block(s, s, 0.3, chestX, S - 1.5, front, mat(hex), g);
    const epaulets = (hex) => { for (const sx of [-1, 1]) block(0.75, 0.4, yd + 0.3, a.yxc + sx * (a.yhw + 0.3), S - 0.75, yz, mat(hex), g); };
    const band = (hex, h, y, grow = 0.5) => block(yw + grow, h, yd + grow, a.yxc, y, yz, mat(hex), g); // wraps the top of the body, under the head
    const cape = (hex, w = bw, z = back) => block(w, S - 0.9, 0.35, a.xc, 0.7, z, mat(hex), g);
    const backCross = (hex, z) => { block(0.6, Math.max(1.2, S - 1.9), 0.3, a.xc, 0.9, z, mat(hex), g); block(1.7, 0.5, 0.3, a.xc, S - 1.75, z, mat(hex), g); };
    if (id === "classic") {
      badge(fit.trim); // brass lapel badge
    } else if (id === "navy") {
      epaulets(fit.trim); badge(fit.trim, 0.6); // gold epaulets
      block(0.45, 1.6, 1.3, a.xc - a.hw - 0.35, 0.9, a.zc, mat(fit.vest), g); // parish welcome folder, at his side
      block(0.5, 0.3, 1.35, a.xc - a.hw - 0.35, 2.5, a.zc, mat(fit.trim), g);
    } else if (id === "crimson") {
      block(0.9, S - 1.4, 0.3, chestX, 0.9, front, mat(fit.accent), g); // ceremonial front stole
      block(0.75, 0.4, yd + 0.3, a.yxc + a.yhw + 0.3, S - 0.75, yz, mat(fit.trim), g); // gold shoulder trim
      block(0.9, S - 1.4, 0.3, chestX, 0.9, a.back - 0.15, mat(fit.accent), g); // back ribbon
      badge(fit.trim, 0.65); // gold rosette
    } else if (id === "emerald") {
      band(fit.accent, 0.55, S - 0.6); // emerald collar mantle
      band(fit.trim, 0.22, S - 0.85, 0.7); // gold piping
      badge(fit.trim, 0.6);
    } else if (id === "swift") {
      band(fit.vest, 0.4, S - 0.45); // crisp white collar trim
      epaulets(fit.trim); // silver shoulder stripes
      block(0.85, S - 1.6, 0.3, a.xc, 0.8, a.back - 0.15, mat(fit.vest), g); // white runner stripe on the back
      block(0.4, S - 1.6, 0.32, a.xc, 0.8, a.back - 0.3, mat(fit.trim), g);
    } else if (id === "knights") {
      cape(fit.coat); // outer dark cape
      block(bw - 0.6, S - 1.3, 0.3, a.xc, 0.9, back - 0.25, mat(fit.accent), g); // crimson back panel
      block(bw + 0.1, 0.3, 0.45, a.xc, 0.6, back, mat(fit.trim), g); // gold cape hem
      band(fit.trim, 0.35, S - 0.5, 0.6); // gold collar-of-office chain
      for (const sx of [-1, 1]) block(0.6, 0.5, 0.3, a.xc + sx * a.hw * 0.6, S - 0.9, front, mat(fit.trim), g); // gold clasps
    } else if (id === "byzantine") {
      band(fit.vest, 0.9, S - 0.95, 0.5); // burgundy shoulder mantle
      band(fit.trim, 0.28, S - 1.1, 0.7); // gold brocade hem
      backCross(fit.trim, a.back - 0.15); // woven gold cross on back
    } else if (id === "christmas") {
      band(fit.vest, 1.5, S - 1.55, 0.5); // crimson velvet capelet
      band(fit.trim, 0.38, S - 0.45, 0.75); // white fur collar
      band(fit.trim, 0.32, S - 1.75, 0.75); // white fur hem
      block(0.7, 0.5, 0.3, chestX, S - 2.3, a.zf + 0.4, mat("#2e8540"), g); // holly sprig
      block(0.32, 0.32, 0.32, chestX, S - 2.0, a.zf + 0.5, mat("#e02424"), g);
    } else if (id === "pascha") {
      cape(fit.coat); // white Paschal cape
      band(fit.vest, 0.45, S - 0.55, 0.6); // gold yoke
      backCross(fit.trim, back - 0.25); // crimson cross on back
      epaulets(fit.vest);
    } else if (id === "vigil") {
      cape(fit.coat); // indigo night cloak
      band(fit.vest, 0.38, S - 0.45, 0.6); // silver collar trim
      const lx = a.xc + a.hw + 0.55, lz = a.zc + 0.4; // a lantern in his hand
      block(0.85, 0.3, 0.85, lx, 2.1, lz, mat("#2a2e3b"), g);
      block(0.72, 0.9, 0.72, lx, 1.2, lz, basicMat("#ffd27a"), g);
      block(0.85, 0.25, 0.85, lx, 0.95, lz, mat("#2a2e3b"), g);
      const halo = new THREE.Sprite(haloMat()); halo.position.set(lx, 1.65, lz); halo.scale.set(4.5, 4.5, 1); halo.userData.usherHalo = true; g.add(halo);
    }
    // Women & girls can wear Sunday hats or chapel veils in church (men & boys stay bare-headed), on the head of this frame
    if (woman) {
      const hw = a.hhw * 2;
      const cw = a.chw * 2; // a hat sits on the crown of the head (her hair can be wider lower down)
      const brimHat = (hatHex, bandHex, pinHex) => {
        block(cw + 1.4, 0.28, a.cd + 1.4, a.cxc, top - 0.1, a.czc, mat(hatHex), g);
        block(cw, 0.75, a.cd, a.cxc, top + 0.15, a.czc, mat(hatHex), g);
        block(cw + 0.15, 0.26, a.cd + 0.15, a.cxc, top + 0.2, a.czc, mat(bandHex), g);
        if (pinHex) block(0.6, 0.55, 0.6, a.cxc + cw * 0.4, top + 0.3, a.czc - a.cd * 0.2, mat(pinHex), g);
      };
      const chapelVeil = (veilHex, trimHex) => {
        block(cw + 0.3, 0.3, a.cd + 0.2, a.cxc, top - 0.1, a.czc, mat(veilHex), g);
        block(hw + 0.2, 2.6, 0.3, a.hxc, top - 2.6, a.hzb - 0.15, mat(veilHex), g);
        block(hw + 0.35, 0.24, 0.34, a.hxc, top - 2.7, a.hzb - 0.16, mat(trimHex), g);
      };
      if (id === "classic") chapelVeil("#f7f3ea", fit.trim);
      else if (id === "byzantine") chapelVeil(fit.vest, fit.trim);
      else if (id === "vigil") chapelVeil(fit.coat, fit.vest);
      else if (id === "christmas") brimHat(fit.vest, fit.trim, "#2e8540");
      else if (id === "pascha") brimHat(fit.coat, fit.vest, fit.trim);
      else if (id === "knights") brimHat(fit.coat, fit.trim, fit.accent);
      else if (id === "swift") brimHat(fit.coat, fit.trim, fit.vest);
      else brimHat(fit.coat, fit.trim, fit.accent);
    }
  }
  /** Each frame of each of a person's poses (or the stand-in), with where its body is: for things worn that move with them. */
  const framesOf = (a) => Object.values(a.poses).flatMap((pm) => (pm.userData.frames?.length ? pm.userData.frames : [pm]).map((fr) => ({ fr, at: fr.userData.fit ?? STANDIN_FIT })));
  const mkUsher = (id = usherId) => {
    const who = usherById(id), U = who.model, woman = !!U[3];
    const look = { ...usherLook(who, outfit), voxelMap: outfitMap(who, outfit) }; // (one fixed look per usher: the card picture, the close-up and play show the same person)
    const stand = /woman/.test(U[1]) || /girl|mother/.test(U[1]) ? "woman" : "server"; // the stand-in until his model exists
    const u = actor({ idle: [`${U[0]}-idle`, `${U[1]}-idle`, `${U[1]}-walk`, `${stand}-idle`], walk: [`${U[0]}-walk`, `${U[1]}-walk`, `${stand}-walk`],
      point: [`${U[0]}-point`, `${U[0]}-idle`, `${U[1]}-idle`, `${U[1]}-walk`, `${stand}-idle`] }, look, U[2], outfit.coat);
    for (const { fr, at } of framesOf(u)) attachUsherOutfit(fr, outfit, { woman, a: at });
    return u;
  };
  // the doors' lines: one (solo), or one for Blue and one for Red, each with its own usher, its own spot at the doors and its own column up the aisle
  const lanes = {};
  for (const id of two ? ["blue", "red"] : ["solo"]) {
    const lane = { id, speed: two ? (speeds[id] ?? speed) : speed, usher: mkUsher(two ? (usherIds[id] ?? usherId) : usherId), home: { x: two ? TWO[id].home : 0, z: DOORS_Z - 4 }, axis: two ? TWO[id].axis : 0, walking: [], dir: id === "red" ? 5 : -5 };
    lane.usher.place(lane.home.x, lane.home.z, "idle");
    if (two) { // a colored ring on the floor under the usher and a colored gem over their head: who is Blue's and who is Red's
      const c = TWO[id].color, ring = new THREE.Mesh(new THREE.RingGeometry(3, 4.2, 28), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.2; lane.usher.g.add(ring);
      const gem = block(2.2, 2.2, 2.2, 0, 11.6, 0, new THREE.MeshBasicMaterial({ color: c }), lane.usher.g); gem.rotation.set(0.6, 0.8, 0);
      for (const { fr, at } of framesOf(lane.usher)) block(at.yhw * 2 + 0.6, 0.9, at.yzf - at.yzb + 0.6, at.yxc, at.S - 2.1, (at.yzf + at.yzb) / 2, mat(c), fr); // a sash around the middle
    }
    lanes[id] = lane;
  }
  const laneFor = (side) => lanes[side ?? "solo"] ?? lanes.solo;
  // Nobody up front while families come in; when Mass begins, the priest and servers process up the aisle (a Byzantine
  // church: the servers out of the deacon's doors, the priest out of the royal doors, censing). At Adoration, the priest kneels before the altar the whole night.
  const priest = actor(BYZ ? { idle: ["east-priest-phelonion-idle", "east-priest-cense"], walk: ["east-priest-cense", "east-priest-phelonion-walk"], kneel: ["priest-kneel", "priest-idle"] }
    : { idle: ["priest-mass-idle", "priest-idle"], walk: ["priest-mass-walk", "priest-mass-idle", "priest-idle"], kneel: ["priest-kneel", "priest-idle"] }, randomLook(), PRIEST_SCALE, "#1d1b22");
  const servers = [0, 1, 2].map((i) => actor(BYZ ? (i === 1 ? { idle: ["east-server-candle-idle", "east-server-ripidion-idle"], walk: ["east-server-candle-walk", "east-server-ripidion-walk"] } : { idle: ["east-server-ripidion-idle"], walk: ["east-server-ripidion-walk"] })
    : i === 0 ? { idle: ["server-cross-idle", "server-idle"], walk: ["server-cross-walk", "server-walk"] } : { idle: ["server-candle-idle", "server-idle"], walk: ["server-candle-walk", "server-walk"] }, randomLook(), SERVER_SCALE, "#b02a2a"));
  for (const a of [priest, ...servers]) a.g.visible = false;
  if (night) { priest.g.visible = true; priest.place(0, FRONT_Z - 9, "kneel", Math.PI); priest.g.rotation.y = Math.PI; }

  // ── camera: the whole nave fits between the top bar and the speech bubble ──
  const KEEP = [[-W, 0, backZ + 4], [W, 0, backZ + 4], [-W, 0, FRONT_Z - 2], [W, 0, FRONT_Z - 2], [0, 13, FRONT_Z - 16], [-13, 0, DOORS_Z + 9], [13, 0, DOORS_Z + 9]];
  // the entrance at the Divine Liturgy is watched from closer: the doors of the iconostasis and the front pews
  const FRONT_KEEP = [[-W, 0, FRONT_Z - 11], [W, 0, FRONT_Z - 11], [0, 16, FRONT_Z - 11], [-W * 0.6, 0, FRONT_Z + ROW_GAP * 1.6], [W * 0.6, 0, FRONT_Z + ROW_GAP * 1.6]];
  const VIEWS = { full: { keep: KEEP, lookZ: -4, tilt: 0.9, back: 0.42 }, front: { keep: FRONT_KEEP, lookZ: FRONT_Z - 2, tilt: 0.78, back: 0.62 } };
  let pad = { top: 60, bottom: 80 }, view = "full", camNow = null, camFrom = null, camTo = null, camT = 1;
  const setCam = (c) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    cam.clearViewOffset(); cam.position.set(0, c.d * c.tilt, c.lookZ + 8 + c.d * c.back); cam.lookAt(0, 0, c.lookZ);
    cam.setViewOffset(w, h, 0, (c.shift * h) / 2, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); camNow = c;
  };
  /** The nearest camera that shows every point of a view between the top bar and the speech bubble. */
  function fit({ keep, lookZ, tilt, back }) {
    const h = canvas.clientHeight;
    const top = 1 - (2 * pad.top) / h, bottom = -1 + (2 * pad.bottom) / h, v = new THREE.Vector3();
    cam.clearViewOffset();
    for (let d = 20; d < 340; d += 1) {
      // looking down steeply: the rows spread out, easier to tell apart
      cam.position.set(0, d * tilt, lookZ + 8 + d * back); cam.lookAt(0, 0, lookZ); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      let ok = true, lo = Infinity, hi = -Infinity;
      for (const p of keep) {
        // a point behind the camera "projects" to nonsense: that view can't be the one
        if (v.set(...p).applyMatrix4(cam.matrixWorldInverse).z > -1) { ok = false; break; }
        v.set(...p).project(cam); if (Math.abs(v.x) > 0.97) ok = false; lo = Math.min(lo, v.y); hi = Math.max(hi, v.y);
      }
      if (ok && hi - lo <= top - bottom) return { d, shift: (top + bottom) / 2 - (hi + lo) / 2, lookZ, tilt, back };
    }
    return { d: 340, shift: 0, lookZ, tilt, back };
  }
  function resize(newPad) {
    if (newPad) pad = newPad;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    R.setSize(w, h, false); cam.aspect = w / h;
    camTo = null; setCam(fit(VIEWS[view]));
  }
  /** Glide the camera to a view ("full": the whole nave, "front": the iconostasis and the front pews). */
  function look(name) { if (name === view) return; view = name; camFrom = camNow; camTo = fit(VIEWS[name]); camT = 0; setCam(camFrom); }
  resize();

  // ── people: everyone seated (by their id), and the family walking with you ──
  const seated = new Map(); // pid → actor
  // (the family walking with each usher: lane.walking, their actors by place in the family)
  let entryDone = Promise.resolve();
  /** Bring the screen up to date with the rules: new people appear, anyone whose seat changed slides there. */
  function sync(g) {
    const entering = [];
    for (const p of g.pews) p.seats.forEach((who, s) => {
      if (!who) return;
      const spot = seatSpot(p.id, s);
      let a = seated.get(who.pid);
      if (!a) {
        const fam = who.family ? g.families[who.family] : null, i = fam ? fam.pids.indexOf(who.pid) : -1;
        const walking = fam ? laneFor(fam.side).walking : [];
        a = fam && walking[i] ? walking[i] : person(who.kind, fam?.color, /^grand/.test(who.kind));
        // into the pew the way people do: up the aisle to the pew, then along the space in front of the seats (never
        // through the pews), then sit
        const rest = p.standing ? "stand" : "sit"; // at the back, people stand
        if (fam && walking[i]) { walking[i] = null; a.entering = true; entering.push({ a, spot, rest, i }); }
        else a.place(spot.x, spot.z, rest);
        a.stay = who.stay; seated.set(who.pid, a);
      } else if (Math.abs(a.g.position.x - spot.x) > 0.1 && !a.move && !a.entering) a.goTo(spot.x, spot.z, 18, p.standing ? "idle" : "sit", p.standing ? "stand" : "sit"); // scooted
    });
    // People start in queue order, never passing one another. Same speed on every walking leg,
    // plus extra space at the corner, prevents the line compressing as the leader turns.
    if (entering.length) {
      const mine = Promise.all(entering.sort((a, b) => a.i - b.i).map(({ a, spot, rest }, idx) => {
        const lane = spot.z - LANE, ax = Math.sign(spot.x) * (two ? FAM_X2 : 2.2);
        return a.goTo(ax, lane, ENTRY_SPEED, "walk", "walk", entryDelay(idx))
          .then(() => a.goTo(spot.x, lane, ENTRY_SPEED))
          .then(() => a.goTo(spot.x, spot.z, ENTRY_SPEED, "walk", rest))
          .then(() => { a.entering = false; });
      }));
      entryDone = Promise.all([entryDone, mine]); // (two sides can be coming in at once)
      pewGlow.forEach((m, id) => { m.userData.on = lanesOf(g).some((l) => l.at === id); });
      return mine;
    }
    pewGlow.forEach((m, id) => { m.userData.on = lanesOf(g).some((l) => l.at === id); });
    return Promise.resolve();
  }
  /** The family at the front of the line comes in with you (spaced in a semicircle behind you at the doors). `side`: Blue's or Red's line. */
  function family(fam, side) {
    const lane = laneFor(side);
    for (const a of lane.walking) if (a) { scene.remove(a.g); actors.splice(actors.indexOf(a), 1); }
    lane.walking = fam ? fam.kinds.map((k, i) => (fam.done?.[i] ? null : person(k, fam.color, /^grand/.test(k)))) : [];
    const active = lane.walking.filter(Boolean);
    const offs = (two ? doorOffsets2 : doorOffsets)(active.length);
    active.forEach((a, i) => a.place(lane.home.x + offs[i][0], lane.home.z + offs[i][1], "idle", Math.PI));
  }
  /** Walk to a pew's end (up the aisle), the family following cleanly in single file behind you. */
  async function walkTo(pew, side) {
    const lane = laneFor(side), usher = lane.usher, ax = lane.axis;
    const { side: pewSide } = pewOf(pew), end = pewEnd(pew, two), famX = (pewSide === 0 ? -1 : 1) * (two ? FAM_X2 : 2.2);
    const active = lane.walking.filter(Boolean);
    await Promise.all([
      usher.goTo(ax, usher.g.position.z, 20 * lane.speed),
      ...active.map((a, i) => a.goTo(ax, usher.g.position.z + 5.2 + i * WALK_GAP, 20 * lane.speed)),
    ]);
    await Promise.all([
      usher.goTo(ax, end.z + 2.5, 20 * lane.speed),
      ...active.map((a, i) => a.goTo(ax, end.z + 2.5 + 5.2 + i * WALK_GAP, 20 * lane.speed)),
    ]);
    await Promise.all([
      usher.goTo(end.x, end.z, 20 * lane.speed),
      ...active.map((a, i) => a.goTo(famX, end.z + 2.5 + i * WALK_GAP, 20 * lane.speed)),
    ]);
    usher.pose("point"); usher.g.rotation.y = pewSide === 0 ? -Math.PI / 2 : Math.PI / 2;
    active.forEach((a) => { a.pose("idle"); a.g.rotation.y = Math.PI; });
  }
  /** Someone finished praying (Adoration): they get up, walk down the aisle and out the doors. */
  function personLeave(pid) {
    const a = seated.get(pid);
    if (!a) return;
    seated.delete(pid);
    const x = a.g.position.x, z = a.g.position.z;
    // out along the space in front of the seats to the aisle (not through the pew), then down the aisle
    const ax = x < 0 ? -1.4 : 1.4;
    a.goTo(x, z - LANE, 8).then(() => a.goTo(ax, z - LANE, 10)).then(() => a.goTo(ax, DOORS_Z + 6, 12)).then(() => { scene.remove(a.g); actors.splice(actors.indexOf(a), 1); });
  }
  /** Mass begins: you step aside, and the priest and servers process up the aisle (or out of the iconostasis' doors). */
  async function procession() {
    await entryDone;
    for (const l of Object.values(lanes)) l.walking.forEach((a) => a && (a.g.visible = false));
    // out of the way, well clear of the ones coming up the aisle: down the aisle first (never across the pews), then aside
    await Promise.all(Object.values(lanes).map(async (l) => {
      const u = l.usher, aside = l.home.x + Math.sign(l.dir) * (two ? 2 : 8.5), z = l.home.z + 1;
      if (Math.abs(u.g.position.z - z) > 1) { await u.goTo(l.axis, u.g.position.z, 20); await u.goTo(l.axis, z, 20); }
      await u.goTo(aside, z, 20); l.usher.pose("idle"); l.usher.g.rotation.y = l.dir < 0 ? Math.PI / 2 : -Math.PI / 2; }));
    // everyone stands up when Mass begins (his note): out of the seat into the space in front of it
    if (!night) for (const [, a] of seated) if (a.now === "sit" && !a.move) a.goTo(a.g.position.x, a.g.position.z - STAND_Z, 6, "idle", "stand");
    if (BYZ) { doorsOpen = true; look("front"); later(7.4).then(() => look("full")); } // watched from close by until the priest is on his way down the aisle
    const plan = processionPlan(BYZ, seats);
    const walk = async (a, w) => {
      if (!w) { a.g.visible = false; return; }
      if (w.door) { await later(Math.max(0, w.at - 0.9)); deaconOpen.add(w.door); await later(Math.min(0.9, w.at)); } // his door opens just before he comes out
      else await later(w.at);
      a.place(w.x, w.z, "walk", w.door ? 0 : Math.PI); a.g.visible = true;
      for (const [i, leg] of w.legs.entries()) { await a.goTo(leg.x, leg.z, leg.speed, "walk", i === w.legs.length - 1 ? "idle" : "walk"); if (!i && w.door) deaconOpen.delete(w.door); } // and closes behind him
      a.g.rotation.y = 0; // facing the people
    };
    await Promise.all([...servers.map((a, i) => walk(a, plan.servers[i])), walk(priest, plan.priest)]);
  }
  async function walkHome(side) { const lane = laneFor(side), { usher, axis, home } = lane; await usher.goTo(axis, usher.g.position.z, 20 * lane.speed); await usher.goTo(home.x, home.z, 20 * lane.speed); usher.pose("idle"); usher.g.rotation.y = Math.PI; }

  // ── each frame ──
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function update(dt) {
    time += dt;
    for (const t of [...timers]) if (time >= t.at) { timers.splice(timers.indexOf(t), 1); t.done(); }
    for (const a of actors) {
      if (a.move) {
        const m = a.move;
        if (m.delay > 0) {
          m.delay -= dt;
        } else {
          if (!m.from) {
            m.from = a.g.position.clone();
            m.dur = Math.max(0.12, m.from.distanceTo(m.to) / m.speed);
            a.pose(m.pose);
            if (m.pose === "walk") { const dx = m.to.x - m.from.x, dz = m.to.z - m.from.z; if (Math.hypot(dx, dz) > 0.1) a.face = Math.atan2(dx, dz); }
          }
          if (a.face != null) a.g.rotation.y = turnToward(a.g.rotation.y, a.face, dt, 14); // turns to face the way he walks: the short way, never a snap (kit/steer.js)
          m.t = Math.min(1, m.t + dt / m.dur);
          a.g.position.lerpVectors(m.from, m.to, m.t);
          if (m.end !== "sit") a.g.position.y = groundAt(a.g.position.z, BYZ); // up the sanctuary steps, not through them
          if (m.t >= 1) { a.move = null; a.face = null; a.pose(m.end === "stand" ? "idle" : m.end); if (m.end === "sit" || m.end === "stand") a.g.rotation.y = Math.PI; m.done(); }
        }
      }
      const pm = a.poses[a.now];
      const dist = a.walker.advance(a.g.position.x, a.g.position.z, a.g.scale.x * (pm?.scale.x ?? 1)); // how far this one has walked, in its model's own units
      if (pm) {
        if (pm.userData.walkModel) showWalk(pm, a.now === "walk" ? dist : 0, () => animate(pm, time));
        else animate(pm, time);
        const still = !a.move && (pm.userData.frames?.length ?? 0) <= 1; // one drawing: breathe a little so nobody looks frozen
        if ((a.now === "sit" || a.now === "idle" || a.now === "point") && still) {
          const sm = a.now === "sit" ? sitMotion(time, a.phase, a.tempo) : idleMotion(time, a.phase, a.tempo);
          pm.position.y = sm.y;
          pm.scale.set(sm.sx, sm.sy, sm.sz);
          pm.rotation.set(sm.rx, 0, sm.rz);
        } else {
          pm.position.y = 0;
          pm.scale.set(1, 1, 1);
          pm.rotation.set(0, 0, 0);
        }
      } // feet follow the ground, not a clock
      if (pm && a.g.visible) {
        const fr = pm.userData.frames?.find((f) => f.visible);
        if (fr?.userData.censer && time >= (a.nextPuff ?? 0)) { a.nextPuff = time + 0.13; puff(fr.localToWorld(fr.userData.censer.clone())); }
        fr?.children.forEach((o) => { if (o.userData.halo) { const k = 2.4 + 0.5 * Math.sin(time * 11 + o.id); o.scale.set(k, k, 1); } });
      }
      a.g.children.forEach((o) => { if (o.userData?.usherHalo) { const k = 4.2 + 0.7 * Math.sin(time * 9 + a.phase); o.scale.set(k, k, 1); } });
    }
    // incense smoke rises, spreads and fades
    for (const sp of [...smoke]) {
      sp.life += dt;
      sp.s.position.y += dt * 2.3; sp.s.position.x += Math.sin(sp.life * 2 + sp.seed) * dt * 0.6;
      const k = (0.55 + sp.life * 0.8) * 2.2; sp.s.scale.set(k, k, 1); // bigger than Candle Rack's: the church is seen from farther away
      sp.s.material.opacity = 0.8 * Math.max(0, 1 - sp.life / 2.6);
      if (sp.life >= 2.6) { scene.remove(sp.s); sp.s.material.dispose(); smoke.splice(smoke.indexOf(sp), 1); }
    }
    pewGlow.forEach((m, id) => { m.material.opacity = m.userData.on ? 0.35 + 0.2 * Math.sin(time * 5) : hinted.has(id) ? 0.7 + 0.25 * Math.sin(time * 4) : 0; });
    for (const d of royal) { d.open += ((doorsOpen ? 1 : 0) - d.open) * Math.min(1, dt * 2.5); d.pivot.rotation.y = -d.side * d.open * 1.5; }
    for (const d of deacon) { d.open += ((deaconOpen.has(d.side) ? 1 : 0) - d.open) * Math.min(1, dt * 3.5); d.pivot.rotation.y = -d.side * d.open * 1.55; }
    if (camTo) { camT = Math.min(1, camT + dt / 1.3); const k = camT * camT * (3 - 2 * camT), mix = {}; for (const n of Object.keys(camTo)) mix[n] = camFrom[n] + (camTo[n] - camFrom[n]) * k; setCam(mix); if (camT >= 1) camTo = null; }
    if (closeT != null) { // the style pop-up: the camera circles the usher slowly, so the whole outfit shows
      closeT += dt;
      const u = laneFor().usher.g.position, ang = 0.4 + closeT * 0.5;
      cam.position.set(u.x + Math.sin(ang) * 15, u.y + 8, u.z + Math.cos(ang) * 15); cam.lookAt(u.x, u.y + 4.2, u.z);
    }
    dress.update(time, dt);
    R.render(scene, cam);
  }
  let closeT = null;
  const hinted = new Set(); // the pews the Sacristan knows have room for the whole family (they glow, app.js)
  /** The Sacristan's glow: these pews have room for the whole family. */
  const hintPews = (ids) => { hinted.clear(); for (const id of ids) hinted.add(id); };
  /** The camera close up on the usher (the style pop-up, app.js). */
  function closeUp() { camTo = null; cam.clearViewOffset(); cam.updateProjectionMatrix(); closeT = 0; }
  /** Which pew is under a point on the screen, or null. */
  function pick(px, py) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((px - rect.left) / rect.width) * 2 - 1, -((py - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(pewHits, false)[0];
    return hit ? hit.object.userData.pew : null;
  }
  /** Where a spot is on the screen (pixels). */
  function screenOf(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(cam), rect = canvas.getBoundingClientRect();
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
  }
  /** The people who won't scoot, and where their heads are on screen (for their 📌). */
  const stayers = () => [...seated.entries()].filter(([, a]) => a.stay).map(([pid, a]) => ({ pid, ...screenOf(a.g.position.x, 8 * a.g.scale.y, a.g.position.z) }));

  /** Where each pew's button goes on screen: just beyond its wall end, at seat height. */
  const pewButton = (pew) => { const s = seatSpot(pew, seats - 1); return screenOf(s.x + (s.x < 0 ? -4.2 : 4.2), 2.5, s.z); };
  return { update, resize, closeUp, hintPews, pick, sync, family, walkTo, walkHome, personLeave, procession, pewButton, screenOf, stayers, usherAt: (side) => { const u = laneFor(side).usher; return screenOf(u.g.position.x, 11, u.g.position.z); },
    pewScreen: (pew) => { const s = seatSpot(pew, 2); return screenOf(s.x, 6, s.z); }, hasModels: () => Object.keys(models), dispose: () => { dress.dispose(); R.dispose(); R.forceContextLoss?.(); } };
}
