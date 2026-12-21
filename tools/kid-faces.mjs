// The kid faces' looks (Dec 21, 2026, his ask: "kids want the same icon … can we get 4 variations of each icon? Like actual
// variations that look different"). Each of the 12 faces in "Who's playing?" (FACES in kit/kids.js) gets 4 more looks: the
// same animal in another coat, wearing something (a crown, a halo, a bow, glasses…), so brothers and sisters can share a
// favorite and still tell whose is whose. The plain emoji stays the first look.
//
// The animals are Twemoji's (CC-BY 4.0, credited on the home page), kept in tools/kid-faces/<animal>.svg. This script recolors
// each one and draws the extra on top, and writes hub/public/faces/<animal>-<n>.svg. The list kids pick from is FACE_LOOKS
// in kit/kids.js (ids and names); the recipes are here. After a change:
//   node tools/kid-faces.mjs           write the pictures (npm test fails while they're out of date)
//   node tools/asset-list.mjs          they show in the Studio's Characters & props page (group "Kid faces")
//   node tools/offline-assets.mjs      the hub's offline list carries them
import fs from "node:fs";
import path from "node:path";
import { FACE_LOOKS } from "../kit/kids.js";

const ROOT = path.join(import.meta.dirname, "..");
export const OUT_DIR = "hub/public/faces";

// ───────── the extras, drawn in the animal's own 36 × 36 grid (y above 0 is fine: the animal is drawn smaller, at the bottom) ─────────
const f = (n) => +n.toFixed(2);
const EXTRAS = {
  crown: ({ x, y, w = 11, c = "#FFAC33", gem = "#DD2E44" }) => {
    const h = w * 0.55, l = x - w / 2, r = x + w / 2;
    return `<path fill="${c}" d="M${f(l)} ${f(y)}V${f(y - h)}l${f(w / 4)} ${f(h * 0.45)}L${f(x)} ${f(y - h * 1.15)}l${f(w / 4)} ${f(h * 0.7)}L${f(r)} ${f(y - h)}V${f(y)}z"/>`
      + `<path fill="#F4900C" d="M${f(l)} ${f(y - 1.3)}h${f(w)}V${f(y)}h${f(-w)}z"/>`
      + [l, x, r].map((cx, i) => `<circle cx="${f(cx)}" cy="${f(y - (i === 1 ? h * 1.15 : h))}" r="${f(w * 0.08)}" fill="#FFCC4D"/>`).join("")
      + `<circle cx="${f(x)}" cy="${f(y - 0.65)}" r=".75" fill="${gem}"/>`;
  },
  halo: ({ x, y, w = 14 }) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(w / 7)}" fill="none" stroke="#FFAC33" stroke-width="2"/>`
    + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(w / 7)}" fill="none" stroke="#FFE8B6" stroke-width=".8"/>`,
  partyhat: ({ x, y, w = 8, h = 9, tilt = 12, c = "#55ACEE", dot = "#FFCC4D" }) => `<g transform="rotate(${tilt} ${f(x)} ${f(y)})">`
    + `<path fill="${c}" d="M${f(x - w / 2)} ${f(y)}L${f(x)} ${f(y - h)}L${f(x + w / 2)} ${f(y)}z"/>`
    + `<circle cx="${f(x - w * 0.12)}" cy="${f(y - h * 0.3)}" r=".75" fill="${dot}"/><circle cx="${f(x + w * 0.16)}" cy="${f(y - h * 0.55)}" r=".65" fill="${dot}"/><circle cx="${f(x - w * 0.02)}" cy="${f(y - h * 0.78)}" r=".5" fill="${dot}"/>`
    + `<path fill="#FFF" d="M${f(x - w / 2)} ${f(y)}h${f(w)}" stroke="#FFF" stroke-width="1.2" stroke-linecap="round"/>`
    + `<circle cx="${f(x)}" cy="${f(y - h)}" r="1.3" fill="#DD2E44"/></g>`,
  bow: ({ x, y, s = 1.4, c = "#EA596E", knot = "#DD2E44", tilt = -20 }) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${tilt}) scale(${s})">`
    + `<path fill="${c}" d="M0 0L-4.6-3.2Q-5.6-1 -4.6 3.2Z"/><path fill="${c}" d="M0 0L4.6-3.2Q5.6-1 4.6 3.2Z"/>`
    + `<circle r="1.5" fill="${knot}"/></g>`,
  bowtie: ({ x, y, s = 1.35, c = "#3B88C3", knot = "#226699" }) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">`
    + `<path fill="${c}" d="M0 0L-4.4-2.6V2.6Z"/><path fill="${c}" d="M0 0L4.4-2.6V2.6Z"/><rect x="-1.2" y="-1.4" width="2.4" height="2.8" rx=".8" fill="${knot}"/></g>`,
  glasses: ({ eyes: [[x1, y1], [x2, y2]], r = 3.2, c = "#292F33" }) => `<g fill="#FFF" fill-opacity=".25" stroke="${c}" stroke-width="1">`
    + `<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(r)}"/><circle cx="${f(x2)}" cy="${f(y2)}" r="${f(r)}"/></g>`
    + `<path fill="none" stroke="${c}" stroke-width="1" d="M${f(x1 + r)} ${f(y1)}Q${f((x1 + x2) / 2)} ${f(Math.min(y1, y2) - 1.4)} ${f(x2 - r)} ${f(y2)}"/>`,
  shades: ({ eyes: [[x1, y1], [x2, y2]], r = 3.2 }) => {
    const lens = (x, y) => `<path fill="#292F33" d="M${f(x - r)} ${f(y - r * 0.55)}h${f(2 * r)}v${f(r * 0.5)}q0 ${f(r * 0.95)} ${f(-r)} ${f(r * 0.95)}q${f(-r)} 0 ${f(-r)} ${f(-r * 0.95)}z"/>`
      + `<path fill="#66757F" d="M${f(x - r * 0.6)} ${f(y - r * 0.3)}h${f(r * 0.5)}l${f(-r * 0.3)} ${f(r * 0.6)}h${f(-r * 0.3)}z"/>`;
    return lens(x1, y1) + lens(x2, y2) + `<path fill="#292F33" d="M${f(x1 + r)} ${f(y1 - r * 0.55)}H${f(x2 - r)}v.9H${f(x1 + r)}z"/>`;
  },
  flower: ({ x, y, s = 1.4, c = "#FFF", mid = "#FFCC4D" }) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">`
    + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-2" rx="1.5" ry="2.1" fill="${c}" transform="rotate(${a})"/>`).join("")
    + `<circle r="1.4" fill="${mid}"/></g>`,
  heart: ({ x, y, s = 1, c = "#DD2E44" }) => `<path fill="${c}" transform="translate(${f(x)} ${f(y)}) scale(${s})" d="M0 1.8C-1.2.8-3 -.3-3-1.7c0-1 .8-1.8 1.7-1.8.6 0 1 .3 1.3.7.3-.4.7-.7 1.3-.7.9 0 1.7.8 1.7 1.8C3-.3 1.2.8 0 1.8z"/>`,
};

// ───────── where each animal's head, eyes and chin are (in its Twemoji 36 × 36 grid) ─────────
// top: where a hat sits; side: a spot for a bow or a flower; eyes: centers and how big round glasses are; chin: a bow tie.
const SPOTS = {
  lion: { top: [18, 1.8], side: [7.5, 6], eyes: [[13.4, 16.6], [22.6, 16.6]], r: 3, chin: [18, 33.5] },
  tiger: { top: [18, 3.5], side: [7, 5], eyes: [[12.6, 18], [23.2, 18]], r: 3.3, chin: [18, 34] },
  bear: { top: [18, 1.8], side: [7, 5], eyes: [[13, 18], [23, 18]], r: 3.1, chin: [18, 34.5] },
  panda: { top: [18, 1.5], side: [6.5, 4], eyes: [[13, 17.6], [23.4, 17.6]], r: 3.9, chin: [18, 34.5] },
  koala: { top: [18, 6.6], side: [5.5, 9], eyes: [[12.4, 20], [23.4, 20]], r: 2.9, chin: [18, 31.5] },
  frog: { top: [18, 7.2], side: [7.4, 2.6], eyes: [[7.4, 7.4], [28.4, 7.4]], r: 4.2, chin: [18, 34] },
  monkey: { top: [18, 2.2], side: [5.2, 15], eyes: [[13, 17], [23, 17]], r: 3, chin: [18, 34.5] },
  fox: { top: [18, 7.5], side: [6.4, 5.5], eyes: [[12.4, 17.6], [23.4, 17.6]], r: 2.8, chin: [18, 33.8] },
  rabbit: { top: [18, 17], side: [8.4, 9], eyes: [[12.4, 24.2], [23.4, 24.2]], r: 2.7, chin: [18, 35] },
  dog: { top: [18, 3], side: [6, 7], eyes: [[13, 16], [23, 16]], r: 2.9, chin: [18, 35] },
  cat: { top: [18, 7.5], side: [7, 6.5], eyes: [[12, 20], [24, 20]], r: 2.9, chin: [18, 34.5] },
  unicorn: { top: [21, 6.5], side: [27, 7], eyes: [[15.25, 14.6]], r: 2, chin: [20, 31] },
};

// ───────── the looks: a new coat (old color → new color) and one extra ─────────
// Keys are FACE_LOOKS ids. Colors left out stay Twemoji's (eyes, noses and mouths always do).
export const RECIPES = {
  // lion: mane #662113, face #FFCC4D, muzzle #FFE8B6, spots #D99E82, inner ears #E6AAAA
  "lion-1": { coat: { "#662113": "#E1C699", "#FFCC4D": "#FFF4DC", "#FFE8B6": "#FFFFFF", "#D99E82": "#E8C8B0" }, extra: ["crown"] },
  "lion-2": { coat: { "#662113": "#F4900C", "#FFCC4D": "#FFD983" }, extra: ["shades"] },
  "lion-3": { coat: { "#662113": "#744EAA" }, extra: ["partyhat", { c: "#77B255" }] },
  "lion-4": { coat: { "#662113": "#2A2F33", "#FFCC4D": "#E3A84B", "#FFE8B6": "#F7D9A0" }, extra: ["flower", { c: "#F4ABBA", mid: "#FFCC4D" }] },
  // tiger: fur #FFCC4D, stripes and eyes #272B2B, white #FFF, inner ears #E6AAAA
  "tiger-1": { coat: { "#FFCC4D": "#F5F8FA", "#FFF": "#E1E8ED" }, extra: ["crown"] },
  "tiger-2": { coat: { "#FFCC4D": "#F4900C" }, extra: ["glasses"] },
  "tiger-3": { coat: { "#FFCC4D": "#88C9F9" }, extra: ["partyhat", { c: "#E75A70" }] },
  "tiger-4": { coat: { "#FFCC4D": "#F7A8C4", "#E6AAAA": "#FFFFFF" }, extra: ["bow", { c: "#9266CC", knot: "#744EAA" }] },
  // bear: fur #C1694F, muzzle #D99E82, inner ears #E6AAAA
  "bear-1": { coat: { "#C1694F": "#F5F8FA", "#D99E82": "#E1E8ED", "#E6AAAA": "#CCD6DD" }, extra: ["bowtie", { c: "#DD2E44", knot: "#A0041E" }] },
  "bear-2": { coat: { "#C1694F": "#FFAC33", "#D99E82": "#FFE8B6" }, extra: ["crown"] },
  "bear-3": { coat: { "#C1694F": "#5C3A2E", "#D99E82": "#C1694F" }, extra: ["glasses", { c: "#FFCC4D" }] },
  "bear-4": { coat: { "#C1694F": "#F4ABBA", "#D99E82": "#FFE4EA", "#E6AAAA": "#FFFFFF" }, extra: ["flower", { mid: "#F4900C" }] },
  // panda: black #272B2B (ears, eye patches, nose), white #EEE/#FFF, chin #CCD6DD, pupils #66757F
  "panda-1": { coat: { "#272B2B": "#8B5A3C", "#66757F": "#3D2A20" }, extra: ["partyhat", { c: "#77B255" }] },
  "panda-2": { coat: { "#272B2B": "#3B88C3", "#66757F": "#1C4F7A" }, extra: ["halo"] },
  "panda-3": { coat: { "#272B2B": "#E75A70", "#66757F": "#8A1F33" }, extra: ["bow", { c: "#FFCC4D", knot: "#F4900C" }] },
  "panda-4": { coat: { "#272B2B": "#744EAA", "#66757F": "#3E2266" }, extra: ["crown"] },
  // koala: fur #99AAB5, inner ears #66757F, eyes and nose #292F33
  "koala-1": { coat: { "#99AAB5": "#C1694F", "#66757F": "#E6AAAA" }, extra: ["crown"] },
  "koala-2": { coat: { "#99AAB5": "#E1E8ED", "#66757F": "#F4ABBA" }, extra: ["bow"] },
  "koala-3": { coat: { "#99AAB5": "#B59FD8", "#66757F": "#7E5DB8" }, extra: ["glasses"] },
  "koala-4": { coat: { "#99AAB5": "#7FCBB9", "#66757F": "#3F8F7D" }, extra: ["partyhat", { c: "#FFAC33", dot: "#DD2E44" }] },
  // frog: head #77B255, eye bumps #5C913B, belly #C6E5B3
  "frog-1": { coat: { "#77B255": "#55ACEE", "#5C913B": "#3B88C3", "#C6E5B3": "#BBDDF5" }, extra: ["crown"] },
  "frog-2": { coat: { "#77B255": "#DD2E44", "#5C913B": "#A0041E", "#C6E5B3": "#FFD1D6" }, extra: ["bowtie", { c: "#FFCC4D", knot: "#F4900C" }] },
  "frog-3": { coat: { "#77B255": "#FFCC4D", "#5C913B": "#F4AB1A", "#C6E5B3": "#FFF3C4" }, extra: ["flower", { c: "#E75A70", mid: "#FFF" }] },
  "frog-4": { coat: { "#77B255": "#9266CC", "#5C913B": "#744EAA", "#C6E5B3": "#E1D3F5" }, extra: ["halo", { w: 12 }] },
  // monkey: fur #BF6952, dark tuft and ears #642116, face #D79E84
  "monkey-1": { coat: { "#BF6952": "#E8A33D", "#642116": "#A85F11", "#D79E84": "#F7D9A8" }, extra: ["crown"] },
  "monkey-2": { coat: { "#BF6952": "#8899A6", "#642116": "#55606A", "#D79E84": "#E1E8ED" }, extra: ["shades"] },
  "monkey-3": { coat: { "#BF6952": "#5C3A2E", "#642116": "#3A2018", "#D79E84": "#F5D6C1" }, extra: ["bow", { c: "#55ACEE", knot: "#3B88C3" }] },
  "monkey-4": { coat: { "#BF6952": "#F4900C", "#642116": "#A0410A", "#D79E84": "#FFE0A8" }, extra: ["partyhat", { c: "#9266CC" }] },
  // fox: fur #F4900C and #F18F26, inner ears #A0041E, cheeks #FFD983
  "fox-1": { coat: { "#F4900C": "#F5F8FA", "#F18F26": "#E1E8ED", "#A0041E": "#F4ABBA", "#FFD983": "#FFFFFF" }, extra: ["crown"] },
  "fox-2": { coat: { "#F4900C": "#8899A6", "#F18F26": "#99AAB5", "#A0041E": "#55606A", "#FFD983": "#E1E8ED" }, extra: ["glasses"] },
  "fox-3": { coat: { "#F4900C": "#C1440E", "#F18F26": "#A8380B", "#A0041E": "#5C1505" }, extra: ["flower", { mid: "#FFCC4D" }] },
  "fox-4": { coat: { "#F4900C": "#EBC99A", "#F18F26": "#DDB582", "#A0041E": "#F4ABBA", "#FFD983": "#FFF6E5" }, extra: ["bowtie", { c: "#77B255", knot: "#5C913B" }] },
  // rabbit: fur #99AAB5, muzzle #CCD6DD, inner ears and nose #F4ABBA, teeth #FFF
  "rabbit-1": { coat: { "#99AAB5": "#C1694F", "#CCD6DD": "#F1CDB4" }, extra: ["crown", { w: 9 }] },
  "rabbit-2": { coat: { "#99AAB5": "#F5F8FA", "#CCD6DD": "#E1E8ED" }, extra: ["bow", { c: "#55ACEE", knot: "#3B88C3" }] },
  "rabbit-3": { coat: { "#99AAB5": "#55606A", "#CCD6DD": "#99AAB5" }, extra: ["glasses", { c: "#FFCC4D" }] },
  "rabbit-4": { coat: { "#99AAB5": "#F4C46C", "#CCD6DD": "#FFE8B6" }, extra: ["flower", { c: "#E75A70" }] },
  // dog: face #D99E82, ears #662113, muzzle #F4C7B5, tongue #BE1931
  "dog-1": { coat: { "#D99E82": "#F5F8FA", "#662113": "#292F33", "#F4C7B5": "#FFFFFF" }, extra: ["bowtie", { c: "#DD2E44", knot: "#A0041E" }] },
  "dog-2": { coat: { "#D99E82": "#F4B860", "#662113": "#C77A2B", "#F4C7B5": "#FFE3B8" }, extra: ["crown"] },
  "dog-3": { coat: { "#D99E82": "#66757F", "#662113": "#3B3F44", "#F4C7B5": "#99AAB5" }, extra: ["partyhat"] },
  "dog-4": { coat: { "#D99E82": "#CCD6DD", "#662113": "#66757F", "#F4C7B5": "#FFFFFF" }, extra: ["shades"] },
  // cat: face #FFCC4D, stripes and ears #F18F26, whiskers #FEE7B8, eyes #292F33
  "cat-1": { coat: { "#FFCC4D": "#AAB8C2", "#F18F26": "#66757F", "#FEE7B8": "#F5F8FA" }, extra: ["bow"] },
  "cat-2": { coat: { "#FFCC4D": "#3F4549", "#F18F26": "#24282B", "#292F33": "#9BD05F", "#67757F": "#AAB8C2" }, extra: ["crown"] },
  "cat-3": { coat: { "#FFCC4D": "#F5F8FA", "#F18F26": "#CCD6DD", "#FEE7B8": "#99AAB5" }, extra: ["glasses", { c: "#DD2E44" }] },
  "cat-4": { coat: { "#FFCC4D": "#F4900C", "#F18F26": "#C1440E" }, extra: ["partyhat", { c: "#77B255" }] },
  // unicorn: body #C1CDD5 and #758795, mane #60379A, horn #EE7C0E and #C43512, eye #292F33
  "unicorn-1": { coat: { "#C1CDD5": "#FFD1DC", "#758795": "#E38BA5", "#60379A": "#55ACEE", "#53626C": "#B56A82" }, extra: ["flower", { s: 1.6, c: "#FFCC4D", mid: "#F4900C" }] },
  "unicorn-2": { coat: { "#C1CDD5": "#F5F8FA", "#758795": "#CCD6DD", "#60379A": "#F4ABBA", "#EE7C0E": "#FFCC4D", "#C43512": "#F4900C", "#53626C": "#99AAB5" }, extra: ["halo", { w: 12 }] },
  "unicorn-3": { coat: { "#C1CDD5": "#D7C8F0", "#758795": "#9F86C9", "#60379A": "#3BB8A0", "#53626C": "#7B62A8" }, extra: ["bow", { c: "#FFCC4D", knot: "#F4900C" }] },
  "unicorn-4": { coat: { "#C1CDD5": "#3B3F44", "#758795": "#24282B", "#60379A": "#FFCC4D", "#292F33": "#FFFFFF", "#53626C": "#66757F" }, extra: ["crown", { w: 9 }] },
};

const where = (name, kind, spot) => {
  if (kind === "glasses" || kind === "shades") return { eyes: spot.eyes, r: kind === "shades" ? spot.r * 1.15 : spot.r };
  if (kind === "bowtie") return { x: spot.chin[0], y: spot.chin[1] - 1.5 };
  if (kind === "flower" || kind === "bow") return { x: spot.side[0], y: spot.side[1] };
  if (kind === "halo") return { x: spot.top[0], y: spot.top[1] - 3 };
  return { x: spot.top[0], y: spot.top[1] };
};

const norm = (c) => { c = c.toUpperCase(); return c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c; };

/** One look's picture (the SVG text). */
export function faceSvg(id) {
  const animal = id.replace(/-\d+$/, "");
  const r = RECIPES[id], spot = SPOTS[animal];
  if (!r || !spot) throw new Error(`no recipe for ${id}`);
  const base = fs.readFileSync(path.join(ROOT, "tools/kid-faces", `${animal}.svg`), "utf8");
  const coat = Object.fromEntries(Object.entries(r.coat).map(([a, b]) => [norm(a), b]));
  const inner = base.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")
    .replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (m, c) => (coat[norm(c)] ? `fill="${coat[norm(c)]}"` : m));
  const [kind, opts = {}] = r.extra;
  const extra = EXTRAS[kind]({ ...where(animal, kind, spot), ...opts });
  // the animal a little smaller, at the bottom, so a hat or a halo fits above it
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><g transform="translate(2.88 5.76) scale(.84)">${inner}${extra}</g></svg>\n`;
}

/** Every look's file name and text. */
export function allFaces() {
  return Object.values(FACE_LOOKS).flatMap(({ looks }) => looks.map(({ id }) => ({ file: `${id}.svg`, svg: faceSvg(id) })));
}

if (process.argv[1]?.endsWith("kid-faces.mjs")) {
  const dir = path.join(ROOT, OUT_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const want = allFaces();
  const names = new Set(want.map((w) => w.file));
  for (const old of fs.readdirSync(dir)) if (old.endsWith(".svg") && !names.has(old)) fs.rmSync(path.join(dir, old));
  for (const { file, svg } of want) fs.writeFileSync(path.join(dir, file), svg);
  console.log(`kid-faces: wrote ${want.length} pictures in ${OUT_DIR}/`);
}
