// Finds a song's beat and puts it in the library, for an animated song (the Studio's "Find the beat" does the same in the browser).
//   node apps/watch/tools/song-beats.mjs <audio file>                    prints the beat (bpm, offset, beats, duration)
//   node apps/watch/tools/song-beats.mjs <audio file> --id <song id>     also saves it in apps/watch/public/data/library.json
// Needs ffmpeg. Saving only touches the song's player.bpm / offset / beats / duration: his words, characters and colors stay.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { detectBeats } from "../../../hub/public/js/song-beats.js";
import { cleanPlayer } from "../../../hub/public/js/song-data.js";

const LIB = new URL("../public/data/library.json", import.meta.url);
const [file, ...rest] = process.argv.slice(2);
if (!file) { console.error("Usage: node song-beats.mjs <audio file> [--id <song id>]"); process.exit(1); }
const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "11025", "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
const found = detectBeats(new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4)), 11025);
console.log(`${found.bpm} BPM, first beat at ${found.offset} s, ${found.beats.length} beats over ${found.duration} s`);
const id = rest[rest.indexOf("--id") + 1];
if (rest.includes("--id") && id) {
  const lib = JSON.parse(fs.readFileSync(LIB, "utf8"));
  const song = lib.songs.find((s) => s.id === id);
  if (!song) { console.error(`No song “${id}” in the library.`); process.exit(1); }
  song.player = { ...(song.player ?? {}), bpm: found.bpm, offset: found.offset, beats: found.beats, duration: Math.round(found.duration * 10) / 10 };
  if (!cleanPlayer(song.player)) { console.error("That didn't make a usable player."); process.exit(1); }
  fs.writeFileSync(LIB, JSON.stringify(lib, null, 1) + "\n");
  console.log(`Saved in the library for “${song.title}”.`);
}
