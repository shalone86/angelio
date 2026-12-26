// Which Way, Lord?: the people. Shalone's characters, packed once by tools/which-way-build.mjs (data/which-way/people.json), and
// dressed here, so a child can be anyone and stay the same person from the cradle to the picture book.
// `dress` does what the lessons' playerLesson does (workshop/scripts/three.mjs); hub/test/which-way.test.js compares the two.

// Whole families: skin, hair, a second hair color. Hair is never the eye color (that would take the shine from the eyes).
const EYES = "#2a1a10";
export const FAMILIES = [
  { skin: "#7a4a2a", hair: "#1a1210", hair2: "#141014" }, { skin: "#8a5a3a", hair: "#141014", hair2: "#33200f" }, { skin: "#c89060", hair: "#33200f", hair2: "#141014" },
  { skin: "#e8c090", hair: "#141014", hair2: "#1a1410" }, { skin: "#f0c69a", hair: "#8a4a24", hair2: "#5a3a1e" }, { skin: "#f6d2b0", hair: "#d8a850", hair2: "#8a5a2a" },
  { skin: "#b07a4a", hair: "#1a1410", hair2: "#33200f" }, { skin: "#e2b085", hair: "#5a3a1e", hair2: "#3a2414" },
];
const BODY = {
  boy: ["child", "child-idle"], girl: ["child-girl", "child-girl-idle"], man: ["man", "man-idle"], beard: ["man-beard", "man-beard-idle"], woman: ["woman", "woman-idle"], bride: ["woman", "woman-veil-idle"],
  oldman: ["old-man", "old-man-idle"], oldwoman: ["woman", "old-woman-idle"], sickman: ["man", "old-man-lying"], kneelman: ["man", "man-kneel-forward"], lying: ["man-beard", "man-beard-asleep"],
  priest: ["man", "priest-mass-idle"], epriest: ["man-beard", "east-priest-phelonion-idle"], father: ["man", "priest-idle"], efather: ["man-beard", "east-priest-idle"], bishop: ["man", "bishop-mass-ordain"], ebishop: ["man-beard", "east-bishop-liturgy-ordain"],
  deacon: ["man", "deacon-idle"], nun: ["woman", "nun-idle"], jesus: ["man-beard", "jesus-risen-orans"],
  bishopday: ["man", "bishop-idle"], ebishopday: ["man-beard", "east-bishop-idle"], cardinal: ["man", "cardinal-idle"], pope: ["man", "pope-idle"], sicklady: ["woman", "old-woman-idle"], mother: ["woman", "mary-idle"], clare: ["woman", "saint-clare-idle"], macrina: ["woman", "saint-macrina-idle"], elizabeth: ["woman", "elizabeth-idle"], peter: ["man", "peter-fisherman-idle"], john: ["man", "john-fisherman-idle"], apostle: ["man-beard", "joseph-idle"],
};
const GRAY = { oldman: "#d8d4cc", oldwoman: "#d8d4cc", sickman: "#d8d0c4", sicklady: "#d8d4cc" };
/** Somebody for a scene: `who(kind, family, cloth, { mark, pose, … })`. */
export function who(kind, fam, cloth, more = {}) {
  const [body, figure] = BODY[kind], f = typeof fam === "number" ? FAMILIES[fam] : fam, dress = /woman|girl|bride|nun|lady/.test(kind);
  const look = { hair: GRAY[kind] ?? more.hair ?? f.hair, eyes: EYES, skin: f.skin, ...(cloth ? { [dress ? "dress" : /priest|bishop/.test(kind) ? "chasuble" : "shirt"]: cloth } : {}), belt: more.belt ?? "#4a2c1a", shoes: more.shoes ?? "#3a2a20" };
  const recolor = kind === "epriest" ? { "#000011": "hair", "#ffff33": "#d4a436" } : kind === "priest" ? { "#3399cc": "skin", "#ffff33": "#d4a436", "#ffff00": "#e8c050" } : kind === "bride" ? { "#f4efe6": "#ffffff" } : { "#3399cc": "skin", ...(kind === "efather" ? { "#ffff33": "#000011", "#eeeeee": "#000011", "#ffcc66": "#000011" } : {}) };
  const { hair: _h, belt: _b, shoes: _s, ...rest } = more;
  return { body, figure, look, recolor, ...(kind === "ebishop" ? { size: 1.7 } : {}), ...(kind === "jesus" ? { glow: "#fff2c0", glowAmount: 0.12 } : {}), ...rest };
}

// ───────── his files, unpacked and dressed ─────────
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const MARKS = { hair: ["#255359"], eyes: ["#0066ff", "#0b346e"], skin: ["#cccc99", "#fad689"], shirt: ["#ffcc99"], dress: ["#ff9966"], belt: ["#ff9999"], shoes: ["#ffcccc"], chasuble: ["#ff77a8", "#ffcc66"] };   // his marker colors (workshop/video/voxel-draw.js)
/** One packed figure's frames in a look: [[x, y, z, "#color"], …] each. */
export function cellsOf(fig, look) {
  if (!fig) return null;
  const swap = {};
  for (const [part, from] of Object.entries(MARKS)) if (look?.[part]) for (const h of from) swap[h] = look[part].toLowerCase();
  const pal = fig.pal.map((c) => swap[c.toLowerCase()] ?? c);
  return fig.frames.map((f) => { const b = bytes(f), out = []; for (let i = 0; i < b.length; i += 4) out.push([b[i] / 2 - 32, b[i + 1] / 2, b[i + 2] / 2 - 32, pal[b[i + 3]]]); return out; });
}
export const sheetOf = (figure) => `${{ "east-priest-phelonion": "east-priest" }[figure.replace(/-idle$/, "")] ?? figure.replace(/-idle$/, "")}-poses`;
/** Every packed file a cast member may use (the tool packs these). */
export const filesOf = (c) => [c.figure, ...["walk", "kneel", "bless"].map((k) => `${c.figure.replace(/-idle$/, "")}-${k}`), c.poses?.sheet ?? sheetOf(c.figure), ...(c.halo === "add" ? ["jesus-risen-idle"] : [])];
/** The cast member with his blocks: `cells`, and `poseCells` for walking, kneeling, sitting… */
export function dress(c, figs) {
  const get = (slug) => cellsOf(figs[slug], c.look), out = { ...c }, to = Object.fromEntries(Object.entries(c.recolor ?? {}).map(([k, v]) => [k.toLowerCase(), c.look?.[v] ?? v]));
  const paint = (frames) => frames && frames.map((f) => f.map(([x, y, z, col]) => [x, y, z, to[String(col).toLowerCase()] ?? col]));
  const hand = (frames) => frames && frames.map((f) => { const skin = c.look?.skin ?? f.find((x) => /^#(cccc99|fad689)$/i.test(x[3]))?.[3]; return f.map((x) => (skin && String(x[3]).toLowerCase() === "#00ff00" ? [x[0], x[1], x[2], x[3], skin] : x)); });
  const base = c.figure.replace(/-idle$/, ""), poses = {};
  out.cells = hand(paint(get(c.figure))); out.standin = false;
  if (!out.cells) throw new Error(`No figure "${c.figure}".`);
  for (const k of ["walk", "kneel", "bless"]) if (`${base}-${k}` !== c.figure) { const p = hand(paint(get(`${base}-${k}`))); if (p) poses[k] = p; }
  const sheet = c.poses?.sheet ?? sheetOf(c.figure), sc = sheet !== c.figure ? hand(paint(get(sheet))) : null;
  if (sc && sc.length >= 12) poses.sheet = sc;
  if (Object.keys(poses).length) out.poseCells = poses;
  if (c.halo === "add") {                                                       // a saint in Heaven: the halo of his risen Jesus, behind the head, on every frame
    const HALO = "#ffd75e", first = cellsOf(figs["jesus-risen-idle"], { eyes: EYES })?.[0] ?? [];
    const at = (f, e) => { const x = f.filter((v) => v[3].toLowerCase() === e); return x.length ? [Math.min(...x.map((v) => v[0])), Math.max(...x.map((v) => v[1])), Math.max(...x.map((v) => v[2]))] : null; };
    const base = at(first, EYES), ring = first.filter((v) => v[3].toLowerCase() === HALO);
    for (const f of [out.cells, ...Object.values(poses)].flat()) {
      const e = base && at(f, (c.look?.eyes ?? "").toLowerCase()); if (!e) continue;
      const has = new Set(f.map((v) => v.slice(0, 3).join())); f.push(...ring.map((v) => [v[0] + e[0] - base[0], v[1] + e[1] - base[1], v[2] + e[2] - base[2], HALO]).filter((v) => !has.has(v.slice(0, 3).join())));
    }
  }
  return out;
}
