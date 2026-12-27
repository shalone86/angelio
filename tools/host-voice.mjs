#!/usr/bin/env node
// The learning apps' animals' recordings (PreK Math, Fraction Feast, Maps): takes the Mac voice's WAVs (one folder an animal: <line id>.wav and lines.json, { id: words })
// and makes the app's small files. Quiet at both ends is cut, every line is as loud as the next, and a line that changed gets a new version.
//   node tools/host-voice.mjs <folder of recordings> [app: snap, fractions or maps]
// An animal or a line that isn't in the folder keeps the recording it has.
// Writes apps/<app>/public/said/<animal>/<id>.m4a and apps/<app>/public/js/host-lines.js. Needs ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";

const run = promisify(execFile), from = process.argv[2], app = path.join(import.meta.dirname, `../apps/${process.argv[3] ?? "snap"}/public`);
const { hostId } = await import(`${app}/js/host-voice.js`), { HOST_LINES } = await import(`${app}/js/host-lines.js`);
const lists = { ...HOST_LINES }, hash = createHash("sha1");
const CUT = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.09,areverse";
let bytes = 0;
for (const who of fs.readdirSync(from).filter((d) => fs.existsSync(path.join(from, d, "lines.json"))).sort()) {
  const dir = path.join(from, who), out = path.join(app, "said", who), ids = new Map();
  for (const [id, words] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, "lines.json"), "utf8")))) if (fs.existsSync(path.join(dir, `${id}.wav`))) ids.set(hostId(words), path.join(dir, `${id}.wav`));
  fs.mkdirSync(out, { recursive: true });
  const jobs = [...ids];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let j; (j = jobs.shift());) {
      const file = path.join(out, `${j[0]}.m4a`);
      for (const top of [0.71, 0.6, 0.5, 0.42, 0.35]) { // making the file small can push a loud moment over full scale: hold it lower until the finished file is under it (tools/main-voice.mjs does the same)
        await run("ffmpeg", ["-v", "error", "-y", "-i", j[1], "-af", `${CUT},loudnorm=I=-17:TP=-3:LRA=11,alimiter=limit=${top}:attack=2:release=40:level=false`, "-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", file]);
        const { stderr } = await run("ffmpeg", ["-hide_banner", "-i", file, "-af", "astats=measure_perchannel=none", "-f", "null", "-"]);
        if (Number(/Peak level dB: (\S+)/.exec(stderr)?.[1]) < -0.2) break;
      }
    }
  }));
  for (const [id, wav] of [...ids].sort()) { hash.update(id).update(fs.readFileSync(wav)); bytes += fs.statSync(path.join(out, `${id}.m4a`)).size; }
  lists[who] = fs.readdirSync(out).filter((f) => f.endsWith(".m4a")).map((f) => f.slice(5, -4)).sort().join(" ");
  console.log(who, ids.size, "lines");
}
fs.writeFileSync(path.join(app, "js/host-lines.js"), `// Made by tools/host-voice.mjs: the lines each animal has recorded (ids of hostKey, js/host-voice.js). Don't edit by hand.\nexport const HOST_VERSION = "${hash.digest("hex").slice(0, 8)}";\nexport const HOST_LINES = ${JSON.stringify(lists, null, 1)};\n`);
console.log(Math.round(bytes / 1024 / 102.4) / 10, "MB");
