// Looks a film over before it goes online: right length, sound and picture end together, no black pictures, no long silence, no broken data.
//   node tv/roku/check.mjs click-along-7e36f1 …        nothing named: every film here. film-all.mjs does it by itself.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
const HERE = path.join(import.meta.dirname, "clips/tv"), run = (...a) => new Promise((ok) => execFile(...a, { maxBuffer: 1 << 28 }, (e, o, err) => ok(String(o) + String(err))));
export async function check(name) {
  const dir = path.join(HERE, name), f = path.join(dir, "film.mp4"), l = JSON.parse(fs.readFileSync(path.join(dir, "film.json"))), bad = [];
  const s = JSON.parse(await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,duration,width,height", "-of", "json", f])).streams, v = s.find((x) => x.codec_type === "video"), a = s.find((x) => x.codec_type === "audio");
  if (!v || !a) return [`no ${v ? "sound" : "picture"}`];
  if (v.width !== 1920 || v.height !== 1080) bad.push(`${v.width} x ${v.height}`);
  if (Math.abs(v.duration - l.seconds) > 0.1 || Math.abs(a.duration - v.duration) > 0.1) bad.push(`picture ${v.duration} s, sound ${a.duration} s, plan ${l.seconds} s`);
  if (l.clips.length !== l.asks.length + 1) bad.push(`${l.clips.length} parts, ${l.asks.length} questions`);
  l.asks.forEach((q, i) => { if (q.kind !== "tap" && !q.choices.some((c) => c.right)) bad.push(`question ${i + 1} has no right answer`); });
  const [err, look] = await Promise.all([run("ffmpeg", ["-v", "error", "-threads", "4", "-i", f, "-f", "null", "-"]), run("ffmpeg", ["-hide_banner", "-nostats", "-threads", "4", "-i", f, "-vf", "fps=5,scale=320:-1,blackdetect=d=0.3:pix_th=0.06", "-af", "silencedetect=n=-50dB:d=3.5,volumedetect", "-f", "null", "-"])]);
  if (err.trim()) bad.push(`broken: ${err.trim().slice(0, 120)}`);
  for (const m of look.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)) bad.push(`black ${m[1]} to ${m[2]} s`);
  for (const m of look.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)) bad.push(`silent for ${(+m[2]).toFixed(1)} s, until ${(+m[1]).toFixed(1)} s`);
  const mean = +(/mean_volume: (-?[\d.]+)/.exec(look)?.[1] ?? -99); if (mean < -32) bad.push(`very quiet (${mean} dB)`);
  return bad;
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const all = process.argv.slice(2), names = all.length ? all : fs.readdirSync(HERE).filter((d) => fs.existsSync(path.join(HERE, d, "film.json"))); let bad = 0; const jobs = [...names];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let n; (n = jobs.shift());) { const b = await check(n); if (b.length) bad++; console.log(`${n}: ${b.length ? b.join("; ") : "good"}`); } })); process.exit(bad ? 1 : 0);
}
