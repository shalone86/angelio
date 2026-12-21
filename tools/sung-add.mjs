// Adds a real-voice recording of a hymn to Bell Tower's Songbook (docs/wip/sing-shelf.md).
//   node tools/sung-add.mjs holy-full my-take.wav [--lang=en] [--lead=2.86]
// The recording is one take of every verse, sung along with the guide (`node tools/sing-guide.mjs`) and started where
// the guide starts, so its first note comes after the guide's count-in. --lead: seconds before the first note, when the
// take starts somewhere else (0 when it starts right on the first note).
// It makes a small mono file in apps/belltower/public/sung/ (needs ffmpeg) and lists it in js/sung.js.
// After it: bump VERSION in apps/belltower/public/sw.js, and `npm test`.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { HYMNS, languagesOf } from "../apps/belltower/public/js/hymns.js";
import { SUNG } from "../apps/belltower/public/js/sung.js";
import { leadOf } from "./sing-guide.mjs";

const [id, file, ...flags] = process.argv.slice(2);
const flag = (name, d) => (flags.find((f) => f.startsWith(`--${name}=`)) ?? `--${name}=${d}`).slice(name.length + 3);
const hymn = HYMNS.find((h) => h.id === id);
if (!hymn || !file) { console.error("Usage: node tools/sung-add.mjs <hymn id> <recording> [--lang=en] [--lead=seconds]"); process.exit(1); }
if (!fs.existsSync(file)) { console.error(`No file ${file}`); process.exit(1); }
const lang = flag("lang", "en");
if (!languagesOf(hymn).includes(lang)) { console.error(`${hymn.title} isn't in "${lang}". It comes in: ${languagesOf(hymn).join(", ")}`); process.exit(1); }
const lead = Number(flag("lead", leadOf(hymn).toFixed(3)));

const root = new URL("../apps/belltower/public/", import.meta.url);
const src = `sung/${id}-${lang}.m4a`;
fs.mkdirSync(new URL("sung/", root), { recursive: true });
// One channel, evened-out loudness, small enough for a phone.
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", file, "-ac", "1", "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "96k", new URL(src, root).pathname]);

const all = { ...SUNG, [id]: { ...SUNG[id], [lang]: { src, lead } } };
const js = new URL("js/sung.js", root);
const text = fs.readFileSync(js, "utf8");
const next = text.replace(/export const SUNG = \{[\s\S]*?\n?\};/, `export const SUNG = ${JSON.stringify(all, null, 2)};`);
if (next === text && JSON.stringify(all) !== JSON.stringify(SUNG)) { console.error("Couldn't find SUNG in js/sung.js"); process.exit(1); }
fs.writeFileSync(js, next);
console.log(`${src}: ${hymn.title} (${lang}), first note ${lead} s in. Listed in js/sung.js.`);
console.log("Now: bump VERSION in apps/belltower/public/sw.js, then npm test.");
