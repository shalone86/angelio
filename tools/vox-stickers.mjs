// Bakes crisp isometric 3D-shaded SVG stickers into hub/public/stickers/vox/<slug>.svg
// directly from Shalone's MagicaVoxel (.vox) models in art/vox/.
// Run: node tools/vox-stickers.mjs

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readVox } from "../hub/public/js/vox.js";
import { recolor } from "../apps/candles/public/js/looks.js";
import { FOOD_CATALOG, buildFood } from "../hub/public/js/food-voxels.js";
import { writeVox } from "../hub/public/js/voxwrite.js";
import { belfryVox } from "../hub/public/games/diorama/belfry-props.js";
import { gardenVox } from "../hub/public/games/diorama/garden-props.js";
import { churchVox } from "../hub/public/games/diorama/church-props.js";
import { kitchenVox } from "../hub/public/games/diorama/kitchen-props.js";
import { matchVox } from "../hub/public/games/diorama/match-props.js";
import { processionVox } from "../hub/public/games/diorama/procession-props.js";
import { belltowerVox } from "../hub/public/games/diorama/belltower-props.js";
import { usherVox } from "../hub/public/games/diorama/usher-props.js";
import { carryVox } from "../hub/public/js/carry-props.js";
import { PIECES } from "../hub/public/games/diorama/catalog.js";
import { PUBLISHED_VARIATIONS } from "../hub/public/js/published-variations.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = join(ROOT, "art", "vox");
const OUT_DIR = join(ROOT, "hub", "public", "stickers", "vox");

// Fixed character palettes using the exact looks.js markers so every sticker has distinct robes, skin and hair.
export const VOX_MANIFEST = [
  { slug: "priest-bless", src: "priest-bless", name: "Father Blessing", vestment: "#2e8b57",
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414" } },
  { slug: "priest-mass-idle", src: "priest-mass-idle", name: "Father at Mass", vestment: "#f0c84b",
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#2f6db5" } },
  { slug: "priest-idle", src: "priest-idle", name: "Father",
    look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#2a1a10" } },
  { slug: "east-priest-cense", src: "east-priest-cense", name: "Father Censing", vestment: "#c8262f",
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#3f7a4a" } },
  { slug: "east-priest-phelonion-idle", src: "east-priest-phelonion-idle", name: "Eastern Priest", vestment: "#6b3fa0",
    look: { hair: "#8f8f8f", skin: "#f6d7b8", eyes: "#2f6db5" } },
  { slug: "server-candle-idle", src: "server-candle-idle", name: "Candle Server",
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#3f7a4a" } },
  { slug: "server-cross-idle", src: "server-cross-idle", name: "Cross Server",
    look: { hair: "#1b1410", skin: "#9a6442", eyes: "#2a1a10" } },
  { slug: "server-light", src: "server-light", name: "Lighting Server",
    look: { hair: "#d9b25f", skin: "#efc6a0", eyes: "#2f6db5" } },
  { slug: "east-server-ripidion-idle", src: "east-server-ripidion-idle", name: "Ripidion Server",
    look: { hair: "#2e1d12", skin: "#cf9a6c", eyes: "#3b2414" } },
  { slug: "east-server-cross-idle", src: "east-server-cross-idle", name: "Eastern Cross Server",
    look: { hair: "#6b4226", skin: "#e2b085", eyes: "#5a3a1e" } },
  { slug: "child-walk", src: "child-walk", name: "Boy",
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#2e5fa8", belt: "#4a2c1a", shoes: "#1b1410" } },
  { slug: "child-girl-walk", src: "child-girl-walk", name: "Girl",
    look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#3b2414", dress: "#e58fb3", belt: "#f4efe2", shoes: "#4a2c1a" } },
  { slug: "child-kneel", src: "child-kneel", name: "Boy Praying",
    look: { hair: "#d9b25f", skin: "#efc6a0", eyes: "#3f7a4a", shirt: "#2f8a4c", belt: "#4a2c1a", shoes: "#4a2c1a" } },
  { slug: "child-girl-kneel", src: "child-girl-kneel", name: "Girl Praying",
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#5a3a1e", dress: "#6b3fa0", belt: "#e3b341", shoes: "#1b1410" } },
  { slug: "man-walk", src: "man-walk", name: "Man",
    look: { hair: "#1b1410", skin: "#7a4c31", eyes: "#2a1a10", shirt: "#1f3a5f", belt: "#a8692f", shoes: "#1b1410" } },
  { slug: "woman-kneel", src: "woman-kneel", name: "Woman Praying",
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#3b2414", dress: "#2a8a8a", belt: "#f4efe2", shoes: "#4a2c1a" } },
  { slug: "grandfather-idle", src: "grandfather-idle", name: "Grandfather",
    look: { hair: "#ece9e2", skin: "#efc6a0", eyes: "#5f7180", shirt: "#7a5a3a", belt: "#1b1410", shoes: "#1b1410" } },
  { slug: "grandmother-idle", src: "grandmother-idle", name: "Grandmother",
    look: { hair: "#d8d4cc", skin: "#b97f55", eyes: "#3b2414", dress: "#e07a2e", belt: "#4a2c1a", shoes: "#4a2c1a" } },
];

// Bell Tower's towers and props, made in code (hub/public/games/diorama/belfry-props.js) until he uploads his.
export const BELFRY_STICKERS = [
  { slug: "bell-tower-spire", kind: "spire", name: "Stone Spire" },
  { slug: "bell-tower-clock", kind: "clock", name: "Clock Tower" },
  { slug: "bell-tower-eastern", kind: "eastern", name: "Eastern Belfry" },
  { slug: "bell-tower-night", kind: "night", name: "Night Tower" },
  { slug: "bell-tower-bell", kind: "bell", name: "Church Bell" },
  { slug: "bell-tower-board", kind: "board", name: "Wooden Board" },
  { slug: "bell-tower-dove", kind: "dove", name: "White Dove" },
  { slug: "bell-tower-house", kind: "house", name: "Town House" },
];

// Garden Givers' props and animals, made in code (hub/public/games/diorama/garden-props.js) until he uploads his.
export const GARDEN_STICKERS = [
  { slug: "garden-beehive", kind: "beehive", name: "Straw Beehive" },
  { slug: "garden-bee", kind: "bee", name: "Honey Bee" },
  { slug: "garden-butterfly", kind: "butterfly", name: "Butterfly" },
  { slug: "garden-songbird", kind: "songbird", name: "Red Songbird" },
  { slug: "garden-sunflower", kind: "sunflower", name: "Sunflower" },
  { slug: "garden-rose-arch", kind: "rose-arch", name: "Rose Arch" },
  { slug: "garden-fountain", kind: "fountain", name: "Garden Fountain" },
  { slug: "garden-birdhouse", kind: "birdhouse", name: "Bird House" },
  { slug: "garden-bird-table", kind: "bird-table", name: "Bird Table" },
  { slug: "garden-hay-bale", kind: "hay-bale", name: "Hay Bale" },
  { slug: "garden-hen-house", kind: "hen-house", name: "Hen House" },
  { slug: "garden-chick", kind: "chick", name: "Yellow Chick" },
  { slug: "garden-frog", kind: "frog", name: "Pond Frog" },
  { slug: "garden-easter-egg", kind: "easter-egg", name: "Easter Egg" },
  { slug: "garden-mary-shrine", kind: "mary-shrine", name: "Mary's Shrine" },
  { slug: "garden-sword-stone", kind: "sword-stone", name: "Sword in the Stone" },
  { slug: "garden-practice-knight", kind: "practice-knight", name: "Practice Knight" },
  { slug: "garden-windmill", kind: "windmill", name: "Windmill" },
  { slug: "garden-scarecrow", kind: "scarecrow", name: "Scarecrow" },
  { slug: "garden-wheat-sheaf", kind: "wheat-sheaf", name: "Wheat Sheaf" },
  { slug: "garden-mushroom", kind: "mushroom", name: "Red Mushroom" },
  { slug: "garden-snail", kind: "snail", name: "Garden Snail" },
  { slug: "garden-snowman", kind: "snowman", name: "Snowman" },
  { slug: "garden-present", kind: "present", name: "Present" },
  { slug: "garden-hourglass", kind: "hourglass", name: "Hourglass" },
];
// Candle Rack's church decor, made in code (hub/public/games/diorama/church-props.js) until he uploads his.
export const CHURCH_STICKERS = [
  { slug: "church-crib", kind: "crib", name: "Christmas Crib" },
  { slug: "church-roman-mary", kind: "mary", name: "Statue of Mary" },
  { slug: "church-grotto", kind: "grotto", name: "Lourdes Grotto" },
];
// Convent Kitchen's kitchen things, made in code (hub/public/games/diorama/kitchen-props.js) until he uploads his.
// The kitchen cat, the Advent wreath and the bee skep are the diorama's Ginger Tabby, Advent wreath and Straw Beehive: not made twice.
export const KITCHEN_STICKERS = [
  { slug: "kitchen-hearth", kind: "hearth", name: "Brick Hearth" },
  { slug: "kitchen-dome-oven", kind: "dome-oven", name: "Dome Oven" },
  { slug: "kitchen-hanging-pots", kind: "hanging-pots", name: "Pot Rack" },
  { slug: "kitchen-gingerbread-house", kind: "gingerbread-house", name: "Gingerbread House" },
  { slug: "kitchen-joseph-table", kind: "joseph-table", name: "St. Joseph's Table" },
];
// Saints Match's table things, made in code (hub/public/games/diorama/match-props.js) until he uploads his.
// The crib, Advent wreath, Christmas tree, bells, lamb, egg, lantern, candles and book are already diorama pieces: not made twice.
// Procession!'s road things, made in code (hub/public/games/diorama/procession-props.js) until he uploads his.
// Bell Tower's tower things, made in code (hub/public/games/diorama/belltower-props.js) until he uploads his.
export const BELLTOWER_STICKERS = [
  { slug: "belltower-feast-bunting", kind: "feast-bunting", name: "Feast Bunting" },
  { slug: "belltower-seaside-anchor", kind: "seaside-anchor", name: "Seaside Anchor" },
  { slug: "belltower-mission-cactus", kind: "mission-cactus", name: "Mission Cactus" },
  { slug: "belltower-ivy-wall", kind: "ivy-wall", name: "Ivy and Roses Wall" },
  { slug: "belltower-marian-banners", kind: "marian-banners", name: "Marian Banners" },
  { slug: "belltower-painted-bells", kind: "painted-bells", name: "Painted Flower Bells" },
  { slug: "belltower-christmas-bells", kind: "christmas-bells", name: "Christmas Bells" },
  { slug: "belltower-eastern-bells", kind: "eastern-bells", name: "Eastern Bells" },
  { slug: "belltower-copper-bells", kind: "copper-bells", name: "Old Copper Bells" },
];

// Mass Usher's church things, made in code (hub/public/games/diorama/usher-props.js) until he uploads his.
export const USHER_PROP_STICKERS = [
  { slug: "usher-adoration-candles", kind: "adoration-candles", name: "Adoration Candles" },
  { slug: "usher-pew-bows", kind: "pew-bows", name: "Pew with Bows" },
  { slug: "usher-feast-banner-poles", kind: "feast-banner-poles", name: "Feast Banner Poles" },
  { slug: "usher-flower-pots", kind: "flower-pots", name: "Flower Sunday Pots" },
  { slug: "usher-poinsettias", kind: "poinsettias", name: "Poinsettias" },
  { slug: "usher-rough-cross", kind: "rough-cross", name: "Rough Lent Cross" },
  { slug: "usher-lent-branches", kind: "lent-branches", name: "Lent Branches" },
  { slug: "usher-risen-cross", kind: "risen-cross", name: "Risen Cross" },
  { slug: "usher-tetrapod", kind: "tetrapod", name: "Tetrapod" },
  { slug: "usher-rose-bushes", kind: "rose-bushes", name: "Rose Bushes" },
];

export const PROCESSION_STICKERS = [
  { slug: "procession-market-stall", kind: "market-stall", name: "Market Stall" },
  { slug: "procession-market-crates", kind: "market-crates", name: "Market Crates" },
  { slug: "procession-garland-gate", kind: "garland-gate", name: "Garland Gate" },
  { slug: "procession-iron-arch", kind: "iron-arch", name: "Bridge Arch" },
  { slug: "procession-lantern-string", kind: "lantern-string", name: "Lantern String" },
  { slug: "procession-feast-flag", kind: "feast-flag", name: "Feast Flag" },
  { slug: "procession-canopy", kind: "canopy", name: "Procession Canopy" },
  { slug: "procession-mary-float", kind: "mary-float", name: "Mary's Float" },
  { slug: "procession-luminarias", kind: "luminarias", name: "Luminarias" },
  { slug: "procession-flower-carpet", kind: "flower-carpet", name: "Flower Carpet" },
  { slug: "procession-tilma", kind: "tilma", name: "Tilma Standard" },
  { slug: "procession-lily-staff", kind: "lily-staff", name: "Lily Staff" },
  { slug: "procession-icon-standard", kind: "icon-standard", name: "Icon Standard" },
  { slug: "procession-footbridge", kind: "footbridge", name: "Stone Footbridge" },
  { slug: "procession-water-mill", kind: "water-mill", name: "Water Mill Wheel" },
  { slug: "procession-car", kind: "car", name: "Parked Car" },
  { slug: "procession-town-car", kind: "town-car", name: "Town Car" },
  { slug: "procession-truck", kind: "truck", name: "Bakery Truck" },
  { slug: "procession-band-instruments", kind: "band-instruments", name: "Marching Band Instruments" },
  { slug: "procession-church-lot", kind: "church-lot", name: "Church Parking Lot" },
];
export const MATCH_STICKERS = [
  { slug: "match-lighthouse", kind: "lighthouse", name: "Lighthouse" },
  { slug: "match-sailboat", kind: "sailboat", name: "Sailboat" },
  { slug: "match-icon-lamp", kind: "icon-lamp", name: "Icon Lamp" },
  { slug: "match-quill-inkwell", kind: "quill-inkwell", name: "Quill and Inkwell" },
  { slug: "match-pilgrim-staff", kind: "pilgrim-staff", name: "Pilgrim's Staff" },
  { slug: "match-signpost", kind: "signpost", name: "Signpost" },
  { slug: "match-turtle", kind: "turtle", name: "Turtle" },
  { slug: "match-corn", kind: "corn", name: "Corn Stalks" },
  { slug: "match-pumpkins", kind: "pumpkins", name: "Pumpkins" },
  { slug: "match-egg-basket", kind: "egg-basket", name: "Egg Basket" },
  { slug: "match-ashes-bowl", kind: "ashes-bowl", name: "Bowl of Ashes" },
];
// Mass Porter's carried props, made in code (hub/public/js/carry-props.js) until he uploads his.
export const CARRY_STICKERS = [
  { slug: "porter-candle-box", kind: "candle-box", name: "Box of Candles" },
  { slug: "porter-book", kind: "book", name: "Book" },
  { slug: "porter-flour-sack", kind: "flour-sack", name: "Sack of Flour" },
];

// Mass Porter's visitors (16): the same people as the diorama pieces "porter-*": idle pose, same hair/skin/eyes look.
// Their clothes are already baked into hub/public/studio/variations/<slug>.vox.
export const PORTER_STICKERS = PIECES.filter((p) => p.id.startsWith("porter-")).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

// Candle Rack's helpers and people who pray (13): the diorama pieces "candle-helper-*" and "candle-pray-*".
export const CANDLE_STICKERS = PIECES.filter((p) => /^candle-(helper|pray)-/.test(p.id)).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

// Convent Kitchen's chefs (13): the diorama pieces "kitchen-chef-*".
export const CHEF_STICKERS = PIECES.filter((p) => /^kitchen-chef-/.test(p.id)).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

// Bell Tower's four newest ringers (the diorama pieces below): their own slugs.
export const RINGER_STICKERS = PIECES.filter((p) => ["saint-gregory", "saint-romanos", "saint-agatha", "king-david"].includes(p.id)).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

// Jesus, three ways (the diorama pieces below): the everyday Jesus, risen, on the cross.
export const JESUS_STICKERS = PIECES.filter((p) => ["jesus", "jesus-risen", "saint-john-old", "jesus-crucified"].includes(p.id)).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

// Mass Usher's seven ushers who had only stand-ins (the diorama pieces: tools/char-variation.py usher_woman, usher_man).
export const USHER_STICKERS = PIECES.filter((p) => /^usher-/.test(p.id)).map((p) => ({
  slug: p.id, file: PUBLISHED_VARIATIONS[p.vox[0]], name: p.name, look: p.look,
}));

const YAW = 0.48;   // ~27.5 deg around +Y so the front (+Z) and left (-X) faces read together
const PITCH = 0.39; // ~22.3 deg downward tilt
const CY = Math.cos(YAW), SY = Math.sin(YAW);
const CP = Math.cos(PITCH), SP = Math.sin(PITCH);

// Camera basis in scene coords (camX < 0, camY > 0, camZ > 0):
// Only -X, +Y, +Z faces point toward the camera; painter's depth order along camDir has zero cycles.
const CAM = { x: -SY * CP, y: SP, z: CY * CP };

const FACES = [
  {
    // Top (+Y in scene = +1 mvZ)
    dMv: [0, 0, 1],
    light: 1.07,
    corners: [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
  },
  {
    // Front (+Z in scene = -1 mvY)
    dMv: [0, -1, 0],
    light: 0.96,
    corners: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
  },
  {
    // Left (-X in scene = -1 mvX)
    dMv: [-1, 0, 0],
    light: 0.78,
    corners: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]],
  },
];

function shadeHex(hex, mul) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * mul))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

function project(x, y, z) {
  const rx = x * CY + z * SY;
  const rz = -x * SY + z * CY;
  return [rx, -(y * CP - rz * SP)]; // [screenX, svgY]
}

export function renderVoxSvg(voxBytes, { name, look, vestment, rawColor = false, outsideOnly = false, map, boxes }) {
  const vox = readVox(voxBytes);
  const { size: [sx, sy, sz], voxels } = vox.frames[0];
  const filled = new Set(voxels.map(([x, y, z]) => `${x},${y},${z}`));
  // outsideOnly: draw only faces that touch the air outside the model, not the inside of a hollow tower (much smaller files).
  let outside = null;
  if (outsideOnly) {
    outside = new Set(["-1,-1,-1"]);
    const todo = [[-1, -1, -1]];
    while (todo.length) {
      const [x, y, z] = todo.pop();
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const n = [x + dx, y + dy, z + dz], k = n.join(",");
        if (n[0] < -1 || n[1] < -1 || n[2] < -1 || n[0] > sx || n[1] > sy || n[2] > sz || outside.has(k) || filled.has(k)) continue;
        outside.add(k);
        todo.push(n);
      }
    }
  }

  const cubes = voxels.map(([mvx, mvy, mvz, c]) => {
    const x = mvx - sx / 2 + 0.5;
    const y = mvz + 0.5;
    const z = -(mvy - sy / 2 + 0.5);
    const rawHex = vox.palette[c] ?? "#ff00ff";
    const baseHex = rawColor ? rawHex : (rawHex.toLowerCase() === "#00ff00" ? look?.skin : undefined) ?? map?.[rawHex.toLowerCase()] ?? recolor(rawHex, look, vestment); // `map`: an outfit's colors (the game's voxelMap)
    const depth = x * CAM.x + y * CAM.y + z * CAM.z;
    return { mvx, mvy, mvz, x, y, z, baseHex, depth };
  }).sort((a, b) => a.depth - b.depth);

  // Collect projected polygons and measure exact bounds in projection space.
  const polys = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const v of cubes) {
    for (const f of FACES) {
      const nk = `${v.mvx + f.dMv[0]},${v.mvy + f.dMv[1]},${v.mvz + f.dMv[2]}`;
      if (filled.has(nk) || (outside && !outside.has(nk))) continue;
      const pts = f.corners.map(([dx, dy, dz]) => {
        const p = project(v.x + dx, v.y + dy, v.z + dz);
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
        return p;
      });
      polys.push({ fill: shadeHex(v.baseHex, f.light), pts, ...(boxes?.length ? { key: v.depth + 0.5 * (f.dMv[0] * CAM.x + f.dMv[2] * CAM.y - f.dMv[1] * CAM.z) } : {}) });
    }
  }
  // `boxes` (Mass Usher's outfit pieces, outfit-pieces.js): thin boxes {w, h, d, x, y, z, color} in the same scene units (x, z centered, y the bottom),
  // drawn as their three visible faces; with them every face is sorted by its own center, so a cape behind or a band around the body lands in the right order.
  for (const b of boxes ?? []) {
    const [x0, x1, y0, y1, z0, z1] = [b.x - b.w / 2, b.x + b.w / 2, b.y, b.y + b.h, b.z - b.d / 2, b.z + b.d / 2];
    const faces = [
      { light: 1.07, c: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] },
      { light: 0.96, c: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
      { light: 0.78, c: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
    ];
    for (const f of faces) {
      const cx = f.c.reduce((a, p) => a + p[0], 0) / 4, cy = f.c.reduce((a, p) => a + p[1], 0) / 4, cz = f.c.reduce((a, p) => a + p[2], 0) / 4;
      const pts = f.c.map(([x, y, z]) => {
        const q = project(x, y, z);
        if (q[0] < minX) minX = q[0];
        if (q[0] > maxX) maxX = q[0];
        if (q[1] < minY) minY = q[1];
        if (q[1] > maxY) maxY = q[1];
        return q;
      });
      polys.push({ fill: shadeHex(b.color, f.light), pts, key: cx * CAM.x + cy * CAM.y + cz * CAM.z + 0.001 });
    }
  }
  if (boxes?.length) polys.sort((a, b) => a.key - b.key);

  const w = Math.max(1e-3, maxX - minX);
  const h = Math.max(1e-3, maxY - minY);
  const targetW = 50, targetH = 51;
  const scale = Math.min(targetW / w, targetH / h);
  const ox = 32 - ((minX + maxX) / 2) * scale;
  const oy = 31 - ((minY + maxY) / 2) * scale;
  const fmt = (n) => Number(n.toFixed(2));

  // Small files (trip mode saves every sticker): faces drawn one after another in the same color share one <path>, the order kept,
  // so the picture is the same as one <polygon> a face; the stroke's width and join are said once on the group.
  let body = "", run = null, d = "";
  const flush = () => { if (run !== null) body += `<path fill="${run}" stroke="${run}" d="${d}"/>`; };
  for (const { fill, pts } of polys) {
    if (fill !== run) { flush(); run = fill; d = ""; }
    // each face: where it starts, then three short steps (hundredths, no leading zero, no space before a minus)
    const q = pts.map(([px, py]) => [Math.round(fmt(px * scale + ox) * 100), Math.round(fmt(py * scale + oy) * 100)]);
    // every face goes round the same way, so two faces of one <path> that overlap never cut a hole in each other
    let area = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) q.reverse();
    const num = (n) => { const t = String(Math.abs(n) / 100).replace(/^0\./, "."); return (n < 0 ? "-" : "") + t; };
    const pair = (a, b, first) => { const A = num(a), B = num(b); return (first || A[0] === "-" ? "" : " ") + A + (B[0] === "-" ? "" : " ") + B; };
    d += "M" + pair(q[0][0], q[0][1], true) + "l" + [1, 2, 3].map((i) => pair(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], i === 1)).join("") + "z";
  }
  flush();
  body = `<g stroke-width="0.22" stroke-linejoin="round">${body}</g>`;

  const footY = fmt(maxY * scale + oy);
  const shadowRx = fmt(Math.min(20, Math.max(10, (w * scale) * 0.44)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>${String(name).replace(/&/g, "&amp;")}</title><ellipse cx="32" cy="${footY}" rx="${shadowRx}" ry="3.2" fill="#0f172a" opacity="0.16"/>${body}</svg>\n`;
}

// Won only at a course's party in Watch & Sing (apps/watch/public/js/party.js): the course's host, in their own colors, with confetti.
// Never in an app's sticker pool (kit/ui.js VOX_NAMES); the Sticker World knows their names (hub/public/stickers/world.js).
export const PARTY_STICKERS = [
  { slug: "party-pray", file: "variations/east-nun-idle", name: "Sister at the Party", look: { hair: "#111111", eyes: "#2a1a10", skin: "#8a5636" } },
  { slug: "party-believe", file: "uploads/man-beard-idle", name: "Dad at the Party", look: { hair: "#3a2414", eyes: "#2a1a10", skin: "#e2b085", shirt: "#3f6fb0", belt: "#4a2c1a", shoes: "#4a2c1a" } },
  { slug: "party-live", file: "variations/monk-brown-idle", name: "Brother at the Party", map: { "#ff9966": "#4a3122", "#ff9999": "#8f6a3a", "#d8c7a0": "#8f6a3a" }, look: { hair: "#3a2414", eyes: "#2a1a10", skin: "#d8a878" } },
  { slug: "party-celebrate", file: "uploads/woman-idle", name: "Mom at the Party", look: { hair: "#4a2a1a", eyes: "#2a1a10", skin: "#d8a878", dress: "#2f6a4a", belt: "#3a2a20", shoes: "#3a2a20" } },
  { slug: "party-christmas", file: "variations/magi-young-idle", name: "Star Singer at the Party", look: { hair: "#33200f", eyes: "#2a1a10", skin: "#d8a878", shirt: "#8f1d2c" } },
  { slug: "party-easter", file: "uploads/child-girl-idle", name: "Girl in White at the Party", map: { "#3399cc": "#d8a878" }, look: { hair: "#33200f", eyes: "#2a1a10", skin: "#d8a878", dress: "#ffffff", shoes: "#f4f0e8" } },
  { slug: "party-early-church", file: "variations/old-man-idle", name: "Grandpa at the Party", look: { hair: "#b4b4b4", eyes: "#2a1a10", skin: "#8a5638", shirt: "#8c3b46", belt: "#3a2820", shoes: "#3a2a20" } },
  { slug: "party-middle-ages", file: "variations/monk-white-idle", name: "Irish Monk at the Party", tonsure: "crown", map: { "#efefea": "#e2d2ac", "#1c1c22": "#cbb88e", "#111111": "#7a5232" }, look: { eyes: "#2a1a10", hair: "#b8562a", skin: "#f4ccaa" } },   // Grandpa is already the Early Church's
  { slug: "party-missions-and-reform", file: "uploads/man-idle", name: "Guitar Player at the Party", map: { "#3399cc": "#a8703e" }, look: { hair: "#1a1210", eyes: "#2a1a10", skin: "#a8703e", shirt: "#fbf4e2", belt: "#d8304a", shoes: "#5a4030" } },
  { slug: "party-modern", file: "variations/swiss-guard-idle", name: "Swiss Guard at the Party", look: { eyes: "#2a1a10", hair: "#8a4a24", skin: "#f0c69a" } },
  { slug: "party-saints", file: "variations/saint-martha-idle", name: "Saint Martha at the Party", look: { hair: "#4a2c1a", eyes: "#2a1a10", skin: "#c89060" } },
  { slug: "party-knights", file: "variations/joan-armor-idle", name: "Saint Joan at the Party", look: { hair: "#4a2c18", eyes: "#2a1a10", skin: "#f0c69a" } },
  { slug: "party-world", file: "variations/saint-bakhita-idle", name: "Saint Josephine at the Party", look: { eyes: "#2a1a10", skin: "#6f4329" } },
];
const CONFETTI = [[7, 14, "#f2b632"], [13, 27, "#e5484d"], [5, 40, "#1d7fe0"], [12, 49, "#1ea55b"], [18, 8, "#7c5cff"], [56, 12, "#e5484d"], [51, 24, "#1ea55b"], [59, 36, "#f2b632"], [52, 47, "#7c5cff"], [46, 6, "#1d7fe0"]]
  .map(([x, y, c], i) => `<rect x="${x - 1.6}" y="${y - 1.6}" width="3.2" height="3.2" rx=".5" fill="${c}" transform="rotate(${(i * 37) % 90} ${x} ${y})"/>`).join("");
export const partySticker = (p) => {
  const file = p.file.startsWith("uploads/") ? join(SRC_DIR, `${p.file.slice(8)}.vox`) : join(ROOT, "hub", "public", "studio", `${p.file}.vox`);
  return renderVoxSvg(readFileSync(file), p).replace("</title>", `</title>${CONFETTI}`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const p of PARTY_STICKERS) writeFileSync(join(OUT_DIR, `${p.slug}.svg`), partySticker(p), "utf8");
  if (process.argv.includes("--party")) process.exit(0);   // just these
  mkdirSync(OUT_DIR, { recursive: true });
  for (const item of VOX_MANIFEST) {
    const bytes = readFileSync(join(SRC_DIR, `${item.src}.vox`));
    const svg = renderVoxSvg(bytes, item);
    writeFileSync(join(OUT_DIR, `${item.slug}.svg`), svg, "utf8");
  }
  const foods = FOOD_CATALOG.filter((f) => f.id !== "burnt_lump");
  for (const f of foods) {
    const model = buildFood(f.id);
    const bytes = writeVox(model.size, model.voxels);
    const svg = renderVoxSvg(bytes, { name: f.name, rawColor: true });
    writeFileSync(join(OUT_DIR, `${f.slug}.svg`), svg, "utf8");
  }
  for (const b of BELFRY_STICKERS) {
    const { size, voxels } = belfryVox(b.kind);
    writeFileSync(join(OUT_DIR, `${b.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: b.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const g of GARDEN_STICKERS) {
    const { size, voxels } = gardenVox(g.kind);
    writeFileSync(join(OUT_DIR, `${g.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: g.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of CHURCH_STICKERS) {
    const { size, voxels } = churchVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of KITCHEN_STICKERS) {
    const { size, voxels } = kitchenVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of MATCH_STICKERS) {
    const { size, voxels } = matchVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of BELLTOWER_STICKERS) {
    const { size, voxels } = belltowerVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of USHER_PROP_STICKERS) {
    const { size, voxels } = usherVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of PROCESSION_STICKERS) {
    const { size, voxels } = processionVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const c of CARRY_STICKERS) {
    const { size, voxels } = carryVox(c.kind);
    writeFileSync(join(OUT_DIR, `${c.slug}.svg`), renderVoxSvg(writeVox(size, voxels), { name: c.name, rawColor: true, outsideOnly: true }), "utf8");
  }
  for (const v of [...PORTER_STICKERS, ...CANDLE_STICKERS, ...CHEF_STICKERS, ...RINGER_STICKERS, ...USHER_STICKERS, ...JESUS_STICKERS]) {
    const bytes = readFileSync(join(ROOT, "hub", "public", "studio", "variations", `${v.file}.vox`));
    writeFileSync(join(OUT_DIR, `${v.slug}.svg`), renderVoxSvg(bytes, { name: v.name, look: v.look }), "utf8");
  }
  console.log(`Generated ${VOX_MANIFEST.length + foods.length + BELFRY_STICKERS.length + GARDEN_STICKERS.length + CHURCH_STICKERS.length + KITCHEN_STICKERS.length + MATCH_STICKERS.length + PROCESSION_STICKERS.length + BELLTOWER_STICKERS.length + USHER_PROP_STICKERS.length + CARRY_STICKERS.length + PORTER_STICKERS.length + CANDLE_STICKERS.length + CHEF_STICKERS.length + RINGER_STICKERS.length + USHER_STICKERS.length} voxel stickers in ${OUT_DIR}`);
}
