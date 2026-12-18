// What every yard has in the same place (gate.js: people walk from the gate to the chapel door at (11.5, 17); the well is at
// (-12, 14); four bushes stand where they always did), drawn in each style's own materials: the chapel, the well (or a
// fountain) and the bushes. Built into the yard's merged meshes (yard-kit.js).

export const CHAPEL = { x: 17, z: 17, door: { x: 10.9, z: 17 }, wallH: 11 };
export const WELL = { x: -12, z: 14 };
export const BUSHES = [[-20, 6], [-20, 22], [-4, 22], [5, 24]];

/** The chapel: a body with windows, a roof of five steps, its lit doorway (kept as it was), and a bell tower, a dome or just a cross.
 * o: wall, roof, roofDk, trim, glass, snow (color of snow on the roof), bell (default true), dome (color), flat (adobe: a flat roof with a bell gable). */
export function chapel(k, pal, o = {}) {
  const { S, L, night } = k, wall = o.wall ?? pal.chapel, roof = o.roof ?? pal.roof, roofDk = o.roofDk ?? new k.THREE.Color(roof).multiplyScalar(0.8).getStyle(), trim = o.trim ?? pal.stoneDk, WH = CHAPEL.wallH, X = CHAPEL.x, Z = CHAPEL.z;
  const lit = "#ffcf86", glass = o.glass ?? "#86b2d4";
  S(12, WH, 16, X, 0, Z, wall);
  for (const [x, z] of [[11.2, 9.2], [22.8, 9.2], [11.2, 24.8], [22.8, 24.8]]) S(1.4, WH + 0.2, 1.4, x, 0, z, trim); // corner stones
  S(12.3, 0.9, 16.3, X + 0.15, 0, Z, trim);                                         // its foot
  // the doorway on the side facing the gate (the same place and size as ever), with a stone frame
  S(0.4, 8, 5, CHAPEL.door.x, 0, CHAPEL.door.z, "#3a2a1e");
  L(0.3, 7, 4, 10.7, 0.5, CHAPEL.door.z, night ? lit : "#6a4a30");
  S(0.7, 1.1, 6.6, 10.75, 8, CHAPEL.door.z, trim); for (const dz of [-3, 3]) S(0.7, 8, 0.9, 10.75, 0, CHAPEL.door.z + dz, trim);
  // windows: two tall ones on the long side facing you, two narrow ones by the door
  for (const x of [14.4, 19.8]) { S(2.8, 5.8, 0.5, x, 2.8, Z + 8, trim); L(1.9, 4.8, 0.6, x, 3.3, Z + 8.05, night ? lit : glass); S(1.9, 0.7, 0.6, x, 8.1, Z + 8.05, trim); S(0.3, 4.8, 0.65, x, 3.3, Z + 8.1, trim); }
  for (const z of [12, 22]) { S(0.5, 5.4, 2.4, 10.85, 3.1, z, trim); L(0.6, 4.6, 1.6, 10.8, 3.5, z, night ? lit : glass); }
  if (o.flat) { // an adobe mission: a flat roof with a stepped parapet, and a bell wall with two arches in front
    S(12.8, 0.9, 16.8, X, WH, Z, roofDk); S(12.8, 1.3, 1, X, WH + 0.9, Z - 7.9, wall); S(12.8, 1.3, 1, X, WH + 0.9, Z + 7.9, wall); S(1, 1.3, 14.8, 22.4, WH + 0.9, Z, wall);
    S(1.6, 6, 11, 11.8, WH, Z, wall); S(1.6, 1.4, 7.4, 11.8, WH + 6, Z, wall); S(1.6, 1.4, 3.6, 11.8, WH + 7.4, Z, wall); S(1.6, 1.1, 1.6, 11.8, WH + 8.8, Z, trim);
    for (const dz of [-2.4, 2.4]) { S(1.8, 2.6, 1.6, 11.8, WH + 2.2, Z + dz, "#2a2220"); }
    S(0.9, 1.5, 0.9, 11.8, WH + 3.2, Z - 2.4, pal.accent); S(0.9, 1.5, 0.9, 11.8, WH + 3.2, Z + 2.4, pal.accent);
    S(0.5, 2.6, 0.5, 11.8, WH + 9.9, Z, pal.accent); S(1.7, 0.5, 0.5, 11.8, WH + 11, Z, pal.accent);
    return;
  }
  // the roof: five steps (a pitched roof for blocks), the ridge running toward the gate
  const widths = [17.6, 14.4, 11.2, 8, 4.8], H = 1.3;
  widths.forEach((w, i) => {
    S(13, H, w, X, WH + i * H, Z, i % 2 ? roofDk : roof);
    if (o.snow && i < 4) for (const sz of [-1, 1]) S(13.1, 0.4, 1.7, X, WH + (i + 1) * H, Z + sz * (widths[i + 1] / 2 + 0.8), o.snow);
  });
  const top = WH + widths.length * H;
  if (o.snow) S(13.1, 0.5, 5, X, top, Z, o.snow);
  S(13.2, 0.5, 5.2, X, top, Z, roofDk);
  if (o.dome) { // a golden dome over a drum, over the front of the roof
    S(5, 1.4, 5, 13.4, top + 0.5, Z, trim); S(4.2, 1.2, 4.2, 13.4, top + 1.9, Z, o.dome); S(3.2, 1.2, 3.2, 13.4, top + 3.1, Z, o.dome); S(2, 1.2, 2, 13.4, top + 4.3, Z, o.dome);
    S(0.5, 2.4, 0.5, 13.4, top + 5.5, Z, o.dome); S(1.6, 0.5, 0.5, 13.4, top + 6.7, Z, o.dome);
  } else if (o.bell !== false) { // a little bell tower
    S(3.8, 3.2, 3.8, 13, top + 0.5, Z, wall); S(3.9, 0.5, 3.9, 13, top + 3.5, Z, trim);
    S(0.4, 2, 1.6, 11.05, top + 1.1, Z, "#2a2220"); S(1.6, 2, 0.4, 13, top + 1.1, Z - 1.9, "#2a2220"); S(1.6, 2, 0.4, 13, top + 1.1, Z + 1.9, "#2a2220");
    S(1.2, 1.3, 1.2, 13, top + 1.3, Z, pal.accent);
    S(4.4, 0.9, 4.4, 13, top + 4, Z, roofDk); S(3, 0.9, 3, 13, top + 4.9, Z, roofDk); S(1.6, 0.9, 1.6, 13, top + 5.8, Z, roofDk);
    S(0.5, 2.4, 0.5, 13, top + 6.7, Z, pal.accent); S(1.7, 0.5, 0.5, 13, top + 7.7, Z, pal.accent);
  } else { S(0.6, 3.4, 0.6, 12, top + 0.5, Z, pal.accent); S(2, 0.6, 0.6, 12, top + 2.3, Z, pal.accent); }
  return { top };
}

/** A well with a little roof, a rope and a bucket that sways; or (o.fountain) a stone fountain with a jet of water. */
export function well(k, pal, o = {}) {
  const { S, B, G, anims } = k, { x, z } = WELL, ring = o.ring ?? [pal.stone, pal.stoneDk], water = o.water ?? "#3a5a7a";
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; S(1.8, o.fountain ? 2 : 3, 1.8, x + Math.cos(a) * 3.5, 0, z + Math.sin(a) * 3.5, ring[i % 2], -a); if (o.snow) S(1.9, 0.4, 1.9, x + Math.cos(a) * 3.5, o.fountain ? 2 : 3, z + Math.sin(a) * 3.5, o.snow, -a); }
  S(7, 0.5, 7, x, 0, z, water);
  if (o.fountain) {
    S(2.4, 2.4, 2.4, x, 0, z, ring[1]); S(5, 0.8, 5, x, 2.4, z, ring[0]); S(1.2, 2.2, 1.2, x, 3.2, z, ring[1]); S(3, 0.7, 3, x, 5.4, z, ring[0]);
    S(4.4, 0.18, 4.4, x, 3.2, z, water); S(2.4, 0.18, 2.4, x, 6.1, z, water);
    return;
  }
  for (const sx of [-1, 1]) S(0.7, 5.6, 0.7, x + sx * 3.5, 3, z, o.wood ?? "#7a5230");
  S(7.8, 0.5, 0.6, x, 6.2, z, o.wood ?? "#7a5230");
  const rf = o.roof ?? pal.roof;
  S(8.2, 0.8, 5.4, x, 8.2, z, rf); S(7, 0.8, 4, x, 9, z, o.roofDk ?? rf); S(5.8, 0.7, 2.6, x, 9.8, z, rf);
  if (o.snow) { S(8.3, 0.4, 5.5, x, 9, z, o.snow); S(7.1, 0.4, 4.1, x, 9.8, z, o.snow); S(5.9, 0.5, 2.7, x, 10.5, z, o.snow); }
  const p = G(x, 6.2, z); B(0.12, 2.2, 0.12, 0, -2.2, 0, "#8a7a5a", p); B(1.2, 1, 1.2, 0, -3.3, 0, "#7a5a34", p); B(1.3, 0.18, 1.3, 0, -2.5, 0, "#4a4a50", p);
  anims.push((t) => { p.rotation.x = Math.sin(t * 1.3) * 0.09; p.rotation.z = Math.sin(t * 0.9 + 1) * 0.05; });
}

/** The four bushes where they always were. `dots`: flower colors; `c1`/`c2` default to the palette. */
export function bushes(k, pal, o = {}) {
  for (const [x, z] of BUSHES) { k.bush(x, z, o.c1 ?? pal.bush, o.c2 ?? pal.bushTop, 5, o.dots ?? null); k.reserve(x, z, 3.4); if (o.snow) k.S(3.2, 0.5, 3.2, x + 0.5, 6.9, z, o.snow); }
  k.reserve(WELL.x, WELL.z, 5.8);
}
