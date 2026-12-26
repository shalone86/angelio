// Any prop, animal, dish or person from the voxel library by a short name, as [x, y(up), z(front), color] cells.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { figureCells } from "../../workshop/scripts/three.mjs";
import { readVox, toScene } from "../../hub/public/js/vox.js";
import { ANIMAL_VARIANTS, VOX_SCALE } from "../../hub/public/games/diorama/animals.js";
import { GARDEN_CRITTERS } from "../../apps/garden/public/js/critters.js";
import { gardenVox, rasterize } from "../../hub/public/games/diorama/garden-props.js";
import { belfryVox } from "../../hub/public/games/diorama/belfry-props.js";
import { churchVox } from "../../hub/public/games/diorama/church-props.js";
import { kitchenVox } from "../../hub/public/games/diorama/kitchen-props.js";
import { matchVox } from "../../hub/public/games/diorama/match-props.js";
import { processionVox } from "../../hub/public/games/diorama/procession-props.js";
import { belltowerVox } from "../../hub/public/games/diorama/belltower-props.js";
import { usherVox } from "../../hub/public/games/diorama/usher-props.js";
import { carryVox } from "../../hub/public/js/carry-props.js";
import { itemVox } from "../../hub/public/games/diorama/items.js";
import { THINGS } from "./things.mjs";
import { STICKER_THINGS } from "./stickers.mjs";
import { WORLD_THINGS } from "./world-things.mjs";
import { LESSON_THINGS } from "./lesson-things.mjs";
import { WORD_THINGS } from "./word-things.mjs";
import { buildFood } from "../../hub/public/js/food-voxels.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const L3 = path.join(ROOT, "hub/public/studio/lesson3d");
const from = (v) => v && v.voxels.map(([x, y, z, c]) => [x - v.size[0] / 2 + 0.5, z + 0.5, -(y - v.size[1] / 2 + 0.5), c]);
const attempt = (fn, k) => { try { return from(fn(k)); } catch { return null; } };
const PEOPLE = {
  boy: ["child-idle", { hair: "#2e1d12", eyes: "#2a1a10", skin: "#a8703e", shirt: "#2f7fd8", belt: "#4a2c1a", shoes: "#4a2c1a" }],
  "boy-think": ["child-think", { hair: "#c98a3c", eyes: "#2a1a10", skin: "#f3cfa4", shirt: "#3fa35a", belt: "#4a2c1a", shoes: "#4a2c1a" }],
  girl: ["child-girl-idle", { hair: "#a8582a", eyes: "#2a1a10", skin: "#f0c69a", dress: "#e0524a", belt: "#ffd9a0", shoes: "#6b3a24" }],
  boy2: ["child-idle", { hair: "#c98a3c", eyes: "#2a1a10", skin: "#f3cfa4", shirt: "#3fa35a", belt: "#4a2c1a", shoes: "#4a2c1a" }],
  girl2: ["child-girl-idle", { hair: "#23160f", eyes: "#2a1a10", skin: "#8a5a34", dress: "#ffc93c", belt: "#ffffff", shoes: "#6b3a24" }],
  "boy-walk": ["child-walk", { hair: "#2e1d12", eyes: "#2a1a10", skin: "#a8703e", shirt: "#2f7fd8", belt: "#4a2c1a", shoes: "#4a2c1a" }],
  "girl-walk": ["child-girl-walk", { hair: "#a8582a", eyes: "#2a1a10", skin: "#f0c69a", dress: "#e0524a", belt: "#ffd9a0", shoes: "#6b3a24" }],
  "boy-kneel": ["child-kneel", { hair: "#2e1d12", eyes: "#2a1a10", skin: "#a8703e", shirt: "#2f7fd8", belt: "#4a2c1a", shoes: "#4a2c1a" }],
  "girl-kneel": ["child-girl-kneel", { hair: "#a8582a", eyes: "#2a1a10", skin: "#f0c69a", dress: "#e0524a", belt: "#ffd9a0", shoes: "#6b3a24" }],
  woman: ["woman-idle", { hair: "#5a341c", eyes: "#2a1a10", skin: "#c98f5e", dress: "#3f8f8a", belt: "#ffd9a0", shoes: "#4a2c1a" }],
  man: ["man-idle", { hair: "#2e1d12", eyes: "#2a1a10", skin: "#e8b58a", shirt: "#3a6ea8", belt: "#4a2c1a", shoes: "#3a2a20" }],
  grandpa: ["grandfather-idle", { eyes: "#2a1a10", skin: "#e8c0a0", shirt: "#6a7a8a", belt: "#4a2c1a", shoes: "#3a2a20" }],
};
/** People from the Studio's variations, for stickers. */
const STUDIO = {
  angel: ["angel-halo-idle", { hair: "#8a5a2e", eyes: "#2a1a10", skin: "#e9bb92" }],
  "angel-pray": ["angel-halo-pray", { hair: "#8a5a2e", eyes: "#2a1a10", skin: "#e9bb92" }],
};
const cache = new Map();
export function piece(name) {
  if (cache.has(name)) return cache.get(name);
  let out = null;
  const file = ["lesson-", "supper-", "town-house-", ""].map((p) => path.join(L3, `${p}${name}.vox`)).find((f) => fs.existsSync(f));
  const animal = [...ANIMAL_VARIANTS, ...GARDEN_CRITTERS].find((a) => a.id === name || a.id === `${name}-a` || a.id === `${name}-b`);
  if (PEOPLE[name]) out = figureCells(...PEOPLE[name])[0].filter((v) => v[3] !== "#3399cc");
  else if (THINGS[name]) out = THINGS[name]();
  else if (STICKER_THINGS[name]) out = STICKER_THINGS[name]();
  else if (WORLD_THINGS[name]) out = WORLD_THINGS[name]();
  else if (LESSON_THINGS[name]) out = LESSON_THINGS[name]();
  else if (WORD_THINGS[name]) out = WORD_THINGS[name]();
  else if (STUDIO[name]) out = figureCells(...STUDIO[name])[0].filter((v) => v[3] !== "#3399cc");
  else if (animal) out = from(rasterize(animal.boxes, VOX_SCALE[animal.kind] ?? 3));
  else if (gardenVox(name)) out = from(gardenVox(name));
  else if (file) out = toScene(readVox(fs.readFileSync(file)));
  else {
    for (const fn of [belfryVox, churchVox, kitchenVox, matchVox, processionVox, belltowerVox, usherVox, carryVox, itemVox]) if ((out = attempt(fn, name))) break;
    if (!out) try { out = from(buildFood(name)); } catch { /* not a dish */ }
  }
  if (!out?.length) throw new Error(`front-pics: nothing called "${name}" in the library`);
  cache.set(name, out);
  return out;
}
