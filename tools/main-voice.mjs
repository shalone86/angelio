#!/usr/bin/env node
// Dad's and Mom's copied voices, which read what the hosts don't (home pages, directions, praise, the games): takes the Mac's WAVs
// (tools/host-voices/record-main.py: <folder>/calm and /excited, each <line id>.wav and lines.json) and makes the site's small files.
//   node tools/main-voice.mjs m <Dad's folder>     node tools/main-voice.mjs f <Mom's folder>
// Writes hub/public/voices/said/<m or f>/<id>.m4a and hub/public/voices/js/host-lines.js (kit/tts.js reads it). A line that isn't in
// the folder keeps the recording it has. Only these small files are in the repo, never the readings the voices are copied from. Needs ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { lineId, lineKey } from "../kit/tts.js";

const run = promisify(execFile), [who, from] = process.argv.slice(2), root = path.join(import.meta.dirname, "../hub/public/voices"), list = path.join(root, "js/host-lines.js");
if (!/^[fm]$/.test(who ?? "") || !from) { console.error("node tools/main-voice.mjs m|f <folder>"); process.exit(1); }
const CUT = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.09,areverse";
const out = path.join(root, "said", who), ids = new Map();
for (const mood of ["calm", "excited"]) {
  const dir = path.join(from, mood);
  if (!fs.existsSync(`${dir}/lines.json`)) continue;
  for (const [id, words] of Object.entries(JSON.parse(fs.readFileSync(`${dir}/lines.json`, "utf8")))) if (fs.existsSync(`${dir}/${id}.wav`)) ids.set(lineId(lineKey(words)), `${dir}/${id}.wav`);
}
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(path.dirname(list), { recursive: true });
const jobs = [...ids];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let j; (j = jobs.shift());) await run("ffmpeg", ["-v", "error", "-y", "-i", j[1], "-af", `${CUT},loudnorm=I=-17:TP=-1.5:LRA=11`, "-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", path.join(out, `${j[0]}.m4a`)]);
}));
const lines = {}, hash = createHash("sha1");
for (const w of ["m", "f"]) {
  const d = path.join(root, "said", w), files = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".m4a")).sort() : [];
  for (const f of files) hash.update(f).update(fs.readFileSync(path.join(d, f)));
  if (files.length) lines[w] = files.map((f) => f.slice(5, -4)).join(" ");
}
fs.writeFileSync(list, `// Made by tools/main-voice.mjs: the lines Dad's (m) and Mom's (f) copied voices have (ids of lineKey, kit/tts.js). Don't edit by hand.\nexport const HOST_VERSION = "${hash.digest("hex").slice(0, 8)}";\nexport const HOST_LINES = ${JSON.stringify(lines, null, 2)};\n`);
console.log(who, ids.size, "lines made;", Object.entries(lines).map(([w, l]) => `${w} has ${l.split(" ").length}`).join(", "));
