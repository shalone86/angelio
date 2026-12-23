// The software renderer behind scripts/road-shot.mjs and scripts/game-shot.mjs: flat Lambert light like road.js (the sky/grass
// hemisphere and the sun), linear haze by view depth, see-through faces blended after the rest. Writes a PNG.
import fs from "node:fs";
import zlib from "node:zlib";

export function renderScene(THREE, scene, cam, { W, H, out, night = false }) {
  const SKY = scene.background?.isColor ? "#" + scene.background.getHexString() : scene.fog ? "#" + scene.fog.color.getHexString() : "#7ac8ff";
  scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  // lights (road.js): hemisphere #fff7e2 / #4b6935, sun #ffe6c0 from (-28, 68, 44)
  const C = (h) => new THREE.Color(h);
  const hemiI = night ? 0.62 : 0.96, sunI = night ? 0.36 : 0.58;
  const skyL = C("#fff7e2").multiplyScalar(hemiI), gndL = C("#4b6935").multiplyScalar(hemiI), sunL = C("#ffe6c0").multiplyScalar(sunI);
  const sunDir = new THREE.Vector3(-28, 68, 44).normalize();
  const fogC = C(SKY), fogN = scene.fog?.near ?? 1e9, fogF = scene.fog?.far ?? 2e9;

  const color = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity);
  for (let i = 0; i < W * H; i++) { color[i * 3] = fogC.r; color[i * 3 + 1] = fogC.g; color[i * 3 + 2] = fogC.b; }
  const VP = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const camPos = cam.position;
  const v = new THREE.Vector3(), nrm = new THREE.Vector3(), nm = new THREE.Matrix3(), col = new THREE.Color();

  function tri(p, c, alpha = 1) { // p: 3 × [sx, sy, z(ndc), 1/w]; c: [r,g,b]; alpha < 1: blended, no depth written
    const minX = Math.max(0, Math.floor(Math.min(p[0][0], p[1][0], p[2][0]))), maxX = Math.min(W - 1, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0])));
    const minY = Math.max(0, Math.floor(Math.min(p[0][1], p[1][1], p[2][1]))), maxY = Math.min(H - 1, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1])));
    const ar = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]);
    if (Math.abs(ar) < 1e-9) return;
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((p[1][0] - px) * (p[2][1] - py) - (p[2][0] - px) * (p[1][1] - py)) / ar;
      const w1 = ((p[2][0] - px) * (p[0][1] - py) - (p[0][0] - px) * (p[2][1] - py)) / ar;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * p[0][2] + w1 * p[1][2] + w2 * p[2][2];
      const i = y * W + x; if (z >= depth[i]) continue; if (alpha >= 1) depth[i] = z;
      const d = 1 / (w0 * p[0][3] + w1 * p[1][3] + w2 * p[2][3]), f = c[3] ? 0 : Math.min(1, Math.max(0, (d - fogN) / (fogF - fogN)));
      const a = alpha, b = 1 - alpha;
      color[i * 3] = (c[0] * (1 - f) + fogC.r * f) * a + color[i * 3] * b; color[i * 3 + 1] = (c[1] * (1 - f) + fogC.g * f) * a + color[i * 3 + 1] * b; color[i * 3 + 2] = (c[2] * (1 - f) + fogC.b * f) * a + color[i * 3 + 2] * b;
    }
  }
  function clipNear(poly) { // poly: [{w: Vector4, d}]; keep w > near
    const out = [], n = 1.0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = a.c.w > n, ib = b.c.w > n;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (n - a.c.w) / (b.c.w - a.c.w); out.push({ c: a.c.clone().lerp(b.c, t), d: a.d + (b.d - a.d) * t }); }
    }
    return out;
  }
  const later = []; // see-through faces: drawn after the rest, the furthest first
  scene.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, vc = g.attributes.color, idx = g.index;
    const m = o.material, lit = m.isMeshLambertMaterial; const twoSided = m.side === THREE.DoubleSide;
    const base = m.color ?? C("#ffffff"), noFog = m.fog === false;
    nm.getNormalMatrix(o.matrixWorld);
    const n = idx ? idx.count : pos.count;
    for (let t = 0; t < n; t += 3) {
      const ids = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k));
      nrm.set(nor.getX(ids[0]), nor.getY(ids[0]), nor.getZ(ids[0])).applyMatrix3(nm).normalize();
      col.copy(base); if (vc) col.setRGB(vc.getX(ids[0]) * base.r, vc.getY(ids[0]) * base.g, vc.getZ(ids[0]) * base.b);
      let r = col.r, gg = col.g, b = col.b;
      if (lit) {
        const hy = 0.5 + 0.5 * nrm.y, sd = Math.max(0, nrm.dot(sunDir));
        const lr = skyL.r * hy + gndL.r * (1 - hy) + sunL.r * sd, lg = skyL.g * hy + gndL.g * (1 - hy) + sunL.g * sd, lb = skyL.b * hy + gndL.b * (1 - hy) + sunL.b * sd;
        r *= lr; gg *= lg; b *= lb; if (m.emissive) { r += m.emissive.r; gg += m.emissive.g; b += m.emissive.b; }
      }
      const poly = ids.map((id) => { v.set(pos.getX(id), pos.getY(id), pos.getZ(id)).applyMatrix4(o.matrixWorld); const d = v.distanceTo(camPos); const c4 = new THREE.Vector4(v.x, v.y, v.z, 1).applyMatrix4(VP); return { c: c4, d }; });
      // back faces off
      const cl = clipNear(poly); if (cl.length < 3) continue;
      const sp = cl.map(({ c }) => [(c.x / c.w * 0.5 + 0.5) * W, (1 - (c.y / c.w * 0.5 + 0.5)) * H, c.z / c.w, 1 / c.w]); // fog by view depth (three.js: -mvPosition.z), 1/w is what goes straight across the screen
      const area = (sp[1][0] - sp[0][0]) * (sp[2][1] - sp[0][1]) - (sp[2][0] - sp[0][0]) * (sp[1][1] - sp[0][1]);
      if (area > 0 && !twoSided) continue; // screen y is flipped: counter-clockwise faces come out negative
      for (let k = 1; k + 1 < sp.length; k++) { const t3 = [sp[0], sp[k], sp[k + 1]], c = [Math.min(1, r), Math.min(1, gg), Math.min(1, b), noFog];
        if (m.transparent && m.opacity < 1) later.push([t3, c, m.opacity, (t3[0][3] + t3[1][3] + t3[2][3])]); else tri(t3, c); }
    }
  });

  later.sort((a, b) => a[3] - b[3]); for (const [t3, c, al] of later) tri(t3, c, al); // (1/w small = far)

  // PNG (sRGB-ish: three r128 here writes linear colours straight out, so no conversion)
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) raw[y * (W * 3 + 1) + 1 + x * 3 + k] = Math.round(Math.min(1, Math.max(0, color[(y * W + x) * 3 + k])) * 255); }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
