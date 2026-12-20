// The church on screen (three.js r128, global THREE from vendor/three-r128.min.js): it draws what game.js says.
//
// ART. His MagicaVoxel models come from angelio.org (/api/art, uploaded on the Studio's Drawings page) and are used
// as soon as they exist: the priest (priest-idle, priest-walk-fast, priest-mass-walk / priest-walk-slow), the
// people who come to pray (man-kneel, woman-kneel, child-kneel, grandfather-idle, grandmother-idle, man-beard-kneel) and the church pieces on the
// Candle Rack checklists. Until a piece is made, a plain STAND-IN of boxes takes its place (marked "stand-in"
// below). The stand-ins are not art: they only hold the place and are replaced, piece by piece, by his models.
// His marker colors (looks.js): a priest's vestments (Roman chasuble #FF77A8, Byzantine phelonion #FFCC66) take the
// season's color (season.js; the servers' robes never change); the hair, skin and eyes become each person's own,
// picked at random, so every round has its own people.
import { readVox, toScene } from "./vox.js";
import { blockedNeedy } from "./game.js";
import { randomLook, recolor, isPriest } from "./looks.js";
import { stepAgents, turnToward } from "./kit/steer.js";
import { buildDecor } from "./decor.js";
import { rackShape, NEW_GLASS, NEW_WAX, NEW_RACKS } from "./rack-shapes.js";
import { createWalker, tagWalk, showWalk } from "./kit/walk.js";
import { BODIES as POSE_BODIES, withKneels, kneelNames, splitHead, bowAngle } from "./bow.js";
import {
  altarVox, tabernacleVox, amboVox, chairVox, credenceVox,
  buildSegmentedWall, addStainedGlassToWall, buildCrucifix,
  buildFullByzantineIconostasis, buildByzantineSanctuary,
  addByzantineWallIcons, addVoxelMysticalSupper, addByzantineDomeLight, iconostasisDoors, iconostasisWalls,
} from "./church-kit.js";

const T = () => window.THREE;
const ART = /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

// Where things stand (1 unit = one voxel). The racks are low (a server shows above them from the chest up) and set
// apart, so a real aisle runs between them: everyone walks down the aisle, along the front lane, or behind the racks.
export const LAYOUT = {
  racks: [{ x: -13, z: -2 }, { x: 13, z: -2 }], rackW: 14,
  slotGap: 3.2, rowY: [1.8, 3.2], rowZ: [1.1, -1.1],
  lamp: { x: 5.5, y: 11, z: -10 },
  door: { x: -23, z: 6 },
  sacristy: { x: 16, z: -12.5 }, serverHome: { x: -16, z: -12.5 }, behindRacks: -6.6, frontLane: 6, aisle: { x: 0, z: 14 },
  kneelZ: 3.6, // where someone kneels in front of a rack
};
// Where everyone stands, per church: the game's defaults. He moves them on the Studio's Candle Rack page
// (angelio.org/studio/candles/), saved online; `layout` (from /api/candles/layout) is laid over these.
//   priestHome, serverHome: where they wait (and can be tapped); big: the big candle; lamp: the sanctuary lamp
//   end…: where everyone ends up at the start of Mass
export const SPOTS = {
  roman: {
    priestHome: { x: 16, z: -12.5, turn: -0.5 }, serverHome: { x: -16, z: -12.5, turn: 0.4 },
    big: { x: -9.5, z: -13.2 }, lamp: { x: 5.5, y: 11, z: -10 },
    // the priest in front of the altar (its front is at z -9.8, 10 wide); the candle bearers on the platform beside it;
    // the cross bearer on the floor past the platform's left end (his phone check, Dec 18: they stood in each other)
    endPriest: { x: 0, z: -7.8, turn: 0 }, endCross: { x: -14, z: -9.8, turn: 0 },
    endCandleL: { x: -8.2, z: -9.2, turn: 0 }, endCandleR: { x: 8.2, z: -9.2, turn: 0 },
  },
  // Byzantine: everyone stands on the solea in front of the iconostasis (its front is at z -10.95, the solea's edge at
  // -6); his people are 8 voxels tall (the royal doors are taller now), and nobody walks through the doors
  byzantine: {
    priestHome: { x: 18.5, z: -8.5, turn: -0.5 }, serverHome: { x: -18.5, z: -8.5, turn: 0.4 },
    big: { x: -22, z: -8.5 }, lamp: { x: 4.6, y: 11, z: -7.9 },
    endPriest: { x: 0, z: -6.8, turn: 0 },
    endCandleL: { x: -5.8, z: -7.4, turn: 0 }, endCandleR: { x: 5.8, z: -7.4, turn: 0 },
  },
};
// Byzantine: how close to the iconostasis and the solea's edge each one may stand (his models' depth: the priest
// censing reaches 3.5 behind his middle, a server 3, someone standing 2), and how far a candle bearer stands from the
// priest (each is 5 wide). Spots he saved in the Studio are kept inside these, so nobody stands in the icons.
export const BYZ_ROOM = { home: [-8.9, -8.0], endPriest: [-7.4, -6.5], endCandle: [-7.9, -7.0], gap: 5.6 };
const clampTo = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
/** Byzantine spots kept clear of the iconostasis, the solea's edge and each other. */
export function byzantineRoom(sp) {
  const out = JSON.parse(JSON.stringify(sp));
  for (const k of ["priestHome", "serverHome"]) if (out[k]) out[k].z = clampTo(out[k].z, BYZ_ROOM.home);
  if (out.endPriest) out.endPriest.z = clampTo(out.endPriest.z, BYZ_ROOM.endPriest);
  for (const [k, side] of [["endCandleL", -1], ["endCandleR", 1]]) {
    if (!out[k]) continue;
    out[k].z = clampTo(out[k].z, BYZ_ROOM.endCandle);
    const px = out.endPriest?.x ?? 0;
    if ((out[k].x - px) * side < BYZ_ROOM.gap) out[k].x = px + side * BYZ_ROOM.gap;
  }
  return out;
}
// Roman: how close to the altar each one may stand at the start of Mass (the altar's front is at z -9.8 and it reaches
// 5.3 to each side; the priest is 4 deep, a server 6 with what he carries), and the platform's ends (x ±11).
export const ROMAN_ROOM = { endPriest: { x: [-1, 1], z: [-7.8, -7.4] }, endCandle: { x: [7.9, 8.6], z: [-9.6, -8.8] }, endCross: { x: [13.2, 15.5], z: [-10.5, -8.5] } };
/** Roman spots kept clear of the altar and each other (his Studio changes kept within these). */
export function romanRoom(sp) {
  const out = JSON.parse(JSON.stringify(sp)), R = ROMAN_ROOM;
  if (out.endPriest) { out.endPriest.x = clampTo(out.endPriest.x, R.endPriest.x); out.endPriest.z = clampTo(out.endPriest.z, R.endPriest.z); }
  for (const [k, side] of [["endCandleL", -1], ["endCandleR", 1]]) {
    if (!out[k]) continue;
    out[k].x = side * clampTo(Math.abs(out[k].x), R.endCandle.x); out[k].z = clampTo(out[k].z, R.endCandle.z);
  }
  if (out.endCross) {
    const side = Math.sign(out.endCross.x) || -1;
    out.endCross.x = side * clampTo(Math.abs(out.endCross.x), R.endCross.x); out.endCross.z = clampTo(out.endCross.z, R.endCross.z);
  }
  return out;
}
/** The Roman sanctuary's furniture as walls (kit/steer.js): the altar, the ambo, the chairs and the credence table. */
export const ROMAN_FURNITURE = [
  { x: 0, z: -12.2, w: 10.6, d: 4.8, name: "the altar" }, { x: 10.2, z: -10.4, w: 2.6, d: 2.6, name: "the ambo" },
  { x: -5.6, z: -14.9, w: 5.6, d: 2.6, name: "the chairs" }, { x: 7.4, z: -14.2, w: 2.6, d: 2 , name: "the credence table" },
];
/** The Roman entrance, as legs each one walks: the cross first, then the two candles side by side, then the priest, far
 * enough apart that nobody walks into anyone; up the aisle, along the walk in front of the sanctuary steps and up to
 * their spots. `aisle` is where the cross starts. */
export function romanProcession(sp, aisle = LAYOUT.aisle, lane = LAYOUT.behindRacks) {
  const A = aisle, C = sp.endCross, L = sp.endCandleL, R = sp.endCandleR, P = sp.endPriest;
  return {
    cross: { from: [A.x, A.z], speed: 4.4, legs: [[A.x, lane], [C.x, lane], [C.x, C.z]] },
    candleL: { from: [A.x - 3, A.z + 15], speed: 4, legs: [[A.x - 3, lane], [L.x, lane], [L.x, L.z]] },
    candleR: { from: [A.x + 3, A.z + 15], speed: 4, legs: [[A.x + 3, lane], [R.x, lane], [R.x, R.z]] },
    priest: { from: [A.x, A.z + 23], speed: 4, legs: [[P.x, P.z]] },
  };
}
// The Byzantine iconostasis: wall to wall at z -11.4, 20 tall; its doors as plain numbers (church-kit.js)
export const ICONOSTASIS = { width: 48, z: -11.4, yBase: 1.0, height: 20, tiers: [0.62, 0.82] };
/** The Byzantine entrance, as legs each one walks (his notes, Dec 18: nobody appears out of a wall, and nobody is just
 * standing there already): the priest and the server leave their waiting spots, then a server comes out of each
 * deacon's door (it opens for him) and along the solea to his spot, and the priest comes out of the royal doors. */
export function byzantineProcession(sp) {
  const D = iconostasisDoors(ICONOSTASIS), x = D.deaconX - 0.35, R = sp.endCandleR, L = sp.endCandleL, P = sp.endPriest;
  const server = (side, spot) => ({ door: side, at: 0.9, from: [side * x, ICONOSTASIS.z - 4.2], speed: 3, legs: [[side * x, spot.z], [spot.x, spot.z]] });
  return {
    candleL: server(-1, L), candleR: server(1, R),
    // (after the servers are out and standing clear of the middle)
    priest: { at: 4.4, from: [0, ICONOSTASIS.z - 1.8], speed: 2.4, legs: [[0, P.z], ...(Math.abs(P.x) > 0.05 ? [[P.x, P.z]] : [])] },
  };
}
/** Of the things under a tap ([{ x, y, … }] on the screen), the one whose middle is nearest the finger. */
export const nearestTap = (things, px, py) => things.reduce((best, t) => (!best || Math.hypot(t.x - px, t.y - py) < Math.hypot(best.x - px, best.y - py) ? t : best), null);
/** The spots for a church with his saved changes laid over (only known spots, only numbers). */
export function spotsFor(rite, layout = {}) {
  const base = SPOTS[rite] ?? SPOTS.roman, mine = layout?.[rite] ?? {}, out = {};
  for (const [k, v] of Object.entries(base)) {
    out[k] = { ...v };
    for (const f of Object.keys(v)) if (Number.isFinite(mine[k]?.[f])) out[k][f] = mine[k][f];
  }
  return out;
}

// The Adoration chapel (the endless night): the monstrance in the middle, two racks in front and one on each side,
// turned to face the middle (rot: how far each rack is turned).
export const CHAPEL_RACKS = [{ x: -7.5, z: 0 }, { x: 7.5, z: 0 }, { x: -21, z: -7.5, rot: Math.PI / 2 }, { x: 21, z: -7.5, rot: -Math.PI / 2 }];

// the racks' footprint (with a little room around them): nobody walks through it
const inRacks = (x, z) => z > -4.6 && z < 2.8 && Math.abs(x) > 5.2 && Math.abs(x) < 20.8;
/** The way from (ax, az) to (bx, bz) without walking through a rack: straight if it's clear, else to the nearest lane,
 * along it to the aisle, up or down the aisle, and along the other lane. */
export function route(ax, az, bx, bz) {
  const clear = (x1, z1, x2, z2) => { for (let i = 1; i <= 24; i++) { const k = i / 24; if (inRacks(x1 + (x2 - x1) * k, z1 + (z2 - z1) * k)) return false; } return true; };
  if (clear(ax, az, bx, bz)) return [[bx, bz]];
  const lane = (z) => (z > -1 ? LAYOUT.frontLane : LAYOUT.behindRacks);
  const la = lane(az), lb = lane(bz), pts = [[ax, la]];
  if (la !== lb) { const ax0 = Math.sign(ax + bx || 1) * 2; pts.push([ax0, la], [ax0, lb]); }
  pts.push([bx, lb], [bx, bz]);
  return pts.filter(([x, z], i) => i === pts.length - 1 || Math.hypot(x - (pts[i - 1]?.[0] ?? ax), z - (pts[i - 1]?.[1] ?? az)) > 0.2);
}
// The priest and the server share the walk behind the racks, so one never walks through the other (his phone check,
// Dec 18): while one is away helping, the other keeps HELPER_GAP to the side of where he is and where he's going, and
// waits rather than pass him.
export const HELPER_GAP = 5.6;
/** Where a helper walking from x `from` may stand to reach x, with the other helper `other` ({ x, aim }, or null when he's
 * at home): [x, wait]. */
export function helperStand(from, x, other) {
  if (!other) return [x, false];
  const ox = other.x, aim = other.aim ?? ox;
  const crosses = (ox > Math.min(from, x) - HELPER_GAP && ox < Math.max(from, x) + HELPER_GAP) || Math.abs(aim - x) < HELPER_GAP;
  if (!crosses) return [x, false];
  // the same spot, and he's already there: stand beside him on my own side
  if (Math.abs(aim - x) < HELPER_GAP && Math.abs(ox - aim) < 1) {
    const nx = aim + (Math.sign(from - aim) || 1) * HELPER_GAP;
    if (Math.abs(nx) < 21) return [nx, false];
  }
  return [x, true];
}
const pathLength = (ax, az, pts) => pts.reduce((n, [x, z], i) => { const [px, pz] = i ? pts[i - 1] : [ax, az]; return n + Math.hypot(x - px, z - pz); }, 0);

const isPink = (hex) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return r > 190 && b > 110 && r - g > 55 && b - g > 10; };

/** The people who come to pray beyond his first seven: variations of his (`pray-<kind>-kneel/-idle/-walk`, tools/char-variation.py). */
export const PRAYERS = ["mother", "granny", "nun", "monk", "worker", "traveler"];

/** Every model the game uses (his uploads on the Drawings page); whichever exist are loaded, the rest stand in. */
export const MODELS = ["priest-idle", "priest-walk-fast", "priest-mass-walk", "priest-walk-slow", "priest-mass-idle",
  "server-idle", "server-walk", "server-light", "server-cross-walk", "server-cross-idle", "server-candle-walk", "server-candle-idle",
  // the Byzantine church (east-…): whichever of these he has made are used, the rest stand in
  ...["priest-idle", "priest-walk", "priest-walk-fast", "priest-walk-slow", "priest-vested-idle", "priest-bless", "server-idle", "server-walk", "server-light",
    "server-cross-walk", "server-cross-idle", "server-candle-walk", "server-candle-idle", "server-ripidion-walk", "server-ripidion-idle",
    "priest-phelonion-idle", "priest-phelonion-walk", "priest-cense"].map((n) => `east-${n}`),
  ...["child", "child-girl", "man", "man-beard", "woman", "grandfather", "grandmother", ...PRAYERS.map((k) => `pray-${k}`)].flatMap((k) => [`${k}-kneel`, `${k}-idle`, `${k}-walk`]),
  // his full animation set: everyone who kneels uses frame 5 of their body's poses file (bow.js), the head bowed by the game
  ...POSE_BODIES.map((b) => `${b}-poses`)];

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

/** His saved placements (the Studio's Candle Rack page), or {} for the game's own. */
export async function loadLayout() {
  try { const r = await fetch(`${ART}/api/candles/layout`); return r.ok ? await r.json() : {}; } catch { return {}; }
}

/**
 * A close view of one person standing at `at` ({ x, y, z }, facing the camera, `h` tall): where the camera goes and what it looks at, so
 * the whole person fills the picture whatever its shape. (The game's own camera sees the whole church from high up; this is
 * the picture shown when a kid taps a helper to see who it is.)
 */
/** Where your helper stands for the close view: in the aisle, with no rack in front of him. */
export const CLOSE_AT = { x: 0, z: -4.6 };
export function closeShot(at, aspect = 1, { h = 12, w = 12, fov = 38, lift = 0.18 } = {}) {
  const half = Math.tan((fov * Math.PI) / 360), dist = Math.max(h / 2 / half, w / 2 / (half * Math.max(0.3, aspect))) * 1.08;
  const look = { x: at.x, y: (at.y ?? 0) + h * 0.4, z: at.z };
  return { look, pos: { x: look.x + dist * 0.06, y: look.y + dist * lift, z: look.z + dist * Math.sqrt(Math.max(0, 1 - lift * lift)) }, dist };
}
/** The church, drawn into `canvas`. */
export function createChurch(canvas, { season, models: loaded = {}, rite = "roman", hex = season.hex, dark = false, taper = false, layout = {}, chapel = false, withHelpers = true, together = false, rackStyle = "classic", helper = null, closeUp = false }) {
  const THREE = T();
  const models = withKneels(loaded); // + `<body>-pose-kneel`: frame 5 of each body's poses file (bow.js)
  const BYZ = rite === "byzantine";
  const SP = BYZ ? byzantineRoom(spotsFor("byzantine", layout)) : romanRoom(spotsFor("roman", layout));
  const RACKSET = chapel ? CHAPEL_RACKS : LAYOUT.racks;
  // the floor is at 0; the sanctuary step is 1 higher (Roman: x within 11, z behind -7.5; Byzantine: the solea, wall to
  // wall, z behind -6)
  const groundY = BYZ ? (x, z) => (z < -6 ? 1 : 0) : (x, z) => (z < -7.5 && Math.abs(x) < 11 ? 1 : 0);
  const R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(chapel ? "#0b0a1a" : "#1a1430"); // the chapel: late at night
  const cam = new THREE.PerspectiveCamera(38, 1, 0.5, 300);
  const box = new THREE.BoxGeometry(1, 1, 1);
  let time = 0; // seconds since the church appeared (the actors and flames use it)
  const mats = new Map();
  const mat = (hex, extra = {}) => { const k = hex + JSON.stringify(extra); if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color: hex, ...extra })); return mats.get(k); };
  const glow = (hex) => { const k = "glow" + hex; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return mats.get(k); };
  const block = (w, h, d, x, y, z, m, parent = scene) => { const o = new THREE.Mesh(box, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };

  // a soft warm glow (a sprite that always faces the camera), shared by every glowing tip
  let haloTex = null;
  function haloMat() {
    if (!haloTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,150,1)"); gr.addColorStop(0.35, "rgba(255,170,60,.55)"); gr.addColorStop(1, "rgba(255,140,40,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); haloTex = new THREE.CanvasTexture(c);
    }
    return new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  }

  // ── light (warmer candlelit ambient so flames and yellow/orange tap rings pop cleanly) ──
  // (at Pascha the church starts dark and brightens as the candles are lit)
  const hemi = new THREE.HemisphereLight(BYZ ? "#ffdfa8" : "#ffebc8", BYZ ? "#3a2416" : "#403228", chapel ? 0.25 : 0.38); scene.add(hemi);
  const sun = new THREE.DirectionalLight(BYZ ? "#ffd6a0" : "#ffdfba", chapel ? 0.08 : 0.22); sun.position.set(-20, 30, 14); scene.add(sun);
  // the sanctuary lamp: over the altar in a Roman church; in a Byzantine church, the lampada before the icon of Christ
  if (closeUp) { // a hanging cloth in the season's color behind him (his white robe would vanish against the altar), then the light
    const dark = `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.5).toString(16).padStart(2, "0")).join("")}`;
    block(46, 28, 0.6, CLOSE_AT.x, 0, CLOSE_AT.z - 1.8, mat(dark));
  }
  if (closeUp) { hemi.intensity = 0.7; sun.intensity = 0.4; sun.position.set(5, 12, 26); } // (the close view: the person lit from the front, so a kid can see who it is)
  const L = SP.lamp;
  const rackLights = RACKSET.map((r) => { const l = new THREE.PointLight("#ffb347", 0.72, 30, 1.5); l.position.set(r.x + 3 * Math.sin(r.rot ?? 0), 7, r.z + 3 * Math.cos(r.rot ?? 0)); scene.add(l); return l; });
  const lampLight = new THREE.PointLight("#ff3b30", 0.85, 18, 1.8); lampLight.position.set(L.x, L.y, L.z); scene.add(lampLight);

  // ── the church interior (Roman: latin.js pieces & stained glass; Byzantine: 3-tier iconostasis, sanctuary & Voxel Relief Mystical Supper) ──
  const royal = [], deacon = [];
  if (!BYZ) {
    for (let x = -24; x < 24; x += 3.2) {
      for (let z = -16; z < 16; z += 3.2) {
        const ix = Math.round(x / 3.2), iz = Math.round(z / 3.2);
        block(3.2, 0.5, 3.2, x + 1.6, -0.5, z + 1.6, mat((ix + iz) & 1 ? "#bfb39e" : "#a99c87"));
      }
    }
    const sideWinZ = -4, swGw = 12, swGh = 24, swGv = 0.36, swW = swGw * swGv, swH = swGh * swGv;
    const swTint = chapel ? ["#1c2a55", "#3a1f3f"] : ["#c8d8ff", "#ffd2d8"];
    for (const sx of [-1, 1]) {
      const sw = buildSegmentedWall(THREE, scene, {
        len: 32, height: 24, thick: 1.0, color: "#e9dfcc",
        openings: [{ x: sx < 0 ? -sideWinZ : sideWinZ, w: swW, y: 6.2, h: swH }],
        cx: sx * 24.5, cz: 0, ry: sx < 0 ? Math.PI / 2 : -Math.PI / 2,
      });
      addStainedGlassToWall(THREE, scene, sw, {
        motif: sx < 0 ? "chalice" : "cross", x: sx < 0 ? -sideWinZ : sideWinZ, y: 6.2,
        gw: swGw, gh: swGh, gv: swGv, wallHex: "#e9dfcc",
        tint: sx < 0 ? swTint[0] : swTint[1], target: null, withBeam: false,
      });
    }
    const GW = 24, GH = 32, GV = 0.36, ww = GW * GV, bh = GH * GV, bs = 5.0, wx = [-10.5, 10.5];
    const back = buildSegmentedWall(THREE, scene, {
      len: 49, height: 24, thick: 1.0, color: "#e9dfcc",
      openings: wx.map((x) => ({ x, w: ww, y: bs, h: bh })), cx: 0, cz: -16.0, ry: 0,
    });
    addStainedGlassToWall(THREE, scene, back, {
      motif: "chalice", x: wx[0], y: bs, gw: GW, gh: GH, gv: GV, wallHex: "#e9dfcc",
      tint: chapel ? "#203060" : "#c8d8ff", target: [-4.5, 2.0, -9.0], withBeam: !chapel, spotIntensity: 0.6, spotDist: 28,
    });
    addStainedGlassToWall(THREE, scene, back, {
      motif: "dove", x: wx[1], y: bs, gw: GW, gh: GH, gv: GV, wallHex: "#e9dfcc",
      tint: chapel ? "#382442" : "#ffd6c8", target: [4.5, 2.0, -9.0], withBeam: !chapel, spotIntensity: 0.6, spotDist: 28,
    });
    // Sanctuary platform + stepped risers + red altar carpet (matches groundY: x in -11..11, z < -7.5)
    block(22, 1.0, 9.0, 0, 0, -12.0, mat("#c8b898"));
    block(22, 0.6, 0.9, 0, 0, -7.05, mat("#bfae8c"));
    block(22, 0.3, 0.9, 0, 0, -6.15, mat("#b5a482"));
    block(18, 0.08, 6.2, 0, 1.0, -12.0, mat("#8a2a32"));
    const V = 0.05 * 6.2;
    const addLat = (vox, x, y, z, ry = 0, scale = 1) => {
      const m = vox.mesh(THREE, V * scale, { mat: { emissive: new THREE.Color("#141008") } });
      const g = new THREE.Group(); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g;
    };
    addLat(altarVox(), 0, 1.0, -12.0);
    if (!chapel) {
      for (const x of [-3.4, 3.4]) {
        block(0.32, 1.3, 0.32, x, 5.0, -13.2, mat("#fbf6ea"));
        block(0.65, 0.25, 0.65, x, 4.9, -13.2, mat("#d4a436"));
        block(0.22, 0.45, 0.22, x, 6.3, -13.2, glow("#ffb347"));
      }
      addLat(tabernacleVox(hex), 0, 1.0, -15.3, 0, 1.25);
      buildCrucifix(THREE, scene, { x: 0, y: 13.6, z: -15.85, scale: 4.5 });
      addLat(chairVox(true), -7.0, 1.0, -14.8, 0.32, 0.82);
      addLat(chairVox(false), -4.2, 1.0, -15.0, 0.22, 0.82);
      addLat(amboVox(hex), 10.2, 1.0, -10.4, -0.15, 0.92);
      addLat(credenceVox(), 7.4, 1.0, -14.2, -0.3, 0.56);
    } else {
      // Adoration at night: the monstrance on the marble altar
      const gold = mat("#e0b33e"), M = new THREE.Group(); M.position.set(0, 5.1, -12.0); scene.add(M);
      block(2.6, 0.5, 1.6, 0, 0, 0, gold, M); block(0.5, 2.6, 0.5, 0, 0.5, 0, gold, M); block(1, 0.6, 1, 0, 1.8, 0, gold, M);
      for (let i = 0; i < 16; i++) {
        const ray = new THREE.Mesh(box, gold), a = (i / 16) * Math.PI * 2, len = i % 2 ? 1.3 : 2;
        ray.scale.set(0.28, len, 0.25); ray.position.set(Math.sin(a) * (1.25 + len / 2), 4.7 + Math.cos(a) * (1.25 + len / 2), 0); ray.rotation.z = -a; M.add(ray);
      }
      const lunette = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.2, 8, 24), gold); lunette.position.set(0, 4.7, 0.05); M.add(lunette);
      const host = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24), glow("#fffaf0")); host.rotation.x = Math.PI / 2; host.position.set(0, 4.7, 0.1); M.add(host);
      const shine = new THREE.Sprite(haloMat()); shine.scale.set(9, 9, 1); shine.position.set(0, 4.7, 0.4); shine.material.opacity = 0.7; M.add(shine);
      const l = new THREE.PointLight("#ffe6a8", 0.9, 26, 1.6); l.position.set(0, 4.7, 2.5); M.add(l);
    }
  } else {
    // Byzantine floor, full-depth sanctuary behind the iconostasis, 3-tier wall-to-wall iconostasis, Voxel Relief Mystical Supper, side icons, and dome light
    for (let x = -24; x < 24; x += 3.2) {
      for (let z = -22.4; z < 16; z += 3.2) {
        const ix = Math.round(x / 3.2), iz = Math.round(z / 3.2);
        block(3.2, 0.5, 3.2, x + 1.6, -0.5, z + 1.6, mat((ix + iz) & 1 ? "#8c624e" : "#b49d80"));
      }
    }
    block(48, 36, 1, 0, 0, -21.0, mat("#c2a886"));
    block(1, 36, 37, -24.5, 0, -2.5, mat("#cdb894"));
    block(1, 36, 37, 24.5, 0, -2.5, mat("#cdb894"));
    block(48, 1.0, 15.5, 0, 0, -13.75, mat("#9c8a6c")); // the solea: from the back wall to z -6 (groundY)
    // a tall bottom tier, so the royal doors stand well over his people's heads (his phone check, Dec 18: too short)
    const built = buildFullByzantineIconostasis(THREE, scene, ICONOSTASIS);
    royal.push(...built.royal); deacon.push(...built.deacon);
    buildByzantineSanctuary(THREE, scene, { yBase: 1.0, altarZ: -15.2, synthrononZ: -19.0, chairSpread: 3.6, scale: 3.6 });
    addVoxelMysticalSupper(THREE, scene, { width: 47.4, height: 22.0, yBottom: 11.0, z: -20.4 });
    addByzantineWallIcons(THREE, scene, {
      wallX: 23.9, side: 1,
      items: [
        { z: -7.5, yBottom: 6.2, w: 4.0, h: 5.8, k: 0 },
        { z: -0.5, yBottom: 6.2, w: 4.0, h: 5.8, k: 2 },
        { z: 6.5, yBottom: 6.2, w: 4.0, h: 5.8, k: 5 },
      ],
    });
    addByzantineWallIcons(THREE, scene, {
      wallX: -23.9, side: -1,
      items: [
        { z: -7.5, yBottom: 6.2, w: 4.0, h: 5.8, k: 1 },
        { z: -0.5, yBottom: 6.2, w: 4.0, h: 5.8, k: 4 },
        { z: 6.5, yBottom: 11.4, w: 4.0, h: 5.6, k: 6 },
      ],
    });
    addByzantineDomeLight(THREE, scene, {
      sources: [[-11, 33, -7], [0, 35, -5], [11, 33, -7]],
      targets: [[-5.5, 1.0, -9.5], [0, 1.0, -6.5], [5.5, 1.0, -9.5]],
      spotIntensity: 0.9, spotDist: 45, beamRTop: 1.5, beamRBot: 4.2, beamOp: 0.06,
    });
  }

  // the sanctuary lamp (stand-in): red glass on a chain; its flame dims with the oil
  block(0.2, (BYZ ? 34 : 24) - L.y - 2, 0.2, L.x, L.y + 2, L.z, mat("#8a7a52"));
  if (BYZ) block(1, 0.3, 1, L.x, L.y - 0.3, L.z, mat("#c99a3c"));
  const lampGlass = block(1.6, 2.2, 1.6, L.x, L.y, L.z, new THREE.MeshLambertMaterial({ color: "#c8262f", transparent: true, opacity: 0.75, emissive: "#5a0a0a" }));
  const lampFlame = block(0.5, 0.8, 0.5, L.x, L.y + 0.7, L.z, glow("#ffcc66"));
  const lampHit = block(5, 6, 5, L.x, L.y - 1.5, L.z, new THREE.MeshBasicMaterial({ visible: false }));
  lampHit.userData = { kind: "lamp" };
  // "renew me": a red-gold glow around the lamp when its oil is low or it went out
  const lampHalo = new THREE.Sprite(haloMat()); lampHalo.position.set(L.x, L.y + 0.4, L.z + 0.6); lampHalo.scale.set(6, 6, 1); lampHalo.material.color.set("#ff6a4a"); scene.add(lampHalo);
  const lampRing = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#ffd75e", transparent: true, opacity: 0, depthWrite: false }));
  lampRing.scale.set(2.6, 3.2, 2.6); lampRing.position.set(L.x, L.y + 1.1, L.z); scene.add(lampRing);

  // the door the drafts come through (stand-in), hinged at its far edge
  const D = LAYOUT.door, doorPivot = new THREE.Group(); doorPivot.position.set(D.x + 0.6, 0, D.z - 3); scene.add(doorPivot);
  block(0.6, 10, 6, 0, 0, 3, mat("#6b4428"), doorPivot);

  // ── the racks and candles (20 unlockable 3D stand styles) ──
  const hits = [lampHit], candles = [];
  const GLASS_PALETTES = {
    classic: ["#e0453f", "#3d7fe0", "#f2f2f2"],
    wrought: ["#f2a63b", "#f4eedc", "#e88b2a"],
    brass: ["#f5cf6b", "#faf4e2", "#e3b341"],
    ruby: ["#d92638", "#b81d2c", "#ee3e4c"],
    marble: ["#3a72d4", "#f6f5f0", "#558be6"],
    byzantine: ["#d94a38", "#e8b948", "#f2e7c9"],
    emerald: ["#289652", "#e6ba45", "#34ad62"],
    christmas: ["#d62828", "#e8ba42", "#f7f3e8"],
    pascha: ["#c8262f", "#f2c64d", "#fffaf0"],
    vigil: ["#3a6fd4", "#e3ebf8", "#598ef0"],
  };
  const RACK_WAX = {
    classic: BYZ ? "#e6c065" : "#f6f0e2",
    wrought: "#f7ecd2",
    brass: "#f8efd4",
    ruby: "#faf2e4",
    marble: "#fcfbf7",
    byzantine: "#edd06e",
    emerald: "#f6efe0",
    christmas: "#fbf6eb",
    pascha: "#fff5dc",
    vigil: "#eef4ff",
  };
  const glassHexes = GLASS_PALETTES[rackStyle] ?? NEW_GLASS[rackStyle] ?? GLASS_PALETTES.classic;
  const waxHex = RACK_WAX[rackStyle] ?? NEW_WAX[rackStyle] ?? RACK_WAX.classic;

  function buildRackBase(rg, styleId) {
    const W = LAYOUT.rackW, y0 = LAYOUT.rowY[0], y1 = LAYOUT.rowY[1], z0 = LAYOUT.rowZ[0], z1 = LAYOUT.rowZ[1];
    const sandHex = styleId === "byzantine" ? "#e6d4a4" : "#d9c79a";
    const addSand = (borderHex) => {
      if (!BYZ && styleId !== "byzantine") return;
      for (let row = 0; row < 2; row++) {
        const y = LAYOUT.rowY[row], z = LAYOUT.rowZ[row];
        if (borderHex) block(W + 0.15, 0.28, 2.35, 0, y - 0.05, z, mat(borderHex), rg);
        block(W - 0.4, 0.25, 2.0, 0, y, z, mat(sandHex), rg);
      }
    };

    if (styleId === "wrought") {
      const iron = mat("#2b2f38"), ironHi = mat("#3d4350"), brass = mat("#c99a3c");
      for (const sx of [-W / 2 + 0.65, W / 2 - 0.65]) {
        block(0.55, y1 + 0.4, 0.55, sx, 0, z0, iron, rg);
        block(0.55, y1 + 0.4, 0.55, sx, 0, z1, iron, rg);
        block(0.75, 0.35, 4.8, sx, 0.6, (z0 + z1) / 2, ironHi, rg);
        block(0.62, 0.42, 0.62, sx, y1 + 0.4, z1, brass, rg);
      }
      block(W, 0.32, 2.4, 0, y0 - 0.32, z0, iron, rg);
      block(W, 0.32, 2.4, 0, y1 - 0.32, z1, iron, rg);
      block(W - 1.2, 0.36, 0.45, 0, 0.65, 0, ironHi, rg);
      block(W - 0.6, 0.25, 0.25, 0, y0 - 0.1, z0 + 1.15, brass, rg);
      addSand("#c99a3c");
      return;
    }

    if (styleId === "brass") {
      const br = mat("#c49532"), brDark = mat("#8d6718"), brLight = mat("#f0cd68");
      block(W, y0, 2.4, 0, 0, z0, brDark, rg);
      block(W, y1, 2.4, 0, 0, z1, br, rg);
      block(W + 0.3, 0.3, 2.55, 0, y0 - 0.28, z0, brLight, rg);
      block(W + 0.3, 0.3, 2.55, 0, y1 - 0.28, z1, brLight, rg);
      for (const sx of [-3.4, 3.4]) block(0.55, 2.3, 0.45, sx, y1, z1 - 1.0, br, rg);
      block(7.4, 0.55, 0.45, 0, y1 + 2.3, z1 - 1.0, brLight, rg);
      block(0.45, 1.5, 0.4, 0, y1 + 2.85, z1 - 1.0, brLight, rg);
      block(1.3, 0.35, 0.4, 0, y1 + 3.55, z1 - 1.0, brLight, rg);
      addSand("#f0cd68");
      return;
    }

    if (styleId === "ruby") {
      const mahog = mat("#4e171d"), mahogDk = mat("#3b1015"), gold = mat("#e3b341");
      block(W, y0, 2.4, 0, 0, z0, mahog, rg);
      block(W, y1, 2.4, 0, 0, z1, mahogDk, rg);
      block(W + 0.25, 0.24, 2.5, 0, y0 - 0.24, z0, gold, rg);
      block(W + 0.25, 0.24, 2.5, 0, y1 - 0.24, z1, gold, rg);
      block(W + 0.2, 0.35, 0.3, 0, 0.15, z0 + 1.12, gold, rg);
      addSand("#e3b341");
      return;
    }

    if (styleId === "marble") {
      const m1 = mat("#f3efe6"), m2 = mat("#dfd9cc"), gold = mat("#d4a63a");
      block(W, y0, 2.4, 0, 0, z0, m1, rg);
      block(W, y1, 2.4, 0, 0, z1, m2, rg);
      for (const sx of [-W / 2 + 0.5, W / 2 - 0.5]) {
        block(0.9, y1 + 0.4, 2.6, sx, 0, (z0 + z1) / 2, m1, rg);
        block(1.05, 0.3, 2.75, sx, y1 + 0.4, (z0 + z1) / 2, gold, rg);
      }
      block(W + 0.2, 0.24, 2.5, 0, y0 - 0.24, z0, gold, rg);
      addSand("#d4a63a");
      return;
    }

    if (styleId === "byzantine") {
      const bronze = mat("#9e7222"), gold = mat("#e3b546"), crim = mat("#8c1d28");
      block(W, y0, 2.4, 0, 0, z0, bronze, rg);
      block(W, y1, 2.4, 0, 0, z1, bronze, rg);
      block(W - 1.2, y0 - 0.4, 0.25, 0, 0.2, z0 + 1.15, crim, rg);
      block(W + 0.25, 0.28, 2.5, 0, y0 - 0.28, z0, gold, rg);
      block(W + 0.25, 0.28, 2.5, 0, y1 - 0.28, z1, gold, rg);
      for (const sx of [-W / 2 + 0.45, W / 2 - 0.45]) {
        block(0.7, y1 + 0.65, 0.7, sx, 0, z1 - 0.85, gold, rg);
        block(0.45, 0.35, 0.45, sx, y1 + 0.65, z1 - 0.85, crim, rg);
      }
      addSand("#e3b546");
      return;
    }

    if (styleId === "emerald") {
      const oak = mat("#6d4522"), oakDk = mat("#543318"), em = mat("#237a45"), brass = mat("#d4a63a");
      block(W, y0, 2.4, 0, 0, z0, oak, rg);
      block(W, y1, 2.4, 0, 0, z1, oakDk, rg);
      for (let i = -2; i <= 2; i += 2) block(2.2, y0 - 0.5, 0.24, i * 2.2, 0.25, z0 + 1.15, em, rg);
      for (const sx of [-W / 2 + 0.4, W / 2 - 0.4]) block(0.8, 0.4, 2.6, sx, y1, z1, brass, rg);
      block(W + 0.2, 0.2, 2.45, 0, y0 - 0.2, z0, brass, rg);
      addSand("#d4a63a");
      return;
    }

    if (styleId === "christmas") {
      const cedar = mat("#5e2c1c"), pine = mat("#1f5e2c"), holly = mat("#d62828"), gold = mat("#e8ba42");
      block(W, y0, 2.4, 0, 0, z0, cedar, rg);
      block(W, y1, 2.4, 0, 0, z1, mat("#492114"), rg);
      block(W + 0.25, 0.22, 2.5, 0, y0 - 0.22, z0, gold, rg);
      for (let i = -5; i <= 5; i++) {
        const px = i * 1.15, sag = Math.abs(i % 2) * 0.22;
        block(1.0, 0.55, 0.5, px, y0 - 0.65 - sag, z0 + 1.18, pine, rg);
        if (i % 2 === 0) block(0.32, 0.32, 0.35, px, y0 - 0.45 - sag, z0 + 1.35, holly, rg);
      }
      addSand("#e8ba42");
      return;
    }

    if (styleId === "pascha") {
      const gold = mat("#d9a934"), goldHi = mat("#f4d062"), crim = mat("#b81d2a"), white = mat("#faf6ec");
      block(W, y0, 2.4, 0, 0, z0, gold, rg);
      block(W, y1, 2.4, 0, 0, z1, mat("#ba8d26"), rg);
      block(W + 0.25, 0.24, 2.5, 0, y0 - 0.24, z0, goldHi, rg);
      block(W + 0.25, 0.24, 2.5, 0, y1 - 0.24, z1, goldHi, rg);
      for (const sx of [-3.6, 0, 3.6]) {
        block(1.4, 1.3, 0.25, sx, 0.25, z0 + 1.16, crim, rg);
        block(0.36, 1.05, 0.32, sx, 0.38, z0 + 1.22, white, rg);
        block(1.05, 0.34, 0.32, sx, 0.72, z0 + 1.22, white, rg);
      }
      addSand("#f4d062");
      return;
    }

    if (styleId === "vigil") {
      const navy = mat("#18254d"), navyDk = mat("#101936"), silver = mat("#ccd6eb"), star = mat("#ffd45c");
      block(W, y0, 2.4, 0, 0, z0, navy, rg);
      block(W, y1, 2.4, 0, 0, z1, navyDk, rg);
      block(W + 0.25, 0.24, 2.5, 0, y0 - 0.24, z0, silver, rg);
      block(W + 0.25, 0.24, 2.5, 0, y1 - 0.24, z1, silver, rg);
      for (const sx of [-4.5, -1.5, 1.5, 4.5]) block(0.42, 0.42, 0.3, sx, 0.7, z0 + 1.18, star, rg);
      addSand("#ccd6eb");
      return;
    }

    if (NEW_RACKS.has(styleId)) return; // (the ten newer styles draw their whole body in rack-shapes.js)
    // "classic"
    block(W, y0, 2.4, 0, 0, z0, mat(BYZ ? "#8a6a2e" : "#5a3a24"), rg);
    block(W, y1, 2.4, 0, 0, z1, mat(BYZ ? "#7a5c26" : "#4d311f"), rg);
    addSand(null);
  }

  // Roman: votive candles in colored glass on the chosen stand. Byzantine: thin beeswax tapers standing in sand trays.
  // Each rack is a group at its place, turned by `rot` (the chapel's side racks face the middle): its candles, wind and
  // the people kneeling in front of it are placed in the rack's own frame.
  const rackGroups = RACKSET.map((r) => { const rg = new THREE.Group(); rg.position.set(r.x, 0, r.z); rg.rotation.y = r.rot ?? 0; scene.add(rg); return rg; });
  RACKSET.forEach((r, ri) => {
    const rg = rackGroups[ri];
    buildRackBase(rg, rackStyle);
    rackShape({ block, mat, glow }, rg, rackStyle, { W: LAYOUT.rackW, y0: LAYOUT.rowY[0], y1: LAYOUT.rowY[1], z0: LAYOUT.rowZ[0], z1: LAYOUT.rowZ[1], byz: BYZ }); // (what makes each style itself)
    for (let row = 0; row < 2; row++) for (let s = 0; s < 4; s++) {
      const id = ri * 8 + row * 4 + s;
      const x = (s - 1.5) * LAYOUT.slotGap, y = LAYOUT.rowY[row], z = LAYOUT.rowZ[row];
      const g = new THREE.Group(); g.position.set(x, y, z); rg.add(g);
      const glass = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: glassHexes[(id + row) % glassHexes.length], transparent: true, opacity: 0.58 }));
      glass.scale.set(1.9, 2.2, 1.9); glass.position.y = 1.1; g.add(glass); glass.visible = !BYZ;
      const wax = new THREE.Mesh(box, mat(waxHex)); wax.scale.set(BYZ ? 0.45 : 1.2, 1.6, BYZ ? 0.45 : 1.2); wax.position.y = 0.8; g.add(wax);
      const flame = new THREE.Mesh(box, glow("#ffb02e")); flame.scale.set(0.5, 0.95, 0.5); flame.position.y = 2.2; g.add(flame);
      const core = new THREE.Mesh(box, glow("#fff3b0")); core.scale.set(0.25, 0.5, 0.25); core.position.y = 2; g.add(core);
      // "tap me": a soft glow around a candle that's out (steady) or flickering (fast, orange); none when it's fine
      const ring = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#fff1a8", transparent: true, opacity: 0, depthWrite: false }));
      ring.scale.set(2.7, 3, 2.7); ring.position.y = 1.4; ring.renderOrder = 2; g.add(ring);
      // a big tap area: the whole spot, a little taller than the candle (little fingers)
      const hit = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ visible: false })); hit.scale.set(3.2, 5, 2.2); hit.position.y = 2; g.add(hit);
      hit.userData = { kind: "candle", id };
      hits.push(hit); candles.push({ g, glass, wax, flame, core, ring, phase: Math.random() * 6 });
    }
  });
  // Two players: the floor is tinted down the aisle, blue on the left, red on the right, with a soft line between
  if (together) {
    const strip = (x0, x1, hex, op) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false }));
      m.scale.set(x1 - x0, 0.05, 22); m.position.set((x0 + x1) / 2, 0.08, 2.5); m.renderOrder = 1; scene.add(m); return m; };
    strip(-26, -0.3, "#2f7de1", 0.2); strip(0.3, 26, "#e0453f", 0.2); strip(-0.3, 0.3, "#ffffff", 0.55);
  }
  scene.updateMatrixWorld(true);
  /** Where a candle is in the church (its rack may be turned). */
  const candleWorld = (id) => candles[id].g.getWorldPosition(new THREE.Vector3());

  // the big candle (stages with a taper): the player lights the taper again here. Roman: a tall candle by the altar;
  // Byzantine: a big candle in a stand before the icons (at Pascha, the Paschal candle)
  const BIG = SP.big;
  const bigCandle = new THREE.Group(); bigCandle.position.set(BIG.x, groundY(BIG.x, BIG.z), BIG.z); scene.add(bigCandle);
  block(1.6, 0.6, 1.6, 0, 0, 0, mat("#c99a3c"), bigCandle); block(0.5, 3.4, 0.5, 0, 0.6, 0, mat("#c99a3c"), bigCandle);
  block(1.4, 0.4, 1.4, 0, 4, 0, mat("#c99a3c"), bigCandle);
  block(0.9, 4.2, 0.9, 0, 4.4, 0, mat("#fbf6ea"), bigCandle);
  block(0.5, 0.15, 0.95, 0, 6.6, 0, mat("#c8262f"), bigCandle); block(0.15, 0.9, 0.95, 0, 6.25, 0, mat("#c8262f"), bigCandle); // a red cross
  const bigFlame = block(0.5, 1.1, 0.5, 0, 8.6, 0, glow("#ffb02e"), bigCandle);
  const bigLight = new THREE.PointLight("#ffb347", 0.7, 14, 1.8); bigLight.position.set(0, 9.5, 1); bigCandle.add(bigLight);
  const bigRing = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#fff1a8", transparent: true, opacity: 0, depthWrite: false }));
  bigRing.scale.set(2.2, 6, 2.2); bigRing.position.y = 6.8; bigCandle.add(bigRing);
  const bigHit = block(4, 11, 4, 0, 0, 0, new THREE.MeshBasicMaterial({ visible: false }), bigCandle); bigHit.userData = { kind: "big" };
  hits.push(bigHit);
  bigCandle.visible = taper;

  // ── his voxel models ──
  const meshFor = (name, look = null, bow = false) => { // bow: the head tips forward on a pivot at the neck (a kneeling person; bow.js)
    const priest = isPriest(name); // only a priest's vestments take the season's color
    const m = models[name];
    if (!m) return null;
    const g = new THREE.Group();
    // stand each model on its own middle (his models sit a voxel off-center; turning around would swing him sideways)
    const all = m.vox.frames.flatMap((_, f) => toScene(m.vox, f));
    const mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2;
    const cx = all.length ? mid(0) : 0, cz = all.length ? mid(2) : 0;
    // a lighter or a candle in his hands: its tip glows (the top of whatever isn't in his plain idle pose)
    const base = /-(light|candle)/.test(name) && models[name.replace(/-(light|candle)(-walk|-idle)?$/, "-idle")];
    const plain = base ? new Set(base.vox.frames.flatMap((_, f) => toScene(base.vox, f).map((c) => c[3]))) : null;
    g.userData.frames = m.vox.frames.map((_, f) => {
      const cells = toScene(m.vox, f).map(([x, y, z, c]) => [x - cx, y, z - cz, c]);
      const held = plain ? cells.filter((c) => !plain.has(c[3])) : [];
      const top = held.length ? Math.max(...held.map((c) => c[1])) : Infinity;
      const tips = held.filter((c) => c[1] === top), body = cells.filter((c) => !tips.includes(c));
      const fr = new THREE.Group();
      // a censer (his #ccffff voxel in a censing pose): smoke rises from it (see `smoke` below)
      const censer = /cense/.test(name) ? cells.find((c) => c[3] === "#ccffff") : null;
      if (censer) fr.userData.censer = new THREE.Vector3(censer[0], censer[1] + 0.6, censer[2]);
      const cubes = (list) => {
        const im = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), list.length);
        const o = new THREE.Object3D(), col = new THREE.Color();
        list.forEach(([x, y, z, c], i) => { o.position.set(x, y, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(priest && isPink(c) ? hex : recolor(c, look, priest ? hex : null))); });
        return im;
      };
      const split = bow ? splitHead(body) : null;
      if (split) {
        fr.add(cubes(split.body));
        const pivot = new THREE.Group(); pivot.position.set(0, split.neck, split.mid);
        pivot.add(cubes(split.head.map(([x, y, z, c]) => [x, y - split.neck, z - split.mid, c]))); fr.add(pivot); fr.userData.bow = pivot;
      } else fr.add(cubes(body));
      for (const [x, y, z, c] of tips) {
        const t = new THREE.Mesh(box, glow("#" + new THREE.Color(c).lerp(new THREE.Color("#ffc94a"), 0.75).getHexString())); t.position.set(x, y, z); fr.add(t);
        const halo = new THREE.Sprite(haloMat()); halo.position.set(x, y + 0.4, z); halo.scale.set(2.6, 2.6, 1); halo.userData.halo = true; fr.add(halo);
      }
      fr.visible = f === 0; g.add(fr); return fr;
    });
    g.userData.fps = m.fps;
    g.userData.slug = name;
    g.userData.walkModel = /-walk/.test(name); // walks step by the ground covered (kit/walk.js), not by the model's own fps
    tagWalk(g, name, all);
    return g;
  };
  // incense smoke: soft gray-white puffs from a censer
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

  // a stand-in person: plain boxes, a body color and a head, kneeling or standing (until his models exist)
  const standIn = (bodyHex, kneel) => {
    const g = new THREE.Group();
    block(3, kneel ? 3 : 5, 2, 0, 0, 0, mat(bodyHex), g);
    block(2.4, 2.4, 2.2, 0, kneel ? 3 : 5, 0, mat("#e9c4a0"), g);
    g.userData.frames = [];
    return g;
  };
  const animate = (g, t) => { const fr = g.userData.frames; if (fr?.length > 1) { const k = Math.floor(t * g.userData.fps) % fr.length; fr.forEach((m, i) => { m.visible = i === k; }); } };

  // Actors: someone who stands and walks with his poses (each pose one of his models; a stand-in if none is made).
  // The priest waits by the sacristy; the altar server lights candles that went out and carries the cross or a candle
  // in the procession when the bells ring.
  const actors = [];
  let agentIds = 0, ending = false;
  // what nobody walks through (kit/steer.js): the racks, and the iconostasis between its doors (an agent is 1.1 wide,
  // so the racks' boxes plus that are the old keep-out, inRacks)
  // the style's decor (decor.js): the church dressed for the rack style, and what in it is solid
  const decor = buildDecor(THREE, scene, { style: rackStyle, rite, chapel, dark });
  const WALLS = chapel ? [...decor.walls] : [...decor.walls, ...LAYOUT.racks.map((r) => ({ x: r.x, z: -0.9, w: 13.4, d: 5.2, name: "a rack" })), ...(BYZ ? iconostasisWalls(ICONOSTASIS) : [])];
  // Roman, while the priest and the server help: the sanctuary's furniture too (his note, Dec 18: the priest walked
  // through the ambo and the altar). Not at the entrance: everyone's spots there are beside the altar already.
  const PLAY_WALLS = chapel || BYZ ? WALLS : [...WALLS, ...ROMAN_FURNITURE];
  const cancel = (a) => {
    a.token = (a.token ?? 0) + 1; a.away = false;
    const w = a.walk; a.walk = null;
    a.agent.goal = null; a.agent.vx = a.agent.vz = 0;
    w?.done?.(false);
  };
  function actor(poses, standInHex, home, look = randomLook(), { staff = false } = {}) {
    // (the priest and servers walk straight to what they're doing, and people walk around them: `staff` ignores the others)
    const a = { g: new THREE.Group(), poses: {}, walker: createWalker(), walk: null, token: 0, home, look, agent: { id: ++agentIds, x: 0, z: 0, r: 1.1, goal: null, speed: 8, tol: 0.3, ignore: staff } };
    a.seed = Math.random() * 6.28; // (each person sways on their own beat)
    for (const [k, names] of Object.entries(poses)) { const m = [].concat(names).map((n) => meshFor(n, look, k === "kneel")).find(Boolean); if (m) { a.poses[k] = m; m.visible = false; a.g.add(m); } }
    if (!a.poses.idle) { const st = standIn(standInHex, false); a.poses.idle = st; a.g.add(st); }
    a.pose = (k) => { const show = a.poses[k] ? k : a.poses.walk && /walk|hurry|slow/.test(k) ? "walk" : "idle"; for (const [n, m] of Object.entries(a.poses)) m.visible = n === show; a.now = show; a.t0 = time; };
    a.walkTo = (x, z, pose = "walk", speed = 8) => new Promise((done) => { a.pose(pose); a.walk = { done }; Object.assign(a.agent, { goal: { x, z }, speed, bestDist: null, stuckT: 0, ghost: 0 }); });
    // walk there the long way round if a rack is in the way (one leg at a time)
    a.go = async (x, z, pose = "walk", speed = 8) => {
      const tok = a.token ?? 0;
      for (const [px, pz] of route(a.g.position.x, a.g.position.z, x, z)) {
        if ((a.token ?? 0) !== tok) return false;
        await a.walkTo(px, pz, pose, speed);
        if ((a.token ?? 0) !== tok) return false;
      }
      return true;
    };
    a.timeTo = (x, z, speed = 8) => pathLength(a.g.position.x, a.g.position.z, route(a.g.position.x, a.g.position.z, x, z)) / speed;
    a.place = (x, z, turn = 0, pose = "idle") => { a.walker.x = null; a.g.position.set(x, groundY(x, z), z); a.g.rotation.y = turn; a.pose(pose); a.agent.x = x; a.agent.z = z; a.agent.goal = null; a.walk = null; };
    a.goHome = () => a.go(a.home.x, a.home.z, "walk", 8 * (a.speedK ?? 1)).then((ok) => { if (ok) { a.pose("idle"); a.g.rotation.y = a.home.turn; } });
    a.place(home.x, home.z, home.turn);
    scene.add(a.g); actors.push(a);
    return a;
  }
  // Byzantine: his east-priest and east-server models (until a pose is made, the nearest one he has stands in); they
  // wait at the sides, in front of the iconostasis
  const E = (n) => (BYZ ? [`east-${n}`] : [n]);
  const PH = SP.priestHome, SH = SP.serverHome;
  const priest = actor(BYZ
    ? { idle: "east-priest-idle", walk: ["east-priest-walk-fast", "east-priest-walk"], slow: ["east-priest-phelonion-walk", "east-priest-walk"], vested: ["east-priest-phelonion-idle", "east-priest-idle"],
        cense: ["east-priest-cense", "east-priest-phelonion-walk"] }
    : { idle: "priest-idle", walk: "priest-walk-fast", slow: ["priest-mass-walk", "priest-walk-slow"], vested: ["priest-mass-idle", "priest-idle"] },
    "#1d1b22", { x: PH.x, z: PH.z, turn: PH.turn }, undefined, { staff: true });
  // the priest and the server can be tapped to help: a big invisible tap area on each, and a gold ring at their feet
  // that pulses when someone is in the way and they're free to go
  const helperRing = (a, who) => {
    const hit = block(7.5, 12, 7.5, 0, 0, 0, new THREE.MeshBasicMaterial({ visible: false }), a.g); hit.userData = { kind: "helper", who }; hits.push(hit);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.4, 24), new THREE.MeshBasicMaterial({ color: "#ffd75e", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.15; a.g.add(ring); a.ring = ring;
  };
  const CANDLE = BYZ ? ["east-server-candle-walk", "east-server-ripidion-walk"] : ["server-candle-walk"];
  const CANDLE_IDLE = BYZ ? ["east-server-candle-idle", "east-server-ripidion-idle"] : ["server-candle-idle"];
  const server = actor({ idle: E("server-idle"), walk: E("server-walk"), light: E("server-light"), cross: E("server-cross-walk"), crossIdle: E("server-cross-idle"),
    candle: CANDLE, candleIdle: CANDLE_IDLE }, "#b02a2a", { x: SH.x, z: SH.z, turn: SH.turn }, helper?.model === "server" ? helper.look : undefined, { staff: true }); // (the starter server: helper.look: who you pick is who you get, helpers.js)
  // a second server only for the procession (two candle bearers walk beside each other), hidden until then
  // Your helper (helpers.js): in the Roman church a chosen helper stands where the altar server did (`helper`: { model, speed });
  // the server himself stays for the procession (he carries the cross). Where his models aren't made yet, the server's stand in.
  const HELP = !BYZ && helper && helper.model !== "server" ? helper : null;
  const serverH = !HELP ? server : actor({ idle: [`${HELP.model}-idle`, "server-idle"], walk: [`${HELP.model}-walk`, "server-walk"], light: [`${HELP.model}-light`] },
    "#b02a2a", { x: SH.x, z: SH.z, turn: SH.turn }, HELP.look, { staff: true });
  if (HELP) { server.g.visible = false; serverH.speedK = HELP.speed ?? 1; if (together) priest.speedK = HELP.speed ?? 1; } // (Play together: the priest helps Red's side with the same gift, game.js perkOf)
  helperRing(priest, "priest"); helperRing(serverH, "server");
  if (closeUp) { priest.g.visible = false; serverH.place(CLOSE_AT.x, CLOSE_AT.z, 0); } // (the close view: your helper alone, facing you)
  if (!withHelpers) priest.g.visible = serverH.g.visible = server.g.visible = false; // the chapel at night: nobody to help (hidden, so not tappable)
  const server2 = actor({ idle: CANDLE_IDLE, candle: CANDLE, candleIdle: CANDLE_IDLE }, "#b02a2a", { x: 0, z: 30, turn: 0 }, undefined, { staff: true });
  server2.g.visible = false;
  // a third server (Roman: the second candle bearer), hidden until the procession
  const server3 = actor({ idle: CANDLE_IDLE, candle: CANDLE, candleIdle: CANDLE_IDLE }, "#b02a2a", { x: 0, z: 30, turn: 0 }, undefined, { staff: true });
  server3.g.visible = false;
  // the Studio's marker: a ring under the spot being moved
  const marker = new THREE.Mesh(new THREE.RingGeometry(2.2, 3, 32), new THREE.MeshBasicMaterial({ color: "#3ad1ff", transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
  marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
  const winds = [];

  // people who come to pray: they walk up from the front, kneel in front of a rack (in the way of the candles behind
  // them), and later get up and walk off to a pew
  const people = new Map();
  // the kinds of people (child = the boy; his models <kind>-kneel/-walk/-idle): those he has made come to pray; until
  // he has made any, stand-ins of every kind do
  const KINDS = ["child", "child-girl", "man", "woman", "grandfather", "grandmother", ...PRAYERS.map((k) => `pray-${k}`)];
  const hasPose = (k) => !!(models[`${k}-pose-kneel`] || models[`${k}-kneel`] || models[`${k}-idle`] || models[`${k}-walk`]);
  const PERSON = KINDS.some(hasPose) ? KINDS.filter(hasPose) : KINDS;
  const BODY = ["#4a6fa5", "#a5574a", "#5f8f4e", "#8a6aa8", "#9a7a3a", "#6e5a7a"];
  /** Where someone kneels in front of a rack (two spots across, in the rack's own frame), and which way they face. */
  const spotOf = (p) => {
    const v = rackGroups[p.rack].localToWorld(new THREE.Vector3((p.slot - 1) * LAYOUT.slotGap, 0, LAYOUT.kneelZ + 2));
    return { x: v.x, z: v.z, face: (RACKSET[p.rack].rot ?? 0) + Math.PI };
  };
  function personArrive(p, walkIn = 2) {
    // (p.kind: the Studio and the checks choose who comes; "man-beard" is the bearded man)
    const want = p.kind === "man-beard" ? "man" : p.kind, k = PERSON.includes(want) ? PERSON.indexOf(want) : Math.floor(Math.random() * PERSON.length), kind = PERSON[k];
    const bearded = kind === "man" && hasPose("man-beard") && (p.kind ? p.kind === "man-beard" : Math.random() < 0.5);
    const mk = bearded ? "man-beard" : kind, fb = bearded ? ["man"] : [];
    const a = actor({
      idle: [`${mk}-idle`, `${mk}-walk`, ...fb.flatMap((f) => [`${f}-idle`, `${f}-walk`])],
      walk: [`${mk}-walk`, ...fb.map((f) => `${f}-walk`)],
      kneel: kneelNames([mk, ...fb]), // his poses frame first (bow.js), the old single kneel only if the body has no poses file
    }, BODY[k % BODY.length], { x: 0, z: 20, turn: Math.PI },
      randomLook(Math.random, { older: /^grand/.test(kind), clothes: true }));
    if (!a.poses.kneel) { const st = standIn(BODY[k % BODY.length], true); st.visible = false; a.poses.kneel = st; a.g.add(st); }
    const at = spotOf(p), from = { x: at.x + (at.x < 0 ? -3 : 3), z: 17 };
    a.place(from.x, from.z, Math.PI, "walk");
    const speed = Math.hypot(at.x - from.x, at.z - from.z) / walkIn;
    a.walkTo(at.x, at.z, "walk", speed).then(() => { if (people.has(p.id)) { a.pose("kneel"); a.g.rotation.y = at.face; } });
    people.set(p.id, { a, rack: p.rack });
  }
  /** They get up and walk off to the pews (toward the front, out of sight), then they're gone. */
  function personLeave(id) {
    const p = people.get(id);
    if (!p) return;
    people.delete(id);
    const x = p.a.g.position.x;
    p.a.walkTo(x + (x < 0 ? -3 : 3), 22, "walk", 7).then(() => { scene.remove(p.a.g); actors.splice(actors.indexOf(p.a), 1); });
  }

  // ── camera: the whole church fits, whatever the screen's shape ──
  // The camera comes as close as it can while the racks, the altar and the lamp all fit between the clock at the top
  // and the speech bubble at the bottom (pad: pixels kept clear), whatever the screen's shape.
  // the racks' corners and the people's kneeling space in front of each, wherever the racks stand; the altar, the lamp
  const KEEP = [[0, 13, -13], [L.x, L.y + 2, L.z], [0, 14, -16]];
  for (const rg of rackGroups) for (const [x, y, z] of [[-7.5, 0, 1.5], [7.5, 0, 1.5], [-7.5, 6, -1.5], [7.5, 6, -1.5], [-5, 0, 8], [5, 0, 8]]) {
    const v = rg.localToWorld(new THREE.Vector3(x, y, z)); KEEP.push([v.x, v.y, v.z]);
  }
  let pad = { top: 70, bottom: 90 };
  function resize(newPad) {
    if (newPad) pad = newPad;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; // hidden or zero-size canvas: skip, never a NaN aspect
    R.setSize(w, h, false); cam.aspect = w / h;
    cam.clearViewOffset(); // measure without the last fit's shift (it made big screens zoom in too far)
    if (closeUp) { // your helper, close: in front of him, at his height (the preview when a kid taps a helper)
      const sh = closeShot({ x: CLOSE_AT.x, y: groundY(CLOSE_AT.x, CLOSE_AT.z), z: CLOSE_AT.z }, w / h, { h: 13, w: 8.5, lift: 0.1 });
      cam.position.set(sh.pos.x, sh.pos.y, sh.pos.z); cam.lookAt(sh.look.x, sh.look.y, sh.look.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return;
    }
    const top = 1 - (2 * pad.top) / h, bottom = -1 + (2 * pad.bottom) / h, look = new THREE.Vector3(0, 3, -4), v = new THREE.Vector3();
    for (let d = 18; d < 160; d += 1) {
      cam.position.set(0, d * 0.62, d * 0.78 - 4); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      let ok = true, lo = Infinity, hi = -Infinity;
      for (const p of KEEP) { v.set(...p).project(cam); if (Math.abs(v.x) > 0.96) ok = false; lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
      // shift the view up or down so the scene sits in the clear band, then check it fits
      const shift = (top + bottom) / 2 - (hi + lo) / 2;
      if (ok && hi - lo <= top - bottom) { cam.setViewOffset(w, h, 0, (shift * h) / 2, w, h); cam.updateProjectionMatrix(); return; }
    }
    cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  resize();

  // ── each frame: draw the game's state ──
  const waits = [], until = (f) => new Promise((r) => waits.push({ f, r })); // resolves on the frame f() comes true (the game's own clock, not the wall's)
  let doorOpen = 0, doorTarget = 0, doorsOpen = false; const deaconOpen = new Set(); // deaconOpen: which deacon's doors are open (their sides, -1 and 1)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function update(g, dt) {
    time += dt;
    decor.update(time, dt);
    g.candles.forEach((c, i) => {
      const v = candles[i];
      v.g.visible = c.active;
      const low = c.lit && c.life < 0.25;
      const blocked = g.people.some((p) => g.t >= p.at && p.rack === c.rack && (c.slot === p.slot || c.slot === p.slot + 1));
      const want = !g.over && c.active && !blocked && (!c.lit || low);
      v.ring.material.color.set(low ? "#ff9a2e" : together ? (c.rack % 2 ? "#ff8f88" : "#8fc0ff") : "#fff1a8");
      v.ring.material.opacity = want ? (low ? 0.28 + 0.22 * Math.abs(Math.sin(time * 7)) : 0.2 + 0.12 * Math.sin(time * 3 + v.phase)) : 0;
      v.ring.visible = want;
      const f = c.lit ? (low ? 0.45 + 0.35 * Math.abs(Math.sin(time * 18 + v.phase)) : 0.85 + 0.15 * Math.sin(time * 9 + v.phase)) : 0;
      v.flame.visible = v.core.visible = c.lit;
      v.flame.scale.set(0.5 * f + 0.07, 0.95 * f + 0.12, 0.5 * f + 0.07);
      const wax = c.lit ? Math.max(0.15, c.life) : 0.5; // tapers are tall and thin, votives short
      v.wax.scale.y = BYZ ? 0.6 + 2.2 * wax : 0.4 + 1.2 * wax; v.wax.position.y = v.wax.scale.y / 2;
      v.flame.position.y = v.wax.scale.y + 0.6; v.core.position.y = v.wax.scale.y + 0.45;
    });
    RACKSET.forEach((r, ri) => { const n = g.candles.filter((c) => c.rack === ri && c.lit).length; rackLights[ri].intensity = 0.15 + n * 0.12; });
    // at Pascha the church is dark until the candles are lit
    if (dark) { const k = g.candles.filter((c) => c.active && c.lit).length / 16; hemi.intensity = 0.12 + 0.45 * k; sun.intensity = 0.05 + 0.3 * k; }
    // the big candle glows "tap me" when the taper is out or nearly
    if (taper) {
      const lowT = g.players === 2 ? Math.min(g.tp.blue, g.tp.red) : g.taper, want = !g.over && lowT <= 1;
      bigRing.visible = want; bigRing.material.opacity = want ? (lowT ? 0.22 : 0.3 + 0.25 * Math.abs(Math.sin(time * 6))) : 0;
      const bf = 0.85 + 0.15 * Math.sin(time * 8); bigFlame.scale.set(0.5 * bf, 1.1 * bf, 0.5 * bf);
    }
    for (const d of royal) { d.open = d.open ?? 0; d.open += ((doorsOpen ? 1 : 0) - d.open) * Math.min(1, dt * 2.5); d.pivot.rotation.y = -d.side * d.open * 1.5; }
    for (const d of deacon) { d.open += ((deaconOpen.has(d.side) ? 1 : 0) - d.open) * Math.min(1, dt * 3.5); d.pivot.rotation.y = -d.side * d.open * 1.55; }
    lampFlame.visible = !g.lampOut;
    const lf = g.lampOut ? 0 : 0.4 + 0.6 * g.lamp;
    lampFlame.scale.set(0.5 * lf, 0.8 * lf, 0.5 * lf);
    lampLight.intensity = g.lampOut ? 0 : 0.2 + g.lamp * 0.9 + (g.lamp < 0.3 ? 0.3 * Math.sin(time * 14) : 0);
    lampGlass.material.emissive.set(g.lampOut ? "#100202" : "#5a0a0a");
    const renew = !g.over && (g.lampOut || g.lamp < 0.3), pulse = Math.abs(Math.sin(time * 5));
    lampHalo.visible = lampRing.visible = renew;
    if (renew) { lampHalo.material.opacity = 0.45 + 0.45 * pulse; const k = 5 + 2 * pulse; lampHalo.scale.set(k, k, 1); lampRing.material.opacity = 0.2 + 0.25 * pulse; }
    doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 4); doorPivot.rotation.y = -doorOpen * 1.1;
    // everyone walking
    // everyone walks toward where they're going, around each other and the racks (kit/steer.js), and turns the way they go
    for (const a of actors) { a.agent.x = a.g.position.x; a.agent.z = a.g.position.z; a.agent.fixed = !a.agent.goal; }
    const arrived = stepAgents(actors.map((a) => a.agent), dt, { walls: ending ? WALLS : PLAY_WALLS });
    for (const a of actors) {
      const ag = a.agent;
      if (a.walk) {
        if (ag.goal || arrived.includes(ag)) { a.g.position.x = ag.x; a.g.position.z = ag.z; a.g.position.y = groundY(ag.x, ag.z); }
        if (ag.goal) a.g.rotation.y = turnToward(a.g.rotation.y, ag.heading, dt); // faces the way he's really going, turning the short way (kit/steer.js)
        if (arrived.includes(ag)) { const done = a.walk.done; a.walk = null; done(); }
      }
      const m = a.poses[a.now];
      const dist = a.walker.advance(a.g.position.x, a.g.position.z, a.g.scale.x * (m?.scale.x ?? 1)); // how far this one has walked, in its model's own units
      if (m && a.now === "kneel") for (const f of m.userData.frames) if (f.userData.bow) f.userData.bow.rotation.x = bowAngle(time - (a.t0 ?? 0), a.seed); // the bowed head, a slow sway
      if (m) { if (m.userData.walkModel) showWalk(m, /idle|kneel|sit|stand/i.test(a.now) ? 0 : dist, () => animate(m, time - (a.t0 ?? 0))); else animate(m, time - (a.t0 ?? 0)); } // feet follow the ground, not a clock
      if (m?.visible && a.g.visible) { const fr = m.userData.frames?.find((f) => f.visible); if (fr?.userData.censer && time >= (a.nextPuff ?? 0)) { a.nextPuff = time + 0.13; puff(fr.localToWorld(fr.userData.censer.clone())); } }
      if (m?.visible) m.traverse((o) => { if (o.userData.halo) { const k = 2.4 + 0.5 * Math.sin(time * 11 + o.id); o.scale.set(k, k, 1); } });
    }
    for (const w of [...waits]) if (w.f()) { waits.splice(waits.indexOf(w), 1); w.r(); }
    // incense smoke rises, spreads and fades
    for (const sp of [...smoke]) {
      sp.life += dt;
      sp.s.position.y += dt * 2.3; sp.s.position.x += Math.sin(sp.life * 2 + sp.seed) * dt * 0.6;
      const k = 0.55 + sp.life * 0.8; sp.s.scale.set(k, k, 1); // small wisps that spread a little as they rise
      sp.s.material.opacity = 0.65 * Math.max(0, 1 - sp.life / 2.6);
      if (sp.life >= 2.6) { scene.remove(sp.s); sp.s.material.dispose(); smoke.splice(smoke.indexOf(sp), 1); }
    }
    // wind streaks fly across, fading in and out
    for (const w of [...winds]) {
      w.delay -= dt; if (w.delay > 0) continue;
      w.life += dt; w.m.position.x += w.speed * dt;
      w.m.material.opacity = 0.75 * Math.sin(Math.min(1, w.life / 0.8) * Math.PI);
      if (w.life >= 0.8) { w.m.parent?.remove(w.m); w.m.material.dispose(); winds.splice(winds.indexOf(w), 1); }
    }
    // the helpers' rings: gold and pulsing while someone is in the way and they're free
    const waiting = !g.over && g.people.some((p) => g.t >= p.at && blockedNeedy(g, p.id).length);
    for (const a of [priest, serverH]) { a.ring.material.opacity = waiting && !a.busy ? 0.45 + 0.35 * Math.sin(time * 6) : 0; a.ring.visible = waiting && !a.busy; }
    R.render(scene, cam);
  }

  /** What's under a point on the screen (pixels in the canvas): {kind: 'candle', id} | {kind: 'lamp'} | null. */
  function pick(px, py, needs, wantsBig) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((px - rect.left) / rect.width) * 2 - 1, -((py - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const all = ray.intersectObjects(hits.filter((h) => h.parent?.visible !== false), false).map((x) => x.object.userData);
    // tap areas overlap (they're big on purpose): of the things worth tapping under the finger (a candle that can be
    // lit, the big candle when the taper is low, the priest or the server), the one whose middle is nearest wins. So
    // the server standing in front of the big candle or the back candles doesn't steal their taps (his note, Dec 18).
    const mid = (u) => {
      if (u.kind === "candle") { const v = candleWorld(u.id); return screenOf(v.x, v.y + 0.6, v.z); }
      if (u.kind === "big") return screenOf(bigCandle.position.x, bigCandle.position.y + 6, bigCandle.position.z);
      const p = helpers[u.who].g.position; return screenOf(p.x, p.y + 4.5, p.z);
    };
    const worth = all.filter((u) => (u.kind === "candle" && needs?.(u.id)) || (u.kind === "big" && wantsBig?.() !== false) || u.kind === "helper");
    return nearestTap(worth.map((u) => ({ u, ...mid(u) })), px, py)?.u ?? all[0] ?? null;
  }
  /** Where a spot in the church is on the screen (for the prayer bubbles). */
  function screenOf(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(cam), rect = canvas.getBoundingClientRect();
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
  }
  const personHead = (id) => { const p = people.get(id); return p ? screenOf(p.a.g.position.x, 7, p.a.g.position.z) : null; };
  const helpers = { priest, server: serverH };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const besideOther = (a, other, x) => helperStand(a.g.position.x, x, other?.g.visible && other.away ? { x: other.g.position.x, aim: other.aim } : null);
  /** Send `who` behind the racks to x, run `act` there (his lighting pose on), and walk him home. */
  async function helpAt(who, x, act) {
    const a = helpers[who], other = who === "priest" ? serverH : priest;
    if (ending || !a || a.busy) return false;
    const tok = a.token ?? 0;
    a.busy = true;
    let [tx, blocked] = besideOther(a, other, x);
    for (let waited = 0; blocked && waited < 12000; waited += 200) {
      await sleep(200);
      if (ending || (a.token ?? 0) !== tok) return false;
      [tx, blocked] = besideOther(a, other, x);
    }
    a.aim = tx; a.away = true;
    // from behind the rack, so he never stands between the player and the candles
    const ok = await a.go(tx, LAYOUT.behindRacks, "walk", 13 * (a.speedK ?? 1));
    if (!ok || ending || (a.token ?? 0) !== tok) return false;
    a.g.rotation.y = 0; a.pose("light");
    if (!(await act(tok))) return false;
    a.busy = false;
    a.aim = a.home.x;
    await a.goHome();
    if ((a.token ?? 0) === tok) a.away = false;
    return true;
  }

  return {
    update, pick, resize, screenOf, personHead, personArrive, personLeave,
    candleSpot: (id) => { const v = candleWorld(id); return { x: v.x, z: v.z }; },
    /** The priest or the server walks round behind the rack to a candle, lights it (his lighting pose), and goes back.
     * `light` is called at the moment it's lit. */
    helpCandle: (who, id, light) => {
      const ids = [].concat(id), v = candleWorld(ids[0]), a = helpers[who]; // (several ids: the ones beside each other on one rack, lit one after the other)
      return helpAt(who, v.x, async (tok) => {
        const frames = a.poses.light?.userData.frames?.length || 4, fps = a.poses.light?.userData.fps ?? 4;
        for (const [i, cid] of ids.entries()) {
          await sleep(i ? 500 : Math.min(1600, (frames / fps) * 1000));
          if (ending || (a.token ?? 0) !== tok) return false;
          light(cid);
        }
        return true;
      });
    },
    helperBusy: (who) => !!helpers[who]?.busy,
    /** Which side of the church he waits on (-1 left, 1 right): he helps on his own side first. */
    helperSide: (who) => Math.sign(helpers[who]?.home.x ?? 0) || 1,
    /** He hurries round behind the rack (never through it, never shooing anyone), to the spot behind the person
     * praying, lights the candles there (`light` is called then), and goes back. */
    helpLight: (who, personId, light) => {
      const p = people.get(personId);
      if (!p) return Promise.resolve(false);
      const a = helpers[who];
      return helpAt(who, p.a.g.position.x, async (tok) => {
        await sleep(900);
        if (ending || (a.token ?? 0) !== tok) return false;
        light();
        await sleep(500);
        return !ending && (a.token ?? 0) === tok;
      });
    },
    /** The entrance: Roman, the procession up the aisle (the cross, two candles, the priest in his vestments).
     * Byzantine, the royal doors open, the servers come out with candles and the priest comes out of the royal doors censing.
     * Everyone ends on his spots (SPOTS: end…). */
    procession: async () => {
      const A = LAYOUT.aisle, E = SP;
      const settle = (a, spot, pose) => () => { a.pose(pose); a.g.rotation.y = spot.turn ?? 0; };
      ending = true;
      for (const a of [server, serverH, server2, server3, priest]) cancel(a);
      if (serverH !== server) { serverH.busy = true; serverH.place(SH.x, SH.z, SH.turn); } // your helper watches; the server carries the cross
      server.g.visible = priest.g.visible = server2.g.visible = true; server.busy = priest.busy = true;
      if (BYZ) {
        // the priest and the server leave their waiting spots; then the servers come out of the deacon's doors and
        // the priest out of the royal doors (byzantineProcession)
        const plan = byzantineProcession(E);
        server.g.visible = priest.g.visible = server2.g.visible = false;
        const out = async (a, w, pose, idle, spot) => {
          await until(() => time >= t0 + (w.door ? Math.max(0, w.at - 0.9) : w.at));
          if (w.door) { deaconOpen.add(w.door); await until(() => deacon.every((d) => d.side !== w.door || d.open > 0.85)); }
          a.place(w.from[0], w.from[1], 0, pose); a.g.visible = true;
          for (const [i, [x, z]] of w.legs.entries()) { await a.walkTo(x, z, pose, w.speed); if (!i && w.door) deaconOpen.delete(w.door); }
          settle(a, spot, idle)();
        };
        const t0 = time;
        doorsOpen = true;
        await Promise.all([out(server, plan.candleL, "candle", "candleIdle", E.endCandleL), out(server2, plan.candleR, "candle", "candleIdle", E.endCandleR), out(priest, plan.priest, "cense", "cense", E.endPriest)]);
        return;
      }
      server3.g.visible = true;
      const plan = romanProcession(E, A);
      const walk = (a, leg, pose, idle, spot) => {
        a.place(leg.from[0], leg.from[1], Math.PI, pose);
        return leg.legs.reduce((p, [x, z]) => p.then(() => a.walkTo(x, z, pose, leg.speed)), Promise.resolve()).then(settle(a, spot, idle));
      };
      await Promise.all([
        walk(server, plan.cross, "cross", "crossIdle", E.endCross),
        walk(server2, plan.candleL, "candle", "candleIdle", E.endCandleL),
        walk(server3, plan.candleR, "candle", "candleIdle", E.endCandleR),
        walk(priest, plan.priest, "slow", "vested", E.endPriest),
      ]);
    },
    // ── for the Studio's placement page ──
    /** Everyone where they stand before Mass, or (end) where they stand at the start of Mass, at once. */
    studioView: (end) => {
      ending = false;
      for (const a of [server, server2, server3, priest]) cancel(a);
      doorsOpen = !!end && BYZ; deaconOpen.clear();
      if (!end) { server2.g.visible = server3.g.visible = false; priest.place(PH.x, PH.z, PH.turn); server.place(SH.x, SH.z, SH.turn); return; }
      const E = SP, at = (a, k, pose) => a.place(E[k].x, E[k].z, E[k].turn ?? 0, pose);
      server2.g.visible = true; server3.g.visible = !BYZ;
      at(priest, "endPriest", BYZ ? "cense" : "vested");
      if (BYZ) { at(server, "endCandleL", "candleIdle"); at(server2, "endCandleR", "candleIdle"); }
      else { at(server, "endCross", "crossIdle"); at(server2, "endCandleL", "candleIdle"); at(server3, "endCandleR", "candleIdle"); }
    },
    /** A ring on the floor under the spot being moved (null hides it). */
    mark: (spot) => {
      marker.visible = !!spot;
      if (spot) marker.position.set(spot.x, (spot.y ?? groundY(spot.x, spot.z)) + 0.2, spot.z);
    },
    /** People kneeling at two spots, at once, to see how they look in front of the racks. */
    studioPeople: (on, kinds = [], turn = 0) => {
      for (const id of [...people.keys()]) { const p = people.get(id); scene.remove(p.a.g); actors.splice(actors.indexOf(p.a), 1); people.delete(id); }
      if (!on) return;
      for (const p of [{ id: 1, rack: 0, slot: 0, kind: kinds[0] }, { id: 2, rack: 1, slot: 2, kind: kinds[1] }]) { personArrive(p, 0.01); const a = people.get(p.id).a; const at = spotOf(p); a.place(at.x, at.z, at.face + turn, "kneel"); } // (turn: a quarter turn shows the bow from the side)
    },
    /** Wind: streaks blowing across one row of a rack (the draft from the door). */
    gust: (rack, row) => {
      const rg = rackGroups[rack], y = LAYOUT.rowY[row] + 2, z = LAYOUT.rowZ[row];
      for (let i = 0; i < 9; i++) {
        const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#eef6ff", transparent: true, opacity: 0, depthWrite: false }));
        m.scale.set(3 + Math.random() * 3, 0.14, 0.14);
        m.position.set(-11 - Math.random() * 6, y + (Math.random() - 0.5) * 2.4, z + (Math.random() - 0.5) * 2.5); // in the rack's frame
        rg.add(m); winds.push({ m, life: 0, speed: 26 + Math.random() * 12, delay: i * 0.05 });
      }
    },
    door: (open) => { doorTarget = open ? 1 : 0; },
    hasModels: () => Object.keys(models),
    bigSpot: () => ({ x: BIG.x, y: BYZ ? 7 : 8, z: BIG.z }),
    /** Where things are on the screen, for the pointing hand: a candle, the big candle, the sanctuary lamp, the priest or the server. */
    candleScreen: (id) => { const v = candleWorld(id); return screenOf(v.x, v.y + 1.2, v.z); },
    bigScreen: () => screenOf(BIG.x, BYZ ? 6 : 7, BIG.z),
    lampScreen: () => screenOf(L.x, L.y, L.z),
    helperScreen: (who) => { const a = helpers[who]; return a ? screenOf(a.g.position.x, 6, a.g.position.z) : null; },
    dispose: () => { R.dispose(); R.forceContextLoss?.(); },
  };
}
