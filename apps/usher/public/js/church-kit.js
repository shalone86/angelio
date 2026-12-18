// Mass Usher's copy of Candle Rack's church-kit.js (checked by test/copies.test.js).
// Shared Roman (latin.js) & Byzantine (east.js) voxel church builders for Angelio games (Three.js r128).
// Kept pure and synchronous so apps work cleanly offline and in Node tests.

const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

export const SEASON = {
  violet: "#5b2a86",
  rose: "#d0608c",
  white: "#f4efe2",
  green: "#2f7a3a",
  red: "#b0222c",
  gold: "#d4a436",
};

const GOLD = "#d4a436", GOLD2 = "#b8892a", WOOD = "#7a4e2c", WOOD2 = "#5e3a1e", MARBLE = "#eee7da", MARBLE2 = "#d9d0c0";

export class Vox {
  constructor() { this.m = new Map(); }
  set(x, y, z, c) { this.m.set(`${x},${y},${z}`, [x, y, z, typeof c === "function" ? c(x, y, z) : c]); }
  box(x0, y0, z0, x1, y1, z1, c) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c);
  }
  mesh(THREE, size, opts = {}) {
    const list = [...this.m.values()];
    const geo = new THREE.BoxGeometry(size, size, size);
    const mat = opts.material ?? new THREE.MeshLambertMaterial({ color: 0xffffff, ...opts.mat });
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    list.forEach(([x, y, z, c], i) => {
      m4.makeTranslation((x + 0.5) * size, (y + 0.5) * size, (z + 0.5) * size);
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, col.set(c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = opts.shadow !== false;
    mesh.receiveShadow = true;
    return mesh;
  }
}

export function boxer(THREE, scene) {
  return (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z);
    m.castShadow = cast ?? true;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
}

// ── Latin church pieces (from workshop/three/kits/latin.js) ──────────────────

export function altarVox() {
  const v = new Vox(), W = 16, D = 7;
  v.box(-W, 0, -D, W - 1, 0, D - 1, MARBLE2);
  v.box(-W + 1, 1, -D + 1, W - 2, 10, D - 2, MARBLE);
  for (const x of [-W + 1, -5, 4, W - 2]) v.box(x, 1, D - 2, x, 10, D - 2, MARBLE2);
  v.box(-2, 4, D - 2, 1, 7, D - 2, GOLD);
  v.box(-1, 3, D - 2, 0, 8, D - 2, GOLD);
  v.box(-W, 11, -D, W - 1, 11, D - 1, MARBLE2);
  v.box(-W, 12, -D, W - 1, 12, D - 1, "#ffffff");
  for (const x of [-W - 1, W]) v.box(x, 7, -D, x, 12, D - 1, "#ffffff");
  return v;
}

export function tabernacleVox(veil = SEASON.white) {
  const v = new Vox();
  v.box(-5, 0, -4, 4, 0, 3, MARBLE2);
  v.box(-4, 1, -3, 3, 13, 2, MARBLE);
  v.box(-5, 14, -4, 4, 14, 3, MARBLE2);
  v.box(-4, 15, -3, 3, 22, 2, GOLD);
  v.box(-3, 16, 3, 2, 21, 3, GOLD2);
  v.box(-1, 17, 3, 0, 20, 3, "#fff2b8");
  v.box(-2, 19, 3, 1, 19, 3, "#fff2b8");
  for (let y = 23; y <= 25; y++) { const r = 25 - y + 1; v.box(-r - 1, y, -r, r, y, r - 1, GOLD); }
  v.box(-1, 26, -1, 0, 29, 0, GOLD);
  v.box(-2, 28, -1, 1, 28, 0, GOLD);
  for (let x = -5; x <= 4; x++) for (let y = 17; y <= 23; y++) if (Math.abs(x + 0.5) > 2.6 || y >= 22) v.set(x, y, 4, veil);
  return v;
}

export function lampVox() {
  const v = new Vox();
  v.box(-2, 0, -2, 2, 0, 2, GOLD2);
  v.box(0, 1, 0, 0, 24, 0, GOLD);
  v.box(0, 25, 0, 5, 25, 0, GOLD);
  v.box(5, 22, 0, 5, 24, 0, GOLD2);
  v.box(4, 17, -1, 6, 21, 1, "#d42636");
  v.box(4, 16, -1, 6, 16, 1, GOLD);
  return v;
}

export function chairVox(bishop) {
  const v = new Vox(), back = bishop ? 26 : 18, w = bishop ? 6 : 5;
  v.box(-w, 0, -w, w - 1, 0, w - 1, WOOD2);
  for (const x of [-w + 1, w - 2]) for (const z of [-w + 1, w - 2]) v.box(x, 1, z, x, 8, z, WOOD);
  v.box(-w + 1, 9, -w + 1, w - 2, 9, w - 2, WOOD);
  v.box(-w + 2, 10, -w + 2, w - 3, 10, w - 2, "#a3222c");
  v.box(-w + 1, 10, -w + 1, w - 2, back, -w + 1, WOOD);
  v.box(-w + 2, 12, -w + 2, w - 3, back - 2, -w + 2, "#a3222c");
  for (const x of [-w + 1, w - 2]) v.box(x, 10, -w + 1, x, 14, w - 2, WOOD);
  if (bishop) {
    for (let y = back + 1; y <= back + 3; y++) { const r = back + 3 - y; v.box(-r - 1, y, -w + 1, r, y, -w + 1, GOLD); }
    v.box(-1, 16, -w + 2, 0, 22, -w + 2, GOLD);
    v.box(-3, 19, -w + 2, 2, 20, -w + 2, GOLD);
  }
  return v;
}

export function amboVox(cloth = SEASON.white) {
  const v = new Vox();
  v.box(-6, 0, -4, 5, 1, 3, WOOD2);
  v.box(-4, 2, -3, 3, 19, 1, WOOD);
  for (let k = 0; k <= 3; k++) v.box(-6, 20 + k, -4 + k, 5, 20 + k, -3 + k + 3, WOOD);
  v.box(-5, 8, 2, 4, 19, 2, cloth);
  v.box(-1, 11, 3, 0, 17, 3, GOLD);
  v.box(-3, 15, 3, 2, 16, 3, GOLD);
  v.box(-4, 24, -1, -1, 24, 2, "#fbf6ea");
  v.box(0, 24, -1, 3, 24, 2, "#fbf6ea");
  v.box(-1, 24, -1, 0, 24, 2, "#b0222c");
  return v;
}

export function credenceVox() {
  const v = new Vox();
  for (const x of [-9, 8]) for (const z of [-5, 4]) v.box(x, 0, z, x, 15, z, WOOD);
  v.box(-10, 16, -6, 9, 17, 5, WOOD);
  v.box(-10, 18, -6, 9, 18, 5, "#ffffff");
  v.box(-10, 13, 5, 9, 17, 5, "#ffffff");
  for (const [x, c] of [[-7, "#cfe6f2"], [-4, "#8a1c34"]]) {
    v.box(x, 19, -1, x + 1, 23, 0, c);
    v.box(x, 24, -1, x + 1, 24, 0, "#e8eef0");
    v.box(x, 25, -1, x + 1, 25, 0, GOLD2);
  }
  v.box(2, 19, -2, 5, 19, 1, GOLD);
  v.box(3, 20, -1, 4, 22, 0, GOLD);
  v.box(2, 22, -1, 5, 22, 0, GOLD2);
  v.box(2, 23, -2, 5, 26, 1, GOLD);
  v.box(1, 27, -3, 6, 27, 2, "#e8c25a");
  v.box(-2, 19, 1, 0, 19, 3, "#ffffff");
  return v;
}

export function windowCells(motif, GW = 12, GH = 30) {
  const glass = [], lead = [], fill = [];
  const sc = GW >= 20 ? 1.4 : 1, cy = Math.round(GH * 0.43), mr = 4.6 * sc;
  const archY = GH - GW / 2 - 1;
  const inArch = (x, y) => y <= archY || ((x) ** 2 + (y - archY) ** 2 <= (GW / 2 + 0.5) ** 2 && (x + GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2 && (x - GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2);
  const blues = ["#2a5fb8", "#3a78c2", "#2650a0"];
  for (let y = 0; y < GH; y++) for (let x = -GW / 2; x < GW / 2; x++) {
    const cx = x + 0.5;
    if (!inArch(cx, y)) { fill.push([x, y]); continue; }
    const edge = x === -GW / 2 || x === GW / 2 - 1 || y === 0 || !inArch(cx - 1, y) || !inArch(cx + 1, y) || !inArch(cx, y + 1);
    const d = Math.hypot(cx, y - cy);
    let c;
    if (edge) c = "lead";
    else if (Math.abs(cx) >= GW / 2 - 1.5 || y <= 1) c = (y + Math.floor(cx)) % 3 ? "#b81c2c" : "#e0a82a";
    else if (Math.abs(d - mr) < 0.6) c = "lead";
    else if (d < mr) {
      c = motif === "dove" ? "#c8202e" : motif === "cross" ? "#7a1830" : "#1f3a8a";
      const cx0 = cx;
      {
        const cx = Math.sign(cx0) * Math.round(Math.abs(cx0) / sc - 0.5) + Math.sign(cx0) * 0.5;
        if (motif === "cross") {
          const k = Math.round((y - cy) / sc);
          if ((Math.abs(cx) <= 0.5 && k >= -3 && k <= 3) || (k === 1 && Math.abs(cx) <= 2.5)) c = "#f0c040";
        } else if (motif === "chalice") {
          const k = Math.round((y - cy) / sc);
          if ((k === -3 && Math.abs(cx) <= 1.5) || (k === -2 && Math.abs(cx) <= 0.5) || (k >= -1 && k <= 1 && Math.abs(cx) <= 1.5)) c = "#f0c040";
          if (k >= 2 && Math.hypot(cx, k - 3) <= 1.2) c = "#fffaf0";
        } else {
          const k = Math.round((y - cy) / sc);
          if ((Math.abs(k) <= 0 && Math.abs(cx) <= 3.5) || (k === 1 && Math.abs(cx) <= 1.5) || (k === -1 && Math.abs(cx) <= 0.5) || (k === 2 && Math.abs(cx) <= 0.5)) c = "#fbfbff";
          else if (Math.abs(Math.abs(cx) - Math.abs(k)) < 0.6 && Math.abs(k) >= 2) c = "#f0c040";
        }
      }
    } else if ((Math.floor(cx) + y) % 4 === 0 || (Math.floor(cx) - y + 64) % 4 === 0) c = "lead";
    else c = blues[Math.floor(hash(Math.floor(cx / 2), Math.floor(y / 2), 3) * 3)];
    (c === "lead" ? lead : glass).push([x, y, c]);
  }
  return { glass, lead, fill };
}

let beamTex = null;
export function beam(THREE, color, rTop = 1.6, rBot = 3.2, h = 16, op = 0.05) {
  if (!beamTex && typeof document !== "undefined") {
    const c = document.createElement("canvas"); c.width = 4; c.height = 64; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.15, "rgba(255,255,255,.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 4, 64);
    beamTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBot, h, 16, 1, true),
    new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  m.userData.noHit = true;
  return m;
}

export function buildSegmentedWall(THREE, scene, { len, height, thick = 0.8, color = "#e9dfcc", openings = [], cx, cz, ry = 0, cast = true }) {
  const g = new THREE.Group();
  const wb = boxer(THREE, g);
  const xs = [...new Set([-len / 2, len / 2, ...openings.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2])])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < xs.length; i++) {
    const x0 = xs[i], x1 = xs[i + 1], mid = (x0 + x1) / 2;
    const holes = openings.filter((o) => Math.abs(o.x - mid) < o.w / 2).sort((p, q) => p.y - q.y);
    let y = 0;
    for (const o of [...holes, { y: height, h: 0 }]) {
      if (o.y - y > 0.001) wb(x1 - x0, o.y - y, thick, color, mid, (y + o.y) / 2, -thick / 2, { cast });
      y = o.y + o.h;
    }
  }
  g.position.set(cx, 0, cz);
  g.rotation.y = ry;
  scene.add(g);
  return g;
}

export function addStainedGlassToWall(THREE, scene, wg, { motif, x, y, gw, gh, gv, wallHex = "#e9dfcc", tint = "#c8d8ff", target = null, withBeam = true, spotIntensity = 0.85, spotDist = 35 }) {
  const { glass, lead, fill } = windowCells(motif, gw, gh);
  const g = new Vox(), l = new Vox(), f = new Vox();
  for (const [cx, cy, c] of glass) g.set(cx, cy, 0, c);
  for (const [cx, cy] of lead) l.set(cx, cy, 0, "#2a2420");
  for (const [cx, cy] of fill) for (let k = 0; k < 2; k++) f.set(cx, cy, k, wallHex);
  const gz = -2 * gv;
  const glassMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const gm = g.mesh(THREE, gv, { shadow: false, material: glassMat }); gm.position.set(x, y, gz); wg.add(gm);
  const lm = l.mesh(THREE, gv, { shadow: false, mat: { color: "#ffffff" } }); lm.position.set(x, y, gz); wg.add(lm);
  const fm = f.mesh(THREE, gv, { mat: { color: "#ffffff" } }); fm.position.set(x, y, -1.5 * gv); fm.receiveShadow = false; wg.add(fm);

  if (target) {
    wg.updateMatrixWorld(true);
    const at = new THREE.Vector3(x, y + gh * gv * 0.6, 0.3).applyMatrix4(wg.matrixWorld);
    const light = new THREE.SpotLight(tint, spotIntensity, spotDist, 0.6, 0.7, 1.2);
    light.position.copy(at);
    light.target.position.set(...target);
    scene.add(light, light.target);
    if (withBeam) {
      const to = new THREE.Vector3(...target), dir = to.clone().sub(at);
      const b = beam(THREE, tint, gv * 4, gv * 8, dir.length(), 0.05);
      b.position.copy(at).addScaledVector(dir, 0.5);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      scene.add(b);
    }
  }
}

export function buildCrucifix(THREE, parent, { x = 0, y = 16, z = -15.8, scale = 5.6 } = {}) {
  const box = boxer(THREE, parent);
  const s = scale;
  box(0.1 * s, 1.2 * s, 0.06 * s, "#7a4b28", x, y, z);
  box(0.6 * s, 0.1 * s, 0.06 * s, "#7a4b28", x, y + 0.25 * s, z);
  box(0.08 * s, 0.36 * s, 0.05 * s, "#e2b085", x, y + 0.08 * s, z + 0.04 * s);
  box(0.42 * s, 0.06 * s, 0.05 * s, "#e2b085", x, y + 0.25 * s, z + 0.04 * s);
  box(0.08 * s, 0.08 * s, 0.06 * s, "#e2b085", x, y + 0.35 * s, z + 0.045 * s);
}

// ── Byzantine church pieces (from workshop/three/kits/east.js) ──────────────

let envTex = null;
export function candleEnv(THREE) {
  if (envTex || typeof document === "undefined") return envTex;
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
  const c = cv.getContext("2d"), gr = c.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#5a4430");
  gr.addColorStop(0.3, "#8a6e50");
  gr.addColorStop(0.47, "#fff0d0");
  gr.addColorStop(0.53, "#e0ccaa");
  gr.addColorStop(0.7, "#7a6048");
  gr.addColorStop(1, "#6a5240");
  c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 24; i++) {
    const x = (i * 53) % 256, y = 40 + ((i * 29) % 30), r = 3 + (i % 4) * 2;
    const sp = c.createRadialGradient(x, y, 0, x, y, r * 2);
    sp.addColorStop(0, "#fff6d8");
    sp.addColorStop(1, "rgba(255,200,120,0)");
    c.fillStyle = sp; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
  envTex = new THREE.CanvasTexture(cv);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.encoding = THREE.sRGBEncoding;
  return envTex;
}

const GOLDS = new Set(["#d8a840", "#c99a38", "#f2d070"]);
export function iconPanel(THREE, k, w = 9, h = 13, voxelSize = 0.05) {
  const foil = new Vox(), paint = new Vox();
  const palettes = [
    ["#8a1c24", "#2f4f9a"],
    ["#2f4f9a", "#8a1c24"],
    ["#3a6a3a", "#c9a640"],
    ["#6a2a6a", "#2f4f9a"],
    ["#7a4424", "#2b5e4e"],
    ["#9b2c2c", "#d09e38"],
    ["#294a7a", "#7a3048"],
    ["#4b3b6a", "#8c5828"],
  ];
  const robes = palettes[k % palettes.length];
  const skins = ["#e8b890", "#dfb088", "#d6a47a"];
  const skin = skins[k % skins.length];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
    const cx = x - (w - 1) / 2, top = h - 4;
    let c = hash(x, y, k) < 0.5 ? "#d8a840" : "#c99a38";
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) c = "#6e3f20";
    else if (Math.hypot(cx, y - top) <= 2.4) c = Math.hypot(cx, y - top) <= 1.3 ? skin : "#f2d070";
    else if (y >= 1 && y <= top - 2 && Math.abs(cx) <= 1 + (top - 2 - y) * 0.35) c = y < 4 ? robes[1] : robes[0];
    (GOLDS.has(c) ? foil : paint).set(x - Math.floor(w / 2), y, 0, c);
  }
  const g = new THREE.Group(), env = candleEnv(THREE);
  const gold = foil.mesh(THREE, voxelSize, {
    material: new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 1, roughness: 0.18, envMap: env, envMapIntensity: 1.25, emissive: new THREE.Color("#1a1004"),
    }),
  });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < gold.count; i++) {
    gold.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
    e.set((hash(i, 1, k) - 0.5) * 0.14, (hash(i, 2, k) - 0.5) * 0.14, 0);
    q.setFromEuler(e);
    gold.setMatrixAt(i, m4.compose(p, q, one));
  }
  gold.instanceMatrix.needsUpdate = true;
  const varnish = paint.mesh(THREE, voxelSize, {
    material: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06, envMap: env, envMapIntensity: 0.35, emissive: new THREE.Color("#1a1006"),
    }),
  });
  g.add(gold, varnish);
  return g;
}

/**
 * Full-width, 3-tier (~2x height) Byzantine gold-foil & varnished iconostasis spanning wall-to-wall.
 * Royal Doors animate open/closed via `royal` array, the two deacon's doors via `deacon` (each also has its middle `x`
 * and width `w`); sanctuary furniture sits behind it via buildByzantineSanctuary(). iconostasisDoors() gives the same
 * door places as plain numbers (no THREE), for walking through them and for tests.
 */
export function iconostasisDoors({ width = 48, height = 15.6, tiers = [0.48, 0.72] } = {}) {
  const y1 = height * 0.06, y2 = height * tiers[0], colW = Math.max(0.38, width * 0.011);
  const rDoorW = Math.min(width * 0.17, (y2 - y1) * 1.15), rHalf = rDoorW / 2, wingW = width / 2 - rHalf;
  const bayW = wingW / Math.max(3, Math.round(wingW / (height * 0.24)));
  return { royalHalf: rHalf, deaconX: rHalf + 1.5 * bayW, deaconW: bayW - colW, doorH: (y2 - y1) * 0.92 };
}
/** The iconostasis as walls (kit/steer.js) with its doors left open to walk through: `z` its middle, `thick` front to back. */
export function iconostasisWalls({ width = 48, z = -11.4, thick = 1, height, tiers } = {}) {
  const D = iconostasisDoors({ width, height, tiers }), half = width / 2, out = [];
  const edges = [-half, -D.deaconX - D.deaconW / 2, -D.deaconX + D.deaconW / 2, -D.royalHalf, D.royalHalf, D.deaconX - D.deaconW / 2, D.deaconX + D.deaconW / 2, half];
  for (let i = 0; i < edges.length; i += 2) out.push({ x: (edges[i] + edges[i + 1]) / 2, z, w: edges[i + 1] - edges[i], d: thick, name: "the iconostasis" });
  return out;
}
export function buildFullByzantineIconostasis(THREE, scene, { width = 48, z = -11.4, yBase = 1.0, height = 15.6, tiers = [0.48, 0.72] } = {}) {
  const root = new THREE.Group();
  root.position.set(0, yBase, z);
  scene.add(root);

  const box = boxer(THREE, root);
  const royal = [], deacon = [];
  const half = width / 2;

  const y1 = height * 0.06;
  const y2 = height * tiers[0]; // the bottom tier (the royal doors' height) and the middle one, as parts of the whole
  const y3 = height * tiers[1];
  const y4 = height * 1.00;
  const beamH = Math.max(0.28, height * 0.025);
  const colW = Math.max(0.38, width * 0.011);

  box(width, y1, 0.9, "#5e381e", 0, y1 / 2, 0);
  box(width, beamH, 0.95, "#c9a640", 0, y2, 0);
  box(width, beamH, 0.95, "#c9a640", 0, y3, 0);
  box(width, beamH * 1.25, 1.05, "#c9a640", 0, y4, 0);
  box(width, beamH * 0.75, 0.85, "#8a2228", 0, y2 - beamH * 0.8, -0.05);

  const rDoorW = Math.min(width * 0.17, (y2 - y1) * 1.15);
  const rHalf = rDoorW / 2;
  const wingW = half - rHalf;
  const baysPerSide = Math.max(3, Math.round(wingW / (height * 0.24)));
  const bayW = wingW / baysPerSide;

  for (const sx of [-1, 1]) {
    for (let b = 0; b < baysPerSide; b++) {
      const px = sx * (rHalf + b * bayW);
      box(colW, y2 - y1, 0.92, "#c9a640", px, (y1 + y2) / 2, 0);
      const bx = sx * (rHalf + (b + 0.5) * bayW);
      const isDeacon = b === 1;
      if (isDeacon) {
        // a deacon's door: a real door, hinged at its outer edge, that opens back into the sanctuary (the servers come
        // and go through these; the royal doors in the middle are the priest's)
        const dw = bayW - colW, pivot = new THREE.Group();
        pivot.position.set(bx + sx * dw / 2, 0, 0);
        root.add(pivot);
        pivot.add(box(dw, (y2 - y1) * 0.92, 0.26, "#6b4022", -sx * dw / 2, y1 + (y2 - y1) * 0.46, 0));
        const h1 = (y2 - y1) * 0.68;
        const m = iconPanel(THREE, sx < 0 ? 4 : 5, 7, 13, 0.05);
        const sc = Math.min((bayW * 0.72) / (7 * 0.05), h1 / (13 * 0.05));
        m.scale.setScalar(sc);
        m.position.set(-sx * dw / 2, y1 + (y2 - y1) * 0.16, 0.16);
        pivot.add(m);
        deacon.push({ pivot, side: sx, open: 0, x: bx, w: dw });
      } else {
        box(bayW - colW, (y2 - y1), 0.3, "#5a3720", bx, (y1 + y2) / 2, -0.08);
        const iconH = (y2 - y1) * 0.78;
        const m = iconPanel(THREE, (sx < 0 ? 0 : 1) + b * 2, 9, 13, 0.05);
        const sc = Math.min((bayW * 0.84) / (9 * 0.05), iconH / (13 * 0.05));
        m.scale.setScalar(sc);
        m.position.set(bx, y1 + (y2 - y1) * 0.10, 0.12);
        root.add(m);
      }
    }
  }

  const rDoorH = (y2 - y1) * 0.82;
  box(rDoorW + colW, (y2 - y1) * 0.18, 0.45, "#d8a840", 0, y2 - (y2 - y1) * 0.09, 0.18, { emissive: new THREE.Color("#3a2a08") });
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * rHalf, y1 + rDoorH / 2, 0.12);
    root.add(pivot);
    const d = box(rHalf * 0.96, rDoorH, 0.25, "#d8a840", 0, 0, 0, { emissive: new THREE.Color("#3a2a08") });
    pivot.add(d);
    d.position.x = -side * (rHalf * 0.48);
    royal.push({ pivot, side, open: 0 });
  }

  const t2H = y3 - y2 - beamH;
  const n2 = Math.max(9, Math.round(width / (t2H * 0.82)));
  const step2 = width / n2;
  box(width, t2H, 0.35, "#5a3720", 0, y2 + beamH / 2 + t2H / 2, -0.06);
  for (let i = 0; i < n2; i++) {
    const x = -half + (i + 0.5) * step2;
    const m = iconPanel(THREE, i + 2, 7, 9, 0.05);
    const sc = Math.min((step2 * 0.84) / (7 * 0.05), (t2H * 0.86) / (9 * 0.05));
    m.scale.setScalar(sc);
    m.position.set(x, y2 + beamH / 2 + t2H * 0.07, 0.14);
    root.add(m);
    if (i > 0) box(colW * 0.72, t2H, 0.7, "#c9a640", -half + i * step2, y2 + beamH / 2 + t2H / 2, 0.05);
  }

  const t3H = y4 - y3 - beamH;
  const n3 = Math.max(7, Math.round(width / (t3H * 0.76)));
  const step3 = width / n3;
  box(width, t3H, 0.35, "#5a3720", 0, y3 + beamH / 2 + t3H / 2, -0.06);
  for (let i = 0; i < n3; i++) {
    const x = -half + (i + 0.5) * step3;
    const m = iconPanel(THREE, i * 3 + 1, 8, 12, 0.05);
    const sc = Math.min((step3 * 0.84) / (8 * 0.05), (t3H * 0.88) / (12 * 0.05));
    m.scale.setScalar(sc);
    m.position.set(x, y3 + beamH / 2 + t3H * 0.06, 0.14);
    root.add(m);
    if (i > 0) box(colW * 0.72, t3H, 0.7, "#c9a640", -half + i * step3, y3 + beamH / 2 + t3H / 2, 0.05);
  }

  const crossH = height * 0.18;
  box(colW * 0.75, crossH, 0.25, "#d8a840", 0, y4 + crossH / 2, 0.05, { emissive: new THREE.Color("#2a1e04") });
  box(crossH * 0.62, colW * 0.7, 0.25, "#d8a840", 0, y4 + crossH * 0.64, 0.05, { emissive: new THREE.Color("#2a1e04") });

  return { root, royal, deacon };
}

/**
 * Sanctuary behind the iconostasis: Holy Table (altar, Gospel book, cross, 2 candles) + High Place
 * (Bishop's throne centered behind the Holy Table, flanked by two Priest's chairs).
 */
export function buildByzantineSanctuary(THREE, scene, { yBase = 1.0, altarZ = -15.2, synthrononZ = -19.0, chairSpread = 3.6, scale = 3.8 } = {}) {
  const g = new THREE.Group();
  scene.add(g);
  const box = boxer(THREE, g);
  const aS = scale;

  // Holy Table in the center of the sanctuary
  box(0.9 * aS, 0.8 * aS, 0.7 * aS, "#f2ead6", 0, yBase + 0.4 * aS, altarZ);
  box(0.94 * aS, 0.06 * aS, 0.74 * aS, "#d8a840", 0, yBase + 0.82 * aS, altarZ);
  box(0.24 * aS, 0.06 * aS, 0.32 * aS, "#d8a840", 0, yBase + 0.88 * aS, altarZ + 0.05 * aS, { emissive: new THREE.Color("#3a2a08") });
  box(0.04 * aS, 0.5 * aS, 0.04 * aS, "#d8a840", 0, yBase + 1.3 * aS, altarZ - 0.25 * aS);
  box(0.24 * aS, 0.04 * aS, 0.04 * aS, "#d8a840", 0, yBase + 1.42 * aS, altarZ - 0.25 * aS);
  for (const x of [-0.32 * aS, 0.32 * aS]) {
    box(0.04 * aS, 0.22 * aS, 0.04 * aS, "#f2e2b0", x, yBase + 0.96 * aS, altarZ - 0.2 * aS);
    box(0.03 * aS, 0.05 * aS, 0.03 * aS, "#ffb347", x, yBase + 1.1 * aS, altarZ - 0.2 * aS, { cast: false, emissive: new THREE.Color("#ff9a2a") });
  }
  const altarL = new THREE.PointLight("#ffcc80", 1.15, 5.5 * aS);
  altarL.position.set(0, yBase + 1.4 * aS, altarZ + 0.6 * aS);
  g.add(altarL);

  // Bishop & Priest chairs off to the right of the altar, angled inward toward the Holy Table
  const vSize = 0.05 * aS * 1.15;
  const addChair = (bishop, x, z, ry) => {
    const m = chairVox(bishop).mesh(THREE, vSize, { mat: { emissive: new THREE.Color("#141008") } });
    const cg = new THREE.Group();
    cg.add(m);
    cg.position.set(x, yBase, z);
    cg.rotation.y = ry;
    g.add(cg);
    return cg;
  };
  addChair(true, chairSpread * 1.45, synthrononZ + 1.0, -0.55);
  addChair(false, chairSpread * 0.85, synthrononZ + 0.25, -0.28);

  return g;
}

export function addByzantineWallIcons(THREE, scene, { wallX, side, items = [] }) {
  const ry = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  items.forEach(({ z, yBottom, w, h, k = 0 }, idx) => {
    const g = new THREE.Group();
    g.position.set(wallX, yBottom, z);
    g.rotation.y = ry;
    scene.add(g);
    const gb = boxer(THREE, g);
    gb(w + 0.7, h + 0.7, 0.28, "#5a341c", 0, h / 2, 0.14);
    gb(w + 0.25, h + 0.25, 0.30, "#c9a640", 0, h / 2, 0.16, { emissive: new THREE.Color("#2a1d06") });
    const m = iconPanel(THREE, k + idx * 3, 9, 13, 0.05);
    const sc = Math.min((w * 0.94) / (9 * 0.05), (h * 0.94) / (13 * 0.05));
    m.scale.setScalar(sc);
    m.position.set(0, h * 0.03, 0.32);
    g.add(m);
    gb(0.45, 0.25, 0.45, "#c9a640", 0, -0.45, 0.35);
    gb(0.18, 0.55, 0.18, "#f2e2b0", 0, -0.05, 0.35, { cast: false });
    const flame = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.26, 0.16),
      new THREE.MeshBasicMaterial({ color: "#ffc250" })
    );
    flame.position.set(0, 0.34, 0.35);
    g.add(flame);
  });
}

// Compact 80x45 Mystical Supper 3D voxel relief (embedded synchronously — works 100% offline).
const MYSTICAL_SUPPER = {
  w: 80,
  h: 45,
  pal: ["#c69347", "#b67c3e", "#b88848", "#d29e4c", "#daa857", "#e8b65f", "#c19a5f", "#c2a57d", "#e9c584", "#f1daac", "#ac6831", "#9b6a38", "#a87b47", "#723f18", "#742d14", "#84552a", "#a9885e", "#b8905b", "#896034", "#78532d", "#4a150a", "#701d0f", "#452d1f", "#997448", "#9a7e58", "#8f693e", "#8d441d", "#9a5425", "#d0b58c", "#4e3e2c", "#882f19", "#5c5240"],
  gold: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  grid: "kkqddqarq1akkkellleqlkleluueuqqqaqdrrqdqqeqrrdrrdqqulqeleeleqlkllflllr1qqrukddkekkqdrqdda1dkkklllllikklllueluellruuqqqqrruqqqqquleeleuelllllpkkleekklu1reuquqqkldeedaelq12elkkllkkjsnkleluelluelrlluullquleueluqluuffuelulkjspkkllkkeecaulereeddeq1qeklr1aeekljoono97jdlkulllullqlluleerqeuuuluuluuuluukldigsnngnjkkuubaqlkedrelaaqeleda0qedpgg777o9g77nllkkeullulluueeqqduulleuluulllldg77g9pg77ggpquq1rulleqafaeeuraa07dqqggggggosggh7ggpdjelkulluulluuluuelllklefjng7s77gsnoh6gggbre71rqullerderaa136ieaigg76gggsog67gs7777gjiedffekelluqqediig7s77s777gosoogggggnaui72aaruleddr166bddqdogg7ss99997h6g77777s7s7ss77g7gg7ss77s7sss77s777s9999s77ggofqlebbaareedq02aqllddo7s9s7s99hs99s77h77777s7ssssss7ssss77s7ss76777s99sh999ssss7odqelqueruddrc2jmmddqc2g9s1a79b7999999ss77777ssss7s77ss7777777ss9999996b992a1999sbabcruulleddrmtvtvf0fi79sc29sr199hrrs9999999ssss7ss7ssss99999999crg992r99ss9sg7ntmtbc1rulqdabtvooojeedjgga1sscg9surqr97c999sss9999999999s999669arrqs9hr27sssgradttmueiaqlqfdmvgvppirfdkdbogsss6acn11696r996a1199s1as9600q999119cb11sss6a1sotmdrfvvtruuhalqfmepgtqdq2fdjjcemtvog1089ss9hassssssss901ss72179ssc174698267gnbattttaafvvmjrc1ljfmjajmbqqrrdndjemmmmmtvpoacss96a1ss7a3sggs0a7ssaa79sh12goia1rerrtvvjrqqfvtvaralfimvovvfqaefbfjeemvvvtmmtvuuejpnng7776h61a6hh7g7gpngarqemmmtb3qarqtvb1qabivvcb1libtooooduartjpedamvvvpfttdrlllldqrrdlmmv1ammmmmedrraaulkijmtt1qiaatvdvv1rqoopb1enbivghqdu1pvtpemitvvmtcjvrblurrdrcakklkmtdmkktmffprr1ulejpbttiatt1jvvvtbaqvaaaef2pcnj1onqropjjdmmmvntmvtjarluqeaaqqlqqlmvmjrvvmu2jur3uluffrfttavvbajvovirqddauighcc21fgn2rfoimfvvmvnvvttqrceuaelfrqedqbjtv01tmtqiiaraum1fbddvti7oi0fthqdf2fdd3cggn201jbb03bogbtvijdoonmj1ivjlrqlerfjuudakmgtmmtrjv1h1ltrurgntvto2qaqaikd33bbe26ggg201nhn23bbi4ntjadvhrmr1ooqlrarddbplaqfekvtmm02r0aaqvvqruibitmiciqb3jbb40bbkc4gg2220poo3111i04bff12iefabhadrqi2dfcpkaruukttmt111irueonquqijijc3nn242e1a13ded46hh26h200400gbp42abj33dbb4aaon0ibfk13imraqrkmtmtb2di0jbader3cpi331iaa53mjdc40133h6hhngcb2nc00234bifd41l2i05cnb363dab5pdtea2rmmm4dkk02d4bdb44baj04cpcr330fb42n2ncgo6hto2fni2ij2623pj044jdf44ina251k2i0cdftj1fmti64b05nf4dca24nnt044cn02b452n2pbfcothhtohinihjki6nc446o640463cpo034dkd5ndb5jkkm4bbh56ppf5ddd15hi24c6533nphikjhibf2ot6hng2ini6iki6bnppohg676h64345c25654pj24dark40bgciinf35b25h555hhghoncn6ikj6inj2hn027s2ioi6iki6bnnncgggohgcc22nnpnhcnpj31dccd10nghpioib254ccgogggggnngb6ikj7pnjh762cccijgihikj7pnnpncnoggggggccbniipcpj30kh1k23cg2pfoiboogggggggoonpnni6fkj6pnjngccpnociop6jkj7innn033666444454pcpppppd25ikkf50ggcnjobb3444440h6h66nnni6jkj6pnjoonnhhhfjnphpkp7innn333454455554iniiiipdb551a55cggnpdnfp455543330033nnni7iki6pnjp66h430djnjchnhhinbi00341nccc056pfifffidjb6443cpgoibjifn0501bbb10300ibni6gphginjd530440djpfb066hidfb132iinnpfi24ippfbddjfjinnccngpfnfbii31pjppiji132bfjih666cfnjd455540djdinccccfdjg01jjpggonifbfg6h6jdjdjffbbbpocn6g6gfrfinooopdj10gjdiccggnidjd458540djjhgbncpddi6beioongnnnpfdghhhjmddffbbaabpnnhhhndjpoocnbnnjdb6idjnc2cggjjj355432dddocjjffdejgjic23333436njponhimedqfbbbbbbfpcnopdph0344330gpjojmdfbbbngjdd054433dmdnpkdqqdejci03303335554cpnb2nmdddfibbbbbdb1ppjc45554400430pcjkdqrafpnjdf434300ikdpgkedddkph34301003555543452hjemdddfffbfjc256455533443030332pkedqrdcndeb4343001ekj6jkdekdg244003335555555554ccmeddddjffdnc388855555554440032gdkddejhjle344530201kli6jddjgh044344455855855458hccmkmdddddnc24585555555555533302ojedjhple14343300001defcggh203433455555588854588h2gijdddicc2555885455555554433302hgggiej23003330001101ab10330443345555588885558886222ccccc4888555555555555444330002cbb133000303112111112334303445555555888888888998866664888858888847765855553300330300000000301111211112033034455554675858585888899998888888558884777645555543303000000000033",
};

/**
 * Synchronous 3D Voxel Relief Mystical Supper mural mounted on the back apse wall.
 */
export function addVoxelMysticalSupper(THREE, scene, { width, height, yBottom, z }) {
  const { w, h, pal, gold, grid } = MYSTICAL_SUPPER;
  const vx = width / w;
  const vy = height / h;
  const vz = vx * 0.9;

  const box = boxer(THREE, scene);
  box(width + 0.8, height + 0.8, 0.25, "#5a341c", 0, yBottom + height / 2, z - 0.05, { cast: false });
  box(width + 0.3, height + 0.3, 0.28, "#b88a2e", 0, yBottom + height / 2, z - 0.01, { cast: false, emissive: new THREE.Color("#2a1c06") });

  const goldCells = [];
  const paintCells = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = parseInt(grid[y * w + x], 36);
      const isGold = gold[idx];
      const depth = y <= 13 ? 3 : (y <= 31 && !(y > 25 && isGold)) ? 2 : (y > 26 && isGold) ? 0 : 1;
      (isGold ? goldCells : paintCells).push([x, y, depth, pal[idx]]);
    }
  }

  const env = candleEnv(THREE);
  const geo = new THREE.BoxGeometry(vx * 0.98, vy * 0.98, vz);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), col = new THREE.Color();

  const buildMesh = (list, material, tiltAmt = 0) => {
    if (!list.length) return;
    const im = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach(([cx, cy, depth, hex], i) => {
      p.set((cx - (w - 1) / 2) * vx, yBottom + (cy + 0.5) * vy, z + 0.22 + depth * vz * 0.45);
      if (tiltAmt) e.set((hash(cx, cy, 1) - 0.5) * tiltAmt, (hash(cx, cy, 2) - 0.5) * tiltAmt, 0);
      else e.set(0, 0, 0);
      q.setFromEuler(e);
      im.setMatrixAt(i, m4.compose(p, q, one));
      im.setColorAt(i, col.set(hex));
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = false;
    im.receiveShadow = true;
    scene.add(im);
  };

  buildMesh(goldCells, new THREE.MeshStandardMaterial({
    color: 0xffffff, metalness: 0.92, roughness: 0.22, envMap: env, envMapIntensity: 1.2, emissive: new THREE.Color("#2b1e08"),
  }), 0.08);
  buildMesh(paintCells, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.52, clearcoat: 0.85, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.35, emissive: new THREE.Color("#281d10"),
  }), 0);
}

/**
 * Overhead Byzantine dome sunlight & gentle additive sunbeams pouring onto the iconostasis & floor.
 */
export function addByzantineDomeLight(THREE, scene, {
  sources = [[-7, 29, -4], [0, 31, -6], [7, 29, -4]],
  targets = [[-5, 1, -8], [0, 1, -9], [5, 1, -8]],
  tint = "#ffe1a0",
  spotIntensity = 0.85,
  spotDist = 48,
  beamRTop = 1.6,
  beamRBot = 4.4,
  beamOp = 0.06,
} = {}) {
  sources.forEach((src, i) => {
    const tgt = targets[i] ?? targets[0];
    const at = new THREE.Vector3(...src);
    const to = new THREE.Vector3(...tgt);
    const spot = new THREE.SpotLight(tint, spotIntensity, spotDist, 0.58, 0.78, 1.15);
    spot.position.copy(at);
    spot.target.position.copy(to);
    scene.add(spot, spot.target);

    const dir = to.clone().sub(at);
    const b = beam(THREE, tint, beamRTop, beamRBot, dir.length(), beamOp);
    b.position.copy(at).addScaledVector(dir, 0.5);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
    scene.add(b);
  });
}
