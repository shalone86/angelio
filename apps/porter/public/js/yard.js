// The courtyard and the grass round each gate in Monastery Porter, one set of scenery and small living things for every
// gate style (gates.js): the chapel, the well, the bushes, what grows or stands on the grass outside, and what moves (doves,
// sparrows, butterflies, fireflies, bees, flags, falling snow…), with something lit for the night. gate.js calls
// `buildYard` once for each gate it builds (two players: two mirrored gates) and `update(time, dt)` every frame.
// Walking is not done here: what people could bump into is handed back as `walls` for kit/steer.js.
import { makeKit, seeded } from "./yard-kit.js";
import { chapel, well, bushes, WELL } from "./yard-common.js";
import { NEW_YARDS } from "./yard-new.js";

const LIT = "#ffcf86";
/** Floor tiles over the courtyard (the free part of it): `cols` taken in turn at random, `pitch` apart. */
function tiles(k, cols, pitch = 3, size = 2.6, region = [-23, 8, 3.2, 27]) {
  const { S } = k, lim = k.two ? 15.4 : 24;
  if (k.night) cols = cols.map((c) => "#" + [1, 3, 5].map((i, n) => Math.round(parseInt(c.slice(i, i + 2), 16) * [0.34, 0.36, 0.48][n]).toString(16).padStart(2, "0")).join("")); // paving doesn't glow in the dark
  for (let x = region[0]; x < region[1]; x += pitch) for (let z = region[2]; z < region[3]; z += pitch) if (Math.abs(x) < lim) S(size, 0.09, size, x, 0, z, k.pick(cols));
}
const wallDoves = (k, mk, xs, extra = []) => k.perchers([...xs.filter((x) => Math.abs(x) <= k.XR).map((x) => [x, 7, 0]), ...extra], mk);
const dove = (k) => () => k.birdMesh("#f4f1ea", { wing: "#ffffff", belly: "#ffffff", beak: "#e8a050", s: 1.1 });

const OLD_YARDS = {
  classic(k, pal) {
    const { S, night } = k;
    chapel(k, pal); well(k, pal); bushes(k, pal);
    k.many(5, 3.8, "out", (x, z) => k.roundTree(x, z, { c1: pal.bush, c2: pal.bushTop, trunk: "#6b4a2a" }));
    k.many(3, 3.4, "out", (x, z) => k.lowWall(x, z, 6, k.rnd() < 0.5, pal.stone, pal.stoneDk));
    k.many(7, 2.4, "out", (x, z) => k.flowers(x, z, 8, 2.2, ["#ffffff", "#f6d44a", "#f08da2", "#b7a0e8"]));
    k.many(2, 2, "out", (x, z) => k.rock(x, z, 1));
    k.many(3, 3.2, "yard", (x, z) => k.bed(x, z, 5.2, 3.2, ["#f6d44a", "#ffffff", "#e87a9a", "#9a8ae8"]));
    k.many(2, 2.4, "yard", (x, z) => k.bench(x, z, 0));
    k.many(2, 1.6, "yard", (x, z) => k.lampPost(x, z, { hex: "#ffb347" }));
    wallDoves(k, dove(k), [-13, -16.5, -21, 13, 15.5, 19.5, 24], [[-5.5, 13, -0.4], [5.5, 13, -0.4]]);
    if (night) k.glow(10.4, 8.4, 13.2, 7, "#ffcf86"), S(0.6, 0.9, 0.6, 10.4, 7.2, 13.2, "#2a2a2a");
  },
  cobble(k, pal) {
    const { S, night } = k;
    tiles(k, ["#a9a49a", "#c4bfb3", "#b0ab9f", "#9d988e"], 3, 2.7);
    chapel(k, pal, { roofDk: "#6a625c" }); well(k, pal, { ring: ["#a8a39a", "#7e7970"] }); bushes(k, pal);
    k.many(5, 3.4, "out", (x, z) => k.lowWall(x, z, 6.5, true, pal.bush, pal.bushTop, 2.6));
    k.many(4, 2.6, "out", (x, z) => { S(3.2, 1.6, 3.2, x, 0, z, pal.stoneDk); S(2.6, 2.6, 2.6, x, 1.6, z, pal.bush); S(1.6, 1.6, 1.6, x, 4.2, z, pal.bushTop); k.wall(x, z, 3.2); });
    k.many(2, 3.6, "out", (x, z) => k.roundTree(x, z, { c1: pal.bush, c2: pal.bushTop, h: 3.6, r: 2.8 }));
    k.many(5, 2, "yard", (x, z) => { S(3.2, 1.4, 3.2, x, 0, z, pal.stoneDk); S(2.6, 2.4, 2.6, x, 1.4, z, pal.bush); S(1.4, 1.4, 1.4, x, 3.8, z, pal.bushTop); });
    k.many(3, 1.4, "yard", (x, z) => k.lampPost(x, z, { h: 4.2, pole: "#555961", hex: "#ffd27a", size: 6 }));
    k.hoppers(6, () => k.birdMesh("#9a7a52", { belly: "#d9c9a8", beak: "#d6a33a", s: 0.85 }), [k.YL, 8, 4, 26], (x, z) => k.yardOk(x, z, 0.6), { speed: 6 });
    k.perchers([[-14, 7, 0], [-19, 7, 0], [14, 7, 0], [18, 7, 0]], () => k.birdMesh("#9a7a52", { belly: "#d9c9a8", s: 0.85 }), { every: [2, 6], lift: 2.4 });
    if (night) for (const [x, z] of [[-24, 4.4], [-8, 26]]) k.glow(x, 3, z, 5, LIT);
  },
  rose(k, pal) {
    const { S, night } = k, pinks = ["#d83b5c", "#f08da2", "#f4c6cf", "#ffffff"];
    chapel(k, pal, { roofDk: "#8a4640" }); well(k, pal, { roof: "#9e4d46" }); bushes(k, pal, { dots: ["#d83b5c", "#f4c6cf"] });
    for (let x = k.YL; x <= -13; x += 3) { S(3, 2.4, 2.4, x, 0, 3.6, pal.bush); for (let i = 0; i < 3; i++) S(0.8, 0.8, 0.8, x + k.R(-1.2, 1.2), k.R(0.8, 2.2), 4.85, k.pick(pinks)); }
    // a rose arbour
    const ax = -21, az = 14; reserveArbour(k, ax, az);
    for (const dx of [-3, 3]) { S(0.8, 8, 0.8, ax + dx, 0, az, "#fdf7ee"); S(1.6, 7, 1.6, ax + dx, 0.5, az, pal.bush); }
    S(7.6, 0.9, 1.4, ax, 8, az, "#fdf7ee"); S(5, 1.2, 1.8, ax, 8.9, az, pal.bush); for (let i = 0; i < 7; i++) S(0.8, 0.8, 0.8, ax - 3 + i, 8.4 + (i % 2) * 0.6, az + 1.0, pinks[i % 4]);
    for (let i = 0; i < 6; i++) S(0.8, 0.8, 0.8, ax + (i % 2 ? 3.8 : -3.8), 1.5 + i * 1.1, az + (i % 3 - 1) * 0.5, pinks[i % 3]);
    k.bench(ax, az + 3.6, 0, "#fdf7ee");
    k.many(3, 3.2, "yard", (x, z) => k.bed(x, z, 5, 3, pinks));
    k.many(5, 3.6, "out", (x, z) => { k.roundTree(x, z, { c1: "#e58aa0", c2: "#f4b6c4", c3: "#ffffff", h: 3.8, r: 3 }); });
    k.many(2, 3, "out", (x, z) => k.lowWall(x, z, 5, true, "#fdf7ee", "#f4c6cf", 1.4));
    k.many(8, 2.4, "out", (x, z) => k.flowers(x, z, 9, 2.2, pinks, { h: 1.6 }));
    k.floaters(5, (i) => k.butterfly(["#f4a6c0", "#f6d44a", "#ffffff", "#f08a24", "#c7a0f0"][i], "#ffffff"), [-17, 4.5, 14], [8, 1.2, 8], { speed: 0.5, flapRate: 18 });
    k.floaters(4, (i) => k.butterfly(["#f4a6c0", "#f6d44a", "#ffffff", "#c7a0f0"][i], "#ffffff"), [k.two ? 12 : 17, 4, -24], [4.5, 1.2, 16], { speed: 0.45, flapRate: 18 });
    if (night) { for (const dx of [-3, 3]) { S(0.5, 1.2, 0.5, ax + dx, 6.5, az + 1, "#2a2a2a"); k.L(0.8, 0.9, 0.8, ax + dx, 6.6, az + 1, LIT); k.glow(ax + dx, 7, az + 1, 6, LIT); } k.lampPost(-6.5, 25.5, {}); k.floaters(8, () => k.fly("#d8ff8a"), [-14, 2.2, 12], [10, 1.2, 9], { speed: 0.7 }); }
  },
  lanterns(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { roofDk: "#4a3d3a" }); well(k, pal, { ring: ["#8d9099", "#6f727a"] }); bushes(k, pal);
    tiles(k, ["#8d929b", "#a2a6ae"], 4.6, 3.6);
    k.many(5, 3.2, "out", (x, z) => k.pineTree(x, z, { c: pal.bush, s: 0.9 }));
    k.many(5, 1.6, "out", (x, z) => { S(1.6, 1, 1.6, x, 0, z, "#8d9099"); S(0.9, 2.2, 0.9, x, 1, z, "#8d9099"); S(2.2, 1.9, 2.2, x, 3.2, z, "#6f727a"); k.L(1.4, 1.2, 1.4, x, 3.5, z, "#ffd27a"); S(2.8, 0.7, 2.8, x, 5.1, z, "#8d9099"); k.glow(x, 4.2, z, 7, "#ffb347"); k.wall(x, z, 1.8); });
    k.many(4, 1.6, "yard", (x, z) => k.lampPost(x, z, { h: 7 }));
    // a string of little lamps across the courtyard's left
    const sx0 = k.YL, sx1 = -14;
    for (const x of [sx0, sx1]) S(0.5, 7.5, 0.5, x, 0, 27, "#2f3138");
    for (let i = 0; i <= 8; i++) { const x = sx0 + ((sx1 - sx0) * i) / 8, y = 7.2 - Math.sin((i / 8) * Math.PI) * 1.3; k.L(0.9, 0.9, 0.9, x, y - 0.9, 27, i % 2 ? "#ffb347" : "#ffe08a"); k.glow(x, y - 0.4, 27, 4, "#ffb347", { ph: i }); }
    k.floaters(night ? 12 : 4, () => k.fly("#fff08a", 0.34), [k.two ? -3 : 0, 3, -20], [k.two ? 11 : 24, 1.6, 26], { speed: 0.5 });
    k.floaters(night ? 7 : 2, () => k.fly("#fff08a", 0.34), [-15, 2.8, 14], [10, 1.4, 9], { speed: 0.6 });
    if (night) { k.glow(10.4, 8.4, 13.2, 7, LIT); }
  },
  sunflower(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { roofDk: "#9a4222" }); well(k, pal, { roof: "#b84e2b", ring: ["#d6a45c", "#b37c3b"] }); bushes(k, pal, { dots: ["#f2b729"] });
    const heads = [];
    k.many(k.two ? 2 : 3, 5.4, "out", (x, z) => { // a patch of tall sunflowers, the heads nodding
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const fx = x - 3 + c * 3, fz = z - 3 + r * 3, p = k.G(fx, 4.6, fz), h = k.rnd();
        k.S(0.5, 4.6, 0.5, fx, 0, fz, "#4e7c33"); k.S(1.6, 0.4, 0.6, fx + 0.6, 2, fz, "#4e7c33", 0.6);
        k.B(2.4, 2.4, 0.6, 0, -0.3, 0, "#f2b729", p); k.B(1.2, 1.2, 0.7, 0, 0.3, 0.1, "#4e2c14", p); heads.push({ p, ph: h * 9 });
      }
      k.wall(x, z, 8.4);
    });
    k.anims.push((t) => { for (const h of heads) { h.p.rotation.x = 0.35 + Math.sin(t * 1.2 + h.ph) * 0.12; h.p.rotation.z = Math.sin(t * 0.9 + h.ph) * 0.08; } });
    k.many(4, 2.4, "out", (x, z) => { S(3.6, 2.6, 3.6, x, 0, z, "#d8a848"); S(3, 1.2, 3, x, 2.6, z, "#e6bd5e"); S(1.8, 1, 1.8, x, 3.8, z, "#e6bd5e"); k.wall(x, z, 3.6); });
    k.many(2, 2, "out", (x, z) => { S(0.5, 8, 0.5, x, 0, z, "#6b4622"); S(6, 0.5, 0.5, x, 5.5, z, "#6b4622"); S(2.2, 2.6, 1.2, x, 3, z, "#4e6aa8"); S(1.8, 1.8, 1.8, x, 5.6, z, "#e6c9a0"); S(3.2, 0.5, 3.2, x, 7.4, z, "#8a5a2a"); S(1.8, 1.2, 1.8, x, 7.9, z, "#8a5a2a"); k.wall(x, z, 2.4); });
    k.many(2, 3.6, "out", (x, z) => k.roundTree(x, z, { c1: "#6ca14e", c2: "#7db55c", h: 3.6, r: 2.8 }));
    k.many(3, 2.8, "yard", (x, z) => { S(2.4, 2.6, 2.4, x, 0, z, "#87532a"); S(2.5, 0.35, 2.5, x, 1.2, z, "#3f4148"); S(2.5, 0.35, 2.5, x, 2.2, z, "#3f4148"); });
    k.many(1, 4, "yard", (x, z) => { S(5.6, 0.7, 3.4, x, 1.6, z, "#8a5a2e"); S(5.2, 1.4, 3, x, 2.3, z, "#e6bd5e"); for (const dx of [-2, 2]) for (const dz of [-1.2, 1.2]) S(0.9, 1.6, 0.9, x + dx, 0, z + dz, "#5a3e22"); S(0.4, 0.4, 5, x - 4.2, 1.8, z, "#5a3e22", 0); });
    k.floaters(5, () => k.bee(), [k.two ? 12 : 17, 6, -20], [6, 1.3, 15], { speed: 0.9, flapRate: 42, amp: 0.7 });
    k.floaters(4, () => k.bee(), [-14, 4.5, 10], [9, 1.2, 8], { speed: 0.9, flapRate: 42, amp: 0.7 });
    k.perchers([[-13, 7, 0], [-18, 7, 0], [14, 7, 0]], () => k.birdMesh("#5a4a3a", { wing: "#6a5a4a", belly: "#f2b729", s: 0.9 }), { every: [3, 8] });
    if (night) { k.floaters(9, () => k.fly("#fff08a"), [0, 2.4, -14], [k.two ? 12 : 24, 1.4, 20], { speed: 0.5 }); k.glow(10.4, 8.4, 13.2, 7, LIT); }
  },
  belfry(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { roofDk: "#8a3f2a" }); well(k, pal, { roof: "#9c4b34", ring: ["#d4cbb8", "#9c563c"] }); bushes(k, pal);
    k.many(k.two ? 3 : 5, 1.8, "out", (x, z) => k.tallTree(x, z, { c: "#4f8a3e", h: 14, w: 3 }));
    k.many(3, 3.2, "out", (x, z) => k.roundTree(x, z, { c1: pal.bush, c2: pal.bushTop }));
    k.many(2, 3.2, "out", (x, z) => k.lowWall(x, z, 6, k.rnd() < 0.5, "#d4cbb8", "#9c563c"));
    k.many(6, 2.4, "out", (x, z) => k.flowers(x, z, 7, 2, ["#ffffff", "#f6d44a", "#c7a0f0"]));
    // a timber bell frame in the courtyard, its bell swinging
    const bx = -21, bz = 18; k.reserve(bx, bz, 4);
    for (const dx of [-2.4, 2.4]) S(0.8, 7.6, 0.8, bx + dx, 0, bz, "#6a4a2a"); S(6, 0.8, 0.8, bx, 7.6, bz, "#6a4a2a"); S(7, 0.7, 2.6, bx, 8.4, bz, pal.roof); S(4.6, 0.7, 1.8, bx, 9.1, bz, pal.roof);
    const pv = k.G(bx, 7.4, bz); k.B(0.3, 1.4, 0.3, 0, -1.4, 0, "#5a3b22", pv); k.B(2.2, 2.2, 2.2, 0, -3.6, 0, pal.accent, pv); k.B(2.8, 0.6, 2.8, 0, -3.9, 0, pal.accent, pv); k.B(0.6, 0.6, 0.6, 0, -4.4, 0, pal.iron, pv);
    k.sway(pv, { amp: 0.28, speed: 2.4, axis: "z" });
    k.wall(bx, bz, 5.4, 1.4);
    k.many(2, 2.4, "yard", (x, z) => k.bench(x, z, 0, "#8a5a2e"));
    k.many(3, 3, "yard", (x, z) => k.bed(x, z, 4.6, 3, ["#f6d44a", "#ffffff", "#e87a9a"]));
    const pig = () => k.birdMesh("#8a8f98", { wing: "#767b84", belly: "#b8bcc6", beak: "#c9a46a", s: 1.05 });
    k.perchers([[15, 17.9, 16], [19.6, 17.9, 18.2], [22, 17.9, 16.4], [-6, 13, -0.4], [6, 13, -0.4], [-14, 7, 0], [14, 7, 0], [-19, 7, 0]], pig, { every: [2, 6], lift: 4.5 });
    k.hoppers(3, pig, [k.YL, 8, 18, 27], (x, z) => k.yardOk(x, z, 0.6), { speed: 4 });
    if (night) { k.lampPost(-6.5, 25.5, {}); k.glow(bx, 4, bz + 1.4, 6, LIT); k.glow(10.4, 8.4, 13.2, 7, LIT); }
  },
  roman(k, pal) {
    const { S, night } = k;
    chapel(k, pal, { roof: pal.roof, roofDk: "#9c4a30", trim: "#d6cdb4" }); well(k, pal, { fountain: true, ring: ["#efe9dc", "#c9bea6"], water: "#4a8ab8" }); bushes(k, pal);
    // the fountain's jet of water
    const jet = new k.THREE.InstancedMesh(k.box, new k.THREE.MeshBasicMaterial({ color: "#cdeeff" }), 24), o = new k.THREE.Object3D();
    jet.frustumCulled = false; k.group.add(jet);
    k.anims.push((t) => {
      for (let i = 0; i < 24; i++) {
        const dir = i % 6, a = (dir / 5) * 6.28, u = (t * 0.9 + (i / 24) * 1.0 + dir * 0.17) % 1, r = dir === 5 ? 0 : u * 2.6;
        o.position.set(WELL.x + Math.cos(a) * r, 6.4 + (dir === 5 ? u * 4 * (1 - u * 0.6) * 2.4 : 4 * u * (1 - u) * 2.2 + 0.2 - u * 1.2), WELL.z + Math.sin(a) * r);
        o.scale.setScalar(0.45); o.updateMatrix(); jet.setMatrixAt(i, o.matrix);
      }
      jet.instanceMatrix.needsUpdate = true;
    });
    // a colonnade along the wall: marble columns and a terracotta cornice
    const cx0 = k.YL;
    for (let x = cx0; x <= -13; x += 4.4) { S(2.6, 0.8, 2.6, x, 0, 4.4, "#c9bea6"); S(1.8, 6.6, 1.8, x, 0.8, 4.4, pal.stone); S(2.6, 0.8, 2.6, x, 7.4, 4.4, "#c9bea6"); }
    S(-13 - cx0 + 4, 0.9, 2.6, (cx0 - 13) / 2 - 0.4, 8.2, 4.4, pal.stone); S(-13 - cx0 + 4, 0.9, 3.2, (cx0 - 13) / 2 - 0.4, 9.1, 4.4, pal.roof);
    k.many(k.two ? 3 : 5, 1.8, "out", (x, z) => k.tallTree(x, z, { c: "#2f5d34", h: 15, w: 2.6 }));
    k.many(3, 3.2, "out", (x, z) => { S(1.1, 5.6, 1.1, x, 0, z, "#6a4a2a"); S(7, 1.3, 7, x, 5.4, z, "#5d8a3e", 0.3); S(5, 1, 5, x, 6.5, z, "#6c9c48", 0.3); k.wall(x, z, 2.4); });
    k.many(3, 2.6, "out", (x, z) => { S(2.6, 0.8, 2.6, x, 0, z, "#c9bea6"); S(1.8, 3.2, 1.8, x, 0.8, z, pal.stone); S(2.6, 0.8, 2.6, x, 4, z, "#c9bea6"); k.wall(x, z, 2.6); }); // broken columns
    k.many(3, 2, "yard", (x, z) => { S(2.2, 1.6, 2.2, x, 0, z, "#b5593b"); S(2.9, 0.5, 2.9, x, 1.6, z, "#b5593b"); S(1.8, 1.4, 1.8, x, 2.1, z, "#4d8a3e"); });
    for (const z of [-20, -36, -52]) for (const sx of [-1, 1]) { // banners on poles along the path, rippling
      const x = sx * 10.2; if (Math.abs(x) > k.XR) continue; S(0.6, 11, 0.6, x, 0, z, "#6a4a2a"); S(0.9, 0.9, 0.9, x, 11, z, pal.accent); S(3.4, 0.4, 0.4, x - sx * 1.6, 10.2, z, "#6a4a2a");
      const p = k.G(x - sx * 1.6, 10.1, z); k.B(2.4, 5.4, 0.3, 0, -5.4, 0, "#a4262c", p); k.B(2.4, 0.5, 0.35, 0, -1.2, 0, pal.accent, p); k.B(2.4, 0.5, 0.35, 0, -5.2, 0, pal.accent, p); k.B(0.8, 0.8, 0.4, 0, -3.6, 0, pal.accent, p);
      const ph = k.rnd() * 6; k.anims.push((t) => { p.rotation.x = Math.sin(t * 2.4 + ph) * 0.2; });
    }
    k.perchers([[cx0 + 1, 10, 4.4], [cx0 + 8, 10, 4.4], [-14, 10, 4.4], [WELL.x + 3.5, 3.4, WELL.z], [WELL.x - 3.5, 3.4, WELL.z], [14, 7, 0], [-6, 13, -0.4]], dove(k), { every: [2.5, 7] });
    if (night) { for (const [x, z] of [[-26 + 1, 7.5], [-9, 25.5], [3.5, 7]]) if (Math.abs(x) <= k.XR) { S(0.4, 3, 0.4, x, 0, z, "#3a3a40"); S(2, 0.5, 2, x, 3, z, "#3a3a40"); k.L(1.2, 1.2, 1.2, x, 3.5, z, "#ff9a3c"); k.glow(x, 4.4, z, 9, "#ff8a2c"); } k.glow(WELL.x, 3.4, WELL.z, 10, "#7fd0ff"); k.glow(10.4, 8.4, 13.2, 7, LIT); }
  },
  byzantine(k, pal) {
    const { S, night } = k, gold = pal.accent;
    chapel(k, pal, { roof: "#a83c32", roofDk: "#8a2e2a", dome: gold, trim: "#c9a15c" }); well(k, pal, { ring: ["#d9a76a", "#b0793e"], roof: "#a83c32" }); bushes(k, pal);
    // a mosaic ring round the well and a mosaic strip
    for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.28; S(1.4, 0.1, 1.4, WELL.x + Math.cos(a) * 6.8, 0, WELL.z + Math.sin(a) * 6.8, ["#982632", gold, "#2e5fa8", "#f4efe3"][i % 4], -a); }
    for (let i = 0; i < 4; i++) { const x = k.YL + i * 1.7; if (Math.abs(x) < k.XR - 1) for (let z = 3.6; z < 26; z += 2) S(1.3, 0.1, 1.3, x, 0, z, ((z / 2) | 0) % 2 ? gold : "#982632"); }
    // a pergola with hanging gold lamps
    const px0 = k.YL, px1 = -15, pz = 20; k.reserve((px0 + px1) / 2, pz, 6);
    for (const x of [px0 + 0.5, px1]) for (const dz of [-3, 3]) S(0.7, 8, 0.7, x, 0, pz + dz, "#6a3a22");
    S(px1 - px0 + 1.4, 0.7, 0.7, (px0 + px1) / 2 + 0.25, 8, pz - 3, "#6a3a22"); S(px1 - px0 + 1.4, 0.7, 0.7, (px0 + px1) / 2 + 0.25, 8, pz + 3, "#6a3a22");
    for (let x = px0 + 1.6; x < px1; x += 2.6) { S(0.6, 0.6, 6.4, x, 8.4, pz, "#6a3a22"); S(1.4, 0.5, 5.2, x, 9, pz, "#4b8344"); }
    const lamps = [];
    for (let i = 0; i < 3; i++) { const x = px0 + 2.2 + i * ((px1 - px0 - 2.2) / 2.4), p = k.G(x, 8, pz); k.B(0.12, 2, 0.12, 0, -2, 0, "#c9a15c", p); k.B(1.5, 0.5, 1.5, 0, -2.5, 0, gold, p); k.BL(1, 1, 1, 0, -3.5, 0, "#ffd27a", p); k.B(1.2, 0.4, 1.2, 0, -3.9, 0, gold, p); const g = k.glow(0, -3, 0, 6, "#ffb347", { parent: p }); lamps.push({ p, ph: i * 2, g }); }
    k.anims.push((t) => { for (const l of lamps) l.p.rotation.z = Math.sin(t * 1.4 + l.ph) * 0.13; });
    k.many(2, 3, "yard", (x, z) => { S(2.6, 1.6, 2.6, x, 0, z, "#982632"); S(2, 1, 2, x, 1.6, z, "#4b8344"); });
    k.many(k.two ? 2 : 4, 1.8, "out", (x, z) => k.tallTree(x, z, { c: "#33683a", h: 14, w: 2.8 }));
    k.many(3, 3, "out", (x, z) => k.roundTree(x, z, { c1: "#4b8344", c2: "#5b9352", c3: "#c8403a", h: 3.6, r: 2.8 })); // pomegranates
    k.many(2, 2.4, "out", (x, z) => { S(2.6, 0.8, 2.6, x, 0, z, "#982632"); S(1.8, 5, 1.8, x, 0.8, z, "#d9a76a"); S(2.6, 0.8, 2.6, x, 5.8, z, gold); k.wall(x, z, 2.6); });
    k.perchers([[13.4, 22.2, 17], [11.5, 17.7, 14], [22, 17.9, 16.5], [-6, 13, -0.4], [6, 13, -0.4], [14, 7, 0]], dove(k), { every: [2, 6], lift: 4.5 });
    if (night) { k.glow(10.4, 8.4, 13.2, 7, LIT); k.glow(13.4, 21, 17, 9, "#ffd27a"); for (const [x, z] of [[-8.5, 26], [4, 4.5]]) S(0.5, 2, 0.5, x, 0, z, "#6a3a22"), k.L(1.2, 1.2, 1.2, x, 2, z, "#ffd27a"), k.glow(x, 2.6, z, 6, "#ffb347"); }
  },
  winter(k, pal) {
    const { S, night } = k, snow = "#f2f7fd", snowDk = "#d4dfec";
    chapel(k, pal, { wall: "#8a7a68", trim: "#6a5c4e", roof: "#6a4a3a", roofDk: "#5a3e30", snow, glass: "#6fa0c8" });
    well(k, pal, { snow, ring: ["#8d939c", "#6f7580"], roof: "#6a4a3a", water: "#58789a" }); bushes(k, pal, { snow, c1: "#2e5a3e", c2: "#3a6e4a" });
    // a chimney with smoke
    S(2.4, 5, 2.4, 21, 15, 21.5, "#6a5c4e"); S(2.8, 0.5, 2.8, 21, 20, 21.5, "#5a4c40");
    const puffs = Array.from({ length: 6 }, (_, i) => ({ m: k.B(1.2, 1.2, 1.2, 21, 21, 21.5, "#d9dde4"), ph: i / 6 }));
    k.anims.push((t) => { for (const p of puffs) { const u = (t * 0.22 + p.ph) % 1; p.m.position.set(21 + u * 2.6 + Math.sin(u * 7) * 0.4, 21 + u * 7, 21.5); p.m.scale.setScalar(0.9 + u * 1.7); } });
    k.many(k.two ? 4 : 8, 3.2, "out", (x, z) => k.pineTree(x, z, { c: "#2a5a3c", snow, s: 1 + k.rnd() * 0.25 }));
    k.many(3, 2.6, "out", (x, z) => { S(3.4 + k.rnd(), 1.4, 2.8, x, 0, z, snow); S(2.2, 0.8, 2, x + 0.4, 1.4, z, snow); }); // drifts
    k.many(2, 2, "out", (x, z) => k.rock(x, z, 1, "#6f7580", snow));
    k.many(1, 3.4, "out", (x, z) => { // a snowman
      S(4.2, 3.6, 4.2, x, 0, z, "#fbfdff"); S(3.2, 3, 3.2, x, 3.4, z, "#fbfdff"); S(2.4, 2.4, 2.4, x, 6.1, z, "#fbfdff"); S(0.5, 0.5, 0.5, x - 0.55, 7.6, z + 1.25, "#222"); S(0.5, 0.5, 0.5, x + 0.55, 7.6, z + 1.25, "#222");
      S(0.6, 0.6, 1.6, x, 7, z + 1.6, "#e8731c"); S(3, 0.6, 3, x, 8.4, z, "#2a2a30"); S(1.8, 1.6, 1.8, x, 8.9, z, "#2a2a30"); S(2.7, 0.7, 2.7, x, 5.9, z, "#c8262f"); S(3.4, 0.4, 0.4, x - 2.6, 4.5, z, "#5a3b22"); S(3.4, 0.4, 0.4, x + 2.6, 4.5, z, "#5a3b22"); k.wall(x, z, 4.4);
    });
    k.many(3, 2.6, "yard", (x, z) => { S(4.4 + k.rnd(), 1.6, 3.2, x, 0, z, snow); S(3, 1, 2.4, x, 1.6, z, snow); });
    k.many(2, 1.6, "yard", (x, z) => k.lampPost(x, z, { h: 6, pole: "#2f3138", hex: "#ffcf86" }));
    k.many(1, 3, "yard", (x, z) => { S(5, 0.4, 2, x, 0.6, z, "#8a4a2a"); S(0.4, 0.5, 2.2, x - 2, 0.2, z, "#6a6e76"); S(0.4, 0.5, 2.2, x + 2, 0.2, z, "#6a6e76"); S(3, 0.3, 2, x + 3, 1.6, z + 1.8, snow); });
    k.falling(k.two ? 40 : 70, { colors: ["#ffffff", "#e8f2ff"], size: 0.45, thick: 0.45, speed: 2.6, top: 26, area: k.two ? [-17, 17, -62, 28] : [-34, 34, -62, 28], sway: 1.2, spin: 0 });
    k.perchers([[-14, 7.5, 0], [-18, 7.5, 0], [14, 7.5, 0]], () => k.birdMesh("#7a3a2a", { wing: "#5a3a30", belly: "#c8402a", s: 0.9 }), { every: [3, 8] });
    if (night) { for (const [x, z] of [[10.4, 13.2]]) k.glow(x, 8.4, z, 8, LIT); k.glow(0, 9.6, -2.5, 6, "#ff8a6a"); k.glow(21, 22, 21.5, 7, "#ffb347"); }
  },
  feast(k, pal) {
    const { S, night } = k, cols = ["#c8262f", "#2e5fa8", "#f0c246", "#2f8a4c", "#ffffff", "#e87a2a"];
    chapel(k, pal, { roofDk: "#8a2e28" }); well(k, pal, { roof: "#b83c32" }); bushes(k, pal, { dots: ["#c8262f", "#f0c246", "#2e5fa8"] });
    // bunting between poles across the courtyard and along the wall
    const hang = (x0, z0, x1, z1, y, n) => {
      for (const [x, z] of [[x0, z0], [x1, z1]]) S(0.6, y + 1.5, 0.6, x, 0, z, "#6b4622");
      for (let i = 1; i < n; i++) {
        const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, yy = y + 1.1 - Math.sin(u * Math.PI) * 1.2, p = k.G(x, yy, z), c = cols[i % cols.length];
        k.B(1.4, 1.4, 0.2, 0, -1.4, 0, c, p); if (night) { k.BL(0.5, 0.5, 0.5, 0, -0.2, 0, c, p); k.glow(0, 0, 0, 3.4, c, { parent: p, ph: i }); }
        const ph = k.rnd() * 6; k.anims.push((t) => { p.rotation.x = Math.sin(t * 3.4 + ph) * 0.35; });
      }
      S(Math.hypot(x1 - x0, z1 - z0), 0.2, 0.2, (x0 + x1) / 2, y + 0.7, (z0 + z1) / 2, "#4a3018", Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2);
    };
    const bx0 = k.YL;
    hang(bx0, 9.5, -13, 9.5, 7.4, 8); hang(bx0, 26, -9, 26, 7.4, 9);
    // balloons tied to a post, bobbing
    const balloons = [];
    for (const [x, z] of [[k.YL + 1, 15], [k.two ? 13 : 22, 4.2]]) if (Math.abs(x) <= k.XR) { k.reserve(x, z, 2); S(0.5, 1.6, 0.5, x, 0, z, "#6b4622"); for (let i = 0; i < 5; i++) { const p = k.G(x, 1.6, z); const c = cols[i], a = i * 1.3; const len = 6 + (i % 3) * 1.5; k.B(0.08, len, 0.08, 0, 0, 0, "#555", p).rotation.z = 0; k.B(2, 2.4, 2, Math.cos(a) * 0.7, len, Math.sin(a) * 0.7, c, p); balloons.push({ p, ph: i * 1.7 + x }); } }
    k.anims.push((t) => { for (const b of balloons) { b.p.rotation.z = Math.sin(t * 1.3 + b.ph) * 0.12; b.p.rotation.x = Math.sin(t * 1.1 + b.ph * 1.3) * 0.1; } });
    k.many(2, 3.6, "out", (x, z) => { // a market stall with a striped awning
      S(0.5, 5, 0.5, x - 2.6, 0, z, "#6b4622"); S(0.5, 5, 0.5, x + 2.6, 0, z, "#6b4622"); for (let i = 0; i < 5; i++) S(1.2, 0.5, 4.4, x - 2.4 + i * 1.2, 5, z, i % 2 ? "#ffffff" : "#c8262f");
      S(6, 1.8, 2.2, x, 0, z + 0.4, "#9a6a3a"); S(5.6, 0.3, 2, x, 1.8, z + 0.4, "#f4efe3"); for (let i = 0; i < 4; i++) S(0.8, 0.8, 0.8, x - 2 + i * 1.3, 2.1, z + 0.4, cols[i]); k.wall(x, z, 6, 4);
    });
    k.many(3, 2.6, "yard", (x, z) => { S(6, 0.5, 2.6, x, 2.4, z, "#c8262f"); S(5.4, 0.2, 2.2, x, 2.9, z, "#f4efe3"); for (const dx of [-2.6, 2.6]) { S(0.5, 2.4, 0.5, x + dx, 0, z - 0.9, "#6b4622"); S(0.5, 2.4, 0.5, x + dx, 0, z + 0.9, "#6b4622"); } for (let i = 0; i < 4; i++) S(0.9, 0.9, 0.9, x - 2 + i * 1.3, 3.1, z, cols[(i + 2) % 6]); });
    k.many(k.two ? 2 : 4, 3.4, "out", (x, z) => k.roundTree(x, z, { c1: "#488f46", c2: "#5da65b", h: 3.6, r: 2.8 }));
    k.many(5, 2.4, "out", (x, z) => k.flowers(x, z, 8, 2.2, cols));
    k.perchers([[-13, 7, 0], [-17, 7, 0], [14, 7, 0], [18.5, 7, 0]], () => k.birdMesh(k.pick(["#2e5fa8", "#c8262f", "#2f8a4c"]), { belly: "#fff6c8", s: 0.9 }), { every: [2, 6] });
    if (night) { k.glow(10.4, 8.4, 13.2, 7, LIT); for (const x of [-8, 8]) k.glow(x, 8.4, -2.9, 6, "#ffd27a"); k.lampPost(-6.5, 25.5, {}); }
  },
};
function reserveArbour(k, x, z) { k.reserve(x, z, 5.6); }

const YARDS = { ...OLD_YARDS, ...NEW_YARDS };
export const YARD_STYLES = Object.keys(YARDS);

/** Build one gate's courtyard and surroundings into `group`. Returns { update(time, dt, door), walls, boxes }. */
export function buildYard({ THREE, group, style = "classic", pal, night = false, two = false, mat, basicMat, box }) {
  const id = YARDS[style] ? style : "classic";
  const k = makeKit({ THREE, group, id, night, two, mat, basicMat, box });
  YARDS[id](k, pal);
  k.finish();
  return { update: k.update, walls: k.walls, boxes: k.boxes };
}
export { seeded };
