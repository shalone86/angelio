// Which sculpted Porter dog or cat a road obstacle is, and how big it is on the road. Pure (no three.js here) so tests can run it.
import { variantsOf } from "./animals.js";

/** Commons turn up most; the special and rare ones now and then (like Monastery Porter's own animals). */
export const RARITY_WEIGHT = { common: 5, special: 2, rare: 2 };
/** How long (game units, nose to tail) each road animal should be: the cat is smaller than the dog, like the old stand-ins. */
export const ROAD_LENGTH = { dog: 8.5, cat: 6, goose: 7.5 };
/** Length of one particular variant when it differs from its kind: the gosling is half a goose (a kitten: 4.4, below). */
export const ROAD_LENGTH_BY_ID = { "goose-d": 4.4 };

export function pickVariant(kind, rand = Math.random) {
  const list = variantsOf(kind);
  if (!list.length) return null;
  const w = (v) => RARITY_WEIGHT[v.rarity] ?? 2;
  let r = rand() * list.reduce((s, v) => s + w(v), 0);
  for (const v of list) { r -= w(v); if (r < 0) return v; }
  return list[list.length - 1];
}

/** Scale that makes a built animal (bounds.d is its length on z) the road length for its kind. */
export const roadScale = (kind, bounds, id = null) => (ROAD_LENGTH_BY_ID[id] ?? (/kitten/.test(id ?? "") ? 4.4 : null) ?? ROAD_LENGTH[kind] ?? 8) / Math.max(1, bounds?.d ?? 1);
