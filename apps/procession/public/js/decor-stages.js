// The look of each road (Procession!): a stage used to be a sky color; now each one has its own ground, its own roadside and
// something over the road. On a phone the road fills the whole width, so what shows is (1) the road itself, (2) the verge right
// beside the tarmac (x 30.3 to 32.4), (3) what hangs over the road, and (4) far up the road, what stands behind the lamps.
// Each builder draws ONE tile of the road, TILE_LEN long (z 0..48, kept 1 away from both ends); decor.js lays tiles end to end
// and scrolls them with the road. `T`: { idx (which tile), night }. Rules are in decor-props.js and kept by test/decor.test.js:
// the tarmac only gets flat patches, the lamps' strip stays empty, overhead things stay 16 or more up.
import { ROAD_X, VERGE_X, BEHIND_X, OVERHEAD_Y, onlooker, house, houseRow, inStreetZ, tree, bunting, lantern, star, boat, flagPole, flowerBox, pole, CLOTH } from "./decor-props.js";
import { STREET_HALF, streetSides } from "./streets.js";
import { riverTown } from "./decor-river.js";

export const TILE_LEN = 48;
export const STAGE_DECOR_IDS = ["town", "market", "river", "night", "endless"];
const SIDES = [-1, 1]; // -1 the left of the road (it looks toward +x), 1 the right

/** Pavers on the tarmac: rows of flat stones, every other row shifted. Flat, so no hazard can hide behind one. */
function pavers(k, { colors, w = 4.4, d = 2.4, gap = 0.25, xs = 29, skip = [] } = {}) {
  const cols = Math.floor((xs * 2) / w);
  for (let r = 0, z = 1; z < TILE_LEN - d; r++, z += d + gap) {
    for (let c = 0; c < cols + 1; c++) {
      const x0 = -xs + c * w + (r % 2 ? w / 2 : 0) + w / 2;
      if (x0 - w / 2 < -xs - 0.01 || x0 + w / 2 > xs + 0.01) continue;
      if (skip.some((s) => Math.abs(x0 - s) < w / 2 + 0.8)) continue; // leave the lane dashes alone
      k.F(w - gap, d, x0, z + d / 2, colors[(r * 3 + c * 7) % colors.length], 0.185);
    }
  }
}
/** A white line down each edge of the tarmac (flat) and, if `zebra`, a crossing. */
function edgeLines(k, hex = "#f4efe2", { zebra = null } = {}) {
  for (const s of SIDES) k.F(0.5, TILE_LEN, s * 29, TILE_LEN / 2, hex, 0.19);
  if (zebra != null) for (let x = -27; x <= 27; x += 6) k.F(3.2, 6, x, zebra, hex, 0.19);
}
/** The curb along the verge (a stone step 0.6 high, outside the tarmac). */
const curb = (k, hex = "#d8cfb9") => { for (const s of SIDES) k.S(0.7, 0.6, TILE_LEN, s * 30.6, 0, TILE_LEN / 2, hex); };
/** A garland arch over the road: two posts on the verge and a beam 19 up. */
function arch(k, z, { stone = "#efe6d2", garland = "#3d8742", blooms = ["#e8527a", "#ffd24c", "#ffffff"], plaque = "#f0c246" } = {}) {
  for (const s of SIDES) { k.S(1.4, 19.4, 1.4, s * VERGE_X, 0, z, stone); k.S(2.0, 1.0, 2.0, s * VERGE_X, 0, z, stone); }
  k.S(63, 0.5, 0.8, 0, 19.6, z, stone);
  k.S(60, 0.45, 0.5, 0, 19.1, z, garland);
  for (let x = -29; x <= 29; x += 3) { k.S(0.7, 0.7, 0.7, x, 18.4, z, blooms[Math.abs(x) % blooms.length]); k.S(0.5, 0.4, 0.5, x + 1.4, 18.6, z, garland); }
  k.S(0.7, 2.6, 0.6, 0, 20.6, z, plaque); k.S(2.0, 0.7, 0.6, 0, 21.5, z, plaque);
}

const BUILDERS = {
  // ── Parish Town: cobbles, flowers and hedges beside the road, houses behind, a garland arch overhead ──
  town(k, T) {
    pavers(k, { colors: T.night ? ["#4a5368", "#444d61"] : ["#5d6677", "#566070", "#636c7c"], skip: [-10, 10] });
    edgeLines(k, "#f4efe2", { zebra: T.idx % 3 === 0 ? 40 : null }); curb(k);
    for (const s of SIDES) {
      const face = -s;
      for (let z = 4; z < TILE_LEN - 3; z += 6) {
        if (inStreetZ(k, s, z, 2.6)) continue; // (a side street there)
        if (k.rnd() < 0.18) { onlooker(k, s * VERGE_X, z, { face, wave: k.rnd() < 0.5 }); continue; }
        k.S(1.4, 1.9, 5.0, s * VERGE_X, 0, z, k.pick(["#3d8742", "#4c9c50", "#3a7a3e"]));
        for (let i = 0; i < 4; i++) k.S(0.6, 0.6, 0.6, s * VERGE_X - face * 0.55, 1.5 + (i % 2) * 0.5, z - 1.9 + i * 1.3, k.pick(["#e8527a", "#ffd24c", "#ffffff", "#c06ad8"]));
      }
      houseRow(k, s, [[8, 12], [24, 14], [40, 11]], (z, h, i, town) => {
        const wall = k.pick(["#f0e6d2", "#f2d9c0", "#d9e6f0", "#f0e0e6", "#e8e8c8"]), d = 11 + (i % 2) * 2;
        if (!town && i === 1 && k.rnd() < 0.5) { tree(k, s * (BEHIND_X + 3), z, { h: 12 }); tree(k, s * (BEHIND_X + 5), z + 8, { h: 9 }); return; }
        house(k, s * (BEHIND_X + 5.5), z, { face, w: 11, d, h, wall, roof: k.pick(["#b5433b", "#a0522d", "#6b4a8a", "#3f6f8f"]), lit: T.night, boxes: true });
      });
    }
    if (T.idx % 3 === 0) arch(k, 26);
    else for (const s of SIDES) { lantern(k, s * 29, 21, 12, "#ffd070", { size: 1.3, cord: 2 }); lantern(k, s * 29, 21, 36, "#ffd070", { size: 1.3, cord: 2 }); }
  },

  // ── Market Day: warm bricks, crates and baskets, striped stalls, bunting across the road ──
  market(k, T) {
    pavers(k, { colors: ["#b99a72", "#c4a57c", "#ad8c66", "#bf9f78"], w: 5, d: 2.8, gap: 0.3, skip: [-10, 10] });
    for (let i = 0; i < 14; i++) k.F(k.R(1, 1.8), k.R(0.5, 1.2), k.R(-27, 27), k.R(2, 46), k.pick(["#e8c860", "#d9b550"]), 0.2); // straw
    edgeLines(k, "#e8d9b0"); curb(k, "#c9a77c");
    const awn = [["#d9403a", "#f4efe2"], ["#2ba6a4", "#f4efe2"], ["#e0a52a", "#f4efe2"], ["#7b5ca8", "#f4efe2"]];
    for (const s of SIDES) {
      const face = -s;
      for (let z = 4; z < TILE_LEN - 3; z += 5.5) {
        if (inStreetZ(k, s, z, 1.3)) continue;
        const r = k.rnd();
        if (r < 0.3) { // a crate stack with fruit
          k.S(2.0, 1.4, 2.4, s * VERGE_X, 0, z, "#a8703b"); k.S(1.7, 0.5, 2.1, s * VERGE_X, 1.4, z, k.pick(["#e03c45", "#f0a02c", "#7fbf4a", "#f5d84a"]));
          if (r < 0.15) { k.S(1.8, 1.2, 2.2, s * VERGE_X, 1.9, z, "#b98048"); k.S(1.5, 0.4, 1.9, s * VERGE_X, 3.1, z, "#e03c45"); }
        } else if (r < 0.5) { // a barrel
          k.S(1.9, 2.6, 1.9, s * VERGE_X, 0, z, "#8a5a2c"); k.S(2.0, 0.3, 2.0, s * VERGE_X, 0.7, z, "#4a4a52"); k.S(2.0, 0.3, 2.0, s * VERGE_X, 1.8, z, "#4a4a52");
        } else if (r < 0.7) onlooker(k, s * VERGE_X, z, { face, wave: k.rnd() < 0.4 });
        else { k.S(1.9, 1.1, 1.9, s * VERGE_X, 0, z, "#c9a05a"); k.S(1.5, 0.5, 1.5, s * VERGE_X, 1.1, z, k.pick(["#e8c860", "#8bc34a", "#e57a2a"])); }
      }
      for (let z = 8; z < TILE_LEN - 4; z += 14) { // stalls with awnings, backs to the field, fronts to the road
        const [c1, c2] = awn[Math.floor(k.rnd() * awn.length)], sx = s * (BEHIND_X + 3.2);
        if (inStreetZ(k, s, z, 4.8)) continue;
        k.S(5, 3.4, 9, sx + s * 1.4, 0, z, "#8a5a2c"); k.S(5.4, 0.4, 9.4, sx + s * 1.4, 3.4, z, "#c9a05a"); // counter
        for (const zz of [-4.2, 4.2]) k.S(0.5, 9, 0.5, sx - s * 1.4 * -1 + face * 2.2, 0, z + zz, "#6b4a2a");
        for (let i = 0; i < 9; i++) for (let st = 0; st < 3; st++) k.S(0.9 + st * 0.0, 0.5, 1.0, sx + face * (2.4 - st * 1.6), 9 - st * 0.9, z - 4.5 + i, i % 2 ? c1 : c2);
        for (let i = 0; i < 5; i++) k.S(1.1, 0.9, 1.1, sx + face * 1.4 - s * 0.8, 3.8, z - 3.4 + i * 1.7, k.pick(["#e03c45", "#f0a02c", "#7fbf4a", "#f5d84a"]));
        k.S(0.5, 3.6, 8.6, sx + s * 5.2, 0, z, "#a8805a");
      }
      if (inStreetZ(k, s, 14, 7.5) || inStreetZ(k, s, 38, 7.5)) house(k, s * (BEHIND_X + 13), 24, { face, w: 12, d: 14, h: 16, wall: "#f0d9b0", roof: "#a0522d", lit: T.night, room: 33 });
      else {
        house(k, s * (BEHIND_X + 13), 14, { face, w: 12, d: 14, h: 16, wall: "#f0d9b0", roof: "#a0522d", lit: T.night });
        house(k, s * (BEHIND_X + 13), 38, { face, w: 12, d: 12, h: 13, wall: "#e8c8b0", roof: "#6b4a8a", lit: T.night });
      }
    }
    const cols = ["#e03c45", "#ffd166", "#2ba6a4", "#fff5db", "#e06d24", "#7b5ca8"];
    for (const z of [26]) {
      for (const s of SIDES) { k.S(0.5, 20, 0.5, s * VERGE_X, 0, z, "#7a4d24"); k.S(0.9, 0.9, 0.9, s * VERGE_X, 20, z, "#ffd166"); }
      bunting(k, -VERGE_X, VERGE_X, 19.6, z, cols, { sag: 1.4 });
    }
  },

  // ── River Crossing: a river town (decor-river.js): the river on the left with its far bank, the town on the right ──
  river(k, T) { riverTown(k, T, { pavers, edgeLines }); },

  // ── Candlelight Vigil: night, candles at the edge, lit windows, lanterns across, stars far up the road ──
  night(k, T) {
    pavers(k, { colors: ["#434c60", "#3d4558", "#485168"], w: 4.4, d: 2.4, skip: [-10, 10] });
    for (const x of [-20, 0, 20]) { k.F(11, 7, x, 24, "#414b63", 0.185); k.F(7, 11, x, 24, "#414b63", 0.185); k.F(8, 8, x, 24, "#47526b", 0.19); } // soft light pools under the lantern string
    edgeLines(k, "#9aa6c8"); curb(k, "#6c7488");
    for (const s of SIDES) {
      const face = -s;
      for (let z = 3; z < TILE_LEN - 2; z += 3.4) { // candles in glass jars along the edge
        if (inStreetZ(k, s, z, 1.3)) continue;
        k.S(0.9, 0.9, 0.9, s * 31.2, 0, z, "#cfd8f0"); k.L(0.45, 0.9, 0.45, s * 31.2, 0.9, z, "#ffd070");
        if (k.rnd() < 0.35) k.F(2.4, 2.4, s * 31.2, z, "#8a7a52", 0.07);
      }
      for (let z = 6; z < TILE_LEN - 4; z += 11) if (!inStreetZ(k, s, z, 2.2)) onlooker(k, s * VERGE_X, z + k.R(-1, 1), { face, shirt: k.pick(["#2c2863", "#4f3a8c", "#223a5a"]), hair: k.pick(["#1d1612", "#3b2818"]) });
      houseRow(k, s, [[8, 13], [24, 11], [40, 14]], (z, h) => house(k, s * (BEHIND_X + 5.5), z, { face, w: 11, d: 12, h, wall: "#2e3752", roof: "#1b2240", lit: true, glass: "#ffd070", boxes: false }));
    }
    for (const x of [-24, -16, -8, 0, 8, 16, 24]) lantern(k, x, 23.2 - 1.2 * (1 - (x / 31) ** 2), 24, k.pick(["#ffd070", "#ffb85c", "#ffe9a0"]), { size: 1.6, cord: 1.6 });
    for (const s of SIDES) k.S(0.4, 23.4, 0.4, s * VERGE_X, 0, 24, "#5a4a3a");
    k.S(62, 0.22, 0.22, 0, 23.2, 24, "#8a7a5a");
  },

  // ── Feast Procession: crowds at the curb, flags on tall staffs, streamers across ──
  endless(k, T) {
    pavers(k, { colors: ["#5d6677", "#66708a", "#5a6d88"], w: 4.4, d: 2.4, skip: [-10, 10] });
    edgeLines(k, "#f4efe2");
    for (const s of SIDES) { for (let z = 0; z < TILE_LEN; z += 3) k.S(0.7, 0.6, 3, s * 30.6, 0, z + 1.5, (z / 3) % 2 ? "#d9403a" : "#f4efe2"); } // red and white curb
    const flagCols = ["#d9403a", "#f0c246", "#2e6fb5", "#3b9a5a", "#ffffff"];
    for (const s of SIDES) {
      const face = -s;
      for (let z = 2; z < TILE_LEN - 1; z += 2.7) if (!inStreetZ(k, s, z, 1.6)) onlooker(k, s * VERGE_X, z + k.R(-0.4, 0.4), { face, wave: k.rnd() < 0.25, h: k.pick([0.9, 0.9, 0.75, 1]) });
      for (const z of [8, 20, 32, 44].map((z) => (inStreetZ(k, s, z, 0.6) ? (z < 24 ? z + 5 : z - 5) : z))) flagPole(k, s * 32.0, z, 22 + (z % 3), k.pick(flagCols), "#f0c246", { w: 4.2, ch: 2.6, dir: -face });
      houseRow(k, s, [[8, 12], [24, 14], [40, 11]], (z, h, i, town) => {
        house(k, s * (BEHIND_X + 5.5), z, { face, w: 11, d: 12, h, wall: k.pick(["#f0e6d2", "#f2d9c0", "#f0e0e6"]), roof: k.pick(["#b5433b", "#a0522d", "#6b4a8a"]), lit: T.night });
        if (!town) k.S(0.3, 8, 3.4, s * (BEHIND_X - 0.1), h - 9.2, z + (i - 1) * 2.6, k.pick(["#d9403a", "#f0c246", "#2e6fb5"])); // a cloth hung down the wall (his town houses keep their own fronts)
      });
    }
    for (const z of [38]) { // streamers across
      for (let i = 0; i < 6; i++) { const x0 = -30 + i * 10.4; bunting(k, x0, x0 + 10.4, 20 - 0.2 * (i % 2), z, [flagCols[i % 5], flagCols[(i + 2) % 5]], { sag: 1.0, step: 1.7 }); }
    }
  },
};

/** Build one tile of a stage's road into the kit. */
export function buildStageTile(k, stageId, T, edge = k) {
  const f = BUILDERS[stageId] ?? BUILDERS.town;
  f(k, T);
  sideStreets(edge, T);
  townEdge(edge, stageId, T);
}

/** What lies past the houses (his note, Dec 23: "The outer edges of the town just turn into nothing, we should have something
 * there, since there's side streets now, it can be lower detail"): a back row of plain houses between the side streets, trees,
 * a back lane the side streets run into, then fields with hedges and hills far off. Few blocks: the haze softens it all. */
export const EDGE = { from: 66, riverFrom: 78, lane: [112, 122], fields: [124, 176], hills: 182 };
const EDGE_LOOK = {
  town: { walls: ["#efe4cf", "#e8d2b8", "#dfe6ea", "#ecdcdf"], roofs: ["#b5433b", "#a0522d", "#6b4a8a", "#3f6f8f"], field: ["#7fb85a", "#8cc265", "#74ad52"], hill: ["#5c9c47", "#4f8f3e", "#69a852"] },
  market: { walls: ["#f0d9b0", "#e8c8b0", "#f2e2c0"], roofs: ["#a0522d", "#8a4a2a", "#b5433b"], field: ["#d9c26a", "#c9b15a", "#8cc265"], hill: ["#7aa84e", "#6b9a44", "#8ab45a"] },
  river: { walls: ["#f0e6d2", "#f2d9c0", "#e6eef4", "#e8d4b8"], roofs: ["#b5433b", "#3f6f8f", "#8a5a3a"], field: ["#7fb85a", "#74ad52"], hill: ["#5c9c47", "#69a852"] },
  night: { walls: ["#2e3752", "#2a3249", "#333c58"], roofs: ["#1b2240", "#20284a"], field: ["#2d4a3a", "#30503e"], hill: ["#22382c", "#263f31"] },
  endless: { walls: ["#f0e6d2", "#f2d9c0", "#f0e0e6"], roofs: ["#b5433b", "#a0522d", "#6b4a8a"], field: ["#7fb85a", "#8cc265"], hill: ["#5c9c47", "#4f8f3e"] },
};
function townEdge(k, stageId, T) {
  for (const s of streetSides(stageId)) {
    const st = (k.streets ?? []).filter((t) => t.side === s);
    const lo = st.some((t) => t.z0 < 1) ? STREET_HALF + 0.6 : 0.6, hi = st.some((t) => t.z1 > TILE_LEN - 1) ? TILE_LEN - STREET_HALF - 0.6 : TILE_LEN - 0.6;
    const taken = stageId === "river" && T.idx % 5 === 0 ? [[19.4, 30.6]] : []; // (River Crossing's canal runs out under the town there)
    edgeStrip(k, stageId, s, 0, TILE_LEN, { lo, hi, taken, lit: !!T.night, x0: stageId === "river" ? EDGE.riverFrom : EDGE.from });
  }
}
/** One side's edge of town (townEdge), along z from z0 to z1: houses and trees between lo and hi (and out of `taken`), the back
 * lane, the fields and the hills along all of it. Also used round his church at the end (road.js). */
export function edgeStrip(k, stageId, s, z0, z1, { lo = z0 + 0.6, hi = z1 - 0.6, taken = [], lit = false, x0 = EDGE.from } = {}) {
  const L = EDGE_LOOK[stageId] ?? EDGE_LOOK.town; lit = lit || stageId === "night";
  const tar = lit ? "#3b4559" : "#4e5766", len = z1 - z0, mid = (z0 + z1) / 2;
  const free = (a, b) => a >= lo && b <= hi && !taken.some(([p, q]) => b > p && a < q);
  // the back row: plain houses, their fronts to the road, a door and two windows (lit at night)
  for (let z = lo + 0.4; z < hi - 9; ) {
    const d = k.R(9, 14), w = k.R(9, 12), h = k.R(8, 12), zc = z + d / 2, x = s * (x0 + w / 2 + k.R(0, 3));
    if (free(z, z + d)) {
      const face = -s, fx = x + face * w / 2;
      k.S(w, h, d, x, 0, zc, k.pick(L.walls));
      const roof = k.pick(L.roofs);
      k.S(w + 1.0, 1.2, d + 1.0, x, h, zc, roof); k.S(w * 0.6, 1.2, d + 1.0, x, h + 1.2, zc, roof);
      k.S(0.4, 3.6, 2.2, fx + face * 0.15, 0, zc, "#6b3f24");
      for (const wz of [-d * 0.3, d * 0.3]) (lit ? k.L : k.S)(0.4, 2.0, 2.0, fx + face * 0.15, h * 0.55, zc + wz, lit ? "#ffd070" : "#bfe3ff");
    }
    z += d + k.R(2.5, 6);
  }
  // trees behind them
  for (let z = lo + 2; z < hi - 2; z += k.R(7, 11)) if (free(z - 2, z + 2)) {
    const x = s * k.R(x0 + 18, x0 + 30), h = k.R(8, 12);
    k.S(1.4, h * 0.45, 1.4, x, 0, z, lit ? "#3a2a1c" : "#6b4426"); k.S(h * 0.6, h * 0.45, h * 0.6, x, h * 0.4, z, lit ? "#1f3a2a" : k.pick(["#3d8742", "#4c9c50", "#3a7a3e"]));
  }
  // the back lane the side streets run into, then fields with a hedge between, then hills
  const [l0, l1] = EDGE.lane, [f0, f1] = EDGE.fields;
  let from = z0; for (const [a, b] of [...taken, [z1, z1]]) { if (a - from > 0.2) k.street(l1 - l0, a - from, s * (l0 + l1) / 2, (a + from) / 2, tar); from = b; }
  k.S(f1 - f0, 0.05, len, s * (f0 + f1) / 2, 0.02, mid, k.pick(L.field));
  for (let z = z0 + 4; z < z1; z += 8) k.S(f1 - f0 - 2, 0.06, 3.6, s * (f0 + f1) / 2, 0.06, z, k.pick(L.field)); // furrows
  k.S(1.6, 1.8, len, s * (f0 + 0.8), 0, mid, lit ? "#1f3a2a" : "#3d7a3e"); // the hedge along the lane
  k.S(1.4, 1.6, len, s * ((f0 + f1) / 2), 0, mid, lit ? "#1f3a2a" : "#4c8a44"); // and between two fields
  for (let z = z0; z < z1 - 1; z += 48) {
    const n = Math.min(48, z1 - z), hh = k.R(10, 18);
    k.S(60, hh, n, s * (EDGE.hills + 30), 0, z + n / 2, k.pick(L.hill));
    k.S(40, hh * 0.6, n * 0.8, s * (EDGE.hills + 30 + k.R(-6, 6)), hh, z + n / 2 + k.R(-n * 0.08, n * 0.08), k.pick(L.hill));
  }
}

/** The side streets (streets.js) off the road at this tile's ends: tarmac out past the houses, a white line down each edge, a
 * dashed line down the middle, and a curb along each side once it is past the lamps. */
function sideStreets(k, T) {
  const tar = T.night ? "#3b4559" : "#4e5766", line = T.night ? "#9aa6c8" : "#f4efe2", far = 113; // (into the back lane: townEdge)
  for (const st of k.streets ?? []) {
    const start = st.z0 < 1, inner = start ? STREET_HALF : TILE_LEN - STREET_HALF, mid = start ? STREET_HALF / 2 : TILE_LEN - STREET_HALF / 2;
    const x0 = ROAD_X; // (from the tarmac's edge out)
    k.street(far - x0, STREET_HALF, st.side * (x0 + (far - x0) / 2), mid, tar);
    k.street(far - x0 - 1, 0.4, st.side * (x0 + 0.5 + (far - x0 - 1) / 2), inner + (start ? -0.6 : 0.6), line, 0.2);
    for (let x = x0 + 2; x < far - 2; x += 5) k.street(2.6, 0.35, st.side * (x + 1.3), start ? 0.3 : TILE_LEN - 0.3, line, 0.2);
    k.S(far - 36.4, 0.6, 0.7, st.side * (36.4 + (far - 36.4) / 2), 0, inner + (start ? 0.35 : -0.35), "#d8cfb9");
  }
}

/** Stars far up the road for the vigil (they don't scroll; self-lit through the haze). */
export function buildSky(k, stageId) {
  if (stageId !== "night") return;
  for (let i = 0; i < 46; i++) { const s = k.R(0.8, 1.6); k.N(s, s, 0.5, k.R(-62, 62), k.R(10, 52), k.R(-175, -140), i % 4 ? "#fff7d0" : "#cfe0ff"); }
}
