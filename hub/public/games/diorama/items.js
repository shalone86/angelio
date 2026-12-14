// Small props to carry in the diorama (pure, no DOM): candles, a basket, flowers, bread, a processional cross, a censer
// and a ripidion. Made here from voxels, in MagicaVoxel's directions (x right, y back, z up; the front is y = 0), so the
// game draws them and the Studio's Drawings page hands them out as .vox files. His upload with the same slug wins.

const GOLD = "#e3b341", GOLD_DARK = "#c89b2c", WAX = "#efd27a", FLAME = "#ffb020", FLAME_TIP = "#fff0a0";

function build(size, paint) {
  const at = new Map();
  const put = (x, y, z, c) => {
    if (x < 0 || y < 0 || z < 0 || x >= size[0] || y >= size[1] || z >= size[2]) return;
    at.set(`${x},${y},${z}`, [x, y, z, c]);
  };
  paint(put);
  return { size, voxels: [...at.values()] };
}

const SCULPTS = {
  // A thin beeswax taper with a white paper drip guard and a flame
  taper: () => build([3, 3, 12], (put) => {
    for (let z = 0; z < 9; z++) put(1, 1, z, z % 4 === 3 ? "#e6c35c" : WAX);
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) put(x, y, 2, "#f4efe2");
    put(1, 1, 9, "#3a2a1a");
    put(1, 1, 10, FLAME);
    put(1, 1, 11, FLAME_TIP);
  }),
  // A red glass votive with a flame
  votive: () => build([3, 3, 5], (put) => {
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) put(x, y, z, (x + y + z) % 2 ? "#c8323a" : "#d9435a");
    put(1, 1, 3, FLAME);
    put(1, 1, 4, FLAME_TIP);
  }),
  // A wicker harvest basket with apples and a handle
  basket: () => build([5, 4, 6], (put) => {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 3; z++) put(x, y, z, (x + z) % 2 ? "#a8763e" : "#8a5a2e");
    for (const [x, y, c] of [[1, 1, "#c8323a"], [2, 2, "#6fa83a"], [3, 1, "#c8323a"], [2, 1, "#e3b341"], [3, 2, "#c8323a"]]) put(x, y, 3, c);
    for (let z = 3; z < 5; z++) { put(0, 2, z, "#8a5a2e"); put(4, 2, z, "#8a5a2e"); }
    for (let x = 0; x < 5; x++) put(x, 2, 5, "#8a5a2e");
  }),
  // A bunch of flowers in paper
  bouquet: () => build([3, 3, 7], (put) => {
    for (let z = 0; z < 4; z++) put(1, 1, z, "#3f8a3a");
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 1; z < 4; z++) if (x !== 1 || y !== 1) put(x, y, z, "#f7e7c4");
    const blooms = ["#e0569a", "#ffd23c", "#f4f4f4", "#8a5cc8", "#e0569a", "#f4f4f4", "#ffd23c", "#8a5cc8", "#e0569a"];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) put(x, y, 4 + ((x + y) % 2), blooms[x * 3 + y]);
    put(1, 1, 6, "#ffd23c");
  }),
  // A golden loaf of bread
  bread: () => build([5, 3, 3], (put) => {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) put(x, y, z, "#c98a3e");
    for (let x = 1; x < 4; x++) put(x, 1, 2, "#a8692f");
    for (const x of [1, 3]) put(x, 0, 1, "#e6b46a");
  }),
  // A tall processional cross on a pole
  cross: () => build([5, 1, 19], (put) => {
    for (let z = 0; z < 14; z++) put(2, 0, z, z === 12 ? GOLD : GOLD_DARK);
    for (let z = 14; z < 19; z++) put(2, 0, z, GOLD);
    for (let x = 0; x < 5; x++) put(x, 0, 16, GOLD);
    put(2, 0, 16, "#c8262f");
  }),
  // A golden censer on its chain, with a smoke spot (#ccffff, the same marker as the Eastern priest's censer)
  censer: () => build([3, 3, 12], (put) => {
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { put(x, y, 0, GOLD_DARK); put(x, y, 1, GOLD); put(x, y, 2, (x + y) % 2 ? GOLD : GOLD_DARK); }
    put(1, 1, 3, GOLD);
    put(0, 1, 3, "#ccffff");
    for (let z = 4; z < 11; z++) put(1, 1, z, "#c9c2b0");
    put(0, 1, 11, "#c9c2b0"); put(1, 1, 11, "#c9c2b0"); put(2, 1, 11, "#c9c2b0");
  }),
  // A Byzantine ripidion: a round golden fan with a seraph on a pole
  ripidion: () => build([5, 1, 18], (put) => {
    for (let z = 0; z < 13; z++) put(2, 0, z, GOLD_DARK);
    for (let x = 0; x < 5; x++) for (let z = 13; z < 18; z++) {
      const corner = (x === 0 || x === 4) && (z === 13 || z === 17);
      if (!corner) put(x, 0, z, (x + z) % 2 ? GOLD : "#f0cf6a");
    }
    put(2, 0, 15, "#f6d7b8");
    put(1, 0, 15, "#c8262f"); put(3, 0, 15, "#c8262f"); put(2, 0, 14, "#c8262f"); put(2, 0, 16, "#c8262f");
  }),
  // ── Decorations for the backdrops (spots.js) ──
  // A round evergreen wreath with berries and a red bow
  wreath: () => build([9, 2, 10], (put) => {
    for (let x = 0; x < 9; x++) for (let z = 0; z < 9; z++) {
      const r = Math.hypot(x - 4, z - 4);
      if (r > 4.4 || r < 2.1) continue;
      const berry = (x * 5 + z * 3) % 11 === 0;
      put(x, 0, z + 1, berry ? "#d8323c" : (x + z) % 2 ? "#2f7a3d" : "#3c9150");
      put(x, 1, z + 1, "#26642f");
    }
    for (const [x, z] of [[2, 2], [3, 2], [5, 2], [6, 2], [2, 1], [6, 1], [3, 0], [5, 0], [4, 1]]) put(x, 0, z, "#c8262f");
    put(4, 0, 2, "#ff5a65");
  }),
  // A feast-day banner on a gold rod: white and gold with a red cross
  banner: () => build([7, 1, 11], (put) => {
    for (let x = 0; x < 7; x++) put(x, 0, 10, GOLD);
    for (let x = 1; x < 6; x++) for (let z = 0; z < 10; z++) {
      if (z < 2 && (z === 0 ? x % 2 === 0 : false)) continue; // a notched hem
      put(x, 0, z, x === 1 || x === 5 || z === 1 ? "#f0cf6a" : "#fbf4e4");
    }
    for (let z = 3; z < 9; z++) put(3, 0, z, "#c8262f");
    put(2, 0, 7, "#c8262f"); put(4, 0, 7, "#c8262f");
  }),
  // A lantern hanging from an iron hook
  "hanging-lantern": () => build([5, 5, 9], (put) => {
    const IRON = "#3a3f4b";
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) { put(x, y, 0, IRON); if (x && x < 4 && y && y < 4) put(x, y, 6, IRON); put(x, y, 5, IRON); }
    for (let z = 1; z < 5; z++) for (let x = 1; x < 4; x++) for (let y = 1; y < 4; y++) put(x, y, z, z === 2 || z === 3 ? "#ffe074" : "#ffc04a");
    for (const [x, y] of [[0, 0], [4, 0], [0, 4], [4, 4]]) for (let z = 1; z < 5; z++) put(x, y, z, IRON);
    put(2, 2, 7, IRON); put(2, 2, 8, IRON);
  }),
  // A window box full of flowers
  "flower-box": () => build([9, 3, 6], (put) => {
    for (let x = 0; x < 9; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) put(x, y, z, z === 2 ? "#a8693a" : "#8a5230");
    const blooms = ["#e0569a", "#ffd23c", "#f4f4f4", "#e8484f", "#8a5cc8"];
    for (let x = 0; x < 9; x++) for (let y = 0; y < 3; y++) {
      put(x, y, 3, "#3f8a3a");
      if ((x + y) % 2 === 0) put(x, y, 4, blooms[(x + y * 2) % 5]); else if (y === 1) { put(x, y, 4, "#4c9f45"); put(x, y, 5, blooms[(x + 3) % 5]); }
    }
  }),
  // A golden rooster that turns in the wind
  weathervane: () => build([9, 3, 14], (put) => {
    for (let x = 3; x < 6; x++) for (let y = 0; y < 3; y++) put(x, y, 0, "#4a505c");
    for (let z = 1; z < 8; z++) put(4, 1, z, "#4a505c");
    for (let x = 0; x < 9; x++) put(x, 1, 5, "#6a7180");
    put(0, 1, 6, "#6a7180"); put(0, 1, 4, "#6a7180"); put(8, 1, 6, "#6a7180"); put(8, 1, 4, "#6a7180"); put(7, 1, 6, "#6a7180"); put(7, 1, 4, "#6a7180");
    const bird = ["..ggg....", ".ggggg.g.", ".gggggggg", ".ggg..ggg", "ogg....gg", ".rr......"]; // from the feet up
    bird.forEach((row, i) => [...row].forEach((c, x) => { if (c !== ".") put(x, 1, 8 + i, c === "g" ? ((x + i) % 2 ? GOLD : "#f0cf6a") : c === "r" ? "#d8323c" : "#f08a24"); }));
  }),
};

export const ITEM_KINDS = Object.keys(SCULPTS);

/** One item as voxels: { size: [x, y, z], voxels: [[x, y, z, "#rrggbb"], …] } (MagicaVoxel's directions), or null. */
export function itemVox(kind) {
  return SCULPTS[kind] ? SCULPTS[kind]() : null;
}

/** The same item as a model like readVox gives ({ vox: { frames, palette } }), for the diorama's voxel renderer. */
export function itemModel(kind) {
  const v = itemVox(kind);
  if (!v) return null;
  const palette = [], idx = new Map();
  const voxels = v.voxels.map(([x, y, z, c]) => {
    if (!idx.has(c)) { idx.set(c, palette.length + 1); palette[palette.length + 1] = c; }
    return [x, y, z, idx.get(c)];
  });
  return { vox: { frames: [{ size: v.size, voxels }], palette }, fps: 4 };
}
