// Joins a lesson's clips into one video for the TV page: at each question a short still moment, where the player pauses and then simply carries on.
// (Going from one video file to the next makes a Fire TV blink black, however well it is hidden: his TV, Dec 27, 2026.)
//   node tv/roku/join.mjs tv/roku/clips/tv/click-along-7e36f1      film.mjs does it by itself for a published lesson. Writes film.mp4 and film.json.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const FPS = 30, STILL = 9, RATE = 48000, ff = (...a) => execFileSync("ffmpeg", ["-y", "-v", "error", ...a], { maxBuffer: 1 << 30 });
export const VIDEO = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "8M", "-bufsize", "12M", "-profile:v", "high", "-level", "4.1", "-g", "60", "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
const probe = (f) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets,extradata_hash", "-show_data_hash", "md5", "-of", "json", f])).streams[0];
export function join(dir) {
  const l = JSON.parse(fs.readFileSync(path.join(dir, "lesson.json"))), work = path.join(dir, ".join"), at = (f) => path.join(work, f); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work);
  try {
    const list = [], sound = [], clips = []; let frames = 0, kind = null;
    const add = (file, sec) => { const p = probe(file), n = Number(p.nb_read_packets); kind ??= p.extradata_hash; if (p.extradata_hash !== kind) throw new Error(`${file} was made another way: film the lesson again`); list.push(`file '${file}'\nduration ${n / FPS}`); const size = Math.round(n / FPS * RATE) * 4, pcm = Buffer.alloc(size); if (sec) sec.copy(pcm, 0, 0, Math.min(size, sec.length)); sound.push(pcm); frames += n; return n; };
    l.clips.forEach((c, i) => {
      const file = path.join(dir, c.video), from = frames / FPS;
      ff("-i", file, "-an", "-c", "copy", at(`v${i}.mp4`)); const n = add(at(`v${i}.mp4`), ff("-i", file, "-vn", "-f", "s16le", "-ar", String(RATE), "-ac", "2", "-")); clips.push({ from, seconds: n / FPS });
      if (i === l.clips.length - 1) return;
      ff("-sseof", "-0.2", "-i", file, "-update", "1", "-vf", "scale=in_range=tv:out_range=full:in_color_matrix=bt709", "-pix_fmt", "yuvj444p", "-q:v", "1", at(`p${i}.jpg`));     // its last picture, held still
      ff("-loop", "1", "-framerate", String(FPS), "-i", at(`p${i}.jpg`), "-frames:v", String(STILL), "-an", ...VIDEO, at(`s${i}.mp4`)); add(at(`s${i}.mp4`));
    });
    fs.writeFileSync(at("list.txt"), list.join("\n")); fs.writeFileSync(at("sound.pcm"), Buffer.concat(sound));
    ff("-f", "concat", "-safe", "0", "-i", at("list.txt"), "-f", "s16le", "-ar", String(RATE), "-ac", "2", "-i", at("sound.pcm"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", path.join(dir, "film.mp4"));
    const made = Number(probe(path.join(dir, "film.mp4")).nb_read_packets); if (made !== frames) throw new Error(`film.mp4 has ${made} pictures, not ${frames}`);
    fs.writeFileSync(path.join(dir, "film.json"), JSON.stringify({ v: 2, id: l.id ?? undefined, title: l.title, kicker: l.kicker, video: "film.mp4", seconds: frames / FPS, still: STILL / FPS, quiz: l.quiz, clips, asks: l.asks }));
    return { frames, mb: fs.statSync(path.join(dir, "film.mp4")).size / 1e6 };
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
}
if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) for (const d of process.argv.slice(2)) { const r = join(path.resolve(d)); console.log(`${path.basename(d)}: one video, ${Math.round(r.frames / FPS)} s, ${r.mb.toFixed(1)} MB`); }
