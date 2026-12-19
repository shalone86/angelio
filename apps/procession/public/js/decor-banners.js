// What each banner brings to the road (Procession!): the banner used to change only the cloth and the runner's colors. Now each
// style also dresses the road, the procession and the air. A banner's decor has up to four parts:
//   road(k, T)  things on the verge and over the road, drawn into every road tile (they scroll with the road; decor.js)
//   proc(k, o)  things the procession carries, in the procession's own coordinates (the column is x -5.5..5.5, z 0..13.2, banner poles at x ±7.8)
//   fx          a few falling or rising bits (petals, snow, confetti...), at most FX_MAX, none with reduced motion
//   cosmetic    animals and such that walk or fly beside the column (never ahead of it, never on a hazard's lane)
// Rules (test/decor.test.js): nothing tall on the tarmac (flat patches only); nothing under 16 in the lamps' strip; the procession's
// things stay within x ±11 and z -3..26, so never in front of the column where the hazards come from; nothing is a light.
import { bunting, lantern, star, flagPole, flowerBox, OVERHEAD_Y, VERGE_X } from "./decor-props.js";

export const FX_MAX = 60;
const SIDES = [-1, 1];

/** Something on both sides of the road every `every` along the tile (posts, lilies, sheaves...). */
function edge(k, T, every, fn, { x = 31.1, from = null } = {}) {
  for (let z = from ?? every / 2; z < 47; z += every) for (const s of SIDES) fn(s * x, z, s, -s);
}
/** A cloth streaming back (+z) from a point: a thin strip on a pivot that sways. */
function streamer(k, x, y, z, len, hex, { w = 0.9, ph = 0, amp = 0.28 } = {}) {
  const pv = k.G(x, y, z); k.B(0.16, w, len, 0, -w / 2, len / 2, hex, pv);
  k.anim((t) => { pv.rotation.y = amp * Math.sin(t * 3.1 + ph); pv.rotation.x = 0.1 * Math.sin(t * 2.3 + ph); });
  return pv;
}
/** Four poles and a cloth roof: a canopy over (x, z), `h` up. */
function canopy(k, x, z, { cloth = "#e6ad27", trim = "#fff7db", pole = "#e5b842", h = 10.8, w = 8.6, d = 8.2 } = {}) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.S(0.45, h, 0.45, x + sx * (w / 2 - 0.4), 0, z + sz * (d / 2 - 0.4), pole); k.S(0.8, 0.8, 0.8, x + sx * (w / 2 - 0.4), h, z + sz * (d / 2 - 0.4), trim); }
  // an open frame (seen from above, a solid roof would hide the priest): the four edges, one cross strip, and the fringe
  for (const sz of [-1, 1]) k.S(w, 0.5, 0.6, x, h, z + sz * (d / 2 - 0.4), cloth);
  for (const sx of [-1, 1]) k.S(0.6, 0.5, d, x + sx * (w / 2 - 0.4), h, z, cloth);
  k.S(w, 0.4, 0.5, x, h + 0.3, z - d * 0.12, cloth); k.S(1.2, 1.2, 1.2, x, h + 0.2, z, trim);
  for (let i = 0; i < 8; i++) { k.S(0.9, 0.9, 0.3, x - w / 2 + 0.6 + i * (w - 1.2) / 7, h - 0.9, z - d / 2 - 0.1, i % 2 ? trim : cloth); k.S(0.9, 0.9, 0.3, x - w / 2 + 0.6 + i * (w - 1.2) / 7, h - 0.9, z + d / 2 + 0.1, i % 2 ? trim : cloth); }
}
/** A float behind the column: a low cart with garlands and wheels. */
function float(k, z, { base = "#f4efe2", trim = "#3b82e6", garland = ["#ffffff", "#f7c6dc"], w = 8, d = 6 } = {}) {
  k.S(w, 1.4, d, 0, 1.0, z, base); k.S(w + 0.4, 0.4, d + 0.4, 0, 2.4, z, trim);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.S(0.6, 1.6, 1.6, sx * (w / 2 + 0.1), 0, z + sz * (d / 2 - 1.2), "#4a3a2a");
  for (let i = 0; i < 9; i++) k.S(0.8, 0.8, 0.8, -w / 2 + 0.4 + i * (w - 0.8) / 8, 2.7, z + d / 2 + 0.2, garland[i % garland.length]);
  for (let i = 0; i < 7; i++) k.S(0.8, 0.8, 0.8, -w / 2 + 0.4 + i * (w - 0.8) / 6, 2.7, z - d / 2 - 0.2, garland[(i + 1) % garland.length]);
  return 2.8;
}
/** A robed statue of Mary on a float (a white robe, a blue mantle, a crown of flowers and a few stars). */
function statue(k, z, y0, { robe = "#f4efe2", mantle = "#2463c4", crown = ["#ffffff", "#f7a8c8", "#ffe27a"], stars = "#ffe27a" } = {}) {
  k.S(2.6, 1.4, 2.6, 0, y0, z, "#e8e1d0");
  k.S(2.4, 3.8, 1.9, 0, y0 + 1.4, z, robe); k.S(2.9, 3.4, 0.7, 0, y0 + 1.6, z - 1.2, mantle); k.S(0.7, 3.0, 1.0, -1.5, y0 + 1.7, z + 0.2, mantle); k.S(0.7, 3.0, 1.0, 1.5, y0 + 1.7, z + 0.2, mantle);
  k.S(1.7, 1.7, 1.7, 0, y0 + 5.2, z, "#f4e6d4"); k.S(1.9, 0.6, 1.9, 0, y0 + 6.7, z, mantle);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.S(0.7, 0.7, 0.7, Math.cos(a) * 1.15, y0 + 6.7, z + Math.sin(a) * 1.15, crown[i % crown.length]); }
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; k.L(0.5, 0.5, 0.4, Math.sin(a) * 2.6, y0 + 8.2 + Math.cos(a) * 0.9, z, stars); }
}
/** A tall pole with something on top, carried in the column at (x, z). */
const carried = (k, x, z, h, top, hex = "#7a5430") => { k.S(0.45, h, 0.45, x, 0, z, hex); top(x, h, z); };
/** A lamb: wool, a dark face and four legs that trot (a real group). */
function lamb(k, x, z, { face = 1, wool = "#f6f2e8", phase = 0 } = {}) {
  const g = k.G(x, 0, z); g.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2;
  k.B(2.2, 1.9, 3.2, 0, 1.0, 0, wool, g); k.B(1.4, 1.2, 1.4, 0, 2.7, 0.2, wool, g);
  k.B(1.3, 1.3, 1.3, 0, 1.9, 2.0, "#3a3030", g); k.B(0.4, 0.8, 0.5, -0.8, 3.0, 1.9, "#3a3030", g); k.B(0.4, 0.8, 0.5, 0.8, 3.0, 1.9, "#3a3030", g);
  const legs = [[-0.7, 1.1], [0.7, 1.1], [-0.7, -1.1], [0.7, -1.1]].map(([lx, lz], i) => { const p = k.G(lx, 1.0, lz, g); k.B(0.5, 1.0, 0.5, 0, -1.0, 0, "#3a3030", p); return { p, i }; });
  k.anim((t) => { for (const { p, i } of legs) p.rotation.x = 0.7 * Math.sin(t * 9 + phase + (i % 2 ? 0 : Math.PI)); g.position.y = Math.abs(Math.sin(t * 9 + phase)) * 0.35; });
}
/** A bird (two wings that flap) circling above the column. `r` the circle's radius, `y` its height. */
function bird(k, { r = 10, y = 20, speed = 0.7, phase = 0, hex = "#f4efe2", beak = "#e8a02a", cx = 0, cz = 7 } = {}) {
  const g = k.G(cx, y, cz); k.B(1.0, 0.8, 1.8, 0, -0.4, 0, hex, g); k.B(0.7, 0.6, 0.7, 0, -0.1, 1.1, hex, g); k.B(0.3, 0.3, 0.5, 0, -0.1, 1.6, beak, g);
  const wl = k.G(-0.5, 0, 0, g), wr = k.G(0.5, 0, 0, g); k.B(2.0, 0.2, 1.2, -1.0, 0, 0, hex, wl); k.B(2.0, 0.2, 1.2, 1.0, 0, 0, hex, wr);
  k.anim((t) => { const a = t * speed + phase; g.position.set(cx + Math.cos(a) * r, y + Math.sin(a * 2.3) * 1.2, cz + Math.sin(a) * r * 0.45); g.rotation.y = -a + Math.PI; const f = Math.sin(t * 11 + phase) * 0.8; wl.rotation.z = f; wr.rotation.z = -f; });
}
/** A little lit candle in a glass on a pole's end (a lantern on a pole). */
const lampOnPole = (k, x, z, h, hex = "#ffd070", cap = "#7a5a2a") => { k.S(0.4, h, 0.4, x, 0, z, "#7a5430"); k.S(0.12, 1.0, 0.12, x, h, z, "#5a4a3a"); k.S(1.5, 0.35, 1.5, x, h - 0.9, z, cap); k.L(1.2, 1.4, 1.2, x, h - 2.3, z, hex); k.S(1.5, 0.35, 1.5, x, h - 2.55, z, cap); };

/** A harvest wagon behind the column: a wooden bed with rails, four wheels with pale hubs, a pulling shaft toward the column (-z), and a heaped load. */
function harvestWagon(k, z) {
  const WOOD = "#a8703b", PLANK = "#c28a4c", DARK = "#3a2a1c", HUB = "#e8c06a";
  for (const dz of [-2.6, 2.6]) k.S(8.4, 0.4, 0.5, 0, 1.2, z + dz, DARK); // axles
  for (const sx of SIDES) for (const dz of [-2.6, 2.6]) { // wheels stick out of the sides: dark rim, pale hub and spokes
    const x = sx * 4.1; k.S(0.8, 3.4, 3.4, x, 0, z + dz, DARK); k.S(1.7, 1.5, 1.5, x + sx * 0.45, 0.95, z + dz, HUB);
    k.S(1.0, 0.3, 2.8, x + sx * 0.05, 1.55, z + dz, HUB); k.S(1.0, 2.8, 0.3, x + sx * 0.05, 0.3, z + dz, HUB);
  }
  k.S(7.0, 0.6, 8.0, 0, 1.6, z, WOOD); // the bed
  for (const sx of SIDES) { k.S(0.5, 1.0, 8.0, sx * 3.3, 2.2, z, PLANK); k.S(0.6, 0.5, 8.0, sx * 3.3, 3.4, z, WOOD); } // side boards and top rails
  k.S(7.0, 1.0, 0.5, 0, 2.2, z + 3.9, PLANK); k.S(7.2, 0.5, 0.6, 0, 3.4, z + 3.9, WOOD); // tailgate
  k.S(7.0, 1.6, 0.5, 0, 2.2, z - 3.9, PLANK); // front board
  for (const sx of SIDES) for (const dz of [-3.8, 3.8]) k.S(0.7, 2.4, 0.7, sx * 3.3, 1.6, z + dz, DARK); // corner posts
  for (const sx of SIDES) k.S(0.5, 0.5, 5.2, sx * 1.2, 1.2, z - 6.3, DARK); // the shaft: two poles toward the column
  k.S(3.2, 0.5, 0.5, 0, 1.2, z - 8.6, DARK);
  k.S(6.2, 0.9, 7.2, 0, 2.2, z, "#e0c060"); // hay
  const pumpkin = (x, zz, w, c) => { k.S(w, w * 0.75, w, x, 3.1, zz, c); k.S(w * 0.8, w * 0.3, w * 0.8, x, 3.1 + w * 0.75, zz, c); k.S(0.5, 0.8, 0.5, x, 3.1 + w * 0.95, zz, "#3d7a3a"); };
  pumpkin(-1.4, z + 1.9, 2.8, "#e0742a"); pumpkin(1.6, z + 1.2, 2.6, "#d9632a"); pumpkin(0, z - 1.0, 3.0, "#f08a2a"); pumpkin(-1.7, z - 2.0, 2.2, "#e8802a"); pumpkin(1.9, z - 1.9, 2.3, "#d9632a");
  k.S(1.2, 1.2, 2.2, -0.4, 3.1, z + 3.0, "#f2cf3a"); k.S(0.8, 0.8, 0.8, 0.9, 3.1, z + 3.1, "#d9302a"); k.S(0.8, 0.8, 0.8, -2.4, 3.1, z + 3.3, "#d9302a"); k.S(0.8, 0.8, 0.8, 2.3, 3.1, z + 2.9, "#c8262f"); // squash and apples
  for (const x of [-2.0, 2.0]) { k.S(0.9, 4.2, 0.9, x, 3.1, z - 3.0, "#e0b84a"); k.S(1.6, 1.2, 1.6, x, 7.3, z - 3.0, "#f0cc5a"); k.S(1.1, 0.4, 1.1, x, 5.0, z - 3.0, "#8a5a2c"); } // wheat sheaves standing up
}

// the pieces of each banner; `col` colors are the banner's own (flair.js), so decor and cloth always match
export const BANNER_DECOR = {
  classic: {
    road(k) { edge(k, { }, 12, (x, z, s) => { k.S(0.4, 9, 0.4, x, 0, z, "#7d5329"); k.S(0.2, 1.8, 3.2, x, 7.0, z - s * 0.2 + 1.6, "#c8262f"); k.S(0.22, 0.5, 3.4, x, 8.4, z + 1.6, "#f0c246"); }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.2, 4.6, 7, "#c8262f", { ph: s }); streamer(k, s * 7.8, 12.2, 4.6, 6, "#f0c246", { ph: s + 1.5 }); } },
  },
  marian: {
    road(k) { edge(k, {}, 8, (x, z, s) => { k.S(0.4, 6, 0.4, x, 0, z, "#d9e1ed"); k.S(0.6, 0.6, 0.6, x, 6, z, "#8bc6ff"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#1d5bb8", "#f5f8ff", "#8bc6ff", "#f5f8ff"], { sag: 1.1, flagH: 1.8 }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.6, 4.6, 8, "#1d5bb8", { ph: s, w: 1.1 }); streamer(k, s * 7.8, 12.4, 4.6, 8, "#f5f8ff", { ph: s + 1.4, w: 1.1 }); }
      const h = float(k, 22); statue(k, 22, h); },
    fx: { kind: "petal", count: 42, colors: ["#ffffff", "#bcd9ff", "#f7c6dc", "#8bc6ff"] },
  },
  swift: {
    road(k) { edge(k, {}, 10, (x, z, s) => { k.S(0.4, 7, 0.4, x, 0, z, "#5c4228"); streamer(k, x, 7, z, 6, k.pick(["#4ed6c8", "#ffd24c", "#138a8a"]), { w: 0.8, ph: z }); }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 14.0, 4.6, 12, "#4ed6c8", { ph: s, w: 0.8, amp: 0.12 }); streamer(k, s * 7.8, 13.0, 4.6, 14, "#ffd24c", { ph: s + 1, w: 0.8, amp: 0.12 }); streamer(k, s * 9.5, 5, 11, 7, "#ffffff", { ph: s + 2, w: 0.5, amp: 0.1 }); } },
    fx: { kind: "streak", count: 34, colors: ["#ffffff", "#4ed6c8", "#ffd24c"] },
  },
  flocks: {
    road(k) { edge(k, {}, 8, (x, z, s, face) => { k.S(1.6, 1.6, 1.6, x, 0, z, "#4b7d3d"); k.S(1.1, 1.1, 1.1, x - face * 0.2, 1.6, z, "#6aa04c"); if ((z * 7) % 3 < 1) k.S(0.5, 0.5, 0.5, x, 2.5, z, "#f2e8cf"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#4b7d3d", "#f2e8cf", "#96bd68"], { sag: 1.1 }); },
    proc(k) { // lambs trot at the column's flanks (cosmetic: white, small, always beside it, never ahead)
      lamb(k, -9.4, 6.5, { face: -1, phase: 0 }); lamb(k, 9.4, 8.5, { face: 1, phase: 1.6 }); lamb(k, -9.4, 13, { face: -1, phase: 3.1 }); lamb(k, 9.4, 15.5, { face: 1, phase: 4.7 });
    },
    fx: { kind: "leaf", count: 22, colors: ["#96bd68", "#6aa04c", "#d4b059"] },
  },
  streak: {
    road(k) { edge(k, {}, 12, (x, z) => { k.S(0.5, 5, 0.5, x, 0, z, "#e5b842"); k.L(1.1, 1.3, 1.1, x, 5, z, "#ffe27a"); k.S(1.3, 0.3, 1.3, x, 6.3, z, "#e5b842"); }); },
    proc(k) { canopy(k, 0, 7, { cloth: "#e6ad27", trim: "#fff7db", pole: "#e5b842" }); },
    fx: { kind: "glint", count: 30, colors: ["#fff3a8", "#ffe270", "#ffffff"] },
  },
  feast: {
    road(k) { bunting(k, -VERGE_X, VERGE_X, 20.6, 46, ["#b8202c", "#f5cc53", "#fff3d1"], { sag: 1.2 }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.6, 4.6, 7, "#b8202c", { ph: s }); streamer(k, s * 7.8, 12.6, 4.6, 7, "#f5cc53", { ph: s + 1 }); } },
    fx: { kind: "confetti", count: 54, colors: ["#e03c45", "#f5cc53", "#fff3d1", "#b8202c"] },
  },
  market: {
    road(k) { for (const z of [10]) bunting(k, -VERGE_X, VERGE_X, 20.8, z, ["#e03c45", "#ffd166", "#2ba6a4", "#fff5db", "#e06d24"], { sag: 1.5, flagH: 1.7, step: 2.0 }); edge(k, {}, 12, (x, z) => flowerBox(k, x, 0, z, 1.7, 3.4, ["#ffd166", "#e06d24", "#e03c45"])); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.2, 4.6, 6, "#2ba6a4", { ph: s }); streamer(k, s * 7.8, 12.3, 4.6, 6, "#ffd166", { ph: s + 1 }); } },
    fx: { kind: "confetti", count: 24, colors: ["#e03c45", "#ffd166", "#2ba6a4", "#e06d24"] },
  },
  river: {
    road(k) { edge(k, {}, 8, (x, z, s) => { k.S(0.4, 7, 0.4, x, 0, z, "#5c3d22"); k.S(0.2, 1.6, 3.4, x, 5.2, z + 1.7, z % 16 < 8 ? "#163b6b" : "#72d6eb"); k.S(0.22, 0.4, 3.6, x, 6.8, z + 1.7, "#f0c954"); }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.4, 4.6, 7, "#163b6b", { ph: s }); streamer(k, s * 7.8, 12.4, 4.6, 7, "#72d6eb", { ph: s + 1 }); }
      // a small boat on poles, carried behind the column (side on, so the hull and sail show from behind)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.S(0.4, 3.2, 0.4, sx * 3.6, 0, 22 + sz * 1.6, "#7a5430");
      k.S(9.0, 1.0, 4.4, 0, 3.2, 22, "#7a4a2a"); k.S(9.4, 0.3, 4.0, 0, 4.2, 22, "#e3d3a8"); k.S(2.4, 1.0, 2.0, -5.0, 3.2, 22, "#7a4a2a"); k.S(0.3, 7.2, 0.3, 0, 4.2, 22, "#5a3a22");
      k.S(4.4, 4.6, 0.2, 0.4, 5.2, 22.2, "#f4efe2"); k.S(1.8, 1.8, 0.22, 0.4, 8.0, 22.2, "#72d6eb"); k.S(1.4, 1.2, 0.3, 0, 11.4, 22, "#f0c954"); },
    fx: { kind: "petal", count: 14, colors: ["#cdeefa", "#72d6eb", "#ffffff"] },
  },
  vigil: {
    road(k) { edge(k, {}, 6, (x, z) => { k.S(1.0, 1.0, 1.0, x, 0, z, "#cfd8f0"); k.L(0.5, 1.0, 0.5, x, 1.0, z, "#ffd070"); }); },
    proc(k) { // lanterns carried on poles
      for (const [x, z] of [[-9.8, 1.5], [9.8, 1.5], [-9.8, 9.5], [9.8, 9.5], [-9.8, 15], [9.8, 15]]) lampOnPole(k, x, z, 9.5, "#ffd070", "#d9a841"); },
    fx: { kind: "glint", count: 30, colors: ["#ffd070", "#ffeaad", "#ffbe47"], warm: true },
  },
  byzantine: {
    road(k) { edge(k, {}, 12, (x, z) => { k.S(0.5, 6.4, 0.5, x, 0, z, "#f5c946"); k.S(1.7, 1.7, 0.4, x, 6.4, z, "#63247a"); k.S(1.1, 1.1, 0.5, x, 6.7, z, "#f5c946"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#63247a", "#f5c946", "#b8294a"], { sag: 1.1 }); },
    proc(k) { // an icon carried on a pole, and two processional lamps
      carried(k, -9.6, 9.5, 8, (x, h, z) => { k.S(3.6, 4.6, 0.5, x, h, z, "#f5c946"); k.S(2.8, 3.8, 0.6, x, h + 0.4, z, "#63247a"); k.S(1.4, 1.4, 0.7, x, h + 2.5, z, "#f4e6d4"); k.S(1.9, 0.4, 0.7, x, h + 3.9, z, "#f5c946"); k.S(2.0, 1.2, 0.7, x, h + 0.9, z, "#b8294a"); }, "#f5c946");
      lampOnPole(k, 9.6, 9.5, 9.5, "#ffb454", "#f5c946"); lampOnPole(k, -9.6, 1.5, 9.5, "#ffb454", "#f5c946"); },
    fx: { kind: "smoke", count: 16, colors: ["#e8e0f0", "#d8cce8"] },
  },

  // ── four that open by themselves in season ──
  christmas: {
    road(k) { edge(k, {}, 5, (x, z) => { k.S(1.1, 1.1, 1.1, x, 0, z, "#c9a063"); k.L(0.8, 0.8, 0.8, x, 0.4, z, "#ffb450"); }); // luminarias
      bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#c8262f", "#2f8a4c", "#ffffff"], { sag: 1.2 });
      for (const s of SIDES) { star(k, s * 31.8, 12, 20, 2.6, "#ffe27a", { glow: true }); k.S(0.4, 12, 0.4, s * 31.8, 0, 20, "#7a5430"); } },
    proc(k) { // the star on a pole, and farolitos on the banner staffs
      carried(k, 9.0, 3.5, 14, (x, h, z) => { star(k, x, h + 2.4, z, 4.0, "#ffe27a", { glow: true }); k.S(0.3, 2.0, 0.3, x, h + 2.4, z, "#ffe27a"); }, "#7a5430");
      for (const s of SIDES) { lantern(k, s * 7.8 + s * 2.4, 12.4, 4.6, "#ff7a3a", { size: 1.3 }); }
      lampOnPole(k, -9.6, 9.5, 9, "#ff7a3a", "#c9a063"); lampOnPole(k, 9.6, 13, 9, "#ff7a3a", "#c9a063"); },
    fx: { kind: "snow", count: 54, colors: ["#ffffff", "#e8f2ff"] },
  },
  easter: {
    road(k) { edge(k, {}, 6, (x, z) => { k.S(0.3, 2.6, 0.3, x, 0, z, "#4c9a55"); k.S(1.2, 1.4, 1.2, x, 2.4, z, "#ffffff"); k.S(0.6, 0.7, 0.6, x, 3.8, z, "#ffffff"); k.S(0.3, 0.5, 0.3, x, 2.9, z, "#f2c64d"); });
      for (const z of [12, 36]) for (let i = 0; i < 7; i++) k.S(0.35, 4 + (i % 3) * 0.6, 0.2, -28 + i * 9.4, 21.6 - 4 - (i % 3) * 0.6, z, i % 2 ? "#ffffff" : "#f5cc53"); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 13.8, 4.6, 8, "#ffffff", { ph: s, w: 1.1 }); streamer(k, s * 7.8, 12.6, 4.6, 8, "#f5cc53", { ph: s + 1.3, w: 1.1 }); }
      for (const [x, z] of [[-9.4, 4], [9.4, 4], [-9.4, 12], [9.4, 12]]) { k.S(0.3, 5, 0.3, x, 0, z, "#4c9a55"); k.S(1.6, 1.8, 1.6, x, 4.6, z, "#ffffff"); k.S(0.8, 1.0, 0.8, x, 6.2, z, "#ffffff"); k.S(0.4, 0.7, 0.4, x, 5.2, z, "#f2c64d"); } },
    fx: { kind: "petal", count: 34, colors: ["#ffffff", "#fff3b0", "#f5cc53"] },
  },
  advent: {
    road(k) { edge(k, {}, 8, (x, z) => { k.S(0.4, 5.4, 0.4, x, 0, z, "#6b4a8a"); k.S(1.8, 0.5, 1.8, x, 5.4, z, "#2f7a3c"); k.S(1.3, 0.5, 1.3, x, 5.9, z, "#2f7a3c"); k.S(0.5, 0.7, 0.5, x, 6.3, z, "#d65a8a"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#6b3f9a", "#d65a8a", "#6b3f9a", "#ffffff"], { sag: 1.1 }); },
    proc(k, o = {}) { // the Advent wreath on a pole: 3 purple candles and a rose one, lit by the week
      const week = Math.max(1, Math.min(4, o.week ?? 4));
      carried(k, 9.4, 5, 7, (x, h, z) => { k.S(4.4, 0.8, 4.4, x, h, z, "#2f7a3c"); k.S(3.0, 0.8, 3.0, x, h + 0.7, z, "#3d8742"); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78, cx = x + Math.cos(a) * 1.4, cz = z + Math.sin(a) * 1.4, rose = i === 2; k.S(0.8, 2.0, 0.8, cx, h + 0.8, cz, rose ? "#e87aa0" : "#6b3f9a"); if (i < week) k.L(0.5, 0.9, 0.5, cx, h + 2.8, cz, "#ffd070"); } });
      for (const s of SIDES) streamer(k, s * 7.8, 13.6, 4.6, 7, "#6b3f9a", { ph: s }); },
    fx: { kind: "glint", count: 24, colors: ["#e87aa0", "#c9a8f0", "#ffeaad"] },
  },
  lent: {
    road(k) { edge(k, {}, 6, (x, z, s) => { k.S(0.3, 4.2, 0.3, x, 0, z, "#6b4a2a"); for (let i = -2; i <= 2; i++) k.S(0.2, 0.5, 1.3, x, 4.4 - Math.abs(i) * 0.5, z + i * 0.7, "#4c9a55"); }); },
    proc(k) { // palms carried up, and a plain wooden cross (purple cloth over the beam) behind
      for (const [x, z] of [[-9.4, 3.5], [9.4, 3.5], [-9.4, 10.5], [9.4, 10.5], [-9.4, 15.5]]) { k.S(0.3, 6.2, 0.3, x, 0, z, "#6b4a2a"); for (let i = -2; i <= 2; i++) { k.S(0.25, 0.5, 2.2, x, 6.4 - Math.abs(i) * 0.7, z + i * 1.0, "#4c9a55"); k.S(2.0, 0.25, 0.5, x + 0, 6.2 - Math.abs(i) * 0.7, z + i * 1.0, "#3d8742"); } }
      k.S(1.0, 8.4, 1.0, 0, 0, 22, "#6b4a2a"); k.S(5.2, 1.0, 1.0, 0, 5.4, 22, "#6b4a2a"); k.S(1.4, 3.2, 0.5, -1.0, 2.4, 22.6, "#6b3f9a"); },
    fx: { kind: "leaf", count: 18, colors: ["#4c9a55", "#6aa04c", "#8a6a3a"] },
  },

  // ── six to earn ──
  corpus: {
    road(k) { // a carpet of flower petals in the lanes, flat on the tarmac (a few muted colors, so the road still shows through)
      for (const x of [-20, 0, 20]) for (let z = 0; z < 48; z += 3) { const cols = ["#e8c0b8", "#f4efe2", "#d98a8a", "#f4efe2"]; for (let i = -1; i <= 1; i++) if ((i + (z / 3 | 0)) % 2 === 0 || i === 0) k.F(2.4, 2.4, x + i * 2.9, z + 1.5, i === 0 ? cols[(z / 3 | 0) % 4] : cols[(Math.abs(i) + (z / 3 | 0)) % 4], 0.2); }
      edge(k, {}, 12, (x, z) => { k.S(0.5, 6, 0.5, x, 0, z, "#e5b842"); k.S(1.4, 1.4, 1.4, x, 6, z, "#f5cc53"); k.S(0.4, 1.0, 0.4, x, 7.4, z, "#f5cc53"); }); },
    proc(k) { canopy(k, 0, 7, { cloth: "#f4efe2", trim: "#f5cc53", pole: "#f5cc53", h: 11.4 });
      const rays = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; rays.push([Math.cos(a) * 1.9, Math.sin(a) * 1.9]); }
      for (const [rx, ry] of rays) k.L(0.5, 0.5, 0.4, rx, 9.4 + ry, 7.0, "#fff3a8"); k.L(1.6, 1.6, 0.5, 0, 9.4 - 0.8, 7.0, "#ffffff"); },
    fx: { kind: "petal", count: 40, colors: ["#d9403a", "#f5cc53", "#ffffff", "#e87aa0"] },
  },
  francis: {
    road(k) { edge(k, {}, 8, (x, z) => { k.S(1.2, 0.8, 1.2, x, 0, z, "#8a6a3a"); k.S(0.9, 0.9, 0.9, x, 0.8, z, "#6e4e32"); if ((z | 0) % 16 === 4) { k.S(0.7, 0.6, 1.0, x, 1.7, z, "#7a5a3a"); } }); },
    proc(k) { bird(k, { r: 11, y: 19, phase: 0, hex: "#f4efe2" }); bird(k, { r: 9, y: 22, phase: 2.1, hex: "#c9a063", speed: 0.6 }); bird(k, { r: 12.5, y: 17, phase: 4.2, hex: "#6e8fb8", speed: 0.85 }); bird(k, { r: 10, y: 24, phase: 5.4, hex: "#f2e8cf", speed: 0.55 }); },
    fx: { kind: "leaf", count: 16, colors: ["#d4b059", "#96bd68", "#8a6a3a"] },
  },
  guadalupe: {
    road(k) { edge(k, {}, 6, (x, z) => { k.S(0.3, 3, 0.3, x, 0, z, "#3d8742"); k.S(1.3, 1.3, 1.3, x, 3.0, z, "#d9403a"); k.S(0.8, 0.8, 0.9, x, 3.3, z, "#e87aa0"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#2f8a4c", "#ffffff", "#d9403a"], { sag: 1.1 }); },
    proc(k) { // the tilma: a framed picture with golden rays, carried on a pole behind the column
      carried(k, 0, 22, 8.4, (x, h, z) => { for (let i = 0; i < 10; i++) { const a = -1.2 + (i / 9) * 2.4; k.L(0.45, 3.0, 0.3, x + Math.sin(a) * 4.0, h + 4.0 + Math.cos(a) * 1.0, z, "#ffe27a"); }
        k.S(4.0, 5.4, 0.5, x, h, z, "#f5cc53"); k.S(3.2, 4.6, 0.6, x, h + 0.4, z, "#2f8a8a"); k.S(1.3, 1.3, 0.7, x, h + 2.9, z, "#f4e6d4"); k.S(1.9, 2.4, 0.7, x, h + 0.7, z, "#e87aa0"); k.S(2.6, 0.5, 0.7, x, h + 0.4, z, "#f5cc53"); }, "#f5cc53");
      for (const s of SIDES) { streamer(k, s * 7.8, 13.6, 4.6, 7, "#2f8a4c", { ph: s }); streamer(k, s * 7.8, 12.6, 4.6, 7, "#d9403a", { ph: s + 1 }); } },
    fx: { kind: "petal", count: 36, colors: ["#d9403a", "#e87aa0", "#ffffff", "#2f8a4c"] },
  },
  harvest: {
    road(k) { edge(k, {}, 6, (x, z, s, face) => { if ((z / 6 | 0) % 2) { for (let i = -1; i <= 1; i++) { k.S(0.25, 4.2, 0.25, x + i * 0.45, 0, z, "#e0b84a"); k.S(0.55, 1.1, 0.55, x + i * 0.45, 4.0, z, "#f0cc5a"); } k.S(1.6, 0.4, 0.4, x, 1.3, z, "#8a5a2c"); } else { k.S(1.7, 1.6, 1.7, x, 0, z, "#e0742a"); k.S(0.4, 0.7, 0.4, x, 1.6, z, "#3d7a3a"); k.S(1.3, 1.1, 1.3, x, 1.6, z + 1.9, "#d9632a"); } }); },
    proc(k) { for (const [x, z] of [[-9.2, 4], [9.2, 4], [-9.2, 11], [9.2, 11]]) { for (let i = -1; i <= 1; i++) { k.S(0.25, 5.4, 0.25, x + i * 0.5, 0, z, "#e0b84a"); k.S(0.6, 1.3, 0.6, x + i * 0.5, 5.2, z, "#f0cc5a"); } k.S(1.9, 0.5, 0.5, x, 1.6, z, "#8a5a2c"); }
      harvestWagon(k, 21); },
    fx: { kind: "leaf", count: 44, colors: ["#e0742a", "#c8862f", "#d9a02a", "#a8522a"] },
  },
  joseph: {
    road(k) { edge(k, {}, 8, (x, z) => { k.S(0.3, 5.4, 0.3, x, 0, z, "#f4efe2"); k.S(1.0, 0.9, 1.0, x, 5.2, z, "#ffffff"); k.S(0.6, 0.7, 0.6, x, 6.0, z, "#ffffff"); k.S(0.3, 0.5, 0.3, x, 5.6, z, "#f2c64d"); }); bunting(k, -VERGE_X, VERGE_X, 20.5, 46, ["#2e5fa8", "#c9a063", "#f4efe2"], { sag: 1.1 }); },
    proc(k) { // the lily staff: a tall staff with white lilies, and a saw and a hammer
      carried(k, 9.6, 3.5, 12, (x, h, z) => { for (const [dx, dy] of [[-0.9, -0.6], [0.9, -1.2], [0, 0.4], [-0.5, -2.1]]) { k.S(1.5, 1.2, 1.5, x + dx, h + dy, z, "#ffffff"); k.S(0.5, 0.5, 0.5, x + dx, h + dy + 1.0, z, "#f2c64d"); } }, "#c9a063");
      k.S(0.4, 3.4, 0.4, -9.6, 0, 9, "#7a5430"); k.S(3.4, 0.7, 0.5, -9.6, 7.0, 9, "#9aa4b4"); k.S(0.5, 3.6, 0.5, -9.6, 7.6, 9, "#7a5430"); k.S(2.0, 1.1, 0.7, -9.6, 11.0, 9, "#6a727e");
      for (const s of SIDES) streamer(k, s * 7.8, 13.6, 4.6, 7, "#2e5fa8", { ph: s }); },
    fx: { kind: "shaving", count: 24, colors: ["#f1e3c4", "#e0c898"] },
  },
  pentecost: {
    road(k) { edge(k, {}, 6, (x, z) => { k.S(0.4, 6, 0.4, x, 0, z, "#7a5430"); k.S(0.9, 1.6, 0.9, x, 6, z, "#e03c45"); k.S(0.6, 1.2, 0.6, x, 7.6, z, "#ff9a2a"); k.L(0.35, 0.8, 0.35, x, 8.6, z, "#ffd24c"); }); },
    proc(k) { for (const s of SIDES) { streamer(k, s * 7.8, 14.0, 4.6, 9, "#e03c45", { ph: s, w: 1.3 }); streamer(k, s * 7.8, 13.0, 4.6, 9, "#ff9a2a", { ph: s + 1, w: 1.0 }); streamer(k, s * 7.8, 12.0, 4.6, 8, "#ffd24c", { ph: s + 2, w: 0.8 }); }
      bird(k, { r: 9, y: 21, phase: 0, speed: 0.8 }); bird(k, { r: 11, y: 19, phase: 3.1, speed: 0.7 }); },
    fx: { kind: "ember", count: 38, colors: ["#e03c45", "#ff9a2a", "#ffd24c"] },
  },
  allsaints: {
    road(k) { // short poles with small colored pennants down both verges, a gold ball on top of each
      const cols = ["#c8262f", "#2e6fb5", "#3b9a5a", "#7b5ca8", "#e0742a", "#f4efe2", "#d9a82a"];
      edge(k, {}, 6, (x, z, s) => { k.S(0.3, 4.8, 0.3, x, 0, z, "#7a5430"); k.S(0.2, 1.7, 2.2, x, 2.7, z + 1.1, cols[(z / 6 | 0) % cols.length]); k.S(0.22, 0.4, 2.3, x, 4.0, z + 1.1, "#f5cc53"); k.S(0.6, 0.6, 0.6, x, 4.8, z, "#f5cc53"); }); },
    proc(k) { // eight small saint banners on poles: a colored cloth, a gold halo disc and a face
      const cols = ["#c8262f", "#2e6fb5", "#3b9a5a", "#7b5ca8", "#e0742a", "#d9403a", "#1f7a8a", "#f4efe2"];
      [[-9.5, 2.5], [9.5, 2.5], [-9.5, 7.5], [9.5, 7.5], [-9.5, 12.5], [9.5, 12.5], [-3.6, 22.5], [3.6, 22.5]].forEach(([x, z], i) => {
        k.S(0.3, 7.6, 0.3, x, 0, z, "#7a5430"); k.S(0.6, 0.6, 0.6, x, 7.6, z, "#f5cc53"); k.S(3.0, 0.3, 0.3, x, 7.2, z, "#f5cc53");
        k.S(2.6, 3.6, 0.25, x, 3.6, z, cols[i]); k.S(2.6, 0.3, 0.3, x, 3.4, z, "#f5cc53");
        k.S(1.6, 1.6, 0.3, x, 4.8, z + 0.05, "#f5cc53"); k.S(1.0, 1.0, 0.4, x, 5.0, z + 0.1, "#f4e6d4");
      }); },
    fx: { kind: "glint", count: 26, colors: ["#fff3a8", "#ffe270", "#ffffff"] },
  },
  rogation: {
    road(k) { // leafy boughs on poles, and flat furrows of young green on the tarmac's edges
      edge(k, {}, 6, (x, z, s, face) => { k.S(0.3, 5, 0.3, x, 0, z, "#6b4a2a"); k.S(1.7, 0.8, 1.7, x, 4.8, z, "#3d8742"); k.S(1.4, 0.8, 1.4, x, 5.5, z, "#4c9a55"); k.S(0.8, 0.7, 0.8, x, 6.2, z, "#6aa04c"); k.S(1.0, 0.6, 1.0, x - face * 0.9, 4.2, z, "#4c9a55"); if ((z / 6 | 0) % 2) k.S(0.4, 1.2, 0.4, x, 0, z + 3, "#6aa04c"); });
      for (const s of SIDES) for (let z = 0; z < 47; z += 12) for (let i = 0; i < 3; i++) k.F(1.0, 8, s * (25.6 + i * 1.5), z + 5, i % 2 ? "#5a9a3c" : "#6b4a2a", 0.2); },
    proc(k) { // a plain wooden cross with a green wreath behind the column, and leafy boughs carried at its sides
      k.S(0.9, 9.4, 0.9, 0, 0, 22, "#8a5a2c"); k.S(5.2, 0.9, 0.9, 0, 6.2, 22, "#8a5a2c");
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; k.S(0.9, 0.9, 0.9, Math.cos(a) * 2.3, 6.2 + Math.sin(a) * 2.3, 22, i % 2 ? "#4c9a55" : "#3d8742"); }
      k.S(0.6, 0.6, 0.6, 0, 8.6, 22, "#f4efe2"); k.S(0.6, 0.6, 0.6, 2.3, 6.4, 22, "#f4efe2");
      for (const [x, z] of [[-9.4, 3.5], [9.4, 3.5], [-9.4, 10.5], [9.4, 10.5]]) carried(k, x, z, 6, (cx, h, cz) => { k.S(2.2, 0.9, 2.2, cx, h, cz, "#3d8742"); k.S(1.6, 0.9, 1.6, cx, h + 0.8, cz, "#4c9a55"); k.S(0.9, 0.8, 0.9, cx, h + 1.6, cz, "#6aa04c"); }, "#6b4a2a");
      for (const s of SIDES) { streamer(k, s * 7.8, 13.6, 4.6, 7, "#3d8742", { ph: s }); streamer(k, s * 7.8, 12.6, 4.6, 7, "#96bd68", { ph: s + 1 }); } },
    fx: { kind: "leaf", count: 34, colors: ["#4c9a55", "#6aa04c", "#96bd68", "#2f7a3c"] },
  },
};
export const BANNER_IDS = Object.keys(BANNER_DECOR);
