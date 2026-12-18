// Copy of hub/public/js/carry-props.js (test/copies.test.js keeps it the same).
// Props people carry in Monastery Porter that the Voxel Diorama doesn't have (pure, no DOM): a box of candles, a book and a sack of flour.
// Made here from voxels, in MagicaVoxel's directions (x right, y back, z up; the front is y = 0), so the game draws them
// and the Studio's Drawings page hands them out as .vox (download: "carry:candle-box"). His upload with the same slug wins.
// apps/porter/public/js/carry-props.js is a copy (its test keeps them the same).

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
  // A wooden crate of beeswax candles, their wicks showing over the top, with a gold cross stamped on the front
  "candle-box": () => build([6, 4, 5], (put) => {
    for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 3; z++) put(x, y, z, (x + z) % 3 ? "#b07a42" : "#946033");
    for (let x = 1; x < 5; x++) for (let y = 1; y < 3; y++) { put(x, y, 3, "#efd27a"); put(x, y, 4, (x + y) % 2 ? "#3a2a1a" : "#efd27a"); }
    put(2, 0, 1, "#e3b341"); put(3, 0, 1, "#e3b341"); put(2, 0, 2, "#e3b341"); put(2, 0, 0, "#e3b341");
  }),
  // A prayer book with a red cover, cream page edges and a gold cross
  book: () => build([4, 2, 5], (put) => {
    for (let x = 0; x < 4; x++) for (let z = 0; z < 5; z++) { put(x, 0, z, "#8e2a2a"); put(x, 1, z, x === 3 ? "#f4efe2" : "#8e2a2a"); }
    for (let z = 1; z < 4; z++) put(1, 0, z, "#e3b341");
    put(0, 0, 2, "#e3b341"); put(2, 0, 2, "#e3b341");
  }),
  // A small cloth sack of flour, tied at the neck, with flour dust on the front (the brother going to the bakery)
  "flour-sack": () => build([5, 3, 7], (put) => {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 5; z++) {
      if ((x === 0 || x === 4) && (y === 0 || y === 2) && (z === 0 || z === 4)) continue; // rounded corners
      put(x, y, z, (x + z) % 2 ? "#d9c8a4" : "#cdb98f");
    }
    for (let x = 1; x < 4; x++) for (let y = 0; y < 3; y++) put(x, y, 5, "#cdb98f"); // gathered top
    put(2, 1, 6, "#cdb98f"); put(1, 1, 6, "#cdb98f"); put(3, 1, 6, "#cdb98f");
    for (let x = 1; x < 4; x++) put(x, 1, 5, "#8a6a3a"); // the string tied round the neck
    for (const [x, z] of [[1, 2], [2, 2], [2, 3], [3, 1], [2, 1]]) put(x, 0, z, "#f6f1e4");
  }),
};

export const CARRY_KINDS = Object.keys(SCULPTS);

/** One prop as voxels: { size: [x, y, z], voxels: [[x, y, z, "#rrggbb"], …] } (MagicaVoxel's directions), or null. */
export function carryVox(kind) {
  return SCULPTS[kind] ? SCULPTS[kind]() : null;
}
