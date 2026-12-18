// Copy of hub/public/games/diorama/items.js (test/copies.test.js keeps it the same): the basket, bread and flowers people carry.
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

  // ── Seasonal decorations (catalog.js SEASON_PIECES): out for their season of the Church's year, then packed away ──
  // Advent: a table wreath with three purple candles and one rose candle
  "advent-wreath": () => build([11, 11, 9], (put) => {
    for (let x = 0; x < 11; x++) for (let y = 0; y < 11; y++) {
      const r = Math.hypot(x - 5, y - 5);
      if (r > 5.4 || r < 2.6) continue;
      put(x, y, 0, "#26642f");
      put(x, y, 1, (x * 3 + y * 5) % 13 === 0 ? "#d8323c" : (x + y) % 2 ? "#2f7a3d" : "#3c9150");
    }
    [[5, 1, "#6b3fa0"], [9, 5, "#6b3fa0"], [5, 9, "#e07aa8"], [1, 5, "#6b3fa0"]].forEach(([x, y, c]) => {
      for (let z = 2; z < 7; z++) put(x, y, z, c);
      put(x, y, 7, FLAME); put(x, y, 8, FLAME_TIP);
    });
  }),
  // Advent: a door wreath with a purple bow
  "advent-door-wreath": () => build([9, 2, 10], (put) => {
    for (let x = 0; x < 9; x++) for (let z = 0; z < 9; z++) {
      const r = Math.hypot(x - 4, z - 4);
      if (r > 4.4 || r < 2.1) continue;
      put(x, 0, z + 1, (x * 5 + z * 3) % 11 === 0 ? "#b48ad8" : (x + z) % 2 ? "#2f7a3d" : "#3c9150");
      put(x, 1, z + 1, "#26642f");
    }
    for (const [x, z] of [[2, 2], [3, 2], [5, 2], [6, 2], [2, 1], [6, 1], [3, 0], [5, 0], [4, 1]]) put(x, 0, z, "#6b3fa0");
    put(4, 0, 2, "#e07aa8");
  }),
  // Advent: a Jesse tree, bare branches hung with little symbols of the Bible stories, in a clay pot
  "jesse-tree": () => build([9, 9, 16], (put) => {
    for (let x = 2; x < 7; x++) for (let y = 2; y < 7; y++) for (let z = 0; z < 3; z++) put(x, y, z, z === 2 ? "#5a3a22" : "#b5653a");
    for (let z = 3; z < 15; z++) put(4, 4, z, "#6b4a2e");
    const BR = "#7a5636";
    for (const [dx, dy, z0] of [[1, 0, 6], [-1, 0, 8], [0, 1, 10], [0, -1, 7], [1, 1, 12], [-1, -1, 11]]) for (let i = 1; i < 4; i++) put(4 + dx * i, 4 + dy * i, z0 + (i > 1 ? 1 : 0), BR);
    const orn = ["#e3b341", "#c8262f", "#3a7bd5", "#f4f4f4", "#6b3fa0", "#e3b341"];
    [[1, 0, 6], [-1, 0, 8], [0, 1, 10], [0, -1, 7], [1, 1, 12], [-1, -1, 11]].forEach(([dx, dy, z0], i) => put(4 + dx * 3, 4 + dy * 3, z0, orn[i]));
    put(4, 4, 15, "#e3b341");
  }),
  // Christmas: a wooden manger full of straw (his Baby Jesus can lie in it)
  manger: () => build([9, 5, 6], (put) => {
    const W = "#8a5a2e", WD = "#6b4424", STRAW = ["#e8c25a", "#d9ac3e", "#f0d77a"];
    for (const x of [0, 8]) for (let z = 0; z < 5; z++) { put(x, 0, z, WD); put(x, 4, z, WD); }
    for (let x = 1; x < 8; x++) { put(x, 1, 2, W); put(x, 2, 2, W); put(x, 3, 2, W); put(x, 0, 3, W); put(x, 4, 3, W); put(x, 0, 4, W); put(x, 4, 4, W); }
    for (let x = 1; x < 8; x++) for (let y = 1; y < 4; y++) { put(x, y, 3, STRAW[(x + y) % 3]); if ((x + y) % 2) put(x, y, 4, STRAW[(x * 2 + y) % 3]); }
    put(2, 0, 5, STRAW[0]); put(6, 4, 5, STRAW[2]); put(0, 2, 5, STRAW[1]);
  }),
  // Christmas: the star of Bethlehem, with a long tail of light
  "bethlehem-star": () => build([9, 1, 13], (put) => {
    const G = "#ffd23c", L = "#fff3a8";
    for (let i = 0; i < 4; i++) { put(4, 0, 8 + i, G); put(4, 0, 8 - i, G); put(4 + i, 0, 8, G); put(4 - i, 0, 8, G); }
    for (const [x, z] of [[3, 9], [5, 9], [3, 7], [5, 7]]) put(x, 0, z, G);
    put(4, 0, 8, L);
    for (let z = 0; z < 5; z++) put(4, 0, z, z % 2 ? L : G);
    put(4, 0, 12, L);
  }),
  // Christmas: a little Christmas tree with a gold star
  "christmas-tree": () => build([9, 9, 15], (put) => {
    for (let x = 3; x < 6; x++) for (let y = 3; y < 6; y++) put(x, y, 0, "#8a2a2a");
    put(4, 4, 1, "#6b4424");
    for (let z = 2; z < 13; z++) {
      const r = Math.max(0.6, (13 - z) * 0.36);
      for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) {
        if (Math.hypot(x - 4, y - 4) > r) continue;
        const ball = (x * 7 + y * 3 + z * 5) % 17 === 0;
        put(x, y, z, ball ? ["#d8323c", "#e3b341", "#3a7bd5"][(x + z) % 3] : (x + y + z) % 3 ? "#2f7a3d" : "#256b33");
      }
    }
    put(4, 4, 13, "#ffd23c"); put(4, 4, 14, "#fff3a8"); put(3, 4, 13, "#ffd23c"); put(5, 4, 13, "#ffd23c");
  }),
  // Halloween (All Hallows' Eve): a carved pumpkin with a candle glowing inside
  "jack-o-lantern": () => build([7, 7, 7], (put) => {
    const face = new Set(["1,4", "2,4", "4,4", "5,4", "2,3", "4,3", "3,3", "1,2", "2,1", "3,1", "4,1", "5,2"]);
    for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) for (let z = 0; z < 6; z++) {
      if (Math.hypot((x - 3) / 3.4, (y - 3) / 3.4, (z - 2.6) / 2.9) > 1) continue;
      put(x, y, z, y === 0 && face.has(`${x},${z}`) ? "#ffd84a" : x % 2 ? "#e8792a" : "#d4661c");
    }
    put(3, 3, 6, "#4f7a2a"); put(3, 4, 6, "#3e6322");
  }),
  // Autumn: a pile of three pumpkins
  pumpkins: () => build([11, 7, 6], (put) => {
    const pk = (cx, cy, r, h, c1, c2) => {
      for (let x = 0; x < 11; x++) for (let y = 0; y < 7; y++) for (let z = 0; z < h; z++)
        if (Math.hypot((x - cx) / r, (y - cy) / r, (z - h / 2 + 0.5) / (h / 2)) <= 1) put(x, y, z, x % 2 ? c1 : c2);
      put(Math.round(cx), Math.round(cy), h, "#4f7a2a");
    };
    pk(3, 3, 2.9, 5, "#e8792a", "#d4661c");
    pk(8, 2.5, 2.2, 4, "#f0a040", "#e08a2a");
    pk(7.5, 5, 1.6, 3, "#f4efe2", "#e6dcc6");
  }),
  // All Saints: a white banner with a gold halo and little stars, for the saints in heaven
  "saints-banner": () => build([7, 1, 11], (put) => {
    for (let x = 0; x < 7; x++) put(x, 0, 10, GOLD);
    for (let x = 1; x < 6; x++) for (let z = 0; z < 10; z++) {
      if (z === 0 && x % 2 === 0) continue;
      put(x, 0, z, x === 1 || x === 5 || z === 1 ? "#f0cf6a" : "#fbf4e4");
    }
    for (const [x, z] of [[2, 6], [3, 7], [4, 6], [2, 5], [4, 5], [3, 4]]) put(x, 0, z, GOLD);
    put(3, 0, 5, "#f6d7b8");
    for (const [x, z] of [[2, 8], [4, 8], [3, 2]]) put(x, 0, z, "#e3b341");
  }),
  // Lent: a cross veiled in purple cloth, as churches do before Easter
  "veiled-cross": () => build([7, 3, 15], (put) => {
    const P = "#6b3fa0", PD = "#55307f", WOOD = "#6b4424";
    for (let x = 1; x < 6; x++) for (let y = 0; y < 3; y++) put(x, y, 0, "#8d8577");
    for (let z = 1; z < 5; z++) put(3, 1, z, WOOD);
    for (let z = 5; z < 15; z++) put(3, 1, z, P);
    for (let x = 0; x < 7; x++) put(x, 1, 11, P);
    for (let z = 6; z < 11; z++) { put(3, 0, z, z % 2 ? P : PD); put(3, 2, z, PD); }
    for (const x of [0, 6]) for (let z = 8; z < 11; z++) put(x, 1, z, PD);
    for (const x of [1, 2, 4, 5]) put(x, 0, 10, PD);
  }),
  // Lent: the crown of thorns
  "crown-thorns": () => build([9, 9, 3], (put) => {
    for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) {
      const r = Math.hypot(x - 4, y - 4);
      if (r > 4.4 || r < 2.9) continue;
      put(x, y, 0, (x + y) % 2 ? "#6b4a2e" : "#8a6440");
      put(x, y, 1, (x * 3 + y) % 4 === 0 ? "#5a3a22" : (x + y) % 2 ? "#8a6440" : "#6b4a2e");
      if ((x * 5 + y * 3) % 7 === 0) put(x, y, 2, "#4a2f1a");
    }
  }),
  // Palm Sunday: a bundle of palm branches
  palms: () => build([7, 3, 12], (put) => {
    const G = ["#4c9f45", "#3f8a3a", "#5cb34f"];
    for (const [x0, lean] of [[3, 0], [2, -1], [4, 1]]) {
      for (let z = 0; z < 12; z++) {
        const x = x0 + Math.round((lean * z) / 6);
        put(x, 1, z, "#7a9a3a");
        if (z > 3 && z < 11) { put(x - 1, 1, z, G[z % 3]); put(x + 1, 1, z, G[(z + 1) % 3]); if (z % 2) { put(x, 0, z, G[2]); put(x, 2, z, G[0]); } }
      }
    }
    for (let x = 2; x < 5; x++) put(x, 1, 2, "#c8262f");
  }),
  // Easter: white lilies in a pot
  lilies: () => build([7, 7, 12], (put) => {
    for (let x = 1; x < 6; x++) for (let y = 1; y < 6; y++) for (let z = 0; z < 4; z++) put(x, y, z, z === 3 ? "#5a3a22" : "#d9c9a6");
    for (const [x, y, h] of [[3, 3, 10], [2, 2, 8], [4, 4, 9], [2, 4, 7], [4, 2, 8]]) {
      for (let z = 4; z < h; z++) put(x, y, z, "#3f8a3a");
      put(x, y, h, "#ffd23c");
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { put(x + dx, y + dy, h, "#fbfbf4"); put(x + dx * 2, y + dy * 2, h + 1, "#f4f1e6"); }
    }
    put(1, 3, 6, "#4c9f45"); put(5, 3, 6, "#4c9f45"); put(3, 1, 5, "#4c9f45");
  }),
  // Easter: the empty tomb, the stone rolled away
  "empty-tomb": () => build([15, 9, 10], (put) => {
    for (let x = 0; x < 11; x++) for (let y = 0; y < 9; y++) for (let z = 0; z < 10; z++) {
      if (Math.hypot((x - 5) / 5.6, (y - 5) / 5, z / 9.6) > 1) continue;
      const door = y < 3 && Math.hypot((x - 5) / 2.2, z / 4.4) < 1;
      if (door) { if (y === 2) put(x, y, z, "#1e1a16"); continue; }
      put(x, y, z, (x + y + z) % 3 ? "#a39b8c" : "#8d8577");
    }
    for (let x = 10; x < 15; x++) for (let z = 0; z < 6; z++) if (Math.hypot(x - 12.5, z - 2.6) < 2.8) { put(x, 0, z, "#b8b0a0"); put(x, 1, z, "#a39b8c"); }
    for (const [x, y] of [[1, 0], [9, 0], [2, 1]]) put(x, y, 0, "#3f8a3a");
  }),
  // Easter: the Paschal candle with its cross and five grains of incense, on a gold stand
  "paschal-candle": () => build([5, 5, 19], (put) => {
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) put(x, y, 0, GOLD_DARK);
    for (let z = 1; z < 4; z++) put(2, 2, z, GOLD);
    for (let x = 1; x < 4; x++) for (let y = 1; y < 4; y++) put(x, y, 4, GOLD);
    for (let z = 5; z < 17; z++) for (let x = 1; x < 4; x++) for (let y = 1; y < 4; y++) put(x, y, z, "#f7f2e4");
    for (let z = 9; z < 15; z++) put(2, 0, z, "#c8262f");
    for (let x = 1; x < 4; x++) put(x, 0, 13, "#c8262f");
    for (const [x, z] of [[2, 13], [2, 15], [2, 11], [1, 13], [3, 13]]) put(x, 0, z, "#e3b341");
    put(2, 2, 17, FLAME); put(2, 2, 18, FLAME_TIP);
  }),
  // Pascha: a basket for the blessing, with paska bread, pysanky eggs and an embroidered cloth
  "pascha-basket": () => build([9, 7, 8], (put) => {
    for (let x = 0; x < 9; x++) for (let y = 0; y < 7; y++) for (let z = 0; z < 3; z++) put(x, y, z, (x + z) % 2 ? "#a8763e" : "#8a5a2e");
    for (let x = 0; x < 9; x++) { put(x, 0, 3, x % 2 ? "#c8262f" : "#fbf4e4"); put(x, 0, 2, "#fbf4e4"); }
    for (let x = 4; x < 8; x++) for (let y = 2; y < 6; y++) for (let z = 3; z < 6; z++) if (Math.hypot(x - 5.5, y - 3.5) < 2.1) put(x, y, z, z === 5 ? "#a8692f" : "#d79a4a");
    put(5, 3, 6, "#f4efe2"); put(6, 3, 6, "#f4efe2"); put(5, 4, 6, "#f4efe2"); put(5, 2, 6, "#f4efe2"); put(4, 3, 6, "#f4efe2");
    for (const [x, y, c] of [[1, 2, "#c8262f"], [2, 4, "#e3b341"], [1, 5, "#3a7bd5"], [3, 1, "#2f7a3d"]]) { put(x, y, 3, c); put(x, y, 4, c === "#e3b341" ? "#c8262f" : "#f4efe2"); }
    for (let z = 3; z < 7; z++) { put(0, 3, z, "#8a5a2e"); put(8, 3, z, "#8a5a2e"); }
    for (let x = 0; x < 9; x++) put(x, 3, 7, "#8a5a2e");
  }),
  // Easter: an Alleluia banner, white and gold with a gold cross and a lily
  "easter-banner": () => build([7, 1, 11], (put) => {
    for (let x = 0; x < 7; x++) put(x, 0, 10, GOLD);
    for (let x = 1; x < 6; x++) for (let z = 0; z < 10; z++) {
      if (z === 0 && x % 2 === 0) continue;
      put(x, 0, z, x === 1 || x === 5 || z === 1 ? GOLD : "#fbfbf4");
    }
    for (let z = 4; z < 9; z++) put(3, 0, z, GOLD);
    put(2, 0, 7, GOLD); put(4, 0, 7, GOLD);
    put(2, 0, 3, "#3f8a3a"); put(4, 0, 3, "#3f8a3a"); put(3, 0, 2, "#3f8a3a");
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
