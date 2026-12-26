// Town kit for the 3D lessons: voxel models as scenery, above all the town houses in his style.
//   PROPS.model   `{ kit: model, model: town-house-cottage, mark: … }`: any voxel model (scripts/three.mjs packs it
//                 into `spec.vox`), drawn at his people's scale (0.15 m a voxel: his people are 8 voxels tall),
//                 standing on its mark, its front toward +z.
//                 Options: `colors: { wall, roof, trim, door, wall2 }` recolors a town house (any combination; his
//                 colors are stand-ins), `lit: true` makes the windows glow (night; `warm: true`: golden, where white is too bright), `size:` another voxel size.
//                 Part `glow` (a cue `light: <prop>.glow`) turns the windows' light on.
// The houses: tools/town-houses.mjs (his finished one is town-house-twin-chimney; the rules are written there).
// Glass is always glass: the colors a model's file marks as glass are drawn see-through.
(function (root) {
  "use strict";
  const { PROPS, Vox } = root.LessonCore;
  // palette numbers of the town houses' parts (tools/town-houses.mjs ROLE)
  const ROLE = { trim: 1, roofA: 2, wallA: 3, ridge: 4, doorA: 8, roofB: 10, wallB: 11, doorB: 16, wall2A: 17, wall2B: 18 };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => "#" + c.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
  const near = (h, k = 5) => hex(rgb(h).map((n) => n + k)), dark = (h, k = 0.77) => hex(rgb(h).map((n) => n * k));
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function bytes(s) {
    const out = []; let acc = 0, bits = 0;
    for (const ch of s) { const v = B64.indexOf(ch); if (v < 0) continue; acc = (acc << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } }
    return out;
  }
  root.LessonCore.modelBytes = bytes;                                    // for kits that take a model apart (risen.js: doors that open)
  PROPS.model = function (THREE, { spec }) {
    const group = new THREE.Group(), m = spec?.vox;
    if (!m?.data) return { group };
    const pal = { ...m.pal }, c = spec.colors || {};
    if (c.trim) pal[ROLE.trim] = c.trim;
    if (c.roof) { pal[ROLE.roofA] = c.roof; pal[ROLE.roofB] = near(c.roof, -4); pal[ROLE.ridge] = dark(c.roof); }
    if (c.wall) { pal[ROLE.wallA] = c.wall; pal[ROLE.wallB] = near(c.wall); if (!c.wall2) { pal[ROLE.wall2A] = c.wall; pal[ROLE.wall2B] = near(c.wall); } }
    if (c.wall2) { pal[ROLE.wall2A] = c.wall2; pal[ROLE.wall2B] = near(c.wall2); }
    if (c.door) { pal[ROLE.doorA] = c.door; pal[ROLE.doorB] = near(c.door, -8); }
    const b = bytes(m.data), [sx, sy] = m.size, solid = new Vox(), glass = new Vox(), isGlass = new Set(m.glass || []), S = spec.size ?? 0.15;
    for (let i = 0; i + 3 < b.length; i += 4) (isGlass.has(b[i + 3]) ? glass : solid).set(b[i] - Math.floor(sx / 2), b[i + 2], sy - 1 - b[i + 1] - Math.floor(sy / 2), isGlass.has(b[i + 3]) ? "#ffffff" : pal[b[i + 3]] || "#ff00ff");
    // `merged: true`: only the outside faces, neighbors of one color joined: the same look for a fraction of the drawing (many trees at once: life-road.js)
    const fine = spec.merged && root.LessonCore.voxels?.fineLayer;
    if (solid.m.size && fine) { const L = fine(S); for (const [x, y, z, q] of solid.m.values()) L.set(x, y, z, q); group.add(L.mesh(THREE)); }
    else if (solid.m.size) group.add(solid.mesh(THREE, S));
    let pane = null;
    if (glass.m.size) {
      pane = new THREE.MeshLambertMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.5, emissive: new THREE.Color("#ffd98a"), emissiveIntensity: 0, depthWrite: false });
      // one smooth pane: only the faces that don't touch more glass (whole cubes would show a grid through the glass)
      const pos = [], nor = [], idx = [], F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      for (const [x, y, z] of glass.m.values()) for (const [dx, dy, dz] of F) {
        if (glass.m.has(`${x + dx},${y + dy},${z + dz}`) || solid.m.has(`${x + dx},${y + dy},${z + dz}`)) continue;      // nor a wall: its face and the pane's would share one place, and shimmer
        const u = dx ? [0, 1, 0] : [1, 0, 0], v = dz ? [0, 1, 0] : dx ? [0, 0, 1] : [0, 0, 1], at = pos.length / 3, flip = (dx + dy + dz > 0) === !!dy;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push((x + 0.5 + dx / 2 + (u[0] * a + v[0] * b) / 2) * S, (y + 0.5 + dy / 2 + (u[1] * a + v[1] * b) / 2) * S, (z + 0.5 + dz / 2 + (u[2] * a + v[2] * b) / 2) * S); nor.push(dx, dy, dz); }
        idx.push(...(flip ? [at, at + 2, at + 1, at, at + 3, at + 2] : [at, at + 1, at + 2, at, at + 2, at + 3]));
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
      pane.side = THREE.DoubleSide; group.add(new THREE.Mesh(geo, pane));
    }
    const glow = (k) => { if (pane && spec.warm) { pane.emissive.set("#d8862e"); pane.emissiveIntensity = 0.62 * k; pane.opacity = 0.5 + 0.45 * k; pane.color.set(k > 0.5 ? 0xa8713a : 0xbfe3ff); } else if (pane) { pane.emissiveIntensity = 1.1 * k; pane.opacity = 0.5 + 0.4 * k; pane.color.set(k > 0.5 ? 0xffe9b8 : 0xbfe3ff); } };
    glow(spec.lit ? 1 : 0);
    return { group, parts: { glow: { fade: 0.8, set(k) { glow(Math.max(spec.lit ? 1 : 0, k)); } } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
