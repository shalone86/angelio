// 3D Voxel Kitchen Scene for Parish Kitchen (three.js r128, global THREE from vendor/three-r128.min.js).
// Loads Shalone's canonical .vox characters and optional custom food .vox uploads from /api/art,
// and renders all 27 approved high-resolution food voxels shrunk cleanly for the counter.
import { createWalker, stepLength, boundsOf, walkFrame } from "./kit/walk.js";
import { readVox, toScene as voxToScene } from "./vox.js";
import { recolor, isPriest } from "./looks.js";
import { buildFood, foodToScene, FOOD_CATALOG, VoxelGrid, tex } from "./food-voxels.js";
import { INGREDIENTS, STATIONS, ING_MAP } from "./recipes.js";
import { currentStep, neededIngredients } from "./kitchen.js";
import { styleById } from "./styles.js";
import { buildDecor } from "./decor.js";
import { buildChefSign } from "./chef-signs.js";

const CHAR_SCALE = 0.36; // 8-voxel character -> 2.88 game units tall
const ING_DIVISOR = 6.0;
const DISH_DIVISOR = 6.5;

const FOOD_SLUG_MAP = Object.fromEntries(FOOD_CATALOG.map((f) => [f.id, f.slug]));

export const MODELS = [
  "chef-idle",
  "kitchen-server-idle",
  "kitchen-server-walk",
  "man-idle",
  "woman-idle",
  "nun-idle",
  "monk-idle",
  "man-beard-idle",
  "priest-idle",
  "grandmother-idle",
  "grandfather-idle",
  "child-girl-idle",
  "saint-euphrosynos-idle",
  "saint-paschal-idle",
  "saint-lawrence-idle",
  "saint-hildegard-idle",
  "saint-zita-idle",
  "saint-martha-idle",
  "saint-benedict-idle",
  "server-idle",
  "server-walk",
  // the chefs' own variations (tools/char-variation.py kitchen_chef): his heads, plus a sign on the head or held up beside it
  ...["sister", "novice", "autochop", "fastcook", "autoskillet", "automeasure", "autobake", "autoplate", "patient", "brigid", "elizabeth", "honoratus", "anthony"].map((c) => `kitchen-chef-${c}-idle`),
  ...FOOD_CATALOG.map((f) => f.slug),
];

const ART_ORIGIN =
  typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

export async function loadModels(names = MODELS) {
  const out = {};
  let list = {};
  const bases =
    typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
      ? ["", "https://angelio.org"]
      : [ART_ORIGIN];

  let chosenBase = bases[0];
  for (const base of bases) {
    try {
      const r = await fetch(`${base}/api/art`);
      if (r.ok) {
        list = (await r.json()).voxels ?? {};
        chosenBase = base;
        break;
      }
    } catch {
      /* try next */
    }
  }

  await Promise.all(
    names
      .filter((n) => list[n])
      .map(async (n) => {
        try {
          const r = await fetch(`${chosenBase}/api/art/vox?slug=${encodeURIComponent(n)}&v=${encodeURIComponent(list[n].saved)}`);
          if (r.ok) out[n] = { vox: readVox(await r.arrayBuffer()), fps: list[n].fps ?? 4 };
        } catch {
          /* fallback */
        }
      })
  );
  return out;
}

/** The close view (a kid tapping a chef to see who it is): the camera in front of him at his height, backing off for a narrow picture. */
export const CLOSE_AT = { x: 0, y: -1.5, z: 5.6 }; // on the floor in front of the counter, clear of the stations
export function closeShot(at, aspect = 1, { h = 5.2, w = 4.6, fov = 42, lift = 0.12 } = {}) {
  const half = Math.tan((fov * Math.PI) / 360), dist = Math.max(h / 2 / half, w / 2 / (half * Math.max(0.3, aspect))) * 1.08;
  const look = { x: at.x, y: at.y + h * 0.42, z: at.z };
  return { look, pos: { x: look.x, y: look.y + dist * lift, z: look.z + dist * Math.sqrt(1 - lift * lift) }, dist };
}

// `narrow`: one of two counters side by side (Play together), so a tall thin canvas still fits the whole kitchen across.
export function createKitchenScene(canvas, { models = {}, onContextLost, narrow = false, styleId = "classic", closeUp = false } = {}) {
  const THREE = window.THREE;
  const st = styleById(styleId).scene;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(st.bg ?? 0xf6ede0);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 10.6, 11.4);
  camera.lookAt(0, 1.35, 0.25);

  // Lights
  scene.add(new THREE.HemisphereLight(0xfffcf5, 0x82759a, 0.92));
  const sun = new THREE.DirectionalLight(0xfff1dc, 0.84);
  sun.position.set(7.5, 14, 9.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 36;
  sun.shadow.camera.left = -8.5;
  sun.shadow.camera.right = 8.5;
  sun.shadow.camera.top = 8.5;
  sun.shadow.camera.bottom = -8.5;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xffe0b5, 0.28);
  rim.position.set(-8, 6, -6);
  scene.add(rim);

  const unitGeo = new THREE.BoxGeometry(1, 1, 1);
  const matCache = new Map();
  const getMat = (color, em = 0, emI = 0, opacity = 1) => {
    const k = `${color}_${em}_${emI}_${opacity}`;
    if (!matCache.has(k)) {
      matCache.set(
        k,
        new THREE.MeshLambertMaterial({
          color,
          emissive: em || 0x000000,
          emissiveIntensity: em ? emI : 0,
          transparent: opacity < 1,
          opacity,
        })
      );
    }
    return matCache.get(k);
  };

  function addVox(parent, x, y, z, sx, sy, sz, color, em, emI, opacity) {
    const m = new THREE.Mesh(unitGeo, getMat(color, em, emI, opacity));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = opacity === undefined || opacity >= 1;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function createInstancedFromCells(cells) {
    if (!cells.length) return new THREE.Group();
    const mat = new THREE.MeshLambertMaterial();
    const im = new THREE.InstancedMesh(unitGeo, mat, cells.length);
    im.frustumCulled = false;
    im.castShadow = true;
    im.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < cells.length; i++) {
      const [x, y, z, hex] = cells[i];
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, col.set(hex));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  }

  function disposeGroup(g) {
    while (g.children.length > 0) {
      const c = g.children[0];
      g.remove(c);
      c.traverse((child) => {
        if (child.isInstancedMesh && child.material) child.material.dispose?.();
      });
    }
  }

  let liquidHoneyCells = null;
  function getLiquidHoneyCells() {
    if (!liquidHoneyCells) {
      const v = new VoxelGrid();
      v.ovalDisc(0, 0, 0, 6.2, 5.4, tex("#d97706", 0.05));
      v.ovalDisc(0, 0, 1, 4.6, 3.8, tex("#f59e0b", 0.05));
      v.ovalDisc(-0.5, -0.4, 1, 3.0, 2.4, "#fbbf24");
      // Glossy honey swirl & specular highlights
      v.line([-2, -1, 2], [2, 1, 2], "#f59e0b", 2);
      v.line([-1, 2, 2], [2, -2, 2], "#fbbf24", 1);
      v.set(-1, -1, 2, "#fef3c7");
      v.set(1, 0, 2, "#fef3c7");
      v.set(0, 1, 2, "#fde68a");
      // Small satellite droplets
      v.disc(-5, -3, 0, 1.3, "#f59e0b");
      v.disc(5, 3, 0, 1.1, "#fbbf24");
      liquidHoneyCells = foodToScene(v.toModel());
    }
    return liquidHoneyCells;
  }

  let bareButterCells = null;
  function getBareButterCells() {
    if (!bareButterCells) {
      const v = new VoxelGrid();
      const bTop = tex("#fef08a", 0.04);
      const bSide = tex("#facc15", 0.05);
      const bShade = tex("#eab308", 0.04);
      // Stick of butter starting cleanly at z = 0 (no ceramic dish)
      v.box(0, 2, 0, 10, 7, 3, bSide);
      v.box(0, 2, 4, 10, 7, 4, bTop);
      v.box(0, 2, 0, 10, 2, 3, bShade);
      v.box(1, 6, 4, 9, 7, 4, "#fef9c3");
      // Two small fanned butter pats in front
      v.box(0, 0, 0, 2, 1, 2, "#fde047");
      v.box(0, 0, 3, 2, 1, 3, "#fef9c3");
      v.box(4, -1, 0, 6, 0, 2, "#facc15");
      v.box(4, -1, 3, 6, 0, 3, "#fef08a");
      bareButterCells = foodToScene(v.toModel());
    }
    return bareButterCells;
  }

  let meltedButterCells = null;
  function getMeltedButterCells() {
    if (!meltedButterCells) {
      const v = new VoxelGrid();
      v.ovalDisc(0, 0, 0, 7.4, 6.8, tex("#facc15", 0.04));
      v.ovalDisc(0, 0, 0, 6.0, 5.4, "#fde047");
      v.ovalDisc(0, 0, 1, 5.2, 4.4, tex("#fef08a", 0.03));
      // Glossy melted sheen & tiny sizzling bubbles
      v.ovalDisc(-1.2, -1.0, 1, 2.2, 1.6, "#fef9c3");
      v.set(3, 2, 2, "#fef9c3");
      v.set(-3, 2, 2, "#fde047");
      v.set(2, -3, 1, "#ffffff");
      meltedButterCells = foodToScene(v.toModel());
    }
    return meltedButterCells;
  }

  function getPrepCells(foodId, { melted = false } = {}) {
    if (foodId === "honey") return getLiquidHoneyCells();
    if (foodId === "butter") return melted ? getMeltedButterCells() : getBareButterCells();
    const slug = FOOD_SLUG_MAP[foodId];
    const custom = slug ? models[slug] : null;
    return custom ? voxToScene(custom.vox, 0) : foodToScene(buildFood(foodId));
  }

  function buildFoodMesh(foodId, divisor = DISH_DIVISOR, extraScale = 1) {
    const slug = FOOD_SLUG_MAP[foodId];
    const custom = slug ? models[slug] : null;
    const cells = custom ? voxToScene(custom.vox, 0) : foodToScene(buildFood(foodId));
    const mesh = createInstancedFromCells(cells);
    const s = (CHAR_SCALE / divisor) * extraScale;
    mesh.scale.setScalar(s);
    return mesh;
  }

  function buildCutFoodMesh(foodId, cutLevel = 0, divisor = DISH_DIVISOR, extraScale = 1, { prep = false, melted = false } = {}) {
    if (!prep && cutLevel <= 0) return buildFoodMesh(foodId, divisor, extraScale);
    const cells = prep ? getPrepCells(foodId, { melted }) : getPrepCells(foodId);
    const s = (CHAR_SCALE / divisor) * extraScale;
    const isFluid = prep && (foodId === "honey" || (foodId === "butter" && melted));
    if (cutLevel <= 0 || isFluid) {
      const mesh = createInstancedFromCells(cells);
      mesh.scale.setScalar(s);
      return mesh;
    }
    const group = new THREE.Group();
    if (cutLevel === 1) {
      for (const dir of [-1, 1]) {
        const part = cells.filter(([x]) => (dir < 0 ? x < 0 : x >= 0));
        if (!part.length) continue;
        const m = createInstancedFromCells(part);
        m.scale.setScalar(s);
        const pivot = new THREE.Group();
        pivot.position.x = dir * 2.2 * s;
        pivot.rotation.z = -dir * 0.22;
        pivot.add(m);
        group.add(pivot);
      }
    } else {
      for (const qx of [-1, 1]) {
        for (const qz of [-1, 1]) {
          const part = cells.filter(([x, , z]) => (qx < 0 ? x < 0 : x >= 0) && (qz < 0 ? z < 0 : z >= 0));
          if (!part.length) continue;
          const m = createInstancedFromCells(part);
          m.scale.set(s, s * 0.72, s);
          m.position.set(qx * 2.5 * s, 0, qz * 2.5 * s);
          m.rotation.y = qx * 0.35 + qz * 0.25;
          group.add(m);
        }
      }
    }
    return group;
  }

  function buildCharActor(slugCandidates, look, vestment = null) {
    const slug = slugCandidates.find((s) => models[s]);
    const g = new THREE.Group();
    g.scale.setScalar(CHAR_SCALE);
    if (!slug) return { group: g, frames: [], fps: 4, hasModel: false };

    const rec = models[slug];
    const priest = isPriest(slug);
    const all = rec.vox.frames.flatMap((_, f) => voxToScene(rec.vox, f));
    const mid = (k) => (all.length ? (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2 : 0);
    const cx = mid(0);
    const cz = mid(2);

    const frames = rec.vox.frames.map((_, f) => {
      const cells = voxToScene(rec.vox, f).map(([x, y, z, hex]) => {
        const mapped = look?.voxelMap?.[String(hex).toLowerCase()];
        return [x - cx, y, z - cz, mapped ?? recolor(hex, look, priest ? vestment : null)];
      });
      const mesh = createInstancedFromCells(cells);
      mesh.visible = f === 0;
      g.add(mesh);
      return mesh;
    });
    // a walking model steps by the ground covered (kit/walk.js: walkStep, walker), not by its own fps
    const walkStep = /-walk/.test(slug) ? stepLength(slug, boundsOf(all), frames.length) : 0;
    return { group: g, frames, fps: rec.fps ?? 4, hasModel: true, walkStep, walker: createWalker() };
  }

  // ── 1. KITCHEN ARCHITECTURE ──
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // Subtle tiled floor
  addVox(envGroup, 0, -1.72, 0.2, 18, 0.36, 14, st.floorA ?? 0x353c5c);
  for (let gx = -7; gx <= 7; gx += 2) {
    for (let gz = -4; gz <= 6; gz += 2) {
      if ((Math.abs(gx + gz) / 2) % 2 === 0) {
        addVox(envGroup, gx, -1.52, gz, 1.9, 0.04, 1.9, st.floorB ?? 0x424b70);
      }
    }
  }

  // Plaster & wainscot back wall + timber posts + themed canopy crown
  addVox(envGroup, 0, 2.7, -4.2, 14.2, 8.2, 0.6, st.wall ?? 0xdfd9cf);
  addVox(envGroup, 0, 0.4, -3.88, 13.8, 3.6, 0.14, st.wainscot ?? 0x82759a);
  addVox(envGroup, -6.8, 2.7, -3.9, 0.55, 8.4, 0.7, st.post ?? 0x222e53);
  addVox(envGroup, 6.8, 2.7, -3.9, 0.55, 8.4, 0.7, st.post ?? 0x222e53);
  addVox(envGroup, 0, 6.2, -3.2, 14.8, 0.85, 2.8, st.canopy ?? 0x7d2953);
  addVox(envGroup, 0, 5.68, -1.85, 14.8, 0.32, 0.32, st.canopyTrim ?? 0x222e53);

  // Decorative canopy valance (stripes, scallops, or bunting), herb sprigs & corner lanterns
  if (st.awning === "stripes") {
    for (let i = 0; i < 10; i++) {
      const col = i % 2 === 0 ? st.canopy : st.canopyAccent;
      addVox(envGroup, -6.66 + i * 1.48, 5.36, -1.85, 1.46, 0.42, 0.24, col);
    }
  } else if (st.awning === "scallop") {
    for (let i = 0; i < 9; i++) {
      const bx = -6.0 + i * 1.5;
      addVox(envGroup, bx, 5.34, -1.85, 1.42, 0.42, 0.24, i % 2 === 0 ? st.canopy : st.canopyAccent);
      addVox(envGroup, bx, 5.06, -1.85, 0.92, 0.24, 0.22, st.canopyTrim);
    }
  } else if (st.awning === "bunting") {
    addVox(envGroup, 0, 5.44, -1.85, 14.2, 0.14, 0.2, st.canopyAccent);
    const cols = [st.canopy, st.canopyAccent, 0xb52b4c, st.counterTrim];
    for (let i = 0; i < 11; i++) {
      const bx = -6.2 + i * 1.24;
      addVox(envGroup, bx, 5.2, -1.85, 0.9, 0.42, 0.22, cols[i % cols.length]);
      addVox(envGroup, bx, 4.92, -1.85, 0.45, 0.24, 0.2, cols[(i + 1) % cols.length]);
    }
  }
  if (st.herbs) {
    for (const hx of [-5.1, -4.4, 4.7, 5.4]) {
      addVox(envGroup, hx, 5.28, -2.02, 0.12, 0.46, 0.12, st.post ?? 0x4a3524);
      addVox(envGroup, hx, 4.86, -2.02, 0.44, 0.48, 0.34, 0x3e7a48);
      addVox(envGroup, hx + 0.1, 4.62, -2.02, 0.28, 0.32, 0.24, 0x5ca365);
    }
  }
  if (st.lanterns) {
    for (const lx of [-5.75, 5.75]) {
      addVox(envGroup, lx, 5.34, -1.96, 0.1, 0.45, 0.1, st.canopyTrim ?? 0xd4a442);
      addVox(envGroup, lx, 4.98, -1.96, 0.46, 0.12, 0.46, st.canopyTrim ?? 0xd4a442);
      addVox(envGroup, lx, 4.66, -1.96, 0.38, 0.52, 0.38, 0xffe48a, 0xffc640, 0.85);
      addVox(envGroup, lx, 4.35, -1.96, 0.46, 0.12, 0.46, st.canopyTrim ?? 0xd4a442);
    }
  }

  // Sunlit arched kitchen window (right-center)
  addVox(envGroup, 2.8, 3.6, -3.88, 3.2, 2.4, 0.22, st.trimDark ?? 0x222e53);
  addVox(envGroup, 2.8, 3.6, -3.8, 2.7, 1.9, 0.16, st.windowGlow ?? 0xffcaa8, st.windowGlow ?? 0xffcaa8, 0.55);
  addVox(envGroup, 2.8, 3.6, -3.72, 0.16, 1.95, 0.16, st.trimDark ?? 0x222e53);
  addVox(envGroup, 2.8, 3.7, -3.72, 2.75, 0.16, 0.16, st.trimDark ?? 0x222e53);

  // Back-left window + spice shelf
  addVox(envGroup, -4.4, 3.8, -3.88, 1.4, 2.1, 0.22, st.trimDark ?? 0x222e53);
  addVox(envGroup, -4.4, 3.8, -3.8, 0.98, 1.65, 0.16, 0xf5f8ff, st.windowGlow ?? 0xffcaa8, 0.35);
  addVox(envGroup, -2.0, 2.8, -3.76, 2.6, 0.18, 0.55, st.post ?? 0x8b5a2b);
  addVox(envGroup, -2.7, 3.15, -3.72, 0.36, 0.52, 0.36, 0xd97706);
  addVox(envGroup, -2.0, 3.1, -3.72, 0.42, 0.42, 0.42, 0x2ea86b);
  addVox(envGroup, -1.3, 3.18, -3.72, 0.34, 0.58, 0.34, 0xe64539);

  // The style's own kitchen: things on the wall, the shelf, the windows' view, the sills and the awning, and a little life (decor.js)
  const decor = buildDecor(THREE, scene, { style: styleId });

  // Main kitchen counter (top surface at y = 1.075)
  addVox(envGroup, 0, -0.45, 0.3, 10.6, 2.3, 6.6, st.counterBase ?? 0x82759a);
  addVox(envGroup, 0, 0.85, 0.3, 11.0, 0.45, 7.0, st.counterTop ?? 0xfff0e7);
  addVox(envGroup, 0, 0.58, 3.76, 11.0, 0.18, 0.18, st.counterTrim ?? 0x222e53);
  if (st.counterPanels) {
    for (const px of [-3.4, 0, 3.4]) {
      addVox(envGroup, px, -0.25, 3.63, 2.55, 1.2, 0.08, st.counterTrim ?? 0x222e53);
      addVox(envGroup, px, -0.25, 3.67, 2.15, 0.86, 0.06, st.canopyAccent ?? 0xfff0e7);
    }
    for (const cx of [-5.2, 5.2]) {
      addVox(envGroup, cx, 0.42, 3.68, 0.36, 0.65, 0.24, st.counterTrim ?? 0x222e53);
    }
  }

  function attachApron(actor) {
    const ap = st.chef;
    if (!ap || !actor?.hasModel || !actor?.group) return;
    const group = actor.group;
    // Fitted bib apron sized strictly to the chibi torso (y = 0.6..2.8), leaving the head/eyes completely clear
    addVox(group, 0, 1.75, 0.72, 2.5, 1.55, 0.28, ap.apron);
    addVox(group, -0.9, 2.68, 0.66, 0.44, 0.55, 0.24, ap.apronTrim);
    addVox(group, 0.9, 2.68, 0.66, 0.44, 0.55, 0.24, ap.apronTrim);
    addVox(group, 0, 1.85, 0.78, 2.9, 0.34, 0.3, ap.apronTrim);
    addVox(group, 0, 1.28, 0.84, 1.15, 0.62, 0.2, ap.pocket ?? ap.apronTrim);
    addVox(group, 0, 1.85, -0.72, 1.15, 0.42, 0.28, ap.bow ?? ap.apronTrim);
  }

  // ── 2. CANONICAL CHEF & SERVER (.vox) ──
  const chefRoot = new THREE.Group();
  const chefY = closeUp ? CLOSE_AT.y : 1.08; // (the close view: he stands on the floor in front of the counter, facing you)
  chefRoot.position.set(closeUp ? CLOSE_AT.x : -0.2, chefY, closeUp ? CLOSE_AT.z : -3.25);
  scene.add(chefRoot);
  let chefActor = null;

  let chefSign = null; // the chef's plaque on the back wall (chef-signs.js): swapped when the chef changes
  function setChef(chefObj) {
    chefSign?.dispose(); chefSign = buildChefSign(THREE, scene, chefObj.id, { closeUp });
    if (chefActor?.group) chefRoot.remove(chefActor.group);
    const look = st.chef?.voxelMap
      ? { ...(chefObj.look ?? {}), voxelMap: { ...(chefObj.look?.voxelMap ?? {}), ...st.chef.voxelMap } }
      : chefObj.look;
    chefActor = buildCharActor(chefObj.models, look, chefObj.vestment);
    attachApron(chefActor);
    chefRoot.add(chefActor.group);
  }

  // Server slides in from right to pick up served dishes
  const serverGroup = new THREE.Group();
  serverGroup.position.set(16, 1.08, 0.45);
  serverGroup.rotation.y = -Math.PI / 2;
  serverGroup.visible = false;
  scene.add(serverGroup);

  const serverLook = { hair: "#2e1d12", skin: "#efc6a0", eyes: "#2a1a10", shirt: st.canopy ?? "#7d2953", belt: st.counterTrim ?? "#4a2c1a", shoes: "#1b1410" };
  const serverIdle = buildCharActor(["kitchen-server-idle", "server-idle"], serverLook);
  const serverWalk = buildCharActor(["kitchen-server-walk", "server-walk", "kitchen-server-idle", "server-idle"], serverLook);
  attachApron(serverIdle);
  attachApron(serverWalk);
  serverWalk.group.visible = false;
  serverGroup.add(serverIdle.group, serverWalk.group);

  const serverTray = new THREE.Group();
  serverTray.position.set(0, 0.92, 1.25);
  addVox(serverTray, 0, 0, 0, 1.5, 0.1, 1.5, st.counterTrim ?? 0xffffff);
  addVox(serverTray, 0, 0.06, 0, 1.32, 0.04, 1.32, st.counterTop ?? 0xf1f5f9);
  const serverDishSlot = new THREE.Group();
  serverDishSlot.position.y = 0.08;
  serverTray.add(serverDishSlot);
  serverGroup.add(serverTray);

  function serverOffscreenX() {
    const d = camera.position.distanceTo(new THREE.Vector3(0, 1.08, 0.45));
    const halfW = d * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    return Math.max(11.5, halfW + 2.8);
  }

  const serverAnim = { active: false, phase: "idle", t: 0, offX: 16 };
  function triggerServerPickup(foodId) {
    disposeGroup(serverDishSlot);
    serverDishSlot.add(buildFoodMesh(foodId, DISH_DIVISOR));
    serverAnim.offX = serverOffscreenX();
    serverGroup.visible = true;
    serverGroup.position.set(serverAnim.offX, 1.08, 0.45);
    serverGroup.rotation.y = -Math.PI / 2;
    serverAnim.active = true;
    serverAnim.phase = "in";
    serverAnim.t = 0;
  }

  // ── 3. STATIONS & HITBOXES ──
  const hitboxes = [];
  const stations = {};

  function makeRing(w, d) {
    const ring = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.1, d),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.0, depthWrite: false })
    );
    ring.position.y = 0.05;
    return ring;
  }

  // Trash (-4.2, -1.9)
  const trashGroup = new THREE.Group();
  trashGroup.position.set(-4.2, 1.08, -1.9);
  scene.add(trashGroup);
  addVox(trashGroup, 0, 0.42, 0, 1.08, 0.78, 1.08, 0x3f4763);
  addVox(trashGroup, 0, 0.88, 0, 1.22, 0.14, 1.22, 0x222e53);
  addVox(trashGroup, 0, 0.96, 0, 0.85, 0.06, 0.85, 0x1e293b);
  const trashRing = makeRing(1.54, 1.54);
  trashGroup.add(trashRing);
  const trashHit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.25), new THREE.MeshBasicMaterial({ visible: false }));
  trashHit.position.y = 0.55;
  trashHit.userData = { kind: "station", id: "trash" };
  trashGroup.add(trashHit);
  hitboxes.push(trashHit);
  stations.trash = { group: trashGroup, ring: trashRing, labelY: 1.18, labelZ: -0.35, labelAnchor: "top", topY: 1.55, label: "Trash" };

  // Board (-2.5, -1.9)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-2.5, 1.08, -1.9);
  scene.add(boardGroup);
  addVox(boardGroup, 0, 0.11, 0, 1.75, 0.18, 1.55, 0xd4a373);
  addVox(boardGroup, 0, 0.22, 0, 1.5, 0.04, 1.32, 0xe7c697);
  const boardContents = new THREE.Group();
  boardContents.position.y = 0.25;
  boardGroup.add(boardContents);
  const knifeGroup = new THREE.Group();
  knifeGroup.position.set(0.65, 0.34, 0.4);
  addVox(knifeGroup, -0.35, 0, 0, 0.7, 0.14, 0.22, 0xe2e8f0);
  addVox(knifeGroup, 0.2, 0, 0, 0.36, 0.16, 0.16, 0x222e53);
  boardGroup.add(knifeGroup);
  const boardRing = makeRing(2.12, 1.96);
  boardGroup.add(boardRing);
  const boardHit = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.75, 1.55), new THREE.MeshBasicMaterial({ visible: false }));
  boardHit.position.y = 0.38;
  boardHit.userData = { kind: "station", id: "board" };
  boardGroup.add(boardHit);
  hitboxes.push(boardHit);
  stations.board = { group: boardGroup, contents: boardContents, ring: boardRing, labelY: 0.52, labelZ: -0.62, labelAnchor: "top", topY: 1.15, label: "Board" };

  // Food Processor (-0.82, -1.9)
  const procGroup = new THREE.Group();
  procGroup.position.set(-0.82, 1.08, -1.9);
  scene.add(procGroup);
  addVox(procGroup, 0, 0.24, 0, 1.25, 0.44, 1.25, st.trimDark ?? 0x222e53);
  addVox(procGroup, 0, 0.72, 0, 1.08, 0.65, 1.08, 0xe0f2fe, 0xbae6fd, 0.1, 0.55);
  addVox(procGroup, 0, 1.1, 0, 0.96, 0.14, 0.96, st.counterTop ?? 0xfff0e7);
  const procBlades = new THREE.Group();
  procBlades.position.set(0, 0.58, 0);
  addVox(procBlades, 0, 0, 0, 0.72, 0.08, 0.16, 0x94a3b8);
  addVox(procBlades, 0, 0, 0, 0.16, 0.08, 0.72, 0x94a3b8);
  procGroup.add(procBlades);
  const procContents = new THREE.Group();
  procContents.position.y = 0.52;
  procGroup.add(procContents);
  const procRing = makeRing(1.78, 1.78);
  procGroup.add(procRing);
  const procHit = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.3, 1.35), new THREE.MeshBasicMaterial({ visible: false }));
  procHit.position.y = 0.65;
  procHit.userData = { kind: "station", id: "processor" };
  procGroup.add(procHit);
  hitboxes.push(procHit);
  stations.processor = { group: procGroup, contents: procContents, ring: procRing, blades: procBlades, labelY: 1.38, labelZ: -0.3, labelAnchor: "top", topY: 1.75, label: "Processor" };

  // Skillet (0.9, -1.9)
  const skilletGroup = new THREE.Group();
  skilletGroup.position.set(0.9, 1.08, -1.9);
  scene.add(skilletGroup);
  addVox(skilletGroup, 0, 0.14, 0, 1.55, 0.24, 1.55, 0x334155);
  const burnerMat = new THREE.MeshLambertMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.2 });
  const burnerMesh = new THREE.Mesh(unitGeo, burnerMat);
  burnerMesh.position.set(0, 0.28, 0);
  burnerMesh.scale.set(0.98, 0.06, 0.98);
  skilletGroup.add(burnerMesh);
  addVox(skilletGroup, 0, 0.36, 0, 1.25, 0.14, 1.25, 0x1e293b);
  addVox(skilletGroup, 0, 0.48, -0.58, 1.35, 0.22, 0.14, 0x1e293b);
  addVox(skilletGroup, 0, 0.48, 0.58, 1.35, 0.22, 0.14, 0x1e293b);
  addVox(skilletGroup, -0.58, 0.48, 0, 0.14, 0.22, 1.15, 0x1e293b);
  addVox(skilletGroup, 0.58, 0.48, 0, 0.14, 0.22, 1.15, 0x1e293b);
  addVox(skilletGroup, 0, 0.48, 0.95, 0.22, 0.14, 0.72, st.applianceAccent ?? 0x7d2953);
  const skilletContents = new THREE.Group();
  skilletContents.position.y = 0.44;
  skilletGroup.add(skilletContents);
  const skilletRing = makeRing(2.08, 2.08);
  skilletGroup.add(skilletRing);
  const skilletHit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
  skilletHit.position.y = 0.42;
  skilletHit.userData = { kind: "station", id: "skillet" };
  skilletGroup.add(skilletHit);
  hitboxes.push(skilletHit);
  stations.skillet = { group: skilletGroup, contents: skilletContents, ring: skilletRing, burnerMat, labelY: 0.88, labelZ: -0.45, labelAnchor: "top", topY: 1.3, label: "Skillet" };

  // Oven (2.65, -1.9)
  const ovenGroup = new THREE.Group();
  ovenGroup.position.set(2.65, 1.08, -1.9);
  scene.add(ovenGroup);
  addVox(ovenGroup, 0, 0.78, 0, 1.72, 1.48, 1.65, st.trimDark ?? 0x222e53);
  addVox(ovenGroup, 0, 1.62, 0, 1.86, 0.2, 1.76, st.applianceAccent ?? 0x7d2953);
  addVox(ovenGroup, 0, 0.72, 0.82, 1.24, 0.9, 0.1, st.trimDark ?? 0x222e53);
  const ovenGlassMat = new THREE.MeshLambertMaterial({ color: 0xffcaa8, emissive: 0xf97316, emissiveIntensity: 0.18 });
  const ovenGlass = new THREE.Mesh(unitGeo, ovenGlassMat);
  ovenGlass.position.set(0, 0.72, 0.88);
  ovenGlass.scale.set(0.96, 0.62, 0.08);
  ovenGroup.add(ovenGlass);
  const ovenRing = makeRing(2.16, 2.06);
  ovenGroup.add(ovenRing);
  const ovenHit = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.6, 1.55), new THREE.MeshBasicMaterial({ visible: false }));
  ovenHit.position.y = 0.8;
  ovenHit.userData = { kind: "station", id: "oven" };
  ovenGroup.add(ovenHit);
  hitboxes.push(ovenHit);
  stations.oven = { group: ovenGroup, ring: ovenRing, glassMat: ovenGlassMat, labelY: 1.88, labelZ: -0.2, labelAnchor: "top", topY: 2.25, label: "Oven" };

  // Kettle (4.3, -2.05)
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(4.3, 1.08, -2.05);
  scene.add(kettleGroup);
  addVox(kettleGroup, 0, 0.1, 0, 1.4, 0.18, 1.4, 0x334155);
  addVox(kettleGroup, -0.15, 0.56, 0, 0.88, 0.78, 0.88, st.kettleBody ?? 0x7d2953);
  addVox(kettleGroup, -0.15, 1.02, 0, 0.65, 0.14, 0.65, st.counterTop ?? 0xfff0e7);
  addVox(kettleGroup, -0.15, 1.15, 0, 0.22, 0.14, 0.22, st.trimDark ?? 0x222e53);
  addVox(kettleGroup, 0.42, 0.62, 0, 0.36, 0.16, 0.16, st.counterTop ?? 0xfff0e7);
  addVox(kettleGroup, -0.68, 0.6, 0, 0.2, 0.48, 0.18, st.trimDark ?? 0x222e53);
  addVox(kettleGroup, 0.48, 0.36, 0.36, 0.42, 0.42, 0.42, 0xffffff);
  const kettleContents = new THREE.Group();
  kettleContents.position.set(-0.15, 1.25, 0);
  kettleGroup.add(kettleContents);
  const kettleRing = makeRing(1.8, 1.8);
  kettleGroup.add(kettleRing);
  const kettleHit = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.25, 1.45), new THREE.MeshBasicMaterial({ visible: false }));
  kettleHit.position.y = 0.62;
  kettleHit.userData = { kind: "station", id: "kettle" };
  kettleGroup.add(kettleHit);
  hitboxes.push(kettleHit);
  stations.kettle = { group: kettleGroup, contents: kettleContents, ring: kettleRing, labelY: 1.38, labelZ: -0.3, labelAnchor: "top", topY: 1.75, label: "Kettle" };

  // Serving Plate (3.8, 0.52)
  const plateGroup = new THREE.Group();
  plateGroup.position.set(3.8, 1.08, 0.52);
  scene.add(plateGroup);
  addVox(plateGroup, 0, 0.14, 0, 1.7, 0.14, 1.7, 0xffffff);
  addVox(plateGroup, 0, 0.23, 0, 1.38, 0.04, 1.38, 0xe2e8f0);
  const plateContents = new THREE.Group();
  plateContents.position.y = 0.26;
  plateGroup.add(plateContents);
  const plateRing = makeRing(2.16, 2.16);
  plateGroup.add(plateRing);
  const plateHit = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.65, 1.82), new THREE.MeshBasicMaterial({ visible: false }));
  plateHit.position.set(0, 0.32, 0.1);
  plateHit.userData = { kind: "station", id: "plate" };
  plateGroup.add(plateHit);
  hitboxes.push(plateHit);
  stations.plate = { group: plateGroup, contents: plateContents, ring: plateRing, labelY: 0.08, labelZ: 0.74, labelAnchor: "bottom", topY: 1.15, label: "Plate" };

  // Service Bell (3.9, 2.4)
  const bellGroup = new THREE.Group();
  bellGroup.position.set(3.9, 1.08, 2.4);
  scene.add(bellGroup);
  addVox(bellGroup, 0, 0.1, 0, 1.28, 0.18, 1.28, st.trimDark ?? 0x222e53);
  addVox(bellGroup, 0, 0.42, 0, 1.05, 0.46, 1.05, 0xfbe05c, 0xf5a623, 0.25);
  addVox(bellGroup, 0, 0.72, 0, 0.34, 0.2, 0.34, st.counterTop ?? 0xfff0e7);
  const bellRing = makeRing(1.8, 1.8);
  bellGroup.add(bellRing);
  const bellHit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 1.58), new THREE.MeshBasicMaterial({ visible: false }));
  bellHit.position.set(0, 0.38, 0.1);
  bellHit.userData = { kind: "station", id: "bell" };
  bellGroup.add(bellHit);
  hitboxes.push(bellHit);
  stations.bell = { group: bellGroup, ring: bellRing, labelY: 0.08, labelZ: 0.66, labelAnchor: "bottom", topY: 1.25, label: "Bell" };

  // ── 4. 8 INGREDIENT TRAYS (HIGH-RES SHRUNK FOOD VOXELS) ──
  const ingStations = {};
  INGREDIENTS.forEach((ing) => {
    const x = -3.8 + ing.col * 1.82;
    const z = ing.row === 0 ? 0.45 : 2.4;
    const g = new THREE.Group();
    g.position.set(x, 1.08, z);
    scene.add(g);

    addVox(g, 0, 0.08, 0, 1.42, 0.16, 1.42, st.trimDark ?? 0x222e53);
    addVox(g, 0, 0.18, 0, 1.24, 0.06, 1.24, st.counterTop ?? 0xfff0e7);
    const model = buildFoodMesh(ing.id, ING_DIVISOR, 1.08);
    model.position.y = 0.21;
    g.add(model);

    const ring = makeRing(1.68, 1.68);
    g.add(ring);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.9, 1.58), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 0.45, 0.12);
    hit.userData = { kind: "ingredient", id: ing.id };
    g.add(hit);
    hitboxes.push(hit);

    ingStations[ing.id] = { group: g, model, baseScale: model.scale.x, ring, bounce: 0, labelY: 0.08, labelZ: 0.64, labelAnchor: "bottom", topY: 1.15, label: ing.name };
  });

  // ── 5. FX & STATION CONTENTS SYNC ──
  const arcs = [];
  const particles = [];
  let chefHop = 0;
  let bellBounce = 0;
  let knifeSwing = 0;
  let shakeStation = null;
  let shakeT = 0;
  let elapsed = 0;
  let lastSig = "";

  function spawnArc(ingId, stationId) {
    const fromVec = ingStations[ingId].group.position.clone().add(new THREE.Vector3(0, 0.7, 0));
    const toVec = stations[stationId].group.position.clone().add(new THREE.Vector3(0, 0.65, 0));
    const mesh = buildCutFoodMesh(ingId, 0, ING_DIVISOR, 0.65, { prep: true });
    mesh.position.copy(fromVec);
    scene.add(mesh);
    arcs.push({
      mesh,
      start: fromVec,
      end: toVec,
      t: 0,
      onLand: () => spawnBurst(toVec, ING_MAP[ingId].color, 7),
    });
  }

  function spawnBurst(originOrStation, color, count = 8) {
    const origin =
      typeof originOrStation === "string"
        ? stations[originOrStation].group.position.clone().add(new THREE.Vector3(0, 0.75, 0))
        : originOrStation;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(unitGeo, getMat(color, color, 0.2));
      m.scale.setScalar(0.14 + Math.random() * 0.11);
      m.position.copy(origin);
      scene.add(m);
      particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.0, 2.0 + Math.random() * 2.2, (Math.random() - 0.5) * 3.0),
        age: 0,
        life: 0.55 + Math.random() * 0.3,
      });
    }
  }

  function syncStationContents(g) {
    const step = currentStep(g);
    const skilletMelted = Boolean(
      g.skilletCooked || (g.cooking?.station === "skillet" && (g.cooking.done || g.cooking.elapsed >= g.cooking.duration * 0.55))
    );
    const sig = [
      g.boardItems.join(","),
      g.chopCount,
      (g.choppedIngs || []).join(","),
      g.processorItems.join(","),
      g.skilletItems.join(","),
      skilletMelted ? "1" : "0",
      g.kettleItems.join(","),
      g.burntStation || "",
      g.platedDish?.foodId || "",
    ].join("|");
    if (sig === lastSig) return;
    lastSig = sig;

    disposeGroup(stations.board.contents);
    g.boardItems.forEach((id, idx) => {
      const cutLvl = g.choppedIngs?.includes(id) ? 2 : step?.type === "chop" && g.chopCount > 0 ? 1 : 0;
      const m = buildCutFoodMesh(id, cutLvl, ING_DIVISOR, 0.78, { prep: true });
      const off = (idx - (g.boardItems.length - 1) / 2) * 0.45;
      m.position.set(off, id === "honey" ? 0.02 : 0, idx % 2 === 0 ? -0.14 : 0.16);
      stations.board.contents.add(m);
    });

    disposeGroup(stations.processor.contents);
    g.processorItems.forEach((id, idx) => {
      const m = buildCutFoodMesh(id, 0, ING_DIVISOR, 0.46, { prep: true });
      m.position.set((idx - 1) * 0.18, 0.08 + idx * 0.06, 0);
      stations.processor.contents.add(m);
    });

    disposeGroup(stations.skillet.contents);
    if (g.burntStation === "skillet") {
      stations.skillet.contents.add(buildFoodMesh("burnt_lump", DISH_DIVISOR, 0.75));
    } else {
      const hasButterPool = skilletMelted && g.skilletItems.includes("butter");
      g.skilletItems.forEach((id, idx) => {
        const cutLvl = g.choppedIngs?.includes(id) ? 2 : 0;
        const isMeltedButter = id === "butter" && skilletMelted;
        const m = buildCutFoodMesh(id, cutLvl, ING_DIVISOR, isMeltedButter ? 0.85 : 0.66, { prep: true, melted: skilletMelted });
        if (isMeltedButter) {
          m.position.set(0, 0, 0);
        } else {
          const a = (idx / Math.max(1, g.skilletItems.length)) * Math.PI * 2 + 0.4;
          const r = g.skilletItems.length === 1 ? 0 : 0.28;
          m.position.set(Math.cos(a) * r, hasButterPool ? 0.06 : 0, Math.sin(a) * r);
        }
        stations.skillet.contents.add(m);
      });
    }

    disposeGroup(stations.plate.contents);
    if (g.platedDish) {
      stations.plate.contents.add(buildFoodMesh(g.platedDish.foodId, DISH_DIVISOR, 1.05));
    }
  }

  function applyVisibility(g) {
    INGREDIENTS.forEach((ing) => {
      ingStations[ing.id].group.visible = g.stage.unlockedIngs.includes(ing.id);
    });
    Object.keys(stations).forEach((k) => {
      stations[k].group.visible = g.stage.unlockedStations.includes(k);
    });
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.type === "arc") spawnArc(ev.ingId, ev.stationId);
      else if (ev.type === "burst") spawnBurst(ev.stationId, ev.color, ev.count);
      else if (ev.type === "bounce") ingStations[ev.ingId].bounce = 1.0;
      else if (ev.type === "knife") knifeSwing = 1.0;
      else if (ev.type === "bell") bellBounce = 1.0;
      else if (ev.type === "shake") {
        shakeStation = ev.stationId;
        shakeT = 1.0;
      } else if (ev.type === "serve") {
        chefHop = 1.0;
        triggerServerPickup(ev.dish.foodId);
      } else if (ev.type === "sideServe") {
        chefHop = 1.0;
        triggerServerPickup(ev.sideDrink.foodId);
      } else if (ev.type === "hop") {
        chefHop = 1.0;
      }
    }
  }

  // ── 6. INPUT PICKING & PROJECTION ──
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  const projVec = new THREE.Vector3();

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const activeBoxes = hitboxes.filter((h) => h.parent.visible);
    const hits = raycaster.intersectObjects(activeBoxes, false);
    if (!hits.length) return null;

    let bestObj = hits[0].object;
    let bestDist = Infinity;
    for (const h of hits) {
      const parent = h.object.parent;
      projVec.copy(parent.position);
      projVec.y += 0.35;
      projVec.project(camera);
      const sx = rect.left + (projVec.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-projVec.y * 0.5 + 0.5) * rect.height;
      const dist = Math.hypot(sx - clientX, sy - clientY);
      if (dist < bestDist) {
        bestDist = dist;
        bestObj = h.object;
      }
    }
    return bestObj.userData;
  }

  function projectPoint(kind, id, dy = 0, dz = 0) {
    const obj = kind === "station" ? stations[id] : ingStations[id];
    if (!obj || !obj.group.visible) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    projVec.copy(obj.group.position);
    projVec.y += dy;
    projVec.z += dz;
    projVec.project(camera);
    const x = (projVec.x * 0.5 + 0.5) * rect.width;
    const y = (-projVec.y * 0.5 + 0.5) * rect.height;
    return { x, y, clientX: rect.left + x, clientY: rect.top + y, anchor: obj.labelAnchor || "top" };
  }

  function projectAnchor(kind, id) {
    const obj = kind === "station" ? stations[id] : ingStations[id];
    return obj ? projectPoint(kind, id, obj.labelY, obj.labelZ || 0) : null;
  }

  const projectCenter = (kind, id) => projectPoint(kind, id, 0.35, 0);

  function projectTop(kind, id) {
    const obj = kind === "station" ? stations[id] : ingStations[id];
    return obj ? projectPoint(kind, id, obj.topY ?? 1.25, 0) : null;
  }

  // ── 7. CAMERA RESIZE & ANIMATION ──
  function resize() {
    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : canvas.clientWidth;
    const h = parent ? parent.clientHeight : canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    if (closeUp) {
      const sh = closeShot(CLOSE_AT, aspect);
      camera.fov = 42;
      camera.position.set(sh.pos.x, sh.pos.y, sh.pos.z);
      camera.lookAt(sh.look.x, sh.look.y, sh.look.z);
    } else if (aspect < 1) {
      const tanHalfH = Math.tan((56 * Math.PI) / 360);
      const target = { x: 0, y: 0.85, z: 0.45 };
      const pitch = (52 * Math.PI) / 180;
      const dist = narrow ? Math.max(11.4, Math.min(36, (11.2 / 2) / (tanHalfH * Math.max(0.2, aspect)))) : Math.max(11.4, Math.min(18.5, (10.8 / 2) / (tanHalfH * Math.max(0.45, aspect))));
      camera.fov = 56;
      camera.position.set(0, target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(pitch));
      camera.lookAt(target.x, target.y, target.z);
    } else {
      const baseFovRad = (42 * Math.PI) / 180;
      const tanHalfH = Math.max(Math.tan(baseFovRad / 2), 11.6 / (2 * 14.5 * aspect));
      camera.fov = Math.min(68, Math.max(38, (2 * Math.atan(tanHalfH) * 180) / Math.PI));
      camera.position.set(0, 10.6, 11.8);
      camera.lookAt(0, 1.45, 0.15);
    }
    camera.updateProjectionMatrix();
  }

  function update(dt, g, { highlights = true } = {}) {
    elapsed += dt;
    decor.update(elapsed, dt);
    applyVisibility(g);
    syncStationContents(g);

    const step = currentStep(g);
    const needed = neededIngredients(g);
    const stepAnim = (actor) => {
      if (!actor?.frames || actor.frames.length <= 1) return;
      const idx = Math.floor(elapsed * actor.fps) % actor.frames.length;
      actor.frames.forEach((f, i) => {
        f.visible = i === idx;
      });
    };
    stepAnim(chefActor);
    // a walker (the server) shows the frame for the ground its group covered since last frame
    const stepWalk = (actor, root) => {
      if (!actor?.walkStep) return stepAnim(actor);
      const d = actor.walker.advance(root.position.x, root.position.z, root.scale.x * actor.group.scale.x);
      const k = walkFrame(d, actor.walkStep, actor.frames.length);
      actor.frames.forEach((f, i) => { f.visible = i === k; });
    };

    // Chef hop
    if (chefHop > 0) {
      chefHop = Math.max(0, chefHop - dt * 3.0);
      chefRoot.position.y = chefY + Math.sin(chefHop * Math.PI) * 0.42;
    } else {
      chefRoot.position.y = chefY + Math.sin(elapsed * 2.5) * 0.04;
    }

    // Server slide-in & carry animation
    if (serverAnim.active) {
      serverAnim.t += dt;
      if (serverAnim.phase === "in") {
        serverIdle.group.visible = false;
        serverWalk.group.visible = true;
        stepWalk(serverWalk, serverGroup);
        const p = Math.min(1, serverAnim.t / 0.45);
        const ease = 1 - (1 - p) * (1 - p);
        serverGroup.position.x = serverAnim.offX + (5.35 - serverAnim.offX) * ease;
        serverGroup.rotation.y = -Math.PI / 2;
        if (p >= 1) {
          serverAnim.phase = "pause";
          serverAnim.t = 0;
        }
      } else if (serverAnim.phase === "pause") {
        serverIdle.group.visible = true;
        serverWalk.group.visible = false;
        stepAnim(serverIdle);
        if (serverAnim.t >= 0.35) {
          serverAnim.phase = "out";
          serverAnim.t = 0;
        }
      } else if (serverAnim.phase === "out") {
        serverIdle.group.visible = false;
        serverWalk.group.visible = true;
        stepWalk(serverWalk, serverGroup);
        const p = Math.min(1, serverAnim.t / 0.58);
        const ease = p * p;
        serverGroup.position.x = 5.35 + (serverAnim.offX - 5.35) * ease;
        serverGroup.rotation.y = Math.PI / 2;
        if (p >= 1) {
          serverAnim.active = false;
          serverAnim.phase = "idle";
          serverGroup.visible = false;
          disposeGroup(serverDishSlot);
        }
      }
    }

    // Bell bounce & knife chop (plus active step beckon!)
    const waitingChop = !g.cooking && !g.measuring && !g.burntStation && step?.type === "chop";
    const waitingServe = !g.cooking && !g.measuring && !g.burntStation && step?.type === "serve";
    if (bellBounce > 0) {
      bellBounce = Math.max(0, bellBounce - dt * 4);
      stations.bell.group.position.y = 1.08;
      stations.bell.group.scale.set(1, 1 + Math.sin(bellBounce * Math.PI * 2) * 0.14, 1);
    } else if (highlights && waitingServe) {
      const hop = Math.abs(Math.sin(elapsed * 6.5));
      stations.bell.group.position.y = 1.08 + hop * 0.16;
      stations.bell.group.scale.setScalar(1 + hop * 0.08);
    } else {
      stations.bell.group.position.y = 1.08;
      stations.bell.group.scale.set(1, 1, 1);
    }
    if (knifeSwing > 0) {
      knifeSwing = Math.max(0, knifeSwing - dt * 5.2);
      knifeGroup.position.y = 0.34 + Math.sin(knifeSwing * Math.PI) * 0.46;
      knifeGroup.rotation.z = Math.sin(knifeSwing * Math.PI) * 0.45;
    } else if (highlights && waitingChop) {
      knifeGroup.position.y = 0.34 + Math.abs(Math.sin(elapsed * 7.5)) * 0.3;
      knifeGroup.rotation.z = Math.sin(elapsed * 7.5) * 0.22;
    } else {
      knifeGroup.position.y = 0.34;
      knifeGroup.rotation.z = 0;
    }

    // Station shake
    if (shakeStation && shakeT > 0) {
      shakeT = Math.max(0, shakeT - dt * 4);
      const st = stations[shakeStation];
      st.group.rotation.z = Math.sin(shakeT * Math.PI * 6) * 0.12 * shakeT;
      if (shakeT === 0) {
        st.group.rotation.z = 0;
        shakeStation = null;
      }
    }

    // Active station lights, rings & lively kid bounce
    const pulse = 0.55 + Math.sin(elapsed * 8.5) * 0.45;
    Object.keys(stations).forEach((k) => {
      const st = stations[k];
      if (!st.group.visible) return;
      const isActiveCook = g.cooking && g.cooking.station === k;
      const isSide = k === "kettle" && !!g.sideDrink;
      let show = false;
      let col = 0xfbbf24;
      let beckon = false;

      if (g.burntStation === k || (g.burntStation && k === "trash")) {
        show = true;
        col = 0xef4444;
        beckon = k === "trash";
      } else if (g.cooking && g.cooking.done && g.expertTimers && !g.cooking.isProcessor && k === "plate") {
        show = true;
        col = 0x10b981;
        beckon = true;
      } else if (isSide) {
        show = true;
        col = 0x38bdf8;
        beckon = true;
      } else if (!g.cooking && !g.measuring && !g.burntStation && step) {
        if ((step.type === "chop" || step.type === "move" || step.type === "cook" || step.type === "process" || step.type === "brew" || step.type === "plate" || step.type === "serve") && step.station === k) {
          show = true;
          col = 0xfbbf24;
          beckon = true;
        }
      } else if (isActiveCook) {
        show = true;
        col = g.cooking.done ? 0xef4444 : 0xf97316;
      }

      st.ring.material.color.setHex(col);
      st.ring.material.opacity = show ? (k === "trash" || isSide || !g.cooking ? 0.72 + pulse * 0.28 : 0.78) : 0.0;
      const rs = show ? 1 + pulse * 0.11 : 1;
      st.ring.scale.set(rs, 1, rs);
      if (k !== "bell") {
        const gs = highlights && beckon ? 1 + Math.abs(Math.sin(elapsed * 5.5)) * 0.07 : 1;
        st.group.scale.setScalar(gs);
      }
    });

    // Ingredient bounce & highlight rings
    INGREDIENTS.forEach((ing, idx) => {
      const obj = ingStations[ing.id];
      if (!obj.group.visible) return;
      const needIt = needed.includes(ing.id);
      if (obj.bounce > 0) {
        obj.bounce = Math.max(0, obj.bounce - dt * 5);
        obj.model.position.y = 0.21 + Math.sin(obj.bounce * Math.PI) * 0.36;
        obj.model.scale.setScalar(obj.baseScale);
        obj.model.rotation.y = 0;
      } else if (highlights && needIt) {
        const hop = Math.abs(Math.sin(elapsed * 5.4 + idx * 0.85));
        obj.model.position.y = 0.21 + hop * 0.36;
        obj.model.scale.setScalar(obj.baseScale * (1 + hop * 0.12));
        obj.model.rotation.y = Math.sin(elapsed * 4.5 + idx) * 0.24;
      } else {
        obj.model.position.y = 0.21;
        obj.model.scale.setScalar(obj.baseScale);
        obj.model.rotation.y = 0;
      }
      obj.ring.material.color.setHex(0xa3e635);
      obj.ring.material.opacity = highlights && needIt ? 0.72 + pulse * 0.28 : 0.0;
      const irs = highlights && needIt ? 1 + pulse * 0.11 : 1;
      obj.ring.scale.set(irs, 1, irs);
    });

    // Processor blades, burner & oven glow
    if (g.cooking && g.cooking.station === "processor") {
      stations.processor.blades.rotation.y += dt * 18;
    }
    const skilletHot = g.cooking && g.cooking.station === "skillet";
    stations.skillet.burnerMat.emissiveIntensity = skilletHot ? 0.85 + Math.sin(elapsed * 14) * 0.25 : 0.15;
    const ovenHot = g.cooking && g.cooking.station === "oven";
    stations.oven.glassMat.emissiveIntensity = ovenHot ? 0.9 + Math.sin(elapsed * 10) * 0.25 : 0.18;

    // Flying ingredient arcs
    for (let i = arcs.length - 1; i >= 0; i--) {
      const a = arcs[i];
      a.t += dt * 4.4;
      const p = Math.min(1, a.t);
      a.mesh.position.lerpVectors(a.start, a.end, p);
      a.mesh.position.y += Math.sin(p * Math.PI) * 1.4;
      a.mesh.rotation.y += dt * 7;
      if (p >= 1) {
        scene.remove(a.mesh);
        if (a.mesh.isInstancedMesh && a.mesh.material) a.mesh.material.dispose?.();
        a.onLand?.();
        arcs.splice(i, 1);
      }
    }

    // Burst particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      pt.vel.y -= 9.5 * dt;
      pt.mesh.position.addScaledVector(pt.vel, dt);
      const s = Math.max(0.01, (1 - pt.age / pt.life) * 0.2);
      pt.mesh.scale.setScalar(s);
      if (pt.age >= pt.life) {
        scene.remove(pt.mesh);
        particles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  // WebGL context loss safety
  const handleLost = (e) => {
    e.preventDefault();
    onContextLost?.();
  };
  const handleRestored = () => {
    resize();
    renderer.render(scene, camera);
  };
  canvas.addEventListener("webglcontextlost", handleLost);
  canvas.addEventListener("webglcontextrestored", handleRestored);

  function dispose() {
    canvas.removeEventListener("webglcontextlost", handleLost);
    canvas.removeEventListener("webglcontextrestored", handleRestored);
    disposeGroup(chefRoot);
    disposeGroup(serverDishSlot);
    disposeGroup(stations.board.contents);
    disposeGroup(stations.processor.contents);
    disposeGroup(stations.skillet.contents);
    disposeGroup(stations.plate.contents);
    decor.dispose();
    chefSign?.dispose();
    for (const m of matCache.values()) m.dispose?.();
    matCache.clear();
    unitGeo.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
  }

  return {
    setChef,
    handleEvents,
    pick,
    projectAnchor,
    projectCenter,
    projectTop,
    resize,
    update,
    dispose,
    stations,
    ingStations,
  };
}
