// Every voxel sticker as one small picture, 256 px, no shadow, filling the square like an emoji does: hub/public/stickers/pics/<slug>.webp
//   - the emoji stickers' drawings (sticker-list.mjs)
//   - the voxel stickers (tools/vox-stickers.mjs), people with a white shine in each eye
// Run: PLAYWRIGHT=<path> node tools/front-pics/sticker-pics.mjs [slug …]   (about 7 KB each; the old SVGs were about 55 KB)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { scene } from "./draw.mjs";
import { EMOJI_STICKERS } from "./sticker-list.mjs";
import * as V from "../vox-stickers.mjs";
import { readVox } from "../../hub/public/js/vox.js";
import { tonsure } from "../../workshop/scripts/tonsure.mjs";
import { recolor, MARK } from "../../apps/candles/public/js/looks.js";
import { FOOD_CATALOG, buildFood } from "../../hub/public/js/food-voxels.js";
import { belfryVox } from "../../hub/public/games/diorama/belfry-props.js";
import { gardenVox } from "../../hub/public/games/diorama/garden-props.js";
import { churchVox } from "../../hub/public/games/diorama/church-props.js";
import { kitchenVox } from "../../hub/public/games/diorama/kitchen-props.js";
import { matchVox } from "../../hub/public/games/diorama/match-props.js";
import { processionVox } from "../../hub/public/games/diorama/procession-props.js";
import { belltowerVox } from "../../hub/public/games/diorama/belltower-props.js";
import { usherVox } from "../../hub/public/games/diorama/usher-props.js";
import { carryVox } from "../../hub/public/js/carry-props.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const place = (size, voxels) => voxels.map(([x, y, z, c]) => [x - size[0] / 2 + 0.5, z + 0.5, -(y - size[1] / 2 + 0.5), c]);
const EYE = "#2a1a11"; // the shine finds the eyes by their color, so an eye's color is one nothing else in the person has
const person = (file, { look = {}, vestment, map = {}, tonsure: cut }) => {
  const v = readVox(fs.readFileSync(file)), f = v.frames[0];
  const mark = (look.eyes ?? EYE).toLowerCase(), eyes = mark.slice(0, 6) + ((parseInt(mark[6], 16) ^ 1).toString(16));
  const cells = place(f.size, f.voxels.map(([x, y, z, c]) => {
    const raw = (v.palette[c] ?? "#ff00ff").toLowerCase();
    return [x, y, z, MARK.eyes.includes(raw) ? eyes : raw === "#00ff00" ? look.skin ?? raw : map[raw] ?? recolor(raw, look, vestment)];
  }));
  return { cells: cut ? tonsure(cells, cut, { ...look, eyes }) : cells, eyes };   // a monk of the West, his crown shaved
};
const made = (m) => ({ cells: place(m.size, m.voxels) });
const CONFETTI = ["#f2b632", "#e5484d", "#1d7fe0", "#1ea55b", "#7c5cff"];
const confetti = (p) => { const w = Math.max(...p.cells.map((c) => c[0])), h = Math.max(...p.cells.map((c) => c[1])); return { ...p, cells: [...p.cells, ...Array.from({ length: 12 }, (_, i) => [(i % 2 ? 1 : -1) * (w + 1.5 + (i * 5) % 4), Math.round(h * (0.1 + ((i * 7) % 12) / 12)) + 0.5, (i % 3) - 1, CONFETTI[i % 5]])] }; };

const at = (...p) => path.join(ROOT, ...p), STUDIO = ["hub", "public", "studio"];
export const VOXEL_STICKERS = {
  ...Object.fromEntries(V.VOX_MANIFEST.map((s) => [s.slug, () => person(at("art/vox", `${s.src}.vox`), s)])),
  ...Object.fromEntries([...V.PORTER_STICKERS, ...V.CANDLE_STICKERS, ...V.CHEF_STICKERS, ...V.RINGER_STICKERS, ...V.USHER_STICKERS, ...V.JESUS_STICKERS].map((s) => [s.slug, () => person(at(...STUDIO, "variations", `${s.file}.vox`), s)])),
  ...Object.fromEntries(V.PARTY_STICKERS.map((s) => [s.slug, () => confetti(person(s.file.startsWith("uploads/") ? at("art/vox", `${s.file.slice(8)}.vox`) : at(...STUDIO, `${s.file}.vox`), s))])),
  ...Object.fromEntries(FOOD_CATALOG.filter((f) => f.id !== "burnt_lump").map((f) => [f.slug, () => made(buildFood(f.id))])),
  ...Object.fromEntries([[V.BELFRY_STICKERS, belfryVox], [V.GARDEN_STICKERS, gardenVox], [V.CHURCH_STICKERS, churchVox], [V.KITCHEN_STICKERS, kitchenVox], [V.MATCH_STICKERS, matchVox], [V.BELLTOWER_STICKERS, belltowerVox], [V.USHER_PROP_STICKERS, usherVox], [V.PROCESSION_STICKERS, processionVox], [V.CARRY_STICKERS, carryVox]]
    .flatMap(([list, make]) => list.map((s) => [s.slug, () => made(make(s.kind))]))),
};
/** Turned to their other side, so what they hold isn't in front of their face. */
const OTHER_SIDE = new Set(["server-candle-idle", "server-cross-idle", "server-light", "east-server-ripidion-idle", "east-server-cross-idle"]);
export const voxelScene = (p, slug) => {
  const n = [0, 1, 2].map((i) => Math.max(...p.cells.map((c) => c[i])) - Math.min(...p.cells.map((c) => c[i])) + 1), v = 1 / Math.max(n[1], n[0] * 0.8, n[2] * 0.62);
  return { items: [{ cells: p.cells, v, ry: (OTHER_SIDE.has(slug) ? 62 : -24) / 57.2958, at: [0, 0, 0], eyes: p.eyes }], cam: [0, 1.65, 5.4], look: [0, 0.45, 0], shadow: false };
};
/** kit/sticker-pics.js, the part every app carries: which picture an emoji sticker shows. */
export const kitFile = () => `// Made by tools/front-pics/sticker-pics.mjs from sticker-list.mjs: don't edit by hand.
// Every sticker's voxel picture (angelio.org/stickers/pics/<name>.webp). Saves keep the emoji, so stickers earned long ago show the new pictures too.
const PICS = Object.fromEntries("${Object.entries(EMOJI_STICKERS).map(([, s]) => (`${s.e} ${s.slug}`)).join("|")}".replace(/\\ufe0f/g, "").split("|").map((x) => x.split(" ")));
/** The picture's name for an emoji ("🦄" → "unicorn") or a voxel sticker ("vox:priest-bless" → "priest-bless"), or null. */
export const stickerPic = (e) => { const s = String(e ?? ""); return s.startsWith("vox:") ? s.slice(4) : PICS[s.replace(/\\ufe0f/g, "")] ?? null; };
`;
if (process.argv[1]?.endsWith("sticker-pics.mjs")) {
  fs.writeFileSync(path.join(ROOT, "kit/sticker-pics.js"), kitFile());
  const only = process.argv.slice(2), out = at("hub/public/stickers/pics"); fs.mkdirSync(out, { recursive: true });
  const jobs = [...Object.entries(EMOJI_STICKERS).map(([, s]) => [s.slug, () => ({ ...scene(s.line), shadow: false })]), ...Object.entries(VOXEL_STICKERS).map(([slug, make]) => [slug, () => voxelScene(make(), slug)])];
  const list = [...new Map(jobs).entries()].filter(([slug]) => !only.length || only.includes(slug));
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }); let bytes = 0, bad = 0;
  await Promise.all([0, 1, 2].map(async (k) => {
    const p = await b.newPage(); await p.goto(`file://${path.join(HERE, "draw.html")}`);
    for (let i = k; i < list.length; i += 3) { const [slug, make] = list[i]; try { const u = await p.evaluate((x) => window.draw(x, 256, 256), { ...make(), fit: 1.88 }), buf = Buffer.from(u.split(",")[1], "base64"); fs.writeFileSync(path.join(out, `${slug}.webp`), buf); bytes += buf.length; } catch (e) { bad++; console.log(`not drawn: ${slug}: ${e.message.split("\n")[0]}`); } }
  }));
  await b.close(); console.log(`${list.length - bad} stickers, ${Math.round(bytes / 1024)} KB`); if (bad) process.exitCode = 1;
}
