// Procession!'s detailed road things (his ask, Dec 23, 2026: "For procession we need detailed cars, and the marching band"):
// the parked cars in two shapes, after his two car drawings in the Drawings library (`car`: a hood in front of a tall cabin;
// `town-car`: a short nose and a tall boxy cabin), the bakery's delivery truck, and the band's instruments and hats.
// Pure, no DOM. Each thing is box calls on a kit: k.S solid, k.G glass, k.L lit (a lamp), all as (w, h, d, x, y, z, hex) with the
// bottom at y, centered on x and z. Cars and the truck face +x (the way they drive across the road), +z is toward the camera.
// The game builds them (road.js); the diorama, the stickers and his Drawings download make voxels of them (a copy of this file in
// hub/public/games/diorama/road-props.js, kept the same by apps/procession/test/road-props.test.js). His upload with the same slug
// (procession-car, procession-truck, procession-band) wins in the game.
// Boxes sit on a quarter-unit grid, and boxes of different colors never share a face that looks the same way (no flicker).

/** A car's paint: the game paints each car its own color (and the darker and lighter shades of it). */
export const PAINT = { body: "#d9403a", dark: "#a8302b", light: "#ec6c60" };
export const CAR_SHAPES = ["car", "town-car"];
const TIRE = "#24262e", HUB = "#c0c1c5", BOLT = "#6a6e78", CHROME = "#d2d6dc", UNDER = "#2a2c33", GRILLE = "#2a2e3a";
const HEAD = "#fff4c2", TAIL = "#e0483e", PLATE = "#f4efe2", SEAT = "#3b2a22";

/** A wheel at (x, z), its outer face toward `s` (−1 or 1): a round-ish tire, a silver hub, a bolt in the middle. */
function wheel(k, x, z, s) {
  k.S(3.0, 2.5, 1.0, x, 0.5, z, TIRE); k.S(2.0, 3.5, 1.0, x, 0, z, TIRE); // (the same color, so their overlap can't flicker)
  k.S(1.5, 1.5, 0.25, x, 1.0, z + s * 0.625, HUB); k.S(0.5, 0.5, 0.25, x, 1.5, z + s * 0.875, BOLT);
}

/** A parked car. `shape`: "car" (his `car`: a long hood and a cabin set back) or "town-car" (his `town-car`: a short nose and
 * a tall cabin). About 15 long, 8 wide, 7 to 8 high, like the old stand-in. */
export function carBoxes(k, shape = "car") {
  const town = shape === "town-car", { body: B, dark: D, light: Li } = PAINT;
  for (const x of [-4.25, 4.25]) for (const s of [-1, 1]) {
    wheel(k, x, s * 3.75, s);
    k.S(4.0, 0.5, 1.0, x, 3.5, s * 3.75, D); // the fender over it
  }
  k.S(13.0, 1.0, 5.0, 0, 0.5, 0, UNDER); // underneath
  k.S(14.0, 2.25, 6.0, 0, 1.5, 0, B); // the body
  k.S(13.5, 0.5, 6.5, 0, 2.5, 0, D); // a darker stripe along both sides (his drawing's two colors)
  k.S(0.5, 1.0, 6.5, 7.25, 1.25, 0, CHROME); k.S(0.5, 1.0, 6.5, -7.25, 1.25, 0, CHROME); // bumpers
  k.S(0.25, 0.5, 1.5, 7.625, 1.5, 0, PLATE); k.S(0.25, 0.5, 1.5, -7.625, 1.5, 0, PLATE); // number plates
  k.S(0.25, 1.0, 3.0, 7.125, 2.25, 0, GRILLE); k.S(0.25, 0.25, 3.5, 7.125, 3.25, 0, CHROME); // the grille and its chrome
  for (const s of [-1, 1]) {
    k.L(0.25, 0.75, 1.5, 7.125, 2.5, s * 2.25, HEAD); // headlights
    k.L(0.25, 0.75, 1.0, -7.125, 2.5, s * 2.25, TAIL); // tail lights
  }
  // the cabin: glass between pillars under the roof, seats and a steering wheel inside
  const x0 = town ? -6.5 : -4.75, x1 = town ? 3.75 : 2.25, top = town ? 7.25 : 6.0, mid = (x0 + x1) / 2, len = x1 - x0, h = top - 3.75;
  k.G(len, h, 5.0, mid, 3.75, 0);
  for (const s of [-1, 1]) {
    k.S(0.5, h, 0.5, x1 + 0.25, 3.75, s * 2.75, B); k.S(0.5, h, 0.5, x0 - 0.25, 3.75, s * 2.75, B); // front and back pillars
    k.S(0.5, 0.5, 0.5, x1 + 0.25, 4.25, s * 3.25, D); // a side mirror
    k.S(1.0, 0.25, 0.5, town ? 0.5 : 0.25, 3.25, s * 3.5, CHROME); k.S(1.0, 0.25, 0.5, town ? -2.25 : -2.0, 3.25, s * 3.5, CHROME); // door handles
  }
  k.S(0.5, h + 0.5, 5.5, town ? -1.5 : -1.25, 3.5, 0, B); // the pillar between the doors (into the body and the roof)
  k.S(len + 1.0, 0.5, 6.0, mid, top, 0, B); k.S(len, 0.25, 5.0, mid, top + 0.5, 0, Li); // the roof and its shine
  if (town) k.S(len - 2.0, 0.5, 4.0, mid, top + 0.75, 0, D); // a roof rack, like his boxy one
  k.S(1.0, 1.5, 4.5, x0 + 1.25, 3.5, 0, SEAT); k.S(1.0, 1.5, 1.5, x1 - 1.75, 3.5, 1.25, SEAT); k.S(1.0, 1.5, 1.5, x1 - 1.75, 3.5, -1.25, SEAT); // seats
  k.S(0.5, 0.75, 1.0, x1 - 0.75, 4.5, 1.25, UNDER); // the steering wheel
}

/** The bakery's delivery truck: a white box with a blue band and a loaf painted on it, a red cab with a big window, three
 * axles. About 15.5 long, 9 wide, 8.5 high. */
export function truckBoxes(k) {
  const RED = "#d9403a", RED_D = "#a8302b", BOX = "#f5f5f8", BAND = "#3874c4";
  for (const x of [-5.0, -1.75]) for (const s of [-1, 1]) wheel(k, x, s * 3.75, s);
  for (const s of [-1, 1]) { wheel(k, 5.0, s * 3.75, s); k.S(4.0, 0.5, 1.0, 5.0, 3.5, s * 3.75, RED_D); }
  k.S(10.5, 1.0, 6.0, -2.25, 2.75, 0, UNDER); // the frame under the box
  k.S(10.5, 4.25, 8.0, -2.25, 3.75, 0, BOX); // the box
  k.S(10.0, 0.75, 8.5, -2.25, 6.5, 0, BAND); k.S(11.0, 0.5, 8.5, -2.25, 8.0, 0, "#dcdce4"); // the blue band, the top edge
  k.S(3.0, 1.0, 8.5, -2.25, 4.25, 0, "#d9a040"); k.S(2.0, 0.5, 8.5, -2.25, 5.25, 0, "#c48a30"); // a loaf of bread on each side
  for (const y of [4.25, 5.25, 6.25, 7.25]) k.S(0.25, 0.25, 5.0, -7.625, y, 0, "#c9c9d2"); // the roll-up door at the back
  for (const s of [-1, 1]) k.L(0.25, 0.75, 1.0, -7.625, 4.0, s * 3.25, TAIL);
  k.S(0.5, 0.75, 7.0, -7.75, 3.0, 0, CHROME); // the back step
  k.S(4.0, 2.5, 6.5, 5.0, 1.75, 0, RED); // the cab
  k.S(0.5, 2.0, 6.5, 3.25, 4.25, 0, RED); // its back wall
  for (const s of [-1, 1]) k.S(0.5, 2.0, 0.5, 6.25, 4.25, s * 3.0, RED); // the front pillars
  k.G(2.5, 2.0, 5.5, 4.75, 4.25, 0); // the windows
  k.S(3.5, 0.5, 6.5, 4.75, 6.25, 0, RED); k.S(2.5, 0.25, 5.5, 4.75, 6.75, 0, "#ec6c60"); // the roof and its shine
  k.S(1.0, 1.5, 2.0, 4.25, 4.0, 1.5, SEAT); k.S(0.5, 0.75, 1.0, 5.5, 4.75, 1.5, UNDER); // the seat, the wheel
  for (const s of [-1, 1]) k.S(0.5, 0.75, 0.5, 6.25, 5.0, s * 3.5, RED_D); // mirrors
  k.S(0.5, 1.0, 7.0, 7.25, 1.25, 0, CHROME); k.S(0.25, 0.5, 1.5, 7.625, 1.5, 0, PLATE);
  k.S(0.25, 1.25, 4.0, 7.125, 2.5, 0, GRILLE);
  for (const s of [-1, 1]) k.L(0.25, 0.75, 1.0, 7.125, 2.75, s * 2.5, HEAD);
}

// ── the marching band ─────────────────────────────────────────────────────────────────────────────────────────────────────────
// His people (Procession's folk) in the band's colors carry these. A fit: chin (the bottom of the head), top (the top of the
// head), hw (half the width of the head), front (the front of the chest), belt (the belt's height): in his voxels, a person facing +z.
export const BAND_FIT = { chin: 4.0, top: 7.5, hw: 2.0, hd: 2.0, front: 1.0, belt: 2.4 };
export const INSTRUMENTS = ["trumpet", "trombone", "snare", "bass-drum", "tuba", "cymbals", "mace"];
export const BAND_COLORS = { coat: "#c8262f", trim: "#f4efe2", hat: "#c8262f", badge: "#f0c85a", plume: "#f4efe2" };
const BRASS = "#e8b83a", BRASS_D = "#c99a2a", BRASS_L = "#ffd970", SILVER = "#d8dce2";

/** An instrument (one of INSTRUMENTS), held as a marcher holds it, fitted to `f` (BAND_FIT). */
export function instrumentBoxes(k, kind, f = BAND_FIT) {
  const mouth = f.chin + 0.25, z0 = f.front;
  if (kind === "trumpet") {
    k.S(0.5, 0.5, 2.5, 0, mouth, z0 + 1.25, BRASS); k.S(0.5, 0.5, 1.5, 0, mouth - 0.75, z0 + 1.5, BRASS_D); // the pipes
    for (const z of [0.75, 1.25, 1.75]) k.S(0.25, 0.5, 0.25, 0, mouth + 0.5, z0 + z, BRASS_L); // the valves
    k.S(1.5, 1.5, 0.5, 0, mouth - 0.5, z0 + 2.75, BRASS); k.S(1.0, 1.0, 0.25, 0, mouth - 0.25, z0 + 3.125, BRASS_D); // the bell
  } else if (kind === "trombone") {
    k.S(0.5, 0.5, 4.5, 0, mouth, z0 + 2.25, BRASS); k.S(0.5, 0.5, 4.0, 0, mouth - 0.75, z0 + 2.5, BRASS_D); // the slide
    k.S(0.5, 1.25, 0.5, 0, mouth - 0.75, z0 + 4.75, BRASS_L); // its bend
    k.S(0.5, 0.5, 2.0, 0.75, mouth + 0.25, z0 + 1.5, BRASS); k.S(1.75, 1.75, 0.5, 0.75, mouth - 0.5, z0 + 2.75, BRASS); // the bell
  } else if (kind === "snare") {
    k.S(2.75, 0.25, 2.75, 0, f.belt - 1.25, z0 + 1.25, "#c8262f"); k.S(2.5, 1.25, 2.5, 0, f.belt - 1.0, z0 + 1.25, "#f4efe2"); k.S(2.75, 0.5, 2.75, 0, f.belt, z0 + 1.25, "#c8262f"); // hoop, shell, hoop
    k.S(2.25, 0.25, 2.25, 0, f.belt + 0.5, z0 + 1.25, "#fbf7ea"); // the head
    k.S(0.25, 0.25, 1.75, -0.75, f.belt + 1.0, z0 + 1.0, "#a8692f"); k.S(0.25, 0.25, 1.75, 0.75, f.belt + 1.0, z0 + 1.0, "#a8692f"); // the sticks
  } else if (kind === "bass-drum") {
    k.S(2.0, 3.25, 3.25, 0, f.belt - 1.75, z0 + 1.75, "#f4efe2"); // the shell
    for (const s of [-1, 1]) {
      k.S(0.25, 3.5, 3.5, s * 1.125, f.belt - 1.875, z0 + 1.75, "#c8262f"); // the hoops
      k.S(0.25, 2.0, 0.5, s * 1.375, f.belt - 1.25, z0 + 1.75, "#f0c85a"); k.S(0.25, 0.5, 1.5, s * 1.375, f.belt - 0.25, z0 + 1.75, "#f0c85a"); // a gold cross
    }
    k.S(0.25, 0.25, 1.5, 2.0, f.belt + 0.25, z0 + 1.0, "#f4efe2"); k.S(0.75, 0.75, 0.75, 2.0, f.belt - 0.5, z0 + 2.0, "#f4efe2"); // the beater
  } else if (kind === "tuba") {
    const x = f.hw + 0.5;
    k.S(0.75, 3.5, 0.75, x, f.belt - 1.0, 0, BRASS_D); // up the right side
    k.S(0.75, 0.75, 3.0, x, f.belt - 1.75, 0.25, BRASS); // round the waist
    k.S(1.5, 0.75, 0.75, x - 0.25, f.top - 1.5, 0, BRASS); // over the shoulder
    k.S(3.25, 3.25, 0.75, x + 0.75, f.top - 1.75, 0.75, BRASS); k.S(2.25, 2.25, 0.25, x + 0.75, f.top - 1.25, 1.25, BRASS_L); // the big bell
    k.S(1.0, 1.0, 0.25, x + 0.75, f.top - 0.75, 1.5, BRASS_D);
    k.S(0.5, 0.5, 1.0, 0.75, mouth, z0 + 0.5, BRASS); // the mouthpiece
  } else if (kind === "cymbals") {
    for (const s of [-1, 1]) {
      k.S(0.5, 2.25, 2.25, s * (f.hw + 0.5), f.belt - 0.25, z0 + 1.0, BRASS); k.S(0.25, 0.75, 0.75, s * (f.hw + 0.875), f.belt + 0.5, z0 + 1.0, BRASS_D);
    }
  } else if (kind === "mace") {
    const x = f.hw + 0.75;
    k.S(0.5, 9.0, 0.5, x, 0, z0 + 0.5, SILVER); k.S(1.5, 1.5, 1.5, x, 9.0, z0 + 0.5, "#f0c85a"); k.S(0.5, 0.75, 0.5, x, 10.5, z0 + 0.5, "#f0c85a"); // the staff, its ball
    for (const y of [3.0, 6.0]) k.S(0.75, 0.5, 0.75, x, y, z0 + 0.5, "#f0c85a");
  }
}

/** The band's tall hat (a shako) on a head that reaches `f.top`, `f.hw` and `f.hd` wide and deep: it covers the top of the head. */
export function hatBoxes(k, f = BAND_FIT, c = BAND_COLORS, { major = false } = {}) {
  const w = 2 * f.hw + 0.5, d = 2 * f.hd + 0.5, y = f.top - 1.0, h = major ? 3.5 : 2.5;
  k.S(w, h, d, 0, y, 0, c.hat); k.S(w + 0.5, 0.25, d + 0.5, 0, y + h, 0, c.trim); // the hat, its rim
  k.S(w, 0.25, 1.0, 0, y, f.hd + 0.75, "#1b1410"); // the peak
  k.S(1.0, 1.0, 0.25, 0, y + 0.75, f.hd + 0.375, c.badge); // the badge
  k.S(0.5, major ? 2.5 : 1.5, 0.5, 0, y + h + 0.25, 0, c.plume); // the plume
}

/** Every instrument and two hats, three by three, for his Drawings checklist and the diorama (no people). */
export function bandSetBoxes(k) {
  const f = { ...BAND_FIT, front: -1.5 }, at = (i) => [((i % 3) - 1) * 6.5, (Math.floor(i / 3) - 1) * 6];
  INSTRUMENTS.forEach((kind, i) => { const [dx, dz] = at(i); instrumentBoxes(shift(k, dx, 0, dz), kind, f); });
  const [hx, hz] = at(7), [mx, mz] = at(8);
  hatBoxes(shift(k, hx, 1 - BAND_FIT.top, hz), BAND_FIT); hatBoxes(shift(k, mx, 1 - BAND_FIT.top, mz), BAND_FIT, BAND_COLORS, { major: true });
}
// ── his church's grounds (his note, Dec 23: "Give the church a parking lot or grounds area that covers a large area around the
// church to make it look more impressive"): the lamps, benches, walls and parking lines (road.js church-grounds.js lays them out)
const IRON = "#2f3442", STONE_W = "#cfc6b4", CAP = "#e4ddcc", WOOD_B = "#8a5a32";
/** A street lamp on the grounds: a stone foot, an iron post, a lantern head that glows, 9 high. */
export function lampPostBoxes(k) {
  k.S(1.5, 0.75, 1.5, 0, 0, 0, STONE_W); k.S(0.5, 7.5, 0.5, 0, 0.75, 0, IRON);
  k.S(1.5, 0.25, 1.5, 0, 8.25, 0, IRON); k.L(1.0, 1.25, 1.0, 0, 8.5, 0, "#ffe08a"); k.S(1.5, 0.25, 1.5, 0, 9.75, 0, IRON); k.S(0.5, 0.5, 0.5, 0, 10.0, 0, IRON);
}
/** A park bench facing +z: wooden seat and back on iron legs. */
export function benchBoxes(k) {
  for (const x of [-1.75, 1.75]) { k.S(0.25, 1.25, 1.5, x, 0, 0, IRON); k.S(0.25, 2.25, 0.25, x, 1.25, -0.625, IRON); }
  k.S(4.5, 0.25, 1.5, 0, 1.25, 0, WOOD_B); k.S(4.5, 0.75, 0.25, 0, 2.0, -0.625, WOOD_B);
}
/** A low stone wall `len` long along z, with a cap and a pillar at each end. */
export function wallBoxes(k, len) {
  k.S(1.0, 1.5, len, 0, 0, 0, STONE_W); k.S(1.5, 0.25, len, 0, 1.5, 0, CAP);
  for (const z of [-len / 2 + 0.75, len / 2 - 0.75]) { k.S(1.75, 2.25, 1.5, 0, 0, z, STONE_W); k.S(2.0, 0.25, 1.75, 0, 2.25, z, CAP); }
}
/** A corner of the church's parking lot, for his Drawings checklist and the diorama: asphalt with two spaces marked, a parked
 * car, a lamp and a bench on the lawn beside it. */
export function groundsCornerBoxes(k) {
  k.S(16, 0.25, 13, 0, 0, 0, "#4e5766"); k.S(6, 0.25, 13, 11, 0, 0, "#6fae55"); // the lot, the lawn
  for (const z of [-6, 5.5]) k.S(15, 0.25, 0.5, 0.5, 0.25, z, "#f4efe2"); // its lines
  carBoxes(shift(k, 0, 0.25, 0), "car");
  lampPostBoxes(shift(k, 9.5, 0.25, 4.5)); benchBoxes(shift(k, 11.5, 0.25, -2.5));
}
/** A kit that moves every box by (dx, dy). */
export const shift = (k, dx, dy = 0, dz = 0) => ({
  S: (w, h, d, x, y, z, hex) => k.S(w, h, d, x + dx, y + dy, z + dz, hex),
  G: (w, h, d, x, y, z) => k.G(w, h, d, x + dx, y + dy, z + dz),
  L: (w, h, d, x, y, z, hex) => k.L(w, h, d, x + dx, y + dy, z + dz, hex),
});

/** The boxes as a list: [w, h, d, x, y, z, hex, "S" | "G" | "L"] (glass has the color GLASS). */
export const GLASS = "#bfe3ff";
export function listBoxes(build) {
  const out = [], k = { S: (...a) => out.push([...a, "S"]), G: (...a) => out.push([...a, GLASS, "G"]), L: (...a) => out.push([...a, "L"]) };
  build(k); return out;
}
