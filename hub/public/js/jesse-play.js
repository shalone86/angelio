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
 * lying down is low. A double-size file (16 per side, every voxel 2 × 2 × 2: his eye marks come in blocks) is drawn at half. */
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
// What things are made of: gold shines like metal; a halo is see-through light; an angel is a little see-through and
// glows. The same look as the lessons (workshop/three/core.js `haloLight`, `angelDepth`).
const GOLDS = new Set(["#e8b84a", "#e0b84a"]), HALO = "#ffd75e";
const isHalo = (c) => String(c[3]).toLowerCase() === HALO;
/** A real halo is 37 blocks of this gold behind a head; Mary's 3 are her trim. */
export const hasHalo = (cells) => cells.filter(isHalo).length >= 30;
export const isAngel = (role) => /angel|seraph|gabriel|michael|raphael/.test(role);
/** Cells sorted by what they're made of: { plain, gold, halo }. halo: does this model wear one? */
export function materialsOf(cells, halo = hasHalo(cells)) {
  const parts = { plain: [], gold: [], halo: [] };
  for (const c of cells) parts[halo && isHalo(c) ? "halo" : GOLDS.has(String(c[3]).toLowerCase()) ? "gold" : "plain"].push(c);
  return parts;
}
/** Only the outside faces of some blocks, so nothing see-through shows walls between them. */
export function skinOf(cells) {
  const THREE = T(), key = (x, y, z) => `${x},${y},${z}`, has = new Set(cells.map(([x, y, z]) => key(x, y, z))), pos = [], nor = [], index = [];
  for (const [x, y, z] of cells) for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
    if (has.has(key(x + n[0], y + n[1], z + n[2]))) continue;
    const u = [n[1], n[2], n[0]].map(Math.abs), w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], v = pos.length / 3;
    for (const [p, q] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { pos.push(...[x, y, z].map((o, i) => o + n[i] / 2 + u[i] * p + w[i] * q)); nor.push(...n); }
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(index);
  return geo;
}
/** A halo is light, not blocks: "Shining gold", his pick in the halo workshop (Dec 23), the same as in the lessons
 *  (haloLight in workshop/three/core.js). Its depth goes first, so only its front shows. */
const haloClock = { value: 0 };
function haloLight(cells) {
  const THREE = T(), g = new THREE.Group(), geo = skinOf(cells), xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
  const mid = (a) => (Math.min(...a) + Math.max(...a)) / 2, r = (Math.max(...xs) - Math.min(...xs) + 1) / 2;
  const depth = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }));
  const light = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { mid: { value: new THREE.Vector2(mid(xs), mid(ys)) }, r: { value: r }, t: haloClock }, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: "varying vec3 vP; varying vec3 vN; varying float vT; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position,1.0); vec3 n = normalize(mat3(modelMatrix) * vec3(0.0,0.0,1.0)), v = normalize(cameraPosition - w.xyz); vT = n.x * 1.45 + n.y * 1.15 + (v.x + v.y) * 0.35; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform vec2 mid; uniform float r, t; varying vec3 vP; varying vec3 vN; varying float vT; void main(){ vec2 p = (vP.xy - mid) / r; float d = clamp(length(p) / 1.15, 0.0, 1.0), k = mix(0.78, 0.3, smoothstep(0.35, 1.0, d)) * (abs(vN.z) > 0.5 ? 1.0 : 0.8), e = (p.x + p.y * 0.7) * 2.2 + vT * 3.0 + t * 0.9, s = pow(max(0.0, cos(e)), 10.0), b = smoothstep(-0.5, 1.0, cos(e * 0.5 + 0.6)); vec3 c = mix(vec3(0.96, 0.66, 0.2), vec3(1.0, 0.9, 0.52), b) + vec3(1.0, 0.96, 0.82) * s * 0.75; k = min(1.3, k * (1.1 + 0.25 * s)); gl_FragColor = vec4(c * k, min(1.0, k * 0.98)); }",
  }));
  // the bright band slides with time: each drawn frame moves the clock
  light.onBeforeRender = () => { haloClock.value = performance.now() / 1000; };
  depth.renderOrder = 1.9; light.renderOrder = 2; g.add(depth, light);
  return g;
}
/** A model with its materials: gold metal, a glowing halo, and (for an angel) a soft see-through glow. */
export function finishOf(cells, angel = false, wears = hasHalo(cells)) {
  const THREE = T(), g = new THREE.Group(), { plain, gold, halo } = materialsOf(cells, wears);
  const add = (part, mat) => {
    const m = meshOf(part, true, mat); g.add(m);
    if (!angel) return;
    // drawn first and writing only depth: the scene shows through the angel, never the angel's own insides
    const d = new THREE.InstancedMesh(m.geometry, new THREE.MeshBasicMaterial({ colorWrite: false }), m.count);
    d.instanceMatrix = m.instanceMatrix; d.renderOrder = 1; g.add(d);
  };
  if (plain.length) add(plain, new THREE.MeshLambertMaterial(angel ? { transparent: true, opacity: 0.85, emissive: new THREE.Color("#fff1c8"), emissiveIntensity: 0.4 } : {}));
  if (gold.length) add(gold, new THREE.MeshPhongMaterial({ specular: new THREE.Color("#fff0b0"), shininess: 90,
    emissive: new THREE.Color("#3a2600"), ...(angel ? { transparent: true, opacity: 0.9 } : {}) }));
  if (halo.length) {
    g.add(haloLight(halo));
    const n = halo.length, mid = [0, 1, 2].map((k) => halo.reduce((a, c) => a + c[k], 0) / n);
    const lamp = new THREE.PointLight("#ffe28a", 0.9, 30); lamp.position.set(...mid); g.add(lamp);
  }
  return g;
}
/** One of his people, standing on the ground (origin at the bottom center). look: only the head moves (his idea, Dec 18):
 *  the top 4 layers (his heads are 4 high) turn around the neck: "up" tips it back to the sky, "down" bows it, "left" and
 *  "right" turn it (their own left/right). See docs/3d-tricks.md. */
export function castModel(cells, angel = false, { look = null } = {}) {
  const THREE = T(), g = new THREE.Group(), s = personScale(cells), bot = Math.min(...cells.map((c) => c[1])) - 0.5;
  const dressedCells = dressed(cells), wears = hasHalo(cells), inner = new THREE.Group();
  const TURN = { up: [-0.5, 0], down: [0.4, 0], left: [0, 0.6], right: [0, -0.6] }[look];
  if (TURN) {
    // The head is found from his eye marks (his crown is 2 above them, 4 at double size), not the top voxel: a staff or a tall
    // hat would fool that (his note: Jesse's head split in half). Only the head's own columns turn, not a staff beside it.
    const big = s === 0.75, eyeCells = cells.filter(([, , , c]) => ["#0066ff", "#0b346e"].includes(String(c).toLowerCase()));
    const top = eyeCells.length ? Math.max(...eyeCells.map((c) => c[1])) + (big ? 4 : 2) : Math.max(...cells.map((c) => c[1]));
    const neck = top - 3.5 * (big ? 2 : 1), key = (c) => `${c[0]},${c[1]},${c[2]}`;
    // the head: everything above the neck joined to his eye marks (hair, a hat), never a staff that stands apart
    // (a beard hangs one row below the chin: it goes with the head too, his note)
    const beard = new Set(cells.filter((c) => c[1] > neck - 1 && c[1] <= neck && ["#255359", "#aaaaaa", "#777777"].includes(String(c[3]).toLowerCase())).map(key));
    const above = new Map(dressedCells.filter((c) => c[1] > neck || beard.has(key(c))).map((c) => [key(c), c])), inHead = new Set();
    const todo = eyeCells.length ? eyeCells.map(key).filter((k) => above.has(k)) : [...above.keys()];
    while (todo.length) {
      const k = todo.pop();
      if (inHead.has(k)) continue;
      inHead.add(k);
      const [x, y, z] = k.split(",").map(Number);
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const n = `${x + dx},${y + dy},${z + dz}`; if (above.has(n) && !inHead.has(n)) todo.push(n); }
    }
    const isHead = (c) => inHead.has(key(c));
    const head = dressedCells.filter(isHead), body = dressedCells.filter((c) => !isHead(c));
    const zs = head.map((c) => c[2]), mid = (Math.min(...zs) + Math.max(...zs)) / 2;
    const pivot = new THREE.Group(); pivot.position.set(0, neck, mid);
    const h = finishOf(head.map(([x, y, z, c]) => [x, y - neck, z - mid, c]), angel, wears); pivot.add(h); pivot.rotation.set(TURN[0], TURN[1], 0);
    inner.add(finishOf(body, angel, wears), pivot);
  } else inner.add(finishOf(dressedCells, angel, wears));
  inner.scale.setScalar(s); inner.position.y = -bot * s; g.add(inner);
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
export function effect({ kind, at = [0, 10, 0], color = "#fff3a0", count, grow = false, size = 1 }) {
  const THREE = T(), [ax, ay, az] = at;
  if (kind === "stars") {
    const n = count ?? 180, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rnd(i, 1) * Math.PI * 2, up = 0.12 + rnd(i, 2) * 0.85, r = 170;
      pos.set([Math.cos(a) * Math.cos(up) * r, Math.sin(up) * r, Math.sin(a) * Math.cos(up) * r - 20], i * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: "#ffffff", size: 2.4, sizeAttenuation: false, transparent: true });
    // grow: more and more stars come out as the scene plays ("more than the stars", Genesis 15:5)
    return { obj: new THREE.Points(geo, mat), update: (s, k = 1) => { mat.opacity = 0.75 + Math.sin(s * 2.3) * 0.25; if (grow) geo.setDrawRange(0, Math.ceil(n * (0.08 + 0.92 * k))); } };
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
    return [ax + (rnd(i, 12) - 0.5) * 4 * size * (1 - k) + Math.sin(s * 6 + i) * 0.4, ay + k * 9 * size, az + (rnd(i, 13) - 0.5) * 4 * size * (1 - k), 1.3 * Math.sqrt(size) * (1 - k)];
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
  if (kind === "fish") return swarm(count ?? 14, ["#f2a33a", "#3f8fe0", "#e8e4ec"], (i, s) => { // leaping out of the sea and back
    const k = (rnd(i, 21) + s * 0.35) % 1, a = rnd(i, 22) * 6.28, r = 6 + rnd(i, 23) * 16;
    return [ax + Math.cos(a) * r + k * 4, ay + Math.sin(k * Math.PI) * 5, az + Math.sin(a) * r * 0.6, 0.9 * Math.sin(k * Math.PI)];
  });
  if (kind === "birds") return swarm(count ?? 12, ["#ffffff", "#3a3a4a", "#f2d63a"], (i, s) => { // circling, wings beating
    const a = rnd(i, 24) * 6.28 + s * (0.5 + rnd(i, 25) * 0.4), r = 10 + rnd(i, 26) * 18;
    return [ax + Math.cos(a) * r, ay + rnd(i, 27) * 10 + Math.sin(s * 2 + i) * 1.5, az + Math.sin(a) * r * 0.5, 0.7 + 0.4 * Math.abs(Math.sin(s * 9 + i))];
  });
  if (kind === "frost") { // manna on the ground like frost (Exodus 16:14): more and more white flakes as the morning goes on
    const n = count ?? 320, sw = swarm(n, ["#ffffff", "#f4f0e4", "#fbfaf2"], (i) => {
      const a = rnd(i, 50) * 6.28, r = Math.sqrt(rnd(i, 51)) * 22;
      return [Math.cos(a) * r, 0.15, Math.sin(a) * r, 0.55 + rnd(i, 52) * 0.35];
    });
    const base = sw.update;
    return { obj: sw.obj, update: (s, k = 1) => { base(s); sw.obj.count = Math.ceil(n * (grow ? 0.05 + 0.95 * Math.min(1, k * 1.3) : 1)); } };
  }
  if (kind === "quail") return swarm(count ?? 16, ["#8a6a4a", "#a8885a", "#6a4a30"], (i, s) => { // quail flying in low, over the camp
    const a = rnd(i, 53) * 6.28 + s * (0.35 + rnd(i, 54) * 0.3), r = 6 + rnd(i, 55) * 16;
    return [ax + Math.cos(a) * r, ay + rnd(i, 56) * 6 + Math.sin(s * 3 + i), az + Math.sin(a) * r * 0.6, 0.8 + 0.4 * Math.abs(Math.sin(s * 11 + i))];
  });
  if (kind === "pillar") { // the pillar of cloud (Exodus 13:21): a tall column of soft puffs, slowly turning
    const g = new THREE.Group(), puff = new THREE.IcosahedronGeometry(1, 3), puffs = [];
    const mat = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: new THREE.Color("#8a8a90"), transparent: true, opacity: 0.94 });
    for (let i = 0; i < (count ?? 26); i++) {
      const m = new THREE.Mesh(puff, mat), h = i * 1.6, r = 2.6 + rnd(i, 57) * 1.6 + h * 0.03;
      m.userData = { a: rnd(i, 58) * 6.28, h, r, d: 1.2 + rnd(i, 59) * 1.4 };
      g.add(m); puffs.push(m);
    }
    g.position.set(ax, ay, az);
    return { obj: g, update: (s) => { for (const m of puffs) { const { a, h, r, d } = m.userData, t = a + s * 0.3; m.position.set(Math.cos(t) * d, h + 2, Math.sin(t) * d); m.scale.setScalar(r * (1 + Math.sin(s + h) * 0.05)); } } };
  }
  if (kind === "clouds") { // round, fluffy clouds (his note, Dec 18): clumps of soft puffs that drift and breathe
    const g = new THREE.Group(), puff = new THREE.IcosahedronGeometry(1, 3), puffs = [];
    const mat = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: new THREE.Color("#7a7a90"), transparent: true, opacity: 0.96 });
    const clumps = count ?? 5;
    for (let c = 0; c < clumps; c++) {
      const cx = (c - (clumps - 1) / 2) * 7 + (rnd(c, 40) - 0.5) * 3, cz = (rnd(c, 41) - 0.5) * 8, cy = (rnd(c, 42) - 0.5) * 3;
      for (let i = 0; i < 7; i++) {
        const m = new THREE.Mesh(puff, mat), r = 2.2 + rnd(c * 7 + i, 43) * 2.4;
        m.position.set(cx + (i - 3) * 1.6, cy + (i % 3 === 1 ? 1.6 : 0) + (r - 3) * 0.4, cz + (rnd(c * 7 + i, 44) - 0.5) * 3);
        m.scale.set(r, r * 0.8, r); g.add(m); puffs.push([m, r, c * 7 + i]);
      }
    }
    g.position.set(ax, ay, az);
    return { obj: g, update: (s) => { g.position.x = ax + Math.sin(s * 0.25) * 1.2;
      for (const [m, r, i] of puffs) { const b = 1 + Math.sin(s * 0.8 + i) * 0.05; m.scale.set(r * b, r * 0.8 * b, r * b); } } };
  }
  if (kind === "lamp") { // a warm light with nothing to see: lights the faces (a lantern, a lit room)
    const l = new THREE.PointLight(color, size, 70); l.position.set(ax, ay, az); return { obj: l, update() {} };
  }
  if (kind === "rays") { // rays of light from an angel: thin beams spreading out and slowly turning
    const g = new THREE.Group(), n = count ?? 10, mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 14 * size, 0.5), mat); m.geometry.translate(0, 7 * size, 0); m.rotation.z = (i / n) * Math.PI * 2; g.add(m); }
    g.position.set(ax, ay, az);
    return { obj: g, update: (s) => { g.rotation.z = s * 0.15; mat.opacity = 0.26 + Math.sin(s * 2) * 0.08; } };
  }
  if (kind === "incense") { // real smoke (his plan, Dec 18): soft round puffs that rise from the coals, spread, drift and fade
    const g = new THREE.Group(), puff = new THREE.IcosahedronGeometry(1, 2), puffs = [];
    for (let i = 0; i < (count ?? 22); i++) {
      const mat = new THREE.MeshLambertMaterial({ color: color === "#fff3a0" ? "#f2eef6" : color, emissive: new THREE.Color("#6a6670"), transparent: true, opacity: 0.7, depthWrite: false });
      const m = new THREE.Mesh(puff, mat); g.add(m); puffs.push([m, rnd(i, 60), rnd(i, 61) * 6.28]);
    }
    g.position.set(ax, ay, az);
    return { obj: g, update: (s) => { for (const [m, o, a] of puffs) {
      const k = (o + s * 0.12) % 1, sway = Math.sin(s * 0.7 + a) * (0.5 + k * 3);
      m.position.set(sway + Math.cos(a) * k * 2.5, k * 18 * size, Math.sin(a) * k * 2.5);
      m.scale.setScalar((0.5 + k * 2.6) * size); m.material.opacity = 0.75 * Math.min(1, k * 6) * (1 - k);
    } } };
  }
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
  if (kind === "tilt") return [[0, mix(12, 6, e), mix(64, 52, e) * f], [0, mix(8, 16, e), mix(0, -10, e)]];
  if (kind === "ladder") return [[0, mix(8, 10, e), mix(70, 64, e) * f], [0, mix(10, 24, e), -6]];
  if (kind === "pan") { const x = mix(-24, 24, e); return [[x, 18, 56 * f], [x * 0.4, 8, 0]]; }
  return [[0, mix(22, 14, e), mix(74, 44, e) * f], [0, 8, 0]]; // push
}

// Water and light (his notes, Dec 18): a brook sits down in the ground and ripples; a rainbow is see-through light.
const WATER = new Set(["brook"]), GLOW = new Set(["rainbow"]);
/** A brook set into the ground: the ground under it drops one step and turns to riverbed (groundCells is changed), and
 *  the water is a thin see-through shining layer whose ripples run downstream. */
function water(cells, p, groundCells) {
  const THREE = T(), wet = new Set(), r = p.scale * 0.75, c0 = Math.cos(p.turn), s0 = Math.sin(p.turn);
  for (const [x, , z] of cells) {
    const wx = p.x + p.scale * (x * c0 + z * s0), wz = p.z + p.scale * (-x * s0 + z * c0);
    for (let gx = Math.floor(wx - r); gx <= Math.ceil(wx + r); gx++) for (let gz = Math.floor(wz - r); gz <= Math.ceil(wz + r); gz++)
      if (Math.abs(gx + 0.5 - wx) <= r && Math.abs(gz + 0.5 - wz) <= r) wet.add(`${gx},${gz}`);
  }
  for (const c of groundCells) if (wet.has(`${Math.floor(c[0])},${Math.floor(c[2])}`)) { c[1] -= 1; c[3] = (Math.floor(c[0]) + Math.floor(c[2])) % 3 ? "#4a6a5a" : "#6a7a62"; }
  const onGround = ([x, , z]) => Math.hypot(p.x + p.scale * (x * c0 + z * s0), p.z + p.scale * (-x * s0 + z * c0)) < 23.2;
  const flat = cells.filter(onGround).map(([x, , z]) => [x, 0, z, "#4f9ae0"]); // none hanging off the ground's edge
  const mesh = meshOf(flat, true, new THREE.MeshPhongMaterial({ transparent: true, opacity: 0.78, specular: new THREE.Color("#ffffff"), shininess: 90, depthWrite: false }));
  mesh.scale.y = 0.5;
  const deep = new THREE.Color("#2f7ad0"), light = new THREE.Color("#8fd0ff"), glint = new THREE.Color("#ffffff"), col = new THREE.Color();
  const update = (s) => {
    flat.forEach(([x, , z], i) => {
      const w = 0.5 + 0.5 * Math.sin(x * 0.55 + z * 0.3 - s * 2.4), shine = Math.sin(x * 1.7 - z * 1.3 + s * 3.1 + i) > 0.96;
      im.setColorAt(i, shine ? glint : col.copy(deep).lerp(light, w * 0.7));
    });
    im.instanceColor.needsUpdate = true;
  };
  const im = mesh; update(0);
  return { obj: mesh, update };
}
/** Light you can see through (a rainbow): each band keeps its own color, unshaded so it glows, half see-through,
 *  with a faint wider glow around it. */
function glowOf(cells) {
  const THREE = T(), g = new THREE.Group();
  g.add(meshOf(cells, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false })));
  const soft = meshOf(cells, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
  soft.scale.setScalar(1.04); g.add(soft);
  return g;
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

  const groundCells = sceneOf(buildGround(S.ground)), moving = []; // moving: water that ripples
  const ground = new THREE.Group(); ground.position.y = -1; scene.add(ground);
  const taken = []; // the floor each prop stands on, so people can step clear of it
  const later = []; // props that appear partway through the story: [group, from, scale]
  const falls = []; // props that fall down flat partway through (Jericho's walls): [group, fall, scale]
  for (const p of sceneProps(id)) {
    const cells = cellsOf(p.name);
    if (!cells) continue;
    const g = new THREE.Group(), lo = Math.min(...cells.map((c) => c[1])) - 0.5;
    if (WATER.has(p.name)) { const w = water(cells, p, groundCells); g.add(w.obj); moving.push(w.update); }
    else { const m = GLOW.has(p.name) ? glowOf(cells) : finishOf(cells); m.position.y = -lo; g.add(m); }
    g.scale.setScalar(p.scale); g.position.set(p.x, WATER.has(p.name) ? -0.7 : p.y, p.z); g.rotation.y = p.turn;
    if (p.fall) falls.push([g, p.fall, p.scale]);
    scene.add(g);
    if (p.from) { later.push([g, p.from, p.scale]); g.visible = false; }
    const box = footprint(cells, p.scale, p.x, p.z, p.turn);
    if (box[1] - box[0] < 24 && box[3] - box[2] < 24) taken.push(box); // not a stable or a backdrop people stand inside
  }
  ground.add(meshOf(groundCells)); // after the water has cut its bed
  // his people, where he made them
  for (const c of S.cast) {
    const cells = his[castSlug(id, c.role)];
    if (!cells?.length) continue;
    const [x, z] = c.lies || c.y || c.stay ? c.at : clearSpot(cells, personScale(cells), c.at[0], c.at[1], c.turn ?? 0, taken);
    const g = castModel(cells, isAngel(c.role), { look: c.look }); g.position.set(x, c.y ?? 0, z); g.rotation.y = c.turn ?? 0;
    scene.add(g);
  }
  const fx = S.fx.map((f) => ({ ...effect(f), from: f.from ?? 0, until: f.until ?? 2 }));
  for (const f of fx) scene.add(f.obj);
  const grow = (k, from) => Math.min(1, Math.max(0, (k - from) / 0.08)); // 0 → 1 over a short moment

  const camera = new THREE.PerspectiveCamera(40, 1, 1, 600);
  const update = (k, seconds) => {
    const [p, t] = storyCamera(S.cam, k, camera.aspect);
    camera.position.set(...p); camera.lookAt(...t); camera.updateMatrixWorld();
    for (const m of moving) m(seconds);
    for (const f of fx) { f.obj.visible = k >= f.from && k < f.until; if (f.obj.visible) f.update(seconds, k); }
    for (const [g, fall, sc] of falls) { // down flat: squashed to rubble with a shake, the dust rising from it
      const e = ease(Math.min(1, Math.max(0, (k - fall) / 0.18)));
      g.scale.set(sc * (1 + e * 0.08), sc * Math.max(0.12, 1 - e * 0.88), sc * (1 + e * 0.15));
      g.rotation.z = e > 0 && e < 1 ? Math.sin(seconds * 40) * 0.01 : 0;
    }
    for (const [g, from, sc] of later) { const e = grow(k, from); g.visible = e > 0; g.scale.setScalar(sc * Math.max(0.001, ease(e))); }
  };
  update(0, 0);
  const dispose = () => scene.traverse((o) => {
    if (o.geometry && o.geometry !== cube) o.geometry.dispose();
    if (o.material) o.material.dispose();
    if (scene.background?.dispose) scene.background.dispose();
  });
  return { scene, camera, update, dispose };
}
