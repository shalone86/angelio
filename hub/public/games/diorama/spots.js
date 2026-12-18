// Spots to decorate on a world's backdrop (pure, no DOM): a bell in the steeple, a dove on the roof, a wreath on the door.
// Every backdrop has the same six spots (SPOT_IDS), so a decoration keeps its place when his own backdrop replaces ours.
// Here: which spots there are, what fits on each, and about where they are. The scene (findSpots in scene.js) then finds
// the real surface at that place, so nothing floats or sinks in, on our backdrops and on his uploads alike.
import { pieceById } from "./catalog.js";
import { animalKind } from "./rules.js";

/** hang: swings from its top; wall: flat on the front; roof: stands on top. */
export const SPOT_KIND = { bell: "hang", "roof-left": "roof", "roof-right": "roof", door: "wall", "wall-left": "wall", "wall-right": "wall" };
export const SPOT_IDS = Object.keys(SPOT_KIND);

const ANY = ["hang", "wall", "roof"];
const FITS = { // the owner's picks (Dec 15, 2026, from the decoration picker), then the seasonal decorations
  "prop-bell-tower": ["hang", "roof"], "prop-lamp": ["roof"], "prop-lantern": ["roof", "wall"], "prop-lantern-post": ["roof", "wall"],
  "prop-stone-spire": ["roof"], "prop-clock-tower": ["roof"], "prop-eastern-belfry": ["roof"], "prop-night-tower": ["roof"],
  "prop-church-bell": ANY, "prop-dove": ["hang", "roof"],
  "prop-garden-songbird": ["roof"], "prop-garden-chick": ["roof"], "prop-garden-frog": ["roof"], "prop-garden-snail": ["roof"], "prop-garden-bee": ["roof", "wall"],
  "prop-garden-butterfly": ["roof", "wall"], "prop-garden-birdhouse": ["roof", "wall"], "prop-garden-present": ["roof"], "prop-garden-easter-egg": ["roof"], "prop-garden-mushroom": ["roof"],
  "decor-wreath": ["hang", "wall"], "decor-banner": ["hang", "wall"], "decor-lantern": ["hang", "wall"],
  "decor-flower-box": ["wall", "roof"], "decor-weathervane": ["roof"],
  "item-bouquet": ["wall", "roof"], "item-basket": ["roof"], "item-votive": ["roof"], "item-taper": ["roof"], "item-cross": ["hang", "roof"],
  "season-advent-wreath": ["roof"], "season-advent-door-wreath": ["hang", "wall"], "season-jesse-tree": ["roof"],
  "season-bethlehem-star": ["hang", "roof"], "season-christmas-tree": ["roof"],
  "season-jack-o-lantern": ["roof"], "season-pumpkins": ["roof"], "season-saints-banner": ["hang", "wall"],
  "season-veiled-cross": ["hang", "roof"], "season-crown-thorns": ["hang", "wall"], "season-palms": ["wall", "roof"],
  "season-lilies": ["roof"], "season-paschal-candle": ["roof"], "season-pascha-basket": ["roof"], "season-easter-banner": ["hang", "wall"],
};
const ROOF_ANIMALS = new Set(["cat", "chicken", "duck", "goose", "mouse", "rabbit"]);

/** Can this piece go on this spot? (People, big things and holy things stay on the floor.) */
export function fitsSpot(pieceIn, spotId) {
  const p = typeof pieceIn === "string" ? pieceById(pieceIn) : pieceIn;
  const kind = SPOT_KIND[spotId];
  if (!p || !kind) return false;
  return (FITS[p.id] ?? (ROOF_ANIMALS.has(animalKind(p)) ? ["roof"] : [])).includes(kind);
}

/** The spots still free for a piece on one stage. `moving`: the uid being moved (its own spot counts as taken). */
export const openSpots = (items, pieceId) => {
  const taken = new Set((items ?? []).map((x) => x.spot).filter(Boolean));
  return SPOT_IDS.filter((id) => !taken.has(id) && fitsSpot(pieceId, id));
};

// About where each spot is, per style: x across, y the middle height (walls), s the most room (width and height).
// `hang: [x, y, z]` is the exact point under a beam (z counted from the back wall). Roofs need only x (`under`: the roof below this height, for a gate in front
// of a rainbow or a mountain).
const L = (bell, roofs, door, walls, under) => ({
  bell, "roof-left": { x: roofs[0], s: 7, under }, "roof-right": { x: roofs[1], s: 7, under }, door, "wall-left": walls[0], "wall-right": walls[1],
});
const pair = (x, y, s) => [{ x: -x, y, s }, { x, y, s }];
export const LAYOUTS = {
  chapel: L({ hang: [0, 26.2, 0.6], s: 6.4 }, [-22, 22], { x: 0, y: 5.6, s: 6 }, pair(9.2, 8.5, 5.6)),
  byzantine: L({ x: -6.4, y: 22.8, s: 6 }, [-24, 24], { x: 0, y: 12, s: 4 }, pair(31, 7, 5.4)),
  garden: L({ hang: [0, 15.6, 1], s: 6.5 }, [-28, 28], { x: 0, y: 2.6, s: 4.6 }, pair(14, 11, 5)),
  courtyard: L({ hang: [9, 11.8, 0], s: 6.5 }, [-27, 27], { x: 0, y: 8, s: 5.5 }, pair(18, 8, 5.5)),
  meadow: L({ hang: [0, 13.6, -1.6], s: 6.5 }, [-22, 22], { x: 0, y: 3, s: 4.4 }, pair(24, 3, 4.4)),
  hall: L({ x: 0, y: 16.6, s: 5 }, [-29, 29], { x: 0, y: 8.3, s: 4 }, pair(15.5, 6.6, 6)),
  snow: L({ hang: [0, 23.4, 0.2], s: 6 }, [-30, 26], { x: 0, y: 6, s: 6.5 }, pair(28, 4.6, 4)),
  hilltop: L({ x: 0, y: 17.4, s: 4.6 }, [-20, 20], { x: 0, y: 13.2, s: 2.8 }, pair(20, 6.5, 6)),
  moon: L({ x: -12, y: 4.6, s: 5.4 }, [-28, 28], { x: 0, y: 21, s: 7 }, pair(28, 5.5, 5.5)),
  clouds: L({ hang: [0, 10.5, 1], s: 6.5 }, [-7, 7], { x: 0, y: 26, s: 7 }, pair(7, 5.4, 4.4), 16),
  cabin: L({ x: -10, y: 8.9, s: 4.4 }, [-17, 20], { x: -10, y: 4.2, s: 3.6 }, [{ x: -17, y: 8.9, s: 4 }, { x: -3, y: 8.9, s: 4 }]),
  suburb: L({ x: -13, y: 6.6, s: 5 }, [-27, 25], { x: 0, y: 6.4, s: 4 }, pair(26, 6.2, 4)),
  fuji: L({ hang: [0, 9.6, 2], s: 6 }, [-9, 9], { x: 0, y: 20.5, s: 6 }, pair(8, 5.6, 4.6), 18),
  islands: L({ x: 0, y: 10, s: 5 }, [-25.9, 25.9], { x: 0, y: 3.4, s: 5 }, pair(10, 4, 5)),
  theater: L({ x: 0, y: 22, s: 7 }, [-20, 20], { x: 0, y: 10, s: 7 }, pair(30, 9, 7)),
};

/** The same six spots guessed from a backdrop's own shape (his uploaded .vox). `tops`: [[x, height], …] across it. */
export function autoLayout(tops) {
  const solid = (tops ?? []).filter(([, h]) => h > 1.5);
  if (!solid.length) return null;
  const xs = solid.map((t) => t[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), mid = (x0 + x1) / 2, w = x1 - x0;
  const topAt = (x) => solid.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a))[1];
  const nearest = (x) => solid.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a))[0];
  // The bell goes near the top of the tallest part in the middle (the one nearest the center when several tie).
  const middle = solid.filter(([x]) => Math.abs(x - mid) <= w * 0.3);
  const peak = (middle.length ? middle : solid).reduce((a, b) => (b[1] > a[1] + 0.2 || (Math.abs(b[1] - a[1]) <= 0.2 && Math.abs(b[0] - mid) < Math.abs(a[0] - mid)) ? b : a));
  const wall = (x, s) => { const at = nearest(x); return { x: at, y: Math.max(s / 2 + 0.3, Math.min(8, topAt(at) * 0.45)), s }; };
  const bell = { x: peak[0], y: Math.max(3.4, peak[1] - 5.5), s: 6 };
  const door = wall(mid, 5.5);
  if (Math.abs(door.x - bell.x) < 6 && bell.y - door.y < 6.2) door.x = nearest(bell.x + 8);
  return L(bell, [nearest(mid - w * 0.32), nearest(mid + w * 0.32)], door, [wall(mid - w * 0.2, 5.5), wall(mid + w * 0.2, 5.5)]);
}
