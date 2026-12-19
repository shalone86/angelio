// People who kneel at a rack (Dec 19, 2026, his answer: "I have a new kneel animation in my full animation set up, you can just
// lean the head forward with code. This way we won't have glitched hair, and it will look more natural.").
//   1. The kneel is frame 5 (index 4) of his "<body>-poses" file (docs/diorama-poses.md), not the old one-pose "<body>-kneel".
//   2. The head is bowed forward by the game: the head's voxels sit on a pivot at the neck and tip a little (splitHead + bowAngle).
// splitHead is a port of the head-finding in `castModel` (look: "down") in hub/public/js/jesse-play.js, the master of the
// "Turn or tilt only the head" trick (docs/3d-tricks.md). Keep the two finding the same head. Pure: no THREE, tested in test/bow.test.js.

const EYES = ["#0066ff", "#0b346e"]; // his eye marker colors
const HAIRS = ["#255359", "#aaaaaa", "#777777"]; // hair (a beard hangs one row below the chin and goes with the head)

/** Frame 5 of a poses file is the kneel. */
export const KNEEL_FRAME = 4;

/** His bodies that kneel at a rack, by the model name the game uses for each kind of person. */
export const BODIES = ["child", "child-girl", "man", "man-beard", "woman", "grandfather", "grandmother"];

// A frame's voxels as one string, to tell a drawn frame from a copy of the one before it (MagicaVoxel repeats those).
const shape = (fr) => (fr?.voxels ?? []).map((v) => v.join(",")).sort().join(";");
/** Is frame i of a poses file drawn? (A copy of the frame before it, or of frame 1, or an empty one is not.) Same rule as hub/public/games/diorama/poses.js. */
export function frameDrawn(frames = [], i) {
  const fr = frames[i];
  if (!fr?.voxels?.length) return false;
  if (i === 0) return true;
  const k = shape(fr);
  return k !== shape(frames[i - 1]) && k !== shape(frames[0]);
}

/** The kneel from `<body>-poses` as a one-frame model {vox, fps}, or null if the file or its frame 5 is not drawn. */
export function kneelModel(models, body) {
  const sheet = models[`${body}-poses`];
  if (!sheet?.vox?.frames || !frameDrawn(sheet.vox.frames, KNEEL_FRAME)) return null;
  return { vox: { ...sheet.vox, frames: [sheet.vox.frames[KNEEL_FRAME]] }, fps: sheet.fps ?? 4 };
}

/** The models plus `<body>-pose-kneel` for each body whose poses file has its kneel drawn. */
export function withKneels(models, bodies = BODIES) {
  const out = { ...models };
  for (const b of bodies) { const k = kneelModel(models, b); if (k) out[`${b}-pose-kneel`] = k; }
  return out;
}

/** The model names to try for someone kneeling, best first: his poses frame, then (only if there is none) the old one-pose kneel, then idle. */
export function kneelNames(kinds) {
  const list = [].concat(kinds);
  return [...list.map((k) => `${k}-pose-kneel`), ...list.flatMap((k) => [`${k}-kneel`, `${k}-idle`])];
}

/** Split one frame's cells ([x, y, z, "#color"], y up, as vox.js toScene gives them) into the head and the body.
 * The head is found from the eye marks (the crown is 2 above them), is the 4 layers above the neck, and is everything joined to the eyes
 * (hair, a veil's top, a beard), so a hand or a staff beside it does not tip. Returns { head, body, neck, mid } or null with no eyes:
 * `neck` is the height of the pivot, `mid` its depth (the middle of the head front to back). */
export function splitHead(cells) {
  const eyes = cells.filter((c) => EYES.includes(String(c[3]).toLowerCase()));
  if (!eyes.length) return null;
  const top = Math.max(...eyes.map((c) => c[1])) + 2, neck = top - 3.5, key = (c) => `${c[0]},${c[1]},${c[2]}`;
  const beard = new Set(cells.filter((c) => c[1] > neck - 1 && c[1] <= neck && HAIRS.includes(String(c[3]).toLowerCase())).map(key));
  const above = new Map(cells.filter((c) => c[1] > neck || beard.has(key(c))).map((c) => [key(c), c])), inHead = new Set();
  const todo = eyes.map(key).filter((k) => above.has(k));
  while (todo.length) {
    const k = todo.pop();
    if (inHead.has(k)) continue;
    inHead.add(k);
    const [x, y, z] = k.split(",").map(Number);
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const n = `${x + dx},${y + dy},${z + dz}`; if (above.has(n) && !inHead.has(n)) todo.push(n); }
  }
  const head = cells.filter((c) => inHead.has(key(c))), body = cells.filter((c) => !inHead.has(key(c)));
  const zs = head.map((c) => c[2]);
  return { head, body, neck, mid: (Math.min(...zs) + Math.max(...zs)) / 2 };
}

/** How far the head is tipped forward (radians) t seconds after kneeling: it bows slowly (about a second), then sways a tiny bit,
 * each person on their own beat (`seed`). A gentle bow, about 24 degrees, never a nod. */
export const BOW = 0.42;
export function bowAngle(t, seed = 0) {
  const k = Math.max(0, Math.min(1, t / 1.1)), ease = k * k * (3 - 2 * k);
  return ease * (BOW + 0.035 * Math.sin(t * 1.3 + seed));
}
