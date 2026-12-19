// The church's decor for each rack style (Candle Rack): a style used to only recolor the rack, now it dresses the church too
// (the way Mass Porter's gate styles dress the yard, yard.js). `buildDecor` is called once by church.js and gives back:
//   walls   what is solid on the floor, for kit/steer.js (nobody walks through it)
//   update  (time, dt) every frame: flames flicker, banners sway, lights twinkle, petals fall, a sparrow crosses the roof
// Rules it keeps (his, for the church): nothing in front of the racks that is tall (the camera looks from the front, slightly
// down, so tall things stand at the back or at the sides); nothing hides a candle, a tap ring, the sanctuary lamp, the big
// candle, where the priest and the server wait, or the people kneeling; nothing solid in the aisle or the walking lanes;
// matching on each side; nothing is a light (a dark church stays dark).
// Three rooms: the Roman church (`rite: "roman"`), the Byzantine church (`"byzantine"`: an iconostasis at z -11.4, so no
// statue of Mary but icon stands, lampadas and no wall banners) and the Adoration chapel (`chapel`: at night, racks on the sides).
import { makeKit } from "./decor-kit.js";
import * as P from "./decor-props.js";

export const DECOR_STYLES = ["classic", "wrought", "brass", "ruby", "marble", "byzantine", "emerald", "christmas", "pascha", "vigil",
  "advent", "candlemas", "may", "lent", "palm", "corpus", "harvest", "lourdes", "souls", "rosary"];

// where things go, per room (church.js): the corners at the back (Roman) or the sides of the solea (Byzantine), the floor in
// front of the racks (low things only), hanging lamps above the racks, banners on the back wall (Roman, chapel)
const ROOM = {
  roman: { corner: [20.9, -13.6], front: 10.8, fx: [9.6, 14.6], hang: [[13.5, -4.4, 18.3]], banner: 17.6, sky: true },
  byzantine: { corner: [22.4, -4.0], front: 10.8, fx: [9.6, 14.6], hang: [[12, -3.8, 18.5], [20, -3.8, 18.5]], banner: 0, sky: false },
  chapel: { corner: null, front: 10.8, fx: [9.6, 14.6], hang: [[12.5, -4.4, 18.3]], banner: 17.6, sky: true },
};
const both = (f) => { f(-1); f(1); };

// each style: what hangs, what stands in the corners, what is on the floor in front, what moves. `k` is the kit, `r` the room.
const BANNER = { w: 4.2, h: 11.5 };
const banners = (k, r, o) => { if (r.banner) both((s) => P.banner(k, s * r.banner, 22.6, -15.3, { ...BANNER, ...o })); };
const hang = (k, r, o, y = 0) => both((s) => r.hang.forEach(([x, z, h]) => P.hangLamp(k, s * x, h + y, z, o)));
const corners = (k, r, f) => { if (r.corner) both((s) => f(s * r.corner[0], r.corner[1], s)); };
const front = (k, r, f, xs = r.fx) => both((s) => xs.forEach((x, i) => f(s * x, r.front, s, i)));

const STYLE = {
  classic(k, r) {
    front(k, r, (x) => P.vase(k, x, r.front, { flowers: ["#e0453f", "#f6f1e6", "#f2c64d", "#3d7fe0"] }), [9.6]);
    corners(k, r, (x, z) => P.vase(k, x, z, { h: 5, width: 2.6, col: "#d8c9a8", flowers: ["#f6f1e6", "#e0453f", "#f2c64d", "#e87a9a"] }));
    P.motes(k, [-9, 10, -9], [3.2, 2.6, 2.2], 16); P.motes(k, [9, 10, -9], [3.2, 2.6, 2.2], 16);
    P.sparrow(k);
  },
  wrought(k, r) {
    corners(k, r, (x, z) => P.candelabrum(k, x, z, { h: 14, arms: 2 }));
    both((s) => r.hang.forEach(([x, z, h]) => P.hangLamp(k, s * x, h, z, { kind: "ring", metal: "#2b2f38", hex: "#ffb347" })));
    front(k, r, (x) => P.candelabrum(k, x, r.front, { h: 4.5, arms: 1 }), [9.6, 14.6]);
  },
  brass(k, r) {
    hang(k, r, { kind: "bowl", metal: "#d4a63a", hex: "#ffd27a" });
    corners(k, r, (x, z) => { // a stand of sanctuary bells
      P.candelabrum(k, x, z, { h: 3.2, arms: 0, col: "#c49532", trim: "#f0cd68" });
      k.S(0.5, 8, 0.5, x - 1.0, 3, z, "#c49532"); k.S(0.5, 8, 0.5, x + 1.0, 3, z, "#c49532"); k.S(2.6, 0.5, 0.5, x, 10.6, z, "#f0cd68");
      for (const dx of [-0.9, 0, 0.9]) { k.S(0.2, 1, 0.2, x + dx, 9.6, z, "#8d6718"); k.S(0.9, 0.9, 0.9, x + dx, 8.2, z, "#f0cd68"); k.S(1.4, 0.4, 1.4, x + dx, 7.9, z, "#c49532"); }
    });
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#c49532", leaf: "#2f7a3c", flowers: ["#f6f1e6", "#f2c64d"], h: 2.6 }), [9.6, 14.6]);
    banners(k, r, { col: "#8d6718", trim: "#f0cd68", emblem: "cross", ecol: "#fff2b0" });
  },
  ruby(k, r) {
    P.rug(k, 0, 4.5, 4.6, 24, "#8a1f2c", "#e3b341");
    hang(k, r, { kind: "lampada", metal: "#e3b341", glass: "#d92638" });
    banners(k, r, { col: "#8a1f2c", trim: "#e3b341", emblem: "crown" });
    corners(k, r, (x, z) => P.candelabrum(k, x, z, { h: 10, arms: 1, col: "#4e171d", trim: "#e3b341" }));
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#4e171d", leaf: "#2f7a3c", flowers: ["#d92638", "#e3536a", "#f6f1e6"] }), [9.6, 14.6]);
  },
  marble(k, r) {
    corners(k, r, (x, z, s) => (r.corner[0] > 20 && !k.byz ? (s < 0 ? P.mary(k, x, z, { s: 1.1, base: 3.4 }) : P.angel(k, x, z, 1.1)) : P.iconStand(k, x, z, { frame: "#d4a63a", robe: "#3d6fc4" })));
    banners(k, r, { col: "#3d6fc4", trim: "#d4a63a", emblem: "lily", ecol: "#ffffff" });
    hang(k, r, { kind: "lantern", metal: "#e8e2d2", glass: "#dfeaff", hex: "#bcd4ff" });
    front(k, r, (x) => P.lilies(k, x, r.front, { h: 5, n: 4 }), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#e8e2d2", "#3d6fc4");
  },
  byzantine(k, r) {
    hang(k, r, { kind: "lampada", metal: "#e3b546", glass: "#d94a38" });
    both((s) => P.hangLamp(k, s * 5.6, 20.5, k.byz ? -3.8 : -5.2, { kind: "lampada", metal: "#e3b546", glass: "#d94a38", size: 0.8 }));
    corners(k, r, (x, z) => P.iconStand(k, x, z));
    banners(k, r, { col: "#8c1d28", trim: "#e3b546", emblem: "cross" });
    front(k, r, (x) => P.iconStand(k, x, r.front, { h: 3.4 }), [11.5]);
  },
  emerald(k, r) {
    corners(k, r, (x, z) => P.celtic(k, x, z, { h: 13 }));
    banners(k, r, { col: "#237a45", trim: "#d4a63a", emblem: "shamrock" });
    hang(k, r, { kind: "lantern", metal: "#2b3a2c", glass: "#7acb8a", hex: "#9affb0" });
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#6d4522", leaf: "#2f9a52", flowers: ["#3fc060", "#e8f5d8"], h: 2.2 }), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#237a45", "#d4a63a"); P.sparrow(k);
  },
  christmas(k, r) {
    corners(k, r, (x, z) => P.tree(k, x, z, k.byz ? { h: 10, wf: 0.45 } : { h: 17, wf: 0.7 }));
    front(k, r, (x, z, s) => P.crib(k, x, z, { s: 0.65 }), [14.6]);
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#c8a458", leaf: "#d62828", flowers: ["#d62828", "#e8453f", "#f2c64d"] }), [9.6]);
    banners(k, r, { col: "#a81c2c", trim: "#e8ba42", emblem: "star", ecol: "#fff2b0" });
    if (r.banner) { P.swag(k, -22.5, 22.5, -6, 22.5, -15.3, { sag: 2.2 }); P.swag(k, 6, 22.5, 22.5, 22.5, -15.3, { sag: 2.2 }); P.star(k, 0, 20, -14.9, { s: 1.4, hex: "#fff2b0" }); }
    both((s) => r.hang.forEach(([x, z, h]) => { P.star(k, s * x, h, z, { s: 1.1, hex: "#fff2b0" }); k.halo(s * x, h + 0.4, z + 0.5, 5, "#ffe9a0", { fl: 0.15 }); k.B(0.12, 24 - h, 0.12, s * x, h + 1.5, z, "#6a6a70"); }));
    P.falling(k, 10, [0, 0], [20, 4], [4, 20], ["#ffffff", "#e8f0ff"], { speed: 0.7, size: 0.35 });
  },
  pascha(k, r) {
    corners(k, r, (x, z) => P.lilies(k, x, z, { h: k.byz ? 9 : 13, n: 7 }));
    banners(k, r, { col: "#b81d2a", trim: "#f4d062", emblem: "cross", ecol: "#faf6ec" });
    hang(k, r, { kind: "lantern", metal: "#d4a63a", glass: "#fff6d8", hex: "#ffe9a0" });
    front(k, r, (x) => P.eggs(k, x, r.front), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#b81d2a", "#f6f1e6");
  },
  vigil(k, r) {
    hang(k, r, { kind: "lantern", metal: "#ccd6eb", glass: "#bcd0ff", hex: "#9ab8ff" });
    corners(k, r, (x, z) => P.candelabrum(k, x, z, { h: 13, arms: 2, col: "#ccd6eb", trim: "#e8f0ff" }));
    banners(k, r, { col: "#18254d", trim: "#ccd6eb", emblem: "star", ecol: "#ffd45c" });
    const sky = []; for (let i = 0; i < 34; i++) sky.push([k.R(-26, 26), k.R(25.5, 44), -19 - k.R(0, 6)]);
    if (r.sky) P.twinkles(k, sky);
    const roof = []; for (let i = 0; i < 14; i++) roof.push([k.R(-22, 22), k.R(19, 23.5), k.R(-12, -3)]);
    P.twinkles(k, roof, { size: 0.6 });
    // a moonbeam from the high wall to the floor behind the racks: faint, no light of its own
    const beam = new k.THREE.Mesh(k.box, new k.THREE.MeshBasicMaterial({ color: "#bcd0ff", transparent: true, opacity: 0.09, depthWrite: false }));
    beam.scale.set(3.4, 30, 5); beam.position.set(-3, 11, -9); beam.rotation.z = -0.35; k.group.add(beam);
    k.anims.push((t) => { beam.material.opacity = 0.075 + 0.025 * Math.sin(t * 0.6); });
  },
  // ── ten more ──
  advent(k, r) {
    corners(k, r, (x, z) => { // a floor stand with a wreath lying flat: three violet candles and a rose one
      const q = k.byz ? 0.85 : 1;
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.S(0.5, 4.8, 0.5, x + dx * 1.0 * q, 0, z + dz * 1.0 * q, "#5a4030");
      k.S(3.6 * q, 0.4, 3.6 * q, x, 4.8, z, "#7a5230");
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; k.S(0.9, 0.8, 0.9, x + Math.cos(a) * 1.65 * q, 5.2, z + Math.sin(a) * 1.65 * q, i % 2 ? "#2f7a3c" : "#1f5e2c"); }
      [["#6b3fa0", -1.2, 0], ["#6b3fa0", 0, -1.2], ["#e58fb3", 1.2, 0], ["#6b3fa0", 0, 1.2]].forEach(([c, dx, dz]) => { k.S(0.7, 3.2, 0.7, x + dx * q, 5.2, z + dz * q, c); k.flame(x + dx * q, 8.5, z + dz * q, { size: 0.8 }); });
      k.S(0.8, 0.8, 0.8, x, 5.6, z + 1.8 * q, "#d62828"); k.wall(x, z, 4 * q, 4 * q, "an Advent wreath");
    });
    banners(k, r, { col: "#6b3fa0", trim: "#e58fb3", emblem: "candle", ecol: "#fff2b0" });
    hang(k, r, { kind: "lantern", metal: "#4a2c70", glass: "#b894e8", hex: "#d8b4ff" });
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#6b3fa0", leaf: "#2f7a3c", flowers: ["#e58fb3", "#6b3fa0", "#f6f1e6"] }), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#6b3fa0", "#e58fb3");
  },
  candlemas(k, r) {
    corners(k, r, (x, z) => P.candelabrum(k, x, z, { h: 12, arms: 3, col: "#e8e2d2", trim: "#d4a63a" }));
    banners(k, r, { col: "#3d6fc4", trim: "#f1ede2", emblem: "candle", ecol: "#fff2b0" });
    hang(k, r, { kind: "bowl", metal: "#d4a63a", hex: "#ffd27a" });
    front(k, r, (x) => P.candleBasket(k, x, r.front), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#f1ede2", "#3d6fc4");
  },
  may(k, r) {
    const crown = ["#f4a6c0", "#ffffff", "#f6d44a", "#e87a9a"];
    corners(k, r, (x, z, s) => (k.byz ? P.iconStand(k, x, z, { frame: "#e87a9a", robe: "#3d6fc4" }) : s < 0 ? P.mary(k, x, z, { crown, s: 1.2, base: 3.2 }) : P.vase(k, x, z, { h: 6, width: 3.2, col: "#e8e2d2", flowers: ["#f4a6c0", "#ffffff", "#e87a9a", "#f6d44a"] })));
    banners(k, r, { col: "#3d6fc4", trim: "#f6f1e6", emblem: "rose", ecol: "#ffffff" });
    if (r.banner) { P.swag(k, -22.5, 22.5, -6, 22.5, -15.3, { sag: 2.2, col: "#4c9a55", dots: ["#f4a6c0", "#ffffff"] }); P.swag(k, 6, 22.5, 22.5, 22.5, -15.3, { sag: 2.2, col: "#4c9a55", dots: ["#f4a6c0", "#ffffff"] }); }
    hang(k, r, { kind: "lantern", metal: "#e8e2d2", glass: "#dfeaff", hex: "#bcd4ff" });
    front(k, r, (x) => P.vase(k, x, r.front, { col: "#c8a458", leaf: "#4c9a55", flowers: ["#f4a6c0", "#ffffff", "#e87a9a"], h: 1.6, width: 2.6 }), [9.6, 14.6]);
    P.falling(k, 12, [0, 0], [20, 4], [3, 20], ["#f4a6c0", "#ffffff", "#f6d44a"]); P.sparrow(k);
  },
  lent(k, r) {
    corners(k, r, (x, z) => (k.byz ? P.bareCross(k, x, z, { h: 9 }) : P.mary(k, x, z, { veil: "#6b3fa0", s: 1.3, base: 3.2 })));
    banners(k, r, { col: "#4b2c70", trim: "#9a8aa8", emblem: "cross", ecol: "#d8c8e8" });
    hang(k, r, { kind: "lampada", metal: "#6a5a7a", glass: "#8a5ac8", hex: "#c8a4ff" });
    front(k, r, (x) => P.lentBowl(k, x, r.front), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#4b2c70", "#9a8aa8");
  },
  palm(k, r) {
    corners(k, r, (x, z) => P.palm(k, x, z, { h: k.byz ? 9 : 13, fronds: 8, reach: k.byz ? 0.6 : 1 }));
    banners(k, r, { col: "#a81c2c", trim: "#d4a63a", emblem: "cross", ecol: "#fff2b0" });
    if (r.banner) { P.swag(k, -22.5, 22.5, -6, 22.5, -15.3, { sag: 2.2, col: "#3f9a48", dots: ["#5ab868"] }); P.swag(k, 6, 22.5, 22.5, 22.5, -15.3, { sag: 2.2, col: "#3f9a48", dots: ["#5ab868"] }); }
    hang(k, r, { kind: "lantern", metal: "#8a5a2a", glass: "#e8d890", hex: "#ffe9a0" });
    front(k, r, (x) => P.palm(k, x, r.front, { h: 4.5, fronds: 6, reach: 0.55 }), [9.6, 14.6]);
    P.sparrow(k);
  },
  corpus(k, r) {
    corners(k, r, (x, z) => { P.canopy(k, x, z, k.byz ? { w: 2.8, d: 3 } : {}); P.lilies(k, x, z, { h: 6, n: 4 }); });
    banners(k, r, { col: "#faf6ec", trim: "#d4a63a", emblem: "sun", ecol: "#e0a826" });
    hang(k, r, { kind: "lampada", metal: "#e3b546", glass: "#fff0c0", hex: "#ffe9a0" });
    both((s) => P.petalCarpet(k, s * 13.8, 11.4, 10.8, 6));
    P.falling(k, 12, [0, 0], [20, 4], [3, 20], ["#f6f1e6", "#e87a9a", "#f2c64d"]);
  },
  harvest(k, r) {
    corners(k, r, (x, z, s) => { P.sheaf(k, x, z, { h: 12 }); if (!k.byz) { P.pumpkin(k, x + s * 1.7, z + 1.4, 1); P.pumpkin(k, x, z + 2.4, 0.7, "#d86a1a"); } });
    banners(k, r, { col: "#9a472a", trim: "#e8c85a", emblem: "wheat" });
    if (r.banner) { P.swag(k, -22.5, 22.5, -6, 22.5, -15.3, { sag: 2.2, col: "#b8782a", dots: ["#e8832a", "#e8c85a", "#8a2a1a"] }); P.swag(k, 6, 22.5, 22.5, 22.5, -15.3, { sag: 2.2, col: "#b8782a", dots: ["#e8832a", "#e8c85a", "#8a2a1a"] }); }
    hang(k, r, { kind: "bowl", metal: "#8a5a2a", hex: "#ffc470" });
    front(k, r, (x, z, s, i) => (i ? P.pumpkin(k, x, r.front, 1.1) : P.bread(k, x, r.front)));
    P.falling(k, 12, [0, 0], [20, 4], [3, 20], ["#e8832a", "#c8262f", "#e8c85a"], { size: 0.45 }); P.sparrow(k);
  },
  lourdes(k, r) {
    corners(k, r, (x, z, s) => P.grotto(k, x, z, { niche: s < 0, s: k.byz ? 0.6 : 0.85, flip: -s, water: s > 0 && !k.byz }));
    banners(k, r, { col: "#3d6fc4", trim: "#f6f1e6", emblem: "fleur", ecol: "#ffffff" });
    hang(k, r, { kind: "lantern", metal: "#e8e2d2", glass: "#c8e0ff", hex: "#bcd8ff" });
    front(k, r, (x) => P.lilies(k, x, r.front, { h: 4.5, n: 4, pot: "#8a8d88" }), [9.6, 14.6]);
    P.rug(k, 0, 4.5, 4.6, 24, "#dfeaff", "#3d6fc4");
  },
  souls(k, r) {
    corners(k, r, (x, z) => P.candelabrum(k, x, z, { h: 14, arms: 2, col: "#26232b", trim: "#d4a63a" }));
    banners(k, r, { col: "#26232b", trim: "#d4a63a", emblem: "cross", ecol: "#d4a63a" });
    hang(k, r, { kind: "lantern", metal: "#2b2b30", glass: "#ffd890", hex: "#ffcf86", size: 0.8 });
    front(k, r, (x, z, s, i) => P.mums(k, x, r.front, i ? ["#e8b948", "#b8782a", "#f4efe4"] : ["#f4efe4", "#e8b948"]));
    P.rug(k, 0, 4.5, 4.6, 24, "#26232b", "#d4a63a");
  },
  rosary(k, r) {
    if (r.banner) both((s) => P.rosaryHang(k, s * 3.8, s * 22.5, 22.8, -15.3));
    banners(k, r, { col: "#a81c2c", trim: "#f6f1e6", emblem: "rose", ecol: "#ffffff", h: 8.5 });
    corners(k, r, (x, z, s) => { P.roseBush(k, x, z, { w: 4.2, h: 4 }); for (const dx of [-1.9, 1.9]) k.S(0.4, 9, 0.4, x + dx, 0, z - 0.2, "#fdf7ee"); k.S(4.6, 0.5, 0.5, x, 9, z - 0.2, "#fdf7ee"); for (let i = 0; i < 6; i++) k.S(0.7, 0.7, 0.7, x - 2 + i * 0.8, 9.3 + (i % 2) * 0.3, z + 0.2, i % 2 ? "#d83b5c" : "#f4c6cf"); });
    hang(k, r, { kind: "lantern", metal: "#8a5a2a", glass: "#ffc8d4", hex: "#ffb4c4" });
    front(k, r, (x) => P.roseBush(k, x, r.front, { w: 3.2, h: 2.4 }), [9.6, 14.6]);
    P.falling(k, 12, [0, 0], [20, 4], [3, 20], ["#d83b5c", "#f4a6c0", "#f4c6cf"]);
  },
};

/** Dress the church for a rack style: `{ walls, update(time, dt), boxes(), group }`. */
export function buildDecor(THREE, scene, { style = "classic", rite = "roman", chapel = false, dark = false, track = false } = {}) {
  const group = new THREE.Group(); scene.add(group);
  const id = DECOR_STYLES.includes(style) ? style : "classic";
  const r = ROOM[chapel ? "chapel" : rite === "byzantine" ? "byzantine" : "roman"];
  const k = makeKit({ THREE, group, id, rite, chapel, dark, track });
  STYLE[id](k, r);
  k.finish();
  return { id, group, walls: k.walls, update: k.update, boxes: k.boxes, blocks: k.seen, anims: k.anims.length };
}
