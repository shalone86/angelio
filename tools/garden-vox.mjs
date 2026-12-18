// Garden Givers' garden styles as MagicaVoxel files, for his Drawings checklist (group "Garden Givers: garden styles"):
// for each style in DECOR_IDS (apps/garden/public/js/decor.js), written to hub/public/studio/garden/:
//   garden-style-<id>.vox  the style's scenery (day, solo layout), built from plain blocks: no wall, cart or beds
//   garden-hat-<id>.vox    his monk (monk-idle, frame 0) wearing the style's hat/outfit (outfits.js), marker colors kept
// The hats need the network (his monk comes from angelio.org/api/art; it is not stored in the repo): without it only the
// scenery is written. His upload with the same slug wins in the game. Run: node tools/garden-vox.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { writeVox } from "../hub/public/js/voxwrite.js";

const root = path.join(import.meta.dirname, "..");
const garden = path.join(root, "apps", "garden", "public");
const MAX = 250, PER_UNIT = 4; // MagicaVoxel's limit is 256 a side; voxels per scene unit

// three.js r128 (UMD build): run it in a context with no window
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(garden, "vendor", "three-r128.min.js"), "utf8"), ctx, { filename: "three-r128.min.js" });
const THREE = ctx.THREE;
const { DECOR_IDS, buildDecor } = await import(path.join(garden, "js", "decor.js"));
const { styleById } = await import(path.join(garden, "js", "styles.js"));
const { dress } = await import(path.join(garden, "js", "outfits.js"));
const { readVox, toScene } = await import(path.join(garden, "js", "vox.js"));

const out = path.join(root, "hub", "public", "studio", "garden");
fs.mkdirSync(out, { recursive: true });
const hex = (c) => "#" + c.getHexString();

/** Fill every visible block of the scene into voxels: [[x, y, z, "#rrggbb"], …] in three.js axes (y up), later blocks over earlier. */
function voxelize(scene) {
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh && !o.isSprite) { let v = o.visible; for (let p = o.parent; p && v; p = p.parent) v = p.visible; if (v) meshes.push(o); } });
  const tmp = new THREE.Vector3(), corner = new THREE.Vector3();
  const boxes = meshes.map((m) => {
    const aabb = new THREE.Box3();
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) aabb.expandByPoint(corner.set(sx, sy, sz).applyMatrix4(m.matrixWorld));
    return { m, aabb, inv: m.matrixWorld.clone().invert(), color: hex(m.material.color ?? new THREE.Color(0xff00ff)) };
  });
  const all = new THREE.Box3();
  for (const b of boxes) all.union(b.aabb);
  const ext = Math.max(all.max.x - all.min.x, all.max.y - all.min.y, all.max.z - all.min.z);
  const N = Math.min(PER_UNIT, MAX / ext);
  const cell = new Map(), key = (x, y, z) => `${x},${y},${z}`;
  const inside = (b, x, y, z) => { tmp.set((x + 0.5) / N, (y + 0.5) / N, (z + 0.5) / N).applyMatrix4(b.inv); return Math.abs(tmp.x) <= 0.5 && Math.abs(tmp.y) <= 0.5 && Math.abs(tmp.z) <= 0.5; };
  for (const b of boxes) {
    const lo = [b.aabb.min.x, b.aabb.min.y, b.aabb.min.z].map((v) => Math.floor(v * N)), hi = [b.aabb.max.x, b.aabb.max.y, b.aabb.max.z].map((v) => Math.floor(v * N));
    let n = 0;
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++)
      if (inside(b, x, y, z)) { cell.set(key(x, y, z), b.color); n++; }
    if (!n) { // thinner than a voxel: keep it as one
      const c = new THREE.Vector3().setFromMatrixPosition(b.m.matrixWorld).multiplyScalar(N).floor();
      cell.set(key(c.x, c.y, c.z), b.color);
    }
  }
  const vox = [];
  for (const [k, color] of cell) {
    const [x, y, z] = k.split(",").map(Number);
    const buried = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, c]) => cell.has(key(x + a, y + b, z + c)));
    if (!buried) vox.push([x, y, z, color]);
  }
  return vox;
}

/** three.js axes (x right, y up, z toward you) → MagicaVoxel (x right, y away from you, z up), moved to start at 0. */
function toMagica(cells) {
  const mv = cells.map(([x, y, z, c]) => [x, -z, y, c]);
  const min = [0, 1, 2].map((k) => Math.min(...mv.map((c) => c[k])));
  const vox = mv.map((c) => [c[0] - min[0], c[1] - min[1], c[2] - min[2], c[3]]);
  const size = [0, 1, 2].map((k) => Math.max(...vox.map((c) => c[k])) + 1);
  return { size, vox };
}

function save(name, cells) {
  const { size, vox } = toMagica(cells);
  const colors = new Set(vox.map((v) => v[3].toLowerCase()));
  if (colors.size > 255) console.log(`  (${name}: ${colors.size} colors, the first 255 are kept)`);
  const bytes = writeVox(size, vox);
  fs.writeFileSync(path.join(out, name), bytes);
  console.log(`${name}  ${size.join(" × ")}, ${vox.length} voxels, ${bytes.length} bytes`);
}

// ---- scenery ----
const bank = { x: 20, z: -2.5 };
for (const id of DECOR_IDS) {
  const scene = new THREE.Scene(), bankGroup = new THREE.Group();
  bankGroup.position.set(bank.x, 0, bank.z);
  scene.add(bankGroup);
  const box = new THREE.BoxGeometry(1, 1, 1), mats = new Map();
  const mk = (Cls) => (h) => { const k = String(h); if (!mats.has(k)) mats.set(k, new Cls({ color: h })); return mats.get(k); };
  const block = (w, h, d, x, y, z, m, parent = scene) => { const o = new THREE.Mesh(box, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  const decor = buildDecor({ THREE, scene, bankGroup, block, mat: mk(THREE.MeshLambertMaterial), basicMat: mk(THREE.MeshBasicMaterial),
    glowMat: () => new THREE.SpriteMaterial(), style: styleById(id), night: false, two: false, bank });
  decor?.update?.(0, 0);
  const cells = voxelize(scene);
  if (!cells.length) { console.log(`garden-style-${id}.vox  nothing to draw, skipped`); continue; }
  save(`garden-style-${id}.vox`, cells);
}

// ---- hats: his monk, dressed ----
let monk = null;
try {
  const art = await (await fetch("https://angelio.org/api/art")).json();
  const info = art.voxels?.["monk-idle"];
  if (!info) throw new Error("no monk-idle in /api/art");
  const r = await fetch(`https://angelio.org/api/art/vox?slug=monk-idle&v=${info.saved}`);
  if (!r.ok) throw new Error(`vox fetch ${r.status}`);
  monk = readVox(new Uint8Array(await r.arrayBuffer()));
} catch (e) {
  console.log(`Could not get his monk from angelio.org (${e.message}): the hat files are skipped (the scenery files are done).`);
}
if (monk) {
  const f0 = monk.frames[0], base = toScene(monk, 0);
  for (const id of DECOR_IDS) {
    const dressed = dress(base, styleById(id));
    // undo toScene: scene axes → his drawing's own voxel positions [x, up, depth], then MagicaVoxel's [x, depth (front is -y), up]
    const cells = dressed.map(([x, y, z, c]) => [Math.round(x + f0.size[0] / 2 - 0.5), Math.round(y - 0.5), Math.round(-z + f0.size[1] / 2 - 0.5), c]);
    const min = [0, 1, 2].map((k) => Math.min(...cells.map((c) => c[k])));
    const vox = cells.map((c) => [c[0] - min[0], c[2] - min[2], c[1] - min[1], c[3]]);
    const size = [0, 1, 2].map((k) => Math.max(...vox.map((c) => c[k])) + 1);
    const bytes = writeVox(size, vox);
    fs.writeFileSync(path.join(out, `garden-hat-${id}.vox`), bytes);
    console.log(`garden-hat-${id}.vox  ${size.join(" × ")}, ${vox.length} voxels, ${bytes.length} bytes`);
  }
}
