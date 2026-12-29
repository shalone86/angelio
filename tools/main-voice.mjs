#!/usr/bin/env node
// Dad's and Mom's copied voices, which read what the hosts don't (home pages, directions, praise, the games): takes the Mac's WAVs
// (tools/host-voices/record-main.py: <folder>/calm and /excited, each <line id>.wav and lines.json) and makes the site's small files.
//   node tools/main-voice.mjs m <Dad's folder>     node tools/main-voice.mjs f <Mom's folder>
// With "articulate" at the end: Articulate's words and sentences, in apps/articulate/public/said and its js/host-lines.js (js/said.js reads it).
// Writes hub/public/voices/said/<m or f>/<id>.m4a and hub/public/voices/js/host-lines.js (kit/tts.js reads it). A line that isn't in
// the folder keeps the recording it has. Only these small files are in the repo, never the readings the voices are copied from. Needs ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { lineId, lineKey } from "../kit/tts.js";

const run = promisify(execFile), [who, from, app] = process.argv.slice(2), root = path.join(import.meta.dirname, app ? `../apps/${app}/public` : "../hub/public/voices"), list = path.join(root, "js/host-lines.js");
if (!/^[fm]$/.test(who ?? "") || !from) { console.error("node tools/main-voice.mjs m|f <folder> [articulate]"); process.exit(1); }
const CUT = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.09,areverse";
// Dad's copy was boxy, nasal and sharp beside his real reading. This is "C", the sound he picked on Dec 27 for the lessons and the apps, the same as
// HIS_TONE in workshop/three/voice.py. For untreated recordings only.
// TOPS hold the loudest moments down: without them 1 line in 16 went over full scale and could crackle.
const TONE = { m: "highpass=f=70,equalizer=f=90:t=q:w=1.2:g=-1.6,equalizer=f=250:t=q:w=1.5:g=-3.0,equalizer=f=880:t=q:w=1.0:g=1.8,equalizer=f=2020:t=q:w=2.4:g=-2.6,highshelf=f=2900:t=q:w=0.7:g=-2.7,equalizer=f=3200:t=q:w=0.9:g=-1.2,highshelf=f=4200:t=q:w=0.7:g=-2.2,", f: "" }, TOPS = [0.71, 0.6, 0.5, 0.42, 0.35];
const out = path.join(root, "said", who), ids = new Map(), parts = new Set(), toned = (f) => (path.basename(path.dirname(f)) === "ready" ? "" : TONE[who]); // "ready" (record-tips.py) has its sound already, and real recordings in it
for (const mood of ["calm", "excited", "ready"]) {
  const dir = path.join(from, mood);
  if (!fs.existsSync(`${dir}/lines.json`)) continue;
  for (const [id, words] of Object.entries(JSON.parse(fs.readFileSync(`${dir}/lines.json`, "utf8")))) if (fs.existsSync(`${dir}/${id}.wav`)) { ids.set(app ? id : lineId(lineKey(words)), `${dir}/${id}.wav`); if (words.includes("#") || (app && !/\s/.test(words))) parts.add(`${dir}/${id}.wav`); }
}
/** A part of a line with a number (kit/tts.js countKeys) or a single word is too short for loudnorm: the gain that makes its voice as loud as the rest, and a
 * tight cut, so the parts follow each other like one sentence. */
const LEVEL = -16;
async function short(file) {
  const { stdout } = await run("ffmpeg", ["-v", "error", "-i", file, "-af", TONE[who].replace(/,$/, "") || "anull", "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], { encoding: "buffer", maxBuffer: 1e8 });
  const a = new Int16Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~1))), n = 480, e = [];
  for (let i = 0; i + n <= a.length; i += n) { let t = 0; for (let j = i; j < i + n; j++) t += (a[j] / 32768) ** 2; e.push(t / n); }
  const top = Math.max(...e), on = e.filter((x) => x > top * 0.02), db = 10 * Math.log10(on.reduce((x, y) => x + y, 0) / on.length), first = e.findIndex((x) => x > top * 0.0004), last = e.findLastIndex((x) => x > top * 0.0004);
  return `atrim=${Math.max(0, first * 0.02 - 0.03)}:${last * 0.02 + 0.05},asetpts=PTS-STARTPTS,${TONE[who]}volume=${(LEVEL - db).toFixed(2)}dB,afade=t=in:d=0.008`;
}
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(path.dirname(list), { recursive: true });
const jobs = [...ids];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let j; (j = jobs.shift());) {
    const file = path.join(out, `${j[0]}.m4a`), sound = parts.has(j[1]) ? await short(j[1]) : `${CUT},${toned(j[1])}loudnorm=I=-18:TP=-3:LRA=11`;
    for (const top of TOPS) { // making the file small can push a loud moment back up: hold it lower until the finished file is under full scale
      await run("ffmpeg", ["-v", "error", "-y", "-i", j[1], "-af", `${sound},alimiter=limit=${top}:attack=2:release=40:level=false`, "-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", file]);
      const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", file, "-af", "astats=measure_perchannel=none", "-f", "null", "-"]);
      if (Number(/Peak level dB: (\S+)/.exec(stderr)?.[1]) < -0.2) break;
      if (top === TOPS.at(-1)) console.log("still loud:", j[0]);
    }
  }
}));
const lines = {}, hash = createHash("sha1");
for (const w of ["m", "f"]) {
  const d = path.join(root, "said", w), files = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".m4a")).sort() : [];
  for (const f of files) hash.update(f).update(fs.readFileSync(path.join(d, f)));
  if (files.length) lines[w] = files.map((f) => f.slice(5, -4)).join(" ");
}
fs.writeFileSync(list, `// Made by tools/main-voice.mjs: the lines Dad's (m) and Mom's (f) copied voices have (ids of lineKey, kit/tts.js). Don't edit by hand.\nexport const HOST_VERSION = "${hash.digest("hex").slice(0, 8)}";\nexport const HOST_LINES = ${JSON.stringify(lines, null, 2)};\n`);
console.log(who, ids.size, "lines made;", Object.entries(lines).map(([w, l]) => `${w} has ${l.split(" ").length}`).join(", "));
