// The Jesse Tree's verse scenes: after a box opens, a short three.js scene plays for that day's story while it is read
// aloud. Each scene is a little diorama of props, a setting, an effect and a camera move, all things the page can make
// itself. People are never made here (his rule): each scene lists its `cast`, the spots where his own character models
// stand once he uploads them (Drawings, group "Jesse Tree: people for the verse scenes", slug jesse-cast-<day>-<role>).
// Until then the scene plays without them. Pure: no DOM (jesse-view.js draws it).
//
//   SCENES[id] = { sky: [top, bottom], ground, props: [[model, x, z, scale?, turn?, from?]], fx: [{ kind, at, color?, from?, until? }],
//                  cam: "push" | "orbit" | "rise" | "pan" | "tilt" (up at the sky, ground still in view) | "ladder", cast: [{ role, label, at: [x, z], turn?, lies?, look?, y? }] }
//                  (lies: lying on a prop such as a mat, y: up off the ground, and stay: placed by hand in a crowded scene, all stay put; everyone else steps clear of props)
//   model: an ornament id (its prop, without the loop) or a setting piece below (SETTING).
//   Scene units are voxels; the ground is 48 across, centered on 0, and props stand on it (y = 0).
import { ORNAMENTS } from "./jesse-tree.js";
import { V, tex, shade, hash, done, buildOrnament, buildTree, GOLD } from "./jesse-models.js";

const NIGHT = ["#0d1636", "#2a3a6a"], DAY = ["#7cc4ff", "#e8f4ff"], DUSK = ["#3a2a5a", "#f2a86a"], DESERT = ["#8fc8f0", "#f6e2b8"],
  INSIDE = ["#1e1410", "#4a3020"], DAWN = ["#2a3a7a", "#ffd8a0"];
const GROUND = { sand: "#e0c48a", grass: "#8fbf5a", field: "#d8bc5a", water: "#4f9ae0", stone: "#b8ab94", floor: "#a8825a", rock: "#9a8e7a" };

export const SCENES = {
  // Week 1, redone Dec 18 (his notes): each scene tells its story as it plays. A prop or effect with `from` (0…1, how far
  // along the scene) appears then, growing in; `until` ends an effect. People: `look: "up"` tips only the head back,
  // `y` stands someone up off the ground (an angel on the ladder).
  creation: { sky: ["#05081a", "#1a2450"], ground: "water", props: [["earth", 0, -10, 1.5], ["island", -14, 8, 1, 0, 0.3], ["island", 12, 4, 0.8, 1.2, 0.36],
      ["palm", -16, 6, 0.6, 0, 0.42], ["flowers", 12, 4, 0.8, 0, 0.42]],
    fx: [{ kind: "light", at: [-20, 30, -16], color: "#fff3a0", from: 0.45 }, { kind: "glow", at: [22, 28, -18], color: "#dfe8ff", from: 0.55 },
      { kind: "stars", count: 260, from: 0.55 }, { kind: "fish", at: [0, 0, 12], from: 0.7 }, { kind: "birds", at: [0, 26, -4], from: 0.8 }], cam: "push", cast: [] },
  "adam-eve": { sky: DAY, ground: "grass", props: [["fruit-tree", 0, -12, 1], ["snake", 4, -6, 1], ["brook", 0, 14, 1.4], ["lion", 14, 2, 0.9, -0.5], ["sheep", 19, 6, 0.6, -0.5],
      ["palm", -18, -6, 0.8], ["palm", 18, -14], ["flowers", -14, 6]], fx: [{ kind: "sparkle", at: [0, 18, -12], color: "#fff6c0" }], cam: "pan",
    cast: [{ role: "adam", label: "Adam", at: [-12, -2], turn: 0.5 }, { role: "eve", label: "Eve", at: [-4, -4], turn: -0.3 }] },
  noah: { sky: ["#5a6a82", "#c8d8e8"], ground: "grass", props: [["ark", 0, -8, 1], ["rainbow", 0, -22, 1.6, 0, 0.62], ["sheep", -4, 12, 0.7], ["sheep", -8, 14, 0.7],
      ["camel", 6, 14, 0.6, -1.2], ["camel", 11, 16, 0.6, -1.2], ["lion", -14, 10, 0.7, -1.2], ["lion", -18, 13, 0.7, -1.2]],
    fx: [{ kind: "rain", until: 0.6 }, { kind: "sparkle", at: [0, 26, -22], color: "#ffffff", from: 0.62 }], cam: "orbit",
    cast: [{ role: "noah", label: "Noah", at: [14, 4] }] },
  abraham: { sky: ["#101c48", "#4a5a96"], ground: "sand", props: [["tent", -10, -8], ["camel", 12, -10, 0.8, 0.6], ["sheep", -16, 8, 0.7], ["sheep", -20, 4, 0.6], ["palm", 18, 6]],
    fx: [{ kind: "stars", count: 700, grow: true }, { kind: "glow", at: [-10, 4, -2], color: "#ffcf70" }], cam: "tilt",
    cast: [{ role: "abraham", label: "Abraham, looking up at the stars", at: [4, -2], turn: 0.9, look: "up" }] },
  isaac: { sky: DESERT, ground: "rock", props: [["hill", 0, -18, 1.6], ["altar-wood", 5, -6], ["thicket", 16, -6], ["ram", 16, -2, 0.8, -0.6], ["rocks", -16, 6]],
    fx: [{ kind: "sparkle", at: [16, 6, -3], color: "#fff3a0", from: 0.5 }], cam: "push",
    cast: [{ role: "abraham", label: "Abraham", at: [-12, -2], turn: 0.4 }, { role: "isaac", label: "Isaac", at: [-4, 0], turn: 0.3 }] },
  jacob: { sky: ["#0b1030", "#2a3a6a"], ground: "rock", props: [["ladder-tall", 0, -8, 0.9], ["stone", 10, 2, 1.4], ["rocks", -14, 8]],
    fx: [{ kind: "stars" }, { kind: "clouds", at: [0, 42, -8] }, { kind: "light", at: [0, 44, -8], color: "#fff6c0" }, { kind: "climb", at: [0, 4, -6], color: "#fff6c0" }], cam: "ladder",
    cast: [{ role: "jacob", label: "Jacob, asleep on a stone", at: [10, 10], lies: true },
      { role: "angel-up", label: "An angel going up the ladder", at: [-2, -5], y: 10, turn: 0.6, look: "up" }, { role: "angel-down", label: "An angel coming down", at: [2, -5], y: 24, turn: -0.6, look: "down" }] },
  "joseph-egypt": { sky: DESERT, ground: "sand", props: [["egypt-gate", 0, -14, 1], ["pyramid", -18, -20, 1.2], ["pyramid", 18, -22, 0.9], ["sacks", -12, 6], ["sacks", 13, 4, 0.8, 1], ["palm", 20, 6]],
    fx: [{ kind: "sparkle", at: [0, 10, 4], color: "#ffffff" }], cam: "pan",
    cast: [{ role: "joseph", label: "Joseph", at: [0, 6] }] },
  // Week 2, redone Dec 18 (his plan). A prop's last item may be { y, fall }: y raises it (the shoot on the stump), fall
  // (0…1) is when it falls down flat (Jericho's walls).
  moses: { sky: DESERT, ground: "rock", props: [["mountain", -4, -14, 0.9], ["fire-bush", 6, -2, 1.3], ["rocks", 16, 8], ["sheep", -16, 8, 0.8, 0.5], ["sheep", -12, 13, 0.7, 0.3]],
    fx: [{ kind: "fire", at: [6, 3, -2], size: 2.4, count: 160 }, { kind: "glow", at: [6, 9, -2], color: "#ffcf70" }], cam: "push",
    cast: [{ role: "moses", label: "Moses, his sandals off", at: [-9, 8], turn: 0.6 }] },
  israelites: { sky: ["#7a9ad0", "#ffe2b0"], ground: "sand", props: [["tent", -16, -8, 0.8], ["tent", 14, -10, 0.7, 0.6], ["tent", -4, -16, 0.6, -0.3], ["palm", 20, -1, 0.8]],
    fx: [{ kind: "frost", grow: true }, { kind: "pillar", at: [10, 0, -22], count: 18 }, { kind: "quail", at: [0, 14, -4], from: 0.45 }], cam: "orbit",
    cast: [
      { role: "people", label: "God's people, gathering manna", at: [8, 2], stay: true },
      { role: "father", label: "A father gathering manna", at: [-8, -3], turn: 0.3, stay: true },
      { role: "boy", label: "A boy with a bowl of manna", at: [-1, 10], turn: -0.3, stay: true },
      { role: "girl", label: "A girl with a basket of manna", at: [-13, 8], turn: 0.4, stay: true },
    ] },
  joshua: { sky: DESERT, ground: "sand", props: [["city-wall", 0, -12, 1, 0, 0, { fall: 0.62 }], ["ark-covenant", 6, 4, 0.9], ["brook", -14, 10, 0.9, 0.9], ["rocks", 18, 10]],
    fx: [{ kind: "notes", at: [8, 8, 6], from: 0.15, until: 0.7 }, { kind: "dust", at: [0, 2, -12], from: 0.62, count: 90 }], cam: "pan",
    cast: [{ role: "joshua", label: "Joshua", at: [-8, 4], turn: 0.3 }, { role: "priests", label: "Priests with trumpets", at: [14, 4], turn: -0.4 }] },
  ruth: { sky: DUSK, ground: "field", props: [["barley", -14, -10], ["barley", -2, -14], ["barley", 10, -12], ["barley", 18, -2, 0.9], ["barley", -20, -2, 0.8],
      ["sheaf", 14, 6], ["sheaf", 17, 11, 0.9], ["sheaf", -1, -6, 0.9], ["hill", -8, -24]],
    fx: [{ kind: "light", at: [-34, 10, -40], color: "#ffb060" }, { kind: "sparkle", at: [2, 6, 2], color: "#ffe6a0" }], cam: "push",
    cast: [{ role: "ruth", label: "Ruth", at: [5, 6], turn: -0.3 }, { role: "naomi", label: "Naomi", at: [-8, 6], turn: 0.4 }] },
  samuel: { sky: INSIDE, ground: "floor", props: [["curtain", 0, -14, 1], ["ark-covenant", 0, -8, 1], ["lampstand", 13, -8, 1.1], ["mat", -12, 10]],
    fx: [{ kind: "glow", at: [13, 13, -8], color: "#ffcf70" }, { kind: "glow", at: [0, 9, -8], color: "#fff6c0", from: 0.3 }, { kind: "sparkle", at: [0, 8, -8], color: "#fff6c0", from: 0.3 }], cam: "push",
    cast: [
      { role: "samuel", label: "Samuel, listening", at: [-9, 6], turn: 0.5, look: "left" },
      { role: "eli", label: "Eli, the old priest", at: [7, 11], turn: -0.6 },
    ] },
  jesse: { sky: DUSK, ground: "field", props: [["stump", 6, -6, 1.1], ["shoot", 6, -6, 1.1, 0, 0.35, { y: 8 }], ["sheep", -16, 8, 0.8, 0.4], ["sheep", 14, 10, 0.8, -0.6], ["sheep", 18, 2, 0.7],
      ["olive", 16, -14, 0.35], ["olive", -16, -12, 0.3], ["house", -6, -22, 0.6], ["house", 6, -24, 0.5], ["hill", 0, -28]],
    fx: [{ kind: "light", at: [7, 24, -6], color: "#e8ffd0", from: 0.4 }, { kind: "sparkle", at: [7, 17, -6], color: "#d8ffb0", from: 0.4 }], cam: "push",
    cast: [{ role: "jesse", label: "Jesse, the shepherd of Bethlehem", at: [-10, 10], turn: 0.6, look: "up" }] },
  "young-david": { sky: DAY, ground: "grass", props: [["hill", -6, -20, 1.4], ["brook", 8, 12, 1.1, -0.4], ["stones", 2, 8, 1.8], ["sheep", -14, -4], ["sheep", 14, -8], ["sheep", -8, -12, 0.8], ["sheep", 18, 2, 0.8], ["olive", -18, 8, 0.3]],
    fx: [{ kind: "sparkle", at: [2, 2, 6], color: "#ffffff" }], cam: "orbit",
    cast: [{ role: "david", label: "David, the shepherd boy", at: [-4, 4], turn: 0.3 }] },
  "king-david": { sky: DUSK, ground: "stone", props: [["terrace", 0, -2, 1]], fx: [{ kind: "notes", at: [0, 12, 6], count: 16 }, { kind: "glow", at: [-16, 14, -22], color: "#ffcf8a" }], cam: "push",
    cast: [{ role: "david", label: "King David", at: [0, 6] }] },
  solomon: { sky: DAY, ground: "stone", props: [["temple", 0, -4, 1], ["basin", 15, 4, 1]],
    fx: [{ kind: "clouds", at: [0, 26, -14], count: 4, from: 0.4 }, { kind: "light", at: [0, 12, -9], color: "#fff3c0", from: 0.45 }, { kind: "sparkle", at: [0, 14, -8], color: GOLD, from: 0.45 }], cam: "orbit",
    cast: [{ role: "solomon", label: "King Solomon, praying", at: [-7, 4], turn: 0.2, look: "up" }] },
  elijah: { sky: DESERT, ground: "rock", props: [["brook", -12, 4, 0.9, 0.3], ["rocks", -18, -8], ["elijah", -5, -3, 0.7, 0.4], ["elijah", -16, -2, 0.55, -0.5, 0, { y: 14 }], ["house", 14, -8, 0.8], ["jars", 7, 7, 1]],
    fx: [{ kind: "sparkle", at: [7, 6, 7], color: "#fff3c0", from: 0.55 }], cam: "pan",
    cast: [{ role: "elijah", label: "Elijah by the brook", at: [-13, 9], turn: 0.3 }, { role: "widow", label: "The widow of Zarephath", at: [13, 6], turn: -0.3 }] },
  isaiah: { sky: INSIDE, ground: "stone", props: [["high-throne", 0, -10, 1.1], ["pillar", -18, -12], ["pillar", 18, -12], ["altar", -14, 0, 0.8], ["tongs", -4, 10, 0.7, 0, 0, { y: 5 }]],
    fx: [{ kind: "incense", at: [0, 8, -10], size: 1.6, count: 30 }, { kind: "light", at: [0, 24, -14], color: "#fff3c0" }, { kind: "fire", at: [-13, 4, -1] }, { kind: "glow", at: [-1, 10, 10], color: "#ff7a2a" }], cam: "push",
    cast: [{ role: "isaiah", label: "Isaiah", at: [9, 8], turn: -0.3, look: "up" }, { role: "seraph", label: "An angel (seraph)", at: [-8, 9], turn: 0.4, stay: true }] },
  esther: { sky: INSIDE, ground: "stone", props: [["royal-throne", 0, -12, 1.1], ["carpet", 0, 4, 1], ["pillar", -17, -10], ["pillar", 17, -10]],
    fx: [{ kind: "glow", at: [0, 20, -14], color: "#ffe2a0" }, { kind: "sparkle", at: [3, 6, -2], color: GOLD, from: 0.4 }], cam: "orbit",
    cast: [{ role: "esther", label: "Queen Esther", at: [-9, 10], turn: 0.6, stay: true }, { role: "king", label: "The king, holding out his gold scepter", at: [6, -5], turn: -0.6, stay: true }] },
  prophecy: { sky: NIGHT, ground: "rock", props: [["scroll", 0, 9, 1], ["bethlehem", 0, -12, 1.1, 0, 0.3], ["hill", -17, -18], ["hill", 17, -20]],
    fx: [{ kind: "stars" }, { kind: "light", at: [0, 26, -14], color: "#fff3a0", from: 0.4 }, { kind: "sparkle", at: [0, 20, -14], color: GOLD, from: 0.4 }], cam: "push", cast: [] },
  zechariah: { sky: INSIDE, ground: "stone", props: [["curtain", 0, -14, 1], ["incense-altar", 0, -4, 1.1], ["lampstand", 13, -8, 1.1]],
    fx: [{ kind: "incense", at: [0, 11, -4] }, { kind: "glow", at: [13, 13, -8], color: "#ffcf70" }, { kind: "glow", at: [9, 12, 2], color: "#ffffff", from: 0.3 }], cam: "push",
    cast: [{ role: "zechariah", label: "Zechariah", at: [-8, 6], turn: 0.4 }, { role: "angel", label: "The angel Gabriel", at: [9, 2], turn: -0.4 }] },
  gabriel: { sky: DAWN, ground: "stone", props: [["nazareth-house", -4, -10, 1], ["lily", -14, 2, 1.2], ["olive", 16, -12, 0.3]],
    fx: [{ kind: "rays", at: [7, 10, 4], color: "#fff6d0", size: 1.1 }, { kind: "glow", at: [7, 10, 4], color: "#ffffff" }, { kind: "lamp", at: [0, 12, 18], color: "#fff0d8", size: 0.5 }], cam: "push",
    cast: [{ role: "gabriel", label: "The angel Gabriel", at: [7, 6], turn: -0.4 }, { role: "mary", label: "The Virgin Mary", at: [-7, 6], turn: 0.4 }] },
  mary: { sky: DAWN, ground: "grass", props: [["nazareth-house", -6, -14, 0.9], ["lily", 5, 8, 1.2], ["flowers", 12, 4], ["dove", -2, 6, 1.5, 0, 0.3, { y: 14 }]],
    fx: [{ kind: "glow", at: [-2, 20, 6], color: "#fff8e0", from: 0.3 }, { kind: "rays", at: [-2, 20, 6], color: "#fff8e0", from: 0.3, size: 0.8 }, { kind: "lamp", at: [0, 12, 18], color: "#fff0d8", size: 0.5 }], cam: "orbit",
    cast: [{ role: "mary", label: "The Virgin Mary", at: [-2, 6], look: "up" }] },
  elizabeth: { sky: DAY, ground: "grass", props: [["hill-town", 0, -10, 1], ["nazareth-house", 12, -6, 0.7, -0.4], ["olive", -16, -8, 0.35]],
    fx: [{ kind: "sparkle", at: [0, 8, 6], color: "#fff3a0" }, { kind: "lamp", at: [0, 14, 22], color: "#fff4e0", size: 0.8 }], cam: "pan",
    cast: [{ role: "mary", label: "The Virgin Mary", at: [-6, 6], turn: 0.4 }, { role: "elizabeth", label: "Elizabeth", at: [4, 6], turn: -0.4 }] },
  "john-baptist": { sky: DAY, ground: "sand", props: [["wilderness", 0, -10, 1], ["brook", 0, 4, 1.4], ["reeds", -14, 8], ["reeds", 12, 10, 0.9], ["reeds", 2, 12, 0.7], ["palm", 18, -4, 0.8]],
    fx: [{ kind: "sparkle", at: [0, 4, 4], color: "#bfe6ff" }, { kind: "lamp", at: [0, 14, 22], color: "#fff4e0", size: 0.6 }], cam: "pan",
    cast: [{ role: "zechariah", label: "Zechariah", at: [-10, 12], turn: 0.4, stay: true }, { role: "elizabeth", label: "Elizabeth, holding baby John", at: [8, 13], turn: -0.4, stay: true }] },
  joseph: { sky: NIGHT, ground: "floor", props: [["workshop", 0, -8, 1], ["mat", -4, 8], ["lantern", 10, 6, 1]],
    fx: [{ kind: "stars" }, { kind: "rays", at: [-5, 16, 2], color: "#f0f4ff", size: 0.9 }, { kind: "lamp", at: [10, 6, 8], color: "#ffcf8a", size: 0.6 }], cam: "push",
    cast: [{ role: "joseph", label: "Joseph, asleep", at: [-4, 8], lies: true }, { role: "angel", label: "An angel in his dream", at: [-5, 4], y: 9 }] },
  magi: { sky: NIGHT, ground: "sand", props: [["bethlehem", 0, -16, 0.9], ["dromedary", -13, -2, 0.7, 0.5], ["dromedary", 13, -4, 0.65, 2.6], ["gifts", 5, 10, 0.9], ["palm", 19, 8, 0.8]],
    fx: [{ kind: "stars" }, { kind: "light", at: [0, 32, -16], color: "#fff3a0" }, { kind: "rays", at: [0, 32, -16], color: "#fff3a0", size: 1.2 }, { kind: "sparkle", at: [5, 4, 10], color: GOLD, from: 0.5 }], cam: "pan",
    cast: [{ role: "magi", label: "The three wise men", at: [-5, 8] }] },
  nativity: { sky: NIGHT, ground: "floor", props: [["stable", 0, -10, 1.4], ["nativity", 0, -2, 1], ["ox", -20, -6, 0.75, 0.5], ["donkey", -7, -15, 0.9, 0.2], ["lantern", -9, -4, 1, 0, 0, { y: 14 }], ["sheep", -5, 15, 0.7], ["sheep", -16, 11, 0.7]],
    fx: [{ kind: "stars" }, { kind: "light", at: [0, 32, -10], color: "#fff3a0" }, { kind: "lamp", at: [0, 12, 6], color: "#ffcf8a", size: 1.1 }, { kind: "glow", at: [-9, 15, -4], color: "#ffcf6a" }, { kind: "rays", at: [16, 17, 7], color: "#fff8e0", size: 0.7 }],
    cam: "push",
    cast: [{ role: "mary", label: "The Virgin Mary", at: [-11, -1], turn: 0.3, stay: true }, { role: "joseph", label: "Joseph", at: [11, -3], turn: -0.3, stay: true }, { role: "jesus", label: "Baby Jesus, in the manger", at: [0, -2], stay: true },
      { role: "shepherds", label: "The shepherds", at: [16, 12], turn: -0.4, stay: true }, { role: "angel", label: "The angel over the shepherds", at: [16, 7], y: 10 }] },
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
  // ── week 1 (Dec 18) ──
  earth: () => piece(16, (v) => v.ball(8, 8, 7, 5.2, (x, y, z) => {
    const land = hash(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2)) > 0.55;
    return x <= 8 ? shade(land ? "#4fae5a" : "#3f8fe0", 1.1) : land ? "#2f5a3a" : "#1f3a78"; // day on the left, night on the right
  })),
  island: () => piece(20, (v) => {
    v.ellipsoid(10, 10, 0, 8, 6, 2.5, tex("#e0c48a", 0.08));
    v.ellipsoid(10, 10, 1, 6, 4.5, 2, tex("#6fb04a", 0.1));
    for (let i = 0; i < 5; i++) v.ball(6 + hash(i, 2, 2) * 8, 7 + hash(2, i, 2) * 6, 3, 1.2, tex("#3f8f3f", 0.12));
  }),
  "fruit-tree": () => piece(32, (v) => {
    for (let z = 0; z <= 12; z++) v.disc(16, 16, z, z < 2 ? 2.4 : 1.4, tex("#7a5230", 0.1));
    for (const [dx, dy] of [[-5, 0], [5, 1], [0, -4], [1, 5]]) v.line([16, 16, 11], [16 + dx, 16 + dy, 15], "#7a5230", 1);
    v.ellipsoid(16, 16, 18, 10, 9, 6, (x, y, z) => (hash(x, y, z) > 0.93 ? "#d8302e" : shade("#3f9a48", 0.9 + hash(y, z, x) * 0.25)));
    for (let i = 0; i < 16; i++) { const a = hash(i, 5, 1) * 6.28, h = 14 + hash(5, i, 1) * 8; v.set(16 + Math.cos(a) * 10, 16 + Math.sin(a) * 9, h, "#e04a3a"); }
  }),
  lion: () => piece(16, (v) => { // resting, head up
    v.ellipsoid(9, 8, 2, 5, 2.6, 2, tex("#d8a24a", 0.06));
    v.ball(3, 8, 4, 2.6, tex("#8a5422", 0.1)); v.ball(2, 8, 4, 1.8, tex("#d8a24a", 0.06));
    v.set(1, 7, 5, "#2a1a10"); v.set(1, 9, 5, "#2a1a10"); v.set(0, 8, 4, "#4a2a1a");
    v.box(2, 6, 0, 4, 6, 1, "#c8923a"); v.box(2, 10, 0, 4, 10, 1, "#c8923a");
    v.line([14, 8, 2], [15, 8, 4], "#c8923a"); v.set(15, 8, 5, "#6a3a1a");
  }),
  snake: () => piece(12, (v) => {
    for (let x = 0; x <= 10; x++) { const y = 6 + Math.round(Math.sin(x / 1.6) * 2), c = x % 2 ? "#3f8a3a" : "#5aa84a"; v.set(x, y, 0, c); v.set(x, y + 1, 0, c); }
    v.box(9, 6, 1, 10, 7, 3, "#3f8a3a"); v.box(9, 5, 4, 11, 7, 4, "#5aa84a"); v.set(11, 5, 5, "#e8d040"); v.set(9, 5, 5, "#e8d040");
  }),
  ark: () => piece(44, (v) => {
    const plank = (x, y, z) => shade(z % 2 ? "#7a4c24" : "#8a5a2e", 0.94 + hash(x, y, z) * 0.12);
    for (let z = 0; z <= 9; z++) { const w = 13 + Math.min(z, 5) * 1.4, d = 4 + Math.min(z, 4) * 0.9; v.box(Math.round(22 - w), Math.round(22 - d), z, Math.round(22 + w), Math.round(22 + d), z, plank); }
    for (let z = 10; z <= 15; z++) v.box(14, 18, z, 30, 26, z, tex("#a87444", 0.06)); // the house
    for (let z = 16; z <= 19; z++) { const t = z - 16; v.box(12 + t, 17 + t, z, 32 - t, 27 - t, z, tex("#5a3a1e", 0.06)); } // its roof
    for (let x = 16; x <= 28; x += 3) v.set(x, 17, 13, "#2a1a10"); // a row of small windows
    v.box(19, 12, 1, 25, 12, 6, "#3a2414"); // the big door, open
    for (let i = 0; i <= 12; i++) v.box(19, 11 - i, Math.max(0, 1 - Math.floor(i / 12)), 25, 11 - i, Math.max(0, 5 - Math.round(i * 0.45)), tex("#9a6a3a", 0.05)); // the ramp
  }),
  rainbow: () => piece(48, (v) => ["#e04a3a", "#f2a33a", "#f2d63a", "#4fb85a", "#3f8fe0", "#7a4fc0"].forEach((c, i) => v.upright(24, 24, 0, 22 - i, c, 21 - i))),
  ram: () => piece(12, (v) => {
    v.ellipsoid(6, 6, 4, 3.6, 2.4, 2.4, tex("#d8cbb0", 0.06));
    v.box(9, 5, 4, 11, 7, 6, "#4a3a30"); v.set(11, 4, 6, "#ffffff");
    for (const y of [4, 8]) { v.set(9, y, 7, "#c8b08a"); v.set(8, y, 6, "#c8b08a"); v.set(8, y, 5, "#c8b08a"); v.set(9, y, 4, "#c8b08a"); } // curled horns
    for (const [x, y] of [[4, 5], [4, 7], [8, 5], [8, 7]]) v.box(x, y, 0, x, y, 2, "#3a3430");
  }),
  thicket: () => piece(20, (v) => {
    for (let i = 0; i < 7; i++) v.ball(5 + hash(i, 1, 9) * 10, 6 + hash(9, i, 1) * 8, 2 + hash(i, 9, 3) * 4, 2.4, tex("#4a6a2a", 0.14));
    for (let i = 0; i < 8; i++) { const a = hash(i, 3, 3) * 6.28; v.line([10, 10, 1], [10 + Math.cos(a) * 7, 10 + Math.sin(a) * 6, 6 + hash(3, i, 3) * 3], "#6a4a2a"); }
  }),
  "altar-wood": () => piece(16, (v) => {
    for (let z = 0; z <= 4; z++) for (let x = 3; x <= 12; x++) for (let y = 5; y <= 10; y++) if (hash(x, y, z) > 0.08) v.set(x, y, z, tex(hash(x, z, y) > 0.5 ? "#b0a48c" : "#9a8e7a", 0.08));
    for (let y = 6; y <= 9; y++) v.line([3, y, 5 + (y % 2)], [12, y, 5 + (y % 2)], y % 2 ? "#8a5a2e" : "#6b4020"); // the wood, laid in order
  }),
  "ladder-tall": () => piece(48, (v) => {
    for (const x of [17, 29]) v.box(x, 23, 0, x + 1, 24, 47, tex("#e8d4a0", 0.06));
    for (let z = 2; z <= 46; z += 4) v.box(19, 23, z, 28, 24, z, "#fff1c8");
  }),
  "egypt-gate": () => piece(48, (v) => {
    const stone = tex("#e0c48a", 0.05);
    for (const cx of [10, 38]) for (let z = 0; z <= 22; z++) { const w = 7 - z * 0.12; v.box(Math.round(cx - w), 20, z, Math.round(cx + w), 27, z, z % 6 === 5 ? "#2f5fae" : z % 6 === 4 ? "#c0262d" : stone); }
    v.box(16, 21, 16, 32, 26, 20, stone); v.box(16, 20, 18, 32, 20, 18, "#2f5fae");
    v.ball(24, 19, 19, 1.6, GOLD); v.box(19, 19, 19, 22, 19, 19, "#2f5fae"); v.box(26, 19, 19, 29, 19, 19, "#2f5fae"); // the winged sun
  }),
  sacks: () => piece(20, (v) => {
    for (const [x, y, z] of [[6, 8, 0], [12, 9, 0], [9, 13, 0], [9, 10, 4]]) { v.ellipsoid(x, y, z + 2.5, 2.6, 2.4, 2.8, tex("#c8a878", 0.08)); v.set(x, y, z + 5.6, "#7a5a3a"); }
    for (let i = 0; i < 10; i++) v.set(3 + hash(i, 1, 4) * 14, 3 + hash(4, i, 1) * 4, 0, "#e8c84a"); // spilled grain
  }),
  // ── week 2 (Dec 18) ──
  mountain: () => piece(48, (v) => { // Mount Sinai: a rocky peak, red-brown in layers
    for (let z = 0; z <= 30; z++) {
      const r = 22 * (1 - z / 32);
      v.disc(24 + Math.round(Math.sin(z / 4) * 1.5), 24, z, r, (x, y) => shade(z % 5 < 2 ? "#8a6a5a" : "#a08070", 0.9 + hash(x, y, z) * 0.2), r > 3 ? r - 3 : 0);
    }
    v.disc(24, 24, 0, 19, tex("#8a6a5a", 0.1));
  }),
  "fire-bush": () => piece(20, (v) => { // the bush that burns and is not burnt up: green leaves (the fire is an effect)
    for (let i = 0; i < 9; i++) v.ball(6 + hash(i, 2, 7) * 8, 7 + hash(7, i, 2) * 6, 3 + hash(i, 7, 2) * 5, 2.6, (x, y, z) => shade(hash(x, y, z) > 0.8 ? "#6fc04a" : "#3f8f3f", 0.9 + hash(z, x, y) * 0.2));
    for (let z = 0; z <= 3; z++) v.set(10, 10, z, "#6a4a2a");
  }),
  "city-wall": () => piece(48, (v) => { // Jericho: a mud-brick wall with two towers, battlements and a gate
    const brick = (x, y, z) => shade((x + (z % 2) * 2) % 4 === 0 ? "#b08a5a" : "#c8a070", 0.93 + hash(x, y, z) * 0.12);
    v.box(4, 20, 0, 43, 25, 13, brick);
    for (let x = 4; x <= 43; x += 3) v.box(x, 20, 14, x + 1, 25, 15, brick);
    for (const x0 of [2, 36]) { v.box(x0, 18, 0, x0 + 9, 27, 19, brick); for (let x = x0; x <= x0 + 9; x += 3) v.box(x, 18, 20, x + 1, 27, 21, brick); v.box(x0 + 4, 17, 13, x0 + 5, 17, 15, "#3a2414"); }
    v.box(21, 19, 0, 26, 19, 8, "#5a3a1e"); v.box(22, 18, 0, 25, 18, 7, "#6b4a2b"); // the gate, shut
  }),
  "ark-covenant": () => piece(16, (v) => { // the Ark of the Covenant: a gold chest, two cherubim on the lid, carrying poles
    v.box(4, 6, 2, 11, 9, 5, GOLD); v.box(3, 5, 6, 12, 10, 6, "#f2d36a");
    for (const [x, d] of [[5, 1], [10, -1]]) { v.box(x, 7, 7, x, 8, 9, GOLD); v.set(x + d, 7, 9, "#f2d36a"); v.set(x + 2 * d, 7, 10, "#f2d36a"); }
    for (const y of [5, 10]) v.line([0, y, 3], [15, y, 3], "#7a5230");
  }),
  barley: () => piece(16, (v) => { // a patch of ripe barley: thin stalks, each with a bearded head
    for (let i = 0; i < 34; i++) {
      const x = 1 + hash(i, 1, 6) * 14, y = 1 + hash(6, i, 1) * 14, h = 7 + Math.round(hash(i, 6, 1) * 4), lean = hash(1, 6, i) > 0.5 ? 1 : 0;
      for (let z = 0; z < h; z++) v.set(x + (z > h - 3 ? lean : 0), y, z, z < 3 ? "#9aa84a" : "#d8b850");
      v.set(x + lean, y, h, "#f2d36a"); v.set(x + lean, y, h + 1, "#e8c860");
    }
  }),
  sheaf: () => piece(12, (v) => { // a tied sheaf standing up, the heads spreading at the top
    for (let z = 0; z <= 8; z++) v.disc(6, 6, z, z < 3 ? 2 : z < 6 ? 1.6 : 1 + (z - 5) * 0.8, z >= 7 ? "#f2d36a" : tex("#d8b850", 0.08));
    v.disc(6, 6, 4, 1.8, "#8a5a2e");
  }),
  lampstand: () => piece(16, (v) => { // the lamp of God (1 Samuel 3:3): gold, seven lamps lit
    v.disc(8, 8, 0, 3, GOLD); v.box(8, 8, 1, 8, 8, 10, GOLD);
    for (const d of [2, 4, 6]) for (const s of [-1, 1]) { v.line([8, 8, 4], [8 + s * d, 8, 6 + d / 2], GOLD); v.box(8 + s * d, 8, 6 + d / 2, 8 + s * d, 8, 10, GOLD); v.set(8 + s * d, 8, 11, "#ffcf3a"); v.set(8 + s * d, 8, 12, "#fff3a0"); }
    v.set(8, 8, 11, "#ffcf3a"); v.set(8, 8, 12, "#fff3a0");
  }),
  curtain: () => piece(48, (v) => { // the house of the Lord at night: two pillars and the great curtain, blue, purple and scarlet
    const weave = (x, y, z) => shade(["#2f4f9a", "#5a2f7a", "#9a2a3a"][Math.floor(x / 4) % 3], 0.75 + hash(x, y, z) * 0.12);
    v.box(8, 26, 0, 39, 27, 24, weave);
    for (let x = 10; x <= 37; x += 9) v.set(x, 25, 16, "#c8a040");
    for (const x of [4, 42]) v.box(x, 24, 0, x + 2, 28, 26, tex("#8a7a62", 0.06));
    v.box(3, 24, 27, 45, 28, 28, tex("#6a5a48", 0.06));
  }),
  stump: () => piece(24, (v) => { // the stump of Jesse: cut low, its rings showing, roots spreading
    for (let z = 0; z <= 7; z++) v.disc(12, 12, z, 6 - (z > 5 ? 0.5 : 0), (x, y) => (z === 7 ? (Math.round(Math.hypot(x - 12, y - 12)) % 2 ? "#c8a070" : "#a8804a") : shade("#5a3a22", 0.85 + hash(x, y, z) * 0.3)));
    for (let a = 0; a < 6; a++) { const t = a * 1.05 + 0.3; v.line([12 + Math.cos(t) * 5, 12 + Math.sin(t) * 5, 1], [12 + Math.cos(t) * 10, 12 + Math.sin(t) * 10, 0], "#4a2e1a"); }
  }),
  shoot: () => piece(16, (v) => { // the new shoot (Isaiah 11:1): bright green, leaves, a white blossom
    for (let z = 0; z <= 10; z++) v.set(8 + (z > 6 ? 1 : 0), 8, z, "#5ac04a");
    for (const [x, z, d] of [[7, 4, -1], [10, 6, 1], [7, 8, -1], [10, 9, 1]]) { v.set(x, 8, z, "#7ad85a"); v.set(x + d, 8, z + 1, "#7ad85a"); v.set(x, 7, z, "#5ac04a"); }
    v.ball(9, 8, 12, 1.2, "#ffffff"); v.set(9, 7, 12, "#f2d36a");
  }),
  stones: () => piece(12, (v) => { // five smooth stones from the brook (1 Samuel 17:40)
    for (const [x, y] of [[3, 4], [6, 3], [9, 5], [4, 8], [8, 8]]) v.ellipsoid(x, y, 0.5, 1.4, 1.1, 0.9, tex("#a8a8a0", 0.08));
  }),
  // ── week 3 (Dec 18) ──
  terrace: () => piece(48, (v) => { // David's palace roof in Jerusalem (2 Samuel 11:2): a stone rail, two columns, the city below
    const stone = tex("#e2d6bc", 0.05);
    v.box(2, 30, 0, 45, 33, 3, stone); for (let x = 3; x <= 44; x += 3) v.box(x, 30, 4, x, 31, 6, stone); v.box(2, 30, 7, 45, 33, 7, tex("#cfc2a4", 0.05));
    for (const x of [4, 41]) { v.box(x, 26, 0, x + 2, 28, 20, tex("#efe4c8", 0.04)); v.box(x - 1, 25, 21, x + 3, 29, 22, "#d8cdb4"); }
    v.box(3, 25, 23, 44, 29, 24, tex("#8a3a5a", 0.06)); // a purple cloth beam between the columns
    for (let i = 0; i < 14; i++) { // the rooftops of the city beyond: flat white and tan houses, stepping down the hill
      const x = 1 + Math.floor(hash(i, 9, 2) * 40), y = 36 + Math.floor(hash(9, i, 2) * 8), h = 9 + (y - 36) + Math.floor(hash(i, 2, 9) * 5), w = 3 + Math.floor(hash(2, i, 9) * 3);
      v.box(x, y, 0, x + w, y + 3, h, tex(i % 3 ? "#efe6d2" : "#d8c49a", 0.05)); v.box(x + 1, y, h - 3, x + 1, y, h - 2, "#3a2c20");
    }
  }),
  temple: () => piece(48, (v) => { // Solomon's Temple (1 Kings 6-7): the stone front, the two bronze pillars, the gold doors carved with cherubim
    const stone = (x, y, z) => shade(z % 3 === 0 ? "#d8c8a0" : "#e8dcbc", 0.95 + hash(x, y, z) * 0.08);
    v.box(8, 30, 0, 39, 46, 26, stone); v.box(12, 28, 27, 35, 44, 30, stone); v.box(6, 29, 26, 41, 46, 26, "#c8b890");
    v.box(6, 22, 0, 41, 29, 1, tex("#cfc2a4", 0.05)); v.box(8, 25, 2, 39, 29, 2, tex("#cfc2a4", 0.05)); // the steps
    for (const x of [12, 33]) { v.cone(x, 26, 2, 19, 1.8, 1.8, tex("#b0703a", 0.08)); v.cone(x, 26, 20, 22, 2.6, 2.6, "#c8864a"); for (let a = 0; a < 6; a++) v.set(x + Math.round(Math.cos(a) * 3), 26 + Math.round(Math.sin(a) * 2), 23, "#d89a5a"); }
    v.box(19, 29, 3, 28, 29, 20, GOLD); v.box(23, 28, 3, 24, 28, 20, "#c89a3a"); // the gold doors, shut, a line between them
    for (const x0 of [20, 25]) { // a cherub on each door: wings up and a head, in pale gold
      v.box(x0 + 1, 28, 10, x0 + 1, 28, 13, "#f6dc8a"); v.set(x0 + 1, 28, 14, "#f6dc8a"); v.line([x0, 28, 12], [x0, 28, 17], "#f6dc8a"); v.line([x0 + 2, 28, 12], [x0 + 2, 28, 17], "#f6dc8a");
      for (const z of [6, 17]) v.box(x0, 28, z, x0 + 2, 28, z, "#f6dc8a");
    }
  }),
  basin: () => piece(16, (v) => { // the bronze Sea (1 Kings 7:23-25): a great round bowl of water standing on oxen
    for (let a = 0; a < 4; a++) { const x = 8 + Math.round(Math.cos(a * 1.57 + 0.78) * 4), y = 8 + Math.round(Math.sin(a * 1.57 + 0.78) * 4); v.box(x - 1, y - 1, 0, x + 1, y + 1, 3, tex("#a8682e", 0.08)); }
    for (let z = 4; z <= 7; z++) v.disc(8, 8, z, 4 + (z - 4) * 0.9, tex("#b0703a", 0.08), z === 7 ? 6 : 0);
    v.disc(8, 8, 7, 6, (x, y) => (hash(x, y, 7) > 0.8 ? "#bfe6ff" : "#4f9ae0"));
    v.disc(8, 8, 8, 7.2, "#c8864a", 6.4);
  }),
  jars: () => piece(12, (v) => { // the widow's jar of flour and jug of oil (1 Kings 17:16): they never ran out
    v.cone(4, 6, 0, 5, 2.2, 1.6, tex("#b0683a", 0.08)); v.disc(4, 6, 6, 1.4, "#f8f4e8"); v.set(4, 6, 7, "#f8f4e8");
    v.cone(9, 6, 0, 3, 1.6, 1.2, tex("#8a4a2a", 0.08)); v.box(9, 6, 4, 9, 6, 5, "#8a4a2a"); v.set(9, 6, 6, "#e8c040"); v.set(10, 6, 3, "#8a4a2a"); v.set(10, 6, 4, "#8a4a2a");
  }),
  "high-throne": () => piece(32, (v) => { // the Lord's throne, high and lifted up (Isaiah 6:1): steps, gold, the long white train filling the floor
    for (let s = 0; s < 4; s++) v.box(6 + s * 2, 18 + s * 2, s * 2, 25 - s * 2, 31, s * 2 + 1, tex("#d8cdb4", 0.04));
    v.box(11, 27, 8, 20, 29, 22, GOLD); v.box(11, 24, 8, 20, 29, 12, GOLD); v.box(13, 25, 13, 18, 26, 13, "#f6f3ea");
    for (const x of [10, 21]) v.box(x, 24, 8, x, 29, 15, "#f2d36a");
    for (let y = 2; y <= 24; y++) { const w = 3 + (24 - y) * 0.35; v.box(Math.round(15.5 - w), y, y > 17 ? (y - 17) : 0, Math.round(15.5 + w), y, y > 17 ? (y - 17) : 0, shade("#f6f3ea", 0.93 + hash(y, 1, 2) * 0.08)); }
  }),
  tongs: () => piece(12, (v) => { // the seraph's tongs with a burning coal from the altar (Isaiah 6:6)
    v.line([1, 6, 1], [8, 6, 6], "#8a8a90"); v.line([1, 6, 2], [8, 6, 7], "#a8a8b0");
    v.ball(9, 6, 7, 1.2, "#ff5a1e"); v.set(9, 5, 7, "#ffcf3a");
  }),
  "royal-throne": () => piece(24, (v) => { // the king's throne in the palace at Susa: steps, gold, a blue and white canopy
    for (let s = 0; s < 3; s++) v.box(3 + s, 6 + s * 2, s, 20 - s, 22, s, tex("#cfc2a4", 0.04));
    v.box(8, 18, 3, 15, 21, 8, GOLD); v.box(8, 20, 9, 15, 21, 16, GOLD); v.box(9, 18, 9, 14, 19, 9, "#a8243a");
    for (const x of [5, 18]) v.box(x, 20, 3, x, 21, 22, "#d8cdb4");
    for (let x = 4; x <= 19; x++) v.box(x, 16, 23, x, 22, 23, x % 4 < 2 ? "#2f5fae" : "#f6f3ea"); v.box(4, 16, 21, 19, 16, 22, "#2f5fae");
  }),
  carpet: () => piece(32, (v) => v.box(12, 0, 0, 19, 31, 0, (x, y) => (x === 12 || x === 19 ? GOLD : shade("#a8243a", 0.94 + hash(x, y, 0) * 0.1)))),
  scroll: () => piece(32, (v) => { // the prophet's scroll, open on a low stand: two rollers and lines of writing (Isaiah 9; Micah 5)
    v.box(7, 10, 0, 24, 21, 2, tex("#7a5230", 0.06)); // the stand
    for (let y = 9; y <= 22; y++) for (let x = 7; x <= 24; x++) v.set(x, y, 3, shade("#efe3c2", 0.96 + hash(x, y, 1) * 0.06));
    for (let y = 11; y <= 20; y += 3) { let x = 9; while (x < 23) { const w = 1 + Math.floor(hash(x, y, 5) * 3); for (let i = 0; i < w && x + i < 23; i++) v.set(x + i, y, 3, "#8a6a4a"); x += w + 2; } }
    for (const x of [5, 26]) { for (let y = 8; y <= 23; y++) v.upright(x, y, 4, 2, "#e2d2a8"); v.box(x, 6, 4, x, 7, 4, "#7a5230"); v.box(x, 24, 4, x, 25, 4, "#7a5230"); }
  }),
  bethlehem: () => piece(32, (v) => { // little Bethlehem on its hill (Micah 5:1): white houses with flat roofs, lights in the windows
    v.ellipsoid(16, 16, 0, 15, 12, 6, tex("#8a9a5a", 0.08));
    for (let i = 0; i < 14; i++) {
      const x = 4 + Math.floor(hash(i, 4, 4) * 22), y = 6 + Math.floor(hash(4, i, 4) * 18), z = Math.round(6 * Math.sqrt(Math.max(0, 1 - ((x - 16) / 15) ** 2 - ((y - 16) / 12) ** 2))) - 1;
      v.box(x, y, z, x + 3, y + 3, z + 3 + (i % 2), tex("#f2ece0", 0.05)); v.set(x + 1, y - 0, z + 2, "#ffcf6a");
    }
  }),
  "incense-altar": () => piece(12, (v) => { // the gold altar of incense before the curtain (Exodus 30:1-3; Luke 1:11): square, a horn at each corner, hot coals
    v.box(3, 3, 0, 8, 8, 8, GOLD); v.box(2, 2, 8, 9, 9, 8, "#f2d36a");
    for (const [x, y] of [[2, 2], [9, 2], [2, 9], [9, 9]]) v.set(x, y, 9, "#f2d36a");
    for (let x = 4; x <= 7; x++) for (let y = 4; y <= 7; y++) v.set(x, y, 9, hash(x, y, 9) > 0.5 ? "#ff7a2a" : "#c83a1e");
  }),
  // ── week 4 (Dec 18) ──
  "nazareth-house": () => piece(32, (v) => { // Mary's house in Nazareth: whitewashed stone, a flat roof, an open doorway, a window, a step
    const wall = (x, y, z) => shade("#efe6d2", 0.92 + hash(x, y, z) * 0.1);
    v.box(4, 12, 0, 27, 27, 16, wall); v.box(3, 11, 17, 28, 28, 17, tex("#c8b890", 0.05)); for (let x = 3; x <= 28; x += 2) v.set(x, 11, 18, "#c8b890");
    v.box(12, 11, 0, 17, 13, 11, "#3a2c20"); v.box(11, 11, 0, 11, 11, 12, "#8a5a2e"); v.box(18, 11, 0, 18, 11, 12, "#8a5a2e"); v.box(11, 11, 12, 18, 11, 12, "#8a5a2e"); // the doorway
    v.box(21, 11, 7, 24, 11, 10, "#3a2c20"); v.box(21, 10, 6, 24, 10, 6, "#8a5a2e"); // a window
    v.box(10, 8, 0, 19, 10, 0, tex("#cfc2a4", 0.05)); // the step
  }),
  lily: () => piece(10, (v) => { // a small Easter-white lily in a clay pot: one slim stem, two big trumpet blooms
    v.cone(5, 5, 0, 2, 1.6, 2, tex("#b0683a", 0.08)); for (let z = 3; z <= 8; z++) v.set(5, 5, z, "#4f9a4a"); v.set(4, 5, 4, "#5ab04a");
    for (const [x, z] of [[4, 9], [7, 7]]) { v.box(x - 1, 4, z, x + 1, 6, z, "#ffffff"); v.box(x, 4, z + 1, x, 6, z + 1, "#fbf8ee"); v.set(x - 1, 5, z + 1, "#fbf8ee"); v.set(x + 1, 5, z + 1, "#fbf8ee"); v.set(x, 5, z, "#f2d36a"); v.set(x, 5, z - 1, "#5ab04a"); }
    v.set(6, 5, 7, "#4f9a4a");
  }),
  dove: () => piece(12, (v) => { // the dove of the Holy Spirit, wings spread, flying down
    v.ellipsoid(6, 6, 6, 1.4, 2.4, 1.2, "#ffffff"); v.ball(6, 4, 7, 1.1, "#ffffff"); v.set(6, 3, 7, "#f2a33a"); v.set(5, 3, 8, "#2a2a2a"); v.set(7, 3, 8, "#2a2a2a");
    for (let i = 1; i <= 5; i++) for (const s of [-1, 1]) { v.set(6 + s * (1 + i), 6 + (i > 3 ? 1 : 0), 6 + Math.round(i * 0.4), "#fbf8ee"); v.set(6 + s * (1 + i), 7, 6 + Math.round(i * 0.4), "#f4f0e4"); }
    v.box(5, 8, 6, 7, 9, 6, "#f4f0e4");
  }),
  "hill-town": () => piece(48, (v) => { // a town in the hill country of Judah (Luke 1:39): a green hill, white houses stepping up it
    v.ellipsoid(24, 30, 0, 23, 16, 11, tex("#8aa85a", 0.08));
    for (let i = 0; i < 16; i++) {
      const x = 6 + Math.floor(hash(i, 6, 1) * 34), y = 20 + Math.floor(hash(6, i, 1) * 18), d = ((x - 24) / 23) ** 2 + ((y - 30) / 16) ** 2;
      if (d > 0.8) continue;
      const z = Math.round(11 * Math.sqrt(1 - d)) - 2;
      v.box(x, y, z, x + 3, y + 3, z + 3 + (i % 3 ? 0 : 1), tex(i % 4 ? "#f2ece0" : "#e2d2b0", 0.05)); v.set(x + 1, y, z + 1, "#3a2c20");
    }
  }),
  reeds: () => piece(12, (v) => { for (let i = 0; i < 14; i++) { const x = 1 + hash(i, 3, 8) * 10, y = 1 + hash(8, i, 3) * 10, h = 4 + Math.floor(hash(i, 8, 3) * 4); for (let z = 0; z < h; z++) v.set(x, y, z, z < 2 ? "#5a8a3a" : "#7aa84a"); v.set(x, y, h, "#8a5a2e"); } }),
  wilderness: () => piece(48, (v) => { // the bare, rocky hills of the wilderness of Judea where John grew up (Luke 1:80)
    for (let i = 0; i < 6; i++) v.ellipsoid(6 + i * 7 + hash(i, 1, 4) * 4, 34 + hash(4, i, 1) * 8, 0, 7 + hash(i, 4, 1) * 4, 6, 6 + hash(1, i, 4) * 7, (x, y, z) => shade(z > 7 ? "#c8a878" : "#b8946a", 0.88 + hash(x, y, z) * 0.16));
    for (let i = 0; i < 7; i++) v.ellipsoid(4 + hash(i, 7, 7) * 40, 24 + hash(7, i, 7) * 8, 0, 1.6, 1.4, 1.2, tex("#9a8e7a", 0.12));
  }),
  workshop: () => piece(40, (v) => { // Joseph's workshop: a plank wall with his tools hung on pegs, a workbench, a stack of boards
    v.box(2, 32, 0, 37, 34, 20, (x, y, z) => shade(x % 5 === 0 ? "#5a3a22" : "#7a5232", 0.9 + hash(x, y, z) * 0.12));
    v.box(5, 31, 12, 5, 31, 16, "#a8a8b0"); v.box(4, 31, 16, 6, 31, 16, "#7a5230"); // a saw
    v.box(10, 31, 11, 10, 31, 15, "#7a5230"); v.box(9, 31, 15, 11, 31, 16, "#8a8a90"); // a hammer
    v.box(14, 31, 13, 17, 31, 13, "#7a5230"); v.box(15, 31, 14, 15, 31, 15, "#8a8a90"); // a chisel and a plane
    v.box(22, 24, 6, 35, 29, 7, tex("#9a6a3a", 0.06)); for (const [x, y] of [[23, 25], [34, 25], [23, 28], [34, 28]]) v.box(x, y, 0, x, y, 5, "#6a4020");
    v.box(26, 25, 8, 31, 27, 8, "#e2c290"); for (let x = 26; x <= 31; x += 2) v.set(x, 24, 8, "#f2dcb0"); // a plank being planed, curls of shavings
    for (let z = 0; z < 4; z++) v.box(4, 22 + z % 2, z, 14, 26 + z % 2, z, tex(z % 2 ? "#c8a070" : "#b08a5a", 0.05)); // a stack of boards
  }),
  dromedary: () => piece(28, (v) => { // a real camel: long legs, one hump, a long curved neck, a saddle blanket (his note: not tables)
    const fur = tex("#c8995a", 0.07);
    v.ellipsoid(13, 14, 12, 6.5, 3, 3, fur); v.ellipsoid(13, 14, 15, 3.2, 2.2, 2.6, fur); // body and hump
    for (const [x, y] of [[9, 12], [9, 16], [17, 12], [17, 16]]) { v.box(x, y, 0, x, y, 9, "#b8894a"); v.set(x, y, 0, "#8a6a3a"); }
    v.line([19, 14, 12], [22, 14, 15], "#c8995a", 1.5); v.line([22, 14, 15], [23, 14, 19], "#c8995a", 1.3);
    v.ellipsoid(24.5, 14, 19.5, 2.2, 1.2, 1.1, fur); v.set(26, 13, 19, "#3a2c20"); v.set(26, 15, 19, "#3a2c20"); v.set(24, 13, 20, "#2a1a10"); v.set(24, 15, 20, "#2a1a10"); v.set(23, 13, 21, "#b8894a"); v.set(23, 15, 21, "#b8894a");
    v.line([7, 14, 12], [6, 14, 8], "#8a6a3a"); // tail
    v.box(11, 11, 17, 15, 17, 17, "#a8243a"); v.box(11, 11, 14, 11, 11, 17, "#f2c94c"); v.box(15, 17, 14, 15, 17, 17, "#f2c94c"); // the saddle blanket, fringed
  }),
  gifts: () => piece(16, (v) => { // gold, frankincense and myrrh (Matthew 2:11)
    v.box(2, 6, 0, 6, 9, 3, GOLD); v.box(2, 6, 4, 6, 9, 4, "#f2d36a"); v.set(4, 6, 2, "#a8243a"); // a gold chest with a jewel
    v.cone(9, 8, 0, 4, 1.4, 1.8, "#f6f3ea"); v.disc(9, 8, 5, 1.2, "#c8a040"); v.set(9, 8, 6, "#c8a040"); // a white jar of frankincense with a gold lid
    v.cone(13, 8, 0, 2, 1.4, 1.2, "#3a6a9a"); v.box(13, 8, 3, 13, 8, 5, "#3a6a9a"); v.set(13, 8, 6, GOLD); // a blue flask of myrrh
  }),
  ox: () => piece(20, (v) => { // the ox at the manger: lying down, horns, a gentle face
    const hide = tex("#8a6a4a", 0.07);
    v.ellipsoid(10, 11, 3, 6, 3.6, 3, hide); v.box(14, 8, 3, 17, 12, 7, hide); v.box(17, 9, 3, 18, 11, 5, "#d8b8a0"); // body, head, muzzle
    v.set(16, 8, 6, "#1a1210"); v.set(16, 12, 6, "#1a1210"); for (const y of [7, 13]) { v.set(15, y, 8, "#efe4c8"); v.set(15, y + (y < 10 ? -1 : 1), 9, "#efe4c8"); }
    v.box(5, 8, 0, 15, 14, 0, hide);
  }),
  donkey: () => piece(20, (v) => { // the donkey: gray, long ears, a pale nose, standing
    const coat = tex("#8a8a8a", 0.06);
    v.ellipsoid(9, 10, 8, 5, 2.6, 2.6, coat); for (const [x, y] of [[6, 9], [6, 11], [12, 9], [12, 11]]) v.box(x, y, 0, x, y, 6, "#6a6a6a");
    v.line([13, 10, 9], [15, 10, 12], "#8a8a8a", 1.4); v.box(15, 9, 11, 18, 11, 13, coat); v.box(18, 9, 11, 18, 11, 12, "#e8e0d8");
    v.set(17, 9, 13, "#1a1210"); v.set(17, 11, 13, "#1a1210"); v.box(15, 9, 14, 15, 9, 16, "#6a6a6a"); v.box(15, 11, 14, 15, 11, 16, "#6a6a6a");
    v.box(4, 10, 7, 4, 10, 9, "#5a5a5a"); v.box(13, 10, 10, 14, 10, 11, "#3a3a3a"); // tail, mane
  }),
  lantern: () => piece(8, (v) => { v.box(3, 3, 0, 5, 5, 0, "#3a2c20"); v.box(3, 3, 1, 5, 5, 3, "#ffcf6a"); v.set(4, 4, 2, "#fff3c0"); v.box(3, 3, 4, 5, 5, 4, "#3a2c20"); v.set(4, 4, 5, "#3a2c20"); for (let z = 6; z <= 7; z++) v.set(4, 4, z, "#5a4a3a"); }),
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
export const sceneProps = (id) => (SCENES[id]?.props ?? []).map(([name, x, z, scale = 1, turn = 0, from = 0, { y = 0, fall = 0 } = {}]) => ({ name, x, z, scale, turn, from, y, fall }));

