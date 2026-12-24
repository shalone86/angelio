// Side streets off the road (Procession!; his note, Dec 23: "cars go thru the houses when they drive off and there's no road or
// side street for them, people also walk off through the houses", and on River Crossing "the cats and dogs and people just walk
// across the water to get away"). Pure, no DOM, shared by the game (procession.js) and the roadside (decor.js, decor-stages.js).
//  - The road's tiles (decor.js: TILES of TILE_LEN, tile i at TOP + ((i * TILE_LEN + dist) mod SPAN)) meet at seams; a side
//    street runs off the road at a seam, STREET_HALF either side of it, on the sides the stage has streets on.
//  - River Crossing has the river on its left, so its streets are on the right only, and none at the canal (tile 0).
//  - Anything that gets out of the way (a car, a person, a dog, the band...) goes along the road's edge to the nearest street and
//    out down it, never over the verge, through a house or across the water.

export const TILE_LEN = 48, TILES = 5, SPAN = TILE_LEN * TILES, TOP = -170;
export const STREET_HALF = 7;          // a street is 14 wide: a car is about 9.5 across
export const STREET_FROM = 30.2;       // where it leaves the road (the tarmac's edge)

/** The sides a stage's streets are on (-1 left, 1 right). */
export const streetSides = (stageId) => (stageId === "river" ? [1] : [-1, 1]);
/** Which seams have a street: seam i is where tile i starts (and tile i - 1 ends). */
export const streetSeams = (stageId) => (stageId === "river" ? [2, 3, 4] : [0, 1, 2, 3, 4]);

/** A tile's street strips, in its own z (0..TILE_LEN): [{ side, z0, z1 }]. */
export function tileStreets(stageId, idx) {
  const seams = streetSeams(stageId), out = [];
  for (const side of streetSides(stageId)) {
    if (seams.includes(idx % TILES)) out.push({ side, z0: -1, z1: STREET_HALF });
    if (seams.includes((idx + 1) % TILES)) out.push({ side, z0: TILE_LEN - STREET_HALF, z1: TILE_LEN + 1 });
  }
  return out;
}

/** Where the streets' middles are on the road now (world z), for the road scrolled `dist`. */
export function streetZs(stageId, dist) {
  const off = ((dist % SPAN) + SPAN) % SPAN;
  return streetSeams(stageId).map((i) => TOP + ((i * TILE_LEN + off) % SPAN));
}

/** The street nearest to z (world). */
export function nearestStreet(stageId, dist, z) {
  let best = null;
  for (const s of streetZs(stageId, dist)) for (const w of [s - SPAN, s, s + SPAN]) if (best == null || Math.abs(w - z) < Math.abs(best - z)) best = w;
  return best;
}
