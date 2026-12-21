// The monastery gate on screen for Monastery Porter (three.js r128, global THREE from vendor/three-r128.min.js): a stone
// wall with a gate and a wooden door, the path outside where visitors line up, the courtyard and the chapel inside, seen
// from above and behind you (you're the porter, standing just inside). It draws what porter.js says. His MagicaVoxel
// models come from angelio.org (/api/art) the way Mass Usher's do: his people for the visitors (his boy and girl stand in
// for the ones not made yet), a robe painted on for the monk and the porter, a goat of boxes until he makes one.
import { readVox, toScene } from "./vox.js";
import { randomLook, recolor } from "./looks.js";
import { ANIMALS, VISITORS } from "./visitors.js";
import { variantsOf, buildAnimalGroup, VOX_SCALE } from "./animals.js";
import { stepAgents, turnToward } from "./kit/steer.js";
import { CARRY_SLUGS, carryVoxels, carrySpot, carrySide } from "./carry.js";
import { createWalker, tagWalk, showWalk } from "./kit/walk.js";
import { buildYard } from "./yard.js";

const ART = typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

// Where things stand (1 unit = one voxel; his people are 8 tall). The gate is at z = 0, outside is -z, you look toward -z.
export const DOOR = { x: 0, z: -16 };       // where the visitor at the door stands (outside the gate: a step further out than it was (-10, Dec 2026) so the high camera sees the whole of them, not just a head over the lintel)
const SPAWN_Z = -75;                        // far down the path, off the top of the screen
const SEND_X = 8.6;                         // people sent away step off the path to here first (the yard keeps this line clear: yard-kit.js), then wander off to the side
const LEAVE_X = 4.2;                        // the right-hand side of the path: people sent away walk down it, past the line
const spotInLine = (i) => ({ x: -1.8 + (((i * 7) % 3) - 1) * 0.6, z: DOOR.z - 7 * (i + 1) }); // the left of the path, one behind the other
const PORTER_AT = { x: -8, z: 6 };
const CLOSE_AT = { x: 5, z: 3 };            // the close view (a kid tapping a porter to see who it is): he stands in front of the door
const CHAPEL_DOOR = { x: 11.5, z: 17 };
const KINDS = ["man", "woman", "grandfather", "grandmother", "child", "child-girl"];
const GIRLISH = new Set(["woman", "grandmother", "child-girl"]);
const SIZE = { man: 1.12, woman: 1.1, grandfather: 1.08, grandmother: 1.06, child: 0.95, "child-girl": 0.95 };
const ROBES = { monk: "#5a4030" };
// models many people wear (a visitor id can share one's name: Brother Francis is "monk")
export const SHARED_MODELS = ["monk", "nun", "abbot", "mother", "man-beard", "porter"];

/** Porter models with a flame in their hand: its voxel colors (Brother André's lamp, Sister Portress's candle) are drawn bright, with a soft glow. */
const FLAMES = { "porter-andre": ["#ffd27a", "#ffe9a8"], "porter-sister": ["#ffb838", "#ffe169"] };

/** Every model the game asks for (whichever exist are used; his boy and girl stand in for the rest). */
export const MODELS = ["porter-idle", "porter-walk", ...["brother", "andre", "old", "dog", "sister", "bell", "respected", "novice", "cat"].flatMap((k) => [`porter-${k}-idle`, `porter-${k}-walk`]), /* the porters you play as (porters.js `model`): they were never loaded before Dec 18, 2026 */ "monk-idle", "monk-walk", "nun-idle", "nun-walk", ...ANIMALS.flatMap((a) => [`${a}-idle`, `${a}-walk`]),
  ...["man-beard", ...KINDS].flatMap((k) => [`${k}-walk`, `${k}-idle`]),
  ...VISITORS.filter((v) => !ANIMALS.includes(v.kind)).flatMap((v) => [`${v.id}-idle`, `${v.id}-walk`, `visitor-${v.id}-idle`, `visitor-${v.id}-walk`]), // (any visitor can have a character of their own: bishop-walk…)
  ...CARRY_SLUGS]; // what people carry (carry.js): his upload wins

/** Slugs and prop category for special visitors (`pizza`, `clown`, `repair`, `heater`). */
export function specialVisitorSpec(def) {
  if (def === "heater" || def === "repair") return { extra: def === "heater" ? ["heater", "repair"] : ["repair"], prop: "repair" };
  if (def === "pizza" || def === "clown") return { extra: [def], prop: def };
  return { extra: [def, `visitor-${def}`], prop: null }; // `visitor-<id>`: the ones made for this game (tools/char-variation.py)
}

/** Which of his models a visitor wears, first choice first (then their kind's own). A sister's house is a convent
 * (house.js): its robed brothers are nuns, and the visitor from the other house is an abbot. Only Mother Abbess keeps
 * her own character there: Brother Francis's visitor id is "monk", which is also the monk model's name, so at a convent
 * "Sister Frances" once came out as a monk (his phone check, Dec 18), and the abbot never wears Mother Abbess's model.
 * `beard`: a man may wear the bearded man. */
export function visitorModels(v, beard = false) {
  const asNun = !!v.habit || (v.def === "mother" && v.kind === "grandmother"), asAbbot = v.def === "abbot" || (v.def === "mother" && !asNun);
  const extra = asNun ? (v.def === "mother" ? ["mother", "nun"] : ["nun"])
    : asAbbot ? ["abbot", "monk"]
    : [...specialVisitorSpec(v.def).extra, ...(v.robe ? ["monk"] : []), ...(v.kind === "man" && beard ? ["man-beard"] : [])];
  return { asNun, asAbbot, extra };
}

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

// Two players (Dec 2026): two gates side by side, Blue's at the left (his porter at its left, a chapel in the middle), Red's at the right (a mirror image),
// each a complete little scene of its own (a "unit": its own people, door, and brothers) shown by one camera. Everything in a unit is placed
// in its own coordinates, exactly as when one player has the screen.
export const GATE_GAP = 16;   // each gate's middle is this far from the screen's middle
export const GATE_KEEP = 33;  // how far from the middle the camera must still show (the outer edge of each side's scenery)

export const GATE_THEMES = {
  classic: {
    day: { grass: "#7fa860", path: "#c8a878", courtyard: "#c9bda0", stone: "#b8ad94", stoneDk: "#a09578", door: "#7a4c24", iron: "#4a3018", accent: "#c9971f", roof: "#9a5a3a", chapel: "#e6dcc4", bush: "#4a8a48", bushTop: "#5a9a58" },
    night: { grass: "#34503a", path: "#6b5a45", courtyard: "#5a5a60", stone: "#7a766c", stoneDk: "#625e56", door: "#7a4c24", iron: "#4a3018", accent: "#c9971f", roof: "#9a5a3a", chapel: "#8a8070", bush: "#2a4a30", bushTop: "#2a4a30" },
  },
  cobble: {
    day: { grass: "#6d9d57", path: "#969188", courtyard: "#b9b4a8", stone: "#a8a39a", stoneDk: "#7e7970", door: "#694222", iron: "#3b3e45", accent: "#8c939e", roof: "#786e66", chapel: "#dfd9ce", bush: "#357039", bushTop: "#49874c" },
    night: { grass: "#2b4732", path: "#585652", courtyard: "#52545c", stone: "#6e6c68", stoneDk: "#51504c", door: "#5c3b1f", iron: "#34373e", accent: "#7b8491", roof: "#5b5550", chapel: "#848078", bush: "#214228", bushTop: "#2b5233" },
  },
  rose: {
    day: { grass: "#79aa5e", path: "#d2b58e", courtyard: "#d4c3aa", stone: "#c8bca6", stoneDk: "#a89882", door: "#6e3f28", iron: "#403128", accent: "#d83b5c", roof: "#9e4d46", chapel: "#efe3d0", bush: "#3c7d47", bushTop: "#4d9158" },
    night: { grass: "#314e38", path: "#6e5c4c", courtyard: "#5f5954", stone: "#7f796f", stoneDk: "#635c54", door: "#5e3622", iron: "#352822", accent: "#b8324f", roof: "#6e3c38", chapel: "#8c8276", bush: "#274a30", bushTop: "#2e5938" },
  },
  lanterns: {
    day: { grass: "#6a9558", path: "#5f646e", courtyard: "#9da2ab", stone: "#999a9e", stoneDk: "#6f727a", door: "#422a1b", iron: "#242730", accent: "#e8a838", roof: "#5c4d48", chapel: "#d6d1c9", bush: "#3b6e44", bushTop: "#4a8053" },
    night: { grass: "#284032", path: "#3f444d", courtyard: "#4b4f58", stone: "#676a72", stoneDk: "#4a4d54", door: "#3c2618", iron: "#1d2028", accent: "#e0a235", roof: "#483d3a", chapel: "#7e7c78", bush: "#213f29", bushTop: "#284a31" },
  },
  sunflower: {
    day: { grass: "#8ab155", path: "#d4a862", courtyard: "#d4be8a", stone: "#d6a45c", stoneDk: "#b37c3b", door: "#9a3326", iron: "#522518", accent: "#f2b729", roof: "#b84e2b", chapel: "#f1dfc0", bush: "#578c3d", bushTop: "#6ca14e" },
    night: { grass: "#3a4f2d", path: "#6e5a3b", courtyard: "#625845", stone: "#876b44", stoneDk: "#6c5231", door: "#6e261d", iron: "#3b1c14", accent: "#c99622", roof: "#753622", chapel: "#90826c", bush: "#2c4926", bushTop: "#34562d" },
  },
  belfry: {
    day: { grass: "#78a35d", path: "#c4b292", courtyard: "#c8bfaa", stone: "#d4cbb8", stoneDk: "#9c563c", door: "#6e4220", iron: "#3e2a18", accent: "#d8a238", roof: "#9c4b34", chapel: "#ece2ce", bush: "#478544", bushTop: "#599855" },
    night: { grass: "#314d36", path: "#685c4b", courtyard: "#5b5852", stone: "#827c70", stoneDk: "#653b2c", door: "#5c371c", iron: "#302014", accent: "#c6922e", roof: "#6c392b", chapel: "#8b8376", bush: "#27472c", bushTop: "#305436" },
  },
  roman: {
    day: { grass: "#75a15a", path: "#e3dccb", courtyard: "#dfd8c6", stone: "#efe9dc", stoneDk: "#c9bea6", door: "#9c6d2c", iron: "#5c4119", accent: "#c89d3c", roof: "#b5593b", chapel: "#f4efe3", bush: "#345d31", bushTop: "#3f6d3b" },
    night: { grass: "#2f4933", path: "#787368", courtyard: "#6b685f", stone: "#8c877c", stoneDk: "#706a5f", door: "#6e4d20", iron: "#3d2b12", accent: "#b68b32", roof: "#783f2d", chapel: "#918c82", bush: "#223b23", bushTop: "#284529" },
  },
  byzantine: {
    day: { grass: "#84a357", path: "#d9b679", courtyard: "#d4be96", stone: "#d9a76a", stoneDk: "#98432f", door: "#7d2129", iron: "#4b161b", accent: "#ebb938", roof: "#a83c32", chapel: "#ebd5ad", bush: "#4b8344", bushTop: "#5b9352" },
    night: { grass: "#354b2f", path: "#6f5d42", courtyard: "#625849", stone: "#866a48", stoneDk: "#622e23", door: "#5c1a20", iron: "#351115", accent: "#d1a32e", roof: "#702c26", chapel: "#8d7e66", bush: "#2a472b", bushTop: "#325433" },
  },
  winter: {
    day: { grass: "#a3b4c7", path: "#7e8a9a", courtyard: "#9aa8ba", stone: "#8d939c", stoneDk: "#e6eef7", door: "#694122", iron: "#382a20", accent: "#c8262f", roof: "#e6eef7", chapel: "#8a7a68", bush: "#26573b", bushTop: "#e6eef7" },
    night: { grass: "#586c86", path: "#4c5666", courtyard: "#54647a", stone: "#6a727f", stoneDk: "#93a2b6", door: "#56351c", iron: "#2b2019", accent: "#b0242c", roof: "#8d9cb0", chapel: "#6a5e52", bush: "#1c3e2c", bushTop: "#93a2b6" },
  },
  feast: {
    day: { grass: "#82b058", path: "#d4b37f", courtyard: "#d4c39e", stone: "#c9bba0", stoneDk: "#a89674", door: "#7a4921", iron: "#4a2c12", accent: "#ebb938", roof: "#b83c32", chapel: "#f2e5cb", bush: "#488f46", bushTop: "#5da65b" },
    night: { grass: "#334f34", path: "#6d5c45", courtyard: "#605a4d", stone: "#7f7768", stoneDk: "#665c4a", door: "#613a1b", iron: "#3a2210", accent: "#d4a62e", roof: "#7d2d27", chapel: "#8c8374", bush: "#284b2c", bushTop: "#315936" },
  },
};

// The newer styles give their daytime colors and get the night's by darkening them toward blue (the lights come from yard-new.js).
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const withNight = (day0, dark = "#1c2a4a") => { const day = { ...day0 }; for (const k of ["grass", "path", "courtyard", "stone", "chapel"]) day[k] = mix(day0[k], "#000000", 0.14); return {  day, night: Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mix(v, dark, ["door", "iron", "accent"].includes(k) ? 0.2 : k === "grass" ? 0.62 : 0.5)])) }; };
for (const id of ["classic", "cobble", "rose", "lanterns", "sunflower", "belfry", "roman", "byzantine", "feast"]) { const d = GATE_THEMES[id].day; d.courtyard = mix(d.courtyard, "#000000", 0.13); d.chapel = mix(d.chapel, "#000000", 0.07); } // (light floors burn out in the sun: a little darker so the well and chapel show)
Object.assign(GATE_THEMES, {
  pond: withNight({ grass: "#7db35e", path: "#cdb084", courtyard: "#d4c8a8", stone: "#b9ae96", stoneDk: "#8f8672", door: "#6a4a2a", iron: "#3a2c1c", accent: "#4a9bd0", roof: "#8a5a3a", chapel: "#eadfc6", bush: "#3f8a48", bushTop: "#5aa65a" }),
  easter: withNight({ grass: "#8ed46c", path: "#ecd9ae", courtyard: "#f2e9d0", stone: "#f0e8d6", stoneDk: "#d6c9ac", door: "#8a5aa0", iron: "#6a5a78", accent: "#f4a6c0", roof: "#a8c8f0", chapel: "#fff8ec", bush: "#5cb86a", bushTop: "#7ed08a" }),
  harvest: withNight({ grass: "#a9a14a", path: "#cfa56a", courtyard: "#dcc79c", stone: "#c6a67a", stoneDk: "#9a7648", door: "#6a3a1a", iron: "#3a2414", accent: "#d9741a", roof: "#a8501e", chapel: "#f0ddb8", bush: "#b8561e", bushTop: "#dd8a24" }),
  vineyard: withNight({ grass: "#8fb054", path: "#d2b684", courtyard: "#dccaa0", stone: "#d4c19a", stoneDk: "#a8946a", door: "#5a3a22", iron: "#3a2a1c", accent: "#7a2f8a", roof: "#b5593b", chapel: "#f3e6c6", bush: "#5b8a3a", bushTop: "#7aa84a" }),
  rainbow: withNight({ grass: "#6fd06a", path: "#d8c49e", courtyard: "#c8d2d6", stone: "#bcc5cc", stoneDk: "#8a98a6", door: "#5a5a9a", iron: "#3a3a50", accent: "#7a5ae8", roof: "#7a8ab8", chapel: "#eef2f4", bush: "#3fa65a", bushTop: "#5ac078" }),
  seaside: withNight({ grass: "#e8d6a0", path: "#bf9a68", courtyard: "#ecdfbc", stone: "#ddd0b0", stoneDk: "#a89c80", door: "#2e7aa8", iron: "#34495a", accent: "#2e8fc8", roof: "#3a76a8", chapel: "#f6f1e6", bush: "#4aa07a", bushTop: "#6ab898" }),
  desert: withNight({ grass: "#dcb878", path: "#c98a5a", courtyard: "#e6cd9e", stone: "#d9a878", stoneDk: "#aa7448", door: "#2a9a9a", iron: "#4a3020", accent: "#2aa6a0", roof: "#b5593b", chapel: "#ebc9a0", bush: "#8a9a5a", bushTop: "#a6b26c" }, "#2a2050"),
  mountain: withNight({ grass: "#6e9c5a", path: "#a39a8a", courtyard: "#b3ad9f", stone: "#a09b92", stoneDk: "#76716a", door: "#5a3a22", iron: "#2e2e34", accent: "#d6a02a", roof: "#6a4a3a", chapel: "#bba68a", bush: "#2f6b4a", bushTop: "#3f8a5a" }),
  christmas: withNight({ grass: "#a8c2a6", path: "#a8845a", courtyard: "#bdb7aa", stone: "#98a0aa", stoneDk: "#e8f0f8", door: "#8a2a2a", iron: "#2e2420", accent: "#c8262f", roof: "#2e6a44", chapel: "#e8dcc4", bush: "#1f5a3a", bushTop: "#e8f0f8" }),
  castle: withNight({ grass: "#68ac56", path: "#b9ad94", courtyard: "#b7b2a6", stone: "#a8a39a", stoneDk: "#7e7a72", door: "#5a3a22", iron: "#34373e", accent: "#f0c246", roof: "#2e5fa8", chapel: "#cfc9bd", bush: "#3f7a3f", bushTop: "#4f8f4f" }),
});

/**
 * A close view of one person standing at `at` ({ x, z }, facing the camera, `h` tall): where the camera goes and what it looks at, so
 * the whole person (and `w` of room across) fills the picture whatever its shape. The game's own camera looks steeply down from far
 * away; this is the picture shown when a kid taps a porter to see who it is.
 */
export function closeShot(at, aspect = 1, { h = 15, w = 16, fov = 40, lift = 0.2 } = {}) {
  const half = Math.tan((fov * Math.PI) / 360), dist = Math.max(h / 2 / half, w / 2 / (half * Math.max(0.3, aspect))) * 1.08;
  const look = { x: at.x, y: h * 0.4, z: at.z };
  return { look, pos: { x: look.x + dist * 0.08, y: look.y + dist * lift, z: look.z + dist * Math.sqrt(Math.max(0, 1 - lift * lift)) }, dist };
}
export function createGate(canvas, { models = {}, night = false, porter: who = { id: "porter", robe: "#2b2830", model: "porter" }, two = false, porters = {}, tints = {}, gateStyle = "classic", closeUp = false } = {}) {
  const theme = GATE_THEMES[gateStyle] ?? GATE_THEMES.classic;
  const pal0 = night ? theme.night : theme.day;
  const THREE = window.THREE;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(pal0.grass);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 900);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = new Map();
  const mat = (hex) => { if (!mats.has(hex)) mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return mats.get(hex); };
  const basicMat = (hex) => { const k = "basic:" + hex; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return mats.get(k); };
  let cur = scene; // (the unit being built: where a block goes unless it is given a parent)
  const block = (w, h, d, x, y, z, m, parent = cur) => { const o = new THREE.Mesh(box, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  let time = 0, disposed = false;

  // a soft warm glow (a sprite that always faces the camera), for the lanterns
  let haloTex = null;
  const haloMat = () => {
    if (!haloTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,150,1)"); gr.addColorStop(0.35, "rgba(255,170,60,.55)"); gr.addColorStop(1, "rgba(255,140,40,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); haloTex = new THREE.CanvasTexture(c);
    }
    return new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  };
  // the same glow in red: the door's alarm (someone let in who doesn't belong)
  let redTex = null;
  const redHaloMat = () => {
    if (!redTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,120,110,1)"); gr.addColorStop(0.4, "rgba(224,69,63,.6)"); gr.addColorStop(1, "rgba(224,69,63,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); redTex = new THREE.CanvasTexture(c);
    }
    return new THREE.SpriteMaterial({ map: redTex, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }); // normal blending: additive red turns white on the pale ground
  };

  // ── light and the world (stand-ins until his own pieces) ──
  scene.add(new THREE.HemisphereLight(night ? "#8fa0d0" : "#fff4e0", night ? "#1a1a2a" : "#6a5a3a", night ? 0.85 : 0.95));
  const sun = new THREE.DirectionalLight(night ? "#9fb0e0" : "#ffe6c0", night ? 0.4 : 0.5); sun.position.set(-30, 60, 30); scene.add(sun);
  // ── camera: the gate, the path and the chapel fit between the top bar and the bubble ──
  const KEEP = two ? [[-GATE_KEEP, 0, 26], [GATE_KEEP, 0, 26], [-GATE_KEEP, 0, -52], [GATE_KEEP, 0, -52], [0, 17, -4]] : [[-24, 0, 26], [24, 0, 26], [-24, 0, -52], [24, 0, -52], [0, 17, -4]];
  let pad = { top: 60, bottom: 80 };
  function resize(newPad) {
    if (newPad) pad = newPad;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; // hidden or zero-size canvas: skip, never a NaN aspect
    R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset();
    if (closeUp) { // the porter, close: the camera in front of him, at his height (the preview when a kid taps a porter)
      const sh = closeShot({ x: CLOSE_AT.x + (who.dog ? 2.5 : 0), z: CLOSE_AT.z }, w / h, { h: 14.5, w: who.dog ? 20 : 11, lift: 0.25 });
      cam.position.set(sh.pos.x, sh.pos.y, sh.pos.z); cam.lookAt(sh.look.x, sh.look.y, sh.look.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return;
    }
    const top = 1 - (2 * pad.top) / h, bottom = -1 + (2 * pad.bottom) / h, look = new THREE.Vector3(0, 0, -8), v = new THREE.Vector3();
    for (let d = 20; d < 300; d += 1) {
      cam.position.set(0, d * 0.95, 12 + d * 0.32); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      let ok = true, lo = Infinity, hi = -Infinity;
      for (const p of KEEP) {
        if (v.set(...p).applyMatrix4(cam.matrixWorldInverse).z > -1) { ok = false; break; } // behind the camera: can't be the one
        v.set(...p).project(cam); if (Math.abs(v.x) > 0.97) ok = false; lo = Math.min(lo, v.y); hi = Math.max(hi, v.y);
      }
      const shift = (top + bottom) / 2 - (hi + lo) / 2;
      if (ok && hi - lo <= top - bottom) { cam.setViewOffset(w, h, 0, (shift * h) / 2, w, h); cam.updateProjectionMatrix(); return; }
    }
  }
  resize();

  function makeUnit(who, ox, mirror, tint) {
    const prev = cur, scene = new THREE.Group(); // (this unit's own world; a mirror image on the right-hand side)
    scene.position.x = ox; if (mirror) scene.scale.x = -1; outer.add(scene); scene.updateMatrixWorld(true); cur = scene;
  const pal = pal0;
  block(900, 0.5, 400, 0, -0.5, -200, mat(pal.grass));                             // grass outside (far past the edges of the screen)
  block(11, 0.1, 300, 0, 0, -150, mat(pal.path));                                   // the path
  block(900, 0.5, 400, 0, -0.5, 200, mat(pal.courtyard));                           // the courtyard (flagstones)
  const STONE = pal.stone, STONE_DK = pal.stoneDk;
  for (const sx of [-1, 1]) { block(390, 6, 3, sx * 205, 0, 0, mat(STONE)); block(390, 1, 3.6, sx * 205, 6, 0, mat(STONE_DK)); } // the wall, both sides of the gate (from the gateposts to x = ±400: far past any screen edge)
  for (const sx of [-1, 1]) block(4.4, 12, 4.4, sx * 8, 0, 0, mat(STONE));            // the two gateposts
  block(21, 2.6, 4.4, 0, 9.4, 0, mat(STONE)); block(21, 1, 5, 0, 12, 0, mat(STONE_DK)); // the lintel over the door
  if (gateStyle !== "belfry" && gateStyle !== "byzantine" && gateStyle !== "christmas") { // (Christmas has a star there: yard-new.js)
    block(1, 5, 1, 0, 13, 0, mat(pal.accent)); block(4, 1, 1, 0, 16, 0, mat(pal.accent)); // a cross on top
  }
  // the door: two leaves hinged on the gateposts, swinging inward (toward you) when it opens
  const doorWood = new THREE.MeshLambertMaterial({ color: pal.door }), WOOD = new THREE.Color(pal.door), ALARM_RED = new THREE.Color("#e0453f");
  const leaves = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(s * 6, 0, 0); scene.add(pivot);
    block(6, 9.4, 0.9, -s * 3, 0, 0, doorWood, pivot);
    block(5, 0.6, 1.1, -s * 3, 2, 0, mat(pal.iron), pivot); block(5, 0.6, 1.1, -s * 3, 6.6, 0, mat(pal.iron), pivot); // iron bands
    block(0.7, 1.4, 1.2, -s * 0.8, 4.2, 0, mat(pal.accent), pivot);                                                    // a handle
    return { pivot, s };
  });
  const alarmGlow = new THREE.Sprite(redHaloMat()); alarmGlow.position.set(0, 5, 2); alarmGlow.scale.set(26, 20, 1); alarmGlow.renderOrder = 5; scene.add(alarmGlow);
  // invisible hit-box over the gatehouse & doorstep so tapping the gate welcomes the visitor
  const gateHit = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  gateHit.scale.set(22, 16, 18); gateHit.position.set(0, 7, -3); scene.add(gateHit); scene.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const isGate = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, cam);
    return raycaster.intersectObject(gateHit, false).length > 0;
  };
  let doorTarget = 0, doorOpen = 0, alarmUntil = 0, alarmLevel = 0;
  // lanterns on the gateposts
  const lanterns = [];
  for (const sx of [-1, 1]) {
    block(1.8, 2, 1.8, sx * 8, 13, 0, mat("#2a2a2a"));
    const flame = block(1.1, 1.2, 1.1, sx * 8, 13.4, 0, new THREE.MeshBasicMaterial({ color: "#ffd27a" }));
    const halo = new THREE.Sprite(haloMat()); halo.position.set(sx * 8, 14.4, 0); halo.scale.set(night ? 9 : 5, night ? 9 : 5, 1); scene.add(halo);
    if (night) { const l = new THREE.PointLight("#ffcf86", 1.3, 70, 1.3); l.position.set(sx * 8, 15, -4); scene.add(l); }
    lanterns.push({ flame, halo });
  }
  // inside and outside: the well, the bushes, the chapel (where welcomed visitors go), the trees, the small living things (yard.js)
  const yard = buildYard({ THREE, group: scene, style: gateStyle, pal, night, two, mat, basicMat, box });

  // ── Earnable Gatehouse & Path 3D decorations ──
  const extraHalos = [];
  let bellPivot = null;
  const pine = (x, z, snowy = false) => {
    block(1.3, 3.2, 1.3, x, 0, z, mat("#5a3b22"));
    block(4.8, 3.2, 4.8, x, 3, z, mat(pal.bush));
    block(3.4, 3.0, 3.4, x, 6, z, mat(pal.bush));
    block(1.9, 2.5, 1.9, x, 8.8, z, mat(pal.bush));
    if (snowy) {
      block(4.9, 0.65, 4.9, x, 5.7, z, mat(pal.bushTop));
      block(3.5, 0.65, 3.5, x, 8.5, z, mat(pal.bushTop));
      block(2.0, 0.65, 2.0, x, 11.0, z, mat(pal.bushTop));
    }
  };
  if (gateStyle === "cobble") {
    for (let z = -5; z >= -68; z -= 4) {
      const alt = Math.abs(z / 4) % 2;
      block(3.4, 0.16, 2.8, alt ? -2.4 : 2.4, 0.08, z, mat("#78736a"));
      block(3.2, 0.16, 2.8, alt ? 2.2 : -2.2, 0.08, z - 1.5, mat("#aba59a"));
    }
    for (const sx of [-1, 1]) {
      block(2.0, 2.6, 56, sx * 6.8, 0, -35, mat(pal.bush));
      block(1.6, 0.7, 56, sx * 6.8, 2.6, -35, mat(pal.bushTop));
      for (const z of [-8, -22, -36, -50, -63]) {
        block(2.6, 3.4, 2.6, sx * 6.8, 0, z, mat(STONE));
        block(3.0, 0.7, 3.0, sx * 6.8, 3.4, z, mat(STONE_DK));
      }
      block(5.4, 0.9, 5.4, sx * 8, 12, 0, mat(STONE_DK));
    }
  } else if (gateStyle === "rose") {
    for (const sx of [-1, 1]) {
      block(1.2, 10, 4.9, sx * 5.9, 0.5, 0, mat(pal.bush)); // climbing ivy on inner gateposts
      for (const ry of [2.5, 5.2, 8.0, 10.6]) {
        block(1.0, 1.0, 1.0, sx * 6.1, ry, -2.5, mat("#d83b5c"));
        block(0.8, 0.8, 0.8, sx * 7.6, ry + 0.6, -2.5, mat("#f08da2"));
      }
      for (const z of [-12, -26, -40, -54]) {
        block(2.8, 1.3, 4.6, sx * 7.2, 0, z, mat(STONE_DK));
        block(2.4, 1.6, 4.0, sx * 7.2, 1.3, z, mat(pal.bushTop));
        block(0.8, 0.8, 0.8, sx * 6.7, 2.8, z - 0.9, mat("#d83b5c"));
        block(0.8, 0.8, 0.8, sx * 7.5, 2.8, z + 0.9, mat("#f4c6cf"));
      }
      block(1.0, 0.2, 66, sx * 5.5, 0.08, -34, mat("#9e4d46")); // brick path border
    }
    for (let x = -6; x <= 6; x += 2.4) {
      block(1.8, 1.1, 5.2, x, 11.4, 0, mat(pal.bushTop));
      block(0.9, 0.9, 0.9, x, 11.8, -2.7, mat(Math.abs(x) < 1 ? "#f4c6cf" : "#d83b5c"));
    }
    block(0.5, 2.6, 2.6, 10.8, 8.8, 17, mat("#d83b5c")); // chapel rose medallion
  } else if (gateStyle === "lanterns") {
    for (const sx of [-1, 1]) {
      for (const z of [-12, -26, -40, -54]) {
        block(1.3, 0.8, 1.3, sx * 7.2, 0, z, mat(STONE_DK));
        block(0.65, 6.4, 0.65, sx * 7.2, 0.8, z, mat(pal.iron));
        block(1.5, 1.8, 1.5, sx * 7.2, 7.2, z, mat(pal.iron));
        block(1.0, 1.2, 1.0, sx * 7.2, 7.45, z, basicMat("#ffd27a"));
        block(1.9, 0.5, 1.9, sx * 7.2, 9.0, z, mat(pal.iron));
        const h = new THREE.Sprite(haloMat()); h.position.set(sx * 7.2, 8.0, z); h.scale.set(night ? 7 : 4.2, night ? 7 : 4.2, 1); scene.add(h);
        extraHalos.push(h);
      }
      block(0.8, 0.16, 66, sx * 5.2, 0.08, -34, mat(pal.iron));
    }
    for (let z = -6; z >= -64; z -= 5) block(6.8, 0.15, 3.0, 0, 0.08, z, mat("#414650"));
    block(0.8, 1.5, 0.8, 0, 8.2, -2.1, mat(pal.iron)); // arch lantern over gate
    block(1.1, 1.0, 1.1, 0, 8.4, -2.1, basicMat("#ffd27a"));
  } else if (gateStyle === "sunflower") {
    block(15, 2.2, 4.8, 0, 13, 0, mat(pal.roof)); // warm pitched gable over lintel
    block(9, 1.6, 4.4, 0, 15.2, 0, mat(pal.roof));
    for (const sx of [-1, 1]) {
      for (const z of [-11, -23, -35, -47, -59]) {
        block(0.55, 4.8, 0.55, sx * 7.4, 0, z, mat("#4e7c33")); // tall sunflower stalk
        block(2.0, 2.0, 0.65, sx * 7.4, 4.4, z, mat("#f2b729")); // golden petals
        block(1.0, 1.0, 0.85, sx * 7.4, 4.9, z, mat("#4e2c14")); // dark center
      }
      for (const z of [-17, -41]) {
        block(1.8, 3.0, 1.8, sx * 7.8, 0, z, mat("#d8a848")); // golden wheat sheaf
        block(2.1, 0.45, 2.1, sx * 7.8, 1.4, z, mat(pal.roof));
      }
      block(2.2, 2.6, 2.2, sx * 13, 0, 3.2, mat("#87532a")); // harvest barrel by courtyard wall
      block(2.35, 0.35, 2.35, sx * 13, 1.8, 3.2, mat("#3f4148"));
    }
  } else if (gateStyle === "belfry") {
    for (const sx of [-1, 1]) {
      for (const qy of [1, 4, 7, 10]) block(4.7, 1.6, 4.7, sx * 8, qy, 0, mat(STONE_DK)); // brick quoins on gateposts
      block(1.6, 5.2, 2.6, sx * 3.1, 13, 0, mat(STONE));
      block(2.0, 0.7, 3.0, sx * 3.1, 18.2, 0, mat(STONE_DK));
    }
    block(9.2, 1.4, 3.0, 0, 18.9, 0, mat(STONE_DK)); // belfry cap
    block(0.8, 3.0, 0.8, 0, 20.3, 0, mat(pal.accent)); block(2.6, 0.7, 0.7, 0, 22.0, 0, mat(pal.accent));
    bellPivot = new THREE.Group(); bellPivot.position.set(0, 18.4, 0); scene.add(bellPivot);
    block(0.45, 1.2, 0.45, 0, -1.2, 0, mat("#5a3b22"), bellPivot);
    block(2.1, 2.0, 2.1, 0, -3.1, 0, mat(pal.accent), bellPivot);
    block(2.7, 0.7, 2.7, 0, -3.5, 0, mat(pal.accent), bellPivot);
    block(0.6, 0.6, 0.6, 0, -3.9, 0, mat(pal.iron), bellPivot);
    for (let z = -6; z >= -64; z -= 6) block(5.0, 0.14, 2.4, 0, 0.08, z, mat("#dfd6c3"));
  } else if (gateStyle === "roman") {
    block(22.4, 1.5, 5.6, 0, 13, 0, mat(pal.roof)); // terracotta barrel-tile cornice
    for (const sx of [-1, 1]) {
      block(3.2, 1.0, 3.2, sx * 5.6, 0, -2.5, mat(STONE_DK)); // marble column base
      block(2.1, 9.2, 2.1, sx * 5.6, 1.0, -2.5, mat(STONE)); // fluted cream marble shaft
      block(3.2, 1.1, 3.2, sx * 5.6, 10.2, -2.5, mat(STONE_DK)); // capital
      block(1.3, 0.16, 66, sx * 4.8, 0.08, -34, mat(STONE_DK)); // travertine trim
      for (const z of [-14, -28, -42, -56]) pine(sx * 8.4, z, false); // Mediterranean cypresses
    }
    for (let z = -5; z >= -66; z -= 5) block(6.4, 0.16, 2.2, 0, 0.08, z, mat(STONE));
  } else if (gateStyle === "byzantine") {
    for (const sx of [-1, 1]) {
      for (const by of [2, 5.5, 9]) block(4.65, 1.1, 4.65, sx * 8, by, 0, mat(STONE_DK)); // terracotta bands
      for (const bx of [14, 22, 30]) {
        block(6, 1.0, 3.2, sx * bx, 2.0, 0, mat(STONE_DK));
        block(6, 1.0, 3.2, sx * bx, 4.2, 0, mat(STONE_DK));
      }
      block(1.3, 0.16, 66, sx * 5.2, 0.08, -34, mat(STONE_DK)); // crimson mosaic edge
      block(0.6, 0.18, 66, sx * 4.3, 0.09, -34, mat(pal.accent)); // gold mosaic strip
    }
    block(11, 2.0, 4.8, 0, 13, 0, mat(STONE_DK)); // drum
    block(8.4, 2.4, 4.4, 0, 15, 0, mat(pal.accent)); // golden Byzantine dome
    block(5.2, 1.8, 3.6, 0, 17.4, 0, mat(pal.accent));
    block(0.8, 4.0, 0.8, 0, 19.2, 0, mat(pal.accent));
    block(2.6, 0.65, 0.65, 0, 21.8, 0, mat(pal.accent));
    block(1.8, 0.55, 0.55, 0, 20.6, 0, mat(pal.accent));
  } else if (gateStyle === "winter") {
    block(390, 0.55, 3.9, -205, 6.9, 0, mat(STONE_DK)); // snow atop left/right walls
    block(390, 0.55, 3.9, 205, 6.9, 0, mat(STONE_DK));
    block(21.6, 0.65, 5.4, 0, 13, 0, mat(STONE_DK)); // snow cap on lintel
    block(13.6, 0.65, 17.6, 17, 15, 17, mat(STONE_DK)); // snow cap on chapel roof
    for (const sx of [-1, 1]) {
      for (const z of [-13, -27, -41, -55]) pine(sx * 8.3, z, true);
      block(1.1, 0.14, 66, sx * 5.3, 0.07, -34, mat(STONE_DK)); // snow bank along cleared path
    }
    // Evergreen holly wreath & red bow centered above gate
    block(3.4, 3.4, 0.9, 0, 9.6, -2.5, mat("#215734"));
    block(1.5, 1.5, 1.0, 0, 10.6, -2.5, mat(STONE));
    block(1.5, 0.8, 1.0, 0, 8.7, -2.6, mat(pal.accent));
  } else if (gateStyle === "feast") {
    block(4.8, 0.16, 68, 0, 0.09, -35, mat("#c8262f")); // ceremonial crimson carpet runner
    for (const sx of [-1, 1]) block(0.55, 0.18, 68, sx * 2.5, 0.1, -35, mat(pal.accent)); // gold carpet trim
    for (const sx of [-1, 1]) {
      block(2.2, 6.6, 0.5, sx * 8, 4.0, -2.5, mat(sx < 0 ? "#c8262f" : "#2e5fa8")); // front gate banners (safe in 2p!)
      block(2.2, 1.2, 0.6, sx * 8, 9.6, -2.5, mat(pal.accent));
      block(2.6, 1.6, 2.6, sx * 7.2, 0, -4.5, mat(pal.accent)); // golden flower urns
      block(2.0, 1.4, 2.0, sx * 7.2, 1.6, -4.5, mat("#d83b5c"));
      for (const z of [-15, -30, -45, -60]) {
        block(0.55, 7.2, 0.55, sx * 7.6, 0, z, mat("#6b4622")); // festival pole
        block(1.4, 2.6, 0.4, sx * 7.0, 4.6, z, mat(Math.abs(z) % 30 === 0 ? "#2e5fa8" : "#c8262f")); // pennant
        block(0.9, 1.0, 0.9, sx * 7.6, 7.2, z, mat(pal.accent)); // finial
      }
    }
    block(16, 1.1, 0.5, 0, 11.4, -2.6, mat("#c8262f")); // festival swag over lintel
    for (let x = -6; x <= 6; x += 3) block(1.2, 1.3, 0.6, x, 10.2, -2.6, mat(Math.abs(x) % 2 === 0 ? pal.accent : "#2e5fa8"));
  }

  // ── his models, each person in their own colors ──
  const meshFor = (name, look) => {
    const m = models[name];
    if (!m) return null;
    const g = new THREE.Group();
    const all = m.vox.frames.flatMap((_, f) => toScene(m.vox, f));
    const mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2;
    const cx = all.length ? mid(0) : 0, cz = all.length ? mid(2) : 0;
    // a lamp or a candle's flame is drawn bright (unlit) and marked for a glow (see `lit` below): Brother André's lamp, Sister Portress's candle
    const flameHex = FLAMES[name.replace(/-(idle|walk)$/, "")];
    const isFlame = (c) => flameHex?.includes(String(c).toLowerCase());
    const fl = flameHex ? toScene(m.vox, 0).filter((c) => isFlame(c[3])) : [];
    if (fl.length) g.userData.flame = { x: fl.reduce((s, c) => s + c[0], 0) / fl.length - cx, y: fl.reduce((s, c) => s + c[1], 0) / fl.length, z: fl.reduce((s, c) => s + c[2], 0) / fl.length - cz };
    g.userData.frames = m.vox.frames.map((_, f) => {
      const cells = toScene(m.vox, f), bright = cells.filter((c) => isFlame(c[3])), dim = bright.length ? cells.filter((c) => !isFlame(c[3])) : cells;
      const o = new THREE.Object3D(), col = new THREE.Color();
      const fill = (list, material) => {
        const im = new THREE.InstancedMesh(box, material, list.length);
        list.forEach(([x, y, z, c], i) => { o.position.set(x - cx, y, z - cz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(recolor(c, look, null))); });
        return im;
      };
      const one = new THREE.Group(); one.add(fill(dim, new THREE.MeshLambertMaterial()));
      if (bright.length) one.add(fill(bright, new THREE.MeshBasicMaterial())); // (unlit: the flame glows in the dark too)
      one.visible = f === 0; g.add(one); return one;
    });
    g.userData.fps = m.fps;
    g.userData.slug = name;
    tagWalk(g, name, all); // its stride, so it can step by the distance walked (kit/walk.js) instead of its own fps
    return g;
  };
  const standIn = (hex) => { const g = new THREE.Group(); block(3, 5, 2, 0, 0, 0, mat(hex), g); block(2.4, 2.4, 2.2, 0, 5, 0, mat("#e9c4a0"), g); g.userData.frames = []; return g; };
  // Sculpted voxel critters shared with Diorama; cycle each species cleanly through Shalone's approved variants per stage
  const variantBags = new Map();
  const pickAnimalVariant = (kind) => {
    let bag = variantBags.get(kind);
    if (!bag || !bag.length) {
      bag = [...variantsOf(kind)];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      variantBags.set(kind, bag);
    }
    return bag.pop();
  };
  const critter = (kind, chosen = null) => buildAnimalGroup(THREE, chosen ?? pickAnimalVariant(kind), { box, mat, basicMat });
  const animate = (g, t) => { const fr = g.userData.frames; if (fr?.length > 1) { const k = Math.floor(t * g.userData.fps) % fr.length; fr.forEach((m, i) => { m.visible = i === k; }); } };

  // An actor: a person with a few poses (each the first of his models that exists), who walks and stands.
  const actors = [];
  let agentIds = 0;
  function actor(poses, look, scale = 1, hex = "#5f7f9e", fallback = null) {
    const a = { g: new THREE.Group(), poses: {}, nav: null, look, agent: { id: ++agentIds, x: 0, z: 0, r: 1.3 * scale, goal: null, speed: 14 } };
    a.agent.actor = a;
    for (const [k, names] of Object.entries(poses)) { const m = names.map((n) => meshFor(n, look)).find(Boolean); if (m) { m.userData.walkModel = k === "walk" || /-walk/.test(m.userData.slug); m.visible = false; a.poses[k] = m; a.g.add(m); } }
    for (const k of Object.keys(poses)) if (!a.poses[k]) { const st = fallback ? fallback() : standIn(hex); st.visible = false; a.poses[k] = st; a.g.add(st); }
    a.g.scale.setScalar(scale); a.agent.r = 1.3 * scale;
    a.pose = (k) => { for (const [n, m] of Object.entries(a.poses)) m.visible = n === k; a.now = k; a.shown = k; };
    a.walker = createWalker();
    a.place = (x, z, pose, turn = 0) => { a.walker.x = null; a.g.position.set(x, 0, z); a.g.rotation.y = turn; a.pose(pose); a.agent.x = x; a.agent.z = z; a.agent.goal = null; a.nav = null; };
    /** Walk to x, z (around whoever is in the way: kit/steer.js); resolves on arrival. */
    a.goTo = (x, z, speed = 14, pose = "walk", end = "idle") => new Promise((done) => {
      a.pose(pose); a.nav = { end, done }; Object.assign(a.agent, { goal: { x, z }, speed, bestDist: null, stuckT: 0, ghost: 0 });
    });
    scene.add(a.g); actors.push(a);
    return a;
  }
  /** His drawn animals are 1 voxel = 1 unit at the size the Drawings page gave him (VOX_SCALE voxels per game unit): shrink each
   * drawn pose to game size (feet stay on the ground: the model's own group scales about its origin). The box fallback is left alone. */
  const shrinkDrawn = (a, kind) => { const k = 1 / (VOX_SCALE[kind] ?? 1); for (const m of Object.values(a.poses)) if (m.userData.frames?.length) m.scale.setScalar(k); };
  const remove = (a) => { scene.remove(a.g); const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); };
  const kidOf = (kind) => (GIRLISH.has(kind) ? "child-girl" : "child");
  // (one of his own characters with an idle model but no walk yet, like the bishop, walks in that idle model rather
  // than as a stand-in who turns into him at the gate)
  const peoplePoses = (kind, extra = []) => ({
    walk: [...extra.flatMap((n) => (models[`${n}-walk`] || !models[`${n}-idle`] ? [`${n}-walk`] : [`${n}-idle`])), `${kind}-walk`, `${kidOf(kind)}-walk`],
    idle: [...extra.flatMap((n) => [`${n}-idle`, `${n}-walk`]), `${kind}-idle`, `${kind}-walk`, `${kidOf(kind)}-idle`, `${kidOf(kind)}-walk`],
  });
  const hasBeard = () => !!(models["man-beard-walk"] || models["man-beard-idle"]);
  const robed = (robe) => ({ ...randomLook(Math.random, { older: Math.random() < 0.3 }), shirt: robe, dress: robe, belt: "#e8dcc0", shoes: "#2a1a10" });

  // you: the porter, just inside the gate, watching the door
  // (the six unlockable porters, porters.js: a nun is a woman in a habit and veil of her color; the old brother has gray hair)
  const nun = !!who.nun;
  const porter = actor(peoplePoses(nun ? "woman" : who.id === "old" ? "grandfather" : "man", [who.model ?? "porter", ...(who.id === "porter" ? ["porter-brother"] : []), nun ? "nun" : "monk"]), who.look ? { ...who.look, shirt: who.robe, dress: who.robe, belt: "#e8dcc0", shoes: "#2a1a10" } : { ...robed(who.robe), hair: nun ? who.robe : who.id === "old" ? "#d8d4cc" : "#2e1d12" }, 1.2, who.robe); // (each porter's own look, porters.js: who you pick is who you get)
  const HOME = closeUp ? CLOSE_AT : PORTER_AT;
  porter.place(HOME.x, HOME.z, "idle", closeUp ? 0 : Math.PI); // (the close view: facing you, not the door)
  { // a lamp or candle in his own model glows: a soft halo at the flame (bigger at night), only when that porter's own model loaded
    const lit = Object.values(porter.poses).find((m) => m.userData.flame);
    if (lit) {
      const f = lit.userData.flame, halo = new THREE.Sprite(haloMat()); halo.position.set(f.x, f.y, f.z + 0.6); halo.userData.flick = night ? 8 : 4.2; halo.renderOrder = 4; porter.g.add(halo);
      if (night) { const l = new THREE.PointLight("#ffcf86", 0.9, 34, 1.4); l.position.set(f.x, f.y + 1, f.z + 1); porter.g.add(l); }
    }
  }
  if (tint) { // two players: a colored ring on the ground under the porter and a gem over their head, and a banner on each gatepost: whose gate this is
    const ring = new THREE.Mesh(new THREE.RingGeometry(3, 4.2, 28), new THREE.MeshBasicMaterial({ color: tint, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.2; porter.g.add(ring);
    const gem = block(1.8, 1.8, 1.8, 0, 11.2, 0, new THREE.MeshBasicMaterial({ color: tint }), porter.g); gem.rotation.set(0.6, 0.8, 0);
    for (const sx of [-1, 1]) { block(0.5, 8, 0.5, sx * 8, 4, 2.6, mat("#4a3018")); block(3.4, 6, 0.4, sx * 8, 0.5, 3, basicMat(tint)); }
    block(21, 1.4, 5.2, 0, 10.6, 0, basicMat(tint)); // a band of the player's color across the lintel
  }
  // Brother with the Dog: his big dog sits beside him, and runs to the gate when an animal comes
  const dogHome = { x: HOME.x + 5, z: HOME.z + 3 };
  const companionDog = pickAnimalVariant("dog");
  const dog = who.dog ? actor({ walk: ["dog-walk"], idle: ["dog-idle", "dog-walk"] }, randomLook(), 1.3, "#a8692f", () => critter("dog", companionDog)) : null;
  if (dog) shrinkDrawn(dog, "dog");
  dog?.place(dogHome.x, dogHome.z, "idle", Math.PI);
  if (dog) dog.g.scale.setScalar(1.3 * (dog.poses.idle.userData.scale ?? 1));
  async function dogChase() {
    if (!dog) return;
    flash(1.6); // the door swings open for the dog going out (and stays open while it is in the gateway, see update())
    await dog.goTo(2.5, -6, 30); if (disposed) return;
    flash(1.6); // and again for the way back
    await dog.goTo(dogHome.x, dogHome.z, 20, "walk", "idle"); if (disposed) return;
    dog.g.rotation.y = Math.PI;
  }

  // ── the visitors and outgoing brothers: each walks where the rules say ──
  const folk = new Map();     // visitor id → {a, at (where they were last sent), mode}
  const brothers = new Map(); // outgoing brother id → {a, b}
  const OUT_EXIT = { garden: { x: -28, z: -38 }, bakery: { x: 14, z: -72 }, tower: { x: 28, z: -30 }, library: { x: -14, z: -72 } };
  const SEA_LEFT = gateStyle === "seaside"; // the sea fills the whole left side there (his wish, Dec 18): nobody walks off that way
  if (SEA_LEFT) Object.assign(OUT_EXIT, { garden: { x: 28, z: -50 }, library: { x: 0, z: -74 } });
  function attachVisitorProp(g, prop) {
    if (prop === "pizza") {
      block(3.2, 0.7, 1.4, 0, 6.7, 2.2, mat("#c8262f"), g); // delivery cap brim
      block(4.4, 0.8, 4.4, 0, 2.5, 3.2, mat("#e5c998"), g); // pizza box
      block(1.6, 0.2, 1.6, 0, 3.3, 3.2, mat("#c8262f"), g); // red shop stamp
    } else if (prop === "repair") {
      block(3.2, 0.7, 1.4, 0, 6.7, 2.2, mat("#2e5fa8"), g); // work cap brim
      block(3.4, 2.0, 2.2, 0, 1.8, 2.9, mat("#c8262f"), g); // red toolbox
      block(1.8, 0.6, 0.5, 0, 3.8, 2.9, mat("#9ea6b2"), g); // steel handle
      block(0.8, 0.6, 0.25, 0, 2.5, 4.05, mat("#d8dce2"), g); // latch
    } else if (prop === "clown") {
      block(3.2, 0.9, 3.2, 0, 7.6, 0.2, mat("#2e5fa8"), g); // party hat base
      block(2.2, 0.9, 2.2, 0, 8.5, 0.2, mat("#f2c94c"), g);
      block(1.2, 0.9, 1.2, 0, 9.4, 0.2, mat("#c8262f"), g);
      block(0.9, 0.9, 0.9, 0, 10.3, 0.2, mat("#ffe169"), g); // pom-pom
      block(0.9, 0.9, 0.9, 0, 4.6, 2.2, mat("#e02424"), g); // red nose
      block(4.6, 0.6, 4.0, 0, 3.3, 0, mat("#f7f5ee"), g); // ruffled collar
    }
  }
  /** What they carry (carry.js), held in front of them at hand height (1 voxel = 1 unit, like his people). */
  function attachCarry(g, kind, side = false) {
    const v = carryVoxels(kind, models);
    if (!v?.voxels.length) return;
    const held = new THREE.Group(), o = new THREE.Object3D(), col = new THREE.Color();
    const im = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), v.voxels.length);
    v.voxels.forEach(([x, y, z, c], i) => { o.position.set(x - v.size[0] / 2 + 0.5, z + 0.5, -(y - v.size[1] / 2 + 0.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(c)); });
    held.add(im);
    const spot = side ? carrySide(kind, v.size) : carrySpot(kind, v.size);
    held.scale.setScalar(spot.scale);
    held.position.set(side ? spot.x : 0, spot.y, spot.z);
    held.userData.carry = kind;
    g.add(held);
  }
  const ownCharacter = (v) => !SHARED_MODELS.includes(v.def) && !!(models[`${v.def}-idle`] || models[`${v.def}-walk`]);
  function makeVisitor(v) {
    const animal = ANIMALS.includes(v.kind);
    // a sister's house is a convent (house.js): its robed brothers are nuns, and the visitor from the other house is an abbot
    const { asNun, asAbbot, extra } = visitorModels(v, hasBeard() && Math.random() < 0.5);
    const spec = specialVisitorSpec(v.def);
    const baseLook = randomLook(Math.random, { older: /grand/.test(v.kind), clothes: true });
    const look = v.def === "mother" && asNun ? { ...robed("#2b2830"), hair: "#2b2830" }
      : asAbbot ? { ...robed("#2b2830"), hair: "#d8d4cc" }
      : v.habit ? { ...robed(v.robe), hair: v.robe }
      : v.robe ? robed(v.robe)
      : v.def === "pizza" ? { ...baseLook, shirt: "#c8262f", belt: "#2a2a2e", shoes: "#1b1410" }
      : v.def === "repair" || v.def === "heater" ? { ...baseLook, shirt: "#2e5fa8", belt: "#4a3122", shoes: "#4a3122" }
      : v.def === "clown" ? { ...baseLook, hair: "#d92626", shirt: "#f2c94c", belt: "#2e5fa8", shoes: "#d92626" }
      : baseLook;
    const animalVariant = animal ? pickAnimalVariant(v.kind) : null;
    const a = animal ? actor({ walk: [`${v.kind}-walk`], idle: [`${v.kind}-idle`, `${v.kind}-walk`] }, randomLook(), 1.05, "#f1ece0", () => critter(v.kind, animalVariant))
      : actor(peoplePoses(v.kind, extra), look, SIZE[v.kind] ?? 1, "#7d8a96");
    if (!animal && spec.prop && !extra.some((s) => models[`${s}-idle`] || models[`${s}-walk`])) attachVisitorProp(a.g, spec.prop);
    // what they carry, unless he drew this visitor a character of their own (it may hold it already); the robes they
    // wear (monk, nun) and the bearded man are everyone's, so those still carry (his phone check, Dec 18: Brother
    // Francis's basket and Brother Thomas's book never showed once his monk and nun models existed)
    if (!animal && v.carry && !ownCharacter(v)) attachCarry(a.g, v.carry);
    if (animal) shrinkDrawn(a, v.kind);
    if (animal) a.g.scale.setScalar(1.05 * (a.poses.walk.userData.scale ?? 1));
    if (who.glow && (v.answer === "in" || v.answer === "greet")) { const halo = new THREE.Sprite(haloMat()); halo.position.set(0, 6, 0); halo.scale.set(9, 9, 1); halo.userData.glow = true; a.g.add(halo); } // Sister Portress sees who belongs
    a.place(-1.8 - Math.random() * 1.5, SPAWN_Z, "walk", 0);
    const f = { a, at: null, mode: "line" }; folk.set(v.id, f); return f;
  }
  /** Bring the screen up to date with the rules: new visitors appear far down the path, and everyone in line steps forward. */
  function sync(g, speedScale = 1) {
    const here = [...g.queue, g.front].filter((v) => v && (v.state === "line" || v.state === "arriving" || v.state === "waiting"));
    here.forEach((v) => {
      const f = folk.get(v.id) ?? makeVisitor(v);
      if (f.mode !== "line") return;
      const spot = v === g.front ? DOOR : spotInLine(g.queue.indexOf(v)), key = `${spot.x},${spot.z}`;
      if (f.at !== key) { f.at = key; f.a.goTo(spot.x, spot.z, (v === g.front ? 20 : 24) * speedScale, "walk", "idle").then(() => { if (f.mode === "line") f.a.g.rotation.y = 0; }); }
    });
  }
  let flashUntil = 0;
  /** The door swings open briefly (as someone walks through or gets a welcome). */
  const flash = (seconds = 1.3) => { flashUntil = Math.max(flashUntil, time + seconds); };
  /** The door glows red for a moment (someone who doesn't belong walked in). */
  const alarm = (seconds = 1.5) => { alarmUntil = time + seconds; };
  /** They walk in through the gate and across the courtyard to the chapel. */
  async function enter(id, speedScale = 1) {
    const f = folk.get(id); if (!f) return; f.mode = "in"; const a = f.a;
    flash(1.1);
    await a.goTo(0, 4, 22 * speedScale); if (disposed) return;
    await a.goTo(CHAPEL_DOOR.x - 4, CHAPEL_DOOR.z, 18 * speedScale); if (disposed) return;
    await a.goTo(CHAPEL_DOOR.x, CHAPEL_DOOR.z, 14 * speedScale);
    if (disposed) return; remove(a); folk.delete(id);
  }
  /** Gently push them off the path (left or right) and send them on their way. */
  async function sendOn(id, dir = 1) {
    const f = folk.get(id); if (!f) return; f.mode = "away";
    const side = dir < 0 && !SEA_LEFT ? -1 : 1, curZ = f.a.g.position.z;
    f.a.nudge = { t: 0, dur: 0.3, dir: side };
    await f.a.goTo(side * SEND_X, curZ - 3, 28); if (disposed) return;
    await f.a.goTo(side * 28, curZ - 36, 18); if (disposed) return;
    remove(f.a); folk.delete(id);
  }
  /** Tired of waiting: they turn and walk back down the right side of the path. */
  async function giveUp(id) {
    const f = folk.get(id); if (!f) return; f.mode = "away";
    await f.a.goTo(LEAVE_X, f.a.g.position.z - 4, 18); if (disposed) return;
    await f.a.goTo(LEAVE_X, SPAWN_Z, 18); if (disposed) return; remove(f.a); folk.delete(id);
  }
  /** A brother walks out from the chapel, through the gate, and off toward the garden, bakery or bell tower. */
  async function brotherOut(b) {
    const robe = b.robe ?? "#5a4030"; // (in a convent the sisters walk out: a woman in a habit and veil)
    const a = nun ? actor(peoplePoses("woman", ["nun"]), { ...robed(robe), hair: robe }, 1.14, robe)
      : actor(peoplePoses("man", ["monk", ...(hasBeard() && Math.random() < 0.5 ? ["man-beard"] : [])]), robed(robe), 1.14, robe);
    a.place(CHAPEL_DOOR.x - 1, CHAPEL_DOOR.z - 1, "walk", -Math.PI * 0.75);
    if (b.carry) attachCarry(a.g, b.carry, true); // (he walks away from the camera: his errand is held at his side where it shows)
    brothers.set(b.id, { a, b });
    const appSpeed = 14.7 / Math.max(0.3, b.approachDur ?? 1.0);
    const crossSpeed = 17.1 / Math.max(0.4, b.crossDur ?? 1.45);
    await a.goTo(0.8, 5, appSpeed, "walk", "walk"); if (disposed) return;
    await a.goTo(2.2, -12, crossSpeed, "walk", "walk"); if (disposed) return;
    const dest = OUT_EXIT[b.dest] ?? OUT_EXIT.bakery;
    await a.goTo(dest.x, dest.z, Math.max(16, crossSpeed), "walk", "idle"); if (disposed) return;
    remove(a); brothers.delete(b.id);
  }
  /** Funny little stumble when a visitor and an outgoing brother bump at the gate. */
  function bump(visitorId, brotherId) {
    for (const a of [folk.get(visitorId)?.a, brothers.get(brotherId)?.a]) if (a) a.stumble = { t: 0, dur: 0.55 };
  }

  // ── each frame ──
  function update(dt) {
    time += dt;
    yard.update(time, dt, doorOpen);
    // everyone walks toward their goal, around each other (kit/steer.js), and turns the way they're going
    for (const a of actors) { a.agent.x = a.g.position.x; a.agent.z = a.g.position.z; a.agent.fixed = !a.agent.goal; }
    const arrived = stepAgents(actors.map((a) => a.agent), dt, { walls: yard.walls });
    for (const a of actors) {
      const ag = a.agent;
      if (ag.goal || arrived.includes(ag)) { a.g.position.x = ag.x; a.g.position.z = ag.z; }
      if (ag.goal) a.g.rotation.y = turnToward(a.g.rotation.y, ag.heading, dt); // faces the way they're really going, turning the short way (kit/steer.js)
      if (arrived.includes(ag) && a.nav) { const n = a.nav; a.nav = null; a.pose(n.end); n.done(); }
      if (a.stumble) {
        a.stumble.t += dt;
        const u = Math.min(1, a.stumble.t / a.stumble.dur);
        a.g.position.y = Math.sin(u * Math.PI) * 1.8;
        a.g.rotation.z = Math.sin(u * Math.PI * 4) * 0.25 * (1 - u);
        if (u >= 1) { a.g.position.y = 0; a.g.rotation.z = 0; a.stumble = null; }
      } else if (a.nudge) {
        a.nudge.t += dt;
        const u = Math.min(1, a.nudge.t / a.nudge.dur);
        a.g.position.y = Math.sin(u * Math.PI) * 1.2;
        a.g.rotation.z = -a.nudge.dir * Math.sin(u * Math.PI) * 0.28;
        if (u >= 1) { a.g.position.y = 0; a.g.rotation.z = 0; a.nudge = null; }
      }
      // someone held up on the way (the line in the road, a brother in the doorway) stands and idles instead of freezing
      // mid-step (his note, Dec 16: "people who walk in the road don't idle once they stop walking")
      const sp = a.seenAt ? Math.hypot(a.g.position.x - a.seenAt.x, a.g.position.z - a.seenAt.z) / Math.max(dt, 1e-4) : 99;
      a.seenAt = { x: a.g.position.x, z: a.g.position.z };
      a.still = sp < 1.5 ? (a.still ?? 0) + dt : 0;
      const show = a.now === "walk" && a.still > 0.3 && a.poses.idle ? "idle" : a.now;
      if (show !== a.shown) { for (const [n, m] of Object.entries(a.poses)) m.visible = n === show; a.shown = show; }
      const pm = a.poses[show];
      const dist = a.walker.advance(a.g.position.x, a.g.position.z, a.g.scale.x * (pm?.scale.x ?? 1)); // how far this one has walked, in its model's own units
      if (pm) { if (pm.userData.walkModel) showWalk(pm, show === "walk" ? dist : 0, () => animate(pm, time)); else animate(pm, time); } // feet follow the ground, not a clock
      for (const c of a.g.children) if (c.userData.glow) { const k = 8 + 2 * Math.sin(time * 6); c.scale.set(k, k, 1); }
      for (const c of a.g.children) if (c.userData.flick) { const k = c.userData.flick * (1 + 0.12 * Math.sin(time * 9 + 1.3)); c.scale.set(k, k, 1); } // (a flame's flicker)
    }
    // automatic door: opens by itself whenever someone is walking through the gate
    let doorBusy = time < flashUntil;
    if (!doorBusy) {
      for (const f of folk.values()) {
        if (f.mode === "in" && Math.abs(f.a.g.position.x) < 10 && f.a.g.position.z > -12 && f.a.g.position.z < 10) { doorBusy = true; break; }
      }
    }
    if (!doorBusy && dog && Math.abs(dog.g.position.x) < 10 && dog.g.position.z > -12 && dog.g.position.z < 10 && dog.agent.goal) doorBusy = true; // the dog running through
    if (!doorBusy) {
      for (const b of brothers.values()) {
        if (Math.abs(b.a.g.position.x) < 10 && b.a.g.position.z > -12 && b.a.g.position.z < 10) { doorBusy = true; break; }
      }
    }
    doorTarget = doorBusy ? 1 : 0;
    doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 8);
    for (const l of leaves) l.pivot.rotation.y = -l.s * doorOpen * 1.45;
    lanterns.forEach((l, i) => { const k = 1 + 0.12 * Math.sin(time * 9 + i * 2); l.halo.scale.setScalar((night ? 9 : 5) * k); });
    extraHalos.forEach((h, i) => { const k = 1 + 0.12 * Math.sin(time * 8 + i * 1.4); h.scale.setScalar((night ? 7 : 4.2) * k); });
    if (bellPivot) bellPivot.rotation.z = Math.sin(time * (doorOpen > 0.08 ? 10 : 1.6)) * (doorOpen > 0.08 ? 0.32 : 0.03);
    // the alarm: the door pulses red (alarm())
    const alarmOn = time < alarmUntil;
    alarmLevel += ((alarmOn ? 1 : 0) - alarmLevel) * Math.min(1, dt * 10);
    const pulse = 0.65 + 0.35 * Math.sin(time * 9);
    doorWood.color.copy(WOOD).lerp(ALARM_RED, alarmLevel * (0.55 + 0.45 * pulse));
    alarmGlow.material.opacity = alarmLevel * (0.5 + 0.35 * pulse);
    for (const l of lanterns) l.flame.material.color.set(alarmLevel > 0.5 ? "#ff5a4f" : "#ffd27a");
  }
  cur = prev;
  const worldOf = (x, y, z) => { scene.updateMatrixWorld(true); return scene.localToWorld(new THREE.Vector3(x, y, z)); };
  const screenOf = (x, y, z) => { const v = worldOf(x, y, z).project(cam), rect = canvas.getBoundingClientRect(); return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height }; };
  /** Where a visitor's or brother's head is on screen (for the picture over it and its patience bar), or null. */
  const headOf = (id) => { const f = folk.get(id) ?? brothers.get(id); if (!f) return null; const p = f.a.g.position; return screenOf(p.x, 10.5 * f.a.g.scale.y, p.z); };
  return { update, sync, enter, brotherOut, walls: yard.walls, yardBoxes: yard.boxes, bump, flash, alarm, sendOn, giveUp, dogChase, isGate, headOf, screenOf, mirror, positions: () => actors.map((a) => ({ x: a.agent.x, z: a.agent.z, r: a.agent.r, pose: a.shown, moving: !!a.agent.goal })) };
  }

  const outer = scene; // (the real scene: each unit hangs in it as a group)
  const units = two ? { blue: makeUnit(porters.blue ?? who, -GATE_GAP, false, tints.blue ?? "#2f7de1"), red: makeUnit(porters.red ?? who, GATE_GAP, true, tints.red ?? "#e0453f") } : { solo: makeUnit(who, 0, false, null) };
  const list = Object.values(units);
  const update = (dt) => { for (const u of list) u.update(dt); R.render(outer, cam); };
  const first = list[0], rest = two ? {} : first; // (one player: the gate's own calls are the game's, as before)
  return { ...rest, update, resize, lanes: units, hasModels: () => Object.keys(models), positions: () => list.flatMap((u) => u.positions()),
    dispose: () => { disposed = true; R.dispose(); R.forceContextLoss?.(); } };
}
