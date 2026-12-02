// A voxel model (one frame) as ONE three.js geometry: only the faces you can see, colored per vertex. A whole
// character is a few hundred faces and a single draw call. THREE is the global from vendor/three-r128.min.js.
// Positions follow vox.js's toScene: y up, centered on x and z, standing on y = 0, facing +z (the viewer).

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// The six faces, by world normal: [normal, u, v] with u × v = normal so the faces point outward.
const DIRS = [
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] },
];

/** { positions, normals, colors, index } typed arrays for one frame of a vox (readVox's result). */
export function frameArrays(vox, f) {
  const { size, voxels } = vox.frames[f];
  // World cells (x right, y up, z toward the viewer), one per voxel.
  const cells = voxels.map(([x, y, z, c]) => [x, z, -y, c]);
  const key = (x, y, z) => `${x},${y},${z}`;
  const taken = new Set(cells.map(([x, y, z]) => key(x, y, z)));
  const pos = [], nor = [], col = [], idx = [];
  const ox = size[0] / 2 - 0.5, oz = -(size[1] / 2 - 0.5); // centre on x and z
  for (const [x, y, z, c] of cells) {
    const rgb = hexRgb(vox.palette[c] ?? "#ff00ff");
    for (const { n, u, v } of DIRS) {
      if (taken.has(key(x + n[0], y + n[1], z + n[2]))) continue;
      const base = pos.length / 3;
      const cx = x - ox + 0.0, cy = y + 0.5, cz = z - oz + 0.0;
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(cx + 0.5 * n[0] + 0.5 * (su * u[0] + sv * v[0]), cy + 0.5 * n[1] + 0.5 * (su * u[1] + sv * v[1]), cz + 0.5 * n[2] + 0.5 * (su * u[2] + sv * v[2]));
        nor.push(n[0], n[1], n[2]);
        col.push(rgb[0], rgb[1], rgb[2]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  return { positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), index: pos.length / 3 > 65000 ? new Uint32Array(idx) : new Uint16Array(idx), cells: cells.length };
}

/** A THREE.BufferGeometry for frame f (cached on the vox). */
export function frameGeometry(THREE, vox, f) {
  vox._geo ??= [];
  if (vox._geo[f]) return vox._geo[f];
  const a = frameArrays(vox, f);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(a.positions, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(a.normals, 3));
  g.setAttribute("color", new THREE.BufferAttribute(a.colors, 3));
  g.setIndex(new THREE.BufferAttribute(a.index, 1));
  g.computeBoundingSphere();
  return (vox._geo[f] = g);
}
