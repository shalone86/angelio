// Which Way, Lord?: the story. The approved script is docs/wip/vocation-adventure-scenes.md (Dec 26, 2026); change it there too.
// A life `L` is plain data (it is saved). Each scene is a function of the life: where, who, what is said, and the buttons.
//   place, opts, shot   a lesson set, its options, its camera shot        cast, props, cues   as in a lesson (workshop/three/README.md)
//   marks               more spots in that set: { name: [x, z, face, y] } age                 the little label on top
//   say                 read aloud; then `choices` (2 to 4, no wrong ones), or on to `to`
//   choice: { icon, text, reply, cues, shot, set(L), to, stay }           `stay`: the reply, then the same buttons again
//   page                what the picture book at the end says about this moment ("You shared your lunch.")
// Pure: no DOM, so npm test walks every road.
import { who } from "./people.js";

// ───────── a new life ─────────
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const from = (r, list) => list[Math.floor(r() * list.length)];
/** `lastFamily`: how children came in the life before, so the next one is different. */
export function newLife(seed = Math.floor(Math.random() * 2 ** 31), lastFamily = null) {
  const r = rng(seed), fam = Math.floor(r() * 8), other = () => (fam + 1 + Math.floor(r() * 7)) % 8;
  const cloth = from(r, ["#e8574a", "#3f8fd0", "#4f9a48", "#e0902e", "#8a5ac0", "#1f9a94"]);
  return { v: 1, seed, sex: null, rite: null, fam, cloth, spouseFam: other(), spouseFam2: other(), friendFam: other(), friendSex: r() < 0.5 ? "boy" : "girl", priestFam: other(), otherFam: other(),
    family: from(r, ["baby", "baby", "baby", "baby", "baby", "twins", "twins", "twins", "adopted"].filter((f) => f === "baby" || f !== lastFamily)), kidSex: r() < 0.5 ? ["boy", "girl"] : ["girl", "boy"], surprises: pick2(r, ["hungry", "friend", "river", "easter", "call"]), roll: Math.floor(r() * 1e6),
    job: null, helper: null, given: false, calling: null, vow: null, sisterWork: null, monkWork: null, hermit: null, single: false, visits: [], rank: null, married: false, met: 0, ordained: null, at: "who", n: 0, book: [] };
}
const pick2 = (r, list) => { const a = list.slice(), i = Math.floor(r() * a.length), x = a.splice(i, 1)[0]; return [x, from(r, a)]; };
/** One of a few ways to say it, the same one each time for this life. */
const vary = (L, k, ...list) => list[(L.roll + k * 7 + L.n) % list.length];

// ───────── who's who ─────────
const girl = (L) => L.sex === "girl", east = (L) => L.rite === "east";
const JOB = { teacher: { is: "a teacher", cloth: "#8a3a4a" }, doctor: { is: "a doctor", cloth: "#f4f6f8" }, nurse: { is: "a nurse", cloth: "#9cd0e0" }, music: { is: "a church musician", cloth: "#2a3f6a" }, carpenter: { is: "a carpenter", cloth: "#a8743c" }, baker: { is: "a baker", cloth: "#f4efe2" }, farmer: { is: "a farmer", cloth: "#3f6fb0" }, soldier: { is: "a soldier", cloth: "#5f6b3a" } };
const me = (L, more = {}) => who(girl(L) ? "girl" : "boy", L.fam, L.cloth, more);
const grown = (L, more = {}) => habited(L) ? habit(L, more) : cleric(L) ? inBlack(L, more) : who(girl(L) ? "woman" : "man", L.fam, more.cloth ?? L.cloth, strip(more));
/** `vow`: the promises you made: monk, nun, sister, missionary (a sister across the sea), hermit (never in a monastery: the West's way), virgin (a consecrated virgin: her own clothes). `calling`: the one you're trying. */
const habited = (L) => !!L.vow && L.vow !== "virgin";
const kindOf = (L) => { const v = L.vow ?? L.calling; return v === "hermit" ? (girl(L) ? "nun" : "monk") : v; };   // a hermit's companions, one day, are monks or nuns
const monastic = (L) => L.vow === "monk" || L.vow === "nun", sisterly = (L) => ["sister", "missionary"].includes(L.vow ?? L.calling);
const HABIT = { nun: ["#1c1c22", { veil: "#1c1c22", belt: "#111111" }], sister: ["#46618f", { veil: "#2a3a5a", belt: "#2a3a5a" }], missionary: ["#f2f0ea", { veil: "#dfe6f0", belt: "#8a94a8" }], esister: ["#3a3d4a", { veil: "#1c1c22", belt: "#111111" }], hermit: ["#5a3b26", { veil: "#3a2618", belt: "#d8c7a0" }] };
const nunOf = (L, fam, vow, more = {}) => vow === "nun" && east(L) ? who("enun", fam, null, strip(more)) : who("nun", fam, HABIT[vow === "sister" && east(L) ? "esister" : vow][0], { ...HABIT[vow === "sister" && east(L) ? "esister" : vow][1], ...strip(more), hair: undefined });
const monkOf = (L, fam, more = {}) => east(L) ? who("emonk", fam, null, strip(more)) : who("monk", fam, L.hermit && more.you ? "#5a3b26" : "#1c1c22", { belt: L.hermit && more.you ? "#d8c7a0" : "#111111", ...strip(more) });
const habit = (L, more = {}, vow = L.vow) => vow === "monk" || (vow === "hermit" && !girl(L)) ? monkOf(L, L.fam, { ...more, you: true }) : nunOf(L, L.fam, L.hermit && !east(L) ? "hermit" : vow, more);
/** The others who live there: `fam` tells them apart. */
const fellow = (L, fam, more = {}) => { const v = kindOf(L); return v === "monk" ? monkOf(L, fam, more) : nunOf(L, fam, v, more); };
/** The one who leads them: abbot, abbess, or the sisters' Mother. */
const leader = (L, more = {}) => kindOf(L) === "monk" ? (east(L) ? who("eabbot", L.priestFam, null, { hair: "#c8c4bc", ...more }) : monkOf(L, L.priestFam, { hair: "#c8c4bc", ...more })) : fellow(L, L.priestFam, more);
const Lead = (L) => (girl(L) ? "abbess" : "abbot"), Monks = (L) => (girl(L) ? "Nuns" : "Monks"), monks = (L) => Monks(L).toLowerCase(), aMonk = (L) => (girl(L) ? "nun" : "monk");
/** Where the monks or nuns live: four spots far enough apart for wide veils and hats, and a camera close to them. */
const GREEN = { place: "pray-work-today", marks: { chief: [-0.7, 0.3, 0.45], me: [0.65, 0.35, -0.4], m3: [-2.0, 0.35, 0.6], m4: [1.95, 0.3, -0.6] }, shots: { near: { pos: [0, 1.6, 5.1], look: [0, 1.15, -1.2] } } };
const MONASTERY = { monk: { west: GREEN, east: { place: "caves-yard", marks: { chief: [-0.75, 0.35, 0.45], me: [0.6, 0.4, -0.4], m3: [-2.05, 0.4, 0.65], m4: [1.95, 0.45, -0.6] }, shots: { near: { pos: [0, 1.65, 4.9], look: [0, 1.15, -1] } } } },
  nun: { west: GREEN, east: { place: "macrina-monastery", marks: { chief: [0.12, 0.45, 0.45], me: [1.48, 0.45, -0.4], m3: [-1.45, 1.02, 0.7], m4: [2.7, 0.3, -0.6] }, shots: { near: { pos: [0.6, 1.75, 5.9], look: [0.6, 1.2, -1] } } } } };
const monastery = (L, more = {}) => { const m = MONASTERY[girl(L) ? "nun" : "monk"][L.rite]; return { ...m, shot: "near", marks: { ...m.marks, off: [0, 9, 0], ...more } }; };
/** Where they pray. */
const chapel = (L) => ({ place: east(L) ? "monks-prayer" : "clare-today", shot: "all", shots: { all: { pos: [0.05, 1.95, 4.72], look: [0.05, 1.0, -1.1] } }, marks: { chief: [-0.75, -0.2, 0.45], me: [0.6, -0.15, -0.35], m3: [-2.1, -0.15, 0.7], m4: [1.95, -0.2, -0.7], off: [0, 9, 0] } });
/** The sisters' house. */
const convent = (L) => ({ place: "sisters-garden", shot: "all", shots: { all: { pos: [0.75, 1.95, 6.7], look: [0.05, 1.05, 1] } }, marks: { chief: [-0.45, 1.55, 0.35], me: [0.9, 1.75, -0.3], s3: [-1.75, 1.75, 0.65], s4: [2.2, 1.65, -0.6], off: [0, 9, 0] } });
const HOLD = (L) => (girl(L) || (cleric(L) && east(L) && (L.rank ?? "priest") === "priest") ? "hold-low" : "hold-out");   // long hair or a veil hangs where the arms would go: a row lower
const HOME = { forest: "hermit-forest", cave: "hermit-cave", desert: "hermit-desert" };

/** What a priest, bishop, cardinal or pope wears every day. */
const RANK = { priest: ["father", "efather"], bishop: ["bishopday", "ebishopday"], cardinal: ["cardinal", "ebishopday"], pope: ["pope", "pope"] };
const cleric = (L) => !girl(L) && (L.ordained === "priest" || L.given);
const inBlack = (L, more = {}) => who(RANK[L.rank ?? "priest"][east(L) ? 1 : 0], L.fam, null, strip(more));
const inVestments = (L, more = {}) => who(east(L) ? "epriest" : "priest", L.fam, "#f4f1e8", more);
const working = (L, more = {}) => grown(L, { cloth: jobOf(L).cloth, ...(serving(L) && !habited(L) && !cleric(L) ? { uniform: L.branch ?? "army", pin: PIN(L) } : {}), ...more });
// ───────── the military (his ask, Dec 29; docs/wip/which-way-military.md): `branch`, `officer` (college first), `mil` (0 new, 1 promoted, 2 at the top) ─────────
const BRANCH = { army: { is: "a soldier", many: "Soldiers", cloth: "#5f6b3a" }, navy: { is: "a sailor", many: "Sailors", cloth: "#34466e" }, air: { is: "an airman", many: "Airmen", cloth: "#76838d" }, marines: { is: "a Marine", many: "Marines", cloth: "#b8a272" } };   // a life saved before there were four is a soldier's
const serving = (L) => L.job === "soldier", branch = (L) => BRANCH[L.branch ?? "army"], jobOf = (L) => (serving(L) ? branch(L) : JOB[L.job] ?? JOB.teacher);
const PIN = (L) => (!L.mil ? undefined : L.mil > 1 ? "#ffd23c" : L.officer ? "#eef2f6" : "#e8b43c");
const RANKS = { army: ["a sergeant", "a captain", "a sergeant major", "a colonel", "a general"], navy: ["a petty officer", "a lieutenant", "a master chief", "a captain", "an admiral"], air: ["a sergeant", "a captain", "a chief master sergeant", "a colonel", "a general"], marines: ["a sergeant", "a captain", "a sergeant major", "a colonel", "a general"] };
const rankOf = (L, top) => RANKS[L.branch ?? "army"][top ? (L.officer ? (L.roll % 4 ? 3 : 4) : 2) : L.officer ? 1 : 0];
/** Somebody else in uniform: yours, or another service's. */
const troop = (L, kind, fam, more = {}, b = L.branch ?? "army") => who(kind, fam, BRANCH[b].cloth, { uniform: b, cap: true, ...more });
/** Where you work: soldiers and Marines on the field, sailors on the ship, airmen by the runway. */
const post = (L) => ({ place: { navy: "ship-deck", air: "airfield" }[L.branch] ?? "training-field", shot: "wide" });
const mates = (L) => ({ p1: troop(L, "woman", 0, { mark: "p1", pose: "hands-back" }), p2: troop(L, "man", 3, { mark: "p2", pose: "hands-back" }) });
/** The story your service gives you: one of those people in your uniform could have. */
const DUTIES = (L) => ["save", L.branch === "marines" ? "flood" : "medic", ...(L.officer ? ["pilot"] : []), "guard"], dutyOf = (L) => { const d = DUTIES(L); return d[(L.roll >> 3) % d.length]; };
const homeJob = (L) => ["teacher", "carpenter", "nurse", "farmer"][(L.roll >> 2) % 4];
const strip = ({ cloth: _c, ...more }) => more;
const old = (L, more = {}) => habited(L) ? habit(L, { hair: "#d8d4cc", ...more }) : cleric(L) ? inBlack(L, { hair: "#d8d4cc", ...more }) : who(girl(L) ? "oldwoman" : "oldman", L.fam, L.cloth, more);
const love = (L, more = {}) => who(girl(L) ? "man" : "woman", L.spouseFam, more.cloth ?? (girl(L) ? "#3a6a8a" : "#c0485a"), strip(more));
const oldLove = (L, more = {}) => who(girl(L) ? "oldman" : "oldwoman", L.spouseFam, girl(L) ? "#3a6a8a" : "#c0485a", more);
const mom = (L, more = {}) => who("woman", L.fam, "#a83a5a", { hair: undefined, ...more }), dad = (L, more = {}) => who("beard", L.fam, "#3f6a5a", more);
const gran = (L, more = {}) => who("oldwoman", L.fam, "#5a6a9a", more), granddad = (L, more = {}) => who("oldman", L.fam, "#6a7a5a", more);
const priest = (L, more = {}) => who(east(L) ? "epriest" : "priest", L.priestFam, "#f4f1e8", more);
const father = (L, more = {}) => who(east(L) ? "efather" : "father", L.priestFam, null, more);
const friend = (L, more = {}) => who(L.friendSex, L.friendFam, "#f0b632", more);
/** The children, the oldest first: { sex, like: "me" | "love" | a family's number (adopted) }. As many as twelve (his ask, Dec 27: "my kids have 6 siblings").
 *  A life saved before that has no list: it has the two it always had. */
export const MOST = 12;
const childOf = (L, i, adopted) => ({ sex: L.kidSex[i] ?? (rng(L.seed + i * 97)() < 0.5 ? "boy" : "girl"), like: adopted ? (L.otherFam + (i > 1 ? i * 3 : 0)) % 8 : i % 2 ? "me" : "love" });
export const kidsOf = (L) => L.kids ?? (L.married ? [0, 1].map((i) => childOf(L, i, L.family === "adopted")) : []);
const grow = (L, n, adopted = false) => { const had = L.kids ?? []; L.kids = had.concat(Array.from({ length: Math.min(n, MOST - had.length) }, (_, k) => childOf(L, had.length + k, adopted))); };
const kidLook = (L, i) => { const like = (kidsOf(L)[i] ?? childOf(L, i)).like; return like === "me" ? L.fam : like === "love" ? L.spouseFam : like; };
const KID_CLOTH = ["#f0b632", "#5aa0d8", "#e8574a", "#5aa64e", "#e88aa8", "#8a5ac0", "#e0902e", "#1f9a94", "#c0485a", "#3f6fb0", "#c8b040", "#7a9a4a"];
const kid = (L, i, more = {}) => who((kidsOf(L)[i] ?? childOf(L, i)).sex, kidLook(L, i), KID_CLOTH[i], more);
/** The second child, if there is one: { k2: … } or nothing. */
const second = (L, more, name = "k2") => (kidsOf(L).length > 1 ? { [name]: kid(L, 1, more) } : {});
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], children = (L) => { const n = kidsOf(L).length; return `${COUNT[n]} ${n === 1 ? "child" : "children"}`; };
/** A year goes by with every child that comes, so the years after it move on too. */
const served = (L) => (L.officer ? "23 years old" : "20 years old");
const years = (L, n) => `${n + Math.max(0, (L.grew ?? 0) - 4)} years old`;
/** The whole family on the green in front of the church: parents in the middle, the big ones beside them, the small ones in front, new babies in arms. */
const portrait = (L, { arms = 0, older = 0 } = {}) => {
  const all = kidsOf(L), n = all.length - arms, side = Math.min(4, n), front = n - side, back = front > 5 ? Math.ceil(front / 2) : front, near = front - back, ma = girl(L) ? "you" : "love", pa = girl(L) ? "love" : "you";
  const marks = { ma: [0.58, 0.2, -0.1], pa: [-0.58, 0.2, 0.1], baby: [0, 9, 0] }, cast = {};
  for (let i = 0; i < n; i++) {
    const k = i - side, row = k < back ? back : near, at = k < back ? k : k - back;
    marks[`c${i}`] = i < side ? [[-1.55, 1.57, -2.72, 2.7][i], i < 2 ? 0.35 : 0.5, [0.15, -0.15, 0.25, -0.25][i]] : [(at - (row - 1) / 2) * 1.12 + (k >= back && (back - near) % 2 === 0 ? 0.56 : 0), k < back ? 1.35 : 2.25, 0];
    cast[`k${i + 1}`] = kid(L, i, { mark: `c${i}`, size: Math.min(0.86, 0.5 + older + 0.04 * (all.length - 1 - i)) });
  }
  const far = near ? 3.8 : side > 2 ? 3.4 : 0.9, props = { ...CHURCHES }, holds = {};
  for (let b = 0; b < arms; b++) { props[`baby${b || ""}`] = { ...BABY, fam: kidLook(L, n + b) }; holds[`baby${b || ""}`] = b ? pa : ma; }
  return { place: "church-green", shot: "all", shots: { all: { pos: [0, 1.8 + far * (near ? 0.42 : 0.3), 4.4 + far], look: [0, near ? 0.25 : 0.45, -0.4] } }, marks, props, start: arms ? { holds } : {},
    cast: { [ma]: (girl(L) ? grown : love)(L, { mark: "ma", ...(arms ? { pose: "hold-out" } : {}) }), [pa]: (girl(L) ? love : grown)(L, { mark: "pa", ...(arms > 1 ? { pose: "hold-out" } : {}) }), ...cast } };
};
/** The one beside you: your husband or wife; for a priest, a neighbor who helps. */
const beside = (L, more = {}) => (habited(L) ? fellow(L, L.friendFam, more) : L.married ? love(L, more) : who("woman", L.friendFam, "#4a7a8a", strip(more)));
const oldPriest = (L, more = {}) => who(east(L) ? "efather" : "father", L.priestFam, null, { hair: "#c8c4bc", ...more });
const S = (L, he, she) => (girl(L) ? he : she);                                   // about the one you marry: a girl marries a man
const spouse = (L) => S(L, "husband", "wife"), He = (L) => S(L, "He", "She"), he = (L) => S(L, "he", "she"), him = (L) => S(L, "him", "her"), his = (L) => S(L, "his", "her");
const CROWD = (kinds) => Object.fromEntries(kinds.map(([mark, kind, fam, cloth, pose], i) => [`x${i}`, who(kind, fam, cloth, { mark, ...(pose ? { pose } : {}) })]));
const BABY = { kit: "little-baby", mark: "baby" };
const note = (text) => (L) => { L.pageNow = text; };

const CHURCHES = { "church-e": { kit: "open-church", model: "church-byzantine", mark: "east" }, "church-w": { kit: "latin-parish", mark: "latin" } };   // on the green
const EASTER_CHURCH = (L) => ({ church: east(L) ? { ...CHURCHES["church-e"], mark: "church" } : { ...CHURCHES["church-w"], mark: "church" } });
const LESSON = { class: { pos: [-0.9, 2.3, 4.7], look: [0.35, 0.8, -1.0] } };   // the classroom, the children in view too
const CLOISTER = { class: { pos: [-1.9, 2.5, 6.6], look: [0.1, 0.75, 1.0] } };
const PEWS = [["pew1-b", "oldwoman", 4, "#5a8ad0"], ["pew1-c", "boy", 0, "#f0b632"], ["pew1-d", "girl", 3, "#e88aa8"], ["pew1-e", "beard", 2, "#4f7a5a"], ["pew2-b", "man", 5, "#6a4a8a"], ["pew2-c", "woman", 6, "#e0902e"], ["pew2-d", "oldman", 7, "#6a5a4a"]];
const ROWS = PEWS.map(([m, ...x]) => [m.replace("pew", "row").replace(/-(.)$/, (_, k) => "-" + { b: "a", c: "b", d: "c", e: "d" }[k]), ...x]);

// Supper: real dishes (the kitchen game's and hub/public/js/dinner-voxels.js), six on the table; each life has its own favorite meal.
const SUPPERS = [
  ["supper-spaghetti", "supper-corn", "supper-braided-bread", "supper-fruit-bowl", "supper-roast-chicken", "supper-strawberry-cake"],
  ["supper-borscht", "supper-varenyky", "supper-braided-bread", "supper-corn", "supper-roast-chicken", "supper-berry-pie"],
  ["supper-tacos", "supper-corn", "supper-fruit-bowl", "supper-tomato-soup", "supper-braided-bread", "supper-strawberry-cake"],
  ["supper-pizza", "supper-fruit-bowl", "supper-corn", "supper-roast-chicken", "supper-braided-bread", "supper-berry-pie"],
];
// Marks of the places' own, moved apart a little: nobody and nothing goes through anything (tools/which-way-clip.mjs, his note Dec 26).
const MERCY = { giver: [0.4, -0.7, 0.85], man: [1.52, -1.05, -0.62] }, TABLE = { l: [-0.63, -1.6, 0.2], r: [0.63, -1.55, -0.2] }, THOMAS = { thomas: [0.12, -1.75, 0.45] }, CONFESSOR = { confessor: [1.855, -0.625, -0.8, 0.205] },
  ORDAIN = { ordinand: [-0.53, -0.16, 1.3], "kin-l": [-1.72, -0.5, 0.7], "kin-l2": [-2.8, -0.15, 0.85] }, GUESTS = { bride: [-0.61, -0.62, 0.62], groom: [0.61, -0.62, -0.62], "pew1-b": [-2.05, 0.3, 3.14], "pew1-c": [-1.0, 0.35, 3.14], "pew1-d": [1.0, 0.35, 3.14], "pew1-e": [2.05, 0.3, 3.14], "pew2-b": [-2.5, 1.4, 3.14], "pew2-c": [-1.45, 1.45, 3.14], "pew2-d": [1.55, 1.4, 3.14] };
const TALK = { tell: [0.5, -0.42, 1.2], hear: [1.42, -0.48, -1.2] };   // a child and Mom, close enough to hug
const SOFA = { "seat-l": [-1.5, -1.38, 0.12, 0.4], "seat-r": [-0.3, -1.38, -0.12, 0.4] };   // two grown-ups side by side, not touching
const VISITS = [["🤒", "Somebody who is sick", "visitSick"], ["💛", "A girl who wants Confession", "visitSorry"], ["✏️", "The children's class", "visitClass"]];
const done = (L) => (VISITS.every((v) => L.visits.includes(v[2])) ? "myWork" : "busy");
const TWELVE = { jesus: who("jesus", 2, null, { mark: "risen", look: { hair: "#3a2414", eyes: "#2a1a10", skin: "#c89060" } }), a1: who("peter", { skin: "#c89060", hair: "#5a3a1e" }, null, { mark: "p3" }), a2: who("john", { skin: "#d8a878", hair: "#5a3018" }, null, { mark: "p4" }),
  ...Object.fromEntries([["p1", "#6a3a1e", "#d8b080", "#4a7a7a", "#d8c8a0"], ["p2", "#1a1210", "#b08a5a", "#7a4a6a", "#c8a878"], ["p5", "#33200f", "#c89060", "#8a6a2a", "#6a3a2a"], ["p6", "#1a1210", "#c89060", "#4a6a3a", "#d8c8a0"], ["p7", "#141014", "#a8703e", "#6b3fa0", "#d8c8a0"], ["p8", "#5a3a1e", "#c68c5a", "#a85a3a", "#e0d0b0"], ["p9", "#4a3020", "#c68c5a", "#3f5a8a", "#d8c8a0"], ["p10", "#4a2c18", "#b88050", "#c8a060", "#5a4030"], ["s7", "#1a1210", "#b07a4a", "#5a7a4a", "#c8b890"], ["s12", "#3a2414", "#d8a878", "#8a4a3a", "#d8c8a0"]]
    .map(([mark, hair, skin, robe, coat], i) => [`a${i + 3}`, who("apostle", { skin, hair }, null, { mark, recolor: { "#b8863b": robe, "#3f6b4a": coat } })])) };

export const SCENES = {
  // ═════════ growing up ═════════
  who: (L) => ({
    place: "life-road", age: "", cast: { boy: who("boy", L.fam, "#3f8fd0", { mark: "boy", size: 2.1 }), girl: who("girl", L.fam, "#e8574a", { mark: "girl", size: 2.1 }) },
    say: "Every life is a gift from God. Who will you be?",
    choices: [
      { icon: "👦", text: "A boy", reply: "A boy! God made you, and God loves you.", cues: [{ at: 0, boy: "wave", hide: "girl" }], set: (l) => { l.sex = "boy"; }, to: "look" },
      { icon: "👧", text: "A girl", reply: "A girl! God made you, and God loves you.", cues: [{ at: 0, girl: "wave", hide: "boy" }], set: (l) => { l.sex = "girl"; }, to: "look" },
    ],
  }),
  look: (L) => ({
    place: "spring-garden", shot: "near", age: "", looks: true, marks: { me: [0, 1.3, 0] }, shots: { near: { pos: [0, 1.25, 4.4], look: [0, 0.62, 1.3] } }, cast: { you: me(L, { mark: "me" }) }, start: { light: ["spring.grow", "spring.bloom"] },
    say: "What do you look like? Pick your skin and your hair.",
    choices: [{ icon: "👍", text: "That's me!", reply: "That's you! God made you, and he thinks you're wonderful.", cues: [{ at: 0, you: "wave" }], to: "baptism" }],
  }),
  baptism: (L) => ({
    place: "church-green", shot: "wide", age: "A baby", marks: { ma: [0.55, 1.0, -0.12], pa: [-0.55, 1.0, 0.12], baby: [0, 9, 0] }, shots: { family: { pos: [0, 1.75, 5.4], look: [0, 0.95, -3] } }, props: { ...CHURCHES, baby: { ...BABY, fam: L.fam } },
    cast: { ma: mom(L, { mark: "ma", pose: "hold-out" }), pa: dad(L, { mark: "pa" }) }, shotStart: "family", start: { holds: { baby: "ma" } }, cues: [{ at: "Which", pa: "point" }],
    say: "You are a tiny baby. Your family is taking you to be baptized! Which church is yours?",
    choices: [
      { icon: "☦️", text: "Byzantine Catholic church", reply: "In you go! Everyone is waiting for you.", cues: [{ at: 0, pa: "wave" }], set: (l) => { l.rite = "east"; }, to: "baptized" },
      { icon: "✝️", text: "Roman Catholic church", reply: "In you go! Everyone is waiting for you.", cues: [{ at: 0, pa: "wave" }], set: (l) => { l.rite = "west"; }, to: "baptized" },
    ],
  }),
  baptized: (L) => (east(L) ? {
    place: "baptism-east", marks: { "priest-dip": [-0.93, -0.25, 1.2, 0.23], godma: [1.1, -0.38, -0.75], "kin-r": [2.14, 0.25, -0.5] }, shot: "dip", age: "A baby", page: "You were baptized. God's own child!",
    cast: { pr: priest(L, { mark: "priest-dip", pose: "hold-out" }), godma: who("bride", L.otherFam, "#3f6fb0", { mark: "godma" }), ma: mom(L, { mark: "kin-r", pose: "pray-standing" }), pa: dad(L, { mark: "kin-l", pose: "hands-back" }), gm: gran(L, { mark: "kin-2l" }) },
    cues: [{ at: "three times", light: "font.dip" }, ...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((after, i) => ({ at: "three times", after, pr: i % 2 ? "hold-out" : "hold-low" })), { at: "Then holy", pa: "stand", light: "gift.light" }],
    say: "Splash! The priest dips you into the water three times, for the Father, the Son, and the Holy Spirit. Then holy oil seals you with the Holy Spirit, and you receive Holy Communion, all on the same day! You are God's own child.", to: "bedtime",
  } : {
    place: "baptism-west", opts: { infant: true }, shot: "wide", shots: { over: { pos: [0.55, 1.7, 0.75], look: [-0.34, 0.82, -1.15] } }, age: "A baby", page: "You were baptized. God's own child!", marks: { baby: [0, 9, 0], "infant-mom": [-1.04, -1.3, 1.5, 0.3], pa: [-1.95, -0.35, 0.9], gm: [1.75, -0.3, -0.7] }, props: { baby: { ...BABY, fam: L.fam } },
    cast: { pr: priest(L, { mark: "infant-priest" }), ma: mom(L, { mark: "infant-mom", pose: "hold-out" }), pa: dad(L, { mark: "pa", pose: "hands-back" }), gm: gran(L, { mark: "gm", pose: "pray-standing" }) }, start: { holds: { baby: "ma" } },
    cues: [{ at: "The priest", camera: "over" }, { at: "water", light: "font.pour" }, ...[0, 1.35, 1.8, 3.15, 3.6, 4.95].map((after, i) => ({ at: "water", after, pr: i % 2 ? "stand" : "bless" })), { at: "You get", camera: "wide", pr: "stand" }],
    say: "Splash! The priest pours water on your head three times, for the Father, the Son, and the Holy Spirit. You get a white garment and a bright candle. You are God's own child!", to: "bedtime",
  }),
  bedtime: (L) => ({
    place: "bedtime-prayer", opts: { night: true }, shot: "praying", age: "4 years old", marks: { ma: [1.22, -1.2, -1.45] }, shots: { praying: { pos: [-2.2, 2.35, 1.5], look: [0.4, 0.5, -0.75] } },
    cast: { you: me(L, { mark: "kneel-1", pose: "pray" }), ma: mom(L, { mark: "ma", pose: "pray-standing" }), pa: dad(L, { mark: "stand-2", pose: "pray-standing" }) },
    say: "You are four years old, and it's bedtime. What do you tell God?",
    choices: [
      { icon: "☀️", text: "Thank you for today", reply: "Thank you, God! He made today, and he was happy to share it with you.", cues: [{ at: 0, you: { head: "up" }, ma: { head: "down" } }], page: "You thanked God every night.", to: "school" },
      { icon: "🤒", text: "Please help my sick friend", reply: "God hears you. He loves your friend even more than you do.", cues: [{ at: 0, you: { head: "down" }, pa: { head: "down" } }], page: "You prayed for your friends.", to: "school" },
      { icon: "🌙", text: "I'm scared of the dark", reply: "You can tell God anything. He is right here, and he never goes to sleep.", cues: [{ at: 0, you: { head: "up" }, ma: { head: "left" } }], page: "You told God when you were scared.", to: "school" },
    ],
  }),
  school: (L) => ({
    place: "schoolyard", shot: "wide", age: "7 years old", marks: { by: [1.62, -0.5, 1.7], off: [0, 9, 0], "play-1": [-1.95, -1.0, 1.57] },
    cast: { you: me(L, { mark: "play-3" }), a: who("boy", L.otherFam, "#5aa64e", { mark: "play-1" }), b: who("girl", (L.otherFam + 2) % 8, "#5a8ad0", { mark: "play-2" }), pal: friend(L, { mark: "alone", eyes: "sad" }) },
    props: { half: { kit: "half-sandwich", model: "learn-sandwich", mark: "off", hidden: true }, half2: { kit: "half-sandwich", model: "learn-sandwich", mark: "off", hidden: true } },
    start: { light: "yard.ball", pal: { head: "down" } }, cues: [{ at: "standing", camera: "alone" }, { at: "What", camera: "wide", you: { walk: "by", speed: 1.1 } }],
    say: "There's a new kid at school, standing all alone. What do you do?",
    choices: [
      { icon: "🥪", text: "Share your lunch", shot: "talk", reply: "Half for you, half for me! Now you have a new friend.", cues: [{ at: 0, camera: "alone", show: ["half", "half2"], holds: { half: "you", half2: "pal" }, you: "hold-one", pal: { pose: "hold-one", eyes: "normal", head: "ahead" } }], page: "You shared your lunch with a new friend.", to: "lamp" },
      { icon: "⚽", text: "Ask them to play", reply: "Come and play! Now everybody is laughing, and you have a new friend.", cues: [{ at: 0, camera: "together", you: { walk: "play-3" }, pal: { walk: "join", eyes: "normal", head: "ahead" } }], page: "You asked the new kid to play.", to: "lamp" },
      { icon: "🎵", text: "Teach them a song", reply: "La, la, la! You sing it together, loud and silly. Now you have a new friend.", cues: [{ at: 0, camera: "alone", you: "hold-wide", pal: { eyes: "normal", head: "ahead" } }, { at: "loud", pal: "wave" }], page: "You taught a new friend your song.", to: "lamp" },
    ],
  }),
  lamp: (L) => ({
    place: "living-room", shot: "wide", age: "8 years old", marks: { me: [0.42, -0.8, 0.5] }, cast: { you: me(L, { mark: "me" }) }, cues: [{ at: 0, light: "vase.fall", camera: "vase" }, { at: "Nobody", camera: "wide", you: { eyes: "sad", head: "left" } }],
    say: "Crash! You broke the vase. Nobody saw. What do you do?",
    choices: [
      { icon: "🗣️", text: "Tell the truth", to: "truth" },
      { icon: "🙈", text: "Hide it", to: "hide" },
    ],
  }),
  truth: (L) => ({
    place: "living-room", opts: { vase: "broken" }, shot: "talk", age: "8 years old", marks: TALK, cast: { you: me(L, { mark: "tell", eyes: "sad" }), ma: mom(L, { mark: "hear" }) }, cues: [{ at: "Mom hugs", you: { pose: "hold-out", eyes: "normal" }, ma: "hold-out" }],
    say: vary(L, 1, "You tell Mom: I broke it. I'm sorry. Mom hugs you, and you sweep it up together. Telling the truth feels light!", "You tell Mom: it was me. I'm so sorry. Mom hugs you tight, and you clean it up together. The truth makes your heart feel light!"), page: "You told the truth, even when it was hard.", to: "help",
  }),
  hide: (L) => ({
    place: "living-room", opts: { vase: "broken" }, shot: "wide", age: "8 years old", marks: { ...TALK, "mom-in": [2.45, 0.35, -1.3] }, cast: { you: me(L, { mark: "leo", eyes: "sad" }), ma: mom(L, { mark: "mom-in", hidden: true }) }, cues: [{ at: 0, you: { head: "down" } }, { at: "So you", show: "ma", ma: { walk: "hear", speed: 1.1 }, you: { walk: "tell" }, camera: "talk" }, { at: "and she", ma: "hold-out", you: { pose: "hold-out", eyes: "normal" } }],
    say: "You hide the pieces. But all day long, your tummy feels awful. So you tell Mom, and she hugs you. Do you want to tell Jesus, too?",
    choices: [{ icon: "🙏", text: "Go to Confession", to: "confession" }],
  }),
  confession: (L) => (east(L) ? {
    place: "stole-confession", shot: "confession", age: "8 years old", cast: { fr: father(L, { mark: "confessor", poses: { sheet: "none" } }), you: me(L, { mark: "penitent", pose: "pray-standing" }) }, cues: [{ at: "puts his", light: "stole.on", fr: "reach" }],
    say: "You tell your sins in front of the icon of Christ. The priest puts his stole over your head and prays. Jesus forgives you! It's all gone.", page: "You said sorry, and Jesus forgave you.", to: "help",
  } : {
    place: "kneeling-confession", marks: CONFESSOR, shot: "confession", age: "8 years old", cast: { fr: father(L, { mark: "confessor", pose: "sit" }), you: me(L, { mark: "penitent", pose: "kneel" }) }, cues: [{ at: "Jesus", fr: "bless" }],
    say: "You tell the priest your sins, and you say you're sorry. The priest raises his hand and prays. Jesus forgives you! It's all gone.", page: "You said sorry, and Jesus forgave you.", to: "help",
  }),
  help: (L) => ({
    place: "church-green", props: CHURCHES, shot: "people", age: "12 years old", cast: { you: me(L, { mark: "b3" }), pr: priest(L, { mark: "b2", pose: "hands-back" }), pal: friend(L, { mark: "b4" }) }, cues: [{ at: "What", pr: { head: "left" }, you: "think" }],
    say: "You're twelve now, and your church needs helpers! What will you do?",
    choices: [
      { icon: "🎶", text: "Sing in the choir", set: (l) => { l.helper = "choir"; }, to: "choir" },
      { icon: "🔔", text: "Ring the bells", reply: "Ding, dong! Ding, dong! The whole town hears you. Time for church!", cues: [{ at: 0, bells: true, you: "wave", pal: "wave" }], page: "You rang the church bells.", set: (l) => { l.helper = "bells"; }, to: "future" },
      { icon: "🍲", text: "Bring food to a hungry family", set: (l) => { l.helper = "food"; }, to: "soup" },
    ],
  }),
  choir: (L) => (east(L) ? {
    place: "ordination-east", opts: { step: "none" }, shot: "wide", age: "12 years old", marks: { c1: [-1.0, 0.45, 0.1], c2: [-0.05, 0.4, 0], c3: [0.9, 0.45, -0.1], c4: [-0.55, -0.42, 0.05], c5: [0.45, -0.42, -0.05] }, shots: { wide: { pos: [0, 1.9, 4.0], look: [0, 0.75, -1.2] } },
    cast: { you: me(L, { mark: "c2", pose: "hold-wide" }), ...CROWD([["c1", "girl", L.otherFam, "#e88aa8"], ["c3", "boy", 3, "#5aa64e", "hands-back"], ["c4", "woman", 6, "#4a6aa8"], ["c5", "man", 2, "#6a4a3a", "hands-back"]]) }, start: { light: "church.candles" },
    say: "You sing with the whole choir, and nobody needs an organ. Every voice counts! Saint Augustine would love it.", page: "You sang in the church choir.", to: "future",
  } : {
    place: "choir-church", shot: "wide", age: "12 years old", props: { organ: { kit: "choir-organ", mark: "organ" } }, cast: { you: me(L, { mark: "c2", pose: "hold-wide" }), ...CROWD([["organist", "woman", 5, "#6a4a8a", "hold-out"], ["c1", "girl", L.otherFam, "#e88aa8"], ["c3", "boy", 3, "#5aa64e"], ["c4", "man", 2, "#6a4a3a", "hands-back"], ["c5", "woman", 6, "#4a6aa8"]]) }, cues: [{ at: 0, light: "choir.notes" }],
    say: "The organ plays, and you sing with the whole choir. Every voice counts! Saint Cecilia would love it.", page: "You sang in the church choir.", to: "future",
  }),
  soup: (L) => ({
    place: "mercy-street", marks: MERCY, shot: "wide", age: "12 years old", cast: { you: me(L, { mark: "giver", pose: "hold-low" }), m: who("oldman", L.otherFam, "#8a7a5e", { mark: "man" }), pa: dad(L, { mark: "server" }), ma: mom(L, { mark: "helper", pose: "hands-back" }) }, start: { holds: { soup: "you" } }, cues: [{ at: "Mm", camera: "give", m: "hold-out" }],
    say: "It's snowing, and you bring hot soup and bread. Mm, warm! Jesus said: when you feed someone hungry, you feed me.", page: "You brought soup to hungry people.", to: "future",
  }),

  // ═════════ grown up: college, a trade, or the military ═════════
  future: (L) => ({
    place: "church-green", props: CHURCHES, shot: "people", age: "18 years old", cast: { you: grown(L, { mark: "b3" }), ma: mom(L, { mark: "b2", hair: "#8a8078" }), pa: dad(L, { mark: "b4", pose: "hands-back", hair: "#8a8078" }) }, cues: [{ at: "What's", you: "think" }],
    say: "Look at you, all grown up! What's next?",
    choices: [
      { icon: "🎓", text: "Go to college", to: "college" },
      { icon: "🔨", text: "Learn a trade", to: "trade" },
      { icon: "🪖", text: "Serve in the military", set: (l) => { l.job = "soldier"; }, to: "enlist" },
      { icon: "🎲", text: "Surprise me!", surprise: ["teacher", "doctor", "nurse", "music", "carpenter", "baker", "farmer", "soldier"] },
    ],
  }),
  college: (L) => ({
    place: "classroom", shot: "class", shots: LESSON, age: "21 years old", props: { board: { kit: "chalkboard", mark: "board", title: "College!" }, globe: { kit: "globe", mark: "table" } }, cast: { you: grown(L, { mark: "kid", pose: "hold-out" }), prof: who("oldman", L.otherFam, "#4a4a6a", { mark: "host" }) }, cues: [{ at: "You read", prof: "point" }, { at: "What's", you: "think" }],
    say: "College! You read, you study, and you stay up much too late. What's your degree?",
    choices: [
      { icon: "🍎", text: "Teaching", set: (l) => { l.job = "teacher"; }, to: "job" },
      { icon: "🩺", text: "Medicine", set: (l) => { l.job = l.roll % 2 ? "doctor" : "nurse"; }, to: "job" },
      { icon: "🎼", text: "Music", set: (l) => { l.job = "music"; }, to: "job" },
      { icon: "🎲", text: "Surprise me!", surprise: ["teacher", "doctor", "nurse", "music"] },
    ],
  }),
  trade: (L) => ({
    place: "carpenter-shop", shot: "wide", age: "19 years old", marks: { me: [0.6, -1.2, -0.1] }, cast: { you: grown(L, { mark: "me" }), m: who("beard", L.otherFam, "#7a5a3a", { mark: "master" }) }, cues: [{ at: "with", you: "hold-out", m: { head: "left" } }],
    say: "You learn from a master, with your own two hands. What do you want to make?",
    choices: [
      { icon: "🪚", text: "Houses and tables", set: (l) => { l.job = "carpenter"; }, to: "job" },
      { icon: "🍞", text: "Bread and cakes", set: (l) => { l.job = "baker"; }, to: "job" },
      { icon: "🌾", text: "Food that grows", set: (l) => { l.job = "farmer"; }, to: "job" },
      { icon: "🎲", text: "Surprise me!", surprise: ["carpenter", "baker", "farmer"] },
    ],
  }),
  // ═════════ the military: how, where, training, one story, a new rank ═════════
  enlist: (L) => ({
    place: "training-field", shot: "wide", age: "18 years old", cast: { you: grown(L, { mark: "me" }), s: troop(L, "man", 2, { mark: "chief", pin: "#e8b43c" }, "army") }, cues: [{ at: 0, s: "wave" }, { at: "How", you: "think" }],
    say: "You want to protect people. How do you start?",
    choices: [
      { icon: "🪖", text: "Sign up now", reply: "You raise your hand, and you promise to protect people, even when it's hard.", cues: [{ at: 0, you: "wave" }], set: (l) => { l.officer = false; }, to: "branch" },
      { icon: "🎓", text: "College first, then lead", reply: "First you study, and then you learn to lead. The ones who lead are called officers.", cues: [{ at: 0, you: "hold-wide", s: "stand" }], set: (l) => { l.officer = true; }, to: "branch" },
    ],
  }),
  branch: (L) => ({
    place: "training-field", shot: "all", shots: { all: { pos: [0.05, 1.75, 5.3], look: [0.05, 1.0, -1.2] } }, age: L.officer ? "22 years old" : "18 years old", marks: { b1: [-2.3, -0.45, 0.5], b2: [-1.2, -0.6, 0.3], me: [0.02, 0.15, 0], b3: [1.25, -0.6, -0.3], b4: [2.35, -0.45, -0.5] },
    cast: { a: troop(L, "man", 0, { mark: "b1" }, "army"), n: troop(L, "woman", 4, { mark: "b2" }, "navy"), you: grown(L, { mark: "me" }), f: troop(L, "man", 3, { mark: "b3" }, "air"), m: troop(L, "man", 7, { mark: "b4" }, "marines") }, cues: [{ at: 0, you: "think" }],
    say: "Where will you serve?",
    choices: [["🌲", "Army: a soldier", "army", "a", "A soldier! Soldiers protect people on the land."], ["⚓", "Navy: a sailor", "navy", "n", "A sailor! Sailors protect people on the sea."], ["✈️", "Air Force: an airman", "air", "f", "An airman! Airmen protect people from the sky."], ["🌊", "Marines: a Marine", "marines", "m", "A Marine! Marines go by sea and by land, and they get there fast."]].map(([icon, text, b, who, reply]) => ({ icon, text, reply, cues: [{ at: 0, [who]: "wave", you: "wave" }], set: (l) => { l.branch = b; }, to: "training" })),
  }),
  training: (L) => ({
    place: "training-field", shot: "wide", age: L.officer ? "22 years old" : "18 years old", cast: { you: working(L, { mark: "start", cap: true }), top: working(L, { mark: "wall-top", cap: true, hidden: true, instant: true, pose: "wave", footing: false }), neat: working(L, { mark: "bunk", hidden: true, instant: true, pose: "hands-back" }), s: troop(L, "man", 2, { mark: "p1", pin: "#e8b43c" }) },
    cues: [{ at: "You run", you: { walk: "run", speed: 4.6 } }, { at: "you climb", camera: "wall", show: "top", hide: "you" }, { at: "you make", camera: "bunk", ease: 0.01, show: "neat" }, { at: "a coin", light: "training.coin" }],
    say: "Up before the sun! You run, you climb, and you make your bed so neat that a coin bounces on it.", page: `You trained hard, and you became ${branch(L).is}.`, to: dutyOf(L),
  }),
  save: (L) => ({
    place: "mountain-rescue", shot: "wide", age: served(L), marks: { off: [0, 9, 0] }, props: { lamp: { kit: "field-lamp", mark: "off", hidden: true } },
    cast: { you: working(L, { mark: "me", cap: true }), fr: troop(L, "man", L.friendFam, { mark: "friend", eyes: "sad", pose: "sit" }), you2: working(L, { mark: "back-1", cap: true, hidden: true, instant: true }), fr2: troop(L, "man", L.friendFam, { mark: "rider-1", hidden: true, instant: true, footing: false, up: 0.8 }), pi: troop(L, "man", 6, { mark: "pilot", hidden: true }) }, cues: [{ at: "It's dark", show: "lamp", holds: { lamp: "you" }, you: "hold-low" }, { at: "What", you: { head: "left" } }],
    say: "Your friend didn't come back from a dangerous mission. It's dark, and it's snowing. What do you do?",
    choices: [
      { icon: "🙏", text: "Pray, then go and look", reply: "You pray: Lord, help me find him! And there he is, by the rocks. You say: I've got you. Let's go home.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" }, hide: "lamp" }, { at: "And there", camera: "near", show: "lamp", holds: { lamp: "you" }, you: { walk: "by-friend", speed: 1.5 } }, { at: "I've got you", fr: { pose: "sit-wave", eyes: "normal" } }], page: "Your friend was lost in the snow. You prayed, and you found him.", to: "promoted" },
      { icon: "🚁", text: "Call the helicopter", reply: "Whup, whup, whup! Down it comes with its big light on. Your friend is going home!", cues: [{ at: 0, you: "wave", hide: "lamp", light: "rescue.heli" }, { at: "Your friend", show: "pi", fr: { pose: "sit-wave", eyes: "normal" }, pi: "wave" }], page: "Your friend was lost in the snow, and you called a helicopter to save him.", to: "promoted" },
      { icon: "🎒", text: "Carry him home", reply: "Step by step, all night long, you carry him on your back. Jesus said: no one has greater love than this, to lay down your life for your friends.", cues: [{ at: 0, camera: "home", hide: ["you", "fr", "lamp"], show: ["you2", "fr2"], you2: { walk: "back-2", speed: 0.32 }, fr2: { walk: "rider-2", speed: 0.32, eyes: "normal" } }], page: "You carried your friend home through the snow.", to: "promoted" },
    ],
  }),
  medic: (L) => ({
    place: "field-hospital", shot: "wide", age: served(L), marks: { off: [0, 9, 0] }, props: { bag: { kit: "medic-bag", mark: "off", hidden: true } }, start: { holds: { bag: "you" }, show: "bag" },
    cast: { you: working(L, { mark: "me", pose: "hold-low" }), h: who("lying", L.otherFam, branch(L).cloth, { mark: "bed", uniform: L.branch ?? "army", shoes: "#3a2a20", eyes: "sad", lie: true }), e: who("lying", L.friendFam, "#8a5a4a", { mark: "bed-2", shoes: "#3a2a20", eyes: "sad", lie: true }), d: troop(L, "woman", 1, { mark: "nurse", cap: false, pose: "hands-back" }) }, cues: [{ at: "What", you: { head: "left" } }],
    say: `You're a ${L.branch === "navy" ? "corpsman, a sailor who heals people" : "medic"}! Somebody is hurt, and you run with your red-cross bag. What do you do first?`,
    choices: [
      { icon: "🩹", text: "Stop the bleeding", reply: "You press hard with a clean bandage, and it stops. He says: thank you. You were so fast!", cues: [{ at: 0, camera: "bedside", you: { walk: "by-bed", speed: 1.4 } }, { at: "He says", h: { eyes: "normal" } }], page: "Somebody was hurt, and you stopped the bleeding.", to: "promoted" },
      { icon: "🤝", text: "Hold his hand", reply: "You say: I'm right here. Now he isn't so scared. Saint Camillus was a soldier, and then he took care of the sick, just like you.", cues: [{ at: 0, camera: "bedside", hide: "bag", you: { walk: "by-bed", speed: 1.4 } }, { at: "right here", you: "reach" }, { at: "Now", h: { eyes: "normal" } }], page: "Somebody was hurt, and you held his hand.", to: "promoted" },
      { icon: "❤️", text: "Help the enemy, too", reply: "He was fighting on the other side, but he's hurt, too. Jesus said: love your enemies. So you take care of him.", cues: [{ at: 0, camera: "bedside-2", you: { walk: "by-bed-2", speed: 1.4 } }, { at: "So you", e: { eyes: "normal" } }], page: "You took care of a hurt enemy, because Jesus said: love your enemies.", to: "promoted" },
    ],
  }),
  flood: (L) => ({
    place: "broken-bridge", shot: "wide", age: served(L), marks: { off: [0, 9, 0] }, props: { crate: { kit: "food-crate", mark: "off", hidden: true }, crate2: { kit: "food-crate", mark: "off", hidden: true } },
    cast: { you: working(L, { mark: "me", cap: true }), ...{ p1: { ...mates(L).p1, mark: "p1" }, p2: { ...mates(L).p2, mark: "p2" } }, v1: who("woman", L.otherFam, "#c0485a", { mark: "v1", eyes: "sad" }), v2: who("oldman", L.otherFam, "#5a6a9a", { mark: "v2", eyes: "sad" }), v3: who("boy", L.otherFam, "#f0b632", { mark: "v3", eyes: "sad" }),
      there: working(L, { mark: "far", cap: true, hidden: true, instant: true, pose: HOLD(L) }), across: working(L, { mark: "mid", cap: true, hidden: true, instant: true, pose: "wave", footing: false }), wade: working(L, { mark: "wade-1", cap: true, hidden: true, instant: true, footing: false, up: -0.5 }), gm: who("oldwoman", L.otherFam, "#8a5a9a", { mark: "ride-1", hidden: true, instant: true, footing: false, up: 0.3 }), gm2: who("oldwoman", L.otherFam, "#4a8a7a", { mark: "dry-gm", hidden: true, instant: true }) }, cues: [{ at: "a village", v1: "wave", v3: "wave" }, { at: "What", you: "think" }],
    say: "The water took the bridge, and a village has no food. What do you do?",
    choices: [
      { icon: "📦", text: "Carry the food", reply: "Crate after crate, boots in the water, all day long! Jesus said: I was hungry, and you gave me food.", cues: [{ at: 0, show: "crate", holds: { crate: "you" }, you: HOLD(L) }, { at: "all day", camera: "village", show: ["there", "crate2"], holds: { crate2: "there" }, hide: ["you", "crate"], v1: { pose: "hold-wide", eyes: "normal" }, v2: { eyes: "normal" }, v3: { pose: "wave", eyes: "normal" } }], page: "The water took the bridge, and you carried food to the village.", to: "promoted" },
      { icon: "🔨", text: "Build a bridge", reply: "Plank by plank, bang, bang, bang! By supper, you can walk right across, and everybody cheers.", cues: [{ at: 0, you: { walk: "edge", speed: 1.6 }, light: "bridge.build" }, { at: "By supper", hide: "you", show: "across" }, { at: "everybody", v1: { pose: "wave", eyes: "normal" }, v2: { pose: "wave", eyes: "normal" }, v3: { pose: "wave", eyes: "normal" }, p1: "wave" }], page: "The water took the bridge, and you built a new one.", to: "promoted" },
      { icon: "👵", text: "Carry the grandmas", reply: "One at a time, on your back! One grandma says: faster! She's having the best day.", cues: [{ at: 0, camera: "river", hide: ["you", "p1"], show: ["wade", "gm", "gm2"], wade: { walk: "wade-2", speed: 0.4 }, gm: { walk: "ride-2", speed: 0.4 }, gm2: "wave" }], page: "You carried the grandmas across the river, one at a time.", to: "promoted" },
    ],
  }),
  pilot: (L) => ({
    place: "snow-flight", shot: "sky", age: served(L), marks: { off: [0, 9, 0] }, props: { crate: { kit: "food-crate", mark: "off", hidden: true } },
    cast: { you: working(L, { mark: "me", cap: true }), t1: who("woman", L.otherFam, "#c0485a", { mark: "t1" }), t2: who("oldman", 5, "#5a6a9a", { mark: "t2", pose: "hands-back" }), k1: who("girl", L.otherFam, "#e88aa8", { mark: "t3", hidden: true, instant: true, sick: true }), k2: who("boy", 5, "#3f8fd0", { mark: "t4", hidden: true, instant: true, sick: true }), doc: who("woman", L.friendFam, "#f4f6f8", { mark: "t4", hidden: true, instant: true }) }, cues: [],
    say: "You're a pilot! You fly over the clouds. A town is cut off by snow. What do you bring?",
    choices: [
      { icon: "🍞", text: "Food and blankets", reply: "Down you come in the snow! There's bread, and soup, and a warm blanket for everybody.", cues: [{ at: 0, camera: "town", ease: 0.01, show: "crate", holds: { crate: "you" }, you: HOLD(L), t1: "wave" }, { at: "There's", t1: "hold-wide", t2: "wave" }], page: "You were a pilot, and you brought food to a town in the snow.", to: "promoted" },
      { icon: "🩺", text: "A doctor", reply: "The doctor goes from house to house, all night long. By morning, everybody feels better.", cues: [{ at: 0, camera: "town", ease: 0.01, show: "doc", doc: "wave" }, { at: "By morning", t1: "wave", t2: "wave" }], page: "You were a pilot, and you brought a doctor through the snow.", to: "promoted" },
      { icon: "🧒", text: "Bring the sick children out", reply: "You fly the sick children to a big, warm hospital. Pilots ask Our Lady of Loreto to pray for them, and so do you.", cues: [{ at: 0, camera: "town", ease: 0.01, show: ["k1", "k2"] }, { at: "Pilots", camera: "sky", ease: 0.01 }], page: "You were a pilot, and you flew sick children to a hospital.", to: "promoted" },
    ],
  }),
  guard: (L) => ({
    place: "soldier-camp", shot: "wide", age: served(L), cast: { you: working(L, { mark: "guard", cap: true }), m: who("oldman", L.otherFam, "#8a7a6a", { mark: "cold", eyes: "sad" }), p1: troop(L, "man", 0, { mark: "pal-1", pose: "hands-back" }), p2: troop(L, "man", 3, { mark: "pal-2", pose: "pockets" }) },
    marks: { coat: [2.2, 9, 0], "guard-near": [0.63, 0.2, -0.9], near: [-0.66, 0.2, 0.9], "fire-r": [1.14, -0.35, -0.75] }, props: { coat: { kit: "coat-in-hand", mark: "coat", hidden: true } }, cues: [{ at: "a man", m: { walk: "near", speed: 0.7 } }],
    say: "You promised to protect people. It's a freezing night, you're on guard, and here comes a man with no coat. What do you do?",
    choices: [
      { icon: "🧥", text: "Give him your coat", reply: "Now he's warm! Saint Martin was a soldier, and he cut his cloak in half to share it.", cues: [{ at: 0, camera: "near", you: { walk: "guard-near", speed: 1 } }, { at: 0, after: 1.8, show: "coat", holds: { coat: "you" }, you: HOLD(L) }, { at: "Saint Martin", holds: { coat: "m" }, m: { pose: "hold-out", eyes: "normal" } }], page: `You were ${branch(L).is}, and you gave away your coat.`, to: "promoted" },
      { icon: "📣", text: "Wake your friends to help", reply: `Up they come! One brings socks, one brings soup, one brings a blanket. ${branch(L).many} look after people.`, cues: [{ at: 0, you: "wave", p1: "wave", p2: "wave" }, { at: branch(L).many, m: { eyes: "normal", pose: "wave" } }], page: `You were ${branch(L).is}, and your friends helped a man in the cold.`, to: "promoted" },
      { icon: "🔥", text: "Bring him to the fire", reply: "You sit up with him all night, warm and safe. Saint Martin was a soldier, and he shared his cloak in the snow.", cues: [{ at: 0, camera: "near", m: { walk: "fire-l", eyes: "normal" }, you: { walk: "fire-r" } }], page: `You were ${branch(L).is}, and you kept a stranger warm.`, to: "promoted" },
    ],
  }),
  promoted: (L) => ({
    ...post(L), age: L.officer ? "24 years old" : "23 years old", cast: { you: working(L, { mark: "me", cap: true, pin: PIN({ ...L, mil: 1 }) }), ch: troop(L, "man", L.priestFam, { mark: "chief", pin: "#ffd23c", hair: "#c8c4bc" }), ...mates(L) }, cues: [{ at: 0, ch: "reach" }, { at: "now you're", ch: "stand", p1: "wave", p2: "wave" }, { at: "What", you: "think" }],
    say: `They pin a new rank on your uniform: now you're ${rankOf(L)}! What makes a good leader?`, set: (l) => { l.mil = 1; },
    choices: [
      { icon: "🍽️", text: "Eat last", reply: "Everybody else gets their supper first. Jesus said: the greatest among you must be your servant.", cues: [{ at: 0, you: "hold-wide", p1: "wave", p2: "wave" }], page: `You became ${rankOf(L)}, and you always ate last.`, to: "listen" },
      { icon: "📛", text: "Learn every name", reply: "You learn every name, and you pray for every one of them. They would follow you anywhere.", cues: [{ at: 0, you: "wave", p1: "wave", p2: "wave" }], page: `You became ${rankOf(L)}, and you knew every name.`, to: "listen" },
      { icon: "💛", text: "Say sorry when you're wrong", reply: "You say: I was wrong, and I'm sorry. Now everybody else is brave enough to say it, too.", cues: [{ at: 0, you: { head: "down" } }, { at: "Now", p1: "wave" }], page: `You became ${rankOf(L)}, and you said sorry when you were wrong.`, to: "listen" },
    ],
  }),
  job: (L) => JOBS[L.job](L),

  // ═════════ listening, and the road ═════════
  listen: (L) => ({
    place: "church-green", props: CHURCHES, shot: "people", age: "24 years old", cast: { you: working(L, { mark: "b3" }), x: who("nun", 4, null, { mark: "b5" }), pr: priest(L, { mark: "b2", pose: "hands-back" }) }, cues: [{ at: 0, you: "think" }],
    say: "You have a good job. But deep down you wonder: Lord, what did you make me for? How will you listen?",
    choices: [
      { icon: "🤫", text: "Pray quietly", to: "quiet" },
      { icon: "⛪", text: "Ask a priest or a sister", reply: "They smile and say: don't be afraid! Pray, love people, and take one step at a time. God will show you.", cues: [{ at: 0, pr: { head: "left" }, x: { walk: "b4" }, you: { pose: "stand", head: "right" } }], to: "road" },
      { icon: "👵", text: "Ask your grandparents", to: "grandparents" },
    ],
  }),
  quiet: (L) => ({
    place: "prayer-corner-day", shot: "wide", age: "24 years old", marks: { me: [0.35, 0.1, -0.15] }, cast: { you: working(L, { mark: "me", pose: "pray-standing" }) }, start: { light: "window.dawn" }, cues: [{ at: "You", you: { head: "up" } }],
    say: "Every morning, you sit still and talk with God. You say: Lord, I'm listening. And your heart grows quiet and glad.", page: "You listened for God.", to: "road",
  }),
  grandparents: (L) => ({
    place: "living-room", marks: SOFA, shot: "wide", age: "24 years old", cast: { gm: gran(L, { mark: "seat-l", pose: "sit" }), gp: granddad(L, { mark: "seat-r", pose: "sit" }), you: working(L, { mark: "mom-near" }) }, cues: [{ at: "Grandpa", gp: { head: "left" }, gm: { head: "right" } }],
    say: "Grandma tells you how she and Grandpa met. Grandpa says: we prayed first. Then we were brave!", page: "Your grandparents told you their story.", to: "road",
  }),
  road: (L) => ({
    place: "life-road", age: "25 years old", opts: { church: L.rite }, cast: { you: working(L, { mark: "start", size: 1.9 }) }, cues: [{ at: 0, you: { walk: "middle", speed: 2.6 } }], road: true,
    say: L.roadsSeen ? "Here is the road again. Which way?" : "The road splits! Every one of these roads can lead you to God. Which way?",
    choices: [
      { icon: "💍", text: "Marriage", reply: vary(L, 3, "Marriage! Two people love each other, and God, for their whole lives.", "Marriage! Your love will be like a little church at home."), cues: [{ at: 0, you: { walk: "to-1", speed: 2.2 } }], to: "met" },
      { icon: "⛪", text: "A life given to God", reply: "A life given to God! You belong to him, and to everybody.", cues: [{ at: 0, you: { walk: "to-2", speed: 2.2 } }], set: (l) => { l.roadsSeen = true; }, to: "give" },
      { icon: "🏠", text: "Single life", reply: "Single life! You aren't married, and your life is full of people to love.", cues: [{ at: 0, you: { walk: "to-3", speed: 2.6 } }], set: (l) => { l.single = true; }, to: "single" },
    ],
  }),

  // ═════════ marriage ═════════
  met: (L) => ({
    place: "church-green", props: CHURCHES, shot: "people", age: "26 years old", marks: { l: [-1.25, 0.2, 0.9], r: [1.25, 0.2, -0.9], l2: [-0.68, 0.3, 0.6], r2: [0.68, 0.3, -0.6] }, cast: { you: working(L, { mark: "l" }), love: love(L, { mark: "r" }), ...CROWD([["b1", "oldwoman", 5, "#5a6a9a"], ["b5", "beard", 2, "#6a5a4a", "hands-back"]]) }, cues: [{ at: 0, you: { walk: "l2", speed: 0.8 }, love: { walk: "r2", speed: 0.8 } }, { at: "What", love: "wave" }],
    say: L.met ? "Time goes by, and you meet someone new! What do you like most?" : `After church, you meet someone! What do you like most about ${him(L)}?`,
    choices: [
      { icon: "💛", text: `${He(L)} is kind`, reply: `${He(L)} carries bags for old people, and nobody even asked ${him(L)}. You'd like to know ${him(L)} better!`, cues: [{ at: 0, love: "hands-back" }], page: `You met someone kind.`, to: "court" },
      { icon: "😂", text: `${He(L)} makes you laugh`, reply: `${He(L)} tells a joke about a chicken, and you laugh so hard you snort. You'd like to know ${him(L)} better!`, cues: [{ at: 0, love: "hold-wide", you: "wave" }], page: `You met someone who makes you laugh.`, to: "court" },
      { icon: "🙏", text: `${He(L)} prays with you`, reply: `You pray together, and it feels like home. You'd like to know ${him(L)} better!`, cues: [{ at: 0, love: { pose: "pray-standing", head: "down" }, you: { pose: "pray-standing", head: "down" } }], page: `You met someone who prays with you.`, to: "court" },
    ],
  }),
  court: (L) => ({
    place: "autumn-walk", shot: "wide", age: "26 years old", cast: { you: grown(L, { mark: "far-1" }), love: love(L, { mark: "far-2" }) }, cues: [{ at: 0, you: { walk: "near-1", speed: 0.6 }, love: { walk: "near-2", speed: 0.6 } }, { at: "You both", you: { head: "left" }, love: { head: "right" } }],
    say: "You take long walks. You eat supper with each other's families. You both ask God: is this the one?",
    choices: [
      { icon: "💛", text: "Yes, I think so", reply: `Your heart is sure, and so is ${his(L)} heart.`, cues: [{ at: 0, you: "wave", love: "wave" }], to: "propose" },
      { icon: "⏳", text: "Let's take more time", to: "wait" },
      { icon: "🤝", text: "We're better as friends", reply: "You both laugh, because you both thought so! A good friend is a gift from God, too.", cues: [{ at: 0, you: "wave", love: "wave" }], set: (l) => { l.met += 1; l.book = l.book.filter((p) => !["met", "wait"].includes(p.at)); [l.spouseFam, l.spouseFam2] = [l.spouseFam2, l.spouseFam]; }, to: "met" },
    ],
  }),
  wait: (L) => ({
    place: "spring-garden", shot: "wide", age: "27 years old", marks: { l: [-0.55, 1.35, 0.3], r: [0.58, 1.35, -0.3] }, cast: { you: grown(L, { mark: "l" }), love: love(L, { mark: "r" }) }, start: { light: "spring.grow" }, cues: [{ at: "Then", light: "spring.bloom" }, { at: "still", you: { head: "left" }, love: { head: "right" } }],
    say: `Winter comes, and goes. Then the flowers bloom, and you still love being with ${him(L)}. There was no need to hurry!`, page: "You took your time, and the flowers bloomed.", to: "propose",
  }),
  propose: (L) => (girl(L) ? {
    place: "spring-garden", shot: "wide", age: "27 years old", marks: { me: [0.85, 1.22, -1.0], him: [-0.42, 1.3, 1.35], ring: [0, 9, 0] }, props: { ring: { kit: "wedding-ring", mark: "ring" } }, start: { light: ["spring.grow", "spring.bloom"], holds: { ring: "love" } }, cast: { you: grown(L, { mark: "me" }), love: who("kneelman", L.spouseFam, "#3a6a8a", { mark: "him", poses: { sheet: "none" } }) },
    say: "He gets down on one knee, and his voice shakes. Will you marry me?",
    choices: [
      { icon: "💍", text: "Yes!", reply: "Yes! He's so happy, he forgets how to stand up.", cues: [{ at: 0, you: "wave" }], page: "He asked, and you said yes!", to: "engaged" },
      { icon: "🙏", text: "Let me pray about it", to: "prayYes" },
      { icon: "💛", text: "No, thank you", reply: "You tell him kindly, and he says: thank you for being honest. You are still friends.", cues: [{ at: 0, you: { head: "down" }, love: { head: "down" } }], set: (l) => { l.met += 1; l.book = l.book.filter((p) => !["met", "wait"].includes(p.at)); l.roadsSeen = true;[l.spouseFam, l.spouseFam2] = [l.spouseFam2, l.spouseFam]; }, to: "road" },
    ],
  } : {
    place: "living-room", shot: "wide", age: "27 years old", marks: { ring: [0, 9, 0] }, props: { ring: { kit: "wedding-ring", mark: "ring" } }, start: { holds: { ring: "you" } }, cast: { you: grown(L, { mark: "leo", pose: "hold-one" }) }, cues: [{ at: "Where", you: { head: "up" } }],
    say: "There's a ring in your pocket, and your heart is pounding! Where will you ask her to marry you?",
    choices: [
      { icon: "🌷", text: "On a walk", set: (l) => { l.where = "garden"; }, to: "asked" },
      { icon: "⛪", text: "After church", set: (l) => { l.where = "church"; }, to: "asked" },
      { icon: "🍲", text: "At her family's house", set: (l) => { l.where = "table"; }, to: "asked" },
    ],
  }),
  asked: (L) => ({
    ...(L.where === "church" ? { place: "church-green", shot: "people", marks: { me: [-0.58, 0.35, 1.15], her: [0.58, 0.32, -0.9], ring: [0, 9, 0] } } : L.where === "table" ? { place: "family-corner", shot: "wide", marks: { me: [-0.66, -0.12, 1.3], her: [0.48, -0.2, -1.1], ma2: [-0.74, -1.3, 0.4], pa2: [1.35, -1.2, -0.7], ring: [0, 9, 0] } } : { place: "spring-garden", shot: "wide", marks: { me: [-0.42, 1.3, 1.35], her: [0.85, 1.22, -1.0], ring: [0, 9, 0] } }),
    age: "27 years old", props: { ...(L.where === "church" ? CHURCHES : {}), ring: { kit: "wedding-ring", mark: "ring" } }, start: { holds: { ring: "you" }, ...(L.where === "garden" ? { light: ["spring.grow", "spring.bloom"] } : {}) },
    cast: { you: who("kneelman", L.fam, L.cloth, { mark: "me", poses: { sheet: "none" } }), love: love(L, { mark: "her" }), ...(L.where === "table" ? { ma2: who("woman", L.spouseFam, "#5a7a4a", { mark: "ma2" }), pa2: who("beard", L.spouseFam, "#6a4a3a", { mark: "pa2" }) } : {}) },
    cues: [{ at: "She", love: "wave" }],
    say: `You get down on one knee. ${L.where === "table" ? "Her whole family stops talking. " : L.where === "church" ? "The bells are ringing. " : "The flowers are all in bloom. "}Will you marry me? She says: Yes! Yes! Yes!`, page: "You asked, and she said yes!", to: "engaged",
  }),
  prayYes: (L) => ({
    place: "prayer-corner-day", shot: "wide", age: "27 years old", marks: { me: [0.35, 0.1, -0.15] }, cast: { you: grown(L, { mark: "me", pose: "pray-standing" }) }, start: { light: "window.dawn" },
    say: "You pray for three days, and your heart is full of peace. So you call him and say: Yes!", page: "You prayed, and then you said yes!", to: "engaged",
  }),
  engaged: (L) => ({
    place: "living-room", marks: SOFA, shot: "wide", age: "28 years old", cast: { you: grown(L, { mark: "seat-l", pose: "sit" }), love: love(L, { mark: "seat-r", pose: "sit" }), pr: father(L, { mark: "mom", pose: "stand" }) }, cues: [{ at: "What", you: { head: "left" }, love: { head: "right" } }],
    say: "You're engaged! The priest helps you both get ready. What do you talk about first?",
    choices: [
      { icon: "🙏", text: "How we'll pray", reply: "Together, every night, even when you're sleepy. A family that prays has God in the middle.", cues: [{ at: 0, pr: "wave" }], to: "wedding" },
      { icon: "👶", text: "Children", reply: `You both say: as many as God gives us! And ${he(L)} says: I hope they get your laugh.`, cues: [{ at: 0, love: "wave" }], to: "wedding" },
      { icon: "💛", text: "How to say sorry", reply: "You practice! I'm sorry. I forgive you. Those are two of the best sentences in a marriage.", cues: [{ at: 0, you: { head: "down" }, love: { head: "up" } }], to: "wedding" },
    ],
  }),
  wedding: (L) => {
    const bride = (fam, more) => who("bride", fam, "#fdfbf4", { belt: "#e8d8a8", shoes: "#f4efe6", ...more }), groom = (fam, more) => who("man", fam, "#2a2f4a", more), B = girl(L) ? "you" : "love", G = girl(L) ? "love" : "you", bf = girl(L) ? L.fam : L.spouseFam, gf = girl(L) ? L.spouseFam : L.fam;
    return east(L) ? {
      place: "crowning-day", shot: "faces", age: "28 years old", cast: { [B]: bride(bf, { mark: "bride" }), [G]: groom(gf, { mark: "groom" }), pr: priest(L, { mark: "wed-priest" }), ...CROWD(ROWS) }, start: { light: "church.candles" }, cues: [],
      say: "It's your wedding day! The church is full of candles, and everyone you love is here.",
      choices: [{ icon: "👑", text: "Put on the crowns", reply: "The priest crowns you both, like a king and a queen! You will love each other, and God, for your whole lives.", cues: [{ at: 0, camera: "faces", light: "crown.on", pr: "bless" }, { at: "You will", camera: "crowned" }], page: "Your wedding day! You wore crowns.", set: (l) => { l.married = true; }, to: "children" }],
    } : {
      place: "wedding-guests", marks: GUESTS, shot: "front", shots: { front: { pos: [0.25, 1.75, 2.6], look: [0, 0.95, -1.2] } }, age: "28 years old", cast: { [B]: bride(bf, { mark: "bride" }), [G]: groom(gf, { mark: "groom" }), pr: priest(L, { mark: "wed-priest" }), ...CROWD(PEWS) }, cues: [],
      say: "It's your wedding day! Everyone you love is here. You promise to love each other your whole lives.",
      choices: [{ icon: "💍", text: "Put on the rings", reply: "Now you are husband and wife! God joined you together, and nobody can take that apart.", cues: [{ at: 0, camera: "promise", [G]: "hold-one", holds: { ring: G } }, { at: "God joined", pr: "bless" }], page: "Your wedding day! You gave each other rings.", set: (l) => { l.married = true; }, to: "children" }],
    };
  },
  /** Children: a baby or twins (the good news, the waiting, the birth) or a boy and a girl to adopt. */
  children: (L) => (L.family === "adopted" ? {
    place: "living-room", shot: "wide", age: "30 years old", marks: { k1: [-0.72, 0.0, 0.4], k2: [0.92, 0.1, -0.3], in2: [-2.5, 1.75, 1.2] },
    cast: { you: grown(L, { mark: "leo" }), love: love(L, { mark: "mom" }), k1: kid(L, 0, { mark: "leo-in", hidden: true }), k2: kid(L, 1, { mark: "in2", hidden: true, eyes: "normal" }) }, cues: [{ at: "Knock", you: { head: "right" }, love: { head: "left" } }],
    say: "You pray for children. You wait, and you pray some more. Knock, knock! Who's here?",
    choices: [{ icon: "🚪", text: "Open the door", reply: `A ${L.kidSex[0]} and a ${L.kidSex[1]} who need a family! You adopt them, and now they are yours forever. Welcome home!`, set: (l) => { l.kids = []; grow(l, 2, true); }, cues: [{ at: 0, show: ["k1", "k2"], k1: { walk: "k2", speed: 1.3 }, k2: { walk: "k1", speed: 0.9 } }, { at: "Welcome", k1: "wave", k2: "wave", you: "hold-out", love: "hold-out" }], page: "You adopted a boy and a girl. Yours forever!", to: "tired" }],
  } : {
    place: "living-room", shot: "wide", age: "29 years old", cast: { you: grown(L, { mark: "leo" }), love: love(L, { mark: "mom" }) }, cues: [{ at: "You wait", you: "pray-standing", love: "pray-standing" }, { at: girl(L) ? "One morning" : "Then one", you: { pose: "stand", head: "left" }, love: { pose: "stand", head: "right" } }, { at: "We're", [girl(L) ? "you" : "love"]: "wave" }, { at: "God is", [girl(L) ? "love" : "you"]: "hold-wide" }],
    say: `You pray for children. You wait, and you pray some more. ${girl(L) ? "One morning, you run to tell your husband" : "Then one morning, your wife has big news"}: We're going to have a baby! God is making a brand-new person, and he asked you two to help.`, to: "expecting",
  }),
  expecting: (L) => ({
    place: "living-room", shot: "wide", age: "29 years old", marks: SOFA, cast: { [girl(L) ? "you" : "love"]: (girl(L) ? grown : love)(L, { mark: "mom", belly: true }), [girl(L) ? "love" : "you"]: (girl(L) ? love : grown)(L, { mark: "leo" }) }, cues: [{ at: "How", you: { head: girl(L) ? "left" : "right" } }],
    say: `The baby grows and grows, safe inside ${girl(L) ? "you" : "her"}. How do you get ready?`,
    choices: [
      { icon: "🎵", text: "Sing to the baby", reply: "The baby can hear you in there! Kick, kick! Somebody likes your song.", cues: [{ at: 0, you: "hold-wide" }, { at: "Kick", love: "wave" }], page: "You sang to your baby before you ever met.", set: (l) => { l.kids = []; grow(l, l.family === "twins" ? 2 : 1); }, to: "birth" },
      { icon: "🙏", text: "Bless the baby", reply: `You make a little cross on ${girl(L) ? "your" : "her"} belly. God knows this baby already, and loves every tiny toe.`, cues: [{ at: 0, you: { head: "down" }, love: { head: "down" } }], page: "You blessed your baby before the baby was born.", set: (l) => { l.kids = []; grow(l, l.family === "twins" ? 2 : 1); }, to: "birth" },
      { icon: "🧸", text: "Get the room ready", reply: "A tiny bed, tiny socks, and a teddy bear. Everything is so small! You can't wait.", cues: [{ at: 0, you: "wave" }], page: "You got a room ready for your baby.", set: (l) => { l.kids = []; grow(l, l.family === "twins" ? 2 : 1); }, to: "birth" },
    ],
  }),
  birth: (L) => {
    const twins = L.family === "twins", ma = girl(L) ? "you" : "love", pa = girl(L) ? "love" : "you";
    return {
      place: "living-room", shot: "born", age: "30 years old", marks: { baby: [0, 7, 0], ma: [1.42, -0.45, -0.25], pa: [0.08, -0.45, 0.2] }, shots: { born: { pos: [0.75, 2.35, 3.1], look: [0.75, 0.62, -0.6] } }, props: { baby: { ...BABY, fam: L.fam }, ...(twins ? { baby2: { ...BABY, fam: L.spouseFam, hidden: true } } : {}) }, start: { holds: { baby: ma }, light: "family.love" },
      cast: { [ma]: (girl(L) ? grown : love)(L, { mark: "ma", pose: "hold-out" }), [pa]: (girl(L) ? love : grown)(L, { mark: "pa" }) }, cues: twins ? [{ at: "And another", show: "baby2", holds: { baby2: pa }, [pa]: "hold-out" }] : [{ at: "Welcome", [pa]: "wave" }],
      say: twins ? "Your baby is born! And another baby! Twins! You're going to need more diapers. Welcome home, little ones!" : "Your baby is born! Ten tiny fingers, ten tiny toes, and a very loud voice. Welcome home, little one!", page: twins ? "Twins came to your family!" : "A baby came to your family!", to: "tired",
    };
  },
  tired: (L) => ({
    place: "family-corner", shot: "wide", age: "31 years old", marks: { baby: [0, 7, 0], gmin: [2.5, 1.15, -1.3], pa: [L.family === "twins" ? 1.06 : 0.68, L.family === "twins" ? -1.3 : -1.55, -0.5], gran: [L.family === "twins" ? 2.02 : 1.72, -0.95, -0.8], k2: [-0.8, -0.3, -0.7] }, props: L.family === "adopted" ? {} : { baby: { ...BABY, fam: L.fam }, ...(L.family === "twins" ? { baby2: { ...BABY, fam: L.spouseFam } } : {}) }, start: L.family === "adopted" ? {} : { holds: { baby: girl(L) ? "you" : "love", ...(L.family === "twins" ? { baby2: girl(L) ? "love" : "you" } : {}) } },
    cast: { [girl(L) ? "you" : "love"]: (girl(L) ? grown : love)(L, { mark: "ma", eyes: "sad", ...(L.family === "adopted" ? {} : { pose: "hold-out" }) }), [girl(L) ? "love" : "you"]: (girl(L) ? love : grown)(L, { mark: "pa", eyes: "sad", ...(L.family === "twins" ? { pose: "hold-out" } : {}) }), gm: gran(L, { mark: "gmin", hidden: true }), ...(L.family === "adopted" ? { k1: kid(L, 0, { mark: "son" }), k2: kid(L, 1, { mark: "k2" }) } : {}) },
    say: L.family === "adopted" ? "The children are arguing, supper is burnt, and you're both so tired. What do you do?" : `The ${L.family === "twins" ? "babies are" : "baby is"} crying, supper is burnt, and you're both so tired. What do you do?`,
    choices: [
      { icon: "😂", text: "Say sorry, and laugh", reply: "Sorry I was grumpy. Me too! Then somebody giggles, and you eat cereal for supper.", cues: [{ at: 0, you: { eyes: "normal", head: "left" }, love: { eyes: "normal", head: "right" } }], page: "Supper burned, and you laughed.", to: "more" },
      { icon: "🙏", text: "Pray together", reply: "Lord, help us love like you do. You both take a big, slow breath. It's going to be all right.", cues: [{ at: 0, you: { eyes: "normal", head: "down" }, love: { eyes: "normal", head: "down" } }], page: "You prayed together on the hard days.", to: "more" },
      { icon: "📞", text: "Call Grandma", reply: "Grandma comes with a pot of soup, and a joke, and she rocks everybody to sleep. Thank God for grandmas!", cues: [{ at: 0, show: "gm", gm: { walk: "gran", speed: 1.2 }, you: { eyes: "normal" }, love: { eyes: "normal" } }, { at: "Thank", gm: "wave" }], page: "Grandma saved the day.", to: "more" },
    ],
  }),
  /** The family, and what comes next: another baby, a child to adopt, or thank God for everyone. Round and round, up to twelve children. */
  more: (L) => {
    const n = kidsOf(L).length, last = kidsOf(L)[n - 1] ?? {}, came = L.came, arms = came === "baby" ? 1 : came === "twins" ? 2 : 0, full = n >= MOST, sex = last.sex;
    const news = { baby: vary(L, 3, `A baby ${sex}! Ten tiny toes, and a very loud voice.`, `It's a ${sex}! Everybody wants to hold the baby first.`, `Welcome, little ${sex}! The big ones already have a song for you.`), twins: "Two babies at once! It's twins! You're going to need more diapers.", adopted: `Now this ${sex} has a family, and you are it. Forever!` }[came] ?? "Look at your family, all ready for church!";
    const p = portrait(L, { arms }), crowd = Object.fromEntries(Object.keys(p.cast).filter((k) => /^k/.test(k)).map((k) => [k, "wave"])), wonder = !full && !L.wonder && L.roll % 3 === 0 && n > 1;
    return {
      ...p, age: `${31 + (L.grew ?? 0)} years old`, cues: [{ at: "you have", ...crowd }],
      say: `${news} ${came ? "Now you have" : "You have"} ${children(L)}${full ? "! That's a whole choir!" : ". What do you pray for now?"}`,
      choices: [
        ...(full ? [] : [{ icon: "👶", text: "Another baby", set: (l) => { l.sign = "asked"; }, to: "coming" },
          { icon: "🏡", text: "Adopt a child", reply: "Knock, knock! It's a child who needs a family. You open the door, and you open your arms. Welcome home, forever!", cues: [{ at: "Welcome", ...crowd }], set: (l) => { l.kids ??= kidsOf(l); grow(l, 1, true); l.came = "adopted"; l.grew = (l.grew ?? 0) + 1; }, to: "more" }]),
        wonder ? { icon: "💛", text: "Thank God for our family", reply: "Thank you, God, for every single one! And God smiles, because he has a surprise for you.", cues: [{ at: 0, ...crowd }], set: (l) => { l.wonder = true; l.sign = "surprise"; }, to: "coming" }
          : { icon: "💛", text: "Thank God for our family", reply: n > 4 ? "Thank you, God, for every single one! Your house is loud, your table is long, and there's always somebody to hug." : n === 1 ? "Thank you, God, for our child! There's always somebody to hug." : "Thank you, God, for every single one! There's always somebody to hug.", cues: [{ at: 0, ...crowd }], page: `God gave you ${children(L)}, and you thanked him ${n === 1 ? "every day" : "for every one"}.`, to: "surprise1" },
      ],
    };
  },
  /** Another baby is on the way, and the big brothers and sisters know it. */
  coming: (L) => {
    const n = kidsOf(L).length, two = n < MOST - 1 && rng(L.seed + n * 31)() < 0.14;
    return {
      place: "living-room", shot: "wide", age: `${31 + (L.grew ?? 0)} years old`, marks: SOFA, cast: { [girl(L) ? "you" : "love"]: (girl(L) ? grown : love)(L, { mark: "mom", belly: true }), [girl(L) ? "love" : "you"]: (girl(L) ? love : grown)(L, { mark: "leo" }), k1: kid(L, 0, { mark: "seat-l", pose: "sit" }), ...second(L, { mark: "seat-r", pose: "sit" }) },
      cues: [{ at: "Kick", k1: "wave", ...(n > 1 ? { k2: "wave" } : {}) }],
      say: `${L.sign === "surprise" ? "Surprise! A baby is coming, and nobody guessed!" : "You pray, and you wait. Then one morning: a baby is coming!"} ${n > 1 ? "The children sing to the belly." : "Somebody is going to be a big " + (kidsOf(L)[0].sex === "boy" ? "brother" : "sister") + "!"} Kick, kick!`,
      set: (l) => { l.kids ??= kidsOf(l); grow(l, two ? 2 : 1); l.came = two ? "twins" : "baby"; l.grew = (l.grew ?? 0) + 1; }, to: "more",
    };
  },
  veterans: (L) => ({
    place: "living-room", marks: SOFA, shot: "wide", age: years(L, 37), cast: { a: who("oldman", 5, "#5a6a9a", { mark: "seat-l", pose: "sit" }), b: who("oldman", 0, "#6a7a5a", { mark: "seat-r", pose: "sit" }), you: working(L, { mark: "mom-near" }) }, cues: [{ at: "every week", a: "wave" }, { at: "They", b: "wave", a: { head: "right" } }],
    say: "Now you have a new job. And every week, you visit the older veterans. They tell the best stories!", page: "You came home, and you visited the older veterans.", to: L.single ? "sunday" : "bigger",
  }),
  surprise1: (L) => serving(L) && !L.vow && !L.given ? staying(L, L.single ? "sunday" : "bigger") : surpriseOf(L, 0)(L, L.vow === "virgin" ? "goodWork" : sisterly(L) && L.vow ? "leadSisters" : L.vow ? "manyYears" : L.single ? "sunday" : "bigger", years(L, 36)),
  bigger: (L) => ({
    ...(kidsOf(L).length > 2 ? { ...portrait(L, { older: 0.14 }), cues: [{ at: L.asked ? "What" : "The children", k1: "wave", k3: "wave" }, { at: L.asked ? "help" : "The Church", you: "think" }] }
      : { place: "family", opts: { food: SUPPERS[L.roll % 4] }, shot: "wide", marks: TABLE, cast: { you: grown(L, { mark: "l" }), love: love(L, { mark: "r" }), k1: kid(L, 0, { mark: "kid" }), ...second(L, { mark: "sis" }) }, start: { light: "family.love" }, cues: [{ at: "The Church", you: "think" }] }), age: years(L, 40),
    say: L.asked ? "What else can you do to help the Church?" : "The children are bigger now, and the Church asks for your help! What will you do?",
    choices: [
      { icon: "📖", text: "Teach catechism", to: "catechism" },
      { icon: "🍲", text: "Feed the hungry", to: "feed" },
      ...(L.asked ? [] : girl(L) ? [{ icon: "🙋", text: east(L) ? "Your husband has a question" : "Your husband has a question", to: "consent" }] : [{ icon: "🕯️", text: "Become a deacon", set: (l) => { l.want = "deacon"; }, to: "consent" }, ...(east(L) ? [{ icon: "⛪", text: "Become a priest", set: (l) => { l.want = "priest"; }, to: "consent" }] : [])]),
    ],
  }),
  catechism: (L) => ({
    place: "classroom", shot: "class", shots: LESSON, age: years(L, 41), props: { board: { kit: "chalkboard", mark: "board", title: "God Loves You" } }, cast: { you: grown(L, { mark: "host" }), k1: kid(L, 0, { mark: "kid" }), k2: kidsOf(L).length > 1 ? kid(L, 1, { mark: "class-a" }) : who("boy", L.friendFam, "#5aa0d8", { mark: "class-a" }), k3: who("girl", L.otherFam, "#e88aa8", { mark: "class-b" }) }, cues: [{ at: "A hand", k1: "wave" }, { at: "You say", you: "point" }],
    say: "Every Sunday you teach the children about Jesus. A hand goes up: does God like pizza? You say: God made tomatoes, so I think he does!", page: "You taught children about Jesus.", to: "surprise2",
  }),
  feed: (L) => ({
    place: "mercy-street", marks: MERCY, shot: "wide", age: years(L, 41), cast: { you: grown(L, { mark: "giver", pose: "hold-low" }), m: who("oldman", L.otherFam, "#8a7a5e", { mark: "man" }), love: love(L, { mark: "server" }), k1: kid(L, 0, { mark: "helper" }) }, start: { holds: { soup: "you" } }, cues: [{ at: "The whole", camera: "give", m: "hold-out" }],
    say: "You cook a giant pot of soup every Saturday. The whole family helps. Nobody on your street goes to bed hungry!", page: "Your family fed the whole street.", to: "surprise2",
  }),
  consent: (L) => {
    const want = L.want ?? (east(L) && L.roll % 2 ? "priest" : "deacon");
    return {
      place: "family-corner", shot: "wide", age: years(L, 42), marks: { h: [-0.62, -0.35, 0.8], w: [0.55, -0.35, -0.8] }, cast: { you: grown(L, { mark: girl(L) ? "w" : "h" }), love: love(L, { mark: girl(L) ? "h" : "w" }) },
      say: girl(L) ? `Your husband feels God calling him to be a ${want}. But the bishop will not ordain a married man unless his wife says yes. So he asks you.` : `The bishop will not ordain a married man unless his wife says yes. So you sit down with her.`,
      choices: girl(L) ? [
        { icon: "💛", text: "Yes, I'll help you", reply: "He hugs you so hard your feet leave the floor!", cues: [{ at: 0, you: "hold-out", love: "hold-out" }], set: (l) => { l.want = want; }, to: "ordained" },
        { icon: "🕊️", text: "Not now", reply: "He says: that's all right. I promised to love you first. And he means it.", cues: [{ at: 0, love: { head: "down" } }, { at: "And", love: { head: "ahead", pose: "wave" } }], set: (l) => { l.asked = true; l.want = null; }, to: "bigger" },
      ] : [
        { icon: "💬", text: "Ask her", reply: "She thinks for a long time. Then she smiles and says: Yes. We'll do this together.", cues: [{ at: 0, love: "think" }, { at: "Yes", love: "hold-out", you: "hold-out" }], set: (l) => { l.want = want; }, to: "ordained" },
        { icon: "🙏", text: "Pray together first", reply: "You pray together for a whole month. Then she says: Yes. I'll help you.", cues: [{ at: 0, love: { pose: "pray-standing", head: "down" }, you: { pose: "pray-standing", head: "down" } }, { at: "Yes", love: "hold-out", you: "stand" }], set: (l) => { l.want = want; }, to: "ordained" },
      ],
    };
  },
  ordained: (L) => {
    const he2 = girl(L) ? "his" : "your", H = girl(L) ? "Your husband" : "You", isP = L.want === "priest", man = girl(L) ? L.spouseFam : L.fam;
    return {
      place: east(L) ? "ordination-east" : "ordination-west", marks: ORDAIN, shot: "hands", age: years(L, 44), cast: { [girl(L) ? "love" : "you"]: who("beard", man, "#f4f1e8", { mark: "ordinand", pose: "kneel", belt: "#e4dcc8" }), b: who(east(L) ? "ebishop" : "bishop", L.priestFam, "#f4f1e8", { mark: "bishop-o" }), dc: who("deacon", 0, null, { mark: "deacon-o", pose: "pray-standing" }), [girl(L) ? "you" : "love"]: who("woman", girl(L) ? L.fam : L.spouseFam, girl(L) ? L.cloth : "#c0485a", { mark: "kin-l", pose: "pray-standing" }), k1: kid(L, 0, { mark: "kin-l2" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: isP ? "a priest!" : "a deacon", k1: "wave" }],
      say: `The bishop lays his hands on ${he2} head and prays to the Holy Spirit. ${isP ? `First ${girl(L) ? "he was" : "you were"} made a deacon, and today, a priest!` : `${H} ${girl(L) ? "is" : "are"} a deacon!`} ${girl(L) ? "You're" : "Your wife is"} in the front row, ${girl(L) ? "and you're crying happy tears" : "crying happy tears"}.`,
      page: `${girl(L) ? "Your husband became" : "You became"} a ${L.want}, because ${girl(L) ? "you" : "she"} said yes.`, set: (l) => { l.ordained = l.want; }, to: isP && !girl(L) ? "priestJob" : isP ? "surprise2" : "deaconWork",
    };
  },
  deaconWork: (L) => ({
    place: east(L) ? "gospel-east" : "gospel-ambo", ...(east(L) ? {} : { marks: { reader: [2.03, -2.96, -0.12, 0.9] } }), shot: "read", age: years(L, 45), cast: { [girl(L) ? "love" : "you"]: who("deacon", girl(L) ? L.spouseFam : L.fam, null, { mark: "reader" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}),
    say: girl(L) ? "On Sundays he reads the Gospel. On Mondays he goes back to his job. A deacon helps everybody, everywhere!" : `On Sundays you read the Gospel. On Mondays you go back to work, because you are still ${jobOf(L).is}. A deacon helps everybody, everywhere!`, page: girl(L) ? "He was a deacon on Sunday, and at work on Monday." : "You were a deacon on Sunday, and at work on Monday.", to: "surprise2",
  }),
  priestJob: (L) => ({
    place: "living-room", shot: "wide", age: years(L, 46), marks: { ...SOFA, me: [0.54, -0.45, 0.2] }, cast: { you: who("efather", L.fam, null, { mark: "me" }), love: love(L, { mark: "mom" }), k1: kid(L, 0, { mark: "seat-l", pose: "sit" }), ...second(L, { mark: "seat-r", pose: "sit" }) }, cues: [{ at: "What", you: "think" }],
    say: "Your parish is small, and you have a family to feed. A priest can have another job, too! What will you do?",
    choices: [
      { icon: "🏥", text: "Hospital chaplain", to: "chaplain" },
      { icon: "🎓", text: "Teach future priests", to: "seminary" },
      { icon: "🏛️", text: "Run for mayor!", reply: "Ha! A priest can't be the mayor. He belongs to everybody! What else?", cues: [{ at: 0, love: "wave", k1: { head: "left" } }], stay: true },
    ],
  }),
  chaplain: (L) => ({
    place: "sick-visit", shot: "wide", age: years(L, 47), cast: { you: who("efather", L.fam, null, { mark: "visit" }), m: who("sickman", L.otherFam, "#6a7a8a", { mark: "bed", sick: true }) }, cues: [{ at: "pray", you: "bless" }],
    say: "You go from room to room. You listen, you tell a joke, and you pray. The hospital pays you, and that helps feed your family!", page: "You were a priest and a hospital chaplain.", set: (l) => { l.priestWork = "chaplain"; }, to: "surprise2",
  }),
  seminary: (L) => ({
    place: "classroom", shot: "class", shots: LESSON, age: years(L, 47), props: { board: { kit: "chalkboard", mark: "board", title: "Holy, Holy, Holy" } }, cast: { you: who("efather", L.fam, null, { mark: "host" }), a: who("man", 2, "#3a4a6a", { mark: "kid" }), b: who("man", 0, "#5a5a5a", { mark: "class-a" }) }, cues: [{ at: 0, you: "point" }],
    say: "You teach at the seminary, the school for priests. Your students ask hard questions, and you love every one!", page: "You were a priest, and you taught new priests.", set: (l) => { l.priestWork = "seminary"; }, to: "surprise2",
  }),
  surprise2: (L) => surpriseOf(L, 1)(L, "old", "58 years old"),

  // ═════════ a life given to God ═════════
  give: (L) => ({
    place: "life-road", age: "25 years old", opts: { church: L.rite }, cast: { you: grown(L, { mark: "middle", size: 1.9 }) }, cues: [{ at: 0, you: "think" }],
    say: (serving(L) ? "First you finish serving, and you come home. " : "") + "Some people don't marry. They give their whole lives to God, and he fills their hearts. How will you give your life?",
    choices: girl(L) ? [
      { icon: "🕊️", text: "A nun or a sister", reply: "Off you go! Let's find out which.", cues: [{ at: 0, you: "wave" }], to: "nunOrSister" },
      { icon: "💐", text: "A consecrated virgin", reply: "Off you go! Do you know what that is? You'll see.", cues: [{ at: 0, you: "wave" }], to: "virgin" },
      ...(L.knowsWhy ? [] : [{ icon: "🙋", text: "Can I be a priest?", set: (l) => { l.knowsWhy = true; }, to: "whyMen" }]),
      { icon: "↩️", text: "Back to the big road", to: "road" },
    ] : [
      { icon: "⛪", text: "A priest", reply: "Off you go! There's a lot to learn.", cues: [{ at: 0, you: "wave" }], to: "study" },
      { icon: "📿", text: "A monk", reply: "Off you go! Listen, can you hear the bell?", cues: [{ at: 0, you: "wave", bells: true }], set: (l) => { l.calling = "monk"; }, to: "knock" },
      { icon: "↩️", text: "Back to the big road", to: "road" },
    ],
  }),
  whyMen: (L) => ({
    place: "apostles-room", shot: "wide", age: girl(L) ? "25 years old" : "32 years old", cast: TWELVE,
    say: "Jesus chose twelve men to be his apostles. The apostles chose men to come after them. The Church must keep doing what Jesus did, and the Church can't change it. So only men can be deacons, priests and bishops.", to: "greatest",
  }),
  greatest: (L) => ({
    place: "saints-heaven", marks: { "saint-l1": [-2.3, -0.42, 0.2, 0.3] }, shot: "wide", age: girl(L) ? "25 years old" : "32 years old", start: { light: "heaven.glory" },
    cast: { vm: who("mother", 2, null, { mark: "center", pose: "pray-standing", look: { hair: "#3a2414", eyes: "#2a1a10", skin: "#d8a878" } }), clare: who("clare", 4, null, { mark: "saint-l1", pose: "pray-standing" }), macrina: who("macrina", 2, null, { mark: "saint-r1", pose: "pray-standing" }), eliz: who("elizabeth", 5, null, { mark: "saint-l2", pose: "pray-standing" }) },
    say: "Does God love boys more? No! The greatest of all the saints is a woman: the Virgin Mary, and she was never a priest. Being a priest isn't a prize. The greatest in heaven are the saints, and you can be one!",
    choices: girl(L) ? [
      { icon: "🛤️", text: "Show me my roads", reply: "There are so many! Jesus has one just for you.", cues: [{ at: 0, vm: { head: "down" }, clare: { head: "right" }, macrina: { head: "left" }, eliz: { head: "right" } }], to: "give" },
      { icon: "👑", text: "Who are these women?", reply: "Saint Clare started a family of sisters. Saint Macrina taught her brothers, and they became bishops. Saint Elizabeth fed the hungry. They changed the world!", cues: [{ at: "Saint Clare", clare: "wave" }, { at: "Saint Macrina", clare: "pray-standing", macrina: "wave" }, { at: "Saint Elizabeth", macrina: "pray-standing", eliz: "wave" }, { at: "They changed", eliz: "pray-standing" }], to: "give" },
    ] : [
      { icon: "💛", text: "I want to be a saint", reply: "Then love God, and love everybody. That's the whole secret!", cues: [{ at: 0, vm: { head: "down" }, clare: { head: "right" }, macrina: { head: "left" }, eliz: { head: "right" } }], to: "firstPlace" },
      { icon: "🙋", text: "Are some roads only for women?", reply: "Yes! A man can't be a mother, or a nun, or a consecrated virgin. God gives different gifts, and he loves us all the same.", cues: [{ at: 0, vm: { head: "down" }, clare: { head: "right" }, macrina: { head: "left" }, eliz: { head: "right" } }], to: "firstPlace" },
    ],
  }),

  // ═════════ single life ═════════
  single: (L) => ({
    place: "living-room", shot: "wide", age: "25 years old", marks: { ...SOFA, me: [0.5, 0.1, -0.2], kid: [-0.9, 0.4, 0.4], lady: [1.75, -0.3, -0.6] }, cast: { you: working(L, { mark: "me" }), gm: gran(L, { mark: "seat-l", pose: "sit" }), gp: granddad(L, { mark: "seat-r", pose: "sit" }), kid: who("girl", L.friendFam, "#e88aa8", { mark: "kid" }), n: who("oldwoman", L.otherFam, "#4a7a8a", { mark: "lady" }) }, cues: [{ at: "people", kid: "wave", n: "wave" }, { at: "Who", you: "think" }],
    say: "This is your life: you aren't married, and so many people love you! Who needs you today?",
    choices: [
      { icon: "👵", text: "Grandma and Grandpa", reply: "You fix their lamp, and you stay for supper. Grandpa tells the same joke again, and you laugh again.", cues: [{ at: 0, you: "wave" }, { at: "Grandpa", gp: { head: "right" } }], page: "You took care of your grandma and grandpa.", to: "goodWork" },
      { icon: "🚲", text: "My godchild", reply: "You teach her a prayer, and then you teach her to ride a bike. She falls, she gets up, and she says: again!", cues: [{ at: 0, kid: "wave", you: "wave" }], page: "You taught your godchild to pray, and to ride a bike.", to: "goodWork" },
      { icon: "🎂", text: "The lonely lady next door", reply: "You bring her a cake. Nobody visited her for a whole month! Now you come every Tuesday.", cues: [{ at: 0, n: "wave", you: "wave" }], page: "You visited the lonely lady next door, every Tuesday.", to: "goodWork" },
    ],
  }),
  ask: (L) => ({
    place: "prayer-corner-day", shot: "wide", age: "26 years old", marks: { me: [0.35, 0.1, -0.15] }, cast: { you: working(L, { mark: "me", pose: "pray-standing" }) }, start: { light: "window.dawn" }, cues: [{ at: "Is there", you: "think" }],
    say: "You stop, and you pray. Lord, thank you for my life! Is there anything new you're asking me?",
    choices: [
      { icon: "🏠", text: "Stay, and love people here", reply: "Yes! Right here, right now, with these people. That's a holy road, and it's yours.", cues: [{ at: 0, you: "hold-wide" }], page: "You stayed, and you loved the people God gave you.", to: "surprise1" },
      { icon: "💍", text: "Somebody smiled at church", reply: "Oh! And you smiled back. Let's see what happens.", cues: [{ at: 0, you: "wave" }], set: (l) => { l.single = false; }, to: "met" },
      { icon: "⛪", text: "Give my whole life to God", reply: "He was waiting to hear that! Let's see how.", cues: [{ at: 0, you: "wave" }], set: (l) => { l.single = false; l.roadsSeen = true; }, to: "give" },
      ...(east(L) ? [] : [{ icon: "🌲", text: "Be alone with God", reply: "All alone? That's called a hermit. It's a rare road, and a very quiet one. You talk with the bishop for a long time.", cues: [{ at: 0, you: "stand" }], set: (l) => { l.single = false; l.calling = "hermit"; }, to: "hermit" }]),
    ],
  }),
  sunday: (L) => ({
    place: "family", opts: { food: SUPPERS[L.roll % 4] }, shot: "wide", age: "50 years old", marks: TABLE, cast: { you: grown(L, { mark: "l" }), g: who("woman", L.friendFam, "#e88aa8", { mark: "r" }) }, start: { light: "family.love" }, cues: [{ at: "She says", g: "wave" }, { at: "Who", you: "think" }],
    say: "Look! Your little godchild is all grown up. She says: you always had time for me. Sunday supper is ready, and there's so much food! Who will you invite?",
    choices: [
      { icon: "🚪", text: "People who live alone", reply: "Knock, knock, knock! Now nobody on your street eats alone on Sunday.", cues: [{ at: 0, you: "wave" }], page: "Nobody on your street ate alone on Sunday.", to: "surprise2" },
      { icon: "🌍", text: "A family from far away", reply: "They bring a dish you never tasted before. You eat three plates, and you learn to say thank you in their words.", cues: [{ at: 0, you: "hold-wide", g: "wave" }], page: "You made friends with a family from far away.", to: "surprise2" },
      { icon: "🎉", text: "Everybody!", reply: "Everybody? Everybody! You run out of chairs, so they sit on the stairs. It's the best party of the year.", cues: [{ at: 0, you: "hold-wide", g: "wave" }], page: "You invited everybody, and they sat on the stairs.", to: "surprise2" },
    ],
  }),

  // ═════════ monk, nun, sister ═════════
  nunOrSister: (L) => ({
    ...GREEN, shot: "near", marks: { n: [-1.35, 0.3, 0.5], me: [0.0, 0.5, 0], s: [1.35, 0.3, -0.5] }, age: "25 years old", cast: { n: nunOf(L, L.priestFam, "nun", { mark: "n" }), you: grown(L, { mark: "me" }), s: nunOf(L, L.otherFam, "sister", { mark: "s" }) }, cues: [{ at: "A nun", n: "wave" }, { at: "A sister", s: "wave" }, { at: "Which", you: "think" }],
    say: "A nun lives in a monastery, and she prays for the whole world, day and night. A sister lives with other sisters, and goes out to help people. Which road is calling you?",
    choices: [
      { icon: "🕯️", text: "A nun", reply: "Then come and see. Listen, there's the bell!", cues: [{ at: 0, n: "wave", bells: true }], set: (l) => { l.calling = "nun"; }, to: "knock" },
      { icon: "🕊️", text: "A sister", reply: "Then come and see. The sisters are just about to go out!", cues: [{ at: 0, s: "wave" }], set: (l) => { l.calling = "sister"; }, to: "whichSisters" },
      { icon: "↩️", text: "A different road", to: "give" },
    ],
  }),
  knock: (L) => ({
    ...monastery(L), age: "26 years old", props: { bake: { kit: "loaf-in-hand", mark: "off", hidden: true }, book: { kit: "old-codex", mark: "off", hidden: true }, can: { kit: "can-in-hand", mark: "off", hidden: true } },
    cast: { ab: leader(L, { mark: "chief" }), you: grown(L, { mark: "me" }) }, cues: [{ at: "smiles", ab: "wave" }, { at: "What", you: "think" }],
    say: `Knock, knock! The big monastery door opens, and an old ${aMonk(L)} smiles at you. Come in! Everybody here prays, and everybody works. What work will you do?`,
    choices: [
      { icon: "🍞", text: "Bake the bread", reply: "Forty loaves every morning! Your first ones come out flat, so you call them pancakes.", cues: [{ at: 0, show: "bake", holds: { bake: "you" }, you: HOLD(L), ab: "stand" }], page: "You baked the bread at the monastery.", set: (l) => { l.monkWork = "bread"; }, to: "bell" },
      { icon: "📖", text: "Write books", reply: "You write every page in your very best writing. Then the cat walks across the wet ink!", cues: [{ at: 0, show: "book", holds: { book: "you" }, you: HOLD(L), ab: "stand" }], page: "You wrote beautiful books at the monastery.", set: (l) => { l.monkWork = "books"; }, to: "bell" },
      { icon: "🥕", text: "Grow a garden", reply: "Carrots, beans, and honey from the bees. You say good morning to every single bee.", cues: [{ at: 0, show: "can", holds: { can: "you" }, you: "hold-one", ab: "stand" }], page: "You grew the monastery's garden.", set: (l) => { l.monkWork = "garden"; }, to: "bell" },
    ],
  }),
  bell: (L) => ({
    ...chapel(L), age: "26 years old", cast: { ab: leader(L, { mark: "chief", pose: "pray-standing" }), you: who(girl(L) ? "woman" : "man", L.fam, girl(L) ? "#5a5f6e" : "#4a4e5a", { mark: "me", pose: "pray-standing" }), a: fellow(L, L.otherFam, { mark: "m3", pose: "pray-standing" }), b: fellow(L, L.friendFam, { mark: "m4", pose: "pray-standing" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: "You ask", you: { pose: "pray-standing", head: "down" } }],
    say: `Ding, ding! The bell rings, and it's still dark outside. You get up, and you sing to God. ${Monks(L)} pray many times every day, and they work, and they learn. You ask: Lord, is this for me?`,
    choices: [
      { icon: "🙏", text: "Yes, I'll stay", reply: "You try it for a few years first, to be sure. And you are sure! You're happy here, even at four in the morning.", cues: [{ at: 0, a: "wave", b: "wave" }], set: (l) => { l.vow = l.calling; }, to: "promises" },
      { icon: "🌱", text: "I need more time", to: "moreTime" },
      { icon: "💍", text: "I'm called to marriage", reply: `The ${Lead(L)} smiles. That's a holy road, too! Come back and visit, and bring cookies.`, cues: [{ at: 0, ab: "wave" }], set: (l) => { l.calling = null; }, to: "met" },
    ],
  }),
  moreTime: (L) => ({
    ...(sisterly(L) ? convent(L) : monastery(L)), age: "27 years old", props: { can: { kit: "can-in-hand", mark: "off" } }, cast: { ab: leader(L, { mark: "chief" }), you: who(girl(L) ? "woman" : "man", L.fam, girl(L) ? "#5a5f6e" : "#4a4e5a", { mark: "me", pose: "hold-one" }) }, start: { holds: { can: "you" } }, cues: [{ at: "God", ab: "wave" }, { at: "you pray", you: { pose: "pray-standing", head: "down" } }],
    say: "Good idea. God isn't in a hurry! You take one more year. You water the beans, you pray, and you listen. And little by little, you know. What does your heart say?",
    choices: [
      { icon: "🙏", text: "Stay here with God", reply: "Yes! You're so sure that you laugh out loud.", cues: [{ at: 0, you: "hold-wide", ab: "wave" }], page: "You took your time, you prayed, and then you knew.", set: (l) => { l.vow = l.calling; }, to: "promises" },
      { icon: "💍", text: "I'm called to marriage", reply: "Now you know! That's a holy road, too, and everybody here will pray for you.", cues: [{ at: 0, ab: "wave" }], page: "You took your time, you prayed, and then you knew.", set: (l) => { l.calling = null; }, to: "met" },
    ],
  }),
  whichSisters: (L) => ({
    ...convent(L), age: "26 years old", cast: { s1: nunOf(L, L.priestFam, "sister", { mark: "chief" }), you: grown(L, { mark: "me" }), s2: nunOf(L, L.otherFam, "sister", { mark: "s3" }), s3: nunOf(L, 1, "missionary", { mark: "s4" }) }, cues: [{ at: 0, s1: "wave" }, { at: "Then", s2: "wave" }, { at: "Which", you: "think" }],
    say: "Sisters live together like a family, and they pray together every day. Then out they go, to help! Which sisters will you join?",
    choices: [
      { icon: "🔤", text: "They teach children", reply: "Good choice! Bring chalk, and a very big smile.", cues: [{ at: 0, s1: "wave" }], set: (l) => { l.calling = "sister"; l.sisterWork = "teach"; }, to: "newSister" },
      { icon: "🏥", text: "They care for the sick", reply: "Good choice! These sisters can find a bandage in the dark.", cues: [{ at: 0, s2: "wave" }], set: (l) => { l.calling = "sister"; l.sisterWork = "sick"; }, to: "newSister" },
      { icon: "⛵", text: "They cross the sea", reply: "They're missionaries! They go far away to tell people about Jesus. Pack your bag, and an umbrella.", cues: [{ at: 0, s3: "wave" }], set: (l) => { l.calling = "missionary"; l.sisterWork = "sea"; }, to: "newSister" },
    ],
  }),
  newSister: (L) => ({
    ...convent(L), age: "26 years old", cast: { ab: leader(L, { mark: "chief" }), you: who("woman", L.fam, "#5a5f6e", { mark: "me" }), a: fellow(L, L.otherFam, { mark: "s3" }), b: fellow(L, L.friendFam, { mark: "s4" }) }, cues: [{ at: "The sisters laugh", a: "wave", b: "wave" }, { at: "You ask", you: { pose: "pray-standing", head: "down" } }],
    say: "You're the new one here. You pray, you work, and you learn. The sisters laugh a lot, and one of them snores. You ask: Lord, is this for me?",
    choices: [
      { icon: "🙏", text: "Yes, I'll stay", reply: "You try it for a few years first, to be sure. And you are sure! Even about the snoring.", cues: [{ at: 0, a: "wave", b: "wave" }], set: (l) => { l.vow = l.calling; }, to: "promises" },
      { icon: "🌱", text: "I need more time", to: "moreTime" },
      { icon: "💍", text: "I'm called to marriage", reply: "The sisters are happy for you. That's a holy road, too! They all come to your wedding, and they dance.", cues: [{ at: 0, ab: "wave", a: "wave", b: "wave" }], set: (l) => { l.calling = null; }, to: "met" },
    ],
  }),
  promises: (L) => { const go = sisterly(L) ? "sisterDay" : "surprise1", page = `You made your promises, and you became a ${{ monk: "monk", nun: "nun", sister: "sister", missionary: "missionary sister" }[L.vow]}.`; return {
    ...chapel(L), age: "31 years old", props: { cake: { kit: "loaf-in-hand", mark: "off", hidden: true } }, marks: { off: [0, 9, 0], a: [-2.45, -0.45, 0.7], chief: [-1.15, -0.3, 0.5], me: [0.15, -0.1, 0], ma: [1.4, -0.3, -0.55], pa: [2.5, -0.45, -0.75] },
    cast: { ab: leader(L, { mark: "chief" }), you: grown(L, { mark: "me", pose: "pray-standing" }), a: fellow(L, L.otherFam, { mark: "a" }), ma: who("oldwoman", L.fam, "#a83a5a", { mark: "ma" }), pa: who("oldman", L.fam, "#3f6a5a", { mark: "pa" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: "all your life", ma: "wave", pa: "wave" }],
    say: `Today is the big day! You make your promises, called vows: to share everything, to obey, and never to marry. You belong to God, all your life! What's your first gift to everyone?`,
    choices: [
      { icon: "🎵", text: "A song", reply: "You sing a psalm, and everybody joins in. Even your dad, who never sings!", cues: [{ at: 0, you: "hold-wide", pa: "wave" }], page: `${page} You sang for joy!`, to: go },
      { icon: "🙏", text: "A prayer", reply: "You pray for every person there, by name. It takes a while, and nobody minds.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" }, ma: { pose: "pray-standing", head: "down" } }], page: `${page} You prayed for everyone, by name.`, to: go },
      { icon: "🍞", text: "Fresh bread for everybody", reply: "You baked it yourself! There's a piece for everyone, and two for your mom.", cues: [{ at: 0, show: "cake", holds: { cake: "you" }, you: HOLD(L), ma: "wave" }], page: `${page} Everybody got fresh bread!`, to: go },
    ],
  }; },
  sisterDay: (L) => ({ teach: {
    place: "classroom", shot: "class", shots: LESSON, age: "32 years old", props: { board: { kit: "chalkboard", mark: "board", title: "Good Morning!" } }, cast: { you: grown(L, { mark: "host" }), ...CROWD([["kid", "boy", 3, "#5aa64e"], ["class-a", "girl", 0, "#f0b632"], ["class-b", "boy", 4, "#e8574a"]]) }, cues: [{ at: "every hand", x0: "wave", x1: "wave" }],
    say: "Now you're a sister, and a teacher! The children call you Sister, and every hand is up. What do you teach first?",
    choices: [
      { icon: "🔤", text: "How to read", reply: "A, B, C! By spring, even the boy in the back is reading. He reads to his grandma every night.", cues: [{ at: 0, you: "point" }], page: "You taught children to read.", to: "surprise1" },
      { icon: "🙏", text: "How to pray", reply: "Our Father! They shout it, because they're happy. God doesn't mind loud prayers.", cues: [{ at: 0, you: "pray-standing" }], page: "You taught children to pray.", to: "surprise1" },
      { icon: "⚽", text: "How to play fair", reply: "You play, too! A sister can run very fast, and you score the winning goal.", cues: [{ at: 0, you: "hold-wide", x0: "wave", x2: "wave" }], page: "You taught children to play fair, and you scored a goal.", to: "surprise1" },
    ],
  }, sick: {
    place: "sick-visit", shot: "wide", age: "32 years old", cast: { you: grown(L, { mark: "visit" }), m: who("sickman", L.otherFam, "#6a7a8a", { mark: "bed", sick: true }) }, cues: [{ at: "What", you: "think" }],
    say: "Now you're a sister, and you work in a hospital! This grandpa can't sleep, and he misses his family. What do you do?",
    choices: [
      { icon: "🤝", text: "Hold his hand", reply: "You sit with him until the sun comes up. He says: I'm not lonely any more.", cues: [{ at: 0, camera: "bedside", you: "reach" }], page: "You held a sick man's hand all night.", to: "surprise1" },
      { icon: "🎵", text: "Sing to him", reply: "You sing very softly. He falls asleep, and so does the whole hallway!", cues: [{ at: 0, you: "hold-wide" }], page: "You sang a whole hospital to sleep.", to: "surprise1" },
      { icon: "🙏", text: "Pray with him", reply: "Jesus, stay close to him tonight. He smiles, and he says Amen.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], page: "You prayed with the sick.", to: "surprise1" },
    ],
  }, sea: {
    place: "india-shore", marks: THOMAS, shot: "shoreside", shots: { shoreside: { pos: [0.9, 1.9, 3.2], look: [1.3, 0.8, -2.6] } }, age: "32 years old", cast: { you: grown(L, { mark: "thomas" }), ...CROWD([["i1", "woman", 1, "#e0902e"], ["i2", "man", 1, "#f4efe2"], ["i3", "boy", 0, "#5aa64e"]]) }, cues: [{ at: "nobody", x0: "wave", x2: "wave" }, { at: "What", you: "think" }],
    say: "The ship lands! It's hot, and it's beautiful, and nobody here speaks your language. What do you do first?",
    choices: [
      { icon: "🗣️", text: "Learn their words", reply: "You try to say good morning. Oops! You said good potato. Everybody laughs, and now you have friends.", cues: [{ at: 0, you: "wave" }, { at: "Everybody", x0: "wave", x2: "wave" }], page: "You crossed the sea, and you said good potato.", to: "surprise1" },
      { icon: "🏫", text: "Start a school", reply: "On the first day, three children come. By spring it's a hundred, and one goat.", cues: [{ at: 0, x2: "wave", you: "hold-wide" }], page: "You crossed the sea, and you started a school.", to: "surprise1" },
      { icon: "💊", text: "Help the sick", reply: "You and the sisters start a little hospital. People walk for miles, and you help every one of them.", cues: [{ at: 0, x0: "wave", you: "hold-wide" }], page: "You crossed the sea, and you helped the sick.", to: "surprise1" },
    ],
  } })[L.sisterWork ?? "teach"],
  leadSisters: (L) => ({
    ...convent(L), age: "50 years old", cast: { you: grown(L, { mark: "me" }), a: fellow(L, L.otherFam, { mark: "chief" }), b: fellow(L, L.friendFam, { mark: "s3" }), c: fellow(L, 1, { mark: "s4" }) }, cues: [{ at: "they choose", a: "wave", b: "wave", c: "wave" }, { at: "What", you: "think" }],
    say: "The sisters vote, and they choose you to lead them! Now they call you Mother. What will you do?",
    choices: [
      { icon: "💛", text: "Take care of them all", reply: "You learn what makes each one smile. For Sister Rose, it's pickles.", cues: [{ at: 0, you: "wave", b: "wave" }], page: "You led the sisters, and you took care of each one.", to: "surprise2" },
      { icon: "🏠", text: "Start a new house far away", reply: "A new town, an empty house, and three brave sisters. By Christmas, it's full of children!", cues: [{ at: 0, you: "hold-wide", a: "wave" }], page: "You started a new house, far away.", to: "surprise2" },
      { icon: "🧽", text: "Wash the dishes", reply: "The one who leads washes the dishes? Yes! Jesus washed his friends' feet, so you don't mind one bit.", cues: [{ at: "Yes", you: "hold-wide", a: "wave", b: "wave", c: "wave" }], page: "You led the sisters, and you washed the dishes.", to: "surprise2" },
    ],
  }),
  manyYears: (L) => ({
    ...monastery(L), age: "50 years old", cast: { a: fellow(L, L.priestFam, { mark: "chief" }), you: grown(L, { mark: "me" }), b: fellow(L, L.otherFam, { mark: "m3" }), c: fellow(L, L.friendFam, { mark: "m4" }) }, cues: [{ at: "What", you: "think" }],
    say: `Many years go by. You've sung every psalm a thousand times, and ${{ bread: "your bread is famous", books: "your books are famous", garden: "your carrots are famous" }[L.monkWork ?? "bread"]}. What will you do now?`,
    choices: [
      { icon: "🔑", text: "Lead the monastery", reply: girl(L) ? "They vote, and they pick you! You're the abbess now, and they call you Mother. You still wash the dishes on Tuesdays." : "They vote, and they pick you! You're the abbot now. Abbot means father. You still wash the dishes on Tuesdays.", cues: [{ at: 0, a: "wave", b: "wave", c: "wave" }], page: `You became the ${Lead(L)}, and you still washed the dishes.`, to: "surprise2" },
      { icon: "🕯️", text: "Stay and pray", reply: "The world needs people who pray. Somewhere, somebody feels brave today, and doesn't know why. It's because of you!", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], page: "You prayed for the whole world, every day.", to: "surprise2" },
      { icon: "🌲", text: "Be alone with God", reply: "All alone? That's called a hermit. It's a rare road, and a very quiet one.", cues: [{ at: 0, you: "stand", a: "wave" }], to: "hermit" },
    ],
  }),

  // ═════════ hermit ═════════
  hermit: (L) => ({
    ...(L.vow ? monastery(L) : { ...GREEN, shot: "near" }), age: L.vow ? "52 years old" : "33 years old", cast: { ab: L.vow ? leader(L, { mark: "chief" }) : who("bishopday", L.priestFam, null, { mark: "chief" }), you: grown(L, { mark: "me" }) }, cues: [{ at: "says yes", ab: "wave" }, { at: "Where", you: "think" }],
    say: `A hermit lives alone with God, and prays for the whole world. ${!L.vow ? "You make your promises to the bishop, and he says yes." : east(L) ? `You've been a ${aMonk(L)} for many years, so your ${Lead(L)} says yes.` : `You make your promises to the bishop, and he says yes. So does your ${Lead(L)}.`} Where will your home be?`,
    choices: [
      { icon: "🌲", text: "In the forest", reply: "Tall trees, red mushrooms, and very big footprints. Hmm!", cues: [{ at: 0, ab: "wave" }], set: (l) => { l.hermit = "forest"; l.vow ??= "hermit"; }, to: "build" },
      { icon: "⛰️", text: "In a cave", reply: "Cool in the summer, warm in the winter, and nobody has to paint it.", cues: [{ at: 0, ab: "wave" }], set: (l) => { l.hermit = "cave"; l.vow ??= "hermit"; }, to: "build" },
      { icon: "🌵", text: "In the desert", reply: "Hot sand, a million stars, and it's so quiet that you can hear yourself blink.", cues: [{ at: 0, ab: "wave" }], set: (l) => { l.hermit = "desert"; l.vow ??= "hermit"; }, to: "build" },
    ],
  }),
  build: (L) => { const cave = L.hermit === "cave", page = `You built a home ${{ forest: "in the forest", cave: "in a cave", desert: "in the desert" }[L.hermit]}, and you lived there with God.`, G = (at) => ({ at, light: "home.garden" }), C = (at) => ({ at, light: "home.chapel" }), R = (at) => (cave ? { at, you: "wave" } : { at, light: "home.roof" }); return {
    place: HOME[L.hermit], opts: { build: true }, shot: "wide", age: L.vow === "hermit" ? "33 years old" : "52 years old", cast: { you: grown(L, { mark: "hermit" }) }, cues: [{ at: "What", you: "think" }],
    say: "Here you are! Birds, sky, and nobody else for miles. Time to make a home. What comes first?",
    choices: [
      { icon: "✝️", text: "A place to pray", reply: cave ? "God first! Then a garden, because you're hungry. And the roof? The cave already has one!" : "God first! Then a garden, because you're hungry. Then a roof, just before the rain.", cues: [{ ...C(0), you: "hold-wide" }, G("Then a garden"), cave ? R("The cave") : R("Then a roof")], page, to: "night" },
      { icon: "🏠", text: "A roof", reply: cave ? "Ha! The cave already has one. That was easy! Then a place to pray, and a garden." : "Bang, bang, ouch! There, a good roof. Then a place to pray, and a garden.", cues: [{ ...(cave ? { at: 0 } : R(0)), you: "hold-wide" }, C("Then a place"), G("and a garden")], page, to: "night" },
      { icon: "🥕", text: "A garden", reply: cave ? "Beans, carrots, and cabbages! Then a place to pray. And the roof? The cave already has one!" : "Beans, carrots, and cabbages! Then a place to pray, and a roof, just before the rain.", cues: [{ ...G(0), you: "hold-wide" }, C("Then a place"), cave ? R("The cave") : R("and a roof")], page, to: "night" },
    ],
  }; },
  night: (L) => { const [animal, page] = { forest: ["It's a bear, and he's hungry! You give him half your bread. Now he comes back every day.", "You shared your bread with a bear."], cave: ["It's only a raven! He wants your crumbs. Now he comes to breakfast every day.", "You had breakfast with a raven every day."], desert: ["It's only a lizard! He moves in with you, and he eats all the flies.", "A lizard moved in with you, and he ate the flies."] }[L.hermit], see = (at) => ({ at, light: "night.visit" }); return {
    place: HOME[L.hermit], opts: { night: true }, shot: "near", age: L.vow === "hermit" ? "34 years old" : "53 years old", props: { candle: { kit: "hand-candle", mark: "off", hidden: true } }, marks: { off: [0, 9, 0] }, cast: { you: grown(L, { mark: "hermit" }) }, cues: [{ at: "something", you: { head: "left" } }],
    say: "It's a dark, windy night. Whoosh! You're all alone. And then something moves in the dark! What do you do?",
    choices: [
      { icon: "🕯️", text: "Light a candle", reply: `There, now you can see. ${animal}`, cues: [{ at: 0, light: "night.lamp", show: "candle", holds: { candle: "you" }, you: "hold-one" }, see("now")], page, to: "visitors" },
      { icon: "🎵", text: "Sing a psalm", reply: `The Lord is my light! You sing it loud, and the wind gets softer. ${animal}`, cues: [{ at: 0, you: "hold-wide", light: "night.lamp" }, see("softer")], page, to: "visitors" },
      { icon: "👀", text: "Peek out", reply: `One eye, very, very slowly. ${animal}`, cues: [{ at: 0, you: "peek" }, { at: "slowly", light: "night.lamp" }, see("slowly"), { at: animal.split(" ").slice(0, 2).join(" "), you: "stand" }], page, to: "visitors" },
    ],
  }; },
  visitors: (L) => ({
    place: HOME[L.hermit], shot: "wide", age: "60 years old", cast: { you: grown(L, { mark: "hermit" }), ...CROWD([["g1", "woman", 6, "#c0485a"], ["g2", "beard", 2, "#3f6fb0"], ["g3", "boy", 0, "#f0b632"]]) }, cues: [{ at: 0, x2: "wave" }, { at: "will you", x0: "pray-standing" }, { at: "What", you: "think" }],
    say: "Knock, knock! People heard about you, and they walked for days to find you. They ask: will you pray for us? What do you do?",
    choices: [
      { icon: "🙏", text: "Pray with them", reply: "You pray for every one of them, and they go home happy. You remember all their names.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" }, x0: { pose: "pray-standing", head: "down" }, x1: { pose: "pray-standing", head: "down" }, x2: { pose: "pray-standing", head: "down" } }], page: "People walked for days to pray with you.", to: "old" },
      { icon: "📖", text: "Teach them", reply: "Love God, love everybody, and don't worry so much. They write it all down.", cues: [{ at: 0, you: "hold-wide" }], page: "People walked for days to learn from you.", to: "old" },
      { icon: "🏡", text: "Let them build homes by yours", reply: "One little house, two little houses, ten little houses! So much for being alone.", cues: [{ at: 0, x0: "wave", x1: "wave", x2: "wave" }], page: "Your friends built their homes next to yours.", to: "newMonastery" },
    ],
  }),
  newMonastery: (L) => ({
    ...({ forest: { place: "radonezh-forest", opts: { monks: true }, shot: "wide", marks: { me: [0.35, 0.2, -0.1], a: [1.65, 0.3, -0.6], b: [2.95, 0.15, -0.8], c: [-2.5, 0.35, 0.8] } }, cave: { ...GREEN, shot: "near", marks: { me: [0, 0.5, 0], a: [-1.3, 0.35, 0.5], b: [1.3, 0.35, -0.5], c: [-2.55, 0.3, 0.7] }, shots: { near: { pos: [-0.6, 1.65, 5.8], look: [-0.6, 1.2, -1.2] } } }, desert: { place: "desert-cells", shot: "wide", marks: { me: [0.0, 0.2, 0], a: [1.35, 0.25, -0.5], b: [-1.35, 0.3, 0.5], c: [2.65, 0.05, -0.8] } } })[L.hermit], age: "70 years old",
    cast: { you: grown(L, { mark: "me" }), a: fellow({ ...L, hermit: null }, L.otherFam, { mark: "a" }), b: fellow({ ...L, hermit: null }, L.friendFam, { mark: "b" }), c: fellow({ ...L, hermit: null }, L.priestFam, { mark: "c" }) }, cues: [{ at: "Now", a: "wave", b: "wave", c: "wave" }],
    say: `First there was only you, all alone. Now there are bells, and bread, and singing. It's a whole monastery! That happened to Saint ${{ forest: "Sergius", cave: "Benedict", desert: "Anthony" }[L.hermit]}, too.`, page: "Your little home became a whole monastery!", to: "old",
  }),

  // ═════════ consecrated virgin ═════════
  virgin: (L) => ({
    place: "prayer-corner-day", shot: "wide", age: "28 years old", marks: { me: [0.35, 0.1, -0.15] }, cast: { you: working(L, { mark: "me", pose: "pray-standing" }) }, start: { light: "window.dawn" }, cues: [{ at: "She lives", you: "stand" }, { at: "Is this", you: "think" }],
    say: "Some women give their whole hearts to Jesus, and they never marry. A consecrated virgin isn't a nun. She lives in her own home, and she keeps her job. Is this your road?",
    choices: [
      { icon: "💐", text: "Yes, I'm ready", reply: "You talk with the bishop many times, and you pray together. Then you pick the day!", cues: [{ at: 0, you: "hold-wide" }], set: (l) => { l.vow = "virgin"; }, to: "consecrated" },
      { icon: "🌱", text: "I need more time", reply: "Take all the time you need. God isn't in a hurry!", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], to: "give" },
    ],
  }),
  consecrated: (L) => ({
    place: east(L) ? "ordination-east" : "ordination-west", opts: { step: "none" }, shot: "all", shots: { all: { pos: [-0.1, 1.95, 4.72], look: [-0.1, 1.0, -1.1] } }, age: "30 years old", marks: { me: [-0.4, -0.1, 0.8], bish: [1.0, -0.1, -0.9], ma: [-1.7, -0.35, 0.8], pa: [-2.75, -0.5, 0.9], fr: [2.4, -0.4, -0.8] }, props: { ring: { kit: "wedding-ring", mark: "me", hidden: true } },
    cast: { you: who("bride", L.fam, "#fbf8f0", { mark: "me", pose: "pray-standing" }), b: who(east(L) ? "ebishop" : "bishop", L.priestFam, "#f4f1e8", { mark: "bish" }), ma: who("oldwoman", L.fam, "#a83a5a", { mark: "ma" }), pa: who("oldman", L.fam, "#3f6a5a", { mark: "pa" }), fr: who("woman", L.friendFam, "#f0b632", { mark: "fr" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: "The ring", show: "ring", holds: { ring: "you" }, you: "hold-one" }, { at: "all your life", ma: "wave", fr: "wave" }],
    say: "The church is full! The bishop prays over you, and he gives you a veil and a ring. The ring says that your heart belongs to Jesus, all your life.", page: "The bishop prayed over you, and you gave your whole heart to Jesus.", to: "tuesday",
  }),
  tuesday: (L) => ({
    place: "prayer-corner-day", shot: "wide", age: "31 years old", marks: { me: [0.35, 0.1, -0.15] }, cast: { you: working(L, { mark: "me" }) }, start: { light: "window.dawn" }, cues: [{ at: "What", you: "think" }],
    say: "It's a plain old Tuesday, and every minute of it belongs to Jesus. What comes first?",
    choices: [
      { icon: "🌅", text: "Morning prayer", reply: "You pray the Psalms, and the cat prays, too. Or maybe she's asleep. Saint Cecilia gave her heart to Jesus, just like you!", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], page: "Every morning, you prayed for everybody.", to: "surprise1" },
      { icon: "💼", text: "My job", reply: `You're ${jobOf(L).is}, and you do it with love. People ask why you're so happy, and you tell them!`, cues: [{ at: 0, you: "wave" }], page: `You were ${jobOf(L).is}, and you did it with love.`, to: "surprise1" },
      { icon: "⛪", text: "Help at church", reply: "You teach a class, you sweep the floor, and you visit the lady who is always alone. Now she isn't!", cues: [{ at: 0, you: "wave" }], page: "You helped at church, and nobody was lonely.", to: "surprise1" },
    ],
  }),
  goodWork: (L) => ({
    ...workplace(L), age: L.vow ? "50 years old" : "25 years old", cues: [{ at: "What", you: "think" }],
    say: L.vow ? "You've done your job for a long time, and you're very, very good at it! What will you do with it now?" : "You're good at your job! What will you do with it?",
    choices: [
      { icon: "🎁", text: "Teach somebody for free", reply: "You teach everything you know to a young person who can't pay. One day, they'll teach somebody, too.", cues: [{ at: 0, you: "wave" }], page: "You taught your job to somebody, for free.", to: L.vow ? "surprise2" : "ask" },
      { icon: "💰", text: "Give to the poor", reply: "Every payday, you leave some money in secret. Nobody knows who does it. God knows!", cues: [{ at: 0, you: "hold-out" }], page: "You gave to the poor, in secret.", to: L.vow ? "surprise2" : "ask" },
      { icon: "🙏", text: "Make it a prayer", reply: "Every morning you say: Lord, this is for you! Now even the boring parts are a prayer.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], page: "You made your work a prayer.", to: L.vow ? "surprise2" : "ask" },
    ],
  }),

  // ═════════ priest, bishop, cardinal, Pope ═════════
  study: (L) => ({
    place: "cloister-class", shot: "class", shots: CLOISTER, age: "27 years old", props: { board: { kit: "chalkboard", mark: "board", title: "Holy, Holy, Holy" } }, cast: { t: oldPriest(L, { mark: "host" }), you: who("man", L.fam, "#3a4a6a", { mark: "kid" }), a: who("man", L.otherFam, "#5a5a5a", { mark: "class-a" }), b: who("man", L.friendFam, "#4a5a4a", { mark: "class-b" }) }, cues: [{ at: 0, t: "point" }, { at: "Lord", you: "pray-standing" }],
    say: "You're at the seminary, a school for priests. You study, you help the poor, and you pray: Lord, is this for me?",
    choices: [
      { icon: "🙏", text: "Yes, I'll stay", reply: "Six years of study! You learn the Bible, how to preach, and how to stay awake after lunch.", cues: [{ at: 0, a: "wave", b: "wave" }], page: "You studied to be a priest.", set: (l) => { l.given = true; }, to: "newPriest" },
      { icon: "💍", text: "I'm called to marriage", reply: "Your teacher smiles. That's a holy road, too! Now you know, and he's happy for you.", cues: [{ at: 0, t: "wave" }], to: "met" },
      ...(east(L) ? [{ icon: "⛪", text: "Marry first, then be a priest", reply: "In your church, a married man can become a priest. But he has to marry first!", cues: [{ at: 0, t: "wave" }], set: (l) => { l.want = "priest"; }, to: "met" }] : []),
    ],
  }),
  newPriest: (L) => ({
    place: east(L) ? "ordination-east" : "ordination-west", marks: ORDAIN, shot: "hands", age: "32 years old", cast: { you: who("man", L.fam, "#f4f1e8", { mark: "ordinand", pose: "kneel", belt: "#e4dcc8" }), b: who(east(L) ? "ebishop" : "bishop", L.priestFam, "#f4f1e8", { mark: "bishop-o" }), dc: who("deacon", 0, null, { mark: "deacon-o", pose: "pray-standing" }), ma: who("oldwoman", L.fam, "#a83a5a", { mark: "kin-l", pose: "pray-standing" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: "Your mom", ma: "wave" }],
    say: "First you were made a deacon. Now the bishop lays his hands on your head, and he prays to the Holy Spirit. You are a priest! Your mom is crying happy tears.", page: "The bishop laid his hands on your head. You became a priest!", set: (l) => { l.ordained = "priest"; l.rank = "priest"; }, to: "whyMen",
  }),
  firstPlace: (L) => ({
    place: "church-green", props: CHURCHES, shot: "people", age: "33 years old", cast: { you: grown(L, { mark: "b3" }), ...CROWD([["b1", "oldwoman", 5, "#5a6a9a"], ["b5", "boy", 2, "#e8574a"]]) }, cues: [{ at: "Where", you: "think" }],
    say: "You're a new priest, and the bishop has two places that need you. Where will you go?",
    choices: [
      { icon: "🏘️", text: "To a little town", reply: "By the end of the week, you know everybody's name, and all their dogs.", cues: [{ at: 0, you: "wave", x0: "wave", x1: "wave" }], page: "You were the priest of a little town.", to: "busy" },
      { icon: "⛵", text: "Across the sea", to: "overSea" },
    ],
  }),
  overSea: (L) => ({
    place: "india-shore", marks: THOMAS, shot: "shoreside", shots: { shoreside: { pos: [0.9, 1.9, 3.2], look: [1.3, 0.8, -2.6] } }, age: "33 years old", cast: { you: grown(L, { mark: "thomas" }), ...CROWD([["i1", "woman", 1, "#e0902e"], ["i2", "man", 1, "#f4efe2"], ["i3", "boy", 0, "#5aa64e"]]) }, cues: [{ at: "Saint Thomas", you: "wave" }, { at: "Now", x0: "wave", x2: "wave" }],
    say: "You sail far away, to a place where Saint Thomas the Apostle once told people about Jesus. Now it's your turn. They teach you their words, and you make some very funny mistakes!", page: "You crossed the sea to tell people about Jesus.", to: "busy",
  }),
  busy: (L) => { const left = VISITS.filter((v) => !L.visits.includes(v[2])); return {
    place: "living-room", shot: "wide", age: "35 years old", cast: { you: grown(L, { mark: "mom-near" }) }, cues: [{ at: 0, you: left.length === 3 ? "think" : "stand" }],
    say: left.length === 3 ? "Ring, ring! Knock, knock! Everyone needs you today. Who's first?" : left.length === 2 ? "Ring, ring! There's more to do. Who's next?" : "One more, and then supper!",
    choices: left.map(([icon, text, to]) => ({ icon, text, set: (l) => { l.visits.push(to); }, to })),
  }; },
  visitSick: (L) => ({
    ...(east(L) ? { place: "anointing-east", marks: { "priest-g": [-1.02, 0.86, 1.05], sick: [0.1, 0.74, -0.15, 0.21] }, shot: "anointing", start: { light: "church.candles" }, cast: { you: inVestments(L, { mark: "priest-g", pose: "reach" }), m: who("sicklady", L.otherFam, "#5a4a7a", { mark: "sick", pose: "sit", sick: true }), k: who("woman", L.otherFam, "#2f6a8a", { mark: "kin-1", pose: "pray-standing" }) } }
      : { place: "anointing-room", marks: { "priest-by": [0.17, -1.26, -1.35] }, shot: "visit", cast: { you: grown(L, { mark: "priest-by", pose: "reach" }), m: who("sickman", L.otherFam, "#6a7a8a", { mark: "bed", sick: true }), k: who("woman", L.otherFam, "#2f6a8a", { mark: "far-side", pose: "pray-standing" }) } }), age: "35 years old",
    say: "Somebody is very sick. You bring the holy oil, and you pray: Lord, make this person strong! And you stay for a while, because nobody likes to be sick alone.", page: "You prayed with the sick, and you stayed.", to: done(L),
  }),
  visitSorry: (L) => ({
    ...(east(L) ? { place: "stole-confession", start: { light: "church.candles" } } : { place: "kneeling-confession", marks: CONFESSOR }), shot: "confession", age: "35 years old",
    cast: { you: grown(L, { mark: "confessor", ...(east(L) ? { pose: "reach" } : { pose: "sit" }) }), k: who("girl", L.otherFam, "#e8a83a", { mark: "penitent", pose: east(L) ? "pray-standing" : "kneel" }) }, cues: [...(east(L) ? [{ at: "and you", light: "stole.on" }] : []), { at: "She skips", k: "stand" }],
    say: "A girl tells God she's sorry, and you tell her: God forgives you! She skips all the way home. And you will never, ever tell anyone what she said.", page: "You told people that God forgives them.", to: done(L),
  }),
  visitClass: (L) => ({
    place: "classroom", shot: "class", shots: LESSON, age: "35 years old", props: { board: { kit: "chalkboard", mark: "board", title: "Jesus Loves You" } }, cast: { you: grown(L, { mark: "host" }), ...CROWD([["kid", "boy", 3, "#5aa64e"], ["class-a", "girl", 0, "#f0b632"], ["class-b", "boy", 4, "#e8574a"]]) }, cues: [{ at: "One boy", x0: "wave" }, { at: "You say", you: "hold-wide" }],
    say: "The children have a hundred questions. One boy asks: do you sleep in the church? You say: only during long meetings!", page: "You answered a hundred questions from the children.", to: done(L),
  }),
  myWork: (L) => ({
    place: "living-room", shot: "wide", age: "40 years old", cast: { you: grown(L, { mark: "mom-near" }) }, cues: [{ at: "What", you: "think" }],
    say: "A priest can have another job, too! The bishop asks: what would you like to do?",
    choices: [
      { icon: "🏥", text: "Hospital chaplain", to: "wards" },
      L.roll % 2 ? { icon: "🎓", text: "Teach future priests", to: "teachPriests" } : { icon: "🏫", text: "Run a school", to: "runSchool" },
      { icon: "🎖️", text: "Soldiers' chaplain", to: "camp" },
      { icon: "🏛️", text: "Run for mayor!", reply: "Ha! A priest can't be the mayor. He belongs to everybody! What else?", cues: [{ at: 0, you: "hold-wide" }], stay: true },
    ],
  }),
  wards: (L) => ({
    place: "sick-visit", shot: "wide", age: "41 years old", cast: { you: grown(L, { mark: "visit" }), m: who("sickman", L.otherFam, "#6a7a8a", { mark: "bed", sick: true }) }, cues: [{ at: "pray", you: "bless" }],
    say: "You work at the hospital now. You go from room to room, day and night. You listen, you tell a joke, and you pray. Nobody has to be alone!", page: "You were a priest and a hospital chaplain.", to: "priestSurprise",
  }),
  teachPriests: (L) => ({
    place: "cloister-class", shot: "class", shots: CLOISTER, age: "41 years old", props: { board: { kit: "chalkboard", mark: "board", title: "Holy, Holy, Holy" } }, cast: { you: grown(L, { mark: "host" }), a: who("man", 2, "#3a4a6a", { mark: "kid" }), b: who("man", 0, "#5a5a5a", { mark: "class-a" }) }, cues: [{ at: 0, you: "point" }],
    say: "You go back to the seminary, and now you're the teacher! Your students ask hard questions, and one of them falls asleep after lunch, just like you did.", page: "You were a priest, and you taught new priests.", to: "priestSurprise",
  }),
  runSchool: (L) => ({
    place: "classroom", shot: "class", shots: LESSON, age: "41 years old", props: { board: { kit: "chalkboard", mark: "board", title: "Good Morning!" }, globe: { kit: "globe", mark: "table" } }, cast: { you: grown(L, { mark: "host" }), ...CROWD([["kid", "girl", 1, "#e88aa8"], ["class-a", "boy", 5, "#3f8fd0"], ["class-b", "girl", 6, "#f0b632"]]) }, cues: [{ at: "You know", you: "wave" }],
    say: "You run the parish school! You know every child's name, you fix the squeaky door, and on Fridays you play goalie. They always win.", page: "You were a priest, and you ran a school.", to: "priestSurprise",
  }),
  camp: (L) => ({
    place: "soldier-camp", shot: "wide", age: "41 years old", cast: { you: grown(L, { mark: "fire-l" }), p1: troop(L, "man", 0, { mark: "pal-1", pose: "hands-back" }), p2: troop(L, "man", 4, { mark: "pal-2", pose: "pray-standing", cap: false }) }, cues: [{ at: "You pray", you: "bless" }],
    say: "You live with the soldiers, far from home. You don't carry a weapon. You pray with them, you listen, and you write to their moms.", page: "You were a priest, and you took care of soldiers.", to: "priestSurprise",
  }),
  priestSurprise: (L) => surpriseOf(L, 0)(L, "letter", "44 years old"),
  letter: (L) => ({
    place: "living-room", shot: "wide", age: "50 years old", cast: { you: grown(L, { mark: "mom-near" }) }, cues: [{ at: "It's from", you: "hold-one" }, { at: "You're", you: "think" }],
    say: "A letter! It's from the Pope! He asks you to be a bishop, and take care of a hundred churches. You're the one he picked!",
    choices: [
      { icon: "🙌", text: "Say yes", reply: "Yes! Your knees are shaking, but you say yes.", cues: [{ at: 0, you: "hold-wide" }], to: "bishop" },
      { icon: "🙏", text: "Pray about it first", reply: "You pray all night. In the morning your heart is quiet, and you say yes.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], to: "bishop" },
      { icon: "😨", text: "Say: I'm scared", reply: "So was Moses! And God went with him. God will go with you, too. So you say yes.", cues: [{ at: 0, you: { head: "down" } }, { at: "God will", you: { head: "ahead" } }], to: "bishop" },
    ],
  }),
  bishop: (L) => ({
    place: east(L) ? "ordination-east" : "ordination-west", marks: ORDAIN, shot: "hands", age: "51 years old", cast: { you: inVestments(L, { mark: "ordinand", pose: "kneel" }), b: who(east(L) ? "ebishop" : "bishop", L.priestFam, "#f4f1e8", { mark: "bishop-o" }), b2: who(east(L) ? "ebishopday" : "bishopday", L.otherFam, null, { mark: "deacon-o", pose: "pray-standing" }), k: who("girl", 1, "#e88aa8", { mark: "kin-l" }) }, ...(east(L) ? { start: { light: "church.candles" } } : {}), cues: [{ at: "Now", k: "wave" }],
    say: "Bishops lay their hands on your head, just like the apostles did long ago. Now you are a bishop! One bishop after another, all the way back to the apostles.", page: "You became a bishop.", set: (l) => { l.rank = "bishop"; }, to: "shepherd",
  }),
  shepherd: (L) => ({
    place: "mercy-street", marks: MERCY, shot: "wide", age: "53 years old", cast: { you: grown(L, { mark: "giver" }), m: who("oldman", L.otherFam, "#8a7a5e", { mark: "man" }), n: who("nun", 4, null, { mark: "server" }) }, cues: [{ at: "What", you: "think" }],
    say: "A bishop is a shepherd, and you have so many sheep! What do you take care of first?",
    choices: [
      { icon: "🍲", text: "The hungry", reply: "You put on an apron and stir the soup yourself. You're a bishop, and you're good at soup!", cues: [{ at: 0, camera: "give", holds: { soup: "you" }, you: "hold-low" }], page: "You were a bishop, and you served the soup.", to: "bishopSurprise" },
      { icon: "🚗", text: "Every church, one by one", reply: "A hundred churches, and every single one gives you cake.", cues: [{ at: 0, you: "wave", m: "wave" }], page: "You visited a hundred churches.", to: "bishopSurprise" },
      { icon: "🏫", text: "The schools", reply: "The children teach you a dance, and you do it. Everyone will remember that forever!", cues: [{ at: 0, you: "hold-wide", n: "wave" }], page: "You were a bishop, and you danced with the children.", to: "bishopSurprise" },
    ],
  }),
  bishopSurprise: (L) => surpriseOf(L, 1)(L, L.roll % 2 ? "cardinal" : "old", "58 years old"),
  cardinal: (L) => ({
    place: "rome-square", shot: "wide", age: "64 years old", cast: { p: who("pope", L.priestFam, null, { mark: "pope", hair: "#d8d8d8" }), you: who(east(L) ? "ebishopday" : "cardinal", L.fam, null, { mark: "w1", hair: "#9a948a" }), ...CROWD([["e1", "cardinal", 0, null], ["w2", "cardinal", 3, null], ["e2", "ebishopday", 2, null], ["e3", "bishopday", 5, null]]) }, cues: [{ at: 0, p: "wave" }],
    say: "The Pope calls you to Rome! He makes you a cardinal, to help him care for the whole Church. What will you do?",
    choices: [
      { icon: "🌍", text: "Go and help him", reply: "He asks you a lot of questions, and you always tell him the truth. That's a good helper!", cues: [{ at: 0, p: { head: "right" }, you: { head: "left" } }], page: "You became a cardinal, and you helped the Pope.", set: (l) => { l.rank = "cardinal"; }, to: "vote" },
      { icon: "🍲", text: "Stay close to the poor", reply: "The Pope is so glad. That's what he wanted most! And he still calls you for advice.", cues: [{ at: 0, p: "wave", you: "wave" }], page: "You became a cardinal, and you stayed close to the poor.", set: (l) => { l.rank = "cardinal"; }, to: "vote" },
    ],
  }),
  vote: (L) => ({
    place: "ordination-west", opts: { step: "none" }, shot: "three", age: "70 years old", marks: { v0: [-1.15, -0.3, 0.25], v1: [0.05, -0.1, 0], v2: [1.3, -0.3, -0.25] }, cast: { a: who("cardinal", 0, null, { mark: "v0", pose: "pray-standing" }), you: grown(L, { mark: "v1", pose: "pray-standing", hair: "#c8c4bc" }), c: who("cardinal", 3, null, { mark: "v2", pose: "pray-standing" }) }, cues: [{ at: "They", a: { head: "down" }, c: { head: "down" } }],
    say: "The Pope has died, and gone home to God. The cardinals lock the doors. They pray, and they vote for a new Pope. Look, white smoke! Who is it?", to: L.roll % 20 === 1 ? "pope" : "newPope",
  }),
  newPope: (L) => ({
    place: "rome-square", shot: "wide", age: "70 years old", cast: { p: who("pope", L.otherFam, null, { mark: "pope", hair: "#9a948a" }), you: grown(L, { mark: "w1", hair: "#c8c4bc" }), ...CROWD([["e1", "cardinal", 0, null], ["w2", "cardinal", 3, null], ["e2", "ebishopday", 2, null], ["e3", "bishopday", 5, null]]) }, cues: [{ at: 0, p: "wave" }],
    say: "It's your friend! He looks very surprised. The whole square is cheering! What do you do?",
    choices: [
      { icon: "🎉", text: "Cheer the loudest", reply: "Hooray! You cheer so loud that you lose your hat.", cues: [{ at: 0, you: "hold-wide", x0: "wave", x1: "wave" }], page: "You helped choose a Pope, and you cheered the loudest.", to: "old" },
      { icon: "🤝", text: "Promise to help him", reply: "You whisper: I'll pray for you every day. And you do.", cues: [{ at: 0, you: "pray-standing", p: { head: "right" } }], page: "You helped choose a Pope, and you prayed for him every day.", to: "old" },
    ],
  }),
  pope: (L) => ({
    place: "ordination-west", opts: { step: "none" }, shot: "three", age: "70 years old", marks: { v0: [-1.15, -0.3, 0.25], v1: [0.05, -0.1, 0], v2: [1.3, -0.3, -0.25] }, cast: { a: who("cardinal", 0, null, { mark: "v0" }), you: grown(L, { mark: "v1", hair: "#c8c4bc" }), c: who("cardinal", 3, null, { mark: "v2" }) }, cues: [{ at: 0, a: { head: "right" }, c: { head: "left" } }, { at: "Will", you: "think" }],
    say: "Everyone turns and looks at... you! They voted for you to be the Pope! Will you say yes?",
    choices: [
      { icon: "🙏", text: "Yes, with God's help", reply: "Your voice is very small, but God hears it.", cues: [{ at: 0, you: "pray-standing" }], set: (l) => { l.rank = "pope"; }, to: "popeName" },
      { icon: "🙇", text: "No, please choose another", reply: "They understand. They pray, and they vote again.", cues: [{ at: 0, you: { head: "down" } }], page: "The cardinals chose you to be Pope, and you said: please, choose another.", to: "newPope" },
    ],
  }),
  popeName: (L) => ({
    place: "rome-square", shot: "wide", age: "70 years old", cast: { you: who("pope", L.fam, null, { mark: "pope", hair: "#c8c4bc" }), ...CROWD([["w1", "cardinal", 6, null], ["e1", "cardinal", 0, null], ["w2", "cardinal", 3, null], ["e2", "ebishopday", 2, null], ["e3", "bishopday", 5, null]]) }, cues: [{ at: 0, you: "wave" }],
    say: "You're the Pope! You wave to the whole world, and the whole world waves back. A Pope picks a new name. What's yours?",
    choices: ["John", "Gregory", "Benedict"].map((name) => ({ icon: { John: "🦅", Gregory: "🎵", Benedict: "📖" }[name], text: name, reply: `Pope ${name}! You go home and call your sister. She says: don't forget to eat.`, cues: [{ at: 0, x0: "wave", x1: "wave" }], page: `You were the Pope! They called you Pope ${name}.`, set: (l) => { l.popeName = name; }, to: "old" })),
  }),

  // ═════════ the end, which is a beginning ═════════
  old: (L) => ({
    ...(L.hermit ? { place: HOME[L.hermit], shot: "near" } : monastic(L) ? monastery(L) : habited(L) ? convent(L) : { place: "living-room", marks: { ...SOFA, play: [-1.72, -0.4, 1.1] }, shot: "wide" }), age: "80 years old", cast: { you: old(L, L.hermit ? { mark: "hermit" } : habited(L) ? { mark: "me" } : { mark: "seat-l", pose: "sit" }), ...(L.hermit ? { g1: who("boy", 4, "#5aa64e", { mark: "g1" }) } : monastic(L) ? { g1: fellow(L, L.otherFam, { mark: "chief" }) } : habited(L) ? { g1: who("girl", 1, "#e88aa8", { mark: "chief" }), g2: who("boy", 4, "#5aa64e", { mark: "s3" }) } : L.given || L.vow || L.single ? { g1: who("girl", 1, "#e88aa8", { mark: "leo" }), g2: who("boy", 4, "#5aa64e", { mark: "play" }) } : L.married ? { love: oldLove(L, { mark: "seat-r", pose: "sit" }), g1: who(L.kidSex[1], kidLook(L, 0), "#e88aa8", { mark: "leo" }), g2: who(L.kidSex[0], kidLook(L, 1), "#5aa64e", { mark: "play" }) } : {}) }, cues: [{ at: "you look", you: { head: "left" } }],
    say: `You're old now, ${habited(L) && girl(L) ? "and you walk slowly" : "and your hair is white"}. ${L.married && kidsOf(L).length > 2 ? `Your ${children(L)} have children of their own! ` : ""}You open your picture book, and you look back at your whole life.`, book: true,
    choices: [{ icon: "📖", text: "Open the book", book: true, to: "heaven" }],
  }),
  heaven: (L) => ({
    place: "heaven-garden", shot: "home", shots: { home: { pos: [0.1, 1.95, 4.5], look: [0, 1.1, -1.9] } }, marks: { lord: [0, -1.5, 0, 0.26], me: [-1.42, -0.9, 0.3], dear: [1.42, -0.95, -0.3], l2: [-2.68, -0.95, 0.35], r2: [2.62, -1.05, -0.35], l3: [-3.92, -0.92, 0.4] }, age: "Home", cast: { j: who("jesus", 2, null, { mark: "lord", size: 1.12, look: { hair: "#3a2414", eyes: "#2a1a10", skin: "#c89060" } }), you: grown(L, { mark: "me", halo: "add", belt: "#e8d8b0", shoes: "#6a4a30" }), ...(L.married ? { love: love(L, { mark: "dear", halo: "add" }) } : {}), gm: who("woman", L.fam, "#5a6a9a", { mark: "l2", halo: "add" }), gp: who("man", L.fam, "#6a7a5a", { mark: "r2", halo: "add" }), pal: who(L.friendSex === "boy" ? "man" : "woman", L.friendFam, "#f0b632", { mark: "l3", halo: "add" }) },
    start: { light: "garden.glory" }, cues: [{ at: "Look", gm: "wave", gp: "wave", pal: "wave", ...(L.married ? { love: "wave" } : {}) }],
    say: "Every road was meant to lead here: home to God. Look who's waiting for you! Well done, good and faithful servant.", to: "yours",
  }),
  /** His note (Dec 26): it's only a game, for fun and learning; real choices are made with God, your family and your priest. */
  yours: (L) => ({
    place: "life-road", age: "You, today", opts: { church: L.rite }, cast: { you: me(L, { mark: "start", size: 2.1 }) }, cues: [{ at: 0, you: { walk: "middle", speed: 2.4 } }, { at: "Your real", you: "wave" }, { at: "ask God", you: "pray-standing" }], end: true,
    say: "That was a game, just for fun and for learning. Your real life is still ahead of you! When you have a big choice to make, always ask God first. Then ask your family and your priest to help you.",
    choices: [
      { icon: "🔁", text: "Start another life", again: true },
      L.vow ? { icon: "🎬", ...({ hermit: { text: "Watch: Saint Anthony", link: "./#/lesson/history-desert-fathers-3d" }, monk: { text: "Watch: Saint Benedict", link: "./#/lesson/history-benedict-3d" }, nun: { text: "Watch: Saint Clare", link: "./#/lesson/saint-clare-of-assisi" }, virgin: { text: "Watch: Saint Cecilia", link: "./#/lesson/saint-cecilia-of-rome" }, sister: { text: "Watch: Saint Elizabeth", link: "./#/lesson/saint-elizabeth-of-hungary" } })[L.hermit ? "hermit" : L.vow === "missionary" ? "sister" : L.vow] } : L.given ? { icon: "🎬", text: "Watch: bishops and priests", link: "./#/lesson/what-is-holy-orders-3d" } : L.single ? { icon: "🎬", text: "Watch: the works of mercy", link: "./#/lesson/what-are-the-works-of-mercy" } : { icon: "🎬", text: "Watch the marriage lesson", link: "./#/lesson/what-is-marriage-3d" },
      { icon: "🎮", text: "More games", link: "/games/" },
    ],
  }),
};

// ───────── the jobs: each one is a place, and a small thing to do first ─────────
const workScene = (L, o) => ({ age: "22 years old", ...o, choices: o.choices.map(([icon, text, reply, cues, page]) => ({ icon, text, reply, cues, page, to: "listen" })) });
const JOBS = {
  teacher: (L) => workScene(L, {
    place: "classroom", shot: "class", shots: LESSON, props: { board: { kit: "chalkboard", mark: "board", title: "Good Morning!" }, globe: { kit: "globe", mark: "table" } }, cast: { you: working(L, { mark: "host" }), ...CROWD([["kid", "boy", 3, "#5aa64e"], ["class-a", "girl", 0, "#f0b632"], ["class-b", "boy", 4, "#e8574a"]]) }, cues: [{ at: "Your", x0: "wave" }],
    say: "You're a teacher now! Your class can't wait to start. What do you teach first?",
    choices: [["🔤", "How to read", "A, B, C! By spring, they're all reading by themselves. You're so proud you could pop.", [{ at: 0, you: "point" }], "You taught children to read."], ["🔢", "How to count", "One, two, three! You count pencils, shoes, and one very surprised frog.", [{ at: 0, you: "point" }], "You were a teacher, and you counted a frog."], ["💛", "How to be kind", "Kind words, kind hands. That's the lesson they remember all their lives.", [{ at: 0, you: "hold-wide", x1: "wave" }], "You taught children to be kind."]],
  }),
  doctor: (L) => sickroom(L, "doctor"), nurse: (L) => sickroom(L, "nurse"),
  music: (L) => workScene(L, east(L) ? {
    place: "ordination-east", opts: { step: "none" }, shot: "wide", marks: { me: [0.15, -0.2, 0], c1: [-1.0, 0.0, 0.2], c2: [1.42, -0.1, -0.2] }, shots: { wide: { pos: [0, 1.65, 3.4], look: [0.1, 1.05, -1.2] } }, cast: { you: working(L, { mark: "me", pose: "hold-wide" }), ...CROWD([["c1", "girl", 3, "#e88aa8"], ["c2", "man", 5, "#6a4a3a"]]) }, start: { light: "church.candles" },
    say: "You're the cantor at your church! Everyone follows your voice. What do you sing first?", choices: musicChoices(L),
  } : {
    place: "choir-church", marks: { c1: [-0.3, 0.15, -0.1], c2: [0.78, 0.1, -0.15], c3: [1.78, 0.05, -0.25] }, shot: "organ", props: { organ: { kit: "choir-organ", mark: "organ" } }, cast: { you: working(L, { mark: "organist", pose: "hold-out" }), ...CROWD([["c1", "girl", 3, "#e88aa8"], ["c2", "man", 5, "#6a4a3a"], ["c3", "boy", 0, "#5aa64e"]]) }, start: { light: "choir.notes" },
    say: "You play the organ at your church! Everyone follows your music. What do you play first?", choices: musicChoices(L),
  }),
  carpenter: (L) => workScene(L, {
    place: "carpenter-shop", shot: "wide", cast: { you: working(L, { mark: "maker" }), m: who("beard", L.otherFam, "#7a5a3a", { mark: "master", pose: "arms-crossed" }) },
    say: "You're a carpenter now, just like Saint Joseph! What do you make first?",
    choices: [["🪑", "A table for a big family", "Twelve people fit around it, and it doesn't wobble even a little.", [{ at: 0, camera: "bench", you: "hold-out" }], "You were a carpenter, like Saint Joseph."], ["👶", "A cradle for a baby", "Rock, rock, rock. You cut a little heart in the wood, just because.", [{ at: 0, you: "hold-out" }], "You made a cradle with a heart in it."], ["✝️", "A cross for the church", "You sand it smooth, and you pray while you work. Now your work is a prayer.", [{ at: 0, camera: "bench", you: { pose: "hold-out", head: "down" } }], "You made a cross for the church."]],
  }),
  baker: (L) => workScene(L, {
    place: "clean-kitchen", marks: { bro: [1.8, 0.14, -0.35], "sis-k": [2.74, 0.25, -0.75] }, shot: "wide", cast: { you: working(L, { mark: "mom-k", pose: "hold-out" }), b: who("boy", L.otherFam, "#e8574a", { mark: "bro" }), c: who("girl", L.otherFam, "#5a8ad0", { mark: "sis-k" }) },
    say: "You're a baker now! You get up before the sun, and the whole street smells wonderful. What do you bake first?",
    choices: [["🍞", "Bread for everyone", "Crunchy outside, soft inside. You give the last loaves to people who have none.", [{ at: 0, you: "wave" }], "You baked bread, and gave some away."], ["🎂", "A birthday cake", "Three layers tall! You only taste the frosting four times.", [{ at: 0, b: "wave", c: "wave" }], "You baked the best birthday cakes."], ["🍪", "Cookies for the neighbors", "Knock, knock! Cookies! Now you know everybody on your street.", [{ at: 0, camera: "table", b: "wave" }], "You baked cookies for all your neighbors."]],
  }),
  farmer: (L) => workScene(L, {
    place: "radonezh-field", shot: "near", cast: { you: working(L, { mark: "boy" }), m: who("oldman", L.otherFam, "#7a6a4a", { mark: "elder" }) },
    say: "You're a farmer now! Up early, muddy boots, and a big, big sky. What do you grow first?",
    choices: [["🌾", "Wheat for bread", "It grows tall and gold. Some of it even becomes the bread for Holy Communion!", [{ at: 0, you: "hold-wide" }], "You grew wheat for bread."], ["🍎", "Apples", "Red ones, green ones, and one with a very happy worm.", [{ at: 0, you: "wave" }], "You grew apples."], ["🎃", "A giant pumpkin", "It's as big as a cow! It takes six friends to carry it.", [{ at: 0, m: "wave" }], "You grew a pumpkin as big as a cow."]],
  }),
};
/** Where you work, for the scenes after the first day: the same place, the same people. */
const workplace = (L) => { const { place, opts, shot, shots, marks, props, cast, start } = serving(L) ? { ...post(L), cast: { you: working(L, { mark: "me", cap: true }), ...mates(L) } } : (JOBS[L.job] ?? JOBS.teacher)(L); return Object.fromEntries(Object.entries({ place, opts, shot, shots, marks, props, cast, start }).filter(([, v]) => v)); };
const musicChoices = () => [["🎵", "Something joyful", "Even the grandpas tap their toes!", [{ at: 0, x0: "wave" }], "You filled your church with music."], ["🕊️", "Something quiet", "The whole church goes still. You can almost hear people praying.", [{ at: 0, you: { head: "down" } }], "Your music helped people pray."], ["🌹", "A song for the Mother of Jesus", "Everyone knows it by heart. Even the babies hum.", [{ at: 0, x1: "wave" }], "You sang for the Mother of Jesus."]];
const sickroom = (L, job) => workScene(L, {
  place: "sick-visit", shot: "wide", cast: { you: working(L, { mark: "visit" }), m: who("sickman", L.otherFam, "#6a7a8a", { mark: "bed", sick: true }) }, cues: [{ at: "What", you: "think" }],
  say: `You're a ${job} now! This grandpa has a terrible cough. What do you do first?`,
  choices: [["❤️", "Listen to his heart", "Thump, thump, thump. It's a good, strong heart!", [{ at: 0, camera: "bedside", you: "reach" }], `You were a ${job}, and you listened.`], ["💊", "Give him medicine", "Yuck, he says. Then: hey, I feel better!", [{ at: 0, camera: "bedside", you: "hold-out" }], `You were a ${job}, and you helped people get well.`], ["😄", "Make him laugh", "He laughs, and coughs, and laughs again. Laughing helps people get well, too.", [{ at: 0, you: "hold-wide" }], `You were a ${job}, and you made sick people laugh.`]],
});

// years later (married or single): stay in the military, or come home
const staying = (L, to) => ({
  ...post(L), age: years(L, 36), cast: { you: working(L, { mark: "me", cap: true }), ch: troop(L, "man", L.priestFam, { mark: "chief", pin: "#ffd23c", hair: "#c8c4bc" }), ...mates(L) }, cues: [{ at: "Will", you: "think" }],
  say: `You've been ${branch(L).is} for many years. Will you stay, or come home?`,
  choices: [
    { icon: "🎖️", text: "Stay and lead", reply: `Now you're ${rankOf(L, true)}! A soldier once told Jesus: Lord, I am not worthy. ${east(L) ? "We pray like him before Holy Communion." : "We say his words at every Mass."}`, cues: [{ at: 0, ch: "wave", p1: "wave", p2: "wave" }, { at: "A soldier", you: { pose: "pray-standing", head: "down" } }], page: `You stayed, and you became ${rankOf(L, true)}.`, set: (l) => { l.mil = 2; }, to },
    { icon: "🏠", text: "Come home", reply: "You shake every hand, and everybody waves. Thank you! Welcome home!", cues: [{ at: 0, you: "wave", ch: "wave", p1: "wave", p2: "wave" }], set: (l) => { l.job = homeJob(l); l.veteran = true; }, to: "veterans" },
  ],
});

// ───────── surprises: any life gets two ─────────
const surprise = (o, to) => ({ ...o, surprise: true, choices: o.choices.map((c) => ({ ...c, to })) });
/** A priest has no family to move house with, and at Easter he blesses the baskets himself. Nor do monks, nuns and sisters: nobody calls them to a new job. */
const surpriseOf = (L, i) => { const s = L.surprises[i]; if (L.vow) return SURPRISES[s === "call" ? (L.surprises.includes("river") ? "hungry" : "river") : s]; return !L.given ? SURPRISES[s] : s === "call" ? SURPRISES[L.surprises.includes("river") ? "hungry" : "river"] : s === "easter" ? SURPRISES.blessing : SURPRISES[s]; };
const SURPRISES = {
  hungry: (L, to, age) => surprise({
    place: "mercy-street", shot: "wide", age, marks: { ...MERCY, coat: [0, 9, 0] }, cast: { you: grown(L, { mark: "giver" }), m: who("oldman", L.otherFam, "#8a7a5e", { mark: "man", eyes: "sad" }), love: beside(L, { mark: "server" }) }, props: { coat2: { kit: "coat-in-hand", mark: "coat", hidden: true } },
    say: `Surprise! It's snowing, and somebody is cold and hungry, right ${habited(L) ? "outside your door" : "on your street"}. What do you do?`,
    choices: [{ icon: "🍲", text: "Give him soup", reply: "Two bowls! And he tells you the funniest story you ever heard.", cues: [{ at: 0, camera: "give", holds: { soup: "you" }, you: "hold-low", m: { eyes: "normal" } }], page: "You shared your soup with a stranger." }, { icon: "🧥", text: "Give him your coat", reply: "It fits him perfectly! You run home fast. Brrr!", cues: [{ at: 0, camera: "give", show: "coat2", holds: { coat2: "you" }, you: HOLD(L), m: { eyes: "normal" } }], page: "You gave away your warm coat." }, { icon: "🛏️", text: "Give him a bed", reply: "He sleeps warm tonight, in your house. Jesus said: I was a stranger, and you welcomed me.", cues: [{ at: 0, you: "wave", m: { eyes: "normal" } }], page: "You gave a stranger a warm bed." }],
  }, to),
  friend: (L, to, age) => surprise({
    ...(L.friendSex === "boy" ? { place: "sick-visit", marks: { visit: [0.42, -0.72, -0.75] }, cast: { you: grown(L, { mark: "visit" }), m: who("lying", L.friendFam, "#f0b632", { mark: "bed", eyes: "normal", shoes: "#f0b632", sick: true }) } }
      : { place: "living-room", marks: { ...SOFA, "leo-near": [0.95, -0.6, -0.85] }, cast: { you: grown(L, { mark: "leo-near" }), m: who("woman", L.friendFam, "#f0b632", { mark: "seat-r", pose: "sit", eyes: "sad", sick: true }) } }), shot: "wide", age,
    say: "Surprise! A phone call. Your friend from school, the one who stood all alone, is very sick. You go right away. What do you do?",
    choices: [{ icon: "🤝", text: "Sit and listen", reply: "You sit there until dark. Your friend says: you were kind to me the very first day, too.", cues: [{ at: 0, camera: L.friendSex === "boy" ? "bedside" : "sofa", you: "stand" }], page: "You sat with your sick friend." }, { icon: "🌷", text: "Bring flowers", reply: "Yellow ones! The whole room looks happier, and so does your friend.", cues: [{ at: 0, holds: { [L.friendSex === "boy" ? "flowers" : "bouquet"]: "you" }, you: cleric(L) ? HOLD(L) : "hold-one", m: { eyes: "normal" } }], page: "You brought your friend flowers." }, { icon: "🙏", text: "Pray together", reply: "Lord, stay close to my friend. And he does.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" } }], page: "You prayed with your sick friend." }],
  }, to),
  /** His note (Dec 26): soup and a prayer don't stop a river. The prayer comes first, then three things that do help; the soup is up on the hill. */
  river: (L, to, age) => surprise({
    place: "river-flood", opts: { church: L.rite }, shot: "wide", age, props: { bag: { kit: "sandbag", mark: "off", hidden: true }, bag2: { kit: "sandbag", mark: "off", hidden: true } }, marks: { off: [0, 9, 0] },
    cast: { you: grown(L, { mark: "me" }), n: who("woman", L.otherFam, "#4a6aa8", { mark: "n", eyes: "sad" }), a: who("boy", L.otherFam, "#f0b632", { mark: "k1", eyes: "sad" }), b: who("girl", L.otherFam, "#e88aa8", { mark: "k2", eyes: "sad" }), h: who("beard", L.friendFam, "#8a4a3a", { mark: "wall-2", hidden: true, instant: true, pose: "hold-out" }),
      ...Object.fromEntries([["you2", "up-1", (m) => grown(L, m)], ["n2", "up-3", (m) => who("woman", L.otherFam, "#4a6aa8", m)], ["a2", "up-2", (m) => who("boy", L.otherFam, "#f0b632", m)], ["b2", "up-4", (m) => who("girl", L.otherFam, "#e88aa8", m)]].map(([k, mark, f]) => [k, f({ mark, hidden: true, instant: true })])) },
    start: { light: "river.rise" }, cues: [{ at: "You pray", you: { pose: "pray-standing", head: "down" } }, { at: "What", you: "think" }],
    say: "Surprise! A big storm, and the river is rising fast! You pray: Lord, help us! Then you get to work. What do you do?",
    choices: [
      { icon: "🧱", text: "Build a wall of sandbags", reply: "Bag after bag after bag! The whole street helps. The water comes up, and up, and it stops at your wall. Hooray!", cues: [{ at: 0, show: ["bag2", "h"], holds: { bag2: "h" }, you: HOLD(L), light: "river.wall" }, { at: 0, after: 0.7, show: "bag", holds: { bag: "you" } }, { at: "The water", camera: "river" }, { at: "Hooray", camera: "wide", hide: ["bag", "bag2"], you: "hold-wide", h: "wave", n: { pose: "wave", eyes: "normal" }, a: { pose: "wave", eyes: "normal" }, b: { eyes: "normal" } }], page: "The river rose, and you built a wall of sandbags." },
      { icon: "⛪", text: "Take everyone up the hill", reply: "Everybody up to the church! You hold the little ones by the hand. It's dry up there, and there's hot soup for everybody.", cues: [{ at: 0, b: { walk: "foot" }, a: { walk: "foot-2" }, you: { walk: "foot-3" } }, { at: "You hold", camera: "hill", show: ["you2", "n2", "a2", "b2"], hide: ["you", "n", "a", "b"] }, { at: "hot soup", a2: "wave", n2: "wave", you2: "hold-wide" }], page: "The river rose, and you led everyone up to the church." },
      { icon: "🔔", text: "Ring the bell for help", reply: L.helper === "bells" ? "Ding, dong! You learned that when you were twelve! Neighbors come running, and a big boat comes, too. Everybody is safe." : "Ding, dong! Neighbors come running, and a big boat comes, too. Everybody is safe.", cues: [{ at: 0, bells: true, you: "wave", light: "river.boat", show: "h", h: { walk: "in-2", pose: "stand" } }, { at: "Everybody", you: "hold-wide", h: "wave", n: { pose: "wave", eyes: "normal" }, a: { eyes: "normal" }, b: { eyes: "normal" } }], page: "You rang the bell, and everyone was safe." },
    ],
  }, to),
  easter: (L, to, age) => surprise({
    place: "easter-village", marks: { k5: [-0.97, -1.0, 0.35], k2: [-2.24, -0.95, 0.6], k3: [2.13, 0.45, -1], "priest-k": [0.48, -0.91, 0, 0.3] }, shot: "wide", age, props: EASTER_CHURCH(L), cast: { pr: who(east(L) ? "esprinkler" : "sprinkler", L.priestFam, "#f4f1e8", { mark: "priest-k" }), you: grown(L, { mark: "k2" }), k1: L.married ? kid(L, 0, { mark: "k1" }) : who("boy", 3, "#f0b632", { mark: "k1" }), love: beside(L, { mark: "k4" }), k3: L.married && kidsOf(L).length > 1 ? kid(L, 1, { mark: "k3" }) : who("girl", 4, "#e88aa8", { mark: "k3" }), gm: who("oldwoman", 5, "#5a4a7a", { mark: "k5" }) }, start: { light: "baskets.water" },
    say: "Surprise! It's Easter! Christ is risen! What do you put in your basket to be blessed?",
    choices: [{ icon: "🥚", text: "Red eggs", reply: "Crack! You tap eggs with everybody, and yours wins!", cues: [{ at: 0, camera: "basket", light: "baskets.egg" }], page: "Christ is risen! Your red egg won." }, { icon: "🍞", text: "Sweet Easter bread", reply: "It's as tall as a hat, and it's gone in five minutes.", cues: [{ at: 0, camera: "basket" }], page: "Christ is risen! You baked Easter bread." }, { icon: "🧈", text: "A lamb made of butter", reply: "It has little pepper eyes, and nobody wants to be the first to cut it.", cues: [{ at: 0, k1: "wave", k3: "wave" }], page: "Christ is risen! You made a butter lamb." }],
  }, to),
  blessing: (L, to, age) => surprise({
    place: "easter-village", marks: { k5: [-0.97, -1.0, 0.35], k2: [-2.24, -0.95, 0.6], k3: [2.13, 0.45, -1], "priest-k": [0.48, -0.91, 0, 0.3] }, shot: "wide", age, props: EASTER_CHURCH(L), cast: { you: who(east(L) ? "esprinkler" : "sprinkler", L.fam, "#f4f1e8", { mark: "priest-k" }), k1: who("boy", 3, "#f0b632", { mark: "k1" }), a: who("woman", 1, "#3f8a7a", { mark: "k2" }), k3: who("girl", 4, "#e88aa8", { mark: "k3" }), b: who("beard", 6, "#6a5a4a", { mark: "k4" }), gm: who("oldwoman", 5, "#5a4a7a", { mark: "k5" }) }, start: { light: "baskets.water" },
    say: "Surprise! It's Easter! Christ is risen! Everyone brings a basket for you to bless. What do you do?",
    choices: [{ icon: "💦", text: "Splash everybody!", reply: "Holy water everywhere! The children laugh, and so do the grandmas.", cues: [{ at: 0, k1: "wave", k3: "wave", gm: "wave" }], page: "Christ is risen! You blessed every basket, and splashed everybody." }, { icon: "🥚", text: "Tap a red egg", reply: "Crack! You tap eggs with a little boy, and he wins!", cues: [{ at: 0, camera: "basket", light: "baskets.egg" }], page: "Christ is risen! A little boy cracked your red egg." }, { icon: "🍞", text: "Taste the Easter bread", reply: "Just one bite from each basket. There are forty baskets. Oh, my!", cues: [{ at: 0, camera: "basket" }], page: "Christ is risen! You tasted forty kinds of bread." }],
  }, to),
  call: (L, to, age) => surprise({
    place: "living-room", shot: "wide", age, marks: { ...SOFA, me: [0.54, -0.45, 0.2] }, cast: { you: working(L, { mark: "me", pose: "think" }), love: beside(L, { mark: "mom" }), ...(L.married ? { k1: kid(L, 0, { mark: "seat-l", pose: "sit" }), ...second(L, { mark: "seat-r", pose: "sit" }) } : {}) },
    say: "Ring, ring! Surprise! It's a new job, a big one, in a city far away. What do you say?",
    choices: [{ icon: "📦", text: "Yes, let's go!", reply: "You pack everything, even the cat. New street, new church, new friends!", cues: [{ at: 0, ...(L.married ? { k1: "wave", ...(kidsOf(L).length > 1 ? { k2: "wave" } : {}) } : { love: "wave" }), you: "hold-wide" }], page: "You moved to a new city." }, { icon: "🙏", text: "Let's pray about it", reply: L.married ? "You all pray, and you all talk. Then you choose together. That's a family!" : "You pray, and you ask your friend what she thinks. Then you choose, and your heart is quiet.", cues: [{ at: 0, you: { pose: "pray-standing", head: "down" }, love: { pose: "pray-standing", head: "down" } }], page: "You prayed before you chose." }, { icon: "🏡", text: "No, we're staying here", reply: "Your friends are here, and so is your church. Some treasures aren't money.", cues: [{ at: 0, love: "wave", you: "stand" }], page: "You stayed near the people you love." }],
  }, to),
};

/** The scene a life is in now, its choices ready: `surprise` ones already decided. */
export function sceneOf(L) {
  const s = SCENES[L.at](L);
  return { id: L.at, choices: [], ...s };
}
/** What a choice (or a scene with no choices) does to the life. Returns the next scene's id. */
export function goOn(L, scene, choice = null) {
  scene.set?.(L); choice?.set?.(L);
  const page = choice?.page ?? scene.page;
  if (page && !choice?.stay) L.book.push({ at: L.at, page, c: choice ? scene.choices.findIndex((x) => x.text === choice.text) : -1 });
  if (choice?.stay) return L.at;
  let to = choice?.to ?? scene.to;
  if (choice?.surprise) { L.job = choice.surprise[(L.roll + L.n) % choice.surprise.length]; to = L.job === "soldier" ? "enlist" : "job"; }
  if (serving(L) && (L.vow || L.given || L.ordained === "priest")) { L.job = homeJob(L); L.veteran = true; }   // whoever gives their life to God finished serving first
  L.at = to; L.n += 1;
  return to;
}
