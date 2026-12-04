// Paint a voxel scene (see course-scenes.js) on a 2D canvas at any angle: no 3D library, the same idea as Angelio's
// voxel-draw.js. Each block's visible faces are flat shapes, far ones first; the light stays with the model, so it
// looks like a turntable. model: {size: [x, y, z], voxels: [[x, y, z, "#rrggbb"], …]} (z up, front toward -y).

const PITCH = 0.52; // looking down a little more than a game does, so the table-top shows
// face: neighbor that hides it, direction, corners (offsets from the block's middle), brightness
const FACES = [
  { n: [1, 0, 0], d: [1, 0, 0], c: [[.5, -.5, -.5], [.5, -.5, .5], [.5, .5, .5], [.5, .5, -.5]], k: 0.74 },
  { n: [-1, 0, 0], d: [-1, 0, 0], c: [[-.5, -.5, .5], [-.5, -.5, -.5], [-.5, .5, -.5], [-.5, .5, .5]], k: 0.6 },
  { n: [0, 0, 1], d: [0, 1, 0], c: [[-.5, .5, -.5], [.5, .5, -.5], [.5, .5, .5], [-.5, .5, .5]], k: 1.04 },
  { n: [0, -1, 0], d: [0, 0, 1], c: [[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]], k: 0.88 },
  { n: [0, 1, 0], d: [0, 0, -1], c: [[.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5]], k: 0.5 },
];
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const css = (c, k) => `rgb(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))})`;

/** Get a model ready: only blocks with an uncovered face are kept, each with its colors. */
export function prepare(model) {
  const key = (x, y, z) => (x * 512 + y) * 512 + z;
  const filled = new Set(model.voxels.map(([x, y, z]) => key(x + 8, y + 8, z + 8)));
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  const cubes = [];
  for (const [x, y, z, hex] of model.voxels) {
    for (let i = 0; i < 3; i++) { const v = [x, y, z][i]; if (v < lo[i]) lo[i] = v; if (v > hi[i]) hi[i] = v; }
    const faces = [];
    FACES.forEach((f, i) => { if (!filled.has(key(x + 8 + f.n[0], y + 8 + f.n[1], z + 8 + f.n[2]))) faces.push(i); });
    if (!faces.length) continue;
    const c = rgb(/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#ff00ff");
    cubes.push({ x, y, z, faces, fills: faces.map((i) => css(c, FACES[i].k)) });
  }
  if (!cubes.length) return { cubes, cx: 0, cy: 0, w: 1, d: 1, h: 1 };
  return { cubes, cx: (lo[0] + hi[0] + 1) / 2, cy: (lo[1] + hi[1] + 1) / 2, w: hi[0] - lo[0] + 1, d: hi[1] - lo[1] + 1, h: hi[2] + 1 };
}

/** Paint it into box {x, y, w, h} (CSS pixels of the canvas), turned `yawDeg` (positive turns the front toward the right). */
export function drawScene(ctx, P, yawDeg, box) {
  const t = (yawDeg * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  // one size that fits at every angle, so it doesn't swell and shrink as it turns
  const diag = Math.hypot(P.w, P.d), total = P.h * cp + diag * sp, s = Math.min(box.w / diag, box.h / total);
  const ox = box.x + box.w / 2, oy = box.y + (box.h - total * s) / 2 + (P.h * cp + (diag / 2) * sp) * s;
  const view = [0, sp, cp];
  const vis = FACES.map((f) => { // the face normal turned about the up axis, then compared with the view
    const d = [f.d[0] * cos + f.d[2] * sin, f.d[1], -f.d[0] * sin + f.d[2] * cos];
    return d[0] * view[0] + d[1] * view[1] + d[2] * view[2] > 1e-6;
  });
  const items = [];
  for (const c of P.cubes) {
    const X = c.x - P.cx + 0.5, Y = c.z + 0.5, Z = -(c.y - P.cy + 0.5);
    const xr = X * cos + Z * sin, zr = -X * sin + Z * cos;
    items.push({ c, sx: xr, sy: -Y * cp + zr * sp, depth: zr * cp + Y * sp });
  }
  items.sort((a, b) => a.depth - b.depth);
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(0.5, s * 0.05);
  // each corner offset, turned and projected once per angle
  const off = FACES.map((f) => f.c.map(([a, b, d]) => { const xr = a * cos + d * sin, zr = -a * sin + d * cos; return [xr * s, (-b * cp + zr * sp) * s]; }));
  for (const { c, sx, sy } of items) {
    const px = ox + sx * s, py = oy + sy * s;
    c.faces.forEach((fi, k) => {
      if (!vis[fi]) return;
      ctx.beginPath();
      off[fi].forEach(([dx, dy], j) => (j ? ctx.lineTo : ctx.moveTo).call(ctx, px + dx, py + dy));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = c.fills[k];
      ctx.fill(); ctx.stroke();
    });
  }
}
