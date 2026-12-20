// 3D Voxel Diorama tabletop renderer (three.js r128, global THREE from /vendor/three-r128.min.js).
// Loads Shalone's MagicaVoxel (.vox) models from /api/art with crisp procedural 3D voxel builders for church &
// garden props (auto-upgrading to his custom .vox slugs whenever uploaded) plus tidy chibi stand-ins offline.

import { readVox, toScene } from "/js/vox.js";
import { buildFood, foodToScene } from "../../js/food-voxels.js";
import { GRID, BASES, pieceById, baseById, lightSpecOf } from "./catalog.js";
import { animalVariantById, buildAnimalGroup } from "./animals.js";
import { itemModel } from "./items.js";
import { belfryModel } from "./belfry-props.js";
import { gardenModel, voxModel } from "./garden-props.js";
import { churchVox } from "./church-props.js";
import { kitchenVox } from "./kitchen-props.js";
import { matchVox } from "./match-props.js";
import { processionVox } from "./procession-props.js";
import { belltowerVox } from "./belltower-props.js";
import { usherVox } from "./usher-props.js";
import { carryVox } from "../../js/carry-props.js";
import { HAND_MARKER, bodyOf, ownPoseOf, poseModel } from "./poses.js";
import { holdSize, canStack } from "./rules.js";
import { collectBoxes, footprintHalf, standHeight } from "./stand.js";
import { SPOT_KIND, LAYOUTS, autoLayout } from "./spots.js";
import { populateToyboxBoard, CELL, BOARD_W, tileCoord } from "./stages.js";
import { createAtmosphereSystem, applyRenderStyle } from "./atmosphere.js";

// Exact MagicaVoxel marker colors from apps/candles/public/js/looks.js so recoloring matches every game.
const MARK = {
  hair: ["#255359"],
  eyes: ["#0066ff", "#0b346e"],
  skin: ["#cccc99", "#fad689"],
  shirt: ["#ffcc99"],
  dress: ["#ff9966"],
  belt: ["#ff9999"],
  shoes: ["#ffcccc"],
  chasuble: ["#ff77a8"],
  phelonion: ["#ffcc66"],
};
const MARK_OF = new Map(Object.entries(MARK).flatMap(([part, hexes]) => hexes.map((h) => [h, part])));

export function recolorVoxel(hex, look = null, vestment = null) {
  const part = MARK_OF.get(String(hex).toLowerCase());
  if (!part) return hex;
  if (part === "chasuble" || part === "phelonion") return vestment ?? hex;
  return look?.[part] ?? hex;
}

/** Load any matching .vox models from the Studio API (/api/art); gracefully returns {} if offline. */
export async function loadModels(slugs) {
  const out = {};
  let list = {};
  try {
    const res = await fetch("/api/art");
    if (!res.ok) return out;
    list = (await res.json()).voxels ?? {};
  } catch {
    return out;
  }
  const unique = [...new Set(slugs)].filter((s) => list[s]);
  await Promise.all(unique.map(async (slug) => {
    for (let tryNo = 0; tryNo < 2 && !out[slug]; tryNo++) { // one more try, so a dropped download doesn't leave a stand-in
      try {
        const r = await fetch(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(list[slug].saved)}`);
        if (r.ok) out[slug] = { vox: readVox(await r.arrayBuffer()), fps: list[slug].fps ?? 4 };
      } catch { /* try again, then fall back to procedural / stand-in */ }
    }
  }));
  return out;
}

let sharedBox = null;
let sharedHaloTex = null;
let sharedSmokeTex = null;

const getBox = () => (sharedBox ??= new THREE.BoxGeometry(1, 1, 1));

function getHaloTex() {
  if (sharedHaloTex) return sharedHaloTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,236,165,1)");
  g.addColorStop(0.4, "rgba(255,175,65,0.55)");
  g.addColorStop(1, "rgba(255,140,40,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  sharedHaloTex = new THREE.CanvasTexture(c);
  return sharedHaloTex;
}

function getSmokeTex() {
  if (sharedSmokeTex) return sharedSmokeTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(245,245,252,0.9)");
  g.addColorStop(0.55, "rgba(225,225,238,0.42)");
  g.addColorStop(1, "rgba(220,220,235,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  sharedSmokeTex = new THREE.CanvasTexture(c);
  return sharedSmokeTex;
}

function haloSprite(x, y, z, scale = 2.4) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getHaloTex(),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  }));
  sp.position.set(x, y, z);
  sp.scale.set(scale, scale, 1);
  sp.userData.flameBase = scale;
  return sp;
}

function createInstancedBuilder(mats) {
  const mat = (hex, opts = null) => {
    const k = opts ? `std:${hex}:${JSON.stringify(opts)}` : `std:${hex}`;
    if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.84, metalness: 0.04, ...(opts ?? {}) }));
    return mats.get(k);
  };
  const basicMat = (hex) => {
    const k = `basic:${hex}`;
    if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex }));
    return mats.get(k);
  };
  const vox = (parent, w, h, d, x, y, z, hex, opts = null) => {
    const m = new THREE.Mesh(getBox(), mat(hex, opts));
    m.scale.set(w, h, d);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  return { mat, basicMat, vox };
}

/** One model as a group of frames. opts.frames: which frames to show (a pose in a "<body>-poses" file); opts.lit: give the
 *  flame tips a glow. A voxel in the hand marker color (#00ff00) is his hand: drawn in skin color, and held items go there. */
function meshFromVox(slug, model, piece, mats, opts = {}) {
  const use = (opts.frames ?? model.vox.frames.map((_, i) => i)).filter((i) => model.vox.frames[i]);
  const isHand = (c) => String(c[3]).toLowerCase() === HAND_MARKER;
  const all = use.flatMap((f) => toScene(model.vox, f)).filter((c) => !isHand(c));
  if (!all.length) return null;
  const minX = Math.min(...all.map((c) => c[0])), maxX = Math.max(...all.map((c) => c[0]));
  const minY = Math.min(...all.map((c) => c[1])), maxY = Math.max(...all.map((c) => c[1]));
  const minZ = Math.min(...all.map((c) => c[2])), maxZ = Math.max(...all.map((c) => c[2]));
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const baseY = minY - 0.5;
  const spanX = maxX - minX + 1, spanY = maxY - minY + 1, spanZ = maxZ - minZ + 1;
  // Most figures fit in 8.6 wide and 15 tall; a piece's own `fit` ([wide, tall]) lets a bell tower stand taller.
  const [fitW, fitH] = piece.fit ?? [8.6, 15];
  const fit = Math.min(1, fitW / Math.max(spanX, spanZ), fitH / Math.max(1, spanY));

  const g = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(fit);
  g.add(root);

  const flames = [];
  const emitters = [];
  const look = piece.look ?? null;
  const vestment = piece.vestment ?? null;
  const box = getBox();
  const o = new THREE.Object3D();
  const col = new THREE.Color();

  let hand = null;
  const frames = use.map((f, fi) => {
    const withHand = toScene(model.vox, f).map(([x, y, z, c]) => [x - cx, y - baseY, z - cz, c]);
    const handCell = withHand.find(isHand);
    if (handCell && !hand) hand = new THREE.Vector3(handCell[0] * fit, handCell[1] * fit, handCell[2] * fit);
    // the marker is his hand voxel: drawn in his skin marker color (so each person's skin), else the nearest voxel's
    const rest = withHand.filter((c) => !isHand(c)), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    const skin = rest.find((c) => /^#(cccc99|fad689)$/i.test(String(c[3])))?.[3];
    const cells = rest.length ? withHand.map((c) => (isHand(c) ? [c[0], c[1], c[2], skin ?? rest.reduce((a, o) => (d2(o, c) < d2(a, c) ? o : a))[3]] : c)) : rest;
    // Highlight bright flame tips on candle/light models and censer emitter marker (#ccffff).
    const isLightModel = opts.lit || /-candle|-light$/.test(slug);
    const topY = isLightModel && cells.length ? Math.max(...cells.map((c) => c[1])) : Infinity;
    const tips = isLightModel ? cells.filter((c) => c[1] >= topY - 0.6 && /#f|#e|#ff/i.test(c[3])) : [];
    const tipSet = new Set(tips);
    const body = cells.filter((c) => !tipSet.has(c));

    const fr = new THREE.Group();
    if (/cense/.test(slug)) {
      const censer = cells.find((c) => c[3].toLowerCase() === "#ccffff");
      if (censer) emitters.push({ fr, local: new THREE.Vector3(censer[0], censer[1] + 0.6, censer[2]) });
    }

    if (body.length) {
      const im = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0.04 }), body.length);
      im.castShadow = true;
      im.receiveShadow = true;
      body.forEach(([x, y, z, c], i) => {
        o.position.set(x, y, z);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
        im.setColorAt(i, col.set(recolorVoxel(piece.swap?.[String(c).toLowerCase()] ?? c, look, vestment)));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      fr.add(im);
    }

    for (const [x, y, z, c] of tips) {
      const tipMat = mats.get(`tip:${c}`) ?? new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color("#ffd25a"), 0.72) });
      mats.set(`tip:${c}`, tipMat);
      const t = new THREE.Mesh(box, tipMat);
      t.position.set(x, y, z);
      fr.add(t);
      const sp = haloSprite(x, y + 0.35, z, 2.3);
      flames.push(sp);
      fr.add(sp);
    }

    fr.visible = fi === 0;
    root.add(fr);
    return fr;
  });

  g.userData.frames = frames;
  g.userData.fps = model.fps ?? 4;
  g.userData.flames = flames;
  g.userData.emitters = emitters;
  g.userData.bounds = { w: spanX * fit, h: spanY * fit, d: spanZ * fit };
  g.userData.hand = hand;
  return g;
}

function buildProcedural(kind, mats) {
  const { vox } = createInstancedBuilder(mats);
  const g = new THREE.Group();
  const flames = [];
  const tip = (parent, x, y, z, s = 2.0) => {
    vox(parent, 0.45, 0.7, 0.45, x, y, z, "#ffe26a", { emissive: "#ff9d00", emissiveIntensity: 0.75 });
    const sp = haloSprite(x, y + 0.45, z, s);
    flames.push(sp);
    parent.add(sp);
  };

  if (kind === "pew") {
    vox(g, 7.6, 1.3, 2.4, 0, 0.8, 0.2, "#8c5628");
    vox(g, 6.8, 0.45, 1.8, 0, 2.05, 0.2, "#8f2731"); // burgundy cushion
    vox(g, 7.6, 2.1, 0.7, 0, 1.8, -0.8, "#774720"); // backrest
    vox(g, 0.7, 3.0, 2.8, -3.55, 0, 0.1, "#663c18");
    vox(g, 0.7, 3.0, 2.8, 3.55, 0, 0.1, "#663c18");
    vox(g, 6.4, 0.5, 0.7, 0, 0.25, 1.85, "#8f2731"); // kneeler
  } else if (kind === "altar") {
    vox(g, 8.6, 0.8, 5.4, 0, 0, 0, "#d2c4aa"); // stone step
    vox(g, 7.2, 3.4, 3.8, 0, 0.8, 0, "#f2ebd8"); // marble table
    vox(g, 4.4, 2.3, 0.25, 0, 1.3, 1.92, "#2f8a4c"); // green antependium
    vox(g, 0.5, 1.5, 0.3, 0, 1.7, 1.95, "#e8be42");
    vox(g, 1.2, 0.45, 0.3, 0, 2.4, 1.95, "#e8be42");
    vox(g, 7.6, 0.45, 4.2, 0, 4.15, 0, "#ffffff"); // altar cloth
    // Brass cross
    vox(g, 1.4, 0.35, 1.1, 0, 4.6, -0.7, "#d9a728");
    vox(g, 0.42, 3.1, 0.42, 0, 4.9, -0.7, "#eab938");
    vox(g, 1.9, 0.42, 0.42, 0, 6.8, -0.7, "#eab938");
    // Candlesticks
    for (const sx of [-2.4, 2.4]) {
      vox(g, 0.8, 0.35, 0.8, sx, 4.6, -0.4, "#d9a728");
      vox(g, 0.45, 1.3, 0.45, sx, 4.95, -0.4, "#fff6dc");
      tip(g, sx, 6.25, -0.4, 2.1);
    }
  } else if (kind === "candle-rack") {
    vox(g, 6.8, 0.5, 4.4, 0, 0, 0, "#414854");
    vox(g, 0.6, 3.0, 0.6, -2.5, 0.5, 0, "#343a44");
    vox(g, 0.6, 3.0, 0.6, 2.5, 0.5, 0, "#343a44");
    vox(g, 7.2, 0.45, 3.8, 0, 3.2, 0, "#4b5362");
    const cupColors = ["#d63c48", "#2d6ec8", "#f3f1ea", "#e4ae30", "#d63c48", "#2d6ec8"];
    [-2.2, 0, 2.2].forEach((cx, i) => {
      vox(g, 0.9, 1.0, 0.9, cx, 3.65, -0.9, cupColors[i]);
      vox(g, 0.55, 0.6, 0.55, cx, 4.65, -0.9, "#fff7df");
      tip(g, cx, 5.25, -0.9, 1.7);

      vox(g, 0.9, 1.0, 0.9, cx, 3.2, 1.0, cupColors[i + 3]);
      vox(g, 0.55, 0.6, 0.55, cx, 4.2, 1.0, "#fff7df");
      tip(g, cx, 4.8, 1.0, 1.7);
    });
  } else if (kind === "bell-tower") {
    vox(g, 8.0, 0.9, 4.2, 0, 0, 0, "#b9ad97");
    vox(g, 1.5, 6.8, 2.6, -2.6, 0.9, 0, "#d4c8b2");
    vox(g, 1.5, 6.8, 2.6, 2.6, 0.9, 0, "#d4c8b2");
    vox(g, 7.4, 1.6, 3.0, 0, 7.7, 0, "#c8bba2");
    vox(g, 5.4, 1.0, 2.6, 0, 9.3, 0, "#8f3f33");
    // Cross atop tower
    vox(g, 0.45, 1.8, 0.45, 0, 10.3, 0, "#ebc246");
    vox(g, 1.4, 0.42, 0.42, 0, 11.2, 0, "#ebc246");
    // Swinging bell pivot
    const bell = new THREE.Group();
    bell.position.set(0, 7.5, 0);
    vox(bell, 1.0, 0.4, 0.8, 0, -0.7, 0, "#66401e");
    vox(bell, 1.8, 1.6, 1.8, 0, -2.3, 0, "#eab833");
    vox(bell, 2.4, 0.55, 2.4, 0, -2.7, 0, "#d6a022");
    vox(bell, 0.5, 0.5, 0.5, 0, -3.15, 0, "#755210");
    g.add(bell);
    g.userData.bell = bell;
  } else if (kind === "monstrance") {
    vox(g, 3.6, 0.7, 3.6, 0, 0, 0, "#8c6514");
    vox(g, 2.6, 0.6, 2.6, 0, 0.7, 0, "#dba92c");
    vox(g, 0.8, 2.6, 0.8, 0, 1.3, 0, "#f2c641");
    vox(g, 1.6, 0.6, 1.6, 0, 2.5, 0, "#d49a1a");
    // Sunburst rays
    const halo = new THREE.Group();
    halo.position.set(0, 5.6, 0);
    vox(halo, 3.6, 3.6, 0.7, 0, -1.8, 0, "#ebc03d");
    vox(halo, 5.4, 0.7, 0.4, 0, -0.35, 0, "#ffd85e");
    vox(halo, 0.7, 5.4, 0.4, 0, -2.7, 0, "#ffd85e");
    vox(halo, 2.0, 2.0, 0.9, 0, -1.0, 0, "#fffdf5", { emissive: "#ffe99e", emissiveIntensity: 0.4 });
    vox(halo, 0.45, 1.6, 0.45, 0, 2.7, 0, "#ffd85e");
    vox(halo, 1.3, 0.42, 0.42, 0, 3.5, 0, "#ffd85e");
    const sp = haloSprite(0, 0, 0.5, 4.4);
    flames.push(sp);
    halo.add(sp);
    g.add(halo);
  } else if (kind === "well") {
    vox(g, 6.2, 2.4, 6.2, 0, 0, 0, "#8f9499");
    vox(g, 6.6, 0.6, 6.6, 0, 2.2, 0, "#a7acb0");
    vox(g, 4.4, 0.4, 4.4, 0, 2.55, 0, "#2d78b8"); // blue water
    vox(g, 0.7, 4.0, 0.7, -2.4, 2.6, 0, "#6d4623");
    vox(g, 0.7, 4.0, 0.7, 2.4, 2.6, 0, "#6d4623");
    vox(g, 4.8, 0.45, 0.45, 0, 4.7, 0, "#523215");
    vox(g, 6.4, 0.7, 4.8, 0, 6.5, 0, "#914132");
    vox(g, 5.2, 0.8, 3.2, 0, 7.2, 0, "#7c3326");
    vox(g, 1.1, 1.0, 1.1, 0, 3.1, 0, "#a8703b"); // bucket
  } else if (kind === "lamp") {
    vox(g, 2.4, 0.6, 2.4, 0, 0, 0, "#c89524");
    vox(g, 0.65, 7.6, 0.65, 0, 0.6, 0, "#dba72c");
    vox(g, 2.4, 0.55, 0.6, 0.9, 7.8, 0, "#dba72c");
    vox(g, 0.35, 1.6, 0.35, 1.75, 6.2, 0, "#c89524");
    vox(g, 1.7, 1.9, 1.7, 1.75, 4.4, 0, "#d42636", { emissive: "#7a0c18", emissiveIntensity: 0.45 });
    vox(g, 1.2, 0.5, 1.2, 1.75, 3.9, 0, "#eab938");
    tip(g, 1.75, 5.5, 0, 2.6);
  } else if (kind === "lantern") {
    vox(g, 2.2, 0.7, 2.2, 0, 0, 0, "#8f9499");
    vox(g, 0.75, 6.2, 0.75, 0, 0.7, 0, "#3a3d45");
    vox(g, 2.1, 0.5, 0.6, 0.7, 6.5, 0, "#3a3d45");
    vox(g, 1.6, 1.8, 1.6, 1.4, 4.7, 0, "#ffd875", { emissive: "#ffb326", emissiveIntensity: 0.55 });
    vox(g, 2.0, 0.5, 2.0, 1.4, 6.4, 0, "#2f333b");
    tip(g, 1.4, 5.2, 0, 2.8);
  } else if (kind === "lantern-post") {
    vox(g, 2.8, 1.0, 2.8, 0, 0, 0, "#626873");
    vox(g, 1.8, 0.8, 1.8, 0, 1.0, 0, "#3c414a");
    vox(g, 0.75, 7.6, 0.75, 0, 1.8, 0, "#2a2e36");
    vox(g, 2.8, 0.6, 0.7, 1.0, 9.2, 0, "#2a2e36");
    vox(g, 1.8, 2.0, 1.8, 1.9, 6.9, 0, "#ffe48f", { emissive: "#ffbe44", emissiveIntensity: 0.75 });
    vox(g, 2.4, 0.55, 2.4, 1.9, 8.9, 0, "#23272e");
    vox(g, 1.2, 0.45, 1.2, 1.9, 9.45, 0, "#23272e");
    tip(g, 1.9, 7.6, 0, 3.2);
  } else if (kind === "campfire") {
    for (const [rx, rz, col] of [[-2.4, -0.8, "#7b818d"], [-2.4, 0.9, "#656b75"], [2.4, -0.9, "#656b75"], [2.4, 0.8, "#7b818d"],
      [-0.9, -2.4, "#656b75"], [0.9, -2.4, "#7b818d"], [-0.9, 2.4, "#7b818d"], [0.9, 2.4, "#656b75"],
      [-1.8, -1.8, "#707682"], [1.8, -1.8, "#707682"], [-1.8, 1.8, "#707682"], [1.8, 1.8, "#707682"]]) {
      vox(g, 1.15, 0.9, 1.15, rx, 0, rz, col);
    }
    vox(g, 3.6, 0.75, 0.85, 0, 0, 0, "#5c3b24");
    vox(g, 0.85, 0.75, 3.6, 0, 0.25, 0, "#4a2e1b");
    vox(g, 1.8, 1.1, 1.8, 0, 0.8, 0, "#ff681a", { emissive: "#ff4800", emissiveIntensity: 0.75 });
    vox(g, 1.2, 1.2, 1.2, 0, 1.7, 0, "#ff9e24", { emissive: "#ff7a00", emissiveIntensity: 0.75 });
    tip(g, 0, 2.7, 0, 3.4);
  } else if (kind === "pine") {
    vox(g, 1.6, 2.6, 1.6, 0, 0, 0, "#6d4526");
    vox(g, 6.4, 2.6, 6.4, 0, 2.2, 0, "#2a6e3e");
    vox(g, 4.8, 2.5, 4.8, 0, 4.5, 0, "#338348");
    vox(g, 3.2, 2.4, 3.2, 0, 6.7, 0, "#3e9b54");
    vox(g, 1.4, 1.4, 1.4, 0, 8.9, 0, "#50b364");
  } else if (kind === "apple-tree") {
    vox(g, 1.8, 4.2, 1.8, 0, 0, 0, "#6d4526");
    vox(g, 6.2, 3.6, 6.2, 0, 3.8, 0, "#3d8b41");
    vox(g, 4.6, 2.0, 4.6, 0, 7.1, 0, "#4ca34f");
    for (const [ax, ay, az] of [[-2.7, 5.2, 2.2], [2.4, 4.6, 2.6], [1.4, 6.6, -2.5], [-1.8, 5.8, -2.7], [2.8, 5.7, -0.5]]) {
      vox(g, 0.85, 0.85, 0.85, ax, ay, az, "#e0343a");
    }
  } else if (kind === "flowers") {
    vox(g, 6.6, 1.5, 4.6, 0, 0, 0, "#8f5b2e");
    vox(g, 5.6, 1.1, 3.6, 0, 0.9, 0, "#4e9442");
    for (const [fx, fz, col] of [[-1.8, -0.7, "#e64f78"], [-0.5, 0.6, "#ffcb3c"], [0.9, -0.6, "#55a3ff"], [2.0, 0.5, "#f5f5f5"], [-1.6, 0.9, "#c468eb"], [1.3, 1.0, "#ff7846"]]) {
      vox(g, 0.9, 0.9, 0.9, fx, 1.9, fz, col);
      vox(g, 0.4, 0.4, 0.4, fx, 2.7, fz, "#ffe466");
    }
  } else if (kind === "sheep") {
    vox(g, 3.4, 2.4, 4.4, 0, 1.1, -0.2, "#f3efe6");
    vox(g, 4.0, 1.6, 3.6, 0, 1.5, -0.2, "#faf7f0");
    vox(g, 1.9, 1.9, 2.0, 0, 2.1, 2.1, "#3d3834"); // dark face
    vox(g, 0.7, 0.6, 0.8, -1.2, 2.8, 1.9, "#3d3834");
    vox(g, 0.7, 0.6, 0.8, 1.2, 2.8, 1.9, "#3d3834");
    vox(g, 1.2, 0.7, 1.2, 0, 3.8, 2.0, "#faf7f0"); // wool topknot
    for (const [lx, lz] of [[-1.1, 1.1], [1.1, 1.1], [-1.1, -1.4], [1.1, -1.4]]) vox(g, 0.65, 1.2, 0.65, lx, 0, lz, "#3d3834");
  } else if (kind === "dog") {
    vox(g, 2.6, 2.1, 4.2, 0, 1.1, -0.2, "#c68b4a");
    vox(g, 2.8, 0.6, 1.4, 0, 2.3, 1.2, "#d63b3b"); // red collar
    vox(g, 2.4, 2.2, 2.2, 0, 2.6, 2.0, "#d49b57"); // head
    vox(g, 1.2, 0.9, 1.1, 0, 2.5, 3.2, "#e8be85"); // muzzle
    vox(g, 0.55, 0.45, 0.45, 0, 3.1, 3.65, "#231d19"); // nose
    vox(g, 0.65, 1.2, 0.9, -1.35, 2.8, 1.8, "#8a5624");
    vox(g, 0.65, 1.2, 0.9, 1.35, 2.8, 1.8, "#8a5624");
    for (const [lx, lz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.4], [0.85, -1.4]]) vox(g, 0.65, 1.2, 0.65, lx, 0, lz, "#b3793b");
    const tail = new THREE.Group();
    tail.position.set(0, 2.6, -2.2);
    vox(tail, 0.6, 1.8, 0.6, 0, 0, -0.3, "#d49b57");
    g.add(tail);
    g.userData.tail = tail;
  } else if (kind === "wagon") {
    vox(g, 5.4, 1.8, 6.4, 0, 1.0, 0, "#8f5b2e"); // bed
    for (const [wx, wz] of [[-3.0, 1.8], [3.0, 1.8], [-3.0, -1.8], [3.0, -1.8]]) vox(g, 0.6, 1.9, 1.9, wx, 0, wz, "#4e341c");
    vox(g, 0.5, 4.2, 0.5, -2.4, 2.8, 2.6, "#66401e");
    vox(g, 0.5, 4.2, 0.5, 2.4, 2.8, 2.6, "#66401e");
    vox(g, 0.5, 4.2, 0.5, -2.4, 2.8, -2.6, "#66401e");
    vox(g, 0.5, 4.2, 0.5, 2.4, 2.8, -2.6, "#66401e");
    // Produce inside
    vox(g, 1.8, 1.2, 1.8, -1.1, 2.7, 0.6, "#e87028"); // carrots
    vox(g, 1.6, 1.2, 1.6, 1.1, 2.7, -0.5, "#d8333a"); // apples
    vox(g, 1.4, 1.1, 1.5, 0.8, 2.7, 1.2, "#469e46"); // greens
    // Striped awning
    for (let i = -2; i <= 2; i++) vox(g, 1.15, 0.6, 6.0, i * 1.15, 6.8, 0, i % 2 === 0 ? "#d93d44" : "#fff7ea");
  }

  g.userData.flames = flames;
  return g;
}

function buildFallbackPerson(piece, mats) {
  const { vox } = createInstancedBuilder(mats);
  const g = new THREE.Group();
  const flames = [];
  const look = piece.look ?? {};
  const shirt = piece.vestment ?? look.shirt ?? look.dress ?? "#4c72a6";
  const isChild = /boy|girl/.test(piece.id);
  const s = isChild ? 0.85 : 1.0;

  vox(g, 1.3 * s, 1.1 * s, 1.3 * s, -0.85 * s, 0, 0, look.shoes ?? "#241b15");
  vox(g, 1.3 * s, 1.1 * s, 1.3 * s, 0.85 * s, 0, 0, look.shoes ?? "#241b15");
  vox(g, 3.2 * s, 2.6 * s, 2.1 * s, 0, 1.1 * s, 0, shirt);
  if (look.belt) vox(g, 3.3 * s, 0.5 * s, 2.2 * s, 0, 2.1 * s, 0, look.belt);
  vox(g, 2.7 * s, 2.4 * s, 2.5 * s, 0, 3.7 * s, 0, look.skin ?? "#efc6a0");
  vox(g, 2.9 * s, 0.85 * s, 2.7 * s, 0, 5.65 * s, -0.1 * s, look.hair ?? "#4a2c1a");
  vox(g, 0.45 * s, 0.45 * s, 0.25 * s, -0.6 * s, 4.7 * s, 1.25 * s, look.eyes ?? "#2b2016");
  vox(g, 0.45 * s, 0.45 * s, 0.25 * s, 0.6 * s, 4.7 * s, 1.25 * s, look.eyes ?? "#2b2016");

  if (/candle|taper/.test(piece.id)) {
    vox(g, 0.45, 2.1, 0.45, 1.9 * s, 1.9 * s, 1.1 * s, "#fff7df");
    const sp = haloSprite(1.9 * s, 4.2 * s, 1.1 * s, 1.9);
    flames.push(sp);
    g.add(sp);
  } else if (/cross/.test(piece.id)) {
    vox(g, 0.35, 3.4, 0.35, 1.8 * s, 1.4 * s, 0.9 * s, "#e4b232");
    vox(g, 1.4, 0.35, 0.35, 1.8 * s, 4.0 * s, 0.9 * s, "#e4b232");
  }
  g.userData.flames = flames;
  return g;
}

function buildFoodPiece(foodId) {
  const model = buildFood(foodId);
  const cells = foodToScene(model);
  const g = new THREE.Group();
  if (!cells.length) return g;
  const im = new THREE.InstancedMesh(getBox(), new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0.04 }), cells.length);
  im.castShadow = true;
  im.receiveShadow = true;
  im.frustumCulled = false;
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  cells.forEach(([x, y, z, hex], i) => {
    o.position.set(x, y, z);
    o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    im.setColorAt(i, col.set(hex));
  });
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  const fit = 6.5 / Math.max(model.size[0], model.size[1]);
  im.scale.setScalar(fit);
  g.add(im);
  return g;
}

const LIT_ITEMS = new Set(["taper", "votive", "advent-wreath", "jack-o-lantern", "paschal-candle"]);

/** The figure itself (no shadow): his drawing (in a pose, when asked and drawn), else a sculpted animal, a made prop or
 *  a simple stand-in. */
function buildInner(piece, models, mats, { pose = null } = {}) {
  const lit = LIT_ITEMS.has(piece.item);
  let inner = null;
  const body = bodyOf(piece.id);
  if (pose && body && pose !== ownPoseOf(piece.id)) {
    const pm = poseModel(body, pose, models);
    if (pm) inner = meshFromVox(pm.slug, models[pm.slug], piece, mats, { frames: pm.frames });
  }
  if (!inner && body && pose === ownPoseOf(piece.id) && models[`${body}-poses`]) {
    // His one-file-per-body poses win over the older single drawings, when that frame is drawn.
    const pm = poseModel(body, pose, models);
    if (pm?.frames) inner = meshFromVox(pm.slug, models[pm.slug], piece, mats, { frames: pm.frames });
  }
  for (const slug of inner ? [] : piece.vox ?? []) {
    if (models[slug]) {
      inner = meshFromVox(slug, models[slug], piece, mats, { lit });
      if (inner) break;
    }
  }
  if (!inner && piece.item) {
    const m = itemModel(piece.item);
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `diorama-${piece.item}`, m, piece, mats, { lit });
  }
  if (!inner && piece.belfry) { // Bell Tower's towers and props, made in code until he uploads his
    const m = belfryModel(piece.belfry);
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `belfry-${piece.belfry}`, m, piece, mats);
  }
  if (!inner && piece.garden) { // Garden Givers' scenery props and animals, made in code until he uploads his
    const m = gardenModel(piece.garden);
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `garden-${piece.garden}`, m, piece, mats);
  }
  if (!inner && piece.church) { // Candle Rack's crib, Mary's statue and the Lourdes grotto, made in code until he uploads his
    const m = voxModel(churchVox(piece.church));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `church-${piece.church}`, m, piece, mats);
  }
  if (!inner && piece.kitchen) { // Convent Kitchen's hearth, dome oven, pot rack, gingerbread house and St. Joseph's table, made in code until he uploads his
    const m = voxModel(kitchenVox(piece.kitchen));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `kitchen-${piece.kitchen}`, m, piece, mats);
  }
  if (!inner && piece.match) { // Saints Match's table things (lighthouse, sailboat, icon lamp, quill, staff, signpost, turtle, corn, pumpkins, egg basket, ashes bowl), made in code until he uploads his
    const m = voxModel(matchVox(piece.match));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `match-${piece.match}`, m, piece, mats);
  }
  if (!inner && piece.procession) { // Procession!'s road things (market stall, crates, gates, arches, canopy, float, luminarias, carpet, tilma, staffs), made in code until he uploads his
    const m = voxModel(processionVox(piece.procession));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `procession-${piece.procession}`, m, piece, mats);
  }
  if (!inner && piece.belltower) { // Bell Tower's tower things (bunting, anchor, cactus, ivy wall, banners, sets of bells), made in code until he uploads his
    const m = voxModel(belltowerVox(piece.belltower));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `belltower-${piece.belltower}`, m, piece, mats);
  }
  if (!inner && piece.usher) { // Mass Usher's church things (Adoration candles, pew bows, banner poles, crosses, tetrapod…), made in code until he uploads his
    const m = voxModel(usherVox(piece.usher));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `usher-${piece.usher}`, m, piece, mats);
  }
  if (!inner && piece.carry) { // Mass Porter's carried props (box of candles, book, sack of flour), made in code until he uploads his
    const m = voxModel(carryVox(piece.carry));
    if (m) inner = meshFromVox(piece.vox?.[0] ?? `porter-${piece.carry}`, m, piece, mats);
  }
  if (!inner && piece.animal) {
    const av = animalVariantById(piece.animal);
    if (av) {
      const b = createInstancedBuilder(mats);
      inner = buildAnimalGroup(THREE, av, { box: getBox(), mat: b.mat, basicMat: b.basicMat, fit: 7.8 });
    }
  }
  if (!inner && piece.food) inner = buildFoodPiece(piece.food);
  if (!inner && piece.procedural) inner = buildProcedural(piece.procedural, mats);
  if (!inner) inner = buildFallbackPerson(piece, mats);
  return inner;
}

/** Which drawing a piece would use (so the scene rebuilds a figure when his upload arrives). */
export function modelSig(piece, models, pose = null) {
  const body = bodyOf(piece?.id);
  const pm = pose && body ? poseModel(body, pose, models) : null;
  if (pm) return `${pm.slug}:${pm.frames ?? "all"}`;
  return piece?.vox?.find((slug) => models[slug]) ?? "fallback";
}

export function buildPieceObject(piece, models = {}, mats = new Map(), { pose = null } = {}) {
  const wrap = new THREE.Group();
  const inner = buildInner(piece, models, mats, { pose });

  // Subtle circular contact shadow beneath each figurine.
  const shadowMat = mats.get("shadow") ?? new THREE.MeshBasicMaterial({ color: "#1c2330", transparent: true, opacity: 0.16, depthWrite: false });
  mats.set("shadow", shadowMat);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 16), shadowMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.11;
  disc.userData.skipStyle = true;
  wrap.add(disc);

  const ripMat = mats.get("ripple") ?? new THREE.MeshBasicMaterial({ color: "#eefbff", transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false });
  mats.set("ripple", ripMat);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(2.3, 3.2, 20), ripMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.visible = false;
  ripple.renderOrder = 3;
  ripple.userData.skipStyle = true;
  wrap.add(ripple);

  wrap.add(inner);

  wrap.userData.disc = disc;
  wrap.userData.ripple = ripple;
  wrap.userData.hand = inner.userData.hand ?? null;
  wrap.userData.inner = inner;
  wrap.userData.bounds = inner.userData.bounds ?? null;
  wrap.userData.frames = inner.userData.frames ?? [];
  wrap.userData.fps = inner.userData.fps ?? 4;
  wrap.userData.flames = inner.userData.flames ?? [];
  wrap.userData.emitters = inner.userData.emitters ?? [];
  wrap.userData.bell = inner.userData.bell ?? null;
  wrap.userData.tail = inner.userData.tail ?? null;
  return wrap;
}

/** Build an uploaded MagicaVoxel (.vox) backdrop sized 1:1 (80×12–20×24–36) or half-scale auto-fit along North rim. */
function buildBackdropVox(model) {
  const all = model.vox.frames.flatMap((_, f) => toScene(model.vox, f));
  if (!all.length) return null;
  const minX = Math.min(...all.map((c) => c[0])), maxX = Math.max(...all.map((c) => c[0]));
  const minY = Math.min(...all.map((c) => c[1]));
  const minZ = Math.min(...all.map((c) => c[2])), maxZ = Math.max(...all.map((c) => c[2]));
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, baseY = minY - 0.5;
  const spanX = maxX - minX + 1, spanZ = maxZ - minZ + 1;
  const scale = spanX >= 60 ? Math.min(1, 96 / spanX) : (BOARD_W / Math.max(1, spanX));

  const g = new THREE.Group();
  g.scale.setScalar(scale);
  g.position.set(0, 0, -BOARD_W / 2 - (spanZ * scale) / 2 - 0.6);

  const box = getBox(), o = new THREE.Object3D(), col = new THREE.Color();
  const frames = model.vox.frames.map((_, f) => {
    const cells = toScene(model.vox, f).map(([x, y, z, c]) => [x - cx, y - baseY, z - cz, c]);
    const fr = new THREE.Group();
    if (cells.length) {
      const im = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0.04 }), cells.length);
      im.castShadow = true;
      im.receiveShadow = true;
      cells.forEach(([x, y, z, c], i) => {
        o.position.set(x, y, z);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
        im.setColorAt(i, col.set(c));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      fr.add(im);
    }
    fr.visible = f === 0;
    g.add(fr);
    return fr;
  });
  g.userData.frames = frames;
  g.userData.fps = model.fps ?? 4;
  return g;
}

// Procedural 15 Toybox worlds live in ./stages.js (populateToyboxBoard).

// ── Spots to decorate (spots.js): the real place of each one on the backdrop that is up ──
const BACK = -BOARD_W / 2 - 2.2, FRONT = -BOARD_W / 2 + 7; // the backdrop stands behind FRONT
/** Where each spot is: { id: { kind, x, y, z, s } }. y is the hanging point (hang, wall: the middle) or the surface (roof).
 *  `style` is our own backdrop's layout; without one (his upload) the spots are found from the backdrop's shape. */
export function findSpots(boardGroup, style = null) {
  boardGroup.updateMatrixWorld(true);
  const solid = [];
  boardGroup.traverse((o) => { if (o.isMesh && !o.userData.isFloorTile && !o.material?.transparent) solid.push(o); });
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(), from = new THREE.Vector3();
  const cast = (x, y, z, dy, dz) => {
    ray.set(from.set(x, y, z), dir.set(0, dy, dz));
    return ray.intersectObjects(solid, false)[0]?.point ?? null;
  };
  const top = (x, under = 90) => { // the highest ground at x (below `under`), and the middle of it from front to back
    const hits = [];
    for (let z = FRONT - 0.5; z > BACK - 24; z -= 0.8) { const p = cast(x, under, z, -1, 0); if (p) hits.push([p.y, z]); }
    if (!hits.length) return null;
    const y = Math.max(...hits.map((h) => h[0])), flat = hits.filter((h) => h[0] > y - 0.2);
    return { y, z: flat.reduce((n, h) => n + h[1], 0) / flat.length };
  };
  let layout = LAYOUTS[style] ?? null;
  if (!layout) {
    const tops = [];
    for (let x = -BOARD_W / 2 + 2; x <= BOARD_W / 2 - 2; x += 2) { const t = top(x); if (t) tops.push([x, t.y]); }
    layout = autoLayout(tops);
  }
  const out = {};
  for (const [id, at] of Object.entries(layout ?? {})) {
    const kind = SPOT_KIND[id];
    if (at.hang) { out[id] = { kind, x: at.hang[0], y: at.hang[1], z: BACK + at.hang[2], s: at.s }; continue; }
    if (kind === "roof") { const t = top(at.x, at.under); if (t) out[id] = { kind, x: at.x, y: t.y, z: t.z, s: at.s }; continue; }
    // On a wall: in front of whatever sticks out most behind the decoration, so no corner of it sinks in.
    const r = at.s * 0.32, fronts = [];
    let y = at.y;
    if (!cast(at.x, y, FRONT, 0, -1)) { // a gap there (an arch, a fence): the first solid place down from the top
      for (y = (top(at.x)?.y ?? 0) - 0.5; y > 0.5 && !cast(at.x, y, FRONT, 0, -1);) y -= 0.5;
    }
    for (const dx of [-r, 0, r]) for (const dy of [-r, 0, r]) { const p = cast(at.x + dx, y + dy, FRONT, 0, -1); if (p) fronts.push(p.z); }
    if (fronts.length) out[id] = { kind: "wall", x: at.x, y, z: Math.max(...fronts), s: at.s };
  }
  return out;
}

/** Fit a drawn piece to a spot: no bigger than its room, hung from its top (hang, wall) or standing (roof). Returns its
 *  height, and where its origin goes: the top for what hangs, its feet on a roof. */
function fitToSpot(group, spot) {
  const bs = collectBoxes(group, [group.userData.bubble].filter(Boolean));
  if (!bs.length) return { h: 0, y: spot.y, z: spot.z };
  const lo = (k) => Math.min(...bs.map((b) => b[k])), hi = (k) => Math.max(...bs.map((b) => b[k]));
  const x0 = lo("x0"), x1 = hi("x1"), y0 = lo("y0"), y1 = hi("y1"), z0 = lo("z0"), z1 = hi("z1");
  const k = Math.min(1, spot.s / (x1 - x0), (spot.s * (spot.kind === "roof" ? 1.25 : 1)) / (y1 - y0));
  const inner = group.userData.inner, h = (y1 - y0) * k, roof = spot.kind === "roof";
  inner.scale.multiplyScalar(k);
  inner.position.multiplyScalar(k);
  inner.position.x -= ((x0 + x1) / 2) * k;
  inner.position.z -= ((z0 + z1) / 2) * k;
  inner.position.y -= (roof ? y0 : y1) * k;
  if (group.userData.bubble) group.userData.bubbleY = (roof ? h : 0) + 4;
  return { h, y: spot.kind === "wall" ? spot.y + h / 2 : spot.y, z: spot.kind === "wall" ? spot.z + ((z1 - z0) * k) / 2 + 0.05 : spot.z };
}

let spotTex = null;
function getSpotTex() {
  if (spotTex) return spotTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.3, "rgba(255,226,110,0.85)");
  g.addColorStop(1, "rgba(255,201,60,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  x.strokeStyle = "#16c79a";
  x.lineWidth = 9;
  x.beginPath();
  x.arc(64, 64, 42, 0, Math.PI * 2);
  x.stroke();
  spotTex = new THREE.CanvasTexture(c);
  return spotTex;
}

/** Put a carried item in a figure's hands: at his hand marker when the pose has one, else held in front. */
function attachHeld(wrap, itemPiece, models, mats) {
  const hb = wrap.userData.bounds;
  const holderH = hb?.h ?? 6.5;
  const inner = buildInner(itemPiece, models, mats);
  let itemH = inner.userData.bounds?.h;
  if (!itemH) {
    const b = new THREE.Box3().setFromObject(inner);
    itemH = Math.max(0.5, b.max.y - b.min.y);
  }
  const k = Math.min(1, (holderH * holdSize(itemPiece)) / itemH);
  inner.scale.multiplyScalar(k);
  const objH = itemH * k;
  const hand = wrap.userData.hand;
  if (hand) inner.position.set(hand.x, hand.y - objH * 0.35, hand.z);
  else inner.position.set(0, holderH * 0.42 - objH * 0.35, hb ? hb.d / 2 + 0.8 : 2.6);
  wrap.add(inner);
  wrap.userData.held = inner;
  wrap.userData.heldFrames = inner.userData.frames ?? [];
  wrap.userData.flames = [...(wrap.userData.flames ?? []), ...(inner.userData.flames ?? [])];
  wrap.userData.emitters = [...(wrap.userData.emitters ?? []), ...(inner.userData.emitters ?? [])];
}

// Emoji speech bubbles, drawn once per emoji on a little canvas.
const bubbleTex = new Map();
function getBubbleTex(e) {
  if (bubbleTex.has(e)) return bubbleTex.get(e);
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#ffffff";
  x.strokeStyle = "#2b3445";
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(36, 8); x.lineTo(92, 8); x.quadraticCurveTo(120, 8, 120, 36); x.lineTo(120, 70);
  x.quadraticCurveTo(120, 98, 92, 98); x.lineTo(76, 98); x.lineTo(64, 120); x.lineTo(52, 98); x.lineTo(36, 98);
  x.quadraticCurveTo(8, 98, 8, 70); x.lineTo(8, 36); x.quadraticCurveTo(8, 8, 36, 8);
  x.closePath();
  x.fill();
  x.stroke();
  x.font = "60px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#2b3445";
  x.fillText(e, 64, 56);
  const t = new THREE.CanvasTexture(c);
  bubbleTex.set(e, t);
  return t;
}
function attachBubble(wrap, e) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: getBubbleTex(e), transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = 20;
  sp.scale.set(6.4, 6.4, 1);
  const y = (wrap.userData.bounds?.h ?? 6.5) + 4;
  sp.position.set(0, y, 0);
  wrap.add(sp);
  wrap.userData.bubble = sp;
  wrap.userData.bubbleY = y;
}

export function createDioramaScene(canvas, { onTapTile, onTapPiece, onTapSpot, onTimeTick } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 1, 600);
  const mats = new Map();

  const hemi = new THREE.HemisphereLight("#fff8eb", "#566378", 0.92);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffe8be", 0.95);
  sun.position.set(42, 76, 48);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -64;
  sun.shadow.camera.right = 64;
  sun.shadow.camera.top = 64;
  sun.shadow.camera.bottom = -64;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const rim = new THREE.DirectionalLight("#c8ddff", 0.3);
  rim.position.set(-48, 36, -50);
  scene.add(rim);

  // Pool of 6 reusable PointLights so many lamps/candles stay 60fps on phones
  const lightPool = Array.from({ length: 6 }, () => {
    const pl = new THREE.PointLight("#ffcc66", 0, 48, 1.45);
    pl.castShadow = false;
    scene.add(pl);
    return pl;
  });

  const atmosphere = createAtmosphereSystem(scene, { hemi, sun, rim });

  const boardGroup = new THREE.Group();
  scene.add(boardGroup);

  const piecesGroup = new THREE.Group();
  scene.add(piecesGroup);

  const hitPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(BOARD_W, BOARD_W),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitPlane.rotation.x = -Math.PI / 2;
  hitPlane.position.y = 0.05;
  scene.add(hitPlane);

  // Selection ring (golden when selecting, sky-teal when in place/move mode)
  const ringGroup = new THREE.Group();
  ringGroup.visible = false;
  ringGroup.userData.skipStyle = true;
  const ringMat = new THREE.MeshBasicMaterial({ color: "#ffc93c" });
  const bar = (w, d, x, z) => {
    const m = new THREE.Mesh(getBox(), ringMat);
    m.scale.set(w, 0.35, d);
    m.position.set(x, 0.25, z);
    m.userData.skipStyle = true;
    ringGroup.add(m);
  };
  bar(9.2, 0.65, 0, -4.3);
  bar(9.2, 0.65, 0, 4.3);
  bar(0.65, 8.6, -4.3, 0);
  bar(0.65, 8.6, 4.3, 0);
  scene.add(ringGroup);

  // The glowing spots on the backdrop: shown only while she holds something that fits there.
  let spots = {};
  const spotGroup = new THREE.Group();
  scene.add(spotGroup);
  function showSpots(ids = []) {
    const want = ids.filter((id) => spots[id]);
    if (want.join() === spotGroup.children.map((m) => m.userData.spot).join()) return want.length;
    spotGroup.clear();
    for (const id of want) {
      const sp = spots[id];
      const mark = new THREE.Group();
      mark.userData.spot = id;
      mark.position.set(sp.x, sp.kind === "wall" ? sp.y : sp.kind === "roof" ? sp.y + 2.4 : sp.y - sp.s / 2, sp.z + (sp.kind === "roof" ? 0 : 1.6));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: getSpotTex(), transparent: true, depthTest: false, depthWrite: false }));
      glow.renderOrder = 18;
      glow.raycast = () => {};
      const hit = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.spot = id;
      mark.add(glow, hit);
      spotGroup.add(mark);
    }
    return want.length;
  }

  const placedMap = new Map();
  const puffs = [];
  let currentSig = null;
  let currentBaseId = BASES[0].id;
  let boardMeta = { tileHeights: null, waterDepths: null, waterTiles: [], emissiveWindows: [], theaterRig: null, stageLights: [], stageClouds: [], dustMotes: null, autoFadeObjs: [] };
  let time = 0;

  const floorHeight = (gx, gz) => boardMeta?.tileHeights?.[gx]?.[gz] ?? 0;

  // Orbit camera state
  const DEFAULT_CAM = { theta: 0.64, phi: 0.72, dist: 140 };
  const THEATER_CAM = { theta: 0.0, phi: 1.24, dist: 128 };
  const target = { ...DEFAULT_CAM };
  const camState = { ...DEFAULT_CAM };
  let lookUp = 0; // 0…1: lean back and up while the spots on the backdrop glow, so the roofs are in view
  const updateCamera = () => {
    const narrow = camera.aspect < 0.8 ? 1 : 0; // a phone held upright: look further toward the backdrop, so both roof ends fit
    const r = camState.dist * (1 + (0.2 + 0.12 * narrow) * lookUp);
    const sinPhi = Math.sin(camState.phi);
    camera.position.set(
      Math.sin(camState.theta) * sinPhi * r,
      Math.cos(camState.phi) * r,
      Math.cos(camState.theta) * sinPhi * r
    );
    camera.lookAt(0, 6 + 9 * lookUp, -3 - (5 + 17 * narrow) * lookUp);
  };

  function refreshStyle() {
    const cfg = atmosphere.getConfig();
    applyRenderStyle([boardGroup, piecesGroup], cfg.style);
    canvas.classList.toggle("pixel-mode", cfg.style === "pixel");
  }

  function setAtmosphere(cfg) {
    const prevStyle = atmosphere.getConfig().style;
    atmosphere.setConfig(cfg, currentBaseId);
    const next = atmosphere.getConfig();
    if (boardMeta.theaterRig) {
      boardMeta.theaterRig.setCurtain(next.curtain);
      boardMeta.theaterRig.setSpotBrightness(next.lightBoost);
    }
    if (prevStyle !== next.style) {
      refreshStyle();
      resize();
    }
  }

  function setBase(baseOrId, models = {}) {
    const baseObj = typeof baseOrId === "string" ? (baseById(baseOrId) ?? BASES[0]) : (baseOrId ?? BASES[0]);
    const prevBaseId = currentBaseId;
    currentBaseId = baseObj.id;
    const hasCustom = !!(baseObj.backdropSlug && models?.[baseObj.backdropSlug]);
    const sig = `${baseObj.id}:${baseObj.style}:${baseObj.backdropSlug}:${hasCustom ? "vox" : "proc"}:${JSON.stringify(baseObj.palette)}`;
    if (currentSig === sig) return;
    currentSig = sig;
    if (currentBaseId === "theater" && prevBaseId !== "theater") Object.assign(target, THEATER_CAM);
    else if (prevBaseId === "theater" && currentBaseId !== "theater") Object.assign(target, DEFAULT_CAM);
    boardMeta = populateToyboxBoard(boardGroup, baseObj, models, mats, { buildBackdropVox });
    spots = findSpots(boardGroup, hasCustom ? null : baseObj.style);
    showSpots([]);
    const cfg = atmosphere.getConfig();
    atmosphere.setConfig(cfg, currentBaseId);
    if (boardMeta.theaterRig) {
      boardMeta.theaterRig.setCurtain(cfg.curtain);
      boardMeta.theaterRig.setSpotBrightness(cfg.lightBoost);
    }
    refreshStyle();
  }

  function syncPlaced(items, models, { popUid = null } = {}) {
    const keep = new Set(items.map((x) => x.uid));
    for (const [uid, rec] of placedMap.entries()) {
      if (!keep.has(uid)) {
        piecesGroup.remove(rec.group);
        placedMap.delete(uid);
      }
    }
    let builtNew = false;
    const byUid = new Map(items.map((x) => [x.uid, x]));
    // Floors first, then each level up, so a figure on top knows how tall what it stands on is.
    const depthOf = (it) => { let n = 0; for (let t = it; t?.on && n < 20; t = byUid.get(t.on)) n++; return n; };
    const ordered = items.map((it) => [depthOf(it), it]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    for (const item of ordered) {
      const piece = pieceById(item.id);
      if (!piece) continue;
      const spot = item.spot ? spots[item.spot] : null;
      if (item.spot && !spot) { // this backdrop has nowhere for it (a plain tabletop): kept in the save, not shown
        const gone = placedMap.get(item.uid);
        if (gone) { piecesGroup.remove(gone.group); placedMap.delete(item.uid); }
        continue;
      }
      const under = item.on ? byUid.get(item.on) : null;
      const underPiece = under ? pieceById(under.id) : null;
      let pose = item.pose ?? null;
      if (!pose && underPiece) {
        // A rider sits down on a pew, a horse or the wagon, once he has drawn that body sitting.
        const body = bodyOf(piece.id);
        if (body && canStack(underPiece, piece).sit && poseModel(body, "sit", models)) pose = "sit";
      }
      const held = item.hold ? pieceById(item.hold) : null;
      const sig = [modelSig(piece, models, pose), pose ?? "", item.hold ?? "", held ? modelSig(held, models) : "", item.say ?? "", spot ? `${item.spot}:${spot.s}:${spot.y}:${spot.z}` : ""].join("|");
      let rec = placedMap.get(item.uid);
      if (!rec || rec.id !== item.id || rec.sig !== sig) {
        builtNew = true;
        const prevPop = rec?.pop ?? 0, prevHop = rec?.hop ?? 0;
        if (rec) piecesGroup.remove(rec.group);
        const group = buildPieceObject(piece, models, mats, { pose });
        if (held) attachHeld(group, held, models, mats);
        if (item.say) attachBubble(group, item.say);
        // The solid boxes of the drawing: a figure on top stands on what is really under its feet.
        const hung = spot ? fitToSpot(group, spot) : null;
        const boxes = collectBoxes(group, [group.userData.held].filter(Boolean));
        group.userData.uid = item.uid;
        group.traverse((o) => { o.userData.uid = item.uid; });
        piecesGroup.add(group);
        rec = { group, boxes, id: item.id, sig, item, pose, gx: item.gx, gz: item.gz, rot: item.rot, pop: item.uid === popUid ? 1 : prevPop, hop: prevHop, ring: 0, lift: 0, hung };
        placedMap.set(item.uid, rec);
      }
      rec.item = item;
      rec.pose = pose;
      rec.spot = spot;
      if (spot) {
        Object.assign(rec, { gx: 0, gz: 0, rot: item.rot, on: null, seat: rec.hung.y, wDepth: 0 });
        rec.group.userData.disc.visible = false;
        rec.group.userData.ripple.visible = false;
        rec.group.position.set(spot.x, rec.hung.y, rec.hung.z);
        rec.group.rotation.set(0, (item.rot * Math.PI) / 2, 0);
        continue;
      }
      rec.gx = item.gx;
      rec.gz = item.gz;
      rec.rot = item.rot;
      rec.on = under ? under.uid : null;
      const underRec = under ? placedMap.get(under.uid) : null;
      const wDepth = under ? 0 : (boardMeta.waterDepths?.[item.gx]?.[item.gz] ?? 0);
      rec.seat = underRec ? underRec.seat + standHeight(underRec.boxes, footprintHalf(rec.boxes)) : floorHeight(item.gx, item.gz) - wDepth;
      rec.wDepth = wDepth;
      if (rec.group.userData.disc) rec.group.userData.disc.visible = !under && wDepth === 0;
      if (rec.group.userData.ripple) {
        rec.group.userData.ripple.visible = !under && wDepth > 0;
        rec.group.userData.ripple.position.y = wDepth + 0.08;
      }
      rec.group.position.set(tileCoord(item.gx), rec.seat, tileCoord(item.gz));
      rec.group.rotation.y = (item.rot * Math.PI) / 2;
      rec.group.traverse((o) => { o.userData.gx = item.gx; o.userData.gz = item.gz; });
    }
    if (builtNew && atmosphere.getConfig().style !== "studio") refreshStyle();
  }

  function setSelection(gx, gz, mode = "select", uid = null) {
    const up = placedMap.get(uid);
    if (up?.spot) { // up on the backdrop: a small ring at its feet
      const roof = up.spot.kind === "roof";
      ringGroup.visible = true;
      ringGroup.userData.size = 0.75;
      ringGroup.position.set(up.spot.x, roof ? up.hung.y + 0.06 : up.hung.y - up.hung.h - 0.6, up.hung.z);
      ringMat.color.set(mode === "select" ? "#ffc93c" : "#16c79a");
      return;
    }
    ringGroup.userData.size = 1;
    if (gx == null || gz == null) {
      ringGroup.visible = false;
      return;
    }
    ringGroup.visible = true;
    ringGroup.position.set(tileCoord(gx), floorHeight(gx, gz) + 0.06, tileCoord(gz));
    ringMat.color.set(mode === "place" || mode === "move" ? "#16c79a" : "#ffc93c");
  }

  function hop(uid) {
    const rec = placedMap.get(uid);
    if (!rec) return;
    if (rec.spot && rec.spot.kind !== "roof") { rec.ring = 1; return; } // what hangs swings
    rec.hop = 1;
    if (rec.group.userData.bell) rec.ring = 1;
  }

  // Pointer orbit / pinch / tap handling
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const activePointers = new Map();
  let dragStart = null;
  let lastSingle = null;
  let lastPinchDist = null;
  let moved = 0;

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture?.(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY };
      lastSingle = { x: e.clientX, y: e.clientY };
      moved = 0;
      lastPinchDist = null;
    } else if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastSingle = null;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1 && lastSingle) {
      const dx = e.clientX - lastSingle.x;
      const dy = e.clientY - lastSingle.y;
      lastSingle = { x: e.clientX, y: e.clientY };
      moved = Math.max(moved, Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y));
      target.theta -= dx * 0.009;
      target.phi = Math.max(0.42, Math.min(1.38, target.phi - dy * 0.007));
    } else if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist) {
        target.dist = Math.max(76, Math.min(176, target.dist - (d - lastPinchDist) * 0.25));
      }
      lastPinchDist = d;
      moved = 99;
    }
  });

  const endPointer = (e) => {
    const wasSingle = activePointers.size === 1 && dragStart && moved <= 9;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 1) {
      const [rem] = activePointers.values();
      lastSingle = { ...rem };
    }
    if (!wasSingle) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);

    const pieceHits = ray.intersectObjects(piecesGroup.children, true);
    const spotHit = ray.intersectObjects(spotGroup.children, true)[0];
    if (spotHit && !(pieceHits[0]?.distance < spotHit.distance)) { onTapSpot?.(spotHit.object.userData.spot); return; }
    if (pieceHits.length) {
      const uid = pieceHits[0].object.userData.uid;
      const rec = placedMap.get(uid);
      if (rec) {
        onTapPiece?.(uid, rec.gx, rec.gz);
        return;
      }
    }
    const floorHits = ray.intersectObjects(boardGroup.children, false).filter((h) => h.object.userData?.isFloorTile);
    if (floorHits.length) {
      const { gx, gz } = floorHits[0].object.userData;
      if (gx >= 0 && gx < GRID && gz >= 0 && gz < GRID) { onTapTile?.(gx, gz); return; }
    }
    const tileHits = ray.intersectObject(hitPlane, false);
    if (tileHits.length) {
      const pt = tileHits[0].point;
      const gx = Math.floor(pt.x / CELL + GRID / 2);
      const gz = Math.floor(pt.z / CELL + GRID / 2);
      if (gx >= 0 && gx < GRID && gz >= 0 && gz < GRID) onTapTile?.(gx, gz);
    }
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    target.dist = Math.max(76, Math.min(176, target.dist + e.deltaY * 0.08));
  }, { passive: false });

  function resize() {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    if (atmosphere.getConfig().style === "pixel") {
      renderer.setPixelRatio(1);
      renderer.setSize(Math.max(160, Math.floor(w / 4)), Math.max(90, Math.floor(h / 4)), false);
    } else {
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    }
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1.1 ? Math.min(52, 38 / Math.max(0.72, camera.aspect)) : 38;
    camera.updateProjectionMatrix();
  }

  let raf = 0, last = performance.now();
  const loop = (now) => {
    const dt = document.hidden ? 0 : Math.min(0.08, (now - last) / 1000);
    last = now;
    time += dt;

    atmosphere.update(dt, time, currentBaseId);
    const atmCfg = atmosphere.getConfig();
    if (atmCfg.cycle && onTimeTick) onTimeTick(atmCfg.time);

    const dusk = atmosphere.getDuskFactor();
    const boost = atmCfg.lightBoost ?? 1;

    // Gentle shimmering waves on water/surf tiles
    for (const wt of boardMeta.waterTiles) {
      wt.mesh.position.y = wt.baseY + Math.sin(time * 2.4 + wt.gx * 0.7 + wt.gz * 0.6) * 0.08;
    }

    // Floating clouds above & around Cloud Kingdom
    for (const sc of boardMeta.stageClouds ?? []) {
      sc.group.position.x = sc.baseX + Math.sin(time * 0.25 + sc.phase) * 6.5;
      sc.group.position.y = sc.baseY + Math.cos(time * 0.7 + sc.phase) * 0.85;
    }

    // Floating golden dust motes in Puppet Theater spotlight beams
    if (boardMeta.dustMotes) {
      const attr = boardMeta.dustMotes.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += dt * 0.7;
        arr[i] += Math.sin(time + i) * dt * 0.35;
        if (arr[i + 1] > 28) arr[i + 1] = 1.5;
      }
      attr.needsUpdate = true;
    }

    // Auto-fade overhead front theater valance when user tilts high overhead
    for (const obj of boardMeta.autoFadeObjs ?? []) {
      obj.visible = camState.phi >= 0.94;
    }

    // Architectural glowing windows / stars brighten at dusk
    for (const ew of boardMeta.emissiveWindows) {
      if (ew.mesh?.material?.emissiveIntensity !== undefined) {
        ew.mesh.material.emissiveIntensity = (0.18 + dusk * 0.85) * ew.mult * Math.min(1.5, boost);
      }
    }

    camState.theta += (target.theta - camState.theta) * Math.min(1, dt * 14);
    camState.phi += (target.phi - camState.phi) * Math.min(1, dt * 14);
    camState.dist += (target.dist - camState.dist) * Math.min(1, dt * 14);
    lookUp += ((spotGroup.children.length && currentBaseId !== "theater" ? 1 : 0) - lookUp) * Math.min(1, dt * 6);
    updateCamera();

    if (ringGroup.visible) {
      const pulse = 1 + 0.03 * Math.sin(time * 6);
      const size = pulse * (ringGroup.userData.size ?? 1);
      ringGroup.scale.set(size, 1, size);
    }
    spotGroup.children.forEach((m, i) => { m.children[0].scale.setScalar(7.4 + Math.sin(time * 5 + i) * 1.1); });

    const bgFrames = boardGroup.userData.backdropFrames;
    if (bgFrames?.length > 1) {
      const k = Math.floor(time * (boardGroup.userData.backdropFps ?? 4)) % bgFrames.length;
      bgFrames.forEach((f, i) => { f.visible = i === k; });
    }

    const lightCandidates = [];
    for (const sl of boardMeta.stageLights) {
      const flick = sl.flicker ? 0.88 + 0.12 * Math.sin(time * 10 + sl.x) : 1;
      lightCandidates.push({
        color: sl.color,
        intensity: sl.intensity * (0.45 + dusk * 0.95) * boost * flick,
        distance: sl.distance,
        x: sl.x,
        y: sl.y,
        z: sl.z,
      });
    }

    for (const rec of placedMap.values()) {
      const ud = rec.group.userData;
      const frames = ud.frames;
      if (frames?.length > 1) {
        const k = Math.floor(time * (ud.fps ?? 4)) % frames.length;
        frames.forEach((f, i) => { f.visible = i === k; });
      }
      if (ud.inner) {
        ud.baseInnerY ??= ud.inner.position.y;
        if (frames?.length === 1 && rec.pose === "sit") {
          const ph = rec.gx * 1.7 + rec.gz * 2.3;
          const s = Math.sin(time * 2.5 + ph), w = Math.sin(time * 1.55 + ph * 1.7);
          ud.inner.position.y = ud.baseInnerY + Math.max(0, s) * 0.14;
          ud.inner.scale.set(1 - s * 0.02, 1 + s * 0.035, 1 - s * 0.02);
          ud.inner.rotation.set(Math.sin(time * 1.15 + ph) * 0.025, 0, w * 0.05);
        } else {
          ud.inner.position.y = ud.baseInnerY;
          ud.inner.scale.set(1, 1, 1);
          ud.inner.rotation.set(0, 0, 0);
        }
      }
      if (ud.heldFrames?.length > 1) {
        const k = Math.floor(time * 4) % ud.heldFrames.length;
        ud.heldFrames.forEach((f, i) => { f.visible = i === k; });
      }
      if (ud.bubble) ud.bubble.position.y = ud.bubbleY + Math.sin(time * 2.4 + rec.gx) * 0.35;

      const glow = rec.item?.glow ?? 1;
      for (const sp of ud.flames ?? []) {
        const b = sp.userData.flameBase ?? 2.0;
        const k = b * Math.max(0, glow) * (0.9 + 0.2 * Math.sin(time * 11 + sp.id));
        sp.visible = glow > 0.02;
        sp.scale.set(k, k, 1);
      }

      const lSpec = lightSpecOf(rec.item?.id) || (rec.item?.hold ? lightSpecOf(rec.item.hold) : null);
      if (lSpec && glow > 0.02) {
        const flick = lSpec.flicker ? 0.86 + 0.14 * Math.sin(time * 12 + rec.gx * 3 + rec.gz) * Math.cos(time * 7) : 1;
        lightCandidates.push({
          color: lSpec.color,
          intensity: lSpec.intensity * glow * (0.38 + dusk * 1.15) * boost * flick,
          distance: lSpec.distance,
          x: rec.group.position.x,
          y: rec.group.position.y + (rec.spot && rec.spot.kind !== "roof" ? -rec.hung.h / 2 : lSpec.y),
          z: rec.group.position.z,
        });
      }

      if (ud.tail) ud.tail.rotation.z = Math.sin(time * 9) * 0.45;
      if (ud.bell) {
        if (rec.ring > 0) {
          rec.ring = Math.max(0, rec.ring - dt * 0.7);
          ud.bell.rotation.z = Math.sin(time * 18) * 0.42 * rec.ring;
        } else {
          ud.bell.rotation.z *= Math.max(0, 1 - dt * 6);
        }
      }
      if (rec.spot && rec.spot.kind !== "roof") {
        rec.ring = Math.max(0, rec.ring - dt * 0.55);
        rec.group.rotation.z = Math.sin(time * 9) * 0.38 * rec.ring * rec.ring;
      }
      for (const em of ud.emitters ?? []) {
        if (em.fr.visible && time >= (rec.nextPuff ?? 0) && puffs.length < 24) {
          rec.nextPuff = time + 0.22;
          const worldAt = em.local.clone();
          em.fr.localToWorld(worldAt);
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: getSmokeTex(), transparent: true, depthWrite: false, opacity: 0.7 }));
          sp.position.copy(worldAt);
          scene.add(sp);
          puffs.push({ sp, life: 0, seed: Math.random() * 6 });
        }
      }
      rec.lift = 0;
      if (rec.pop > 0) {
        rec.pop = Math.max(0, rec.pop - dt * 3.2);
        const s = 1 + Math.sin(rec.pop * Math.PI) * 0.35;
        rec.group.scale.set(s, 1 / Math.sqrt(s), s);
      } else if (rec.hop > 0) {
        rec.hop = Math.max(0, rec.hop - dt * 2.2);
        rec.lift = Math.sin((1 - rec.hop) * Math.PI) * 3.6;
        const s = 1 + Math.sin((1 - rec.hop) * Math.PI) * 0.14;
        rec.group.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
      } else {
        rec.group.scale.set(1, 1, 1);
      }
    }
    // A figure on a horse, pew or wagon rides along when it hops; ground shadow and water ripple stay at surface level.
    for (const rec of placedMap.values()) {
      let up = rec.lift;
      for (let t = placedMap.get(rec.on), n = 0; t && n < 20; t = placedMap.get(t.on), n++) up += t.lift;
      rec.group.position.y = (rec.seat ?? 0) + up;

      const ud = rec.group.userData;
      const sy = rec.group.scale.y || 1, sx = rec.group.scale.x || 1, sz = rec.group.scale.z || 1;
      if (ud.disc && ud.disc.visible) {
        ud.disc.position.y = (0.11 - up) / sy;
        const sh = Math.max(0.55, 1 - up * 0.08);
        ud.disc.scale.set(sh / sx, sh / sz, 1);
      }
      if (ud.ripple && ud.ripple.visible) {
        ud.ripple.position.y = ((rec.wDepth ?? 0) + 0.08 - up) / sy;
        const rs = (0.94 + 0.1 * Math.sin(time * 3.2 + rec.gx + rec.gz)) * (1 + up * 0.05);
        ud.ripple.scale.set(rs / sx, rs / sz, 1);
      }
    }

    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt;
      p.sp.position.y += dt * 2.1;
      p.sp.position.x += Math.sin(p.life * 2.5 + p.seed) * dt * 0.5;
      const k = 1.6 + p.life * 1.4;
      p.sp.scale.set(k, k, 1);
      p.sp.material.opacity = 0.72 * Math.max(0, 1 - p.life / 2.2);
      if (p.life >= 2.2) {
        scene.remove(p.sp);
        p.sp.material.dispose();
        puffs.splice(i, 1);
      }
    }

    // Assign top 6 pooled PointLights
    lightCandidates.sort((a, b) => b.intensity - a.intensity);
    for (let i = 0; i < lightPool.length; i++) {
      const pl = lightPool[i];
      const src = lightCandidates[i];
      if (src && src.intensity > 0.02) {
        pl.color.set(src.color);
        pl.intensity = src.intensity;
        pl.distance = src.distance;
        pl.position.set(src.x, src.y, src.z);
      } else {
        pl.intensity = 0;
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  resize();
  raf = requestAnimationFrame(loop);

  return {
    setBase,
    setAtmosphere,
    getAtmosphere: () => atmosphere.getConfig(),
    syncPlaced,
    setSelection,
    showSpots,
    /** Screen position (px inside the canvas) of a spot's middle, or null. */
    spotToScreen: (id) => {
      const sp = spots[id];
      if (!sp) return null;
      const v = new THREE.Vector3(sp.x, sp.kind === "wall" ? sp.y : sp.kind === "roof" ? sp.y + 2.4 : sp.y - sp.s / 2, sp.z).project(camera);
      return { x: (v.x * 0.5 + 0.5) * canvas.clientWidth, y: (-v.y * 0.5 + 0.5) * canvas.clientHeight };
    },
    hop,
    zoomBy: (delta) => { target.dist = Math.max(76, Math.min(186, target.dist + delta)); },
    resetCamera: () => { Object.assign(target, currentBaseId === "theater" ? THEATER_CAM : DEFAULT_CAM); },
    resize,
    /** Screen position (px inside the canvas) of a tile's middle, or of a placed piece's body. */
    tileToScreen: (gx, gz, lift = 0) => {
      const v = new THREE.Vector3(tileCoord(gx), floorHeight(gx, gz) + lift, tileCoord(gz)).project(camera);
      return { x: (v.x * 0.5 + 0.5) * canvas.clientWidth, y: (-v.y * 0.5 + 0.5) * canvas.clientHeight };
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}

/** Bake crisp PNG data URL thumbnails for shelf cards using one temporary offscreen WebGL context. */
export function renderThumbnails(pieces, models) {
  const out = {};
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(128, 128, false);
  } catch {
    return out;
  }
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", "#5a6880", 1.05));
  const sun = new THREE.DirectionalLight("#ffe8be", 0.55);
  sun.position.set(14, 24, 18);
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 100);
  const mats = new Map();
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  for (const piece of pieces) {
    const obj = buildPieceObject(piece, models, mats);
    scene.add(obj);
    let maxDim, cy;
    const b = obj.userData.bounds;
    if (b) {
      maxDim = Math.max(5.2, b.w, b.h, b.d);
      cy = b.h * 0.5;
    } else {
      box.setFromObject(obj);
      box.getSize(size);
      box.getCenter(center);
      maxDim = Math.max(5.2, size.x, size.y, size.z);
      cy = center.y;
    }
    const dist = maxDim * 2.35;
    cam.position.set(dist * 0.55, cy + dist * 0.42, dist * 0.78);
    cam.lookAt(0, cy, 0);
    renderer.render(scene, cam);
    try {
      out[piece.id] = renderer.domElement.toDataURL("image/png");
    } catch { /* ignore */ }
    scene.remove(obj);
  }

  renderer.dispose();
  renderer.forceContextLoss?.();
  return out;
}

/** Turntable 3D spotlight renderer inside the Prize Box modal. */
export function createSpotlight(canvas, piece, models, { pose = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const w = canvas.clientWidth || 240, h = canvas.clientHeight || 220;
  renderer.setSize(w, h, false);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#fff9ec", "#566378", 1.05));
  const sun = new THREE.DirectionalLight("#ffdf9e", 0.65);
  sun.position.set(12, 24, 16);
  scene.add(sun);

  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.9, 1.4, 8),
    new THREE.MeshLambertMaterial({ color: "#efc246" })
  );
  ped.position.y = -0.7;
  scene.add(ped);

  const obj = buildPieceObject(piece, models, new Map(), { pose });
  scene.add(obj);

  const b = obj.userData.bounds;
  let maxDim, cy;
  if (b) {
    maxDim = Math.max(5.5, b.w, b.h, b.d);
    cy = b.h * 0.5;
  } else {
    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3(), center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    maxDim = Math.max(5.5, size.x, size.y, size.z);
    cy = center.y;
  }
  const cam = new THREE.PerspectiveCamera(34, w / h, 0.5, 100);
  const dist = maxDim * 2.35;
  cam.position.set(0, cy + dist * 0.36, dist * 0.92);
  cam.lookAt(0, cy, 0);

  let raf = 0, last = performance.now(), angle = 0;
  const tick = (now) => {
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    angle += dt * 1.35;
    obj.rotation.y = angle;
    const ud = obj.userData;
    if (ud.frames?.length > 1) {
      const k = Math.floor((now / 1000) * (ud.fps ?? 4)) % ud.frames.length;
      ud.frames.forEach((f, i) => { f.visible = i === k; });
    }
    if (ud.tail) ud.tail.rotation.z = Math.sin(angle * 4) * 0.45;
    if (ud.bell) ud.bell.rotation.z = Math.sin(angle * 3) * 0.25;
    for (const sp of ud.flames ?? []) {
      const b = sp.userData.flameBase ?? 2.0;
      const s = b * (0.9 + 0.2 * Math.sin(angle * 8 + sp.id));
      sp.scale.set(s, s, 1);
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}

/** Rotating miniature 3D tabletop preview of an unlocked diorama world inside the Prize Box modal. */
export function createBaseSpotlight(canvas, baseObj, models = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const w = canvas.clientWidth || 240, h = canvas.clientHeight || 220;
  renderer.setSize(w, h, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(baseObj?.palette?.sky ?? "#dbeeff");
  scene.add(new THREE.HemisphereLight("#fff8eb", "#566378", 0.98));
  const sun = new THREE.DirectionalLight("#ffe8be", 0.6);
  sun.position.set(36, 70, 42);
  scene.add(sun);

  const boardGroup = new THREE.Group();
  const mats = new Map();
  populateToyboxBoard(boardGroup, baseObj, models, mats, { buildBackdropVox });
  scene.add(boardGroup);

  const cam = new THREE.PerspectiveCamera(36, w / h, 1, 500);
  cam.position.set(0, 88, 122);
  cam.lookAt(0, 5, -6);

  let raf = 0, last = performance.now(), angle = 0.45;
  const tick = (now) => {
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    angle += dt * 0.65;
    boardGroup.rotation.y = angle;
    const bgFrames = boardGroup.userData.backdropFrames;
    if (bgFrames?.length > 1) {
      const k = Math.floor((now / 1000) * (boardGroup.userData.backdropFps ?? 4)) % bgFrames.length;
      bgFrames.forEach((f, i) => { f.visible = i === k; });
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}
