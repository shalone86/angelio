// Poses for the diorama's people (pure, no DOM). Each character is an outfit on one of 10 bodies (Parish Boy and Praying
// Boy are both the boy). A pose belongs to a body, so one drawing works for every outfit on it.
//
// Where a pose comes from, first found wins:
//   1. "<body>-poses": ONE .vox file per body with every pose as frames, in this fixed order (docs/diorama-poses.md).
//      A frame not drawn yet is empty, or (MagicaVoxel's keyframes) the same as the frame before it or frame 1, so he
//      can fill them in over time.
//   2. The body's own drawings he already has (child-kneel, server-candle-idle…).
//   3. "<body>-<pose>": one file per pose (child-sit is already on the Mass Usher checklist).
// Until one exists, the figure keeps the look it has today.

/** Frame numbers in a "<body>-poses" file (frame 1 in MagicaVoxel is 0 here). Walk takes two frames. */
export const POSE_FRAMES = { stand: [0], walk: [2, 3], kneel: [4], sit: [5], wave: [6], reach: [7], peek: [8], hold: [11] }; // his order (frame 1 = idle; 9, 10 = two-hand holds)
export const SHEET_POSES = Object.keys(POSE_FRAMES);

/** The voxel color he paints where a held item goes, in the hold pose (one voxel, not drawn in the game). */
export const HAND_MARKER = "#00ff00";

/** How each pose is read aloud: "The boy can wave now!" */
export const POSE_WORDS = {
  stand: "stand", walk: "walk", kneel: "kneel", sit: "sit", wave: "wave", reach: "reach out", peek: "peek",
  hold: "hold things", bless: "bless", cense: "swing the censer", candle: "carry a candle", cross: "carry the cross",
  taper: "light the candles", ripidion: "carry the ripidion",
};
export const POSE_EMOJI = { stand: "🙂", walk: "🚶", kneel: "🙏", sit: "💺", wave: "👋", reach: "🤗", peek: "🙈", hold: "🤲", bless: "✋", cense: "💨", candle: "🕯️", cross: "✝️", taper: "🕯️", ripidion: "☀️" };

/** The 10 bodies: what to call them, and the drawings each already has for a pose (slug, or slugs to try in order). */
export const BODIES = {
  child: { name: "boy", own: { stand: "child-idle", walk: "child-walk", kneel: "child-kneel" } },
  "child-girl": { name: "girl", own: { stand: "child-girl-idle", walk: "child-girl-walk", kneel: "child-girl-kneel" } },
  "man-beard": { name: "dad", own: { stand: "man-beard-idle", walk: "man-beard-walk", kneel: "man-beard-kneel", sit: ["man-beard-sit", "man-sit"] } },
  woman: { name: "mom", own: { stand: "woman-idle", walk: "woman-walk", kneel: "woman-kneel" } },
  grandfather: { name: "grandfather", own: { stand: "grandfather-idle", walk: "grandfather-walk" } },
  grandmother: { name: "grandmother", own: { stand: "grandmother-idle", walk: "grandmother-walk" } },
  priest: { name: "priest", own: { stand: "priest-mass-idle", walk: "priest-mass-walk", bless: "priest-bless", kneel: "priest-kneel" } },
  "east-priest": { name: "Eastern priest", own: { stand: "east-priest-phelonion-idle", walk: "east-priest-phelonion-walk", cense: "east-priest-cense" } },
  server: { name: "server", own: { stand: "server-idle", walk: "server-walk", candle: "server-candle-idle", cross: "server-cross-idle", taper: "server-light" } },
  "east-server": { name: "Eastern server", own: { stand: "east-server-idle", ripidion: "east-server-ripidion-idle", cross: "east-server-cross-idle", taper: "east-server-light" } },
};

/** Each character's body and the pose it has today (what it brings to every outfit on that body). */
export const PIECE_POSE = {
  "parish-boy": ["child", "stand"], "praying-boy": ["child", "kneel"],
  "parish-girl": ["child-girl", "stand"], "praying-girl": ["child-girl", "kneel"],
  "parish-dad": ["man-beard", "stand"], "parish-mom": ["woman", "kneel"],
  "parish-grandpa": ["grandfather", "stand"], "parish-grandma": ["grandmother", "stand"],
  "priest-sunday": ["priest", "stand"], "priest-feast": ["priest", "bless"],
  "priest-eastern": ["east-priest", "cense"], "priest-advent": ["east-priest", "stand"],
  "server-candle": ["server", "candle"], "server-cross": ["server", "cross"], "server-taper": ["server", "taper"],
  "server-ripidion": ["east-server", "ripidion"],
};
export const bodyOf = (pieceId) => PIECE_POSE[pieceId]?.[0] ?? null;
export const ownPoseOf = (pieceId) => PIECE_POSE[pieceId]?.[1] ?? null;
const ALL_POSES = [...new Set([...SHEET_POSES, ...Object.values(BODIES).flatMap((b) => Object.keys(b.own))])];
export const isPoseName = (p) => ALL_POSES.includes(p);

// A frame's voxels as one string, to tell a drawn frame from a copy (worked out once per frame).
const shapeKeys = new WeakMap();
const shapeKey = (fr) => {
  if (!fr || typeof fr !== "object") return "";
  if (!shapeKeys.has(fr)) shapeKeys.set(fr, (fr.voxels ?? []).map((v) => v.join(",")).sort().join(";"));
  return shapeKeys.get(fr);
};
/** Is frame i of a poses file drawn? Not when it's empty, or the same as the frame before it or frame 1 (in MagicaVoxel,
 *  a frame without its own keyframe shows the one before it). */
export function frameDrawn(frames = [], i) {
  const fr = frames[i];
  if (!fr?.voxels?.length) return false;
  if (i === 0) return true;
  const k = shapeKey(fr);
  return k !== shapeKey(frames[i - 1]) && k !== shapeKey(frames[0]);
}

/** The drawing for one body's pose: { slug, frames } (frames: which frames of that file to show; null = all), or null. */
export function poseModel(body, pose, models = {}) {
  const sheet = models[`${body}-poses`];
  const want = POSE_FRAMES[pose];
  if (sheet && want) {
    const frames = want.filter((i) => frameDrawn(sheet.vox?.frames, i));
    if (frames.length) return { slug: `${body}-poses`, frames };
  }
  for (const slug of [...[].concat(BODIES[body]?.own?.[pose] ?? []), `${body}-${pose}`]) if (models[slug]) return { slug, frames: null };
  return null;
}

// The three Latin servers bring their candle, cross and taper to every server only once all three are in (his answer).
const SERVERS = ["server-candle", "server-cross", "server-taper"];

/** Poses this body has without the Mystery Box: what the owned characters on it bring. */
export function broughtPoses(body, unlocked = []) {
  const owned = new Set(unlocked);
  const out = [];
  for (const [id, [b, pose]] of Object.entries(PIECE_POSE)) {
    if (b !== body || !owned.has(id)) continue;
    if (body === "server" && SERVERS.includes(id) && !SERVERS.every((s) => owned.has(s))) continue; // shared once all three
    if (!out.includes(pose)) out.push(pose);
  }
  return out;
}

/** The poses one placed figure can step through: its own first, then what its body has (brought or won) and is drawn. */
export function posesFor(pieceId, state, models = {}) {
  const body = bodyOf(pieceId);
  if (!body) return [];
  const own = ownPoseOf(pieceId);
  const rest = [...broughtPoses(body, state?.unlocked), ...(state?.poses?.[body] ?? [])];
  const out = [own];
  for (const p of rest) if (!out.includes(p) && poseModel(body, p, models)) out.push(p);
  return out;
}

/** Poses the Mystery Box may hold: drawn, for a body she owns, and not already hers. [{ body, pose }] */
export function poseRewards(state, models = {}) {
  const owned = new Set(state?.unlocked ?? []);
  const bodies = [...new Set(Object.entries(PIECE_POSE).filter(([id]) => owned.has(id)).map(([, [b]]) => b))];
  const out = [];
  for (const body of bodies) {
    const have = new Set([...broughtPoses(body, state?.unlocked), ...(state?.poses?.[body] ?? [])]);
    // Standing too: Parish Mom kneels, so standing up is new for her.
    for (const pose of SHEET_POSES) if (!have.has(pose) && poseModel(body, pose, models)) out.push({ body, pose });
  }
  return out;
}

export const poseLine = (body, pose) => `The ${BODIES[body]?.name ?? "figure"} can ${POSE_WORDS[pose] ?? pose} now!`;
