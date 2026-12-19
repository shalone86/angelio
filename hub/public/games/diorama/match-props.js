// Saints Match's table things for the diorama and the stickers (pure, no DOM): the lighthouse, the sailboat, the icon lamp, the
// quill and inkwell, the pilgrim's staff, the signpost, the turtle, corn stalks, pumpkins, the egg basket and the Lent ashes bowl.
// THE SHAPES ARE MADE BY HAND to look like the things that dress the game's tables (apps/match/public/js/decor-tables.js,
// decor-seasons.js, decor-extras.js): the same colors, but free-standing, bigger, and without the swinging and the twinkling.
// If the game's look changes, change it here too: nothing keeps the two in step.
// Same recipe as kitchen-props.js: boxes (bottom at y, centered on x and z, +z toward the viewer) become voxels by `rasterize`;
// his upload with the same slug ("match-<kind>") wins.
// Left out because the diorama already has them: the Christmas crib (`prop-church-crib`), the Advent wreath (`season-advent-wreath`),
// the Christmas tree (`season-christmas-tree`), the bells (Church Bell `prop-church-bell`, Bell Arch `prop-bell-tower`), the lamb
// (Woolly Lamb `prop-sheep`), the Easter egg (`prop-garden-easter-egg`), the lantern, candles, books (`prop-porter-book`) and the
// sunflower.

import { rasterize } from "./garden-props.js";

/** A recorder with box calls: S (solid) and L (self-lit) both just become a box here. */
function recorder() {
  const boxes = [];
  const box = (w, h, d, x, y, z, hex) => { boxes.push([w, h, d, x, y, z, hex]); };
  return { boxes, S: box, L: box };
}

const GOLD = "#d4a637", WOOD = "#7a5230", DARK_WOOD = "#4a3020", STONE = "#8d8d96";

// lighthouse: red and white stripes on a rock, a gallery with a rail, a glowing lantern room, a red dome and two beams of light
function lighthouse(k) {
  k.S(6.4, 0.9, 5.2, 0, 0, 0, "#6f7078"); k.S(5.4, 0.8, 4.4, 0.2, 0.9, 0, STONE); k.S(2.0, 0.7, 1.6, -2.3, 0.9, 1.4, "#a3a3ac"); // the rock
  const tiers = [3.8, 3.6, 3.4, 3.2, 3.0, 2.8];
  tiers.forEach((w, i) => k.S(w, 1.25, w, 0, 1.7 + i * 1.25, 0, i % 2 ? "#c8262f" : "#f6f1e6")); // the striped tower
  k.S(0.9, 1.6, 0.3, 0, 1.7, 1.95, "#5a3418"); k.S(0.5, 0.4, 0.35, 0, 3.1, 1.95, "#5a3418"); // the door
  for (const y of [4.4, 6.3]) k.S(0.7, 0.9, 0.3, 0, y, 1.55, "#2c3a52"); // two windows
  const gy = 1.7 + 6 * 1.25; // 9.2
  k.S(4.6, 0.35, 4.6, 0, gy, 0, "#3a3a44"); // the gallery floor
  for (const [x, z] of [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1], [0, 2.1], [-2.1, 0], [2.1, 0]]) k.S(0.25, 0.9, 0.25, x, gy + 0.35, z, "#3a3a44");
  k.S(4.6, 0.2, 0.2, 0, gy + 1.15, 2.1, "#3a3a44"); k.S(0.2, 0.2, 4.6, -2.1, gy + 1.15, 0, "#3a3a44"); k.S(0.2, 0.2, 4.6, 2.1, gy + 1.15, 0, "#3a3a44");
  k.S(2.2, 1.6, 2.2, 0, gy + 0.35, 0, "#ffe27a"); // the lantern room, lit
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) k.S(0.3, 1.6, 0.3, x, gy + 0.35, z, "#3a3a44");
  k.S(1.2, 1.0, 0.1, 0, gy + 0.6, 1.1, "#fffbe0"); // a bright patch on the glass
  k.S(2.8, 0.35, 2.8, 0, gy + 1.95, 0, "#a81e26"); k.S(2.1, 0.5, 2.1, 0, gy + 2.3, 0, "#c8262f"); k.S(1.2, 0.5, 1.2, 0, gy + 2.8, 0, "#c8262f"); k.S(0.35, 0.8, 0.35, 0, gy + 3.3, 0, GOLD); // the dome
  k.L(2.6, 0.7, 0.4, -3.2, gy + 0.55, 0.3, "#fff0a0"); k.L(2.0, 0.4, 0.4, -4.9, gy + 0.7, 0.3, "#ffe97a"); // the beams
  k.L(2.6, 0.7, 0.4, 3.2, gy + 0.55, 0.3, "#fff0a0"); k.L(2.0, 0.4, 0.4, 4.9, gy + 0.7, 0.3, "#ffe97a");
}

// sailboat: a wooden hull with a red stripe on a patch of waves, a mast with a big sail, a jib and a flag
function sailboat(k) {
  k.S(8.4, 0.5, 3.4, 0, 0, 0, "#3f86c6"); k.S(7.0, 0.3, 2.6, 0, 0.5, 0, "#6fb2e4"); // the sea
  for (const [x, z] of [[-3.2, 1.2], [2.8, -1.1], [0.6, 1.3], [-1.6, -1.2]]) k.S(1.3, 0.2, 0.35, x, 0.8, z, "#ffffff"); // the foam
  k.S(4.2, 0.5, 1.5, 0, 0.6, 0, "#6a4528"); k.S(5.0, 0.55, 1.8, 0, 1.1, 0, "#9a6a3c"); k.S(5.6, 0.5, 2.0, 0, 1.65, 0, "#b27a46"); // the hull
  k.S(5.62, 0.2, 2.02, 0, 1.75, 0, "#c8262f"); k.S(1.0, 0.5, 1.4, 3.1, 1.65, 0, "#b27a46"); k.S(0.7, 0.4, 1.0, 3.6, 1.7, 0, "#b27a46"); // the red stripe, the bow
  k.S(0.3, 7.4, 0.3, 0, 2.15, 0, "#5a3a22"); // the mast
  const rows = 8; // the big sail: a stair-step triangle
  for (let i = 0; i < rows; i++) k.S(2.6 - i * 0.3, 0.6, 0.16, -0.25 - (2.6 - i * 0.3) / 2 + 0.15 + 0.15, 2.5 + i * 0.6, 0.1, i % 2 ? "#f6f1e6" : "#ffffff");
  for (let i = 0; i < 6; i++) k.S(1.8 - i * 0.3, 0.6, 0.14, 0.35 + (1.8 - i * 0.3) / 2, 2.5 + i * 0.6, -0.05, "#ece5d4"); // the jib
  k.S(0.9, 0.55, 0.16, 0.45, 9.7, 0, "#c8262f"); k.S(0.2, 0.2, 0.2, 0, 9.55, 0, GOLD); // the flag and the mast top
  k.S(2.8, 0.2, 0.2, -1.3, 2.2, 0.1, "#5a3a22"); // the boom
}

// icon-lamp: a gold stand with an arm and a red glass lamp on a chain with a warm flame, as in the Byzantine icon corner
function iconLamp(k) {
  k.S(2.6, 0.4, 2.6, 0, 0, 0, DARK_WOOD); k.S(1.8, 0.4, 1.8, 0, 0.4, 0, "#6a4a38"); // the base
  k.S(0.45, 8.2, 0.45, -1.0, 0.8, 0, GOLD); // the post
  k.S(0.7, 0.5, 0.7, -1.0, 0.8, 0, "#b38a28"); k.S(0.7, 0.5, 0.7, -1.0, 9.0, 0, "#b38a28");
  k.S(3.0, 0.4, 0.4, 0.4, 9.2, 0, GOLD); k.S(0.5, 0.5, 0.5, 1.8, 9.6, 0, GOLD); // the arm, and a little ball at its end
  k.S(0.18, 2.0, 0.18, 1.8, 7.2, 0, "#8a6a22"); // the chain
  k.S(2.4, 0.4, 2.4, 1.8, 6.6, 0, GOLD); k.S(1.5, 0.4, 1.5, 1.8, 6.3, 0, GOLD); // the lamp's cap
  k.S(2.2, 1.8, 2.2, 1.8, 4.5, 0, "#c8262f"); k.S(1.3, 1.3, 2.25, 1.8, 4.75, 0, "#ffb02e"); k.S(2.25, 1.3, 1.3, 1.8, 4.75, 0, "#ffb02e"); k.S(0.7, 0.7, 2.3, 1.8, 5.0, 0, "#fff0a0"); // red glass, flame
  k.S(2.4, 0.3, 2.4, 1.8, 4.2, 0, GOLD); k.S(0.6, 0.5, 0.6, 1.8, 3.7, 0, GOLD);
}

// quill-inkwell: a sheet of parchment, a dark blue inkwell and a white feather quill leaning in it
function quillInkwell(k) {
  k.S(7.0, 0.25, 5.4, 0, 0, 0, "#fbf3dc"); k.S(7.0, 0.1, 0.4, 0, 0.25, -2.5, "#e8d9b0"); // the parchment
  for (let i = 0; i < 4; i++) k.S(3.0, 0.08, 0.2, 1.4, 0.25, -1.4 + i * 0.7, "#7a5a3a"); // lines of writing
  k.S(2.4, 0.2, 2.4, -2.0, 0.25, 0.4, "#3a2a40"); // ink pot: base
  k.S(2.0, 1.4, 2.0, -2.0, 0.45, 0.4, "#24325a"); k.S(1.7, 0.2, 1.7, -2.0, 1.85, 0.4, "#1a2444"); // the glass body with a dark top
  k.S(0.5, 1.1, 0.12, -2.4, 0.7, 1.42, "#5f7ac0"); // a shine
  k.S(1.0, 0.4, 1.0, -2.0, 2.05, 0.4, "#a8761e"); // the neck
  k.S(0.3, 0.3, 0.3, -2.0, 0.28, 1.5, "#101828"); k.S(0.5, 0.1, 0.4, 0.2, 0.25, 1.4, "#101828"); // a blot
  const vane = [["#ffffff", 1.1], ["#f2efe6", 1.3], ["#ffffff", 1.4], ["#f2efe6", 1.4], ["#ffffff", 1.2], ["#f2efe6", 0.9]];
  vane.forEach(([c, w], i) => k.S(w, 0.75, 0.3, -1.9 + i * 0.5, 2.25 + i * 0.75, 0.4, c)); // the feather rises to the right
  for (let i = 0; i < 6; i++) k.S(0.2, 0.8, 0.34, -2.0 + i * 0.5, 2.2 + i * 0.75, 0.4, "#c9c2b0"); // its spine
  
}

// pilgrim-staff: a tall wooden staff on a mound, a water gourd on a cord and the scallop shell of the Camino
function pilgrimStaff(k) {
  k.S(3.2, 0.5, 2.4, 0, 0, 0, "#6e8a4a"); k.S(2.0, 0.4, 1.6, 0.4, 0.5, 0, STONE); // the ground and a stone
  k.S(0.5, 10.0, 0.5, 0, 0.5, 0, WOOD); k.S(0.55, 0.3, 0.55, 0, 3.5, 0, DARK_WOOD); // the staff
  k.S(0.9, 0.9, 0.9, 0, 10.5, 0, "#8a6238"); k.S(0.9, 0.4, 0.4, 0.55, 9.8, 0, "#8a6238"); k.S(0.45, 0.5, 0.45, 0.95, 9.4, 0, "#8a6238"); // the knob and its hook
  k.S(0.9, 0.2, 0.2, 0, 8.4, 0.38, "#c9a24a"); k.S(0.2, 1.2, 0.2, 0.7, 8.2, 0.4, "#c9a24a"); // the cord ... holding the gourd
  const gx = 0.8, gy = 6.0; // the gourd
  k.S(0.5, 0.5, 0.5, gx, gy + 1.9, 0.4, "#6a4a28"); k.S(0.7, 0.5, 0.7, gx, gy + 1.5, 0.4, "#b8902e");
  k.S(1.0, 0.6, 1.0, gx, gy + 1.0, 0.4, "#c9a24a"); k.S(1.7, 0.9, 1.5, gx, gy, 0.4, "#d6b256"); k.S(1.3, 0.3, 1.2, gx, gy - 0.3, 0.4, "#b8902e");
  k.S(0.5, 0.8, 0.12, gx - 0.4, gy + 0.1, 1.2, "#efd78a");
  const sy = 3.4, sx = -1.4; // the scallop shell, a fan with its hinge down
  k.S(0.9, 0.5, 0.3, sx, sy, 0.6, "#c7b690"); k.S(1.6, 0.45, 0.3, sx, sy + 0.5, 0.6, "#fbf3dc"); k.S(2.3, 0.45, 0.3, sx, sy + 0.95, 0.6, "#f0e4c0");
  k.S(3.0, 0.45, 0.3, sx, sy + 1.4, 0.6, "#fbf3dc"); k.S(3.4, 0.4, 0.3, sx, sy + 1.85, 0.6, "#e6d6a8");
  for (const dx of [-1.2, -0.6, 0, 0.6, 1.2]) k.S(0.14, 1.9, 0.36, sx + dx, sy + 0.4, 0.6, "#b8a678"); // its ridges
  k.S(0.15, 1.2, 0.15, -0.5, 5.3, 0.4, "#c9a24a"); k.S(0.9, 0.15, 0.15, -0.05, 6.45, 0.4, "#c9a24a"); // the shell's string up to the staff
}

// signpost: a post with two arrow boards pointing different ways, a little cross on top and a tuft of grass
function signpost(k) {
  k.S(3.6, 0.5, 2.6, 0, 0, 0, "#6e8a4a"); k.S(1.4, 0.7, 1.2, -1.3, 0.5, 0.2, STONE);
  k.S(0.7, 9.0, 0.7, 0, 0.5, 0, "#6a4528"); k.S(1.0, 0.4, 1.0, 0, 9.5, 0, "#6a4528"); // the post
  k.S(0.3, 1.3, 0.3, 0, 9.9, 0, GOLD); k.S(0.9, 0.3, 0.3, 0, 10.5, 0, GOLD); // the cross
  const board = (y, dir, c1, c2) => { // an arrow board: wide plank and a stepped tip
    k.S(3.6, 1.3, 0.35, dir * 1.0, y, 0.5, c1); k.S(0.7, 0.8, 0.35, dir * 3.15, y + 0.15, 0.5, c1); k.S(0.4, 0.5, 0.35, dir * 3.6, y + 0.3, 0.5, c1);
    k.S(3.0, 0.15, 0.4, dir * 0.9, y + 0.15, 0.5, c2); k.S(2.4, 0.15, 0.4, dir * 0.6, y + 0.8, 0.5, c2); // the painted words, as dark lines
  };
  board(6.6, 1, "#d8b274", "#5a3418"); board(4.6, -1, "#c89a58", "#5a3418");
  k.S(1.0, 0.9, 0.3, 0.2, 2.6, 0.5, "#f6f1e6"); k.S(0.5, 0.4, 0.34, 0.2, 2.85, 0.5, "#c8262f"); // a small plaque
}

// turtle: a domed shell with plates, a head, four feet and a tail (the Mission Garden turtle)
function turtle(k) {
  k.S(3.6, 0.5, 4.6, 0, 0.4, -0.2, "#4a6a36"); // the belly
  k.S(3.4, 0.6, 4.4, 0, 0.9, -0.2, "#5d8a3e"); k.S(2.8, 0.6, 3.6, 0, 1.5, -0.2, "#6f9e4a"); k.S(2.0, 0.5, 2.6, 0, 2.1, -0.2, "#7fae56"); // the shell
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0, 0.4], [-0.8, 1.2], [0.8, 1.2], [0, -1.8]]) k.S(0.9, 0.2, 0.9, x, 2.0 + (z === 0.4 ? 0.6 : 0), z, "#a8c870"); // the plates
  k.S(1.1, 0.3, 1.1, 0, 2.6, -0.2, "#a8c870");
  k.S(1.3, 1.1, 1.3, 0, 0.5, 2.6, "#c8b660"); k.S(1.1, 0.8, 0.5, 0, 0.9, 3.3, "#d6c576"); // the head
  k.S(0.25, 0.25, 0.2, -0.35, 1.45, 3.4, "#1a1a1a"); k.S(0.25, 0.25, 0.2, 0.35, 1.45, 3.4, "#1a1a1a"); k.S(0.5, 0.15, 0.2, 0, 1.05, 3.55, "#8a6a3a");
  k.S(0.9, 0.5, 1.0, 0, 0.5, 1.9, "#b6a456");
  for (const [x, z] of [[-1.8, 1.5], [1.8, 1.5], [-1.8, -2.0], [1.8, -2.0]]) { k.S(1.0, 0.8, 1.1, x, 0, z, "#c8b660"); k.S(0.9, 0.2, 0.3, x, 0, z + 0.55, "#8a7a3a"); }
  k.S(0.5, 0.4, 0.8, 0, 0.5, -2.8, "#b6a456");
}

// corn: three stalks with leaves, golden ears in green husks and tassels, in a bed of earth
function corn(k) {
  k.S(5.2, 0.5, 2.8, 0, 0, 0, "#6a4a30"); k.S(4.2, 0.2, 2.0, 0, 0.5, 0, "#7a5a3a");
  const stalk = (x, z, h, ph) => {
    k.S(0.45, h, 0.45, x, 0.5, z, "#4f8f35");
    for (let i = 0; i < 3; i++) { // long leaves swinging out to each side
      const y = 1.6 + i * (h / 4), s = i % 2 ? 1 : -1, len = 1.8 - i * 0.2;
      k.S(len, 0.25, 0.5, x + s * (len / 2 + 0.2), y, z, "#5aa03e"); k.S(0.9, 0.25, 0.45, x + s * (len + 0.5), y - 0.3, z, "#4f8f35");
    }
    const ey = 0.5 + h * 0.5; // the ear
    k.S(0.9, 1.6, 0.9, x + (ph ? -0.7 : 0.7), ey, z + 0.2, "#6fb04a"); k.S(0.55, 1.0, 0.55, x + (ph ? -0.7 : 0.7), ey + 0.2, z + 0.6, "#f2c64d");
    k.S(0.5, 0.5, 0.5, x + (ph ? -0.7 : 0.7), ey + 1.6, z + 0.2, "#c9a24a");
    k.S(0.7, 0.8, 0.2, x, h + 0.2, z, "#d9b64a"); k.S(0.3, 0.9, 0.3, x, h + 0.5, z, "#c9a24a"); // the tassel
  };
  stalk(-1.5, -0.3, 6.6, 0); stalk(0.2, 0.3, 8.0, 1); stalk(1.8, -0.4, 6.0, 0);
}

// pumpkins: a big orange one, a ribbed small one and a pale one, on a patch of straw with a vine
function pumpkins(k) {
  k.S(7.0, 0.35, 4.2, 0, 0, 0, "#c9a24a"); k.S(5.8, 0.2, 3.4, 0, 0.35, 0, "#d9b25a"); // the straw
  const pumpkin = (x, z, s, c, rib, stem) => {
    k.S(2.4 * s, 0.6 * s, 2.2 * s, x, 0.4, z, rib); k.S(3.2 * s, 1.0 * s, 2.8 * s, x, 0.4 + 0.5 * s, z, c); k.S(2.4 * s, 0.7 * s, 2.2 * s, x, 0.4 + 1.5 * s, z, c);
    for (const dx of [-0.7, 0, 0.7]) k.S(0.2 * s, 1.5 * s, 3.0 * s + 0.1, x + dx * s * 1.1, 0.5 + 0.2 * s, z, rib); // the ribs
    k.S(0.5 * s, 0.7 * s, 0.5 * s, x, 0.4 + 2.2 * s, z, stem); k.S(0.5 * s, 0.3 * s, 0.4 * s, x + 0.3 * s, 0.4 + 2.7 * s, z, stem);
  };
  pumpkin(-1.8, -0.3, 1.3, "#f08a24", "#d0701a", "#4f7a2a");
  pumpkin(1.7, -0.7, 0.9, "#f5a03a", "#d98024", "#4f7a2a");
  pumpkin(0.9, 1.1, 0.8, "#f4ead2", "#d9cfb2", "#6a8a3a");
  k.S(2.4, 0.15, 0.2, 3.0, 0.35, -1.1, "#4f8f35"); k.S(0.9, 0.15, 0.7, 3.7, 0.4, -0.7, "#5aa03e"); k.S(0.9, 0.15, 0.7, 2.2, 0.4, -1.5, "#5aa03e"); // vine and leaves
}

// egg-basket: a woven basket with a handle full of colored eggs and a ribbon, on a tuft of grass
function eggBasket(k) {
  k.S(6.4, 0.3, 4.6, 0, 0, 0, "#6e9a4a"); for (const x of [-2.6, 2.6, -1.0]) k.S(0.3, 0.9, 0.3, x, 0.3, 1.9, "#5a8a3e");
  const eggs = [["#e8453f", -1.4, -0.2], ["#f2c64d", 0.2, 0.5], ["#7fc2e8", 1.5, -0.1], ["#b78be0", -0.4, -0.9], ["#f2a3c4", 0.9, -0.9], ["#8bd08a", -1.5, 0.8]];
  k.S(4.6, 0.7, 2.8, 0, 1.9, 0, "#a8764a"); // the basket's rim hides the egg bottoms
  for (const [c, x, z] of eggs) { k.S(1.1, 1.3, 1.1, x, 2.0, z, c); k.S(0.8, 0.5, 0.8, x, 3.1, z, c); k.S(1.15, 0.2, 1.15, x, 2.5, z, "#ffffff"); } // egg with a stripe
  k.S(4.6, 1.1, 2.8, 0, 0.4, 0, "#b8864f"); k.S(5.0, 0.9, 3.2, 0, 1.3, 0, "#c9965a"); // the woven body (above the eggs' lower half)
  for (let i = 0; i < 6; i++) k.S(0.2, 1.8, 3.25, -2.1 + i * 0.84, 0.5, 0, "#8a5a2e"); // the weave
  k.S(5.04, 0.2, 3.24, 0, 1.55, 0, "#8a5a2e");
  k.S(0.45, 3.0, 0.45, -2.4, 2.1, 0, "#8a5a2e"); k.S(0.45, 3.0, 0.45, 2.4, 2.1, 0, "#8a5a2e"); // the handle
  k.S(1.0, 0.45, 0.45, -2.0, 5.1, 0, "#8a5a2e"); k.S(1.0, 0.45, 0.45, 2.0, 5.1, 0, "#8a5a2e"); k.S(3.2, 0.45, 0.45, 0, 5.3, 0, "#8a5a2e");
  k.S(1.2, 0.8, 0.3, -0.5, 4.5, 0.2, "#e84a8a"); k.S(1.2, 0.8, 0.3, 0.5, 4.5, 0.2, "#e84a8a"); k.S(0.5, 0.5, 0.4, 0, 4.65, 0.2, "#c8266a"); // a bow
}

// ashes-bowl: a clay bowl of ashes on a purple Lenten cloth with gold trim
function ashesBowl(k) {
  k.S(6.4, 0.3, 5.0, 0, 0, 0, "#5a2d82"); k.S(6.5, 0.12, 5.1, 0, 0.3, 0, "#d4a637"); k.S(5.6, 0.12, 4.2, 0, 0.3, 0, "#6c3a98"); // cloth and trim
  for (let i = 0; i < 5; i++) k.S(0.2, 0.1, 4.2, -2.4 + i * 1.2, 0.42, 0, "#4a2270"); // the folds
  k.S(1.8, 0.4, 1.8, 0, 0.42, 0, "#8a5a3a"); // the foot
  k.S(2.6, 0.6, 2.6, 0, 0.82, 0, "#a8683c"); k.S(3.4, 0.7, 3.4, 0, 1.42, 0, "#b8784a"); k.S(3.8, 0.4, 3.8, 0, 2.12, 0, "#c8885a"); // the bowl
  k.S(3.0, 0.2, 3.0, 0, 2.5, 0, "#8a8a8a"); k.S(2.4, 0.3, 2.4, 0, 2.6, 0, "#a8a8ac"); k.S(1.4, 0.3, 1.4, 0.1, 2.9, 0, "#c0c0c4"); // the ashes
  k.S(0.3, 0.12, 1.5, 0.1, 3.1, 0, "#4a4a50"); k.S(1.1, 0.12, 0.3, 0.1, 3.1, -0.2, "#4a4a50"); // a cross marked in the ashes
}

const PROPS = {
  lighthouse: { build: lighthouse },
  sailboat: { build: sailboat },
  "icon-lamp": { build: iconLamp },
  "quill-inkwell": { build: quillInkwell },
  "pilgrim-staff": { build: pilgrimStaff },
  signpost: { build: signpost },
  turtle: { build: turtle },
  corn: { build: corn },
  pumpkins: { build: pumpkins },
  "egg-basket": { build: eggBasket },
  "ashes-bowl": { build: ashesBowl },
};
export const MATCH_KINDS = Object.keys(PROPS);

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function matchVox(kind) {
  if (!PROPS[kind]) return null;
  if (!made.has(kind)) { const k = recorder(); PROPS[kind].build(k); made.set(kind, rasterize(k.boxes, PROPS[kind].ppu ?? 4)); }
  return made.get(kind);
}
