// Procession!'s road things for the diorama and the stickers (pure, no DOM): the market stall, the crates and barrel, the garland gate,
// the iron bridge arch, the lantern string, the feast flag, the canopy on four poles, Mary's float, the luminarias, the flower carpet,
// the tilma, St. Joseph's lily staff, the icon standard, and River Crossing's footbridge and water mill.
// THE SHAPES ARE MADE BY HAND to look like what lines the road and what the banners carry (apps/procession/public/js/decor-stages.js,
// decor-banners.js): the same colors, but free-standing, bigger, and without the swaying. If the game's look changes, change it here too.
// Same recipe as match-props.js: boxes (bottom at y, centered on x and z, +z toward the viewer) become voxels by `rasterize`;
// his upload with the same slug ("procession-<kind>") wins.
// Left out because the diorama already has them: the harvest wagon (Harvest Wagon `prop-wagon`), wheat sheaves (`prop-garden-wheat-sheaf`),
// hay (`prop-garden-hay-bale`), pumpkins (`prop-match-pumpkins`), palm branches (`diorama-palms`), the Advent wreath
// (`season-advent-wreath`), the star (Star of Bethlehem), the Alleluia banner, the veiled cross and Lent cross, the lantern and lantern post,
// lambs (`prop-sheep`), the boat (`prop-match-sailboat`), the rose arch (`prop-garden-rose-arch`), houses, trees and bunting.
// Left out because they don't stand alone or are weak: the red-and-white curb, the pavers, cloth streamers on poles, the birds, the
// falling petals, the people on the verge (they are characters), and the Pentecost flame streamers.

import { rasterize } from "./garden-props.js";
import { carBoxes, truckBoxes, bandSetBoxes, groundsCornerBoxes, GLASS } from "./road-props.js"; // the game's own cars, truck and band things (a copy of apps/procession/public/js/road-props.js)

/** A recorder with box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box, G: (w, h, d, x, y, z) => box(w, h, d, x, y, z, GLASS) };
}

const GOLD = "#d4a637", WOOD = "#7a5230", STONE = "#e8e1d0";
const FRUIT = ["#e03c45", "#f0a02c", "#7fbf4a", "#f5d84a"];

// market-stall: a wooden counter heaped with fruit under a striped awning on four posts, with a little sign
function marketStall(k) {
  k.S(9.4, 0.4, 5.4, 0, 0, 0, "#a8a08a"); // the paving
  k.S(8.0, 2.6, 3.4, 0, 0.4, 0.6, "#8a5a2c"); k.S(8.6, 0.4, 3.9, 0, 3.0, 0.6, "#c9a05a"); // the counter and its top
  for (const x of [-2.6, 0, 2.6]) k.S(0.2, 2.2, 0.1, x, 0.6, 2.35, "#6a4220"); // planks on its front
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.S(0.45, 7.2, 0.45, sx * 4.0, 0.4, sz * 2.0 + 0.2, "#6b4a2a"); // the posts
  for (let i = 0; i < 9; i++) { // fruit on the counter
    k.S(1.15, 1.0, 1.15, -3.4 + i * 0.85, 3.4, 1.4 - (i % 2) * 0.6, FRUIT[i % 4]); if (i % 3 === 0) k.S(0.5, 0.4, 0.5, -3.4 + i * 0.85, 4.4, 1.4, "#3d7a3a");
  }
  k.S(2.0, 1.2, 1.4, 2.8, 3.4, -0.7, "#b98048"); k.S(1.7, 0.5, 1.1, 2.8, 4.6, -0.7, "#e03c45"); k.S(2.0, 1.2, 1.4, -2.8, 3.4, -0.7, "#b98048"); k.S(1.7, 0.5, 1.1, -2.8, 4.6, -0.7, "#f0a02c");
  for (let st = 0; st < 3; st++) for (let i = 0; i < 9; i++) // the awning: stripes stepping down toward the front
    k.S(1.0, 1.0, 2.0, -4.0 + i * 1.0, 7.7 - st * 0.8, -2.0 + st * 1.6, i % 2 ? "#f4efe2" : "#d9403a");
  for (let i = 0; i < 9; i++) k.S(1.0, 0.7, 0.3, -4.0 + i * 1.0, 6.9, 3.0, i % 2 ? "#f4efe2" : "#d9403a"); // the scalloped edge
  k.S(2.2, 1.0, 0.3, 0, 5.2, -2.0, "#f4efe2"); k.S(1.6, 0.4, 0.34, 0, 5.5, -2.0, "#d9403a"); // a sign at the back
}

// market-crates: a stack of fruit crates, a barrel with iron bands and a basket of green apples, on a patch of straw
function marketCrates(k) {
  k.S(10.0, 0.3, 5.4, 0, 0, 0, "#d9b550"); // straw
  const crate = (x, y, z, w, h, d, fruit) => {
    k.S(w, h, d, x, y, z, "#a8703b"); k.S(w + 0.1, 0.3, d + 0.1, x, y, z, "#7a4d24"); k.S(w + 0.1, 0.3, d + 0.1, x, y + h - 0.3, z, "#c28a4c"); // the body and its rims
    for (let i = 0; i < 3; i++) k.S(w + 0.12, 0.18, d + 0.12, x, y + 0.6 + i * 0.5 * (h / 2), z, "#8a5a2c"); // slats
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) k.S(w / 2 - 0.2, 0.8, d / 2 - 0.2, x - w / 4 + i * (w / 2), y + h, z - d / 4 + j * (d / 2), fruit[(i + j * 2) % fruit.length]);
  };
  crate(-2.8, 0.3, 0.0, 3.6, 2.2, 3.4, ["#e03c45", "#e03c45", "#d9302a", "#e03c45"]);
  crate(-2.6, 3.3, 0.1, 3.0, 2.0, 2.8, ["#f0a02c", "#f5d84a", "#f0a02c", "#e57a2a"]);
  crate(0.9, 0.3, 1.1, 3.0, 1.8, 2.6, ["#7fbf4a", "#8bc34a", "#7fbf4a", "#6aa83a"]);
  k.S(2.6, 3.4, 2.6, 3.4, 0.3, -0.5, "#8a5a2c"); k.S(2.8, 0.3, 2.8, 3.4, 0.9, -0.5, "#4a4a52"); k.S(2.8, 0.3, 2.8, 3.4, 2.5, -0.5, "#4a4a52"); k.S(2.1, 0.25, 2.1, 3.4, 3.7, -0.5, "#5a3a1c"); // the barrel
  k.S(1.0, 0.9, 1.0, 3.4, 3.95, -0.5, "#e03c45"); k.S(0.3, 0.5, 0.3, 3.4, 4.85, -0.5, "#3d7a3a");
  k.S(2.4, 1.1, 1.8, 3.2, 0.3, 1.9, "#c9a05a"); for (const [x, z] of [[2.6, 1.7], [3.4, 2.1], [3.8, 1.6]]) k.S(0.8, 0.8, 0.8, x, 1.4, z, "#8bc34a"); // a basket of apples
}

// garland-gate: two stone posts and a beam hung with a green garland and flowers, with a golden cross over the middle (Parish Town)
function garlandGate(k) {
  for (const s of [-1, 1]) { k.S(2.4, 0.9, 2.4, s * 6.2, 0, 0, STONE); k.S(1.5, 11.4, 1.5, s * 6.2, 0.9, 0, STONE); k.S(2.0, 0.6, 2.0, s * 6.2, 12.3, 0, "#d8cfb9"); k.S(1.0, 0.8, 1.0, s * 6.2, 12.9, 0, GOLD); }
  k.S(14.6, 0.7, 1.1, 0, 11.6, 0, STONE);
  k.S(13.0, 0.5, 0.6, 0, 10.9, 0.3, "#3d8742"); // the garland
  for (let x = -5.6; x <= 5.7; x += 1.4) { k.S(0.8, 0.8, 0.8, x, 10.2, 0.55, ["#e8527a", "#ffd24c", "#ffffff"][Math.round((x + 6) / 1.4) % 3]); k.S(0.5, 0.5, 0.5, x + 0.7, 10.5, 0.5, "#4c9c50"); }
  k.S(0.7, 2.6, 0.7, 0, 12.3, 0, GOLD); k.S(2.0, 0.7, 0.7, 0, 13.3, 0, GOLD); // the cross
}

// iron-arch: a stone bridge deck with an iron arch over it, golden hangers and three warm lanterns (River Crossing)
function ironArch(k) {
  k.S(16.4, 0.9, 3.4, 0, 0, 0, "#cfc7b4"); k.S(16.4, 0.3, 3.5, 0, 0.9, 0, "#e8e1d0");
  const NAVY = "#2f4a66", arc = (x) => 8.2 + 3.6 * Math.sqrt(Math.max(0, 1 - (x / 8.4) ** 2));
  for (const s of [-1, 1]) { k.S(1.9, 0.8, 1.9, s * 7.4, 1.2, 0, NAVY); k.S(1.1, 7.0, 1.1, s * 7.4, 2.0, 0, NAVY); }
  for (let x = -7.6; x <= 7.7; x += 1.4) { k.S(1.8, 0.8, 0.9, x, arc(x), 0, NAVY); k.S(0.3, 1.0, 0.3, x, arc(x) - 1.0, 0, GOLD); }
  for (const x of [-4.2, 0, 4.2]) { const y = arc(x); k.S(0.12, 0.7, 0.12, x, y - 1.8, 0, GOLD); k.S(1.2, 0.2, 1.2, x, y - 2.0, 0, GOLD); k.L(1.0, 1.3, 1.0, x, y - 3.3, 0, "#ffe48f"); k.S(1.2, 0.2, 1.2, x, y - 3.5, 0, GOLD); }
}

// lantern-string: two tall posts and a cord with seven glowing paper lanterns, as over the road at the Candlelight Vigil
function lanternString(k) {
  k.S(14.0, 0.3, 4.0, 0, 0, 0, "#434c60"); // the dark paving
  for (const s of [-1, 1]) { k.S(1.4, 0.5, 1.4, s * 6.8, 0.3, 0, "#6c7488"); k.S(0.5, 10.4, 0.5, s * 6.8, 0.8, 0, "#5a4a3a"); k.S(0.9, 0.9, 0.9, s * 6.8, 11.2, 0, GOLD); }
  k.S(13.6, 0.3, 0.3, 0, 10.7, 0, "#8a7a5a");
  const cols = ["#ffd070", "#ffb85c", "#ffe9a0"];
  [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].forEach((x, i) => {
    const y = 6.6 + 1.8 * (x / 5.4) ** 2;
    k.S(0.12, 10.7 - y - 1.9, 0.12, x, y + 1.9, 0, "#8a7a5a"); k.S(1.4, 0.25, 1.4, x, y + 1.65, 0, "#d9a841");
    k.L(1.2, 1.5, 1.2, x, y + 0.15, 0, cols[i % 3]); k.S(1.4, 0.25, 1.4, x, y - 0.1, 0, "#d9a841");
  });
}

// feast-flag: a tall staff on a stone base with a big red flag, a golden border and white cross, a blue pennant under it
function feastFlag(k) {
  k.S(3.2, 0.7, 3.2, 0, 0, 0, "#d8cfb9"); k.S(2.2, 0.7, 2.2, 0, 0.7, 0, STONE);
  k.S(0.5, 14.0, 0.5, 0, 1.4, 0, WOOD); k.S(1.0, 1.0, 1.0, 0, 15.4, 0, GOLD); k.S(0.3, 0.7, 0.3, 0, 16.4, 0, GOLD);
  const flag = (y, h, w, c, wave) => { for (let i = 0; i < 5; i++) k.S(w / 5, h, 0.3, 0.3 + (i + 0.5) * (w / 5) - w / 10 + 0.0, y + (i % 2 ? wave : 0), 0, c); };
  flag(10.8, 3.6, 6.4, "#d9403a", 0.3); k.S(6.4, 0.6, 0.34, 3.5, 10.8, 0, "#f0c246"); k.S(6.4, 0.6, 0.34, 3.5, 13.8, 0, "#f0c246");
  k.S(0.8, 2.4, 0.38, 3.3, 11.4, 0, "#ffffff"); k.S(2.2, 0.8, 0.38, 3.3, 12.2, 0, "#ffffff");
  flag(8.0, 2.0, 4.4, "#2e6fb5", -0.2); k.S(0.8, 0.8, 0.34, 4.7, 8.6, 0, "#f0c246");
}

// canopy: a cream cloth roof with gold trim and a fringe on four gold poles over a little white platform, with a golden cross on top
function canopy(k) {
  k.S(10.0, 0.5, 7.4, 0, 0, 0, "#e8e1d0"); k.S(8.6, 0.2, 6.0, 0, 0.5, 0, "#b8294a"); // the platform and a red carpet
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.S(0.5, 10.4, 0.5, sx * 4.1, 0.5, sz * 3.0, "#e5b842"); k.S(0.8, 0.8, 0.8, sx * 4.1, 10.9, sz * 3.0, "#fff7db"); }
  k.S(9.2, 0.5, 6.8, 0, 11.0, 0, "#f4efe2"); k.S(9.4, 0.3, 0.7, 0, 11.5, 3.2, "#f5cc53"); k.S(9.4, 0.3, 0.7, 0, 11.5, -3.2, "#f5cc53");
  k.S(0.7, 0.3, 6.8, -4.4, 11.5, 0, "#f5cc53"); k.S(0.7, 0.3, 6.8, 4.4, 11.5, 0, "#f5cc53"); // trim round the roof
  k.S(7.0, 0.6, 5.0, 0, 11.5, 0, "#f9f3e2"); k.S(4.6, 0.5, 3.2, 0, 12.1, 0, "#f4efe2"); // the roof rises to the middle
  for (let i = 0; i < 9; i++) k.S(1.0, 0.9, 0.3, -4.4 + i * 1.1, 10.1, 3.5, i % 2 ? "#fff7db" : "#f5cc53"); // the fringe on the front
  k.S(0.5, 1.8, 0.5, 0, 12.6, 0, "#f5cc53"); k.S(1.5, 0.5, 0.5, 0, 13.6, 0, "#f5cc53");
}

// mary-float: a cream cart with blue trim, garlands and dark wheels, carrying a robed statue of Mary with a flower crown and stars
function maryFloat(k) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.S(0.7, 2.4, 2.4, sx * 5.2, 0, sz * 2.0, "#4a3a2a"); k.S(0.9, 1.0, 1.0, sx * 5.3, 0.7, sz * 2.0, "#e8c06a"); }
  k.S(10.0, 1.6, 6.2, 0, 0.8, 0, "#f4efe2"); k.S(10.6, 0.5, 6.8, 0, 2.4, 0, "#3b82e6");
  for (let i = 0; i < 9; i++) k.S(0.9, 0.9, 0.9, -4.4 + i * 1.1, 2.9, 3.4, i % 2 ? "#ffffff" : "#f7c6dc"); // garland, front
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.S(0.9, 0.9, 0.9, s * 5.2, 2.9, -2.2 + i * 1.1, i % 2 ? "#ffffff" : "#f7c6dc");
  const y = 2.9;
  k.S(3.0, 1.4, 3.0, 0, y, 0, "#e8e1d0"); // the pedestal
  k.S(2.4, 3.8, 1.9, 0, y + 1.4, 0, "#f4efe2"); k.S(3.0, 3.6, 0.7, 0, y + 1.5, -1.2, "#2463c4"); k.S(0.7, 3.2, 1.0, -1.6, y + 1.6, 0.2, "#2463c4"); k.S(0.7, 3.2, 1.0, 1.6, y + 1.6, 0.2, "#2463c4"); // robe and mantle
  k.S(1.3, 1.3, 0.3, 0, y + 3.1, 1.0, "#f7c6dc");
  k.S(1.7, 1.7, 1.7, 0, y + 5.2, 0, "#f4e6d4"); k.S(0.25, 0.25, 0.2, -0.4, y + 6.0, 0.85, "#3a2a2a"); k.S(0.25, 0.25, 0.2, 0.4, y + 6.0, 0.85, "#3a2a2a");
  k.S(1.9, 0.6, 1.9, 0, y + 6.9, 0, "#2463c4");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.S(0.7, 0.7, 0.7, Math.cos(a) * 1.15, y + 7.1, Math.sin(a) * 1.15, ["#ffffff", "#f7a8c8", "#ffe27a"][i % 3]); }
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; k.L(0.5, 0.5, 0.4, Math.sin(a) * 2.8, y + 8.2 + Math.cos(a) * 1.0, 0, "#ffe27a"); }
}

// luminarias: paper-bag lanterns with small flames in rows on a strip of sand (Las Posadas)
function luminarias(k) {
  k.S(11.0, 0.3, 5.0, 0, 0, 0, "#d9bf8a");
  const bag = (x, z, c) => { k.S(1.9, 2.2, 1.5, x, 0.3, z, c); k.S(2.0, 0.35, 1.6, x, 2.5, z, "#b8894d"); k.L(0.9, 1.0, 0.9, x, 2.85, z, "#ffb450"); k.L(0.5, 0.8, 0.5, x, 3.2, z, "#ffe9a0"); k.S(1.0, 0.3, 0.3, x, 0.9, z + 0.8, "#e8c88a"); };
  for (const x of [-4.2, -2.1, 0, 2.1, 4.2]) bag(x, 1.3, "#c9a063");
  for (const x of [-3.1, -1.05, 1.05, 3.1]) bag(x, -1.3, "#d8b274");
}

// flower-carpet: a carpet of petals laid in a pattern: a pink and cream border, a diamond, and a golden cross with a red heart (Corpus Christi)
function flowerCarpet(k) {
  const nx = 13, ny = 9;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const dx = i - (nx - 1) / 2, dy = j - (ny - 1) / 2, ring = Math.min(i, nx - 1 - i, j, ny - 1 - j);
    let c = ring === 0 ? "#d98a8a" : ring === 1 ? "#f4efe2" : Math.abs(dx) + Math.abs(dy) <= 3 ? "#e8c0b8" : (i + j) % 2 ? "#f4efe2" : "#e8c0b8";
    if (ring >= 2 && (dx === 0 || dy === 0) && Math.abs(dx) <= 4 && Math.abs(dy) <= 2) c = "#f5cc53";
    if (ring >= 2 && Math.abs(dx) === 2 && Math.abs(dy) === 1) c = "#8fbf6a";
    if (dx === 0 && dy === 0) c = "#d9403a";
    k.S(1.0, 0.45 + ((i * 7 + j * 3) % 3) * 0.1, 1.0, -6 + i, 0, -4 + j, c);
  }
}

// tilma: a gold pole carrying a framed picture with a teal cloak, a pink robe, a face and golden rays all round (Roses of Guadalupe)
function tilma(k) {
  k.S(3.4, 0.6, 3.4, 0, 0, 0, "#d8cfb9"); k.S(2.2, 0.6, 2.2, 0, 0.6, 0, STONE);
  k.S(0.5, 7.0, 0.5, 0, 1.2, 0, "#f5cc53"); const h = 8.2;
  for (let i = 0; i < 11; i++) { const a = -1.3 + (i / 10) * 2.6; k.L(0.5, 3.0, 0.3, Math.sin(a) * 4.3, h + 3.4 + Math.cos(a) * 1.4, -0.3, "#ffe27a"); }
  k.S(4.2, 5.6, 0.5, 0, h, 0, "#f5cc53"); k.S(3.4, 4.8, 0.6, 0, h + 0.4, 0, "#2f8a8a");
  k.S(1.4, 1.4, 0.7, 0, h + 3.1, 0, "#f4e6d4"); k.S(0.25, 0.25, 0.8, -0.35, h + 3.6, 0, "#3a2a2a"); k.S(0.25, 0.25, 0.8, 0.35, h + 3.6, 0, "#3a2a2a");
  k.S(2.0, 2.6, 0.7, 0, h + 0.7, 0, "#e87aa0"); k.S(2.8, 0.5, 0.7, 0, h + 0.4, 0, "#f5cc53");
}

// lily-staff: a tall staff with white lilies at the top and a blue ribbon, on a mound (St. Joseph the Worker)
function lilyStaff(k) {
  k.S(3.4, 0.5, 2.6, 0, 0, 0, "#6e8a4a"); k.S(1.8, 0.4, 1.4, 0.5, 0.5, 0, "#8d8d96");
  k.S(0.55, 12.0, 0.55, 0, 0.5, 0, "#c9a063"); k.S(0.8, 0.5, 0.8, 0, 12.5, 0, GOLD);
  const lily = (x, y) => { // a trumpet lily: a green stem, a white cup and a flare with a golden middle
    k.S(0.25, 1.4, 0.25, x, y - 1.4, 0.3, "#4c9a55");
    k.S(0.9, 0.8, 0.9, x, y, 0.3, "#ffffff"); k.S(1.5, 0.7, 1.5, x, y + 0.8, 0.3, "#ffffff"); k.S(2.1, 0.3, 2.1, x, y + 1.5, 0.3, "#f4efe2"); k.S(0.6, 0.5, 0.6, x, y + 1.4, 0.3, "#f2c64d");
  };
  lily(-1.5, 10.2); lily(1.6, 9.4); lily(-0.2, 11.4); lily(-1.2, 7.4); lily(1.5, 6.5);
  k.S(2.2, 0.35, 0.3, 0, 4.2, 0.4, "#2e5fa8"); k.S(0.35, 1.6, 0.3, -0.7, 2.7, 0.4, "#2e5fa8"); k.S(0.35, 1.2, 0.3, 0.8, 3.0, 0.4, "#2e5fa8"); // the ribbon
}

// icon-standard: a gold-framed icon with a purple field, a halo and a red robe on a pole, with two red tassels (Byzantine Imperial)
function iconStandard(k) {
  k.S(3.4, 0.6, 3.4, 0, 0, 0, "#6a4a38"); k.S(2.2, 0.6, 2.2, 0, 0.6, 0, "#8a6a4a");
  k.S(0.5, 8.0, 0.5, 0, 1.2, 0, "#f5c946"); const h = 8.2;
  k.S(0.5, 0.9, 0.5, 0, h + 5.0, 0, "#f5c946"); k.S(1.4, 0.4, 0.4, 0, h + 5.4, 0, "#f5c946"); // a little cross on top
  k.S(4.0, 5.0, 0.5, 0, h, 0, "#f5c946"); k.S(3.2, 4.2, 0.6, 0, h + 0.4, 0, "#63247a");
  k.S(2.0, 0.4, 0.7, 0, h + 3.7, 0, "#f5c946"); k.S(1.4, 1.5, 0.7, 0, h + 2.2, 0, "#f4e6d4"); k.S(0.25, 0.25, 0.8, -0.3, h + 2.8, 0, "#3a2a2a"); k.S(0.25, 0.25, 0.8, 0.3, h + 2.8, 0, "#3a2a2a");
  k.S(2.0, 1.8, 0.7, 0, h + 0.5, 0, "#b8294a"); k.S(1.0, 0.3, 0.74, 0, h + 1.9, 0, "#f5c946");
  for (const s of [-1, 1]) { k.S(0.15, 1.4, 0.15, s * 1.6, h - 1.4, 0, "#f5c946"); k.S(0.6, 0.8, 0.6, s * 1.6, h - 2.2, 0, "#b8294a"); }
}

// footbridge: a stone footbridge on two arches over a strip of river, a pointed pier in the middle, a lamp on it (River Crossing)
function footbridge(k) {
  const STONES = ["#bdb5a4", "#b0a897", "#c7c0af", "#a8a08e"], WATERS = ["#2f8cc2", "#3393c8", "#2b86bb", "#2475a8"];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.S(2.0, 0.3, 2.0, -8 + i * 2.0, 0, -2 + j * 2.0, WATERS[(i * 3 + j * 5) % 4]); // the river under it
  for (const s of [-1, 1]) { k.S(2.4, 1.9, 6.4, s * 9.8, 0, 0, "#64a650"); k.S(1.0, 1.9, 6.0, s * 8.4, 0, 0, STONES[1]); } // the banks
  const top = (x) => 1.9 + 1.3 * Math.sin(Math.PI * (x + 8) / 16), arch = (x) => { const u = (Math.abs(x) - 1) / 6.6; return u < 0 || u > 1 ? 99 : 0.3 + 1.5 * Math.sin(Math.PI * u); };
  for (let i = 0; i < 20; i++) {
    const x = -7.6 + i * 0.8, y = top(x), a = Math.min(arch(x), y - 0.6);
    k.S(0.8, 0.6, 3.4, x, y - 0.6, 0, STONES[i % 4]); k.S(0.8, 0.1, 2.4, x, y, 0, "#d1c9b6");
    if (a < y - 0.62) k.S(0.8, y - 0.6 - a, 3.2, x, a, 0, STONES[(i + 2) % 4]);
    for (const s of [-1, 1]) { k.S(0.8, 0.7, 0.4, x, y, s * 1.5, STONES[(i + 1) % 4]); k.S(0.8, 0.2, 0.5, x, y + 0.7, s * 1.5, "#e4ddcc"); }
  }
  k.S(2.0, 2.6, 3.6, 0, 0.3, 0, "#a8a08e"); for (const s of [-1, 1]) { k.S(1.4, 2.4, 0.8, 0, 0.3, s * 2.2, "#b0a897"); k.S(0.7, 2.2, 0.6, 0, 0.3, s * 2.8, "#b8b09e"); } // the pier and its points
  k.S(0.25, 2.4, 0.25, 0, top(0) + 0.9, 1.5, "#2f3b4a"); k.S(0.7, 0.2, 0.7, 0, top(0) + 3.3, 1.5, "#2f3b4a"); k.L(0.55, 0.7, 0.55, 0, top(0) + 3.5, 1.5, "#ffe48f"); k.S(0.7, 0.2, 0.7, 0, top(0) + 4.2, 1.5, "#2f3b4a");
}

// water-mill: a mill wheel with paddles turning beside a stone wall, the wooden flume pouring water onto it, river below (River Crossing)
function waterMill(k) {
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.S(2.0, 0.3, 2.0, -5 + i * 2.0, 0, 1 + j * 2.0, ["#2f8cc2", "#3393c8", "#2b86bb"][(i + j) % 3]);
  for (let c = 0; c < 6; c++) for (let i = 0; i < 4; i++) k.S(2.9, 1.0, 1.6, -4.5 + i * 3 + (c % 2) * 1.4 - 0.7, c * 1.0, -1.0, ["#bdb5a4", "#b0a897", "#c7c0af", "#a8a08e"][(c + i) % 4]); // the stone wall behind
  k.S(12.4, 0.4, 2.0, 0, 6.0, -1.0, "#ddd6c4");
  const R = 3.4, cy = 3.6;
  k.S(1.0, 1.0, 2.6, 0, cy - 0.5, 0.6, "#5a3a22"); // the hub on its axle
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; k.S(0.9, 0.9, 0.7, Math.cos(a) * R, cy + Math.sin(a) * R - 0.45, 0.8, "#6b4426"); } // the rim
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; for (let r = 0.8; r < R; r += 0.6) k.S(0.4, 0.4, 0.35, Math.cos(a) * r, cy + Math.sin(a) * r - 0.2, 0.8, "#7a5030"); k.S(0.8, 0.8, 1.4, Math.cos(a) * (R + 0.6), cy + Math.sin(a) * (R + 0.6) - 0.4, 0.8, "#8a5a32"); } // spokes and paddles
  k.S(1.4, 0.4, 4.6, 0, 7.6, -0.8, "#7a5030"); for (const s of [-1, 1]) k.S(0.2, 0.6, 4.6, s * 0.7, 8.0, -0.8, "#6b4426"); k.S(0.5, 1.6, 0.5, 0, 6.4, -2.6, "#6b4426"); // the flume
  k.S(0.9, 0.5, 0.7, 0, 7.2, 1.6, "#9fd6f2"); k.S(0.7, 0.6, 0.6, 0.5, 6.6, 1.8, "#cdeefa");
  for (const [x, z] of [[1.6, 2.6], [-1.8, 2.8], [2.6, 3.4]]) k.S(0.9, 0.2, 0.5, x, 0.3, z, "#e8f6ff"); // foam
}

const PROPS = {
  "market-stall": { build: marketStall, ppu: 3 },
  "market-crates": { build: marketCrates },
  "garland-gate": { build: garlandGate },
  "iron-arch": { build: ironArch, ppu: 3 },
  "lantern-string": { build: lanternString },
  "feast-flag": { build: feastFlag, ppu: 3 },
  canopy: { build: canopy, ppu: 3 },
  "mary-float": { build: maryFloat, ppu: 3 },
  luminarias: { build: luminarias },
  "flower-carpet": { build: flowerCarpet },
  tilma: { build: tilma },
  "lily-staff": { build: lilyStaff },
  "icon-standard": { build: iconStandard },
  footbridge: { build: footbridge, ppu: 3 },
  "water-mill": { build: waterMill, ppu: 3 },
  car: { build: (k) => carBoxes(k, "car"), ppu: 2 }, // the parked cars and the bakery truck as the game draws them (road-props.js)
  "town-car": { build: (k) => carBoxes(k, "town-car"), ppu: 2 },
  truck: { build: truckBoxes, ppu: 2 },
  "band-instruments": { build: bandSetBoxes, ppu: 3 },
  "church-lot": { build: groundsCornerBoxes, ppu: 2 }, // a corner of his church's grounds (church-grounds.js)
};
export const PROCESSION_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function processionVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  return made.get(kind);
}
