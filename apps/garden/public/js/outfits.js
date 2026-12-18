// Garden Givers outfits: each style's hat and clothes as real voxels on his monk and nun (apps/garden).
// They are added to every frame of the drawing, placed from the eyes, so a hat follows the head when it drops on
// idle and walk frame 2 (before Dec 18 the outfit was loose blocks pinned in place: the hat floated, then sank).
// His face and hair stay; a hat sits on the crown the way his own cap hats do (docs/character-rules.md).
// Pure (no DOM, no THREE): used by plot.js and test/outfits.test.js.

const EYES = new Set(["#0066ff", "#0b346e"]);

/** Where the head is in one frame's cells ([x, y, z, color], y up, +z the front): the middle of the eyes, or null. */
export function headOf(cells) {
  const eyes = cells.filter((c) => EYES.has(String(c[3]).toLowerCase()));
  if (!eyes.length) return null;
  const y = Math.max(...eyes.map((c) => c[1]));
  const row = eyes.filter((c) => c[1] === y), z = Math.max(...row.map((c) => c[2]));
  const front = row.filter((c) => c[2] === z);
  return { x: (Math.min(...front.map((c) => c[0])) + Math.max(...front.map((c) => c[0]))) / 2, y, z };
}

// Pieces are [dx, dy, dz, color, glow?] from the head: his head is dx -2..2, dz -3..0 (0 = the face), rows dy -1..1,
// and the crown of hair dy 2 (dx -1..2, dz -2..0). Shoulders are dy -2.
const box = (x0, x1, y0, y1, z0, z1, c, glow) => {
  const out = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) out.push(glow ? [x, y, z, c, 1] : [x, y, z, c]);
  return out;
};
/** The edge cells of a flat rectangle, in order around it, colored in turn from `colors`. */
const ring = (y, x0, x1, z0, z1, colors) => {
  const at = [];
  for (let x = x0; x <= x1; x++) at.push([x, z1]);
  for (let z = z1 - 1; z >= z0; z--) at.push([x1, z]);
  for (let x = x1 - 1; x >= x0; x--) at.push([x, z0]);
  for (let z = z0 + 1; z < z1; z++) at.push([x0, z]);
  return at.map(([x, z], i) => [x, y, z, colors[i % colors.length]]);
};
/** A brimmed hat: brim one voxel wider than the head, a band around the crown, the top of the crown. */
const brimmed = (c, band = c, { small = false } = {}) => [
  ...box(-3, 3, 2, 2, -4, 1, c),
  ...(small ? box(-1, 2, 3, 3, -2, 0, c) : [...box(-2, 2, 3, 3, -3, 0, c), ...ring(3, -2, 2, -3, 0, [band]), ...box(-1, 2, 4, 4, -2, 0, c)]),
];
const cap = (c) => box(-1, 2, 2, 2, -2, 0, c);
const wreath = (colors) => ring(2, -2, 2, -3, 0, colors);
/** A scarf around the shoulders, a knot under the chin and one end hanging. */
const scarf = (c, c2 = c) => [...box(-2, 2, -2, -2, -1, -1, c), ...box(-1, 1, -2, -2, 0, 0, c), [1, -3, 0, c2]];

const STRAW = "#e2c26b";
/** style id -> (its outfit colors) -> { hat: [...], wear: [...] }. */
const OUTFITS = {
  sunflower: (o) => ({ hat: [...brimmed(o.hat, "#3d702a"), [-3, 3, 0, "#f5c22c"], [-3, 3, -1, "#f5c22c"], [-3, 4, -1, "#522f15"]] }),
  cottage: () => ({ hat: wreath(["#d83b5c", "#38783e", "#f28da2", "#38783e"]), wear: [[2, -2, 0, "#d83b5c"]] }),
  bees: (o) => ({ hat: [...brimmed("#f7ecc4", o.trim), [3, 3, -1, "#f5c22c"], [3, 3, -2, "#2b1d0e"], [3, 4, -2, "#ffffff"]] }),
  swift: (o) => ({ hat: [...cap(o.trim), ...box(0, 1, 3, 3, -2, -1, "#ffffff")], wear: scarf(o.trim, "#ffffff") }),
  francis: () => ({ hat: [[0, 3, -2, "#3f7fd0"], [0, 3, -1, "#3f7fd0"], [0, 4, -1, "#5a9be8"], [0, 4, 0, "#f29d38"], [-1, 3, -2, "#2f63a8"], [1, 3, -2, "#2f63a8"]] }),
  autumn: (o) => ({ hat: [...brimmed("#7a4a26", "#7a4a26", { small: true }), [-2, 3, 0, "#f29d38"], [-2, 3, -1, "#c8481e"]], wear: scarf(o.trim, "#f2c879") }),
  cloister: (o) => ({
    hat: [...wreath(["#4b7d53"]), ...[[-2, 0], [0, 0], [2, 0], [-2, -2], [2, -2], [0, -3]].map(([x, z]) => [x, 3, z, "#8b5ec9"])],
    wear: scarf(o.trim),
  }),
  starlight: (o) => ({ hat: [...cap(o.hat), [0, 2, 0, "#ffe675", 1]], wear: [[3, -4, 0, "#ffe675", 1], [3, -3, 0, "#2e2a24"]] }),
  feast: (o) => ({
    hat: [...wreath([o.trim]), ...[[-2, 0], [2, 0], [-2, -3], [2, -3]].map(([x, z]) => [x, 3, z, o.trim]), [0, 2, 0, "#c8262f"]],
    wear: [...box(-2, 2, -2, -2, -1, -1, o.trim)],
  }),
  christmas: () => ({
    hat: [...ring(2, -2, 2, -3, 0, ["#ffffff"]), ...box(-1, 1, 3, 3, -2, -1, "#c8262f"), [0, 4, -2, "#c8262f"], [1, 4, -2, "#ffffff"]],
    wear: scarf("#2f8a4c", "#c8262f"),
  }),
  rainbow: () => ({
    hat: brimmed("#f5c22c", "#e0a81e", { small: true }),
    wear: [[-2, -2, -1, "#c8262f"], [-1, -2, -1, "#f08a24"], [0, -2, -1, "#f5d22c"], [1, -2, -1, "#2f8a4c"], [2, -2, -1, "#2e5fa8"],
      [-1, -2, 0, "#f08a24"], [0, -2, 0, "#f5d22c"], [1, -2, 0, "#2f8a4c"], [1, -3, 0, "#6b3fa0"]],
  }),
  hens: () => ({ hat: [...brimmed(STRAW, "#c8262f"), [0, 5, -2, "#ffe14d"], [0, 5, -1, "#ffe14d"], [0, 6, -1, "#ffe14d"], [0, 6, 0, "#f08a24"]] }),
  pond: () => ({ hat: [...cap("#4caf50"), ...box(-1, 2, 2, 2, 1, 1, "#3d8c40"), [-1, 3, -1, "#4caf50"], [2, 3, -1, "#4caf50"], [-1, 3, 0, "#ffffff"], [2, 3, 0, "#ffffff"]] }),
  easter: () => ({ // a crown of Easter lilies (Dec 18: he found the bunny ears too silly)
    hat: [...wreath(["#6fbf8a"]), ...[[-2, 0], [2, 0], [-2, -3], [2, -3], [0, -3]].map(([x, z]) => [x, 3, z, "#ffffff"]), [0, 3, 0, "#ffe14d"]],
    wear: [[2, -2, 0, "#ffe14d"]],
  }),
  mary: (o) => ({ hat: wreath(["#ffffff", "#3f7fd0", "#ffffff", "#f5c22c"]), wear: scarf(o.trim, "#ffffff") }),
  castle: () => ({
    hat: [...cap("#9aa3ad"), ...ring(1, -2, 2, -3, 0, ["#9aa3ad"]).filter(([x, , z]) => !(z === 0 && Math.abs(x) < 2)),
      ...box(0, 0, 3, 3, -2, 0, "#c8262f"), ...box(0, 0, 4, 4, -2, -1, "#c8262f")],
    wear: [...box(-2, 2, -2, -2, -1, -1, "#9aa3ad")],
  }),
  windmill: () => ({ hat: brimmed(STRAW, "#7a4a26"), wear: scarf("#c8262f", "#c8262f") }),
  cat: () => ({
    hat: [...box(-1, 1, 3, 3, -2, -1, "#e8913a"), ...box(-1, 1, 4, 4, -1, -1, "#e8913a"), [-1, 5, -1, "#e8913a"], [1, 5, -1, "#e8913a"],
      [0, 4, 0, "#f4a6c0"], [2, 3, -2, "#c9742a"], [2, 4, -2, "#c9742a"]],
  }),
  mushroom: () => ({
    hat: [...box(-3, 3, 2, 2, -4, 1, "#d8322e"), ...box(-2, 2, 3, 3, -3, 0, "#d8322e"), ...box(-1, 1, 4, 4, -2, -1, "#d8322e"),
      ...[[-3, 2, -1], [3, 2, -3], [0, 2, 1], [-2, 3, -3], [2, 3, 0], [-1, 3, 0], [0, 4, -2], [3, 2, 1], [-3, 2, -4]].map(([x, y, z]) => [x, y, z, "#ffffff"])],
  }),
};

export const hasOutfit = (styleId) => Boolean(OUTFITS[styleId]);

const HAIR = "#255359", SKIN = "#cccc99";
const CROWN = (c) => c[0] >= -1 && c[0] <= 2 && c[2] >= -2 && c[2] <= 0; // the crown of hair, from the head

// What a gardener always carries, whatever the style (his answers, Dec 18): `head` pieces go from the head, `hand`
// pieces from the hand ([dx, dy, dz] from the hand voxel), so they stay put when the head drops on frame 2.
const GEAR = {
  patient: (hair) => ({
    head: [[-1, -1, 0, hair], [0, -1, 0, hair], [1, -1, 0, hair], [-1, -2, 0, hair], [0, -2, 0, hair], [1, -2, 0, hair], [0, -3, 0, hair]], // a long gray beard
    hand: [[0, -1, 1, "#7a4a26"], [0, 0, 1, "#e8c35a"], [0, 1, 1, "#cfe8f5"], [0, 2, 1, "#7a4a26"]], // an hourglass
  }),
};

/**
 * One frame's cells with the style's outfit on: [x, y, z, color, glow?]. An outfit voxel takes the place of whatever
 * was there (a cap hat replaces the crown of hair). `who` is the gardener's id:
 * - a gardener drawn with a hat of his own (Brother Bug-Shooer's straw hat) wears the style's hat instead; with no
 *   style hat (Abbey Classic) he keeps his own;
 * - Sister Green Thumb's sprout moves to the top of whatever hat she wears;
 * - Brother Patient always has his beard and hourglass.
 * `hatOnly`: the hat without the clothes (the two helpers who carry the baskets).
 */
export function dress(cells, style, { who = null, hatOnly = false } = {}) {
  const head = headOf(cells);
  if (!head) return cells;
  const fit = OUTFITS[style?.id]?.(style.outfit ?? {}) ?? {};
  const hat = fit.hat ?? [], rel = (c) => [c[0] - head.x, c[1] - head.y, c[2] - head.z];
  let base = cells;
  const add = [];
  if (hat.length) {
    if (base.some((c) => c[1] > head.y + 2)) { // a hat of his own: off it comes, his hair shows where the new one leaves it bare
      base = base.filter((c) => c[1] < head.y + 2);
      add.push(...cap(HAIR));
    }
    add.push(...hat);
    if (who === "green") { // her sprout: the voxels at crown height that are not her veil
      const sprout = base.filter((c) => c[1] === head.y + 2 && !CROWN(rel(c)));
      if (sprout.length) {
        base = base.filter((c) => !sprout.includes(c));
        const top = Math.max(2, ...hat.filter(([x, , z]) => x >= 0 && x <= 1 && z >= -2 && z <= -1).map((h) => h[1]));
        const [stem, leaf] = [sprout[0][3], sprout[sprout.length - 1][3]];
        add.push([1, top + 1, -1, stem], [0, top + 2, -1, leaf], [2, top + 2, -1, leaf]);
      }
    }
  }
  if (!hatOnly) add.push(...(fit.wear ?? []));
  const gear = GEAR[who]?.(cells.find((c) => c[1] === head.y + 1 && c[0] === head.x - 2 && c[2] === head.z)?.[3] ?? HAIR);
  if (gear) add.push(...gear.head);
  if (!add.length && !gear) return cells;
  const at = new Map(base.map((c) => [`${c[0]},${c[1]},${c[2]}`, c]));
  const put = (x, y, z, color, glow) => { if (y >= 0) at.set(`${x},${y},${z}`, glow ? [x, y, z, color, 1] : [x, y, z, color]); };
  for (const [dx, dy, dz, color, glow] of add) put(head.x + dx, head.y + dy, head.z + dz, color, glow);
  if (gear?.hand) {
    const hands = cells.filter((c) => String(c[3]).toLowerCase() === SKIN && c[1] < head.y - 2);
    const hand = hands.sort((a, b) => b[0] - a[0])[0];
    if (hand) for (const [dx, dy, dz, color] of gear.hand) put(hand[0] + dx, hand[1] + dy, hand[2] + dz, color);
  }
  return [...at.values()];
}
