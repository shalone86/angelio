// A picture of the real game at a moment, from several cameras, without a browser: `node scripts/end-shot.mjs <stage> <out.png> [moment] [w] [h] [cam]`.
// It runs the game (procession.js) and its road (road.js createRoad, with a stand-in for the WebGL renderer that only keeps the
// scene and the camera), with his models from the repo's nightly copy (art/vox) and his houses, then draws that scene with a
// small software renderer (flat Lambert light like road.js, linear haze). Nothing in the game uses it: it is for looking.
//   moment: a number of seconds into the stage, or "end" (the procession has reached the church), or "end2" (two players).
//   cam: play (the game's camera), high (further back), side (from the right), church (in front of the church).
//   env CHURCH=church-byzantine|lesson-latin-parish picks the end church; FLAIR picks the banner.
import fs from "node:fs";
import zlib from "node:zlib";

const here = new URL("../public/", import.meta.url), art = new URL("../../../art/vox/", import.meta.url);
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("vendor/three-r128.min.js", here), "utf8"))(m, m.exports); return m.exports; })();
let captured = null;
THREE.WebGLRenderer = function () { return { setPixelRatio() {}, setSize() {}, render(scene, cam) { captured = { scene, cam }; }, dispose() {}, forceContextLoss() {}, shadowMap: {}, domElement: {} }; };
const ctx2d = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(v) {} };
let clock = 0; // (road.js times its frames by performance.now: here each frame is 0.05 s)
Object.defineProperty(globalThis, "performance", { value: { now: () => clock }, configurable: true });
Object.assign(globalThis, {
  THREE, window: globalThis, devicePixelRatio: 1, innerWidth: 960, innerHeight: 540, matchMedia: () => ({ matches: false }),
  document: { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0 }) },
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {},
});
const { createRoad, MODELS } = await import(new URL("js/road.js", here));
const P = await import(new URL("js/procession.js", here));
const { stageById } = await import(new URL("js/stages.js", here));
const { ROAD_HOUSES, CHURCHES, houseFaces, glassIds, isChurchDoor, churchGlass } = await import(new URL("js/town-houses.js", here));
const { readVox } = await import(new URL("js/vox.js", here));

const [stage = "town", out = `/tmp/game-${stage}.png`, moment = "end", W0 = "960", H0 = "540", CAM = "play"] = process.argv.slice(2);
const W = +W0, H = +H0;
const models = {};
for (const n of MODELS) { const f = new URL(`${n}.vox`, art); if (fs.existsSync(f)) models[n] = { vox: readVox(fs.readFileSync(f)), fps: 4 }; }
const houses = {};
for (const n of [...ROAD_HOUSES, ...Object.keys(CHURCHES)]) {
  const b = fs.readFileSync(new URL(`houses/${n}.vox`, here)), vox = readVox(b), D = CHURCHES[n];
  houses[n] = houseFaces(vox, { glass: D ? churchGlass(n, glassIds(b), vox.palette) : glassIds(b), skip: D ? isChurchDoor(vox.palette, D) : null });
}
const two = moment === "end2";
const canvas = { clientWidth: W, clientHeight: H, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: H }) };
let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const g = P.newGame(stageById(stage), { rng, players: two ? 2 : 1, crewIds: two ? { blue: "sacristan", red: "choir" } : undefined });
const road = createRoad(canvas, { models, houses, crewInfo: g.crewInfo, crews: g.crews, together: two, flairId: process.env.FLAIR ?? "classic" });
if (process.env.CHURCH) { const k = Object.keys(CHURCHES).indexOf(process.env.CHURCH) / Object.keys(CHURCHES).length + 0.01; Math.random = () => k; } // (road.js picks the church with Math.random)
road.resize?.();
const until = moment.startsWith("end") || moment.startsWith("a") ? Infinity : +moment, arriveAt = moment.startsWith("a") ? +moment.slice(1) : null;
let t = 0;
while (t < until && !g.over && !(arriveAt != null && g.arriving && g.arriveT >= arriveAt) && t < 900) {
  for (const r of g.runners ?? [g.crew]) P.setStick(g, 0, 0, r);
  g.candles = 99; g.obs = g.obs.filter((o) => o.z < -60 || o.done); // (no one plays: keep the candles lit and the road clear near the column)
  P.tick(g, 0.05); t += 0.05; clock += 50;
  road.sync(g);
}
if (moment.startsWith("end")) for (let i = 0; i < 40; i++) { P.tick(g, 0.05); clock += 50; road.sync(g); } // two more seconds: the doors open, everyone settles
const { scene, cam } = captured;
if (CAM === "high") { cam.position.set(0, 140, 170); cam.lookAt(0, 0, -20); }
else if (CAM === "side") { cam.position.set(150, 60, 40); cam.lookAt(0, 8, (g.churchZ ?? 0) - 10); }
else if (CAM === "corner") { const { nearestStreet } = await import(new URL("js/streets.js", here)); const zs = nearestStreet(stage, g.dist || 0, -30); cam.position.set(45, 55, zs + 55); cam.lookAt(95, 0, zs); }
else if (CAM === "right") { cam.position.set(40, 70, 60); cam.lookAt(110, 0, -30); }
else if (CAM === "row2") { const { nearestStreet } = await import(new URL("js/streets.js", here)); const zs = nearestStreet(stage, g.dist || 0, -40); cam.position.set(40, 40, zs + 40); cam.lookAt(92, 6, zs - 20); }
else if (CAM === "row1") { const { nearestStreet } = await import(new URL("js/streets.js", here)); const zs = nearestStreet(stage, g.dist || 0, -40); cam.position.set(8, 30, zs + 30); cam.lookAt(48, 6, zs - 20); }
else if (CAM === "church") { cam.position.set(30, 22, (g.churchZ ?? 0) + 46); cam.lookAt(0, 8, g.churchZ ?? 0); }
cam.aspect = W / H; cam.updateProjectionMatrix(); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
{ let calls = 0, tris = 0; scene.traverse((o) => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; calls++; const gg = o.geometry; tris += ((gg.index ? gg.index.count : gg.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); console.log("whole scene in view: draw calls", calls, "triangles", tris); }
console.log("church:", road.church(), "at z", g.churchZ?.toFixed(1), "crew", (g.runners ?? [g.crew]).map((c) => `${c.x.toFixed(1)},${c.z.toFixed(1)}`).join(" "), "over", g.over);

// ── the software renderer ──
const night = !!g.stage.night, C = (h) => new THREE.Color(h);
const fogC = scene.background?.isColor ? scene.background.clone() : C("#7ac8ff"), fogN = scene.fog?.near ?? 175, fogF = scene.fog?.far ?? 330;
const hemiI = night ? 0.62 : 0.96, sunI = night ? 0.36 : 0.58;
const skyL = C("#fff7e2").multiplyScalar(hemiI), gndL = C("#4b6935").multiplyScalar(hemiI), sunL = C("#ffe6c0").multiplyScalar(sunI);
const sunDir = new THREE.Vector3(-28, 68, 44).normalize();
const color = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity);
for (let i = 0; i < W * H; i++) { color[i * 3] = fogC.r; color[i * 3 + 1] = fogC.g; color[i * 3 + 2] = fogC.b; }
const VP = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), camPos = cam.position;
const v = new THREE.Vector3(), nrm = new THREE.Vector3(), nm = new THREE.Matrix3(), col = new THREE.Color(), M = new THREE.Matrix4(), IM = new THREE.Matrix4();
function tri(p, c, alpha) {
  const minX = Math.max(0, Math.floor(Math.min(p[0][0], p[1][0], p[2][0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0])));
  const minY = Math.max(0, Math.floor(Math.min(p[0][1], p[1][1], p[2][1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1])));
  const ar = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]);
  if (Math.abs(ar) < 1e-9) return;
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((p[1][0] - px) * (p[2][1] - py) - (p[2][0] - px) * (p[1][1] - py)) / ar, w1 = ((p[2][0] - px) * (p[0][1] - py) - (p[0][0] - px) * (p[2][1] - py)) / ar, w2 = 1 - w0 - w1;
    if (w0 < 0 || w1 < 0 || w2 < 0) continue;
    const z = w0 * p[0][2] + w1 * p[1][2] + w2 * p[2][2], i = y * W + x; if (z >= depth[i]) continue;
    const d = 1 / (w0 * p[0][3] + w1 * p[1][3] + w2 * p[2][3]), f = c[3] ? 0 : Math.min(1, Math.max(0, (d - fogN) / (fogF - fogN)));
    const a = alpha ?? 1; if (a >= 1) depth[i] = z;
    for (let k = 0; k < 3; k++) color[i * 3 + k] = (c[k] * (1 - f) + [fogC.r, fogC.g, fogC.b][k] * f) * a + color[i * 3 + k] * (1 - a);
  }
}
function clipNear(poly) { const out = [], n = 1.0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = a.c.w > n, ib = b.c.w > n; if (ia) out.push(a); if (ia !== ib) { const t = (n - a.c.w) / (b.c.w - a.c.w); out.push({ c: a.c.clone().lerp(b.c, t) }); } } return out; }
function drawMesh(o, world, base, glass) {
  const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, vc = g.attributes.color, idx = g.index, m = o.material;
  const lit = m.isMeshLambertMaterial, twoSided = m.side === THREE.DoubleSide, noFog = m.fog === false;
  nm.getNormalMatrix(world);
  const n = idx ? idx.count : pos.count;
  for (let t = 0; t < n; t += 3) {
    const ids = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k));
    nrm.set(nor.getX(ids[0]), nor.getY(ids[0]), nor.getZ(ids[0])).applyMatrix3(nm).normalize();
    col.copy(base); if (vc) col.setRGB(vc.getX(ids[0]) * base.r, vc.getY(ids[0]) * base.g, vc.getZ(ids[0]) * base.b);
    let r = col.r, gg = col.g, b = col.b;
    if (lit) { const hy = 0.5 + 0.5 * nrm.y, sd = Math.max(0, nrm.dot(sunDir)); r *= skyL.r * hy + gndL.r * (1 - hy) + sunL.r * sd; gg *= skyL.g * hy + gndL.g * (1 - hy) + sunL.g * sd; b *= skyL.b * hy + gndL.b * (1 - hy) + sunL.b * sd; }
    const poly = ids.map((id) => { v.set(pos.getX(id), pos.getY(id), pos.getZ(id)).applyMatrix4(world); return { c: new THREE.Vector4(v.x, v.y, v.z, 1).applyMatrix4(VP) }; });
    const cl = clipNear(poly); if (cl.length < 3) continue;
    const sp = cl.map(({ c }) => [(c.x / c.w * 0.5 + 0.5) * W, (1 - (c.y / c.w * 0.5 + 0.5)) * H, c.z / c.w, 1 / c.w]);
    const area = (sp[1][0] - sp[0][0]) * (sp[2][1] - sp[0][1]) - (sp[2][0] - sp[0][0]) * (sp[1][1] - sp[0][1]);
    if (area > 0 && !twoSided) continue;
    for (let k = 1; k + 1 < sp.length; k++) tri([sp[0], sp[k], sp[k + 1]], [Math.min(1, r), Math.min(1, gg), Math.min(1, b), noFog], glass ? (m.opacity ?? 0.5) : undefined);
  }
}
const later = [];
scene.traverse((o) => {
  if (!o.isMesh) return;
  for (let q = o; q; q = q.parent) if (!q.visible) return;
  const m = o.material; if (Array.isArray(m)) return;
  const glass = m.transparent && (m.opacity ?? 1) < 1;
  const job = () => {
    if (o.isInstancedMesh) {
      const c = new THREE.Color();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, IM); M.multiplyMatrices(o.matrixWorld, IM); if (o.instanceColor) o.getColorAt(i, c); else c.copy(m.color ?? C("#ffffff")); drawMesh(o, M, c.clone().multiply(m.color ?? C("#ffffff")), glass); }
    } else drawMesh(o, o.matrixWorld, m.color ?? C("#ffffff"), glass);
  };
  if (glass) later.push(job); else job();
});
for (const j of later) j();
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) raw[y * (W * 3 + 1) + 1 + x * 3 + k] = Math.round(Math.min(1, Math.max(0, color[(y * W + x) * 3 + k])) * 255); }
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log(out);
