// Drawing for the Jesse Tree (three.js r128, the global THREE): voxel models as instanced meshes, and the day's verse
// scene (jesse-scenes.js), a little diorama with its sky, ground, props, an effect (stars, fire, rain…) and a slow
// camera move, played after a box opens while the story is read aloud. People come only from his own uploads
// (castSlug); without them the scene plays without people. Only jesse-view.js uses this.
import { SCENES, sceneProps, buildPiece, buildGround, castSlug } from "./jesse-scenes.js";

const T = () => globalThis.THREE;

/** {size, voxels} (MagicaVoxel numbers) → [x, y, z, hex] with y up, centered, standing on y = 0, facing +z. */
export const sceneOf = (m) => m.voxels.map(([x, y, z, c]) => [x - m.size[0] / 2 + 0.5, z + 0.5, -(y - m.size[1] / 2 + 0.5), c]);

let cube;
/** Voxels as one instanced mesh. */
export function meshOf(cells, lit = true, mat = null) {
  const THREE = T();
  cube ??= new THREE.BoxGeometry(1, 1, 1);
  mat ??= lit ? new THREE.MeshLambertMaterial() : new THREE.MeshBasicMaterial();
  const im = new THREE.InstancedMesh(cube, mat, Math.max(1, cells.length));
  const d = new THREE.Object3D(), col = new THREE.Color();
  cells.forEach(([x, y, z, c], i) => { d.position.set(x, y, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(c)); });
  return im;
}

// His people are painted in marker colors (docs/character-rules.md); in the story scenes they wear one set look.
const MARKER_LOOK = {
  "#255359": "#2e1d12", "#0066ff": "#2a1a10", "#0b346e": "#2a1a10", "#cccc99": "#e2b085", "#fad689": "#e2b085",
  "#ffcc99": "#7a5a3a", "#ff9966": "#2e5fa8", "#ff9999": "#4a2c1a", "#ffcccc": "#4a2c1a",
};
/** Someone's colors with the markers swapped for the scene's look. */
export const dressed = (cells) => cells.map(([x, y, z, c]) => [x, y, z, MARKER_LOOK[String(c).toLowerCase()] ?? c]);
/** Every person is drawn at the same size per voxel (a grown-up, 8 tall, is 12 high), so a child is shorter and someone
 * lying down is low. A double-size file (16 per side, every voxel 2 × 2 × 2: his eyes come in blocks) is drawn at half. */
export const personScale = (cells) => (cells.filter(([, , , c]) => ["#0066ff", "#0b346e"].includes(String(c).toLowerCase())).length > 8 ? 0.75 : 1.5);
/** The floor a model covers, [minX, maxX, minZ, maxZ], at a scale, place and turn. */
export function footprint(cells, s, x, z, turn = 0) {
  const xs = cells.map((c) => c[0]), zs = cells.map((c) => c[2]);
  const pts = [[Math.min(...xs) - 0.5, Math.min(...zs) - 0.5], [Math.max(...xs) + 0.5, Math.max(...zs) + 0.5]];
  const corners = [[pts[0][0], pts[0][1]], [pts[0][0], pts[1][1]], [pts[1][0], pts[0][1]], [pts[1][0], pts[1][1]]]
    .map(([a, b]) => [x + s * (a * Math.cos(turn) + b * Math.sin(turn)), z + s * (-a * Math.sin(turn) + b * Math.cos(turn))]);
  return [Math.min(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[1])), Math.max(...corners.map((c) => c[1]))];
}
/** Where someone can stand near their spot without being inside a prop or someone else: the nearest clear spot, trying
 * sideways first, then on a slant, then forward or back. The spot they get is added to `taken` (with room in front and
 * behind, so the next one isn't hidden behind them). */
export function clearSpot(cells, s, x, z, turn, taken) {
  const hits = (b, o) => b[0] < o[1] - 0.3 && b[1] > o[0] + 0.3 && b[2] < o[3] - 0.3 && b[3] > o[2] + 0.3;
  const free = (b) => !taken.some((t) => hits(b, t));
  const dirs = [[1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7], [0, 1], [0, -1]];
  let at = [x, z];
  search: for (let r = 0; r <= 24; r += 0.75) {
    for (const [dx, dz] of r ? dirs : [[0, 0]]) {
      if (free(footprint(cells, s, x + dx * r, z + dz * r, turn))) { at = [x + dx * r, z + dz * r]; break search; }
    }
  }
  const b = footprint(cells, s, at[0], at[1], turn);
  taken.push([b[0], b[1], b[2] - 4, b[3] + 4]);
  return at;
}
// What things are made of: gold shines like metal; a halo is see-through and gives off light; an angel is half
// see-through and glows a little.
const GOLDS = new Set(["#e8b84a", "#e0b84a"]), HALO = "#ffd75e";
export const isAngel = (role) => /angel|seraph|gabriel|michael|raphael/.test(role);
/** Cells sorted by what they're made of: { plain, gold, halo }. */
export function materialsOf(cells) {
  const parts = { plain: [], gold: [], halo: [] };
  for (const c of cells) { const h = String(c[3]).toLowerCase(); parts[h === HALO ? "halo" : GOLDS.has(h) ? "gold" : "plain"].push(c); }
  return parts;
}
/** A model with its materials: gold metal, glowing halos, and (for an angel) a soft see-through glow. */
export function finishOf(cells, angel = false) {
  const THREE = T(), g = new THREE.Group(), { plain, gold, halo } = materialsOf(cells);
  const ghost = angel ? { transparent: true, opacity: 0.85, emissive: new THREE.Color("#fff1c8"), emissiveIntensity: 0.4 } : {};
  if (plain.length) g.add(meshOf(plain, true, new THREE.MeshLambertMaterial(ghost)));
  if (gold.length) g.add(meshOf(gold, true, new THREE.MeshPhongMaterial({ specular: new THREE.Color("#fff0b0"), shininess: 90,
    emissive: new THREE.Color("#3a2600"), ...(angel ? { transparent: true, opacity: 0.9 } : {}) })));
  if (halo.length) {
    g.add(meshOf(halo, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })));
    const n = halo.length, mid = [0, 1, 2].map((k) => halo.reduce((a, c) => a + c[k], 0) / n);
    const lamp = new THREE.PointLight("#ffe28a", 0.9, 30); lamp.position.set(...mid); g.add(lamp);
  }
  return g;
}
/** One of his people, standing on the ground (origin at the bottom center). */
export function castModel(cells, angel = false) {
  const THREE = T(), g = new THREE.Group(), s = personScale(cells), bot = Math.min(...cells.map((c) => c[1])) - 0.5;
  const m = finishOf(dressed(cells), angel); m.scale.setScalar(s); m.position.y = -bot * s; g.add(m);
  return g;
}

/** A model scaled to a height, hanging from its top (origin at the top center) or standing (origin at the bottom). */
export function piece(cells, height, from = "bottom") {
  const THREE = T(), g = new THREE.Group(), inner = new THREE.Group();
  const ys = cells.map((c) => c[1]), top = Math.max(...ys) + 0.5, bot = Math.min(...ys) - 0.5;
  const w = Math.max(...cells.map((c) => Math.max(Math.abs(c[0]), Math.abs(c[2])))) * 2 + 1;
  const s = height / Math.max(top - bot, w * 0.8);
  inner.add(meshOf(cells)); inner.scale.setScalar(s); inner.position.y = from === "top" ? -top * s : -bot * s;
  g.add(inner);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(w * s, (top - bot) * s, w * s), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = from === "top" ? -((top - bot) * s) / 2 : ((top - bot) * s) / 2;
  g.add(hit); g.userData.hit = hit;
  return g;
}

// ───────── effects: little glowing cubes (or points, for stars) that move on their own ─────────

const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => a + (b - a) * k;

/** n cubes; at(i, seconds) → [x, y, z, size] (size 0 hides one). */
function swarm(n, colors, at) {
  const THREE = T();
  cube ??= new THREE.BoxGeometry(1, 1, 1);
  const im = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial(), n), col = new THREE.Color(), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) im.setColorAt(i, col.set(colors[i % colors.length]));
  const update = (s) => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, size] = at(i, s);
      d.position.set(x, y, z); d.scale.setScalar(Math.max(0.001, size)); d.rotation.set(s + i, s * 0.7 + i, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { obj: im, update };
}

function halo(color, r, opacity) {
  const THREE = T();
  return new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}

/** One effect of a scene: { obj, update(seconds) }. */
export function effect({ kind, at = [0, 10, 0], color = "#fff3a0", count }) {
  const THREE = T(), [ax, ay, az] = at;
  if (kind === "stars") {
    const n = count ?? 180, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rnd(i, 1) * Math.PI * 2, up = 0.12 + rnd(i, 2) * 0.85, r = 170;
      pos.set([Math.cos(a) * Math.cos(up) * r, Math.sin(up) * r, Math.sin(a) * Math.cos(up) * r - 20], i * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: "#ffffff", size: 2.4, sizeAttenuation: false, transparent: true });
    return { obj: new THREE.Points(geo, mat), update: (s) => { mat.opacity = 0.75 + Math.sin(s * 2.3) * 0.25; } };
  }
  if (kind === "light" || kind === "glow") {
    const g = new THREE.Group(), big = kind === "light";
    const core = halo(color, big ? 2.6 : 1.2, big ? 1 : 0.6), ring = halo(color, big ? 6 : 5, big ? 0.28 : 0.22);
    const lamp = new THREE.PointLight(color, big ? 1.1 : 0.8, big ? 140 : 60);
    g.add(core, ring, lamp); g.position.set(ax, ay, az);
    return { obj: g, update: (s) => { const p = 1 + Math.sin(s * 2.4) * 0.12; ring.scale.setScalar(p); core.scale.setScalar(1 + Math.sin(s * 3.1) * 0.06); } };
  }
  if (kind === "sparkle") return swarm(count ?? 26, [color, "#ffffff"], (i, s) => {
    const a = rnd(i, 3) * 6.28 + s * (0.6 + rnd(i, 4)), r = 2.5 + rnd(i, 5) * 5, y = ((rnd(i, 6) * 10 + s * 1.5) % 10) - 3;
    return [ax + Math.cos(a) * r, ay + y, az + Math.sin(a) * r, 0.35 + 0.35 * Math.max(0, Math.sin(s * 5 + i))];
  });
  if (kind === "rain") return swarm(count ?? 220, ["#bcd6f0", "#e8f2ff"], (i, s) => {
    const y = 60 - ((rnd(i, 7) * 60 + s * 38) % 60);
    return [(rnd(i, 8) - 0.5) * 90, y, (rnd(i, 9) - 0.5) * 70, 0.3];
  });
  if (kind === "fire") return swarm(count ?? 40, ["#fff3a0", "#ffcf3a", "#ff8a1e", "#e8401e"], (i, s) => {
    const k = (rnd(i, 10) + s * (0.7 + rnd(i, 11) * 0.6)) % 1;
    return [ax + (rnd(i, 12) - 0.5) * 4 * (1 - k) + Math.sin(s * 6 + i) * 0.4, ay + k * 9, az + (rnd(i, 13) - 0.5) * 4 * (1 - k), 1.3 * (1 - k)];
  });
  if (kind === "dust") return swarm(count ?? 44, ["#d8bc8a", "#c8a878", "#e8d4a8"], (i, s) => {
    const k = (rnd(i, 14) + s * 0.25) % 1, a = rnd(i, 15) * 6.28, r = 2 + k * 16;
    return [ax + Math.cos(a) * r, ay + k * 7 + Math.sin(k * 3) * 2, az + Math.sin(a) * r * 0.6, 1.8 * Math.sin(k * Math.PI)];
  });
  if (kind === "notes") return swarm(count ?? 12, ["#f2c230", "#ffe28a"], (i, s) => {
    const k = (rnd(i, 16) + s * 0.18) % 1;
    return [ax + (rnd(i, 17) - 0.5) * 16 + Math.sin(s * 2 + i) * 2, ay + k * 18, az + (rnd(i, 18) - 0.5) * 6, 0.9 * Math.sin(k * Math.PI)];
  });
  if (kind === "smoke") return swarm(count ?? 30, ["#e8e4ec", "#cfc8d8", "#f6f2fa"], (i, s) => {
    const k = (rnd(i, 19) + s * 0.15) % 1;
    return [ax + Math.sin(k * 6 + i) * (1 + k * 4), ay + k * 20, az + Math.cos(k * 5 + i) * (1 + k * 3), 0.6 + k * 2.4 * (1 - k * 0.6)];
  });
  if (kind === "climb") return swarm(count ?? 18, [color, "#ffffff"], (i, s) => {
    const up = i % 2 === 0, k = (rnd(i, 20) + s * 0.2) % 1, h = up ? k : 1 - k;
    return [ax + (up ? -1.6 : 1.6), ay + h * 34, az, 0.9 + 0.3 * Math.sin(s * 4 + i)];
  });
  return { obj: new THREE.Group(), update() {} };
}

// ───────── the scene ─────────

const built = new Map(); // a piece's cells, made once
const cellsOf = (name) => { if (!built.has(name)) { const m = buildPiece(name); built.set(name, m ? sceneOf(m) : null); } return built.get(name); };

function skyTexture(top, bottom) {
  const THREE = T();
  try {
    const c = document.createElement("canvas"); c.width = 2; c.height = 256;
    const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 2, 256);
    return new THREE.CanvasTexture(c);
  } catch { return new THREE.Color(bottom); }
}

const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/** Where the camera is, k (0…1) along the scene's move: [position, target]. Wider on a tall phone screen. */
export function storyCamera(kind, k, aspect = 1.5) {
  const e = ease(Math.min(1, Math.max(0, k))), f = aspect < 0.9 ? 1.35 : aspect < 1.2 ? 1.15 : 1;
  if (kind === "orbit") { const a = mix(-0.7, 0.7, e), r = 58 * f; return [[Math.sin(a) * r, 20, Math.cos(a) * r], [0, 8, 0]]; }
  if (kind === "rise") return [[0, mix(6, 18, e), mix(58, 50, e) * f], [0, mix(8, 30, e), mix(0, -30, e)]];
  if (kind === "pan") { const x = mix(-24, 24, e); return [[x, 18, 56 * f], [x * 0.4, 8, 0]]; }
  return [[0, mix(22, 14, e), mix(74, 44, e) * f], [0, 8, 0]]; // push
}

/**
 * The day's verse scene: { scene, camera, update(k, seconds), dispose() }. his: his uploads {slug: cells}.
 * k is how far along the camera move is (0…1); seconds keeps the effects moving.
 */
export function storyScene(id, his = {}) {
  const THREE = T(), S = SCENES[id];
  if (!S) return null;
  const scene = new THREE.Scene(), night = S.sky[0] < "#40";
  scene.background = skyTexture(S.sky[0], S.sky[1]);
  const inside = S.ground === "floor" && night;
  scene.add(new THREE.HemisphereLight(night ? 0xb8c8ff : 0xfff6e0, 0x6a5a40, night ? 0.55 : 0.85));
  const sun = new THREE.DirectionalLight(night ? 0x9fb0ff : 0xffffff, inside ? 0.3 : night ? 0.35 : 0.6); sun.position.set(30, 60, 40); scene.add(sun);

  const ground = new THREE.Group(); ground.add(meshOf(sceneOf(buildGround(S.ground)))); ground.position.y = -1; scene.add(ground);
  const taken = []; // the floor each prop stands on, so people can step clear of it
  for (const p of sceneProps(id)) {
    const cells = cellsOf(p.name);
    if (!cells) continue;
    const g = new THREE.Group(), lo = Math.min(...cells.map((c) => c[1])) - 0.5;
    const m = finishOf(cells); m.position.y = -lo; g.add(m);
    g.scale.setScalar(p.scale); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn;
    scene.add(g);
    const box = footprint(cells, p.scale, p.x, p.z, p.turn);
    if (box[1] - box[0] < 24 && box[3] - box[2] < 24) taken.push(box); // not a stable or a backdrop people stand inside
  }
  // his people, where he made them
  for (const c of S.cast) {
    const cells = his[castSlug(id, c.role)];
    if (!cells?.length) continue;
    const [x, z] = c.lies ? c.at : clearSpot(cells, personScale(cells), c.at[0], c.at[1], c.turn ?? 0, taken);
    const g = castModel(cells, isAngel(c.role)); g.position.set(x, 0, z); g.rotation.y = c.turn ?? 0;
    scene.add(g);
  }
  const fx = S.fx.map(effect);
  for (const f of fx) scene.add(f.obj);

  const camera = new THREE.PerspectiveCamera(40, 1, 1, 600);
  const update = (k, seconds) => {
    const [p, t] = storyCamera(S.cam, k, camera.aspect);
    camera.position.set(...p); camera.lookAt(...t); camera.updateMatrixWorld();
    for (const f of fx) f.update(seconds);
  };
  update(0, 0);
  const dispose = () => scene.traverse((o) => {
    if (o.geometry && o.geometry !== cube) o.geometry.dispose();
    if (o.material) o.material.dispose();
    if (scene.background?.dispose) scene.background.dispose();
  });
  return { scene, camera, update, dispose };
}
