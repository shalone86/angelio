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
export function meshOf(cells, lit = true) {
  const THREE = T();
  cube ??= new THREE.BoxGeometry(1, 1, 1);
  const mat = lit ? new THREE.MeshLambertMaterial() : new THREE.MeshBasicMaterial();
  const im = new THREE.InstancedMesh(cube, mat, Math.max(1, cells.length));
  const d = new THREE.Object3D(), col = new THREE.Color();
  cells.forEach(([x, y, z, c], i) => { d.position.set(x, y, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(c)); });
  return im;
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
  for (const p of sceneProps(id)) {
    const cells = cellsOf(p.name);
    if (!cells) continue;
    const g = new THREE.Group(), lo = Math.min(...cells.map((c) => c[1])) - 0.5;
    const m = meshOf(cells); m.position.y = -lo; g.add(m);
    g.scale.setScalar(p.scale); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn;
    scene.add(g);
  }
  // his people, where he made them
  for (const c of S.cast) {
    const cells = his[castSlug(id, c.role)];
    if (!cells?.length) continue;
    const g = piece(cells, 12); g.position.set(c.at[0], 0, c.at[1]); g.rotation.y = c.turn ?? 0;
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
