// Puts filmed lessons (tv/roku/clips/tv/) online, checks every file there, and only then lists them, so the TVs never find half a lesson.
// index.json: films, every film there; of, the newest film of each lesson, by the lesson's id: it plays until a lesson sent again is filmed again.
//   node tv/roku/upload.mjs [click-along-7e36f1 …]     nothing named: every lesson filmed here that isn't online yet. Needs `npx wrangler login`.
import fs from "node:fs";
import { execFile } from "node:child_process";
const HERE = new URL("./clips/tv/", import.meta.url).pathname, ROOT = new URL("../../", import.meta.url).pathname, SITE = "https://angelio.org/watch/media/tv/";
const type = (f) => f.endsWith(".mp4") ? "video/mp4" : f.endsWith(".jpg") ? "image/jpeg" : "application/json";
const put = (key, file) => new Promise((ok, no) => execFile("npx", ["wrangler", "r2", "object", "put", `watch-media/tv/${key}`, "--file", file, "--content-type", type(key), "--remote"], { cwd: ROOT }, (e, o, err) => (e ? no(new Error(`${key}: ${String(err || o || e.message).slice(-300)}`)) : ok())));
const again = async (fn) => { for (let n = 1; ; n++) try { return await fn(); } catch (e) { if (n === 3) throw e; } };
const now = await fetch(`${SITE}index.json?at=${Date.now()}`), list = now.ok ? await now.json() : now.status === 404 ? {} : null, online = list?.films ?? [];
if (!list) throw new Error(`The list online couldn't be read (${now.status}): nothing was sent.`);
const all = fs.readdirSync(HERE).filter((d) => fs.existsSync(`${HERE}${d}/film.json`)), named = process.argv.slice(2), todo = (named.length ? named : all).filter((d) => !online.includes(d));
const jobs = todo.flatMap((d) => [`${d}/film.mp4`, `${d}/film.json`]);
const of = { ...list.of }; for (const d of [...online, ...todo]) { const id = fs.existsSync(`${HERE}${d}/film.json`) && JSON.parse(fs.readFileSync(`${HERE}${d}/film.json`)).id; if (id) of[id] = d; }
let sent = 0; await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = jobs.shift()); sent++) await again(async () => {
  await put(f, HERE + f); const mine = fs.readFileSync(HERE + f), text = f.endsWith(".json"), r = await fetch(SITE + f, { method: text ? "GET" : "HEAD" });   // (text comes compressed, without its size: compared whole)
  if (!r.ok || (text ? await r.text() !== String(mine) : Number(r.headers.get("content-length")) !== mine.length)) throw new Error(`${f}: online it isn't the same (${r.status})`);
}); }));
if (todo.length) { const file = `${HERE}.index.json`; fs.writeFileSync(file, JSON.stringify({ ...list, films: [...online, ...todo], of })); await again(() => put("index.json", file)); fs.rmSync(file); }
console.log(`${todo.length} lessons, ${sent} files sent and checked; ${online.length + todo.length} filmed lessons online`);
