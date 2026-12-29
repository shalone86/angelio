// Which Way, Lord?: the people. Shalone's characters, packed once by tools/which-way-build.mjs (data/which-way/people.json), and
// dressed here, so a child can be anyone and stay the same person from the cradle to the picture book.
// `dress` does what the lessons' playerLesson does (workshop/scripts/three.mjs); hub/test/which-way.test.js compares the two.

// Whole families: skin, hair, a second hair color. Hair is never the eye color (that would take the shine from the eyes).
const EYES = "#2a1a10", BLACK = "#1c1c22";
export const FAMILIES = [
  { skin: "#7a4a2a", hair: "#1a1210", hair2: "#141014" }, { skin: "#8a5a3a", hair: "#141014", hair2: "#33200f" }, { skin: "#c89060", hair: "#33200f", hair2: "#141014" },
  { skin: "#e8c090", hair: "#141014", hair2: "#1a1410" }, { skin: "#f0c69a", hair: "#8a4a24", hair2: "#5a3a1e" }, { skin: "#f6d2b0", hair: "#d8a850", hair2: "#8a5a2a" },
  { skin: "#b07a4a", hair: "#1a1410", hair2: "#33200f" }, { skin: "#e2b085", hair: "#5a3a1e", hair2: "#3a2414" },
];
/** What a child picks at the start (his ask, Dec 26): color, and what the voice calls it. A pick makes the family `{ skin, hair }`. */
export const SKINS = [["#f6d2b0", "Light skin"], ["#f0c69a", "Peach skin"], ["#e2b085", "Tan skin"], ["#c89060", "Golden brown skin"], ["#8a5a3a", "Brown skin"], ["#64402a", "Dark brown skin"]];
export const HAIRS = [["#141014", "Black hair"], ["#3a2414", "Dark brown hair"], ["#7a4e2a", "Brown hair"], ["#b5532a", "Red hair"], ["#d8a850", "Blond hair"], ["#f0d890", "Light blond hair"]];
export const familyOf = (fam) => (typeof fam === "number" ? FAMILIES[fam] : fam);
const BODY = {
  boy: ["child", "child-idle"], girl: ["child-girl", "child-girl-idle"], man: ["man", "man-idle"], beard: ["man-beard", "man-beard-idle"], woman: ["woman", "woman-idle"], bride: ["woman", "woman-veil-idle"],
  oldman: ["old-man", "old-man-idle"], oldwoman: ["woman", "old-woman-idle"], sickman: ["man", "old-man-lying"], kneelman: ["man", "man-kneel-forward"], lying: ["man-beard", "man-beard-asleep"],
  priest: ["man", "priest-mass-idle"], sprinkler: ["man", "priest-mass-sprinkle"], esprinkler: ["man-beard", "east-priest-sprinkle"], epriest: ["man-beard", "east-priest-phelonion-idle"], father: ["man", "priest-idle"], efather: ["man-beard", "east-priest-idle"], bishop: ["man", "bishop-mass-ordain"], ebishop: ["man-beard", "east-bishop-liturgy-ordain"],
  deacon: ["man", "deacon-idle"], nun: ["woman", "nun-idle"], jesus: ["man-beard", "jesus-risen-orans"],
  monk: ["man", "monk-idle"], emonk: ["man-beard", "monk-orthodox-skufia-idle"], eabbot: ["man-beard", "monk-orthodox-klobuk-idle"], enun: ["woman", "east-nun-idle"],
  bishopday: ["man", "bishop-idle"], ebishopday: ["man-beard", "east-bishop-idle"], cardinal: ["man", "cardinal-idle"], pope: ["man", "pope-idle"], sicklady: ["woman", "old-woman-idle"], mother: ["woman", "mary-idle"], clare: ["woman", "saint-clare-idle"], macrina: ["woman", "saint-macrina-idle"], elizabeth: ["woman", "elizabeth-idle"], peter: ["man", "peter-fisherman-idle"], john: ["man", "john-fisherman-idle"], apostle: ["man-beard", "joseph-idle"],
};
/** The services' work uniforms: spots of color, the cap, its brim. */
const UNIFORM = { army: [["#5f6b3a", "#4a5530", "#7d7a4c"], "#566134", "#434d28"], navy: [["#34466e", "#2a385a", "#465a86"], "#2c3a5e", "#1f2a46"], air: [["#76838d", "#5f6c76", "#929fa8"], "#4a6a94", "#36506f"], marines: [["#b8a272", "#94804f", "#cdb98a"], "#a8925f", "#837045"] };
const GRAY = { oldman: "#d8d4cc", oldwoman: "#d8d4cc", sickman: "#d8d0c4", sicklady: "#d8d4cc" };
/** Somebody for a scene: `who(kind, family, cloth, { mark, pose, … })`. */
export function who(kind, fam, cloth, more = {}) {
  const [body, figure] = BODY[kind], f = familyOf(fam), dress = /woman|girl|bride|nun|lady|monk|abbot/.test(kind);
  if (/^e(monk|abbot|nun)$/.test(kind)) cloth = BLACK;
  const look = { hair: kind === "nun" ? more.veil ?? BLACK : GRAY[kind] ?? more.hair ?? f.hair, eyes: EYES, skin: f.skin, ...(cloth ? { [dress ? "dress" : /priest|bishop|sprinkler/.test(kind) ? "chasuble" : "shirt"]: cloth } : {}), belt: more.belt ?? "#4a2c1a", shoes: more.shoes ?? "#3a2a20" };
  const recolor = kind === "epriest" || kind === "esprinkler" ? { "#000011": "hair", "#ffff33": "#d4a436" } : kind === "priest" || kind === "sprinkler" ? { "#3399cc": "skin", "#ffff33": "#d4a436", "#ffff00": "#e8c050" } : kind === "bride" ? { "#f4efe6": "#ffffff" } : { "#3399cc": "skin", ...(kind === "efather" ? { "#ffff33": "#000011", "#eeeeee": "#000011", "#ffcc66": "#000011" } : {}) };
  const { hair: _h, belt: _b, shoes: _s, veil: _v, ...rest } = more;
  return { body, figure, look, recolor, ...(/^e(monk|abbot)$/.test(kind) ? { poses: { sheet: "monk-poses" }, hat: "monk-idle" } : {}), ...(kind === "priest" ? { poses: { bless: "priest-mass-pour" } } : {}), ...(kind === "ebishop" ? { size: 1.7 } : {}), ...(kind === "jesus" ? { glow: "#fff2c0", glowAmount: 0.12 } : {}), ...rest };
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
export const filesOf = (c) => [c.figure, ...["walk", "kneel", "bless"].map((k) => c.poses?.[k] ?? `${c.figure.replace(/-idle$/, "")}-${k}`), c.poses?.sheet ?? sheetOf(c.figure), ...(c.halo === "add" ? ["jesus-risen-idle"] : []), ...(c.hat ? [c.hat] : [])];
/** The cast member with his blocks: `cells`, and `poseCells` for walking, kneeling, sitting… */
export function dress(c, figs) {
  const get = (slug) => cellsOf(figs[slug], c.look), out = { ...c }, to = Object.fromEntries(Object.entries(c.recolor ?? {}).map(([k, v]) => [k.toLowerCase(), c.look?.[v] ?? v]));
  const paint = (frames) => frames && frames.map((f) => f.map(([x, y, z, col]) => [x, y, z, to[String(col).toLowerCase()] ?? col]));
  const hand = (frames) => frames && frames.map((f) => { const skin = c.look?.skin ?? f.find((x) => /^#(cccc99|fad689)$/i.test(x[3]))?.[3]; return f.map((x) => (skin && String(x[3]).toLowerCase() === "#00ff00" ? [x[0], x[1], x[2], x[3], skin] : x)); });
  const base = c.figure.replace(/-idle$/, ""), poses = {};
  out.cells = hand(paint(get(c.figure))); out.standin = false;
  // the kneeling man has no hand marked: his front-most block of skin is it, or the ring he holds out falls to his feet (his note, Dec 26)
  if (c.figure === "man-kneel-forward") for (const f of out.cells ?? []) {
    const skin = (c.look?.skin ?? "").toLowerCase(), s = f.filter((x) => String(x[3]).toLowerCase() === skin), front = Math.max(...s.map((x) => x[2])), tips = s.filter((x) => x[2] === front), left = Math.min(...tips.map((x) => x[0]));
    for (const x of tips) if (x[0] <= left + 1) { x[4] = x[3]; x[3] = "#00ff00"; }
  }
  if (!out.cells) throw new Error(`No figure "${c.figure}".`);
  for (const k of ["walk", "kneel", "bless"]) if (`${base}-${k}` !== c.figure) { const p = hand(paint(get(c.poses?.[k] ?? `${base}-${k}`))); if (p) poses[k] = p; }
  const sheet = c.poses?.sheet ?? sheetOf(c.figure), sc = sheet !== c.figure ? hand(paint(get(sheet))) : null;
  if (sc && sc.length >= 12) poses.sheet = sc;
  // `hat: "monk-idle"`: his Eastern monks have no pose sheet, so they borrow the Latin monk's; what sets the Eastern one apart (his hat, his beard) moves along with the eyes
  if (c.hat && poses.sheet) {
    const eyes = (c.look?.eyes ?? "").toLowerCase(), at = (f) => { const x = f.filter((v) => String(v[3]).toLowerCase() === eyes); return x.length ? [Math.min(...x.map((v) => v[0])), Math.max(...x.map((v) => v[1])), Math.max(...x.map((v) => v[2]))] : null; };
    const plain = hand(paint(get(c.hat)))[0], mine = out.cells[0], a = at(mine), b = at(plain), k3 = (v) => v.slice(0, 3).join(), had = new Map(plain.map((v) => [[v[0] - b[0], v[1] - b[1], v[2] - b[2]].join(), v[3]]));
    const extra = mine.map((v) => [v[0] - a[0], v[1] - a[1], v[2] - a[2], v[3]]).filter((v) => v[1] >= -5 && had.get(k3(v)) !== v[3]);
    // the hat takes the place of the crown of hair: the locks beside it go, or the hat looks sunk into the hair (his note, Dec 27)
    const crown = Math.max(...plain.map((v) => v[1])), kept = new Set(mine.map((v) => [v[0] - a[0], v[1] - a[1], v[2] - a[2]].join())), locks = new Set(plain.filter((v) => v[1] === crown).map((v) => [v[0] - b[0], v[1] - b[1], v[2] - b[2]].join()).filter((k) => !kept.has(k)));
    poses.sheet = poses.sheet.map((f) => { const e = at(f); return e ? f.filter((v) => !locks.has([v[0] - e[0], v[1] - e[1], v[2] - e[2]].join())) : f; });
    for (const f of poses.sheet) { const e = at(f); if (!e) continue; const now = new Map(f.map((v, i) => [k3(v), i])); for (const v of extra) { const n = [v[0] + e[0], v[1] + e[1], v[2] + e[2], v[3]], i = now.get(k3(n)); if (i == null) f.push(n); else f[i] = n; } }
  }
  // `belly: true`: a mother with a baby on the way, a round belly under her dress, in every pose where her belt shows
  if (c.belly) for (const f of [out.cells, ...Object.values(poses)].flat()) {
    const at = (x, y, z) => f.some((q) => q[0] === x && q[1] === y && q[2] === z), B = f.filter((x) => String(x[3]).toLowerCase() === c.look.belt.toLowerCase()); if (!B.length) continue;
    const y = Math.min(...B.map((x) => x[1])), z = Math.max(...B.map((x) => x[2])); for (const x of new Set(B.filter((q) => q[2] === z).map((q) => q[0]))) for (const u of [y, y + 1]) if (!at(x, u, z + 1)) f.push([x, u, z + 1, c.look.dress]);
  }
  // `uniform: "army" | "navy" | "air" | "marines"`: his shirt or dress in that service's spots of color, `cap: true` a cap with a brim, `pin` the color of the rank on
  // the chest. All of it is counted from the eyes, so it stays put in every pose.
  if (c.uniform) {
    const [spots, cap, brim] = UNIFORM[c.uniform], eyes = c.look.eyes.toLowerCase(), hair = c.look.hair.toLowerCase(), cloth = (c.look.shirt ?? c.look.dress).toLowerCase(), k3 = (x, y, z) => `${x},${y},${z}`, spot = (x, y, z) => spots[Math.abs(Math.floor(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 4375.5)) % spots.length];
    for (const f of new Set([out.cells, ...Object.values(poses)].flat())) {
      const E = f.filter((v) => String(v[3]).toLowerCase() === eyes); if (!E.length) continue;
      const ex = Math.min(...E.map((v) => v[0])), rx = Math.max(...E.map((v) => v[0])), ey = Math.max(...E.map((v) => v[1])), ez = Math.max(...E.map((v) => v[2])), has = new Set(f.map((v) => k3(v[0], v[1], v[2])));
      const S = f.filter((v) => String(v[3]).toLowerCase() === cloth), top = Math.max(...S.map((v) => v[1])), front = Math.max(...S.filter((v) => v[1] === top).map((v) => v[2]));
      for (const v of S) v[3] = c.pin && v[1] === top && v[2] === front && v[0] === rx ? c.pin : spot(v[0] - ex, v[1] - ey, v[2] - ez);
      if (!c.cap) continue;
      const crown = Math.max(...f.filter((v) => String(v[3]).toLowerCase() === hair).map((v) => v[1]));
      for (const v of f) if (String(v[3]).toLowerCase() === hair && v[1] === crown) v[3] = cap;
      for (let x = ex; x <= rx; x++) if (!has.has(k3(x, crown, ez))) f.push([x, crown, ez, cap]);
      for (let x = ex; x <= rx; x++) if (!has.has(k3(x, crown, ez + 1))) f.push([x, crown, ez + 1, brim]);
    }
  }
  if (Object.keys(poses).length) out.poseCells = poses;
  if (c.halo === "add") {                                                       // a saint in Heaven: the halo of his risen Jesus, behind the head, on every frame
    const HALO = "#ffd75e", first = cellsOf(figs["jesus-risen-idle"], { eyes: EYES })?.[0] ?? [];
    const at = (f, e) => { const x = f.filter((v) => v[3].toLowerCase() === e); return x.length ? [Math.min(...x.map((v) => v[0])), Math.max(...x.map((v) => v[1])), Math.max(...x.map((v) => v[2]))] : null; };
    const base = at(first, EYES), thin = first.filter((v) => v[3].toLowerCase() === HALO), wide = /nun|monk/.test(c.figure);
    // round a wide veil or hat the halo is a third bigger, or nobody would see it
    const mx = thin.reduce((a, v) => a + v[0], 0) / thin.length, my = thin.reduce((a, v) => a + v[1], 0) / thin.length, R = Math.max(...thin.map((v) => Math.hypot(v[0] - mx, v[1] - my))) * 1.35;
    const ring = !wide ? thin : [...Array(21 * 21)].map((_, i) => [Math.round(mx) + 0.5 + (i % 21) - 10, Math.round(my) + 0.5 + Math.floor(i / 21) - 10, thin[0][2] - 1, HALO]).filter((v) => Math.hypot(v[0] - mx, v[1] - my) <= R);
    for (const f of [out.cells, ...Object.values(poses)].flat()) {
      const e = base && at(f, (c.look?.eyes ?? "").toLowerCase()); if (!e) continue;
      const has = new Set(f.map((v) => v.slice(0, 3).join())); f.push(...ring.map((v) => [v[0] + e[0] - base[0], v[1] + e[1] - base[1], v[2] + e[2] - base[2], HALO]).filter((v) => !has.has(v.slice(0, 3).join())));
    }
  }
  return out;
}
