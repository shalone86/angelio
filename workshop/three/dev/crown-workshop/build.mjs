// node build.mjs <out.html>: page.html + core.js + the people and the gold crown as blocks, one file
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { figureCells } from "../../../scripts/three.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), GOLD = new Set(["#e9ba42", "#c8992d", "#a3121c"]);
const PEOPLE = {
  king: { name: "King", figure: "king-david-staff-idle", look: { hair: "#5a3018", eyes: "#2a1a10", skin: "#f0c69a" }, staff: true },
  queen: { name: "Queen", figure: "kitchen-chef-elizabeth-idle", look: { hair: "#8a4a24", eyes: "#2a1a10", skin: "#f0c69a" } },
  veil: { name: "Queen with a veil", figure: "saint-olga-idle", look: { hair: "#5a3018", eyes: "#2a1a10", skin: "#f0c69a" }, cover: "#f4efe2" },
};
const out = {};
for (const [k, p] of Object.entries(PEOPLE)) {
  const now = [], flat = [], hair = [], up = { flat: [[], []], hair: [[], []] };
  for (const f0 of figureCells(p.figure, p.look)) {
    let f = f0.map((c) => c.slice(0, 4)).filter((c) => !(p.staff && c[2] > 3)); const E = f.filter((c) => c[3] === p.look.eyes), x0 = Math.min(...E.map((c) => c[0])), z1 = Math.max(...E.map((c) => c[2])), top = Math.max(...E.map((c) => c[1])) + 2, ye = top - 2;
    if (p.staff) f = f.filter((c) => !(c[1] <= ye - 2 && c[2] >= z1 && c[0] < x0));   // the arm that held his staff comes back to his side
    if (p.staff) for (const h of f.filter((c) => c[3] === p.look.skin && c[1] < ye - 1 && c[0] === x0 + 3)) if (!f.some((c) => c[0] === x0 - 1 && c[1] === h[1] && c[2] === h[2])) f.push([x0 - 1, h[1], h[2], h[3]]);
    const isCrown = (c) => c[1] >= top && GOLD.has(String(c[3]).toLowerCase()), bare = f.filter((c) => !isCrown(c)), tuft = [];
    for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) tuft.push([x0 + x, top, z1 - z, p.cover ?? p.look.hair]);   // his own top of hair (man-idle, woman-idle): 4 wide, 3 deep
    // both hands up at the crown (one row higher in the second), the arms in front of long hair
    const hands = bare.filter((c) => c[1] < ye - 1 && c[3] === p.look.skin && (c[0] === x0 - 1 || c[0] === x0 + 3)), sleeve = bare.find((c) => c[1] === Math.max(...hands.map((h) => h[1])) + 1 && c[0] === x0 - 1 && c[3] !== p.look.hair && c[3] !== p.cover)?.[3] ?? "#6b3a8a";
    const long = bare.some((c) => c[0] === x0 - 2 && c[1] >= ye - 1), noHands = bare.filter((c) => !hands.includes(c));
    for (const n of [0, 1]) { const arms = []; for (const x of [x0 - 2, x0 + 4]) { const z = z1 + (long ? 1 : 0); for (let y = ye - 2; y <= ye + n; y++) arms.push([x, y, z, sleeve]); arms.push([x, ye + 1 + n, z, p.look.skin]); } up.flat[n].push([...noHands, ...arms]); up.hair[n].push([...noHands, ...tuft, ...arms]); }
    now.push(f); flat.push(bare); hair.push([...bare, ...tuft]);
  }
  out[k] = { name: p.name, look: p.look, cover: p.cover ?? p.look.hair, now, flat, hair, flat1: up.flat[0], flat2: up.flat[1], hair1: up.hair[0], hair2: up.hair[1] };
}
const crown = []; for (let a = 0; a < 80; a++) { const q = (a / 80) * 6.2832, x = Math.round(Math.cos(q) * 10), z = Math.round(Math.sin(q) * 10), n = Math.floor(a / 10), m = a % 10, up = m > 2 && m < 8; for (let y = 0; y <= (up ? (m === 5 ? 9 : 7) : 4); y++) crown.push([x, y, z, y === 2 && m === 5 ? (n % 2 ? "#b8323a" : "#2f6fb4") : y === 0 || y === 4 ? "#c8992d" : "#e9ba42"]); if (m === 5) crown.push([x, 10, z, "#fff0c0"]); }   // PROPS["gold-crown"], teachers-monks-2.js
const round = [...new Map(crown.map((c) => [c.slice(0, 3).join(), c])).values()];
const html = fs.readFileSync(path.join(HERE, "page.html"), "utf8").replace("/*CORE*/", () => fs.readFileSync(path.join(HERE, "../../core.js"), "utf8").replace(/<\/script/gi, "<\\/script")).replace("/*DATA*/null", () => JSON.stringify({ people: out, round }));
fs.mkdirSync(path.dirname(process.argv[2]), { recursive: true }); fs.writeFileSync(process.argv[2], html); console.log(Math.round(html.length / 1024), "KB");
