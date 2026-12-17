// The Jesse Tree's verse scenes: after a box opens, a short three.js scene plays for that day's story while it is read
// aloud. Each scene is a little diorama of props, a setting, an effect and a camera move, all things the page can make
// itself. People are never made here (his rule): each scene lists its `cast`, the spots where his own character models
// stand once he uploads them (Drawings, group "Jesse Tree: people for the verse scenes", slug jesse-cast-<day>-<role>).
// Until then the scene plays without them. Pure: no DOM (jesse-view.js draws it).
//
//   SCENES[id] = { sky: [top, bottom], ground, props: [[model, x, z, scale?, turn?]], fx: [{ kind, at, color? }],
//                  cam: "push" | "orbit" | "rise" | "pan", cast: [{ role, label, at: [x, z], turn?, lies? }] }
//                  (lies: lying on a prop such as a mat, so it stays put; everyone else steps clear of props)
//   model: an ornament id (its prop, without the loop) or a setting piece below (SETTING).
//   Scene units are voxels; the ground is 48 across, centered on 0, and props stand on it (y = 0).
import { ORNAMENTS } from "./jesse-tree.js";
import { V, tex, shade, hash, done, buildOrnament, buildTree, GOLD } from "./jesse-models.js";

const NIGHT = ["#0d1636", "#2a3a6a"], DAY = ["#7cc4ff", "#e8f4ff"], DUSK = ["#3a2a5a", "#f2a86a"], DESERT = ["#8fc8f0", "#f6e2b8"],
  INSIDE = ["#1e1410", "#4a3020"], DAWN = ["#2a3a7a", "#ffd8a0"];
const GROUND = { sand: "#e0c48a", grass: "#8fbf5a", field: "#d8bc5a", water: "#4f9ae0", stone: "#b8ab94", floor: "#a8825a", rock: "#9a8e7a" };

export const SCENES = {
  creation: { sky: NIGHT, ground: "water", props: [["creation", 0, 0, 1.6]], fx: [{ kind: "stars" }, { kind: "light", at: [-14, 26, -10], color: "#fff3a0" }], cam: "push", cast: [] },
  "adam-eve": { sky: DAY, ground: "grass", props: [["olive", -10, -12, 0.45], ["adam-eve", 6, 4, 0.7], ["palm", 16, -10], ["palm", -18, 6, 0.8], ["flowers", 0, 12]], fx: [{ kind: "sparkle", at: [6, 10, 4], color: "#ffffff" }], cam: "pan",
    cast: [{ role: "adam", label: "Adam", at: [-6, 10] }, { role: "eve", label: "Eve", at: [2, 12] }] },
  noah: { sky: ["#5a6a82", "#c8d8e8"], ground: "water", props: [["noah", 0, 0, 1.5]], fx: [{ kind: "rain" }, { kind: "sparkle", at: [0, 24, -4], color: "#ffffff" }], cam: "orbit",
    cast: [{ role: "noah", label: "Noah", at: [4, -2] }] },
  abraham: { sky: NIGHT, ground: "sand", props: [["tent", -6, -6], ["palm", 14, -10], ["rocks", 12, 10]], fx: [{ kind: "stars", count: 260 }], cam: "rise",
    cast: [{ role: "abraham", label: "Abraham, looking up at the stars", at: [6, 6] }] },
  isaac: { sky: DESERT, ground: "rock", props: [["altar", 0, -4], ["isaac", 12, -10, 0.9], ["rocks", -14, 6], ["hill", -10, -18]], fx: [{ kind: "sparkle", at: [12, 8, -10], color: "#fff3a0" }], cam: "push",
    cast: [{ role: "abraham", label: "Abraham", at: [-6, 8] }, { role: "isaac", label: "Isaac", at: [2, 10] }] },
  jacob: { sky: NIGHT, ground: "rock", props: [["jacob", 0, -6, 2.2], ["rocks", -10, 8], ["stone", 4, 10]], fx: [{ kind: "stars" }, { kind: "climb", at: [0, 4, -6], color: "#fff6c0" }], cam: "rise",
    cast: [{ role: "jacob", label: "Jacob, asleep on a stone", at: [6, 10], turn: 1.57 }] },
  "joseph-egypt": { sky: DESERT, ground: "sand", props: [["joseph-egypt", 0, 0, 1.2], ["pyramid", -14, -18, 1.4], ["pyramid", 10, -22], ["palm", 18, 4]], fx: [{ kind: "sparkle", at: [0, 14, 0], color: "#ffffff" }], cam: "pan",
    cast: [{ role: "joseph", label: "Joseph", at: [-8, 6] }] },
  moses: { sky: DESERT, ground: "rock", props: [["moses", 0, -4, 1.4], ["hill", -12, -20, 1.4], ["rocks", 12, 6], ["sheep", -14, 10]], fx: [{ kind: "fire", at: [0, 10, -4] }], cam: "push",
    cast: [{ role: "moses", label: "Moses, his sandals off", at: [-4, 10] }] },
  israelites: { sky: DESERT, ground: "sand", props: [["israelites", 0, -4, 1.5], ["tent", -18, 8, 0.7], ["tent", 16, 10, 0.7]], fx: [{ kind: "glow", at: [0, 18, -4], color: "#fff8e0" }, { kind: "sparkle", at: [0, 6, 6], color: "#ffffff" }], cam: "orbit",
    cast: [{ role: "people", label: "God's people, gathering manna", at: [8, 10] }] },
  joshua: { sky: DESERT, ground: "sand", props: [["joshua", 0, -10, 1.8], ["trumpet", 6, 8], ["rocks", -16, 8]], fx: [{ kind: "dust", at: [0, 2, -10] }], cam: "pan",
    cast: [{ role: "joshua", label: "Joshua", at: [-8, 8] }, { role: "priests", label: "Priests with trumpets", at: [10, 10] }] },
  ruth: { sky: DUSK, ground: "field", props: [["ruth", -8, -6, 1.2], ["ruth", 8, -10, 1], ["ruth", 14, 4, 0.9], ["hill", -10, -22]], fx: [{ kind: "sparkle", at: [0, 6, 0], color: "#ffe6a0" }], cam: "pan",
    cast: [{ role: "ruth", label: "Ruth", at: [0, 6] }, { role: "naomi", label: "Naomi", at: [-8, 8] }] },
  samuel: { sky: INSIDE, ground: "floor", props: [["samuel", 6, -6, 1.6], ["mat", -8, 4]], fx: [{ kind: "glow", at: [10, 8, -6], color: "#ffcf70" }], cam: "push",
    cast: [{ role: "samuel", label: "Samuel, listening", at: [-6, 6] }] },
  jesse: { sky: DUSK, ground: "field", props: [["jesse", 0, -6, 1.6], ["sheep", -14, 6], ["sheep", 12, 8, 0.8], ["olive", 16, -14, 0.35], ["hill", -10, -22]], fx: [{ kind: "sparkle", at: [0, 10, -6], color: "#d8ffb0" }], cam: "push",
    cast: [{ role: "jesse", label: "Jesse, the shepherd of Bethlehem", at: [-8, 8] }] },
  "young-david": { sky: DAY, ground: "grass", props: [["young-david", 0, 0, 1.2], ["sheep", -12, -6], ["sheep", 12, -8], ["sheep", 8, 10, 0.8], ["hill", -6, -22, 1.4]], fx: [], cam: "orbit",
    cast: [{ role: "david", label: "David, the shepherd boy", at: [-4, 8] }] },
  "king-david": { sky: DUSK, ground: "stone", props: [["king-david", 0, -4, 1.6], ["pillar", -14, -10], ["pillar", 14, -10]], fx: [{ kind: "notes", at: [0, 12, -4] }], cam: "push",
    cast: [{ role: "david", label: "King David", at: [-6, 6] }] },
  solomon: { sky: DAY, ground: "stone", props: [["solomon", 0, -6, 2]], fx: [{ kind: "glow", at: [0, 14, -6], color: "#fff3c0" }, { kind: "sparkle", at: [0, 20, -6], color: GOLD }], cam: "rise",
    cast: [{ role: "solomon", label: "King Solomon", at: [0, 14] }] },
  elijah: { sky: DESERT, ground: "rock", props: [["elijah", 6, -4, 1.4], ["brook", -6, 4], ["rocks", -14, -8]], fx: [{ kind: "sparkle", at: [6, 14, -4], color: "#ffffff" }], cam: "pan",
    cast: [{ role: "elijah", label: "Elijah", at: [-4, 10] }] },
  isaiah: { sky: INSIDE, ground: "stone", props: [["isaiah", 4, -4, 1.4], ["altar", -6, -10], ["pillar", -16, -12], ["pillar", 16, -12]], fx: [{ kind: "fire", at: [-6, 6, -10] }, { kind: "glow", at: [4, 14, -4], color: "#ffb060" }], cam: "push",
    cast: [{ role: "isaiah", label: "Isaiah", at: [6, 8] }, { role: "seraph", label: "An angel (seraph)", at: [-4, 2] }] },
  esther: { sky: DUSK, ground: "stone", props: [["esther", 4, -6, 1.6], ["pillar", -14, -10], ["pillar", 14, -10], ["throne", -2, -14]], fx: [{ kind: "sparkle", at: [4, 12, -6], color: GOLD }], cam: "push",
    cast: [{ role: "esther", label: "Queen Esther", at: [-6, 8] }, { role: "king", label: "The king", at: [-2, -10] }] },
  prophecy: { sky: NIGHT, ground: "rock", props: [["prophecy", 0, -2, 1.6], ["hill", -14, -18], ["hill", 14, -20]], fx: [{ kind: "light", at: [0, 26, -16], color: "#fff3a0" }, { kind: "stars" }], cam: "rise", cast: [] },
  zechariah: { sky: INSIDE, ground: "stone", props: [["zechariah", 0, -6, 1.6], ["pillar", -14, -10], ["pillar", 14, -10]], fx: [{ kind: "smoke", at: [0, 14, -6] }, { kind: "glow", at: [0, 18, -6], color: "#fff3c0" }], cam: "push",
    cast: [{ role: "zechariah", label: "Zechariah", at: [-6, 6] }, { role: "angel", label: "The angel Gabriel", at: [8, 0] }] },
  gabriel: { sky: DAWN, ground: "stone", props: [["house", 0, -12, 1.3], ["gabriel", 10, 2, 1.1], ["palm", -16, -6]], fx: [{ kind: "glow", at: [10, 14, 2], color: "#ffffff" }, { kind: "sparkle", at: [10, 16, 2], color: GOLD }], cam: "push",
    cast: [{ role: "gabriel", label: "The angel Gabriel", at: [4, 8] }, { role: "mary", label: "Mary", at: [-4, 6] }] },
  mary: { sky: DAWN, ground: "grass", props: [["mary", 0, -4, 1.8], ["house", -14, -16], ["flowers", 10, 8]], fx: [{ kind: "glow", at: [0, 16, -4], color: "#ffffff" }], cam: "orbit",
    cast: [{ role: "mary", label: "Mary", at: [-6, 8] }] },
  elizabeth: { sky: DAY, ground: "grass", props: [["elizabeth", 0, -10, 1.6], ["hill", -16, -22, 1.4], ["olive", 16, -14, 0.35]], fx: [{ kind: "sparkle", at: [0, 8, 2], color: "#fff3a0" }], cam: "pan",
    cast: [{ role: "mary", label: "Mary", at: [-6, 6] }, { role: "elizabeth", label: "Elizabeth", at: [4, 6] }] },
  "john-baptist": { sky: DAY, ground: "grass", props: [["john-baptist", 0, -6, 1.4], ["brook", 0, 8, 1.2], ["palm", 16, -8]], fx: [{ kind: "sparkle", at: [0, 4, 8], color: "#bfe6ff" }], cam: "pan",
    cast: [{ role: "zechariah", label: "Zechariah", at: [-10, 2] }, { role: "elizabeth", label: "Elizabeth, holding baby John", at: [8, 2] }] },
  joseph: { sky: NIGHT, ground: "floor", props: [["joseph", 8, -8, 1.4], ["bench", -6, -6], ["mat", -4, 8]], fx: [{ kind: "stars" }, { kind: "glow", at: [-8, 16, 0], color: "#ffffff" }], cam: "push",
    cast: [{ role: "joseph", label: "Joseph, asleep", at: [-4, 8], lies: true }, { role: "angel", label: "An angel in his dream", at: [-8, 0] }] },
  magi: { sky: NIGHT, ground: "sand", props: [["magi", 0, 4, 1.2], ["camel", -14, -6], ["camel", 14, -8, 0.9], ["palm", 18, 8]], fx: [{ kind: "stars" }, { kind: "light", at: [0, 30, -14], color: "#fff3a0" }], cam: "pan",
    cast: [{ role: "magi", label: "The three wise men", at: [-4, 10] }] },
  nativity: { sky: NIGHT, ground: "floor", props: [["stable", 0, -10, 1.4], ["nativity", 0, -2, 1], ["sheep", -14, 6], ["sheep", 14, 4, 0.8]], fx: [{ kind: "stars" }, { kind: "light", at: [0, 32, -10], color: "#fff3a0" }, { kind: "glow", at: [0, 8, -2], color: "#ffe6a0" }], cam: "push",
    cast: [{ role: "mary", label: "Mary", at: [-6, -2] }, { role: "joseph", label: "Joseph", at: [6, -4] }, { role: "jesus", label: "Baby Jesus, in the manger", at: [0, -2] },
      { role: "shepherds", label: "The shepherds", at: [12, 10] }] },
};

/** The slug for a person he makes for a scene: jesse-cast-<day number>-<role> (so the list sorts by day). A day that
 *  moved keeps the number its people were first filed under (castDay), so his uploads stay with their story. */
export const castSlug = (id, role) => {
  const i = ORNAMENTS.findIndex((o) => o.id === id);
  return `jesse-cast-${String(ORNAMENTS[i]?.castDay ?? i + 1).padStart(2, "0")}-${role}`;
};

/** The Drawings checklist items for the people in the scenes (his to make; each scene plays without them until then). */
export const CAST_ITEMS = ORNAMENTS.flatMap((o, i) => (SCENES[o.id]?.cast ?? []).map((c) => ({
  slug: castSlug(o.id, c.role), label: `Jesse Tree ${i + 1}, ${o.name}: ${c.label}`, size: [8, 8],
  note: `In the story scene for ${o.ref}. Facing front like your other people, any size; the scene stands it on the ground where it belongs. Until you upload it, the scene plays without this person.`,
})));

// ───────── setting pieces (props, animals and buildings only) ─────────

const piece = (lim, f) => { const v = new V(lim); f(v); return done(v, lim); };
const SETTING = {
  palm: () => piece(24, (v) => {
    for (let z = 0; z <= 14; z++) v.set(8 + Math.round(Math.sin(z / 6) * 2), 8, z, tex("#8a6a42", 0.08));
    const top = [8 + Math.round(Math.sin(14 / 6) * 2), 8, 15];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; for (let r = 1; r <= 6; r++) v.set(top[0] + Math.cos(a) * r, top[1] + Math.sin(a) * r, top[2] - Math.floor(r * r / 10), r > 4 ? "#3f8f3f" : "#4fae4f"); }
    v.ball(top[0], top[1] - 1, top[2] - 1, 1, "#7a4a22");
  }),
  olive: () => buildTree(),
  rocks: () => piece(16, (v) => { for (let i = 0; i < 5; i++) v.ellipsoid(4 + hash(i, 1, 1) * 8, 4 + hash(1, i, 1) * 8, 1, 1.5 + hash(i, i, 2) * 1.5, 1.4 + hash(2, i, 3), 1.2 + hash(3, 3, i), tex("#9a8e7a", 0.12)); }),
  stone: () => piece(8, (v) => v.ellipsoid(4, 4, 1, 3, 2, 1.5, tex("#a89a84", 0.08))),
  hill: () => piece(32, (v) => v.ellipsoid(16, 16, 0, 14, 9, 6, tex("#9aa86a", 0.08))),
  pyramid: () => piece(24, (v) => { for (let z = 0; z < 11; z++) v.box(1 + z, 1 + z, z, 22 - z, 22 - z, z, tex("#d8b878", 0.05)); }),
  tent: () => piece(20, (v) => {
    for (let z = 0; z <= 8; z++) v.box(2 + z, 3, z, 17 - z, 16, z, z % 2 ? tex("#7a5a3a", 0.05) : tex("#5a3a22", 0.05));
    v.box(8, 2, 0, 11, 2, 4, "#2a1a10");
  }),
  altar: () => piece(16, (v) => { for (let z = 0; z <= 4; z++) for (let x = 3; x <= 12; x++) for (let y = 5; y <= 10; y++) if (hash(x, y, z) > 0.08) v.set(x, y, z, tex(hash(x, z, y) > 0.5 ? "#b0a48c" : "#9a8e7a", 0.08)); for (let x = 5; x <= 10; x++) v.set(x, 7 + (x % 2), 5, "#6a4a2a"); }),
  sheep: () => piece(12, (v) => {
    v.ellipsoid(6, 6, 4, 3.6, 2.4, 2.4, tex("#f4efe2", 0.06));
    v.box(9, 5, 4, 11, 7, 6, "#3a3430"); v.set(11, 4, 6, "#ffffff");
    for (const [x, y] of [[4, 5], [4, 7], [8, 5], [8, 7]]) v.box(x, y, 0, x, y, 2, "#3a3430");
  }),
  camel: () => piece(24, (v) => {
    v.ellipsoid(10, 8, 9, 6, 3, 3, tex("#c8995a", 0.06)); v.ball(9, 8, 12, 2.6, tex("#c8995a", 0.06));
    v.line([15, 8, 9], [18, 8, 15], "#c8995a", 2); v.box(17, 7, 15, 21, 9, 17, "#b8894a");
    for (const [x, y] of [[6, 7], [6, 9], [14, 7], [14, 9]]) v.box(x, y, 0, x, y, 7, "#a87a42");
    v.box(7, 6, 13, 12, 10, 13, "#a8243a"); // a saddle blanket
  }),
  house: () => buildOrnament("elizabeth", false),
  flowers: () => piece(16, (v) => { for (let i = 0; i < 9; i++) { const x = 2 + hash(i, 4, 1) * 12, y = 2 + hash(4, i, 2) * 12; v.box(x, y, 0, x, y, 1, "#4f9a4a"); v.set(x, y, 2, ["#ffffff", "#ffd23a", "#e8607a"][i % 3]); } }),
  trumpet: () => piece(16, (v) => { for (let i = 0; i <= 9; i++) v.upright(3 + i, 8, 2 + i * 0.3, i > 6 ? (i - 5) * 0.7 : 0.5, i > 6 ? "#e8d4a8" : "#c8a868"); }),
  brook: () => piece(32, (v) => { for (let x = 0; x < 32; x++) for (let w = -2; w <= 2; w++) v.set(x, 16 + Math.round(Math.sin(x / 4) * 3) + w, 0, hash(x, w, 0) > 0.8 ? "#bfe6ff" : "#4f9ae0"); }),
  mat: () => piece(12, (v) => v.box(1, 3, 0, 10, 8, 0, tex("#a8243a", 0.06))),
  bench: () => piece(16, (v) => { v.box(2, 5, 4, 13, 10, 4, tex("#8a5a2e", 0.06)); for (const [x, y] of [[2, 5], [13, 5], [2, 10], [13, 10]]) v.box(x, y, 0, x, y, 3, "#6a4020"); v.box(5, 7, 5, 9, 8, 5, "#c8a878"); }),
  pillar: () => piece(24, (v) => { v.box(9, 9, 0, 14, 14, 1, "#d8cdb4"); v.cone(12, 12, 2, 20, 2.2, 2.2, tex("#efe4c8", 0.04)); v.box(9, 9, 21, 14, 14, 22, "#d8cdb4"); }),
  throne: () => piece(16, (v) => { v.box(3, 6, 0, 12, 12, 5, GOLD); v.box(3, 11, 6, 12, 12, 14, GOLD); v.box(5, 6, 6, 10, 10, 6, "#a8243a"); }),
  stable: () => piece(40, (v) => {
    for (const x of [4, 35]) for (const y of [6, 30]) v.box(x, y, 0, x + 1, y + 1, 18, tex("#6a4a2a", 0.08));
    for (let z = 18; z <= 24; z++) { const t = z - 18; v.box(2 + t, 4, z, 37 - t, 33, z, z % 2 ? tex("#8a6a42", 0.08) : tex("#c8a868", 0.08)); }
    v.box(4, 31, 0, 35, 32, 14, tex("#7a5a3a", 0.08));
  }),
};

/** A setting piece or an ornament's prop, as {size, voxels} (or null). */
export function buildPiece(name) {
  return SETTING[name]?.() ?? buildOrnament(name, false);
}

/** The ground: a voxel disc 48 across (water ripples a little). */
export function buildGround(kind) {
  const base = GROUND[kind] ?? GROUND.sand;
  return piece(48, (v) => v.disc(24, 24, 0, 23.5, kind === "water" ? (x, y) => (hash(x, y, 1) > 0.85 ? "#bfe6ff" : shade(base, 0.92 + hash(y, x, 2) * 0.16)) : tex(base, 0.07)));
}

/** Every model a scene needs: [{ name, x, z, scale, turn }]. */
export const sceneProps = (id) => (SCENES[id]?.props ?? []).map(([name, x, z, scale = 1, turn = 0]) => ({ name, x, z, scale, turn }));

