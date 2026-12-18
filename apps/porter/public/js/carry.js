// What people carry through the gate (Dec 2026, his wish): the bread lady holds bread, the candle man a box of candles,
// brothers going to the garden an empty basket and Brother Francis a full one coming back… Each prop is on his Drawings
// checklist under its slug, with the game's own voxels to download; his upload with that slug wins. Pure: tested in test/carry.test.js.
import { itemVox } from "./items.js";
import { carryVox } from "./carry-props.js";

/** kind → where its voxels come from, which of his uploads replaces it, and how it sits in front of a person (8 tall). */
export const CARRY = {
  basket: { slug: "garden-basket", make: () => itemVox("basket"), y: 1.4 },
  "empty-basket": { slug: "garden-basket", make: () => emptyBasket(), y: 1.4 },
  bread: { slug: "diorama-bread", make: () => itemVox("bread"), y: 3.0 },
  flowers: { slug: "diorama-bouquet", make: () => itemVox("bouquet"), y: 2.0, scale: 0.8 },
  "candle-box": { slug: "porter-candle-box", make: () => carryVox("candle-box"), y: 1.8 },
  book: { slug: "porter-book", make: () => carryVox("book"), y: 2.8, scale: 0.8 },
  "flour-sack": { slug: "porter-flour-sack", make: () => carryVox("flour-sack"), y: 1.6, scale: 0.9 }, // the bakery brother's sack of flour (his Drawings checklist: porter-flour-sack)
};
/** Every upload the game asks for, so loadModels fetches them. */
export const CARRY_SLUGS = [...new Set(Object.values(CARRY).map((c) => c.slug))];

/** The harvest basket with its fruit taken out (on the way to the garden it's still empty). */
function emptyBasket() {
  const v = itemVox("basket");
  return { size: v.size, voxels: v.voxels.filter(([x, , z]) => z !== 3 || x === 0 || x === 4) };
}

/** The voxels to draw for a carried prop: his upload ({vox} from loadModels) when he has made one, else the game's own. */
export function carryVoxels(kind, models = {}) {
  const c = CARRY[kind];
  if (!c) return null;
  const up = models[c.slug]?.vox;
  if (up?.frames?.[0]) {
    const f = up.frames[0];
    return { size: f.size, voxels: f.voxels.map(([x, y, z, i]) => [x, y, z, up.palette[i] ?? "#ff00ff"]), mine: true };
  }
  return { ...c.make(), mine: false };
}

/** Where a carried prop sits on a person (their own units: 8 tall, about 4 deep, facing +z): in front, at hand height.
 * His uploads can be bigger than the game's (the checklist gives him 8 × 8), so a big one is shrunk to fit the hands. */
export function carrySpot(kind, size) {
  const c = CARRY[kind] ?? {};
  const big = Math.max(...size);
  const scale = (c.scale ?? 1) * (big > 7 ? 6 / big : 1);
  return { scale, y: c.y ?? 2.6, z: 1.2 + (size[1] * scale) / 2 };
}

/** Where a prop sits on a brother who walks AWAY from the camera (an outgoing brother): his front is turned from us, so what he is
 * doing is held out at his side instead (the camera, high above the gate, sees past his shoulder). A bit forward of his middle,
 * at hip height, clear of his body (which is about 4 wide). */
export function carrySide(kind, size) {
  const { scale, y } = carrySpot(kind, size);
  return { scale, y: Math.max(y, 1.6), x: 2.0 + 0.5 + (size[0] * scale) / 2, z: 0.4 };
}
