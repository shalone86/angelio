// Films every lesson on Watch & Sing that has no film yet, or was sent again since its last one, looks each over (check.mjs) and puts it online.
//   node tv/roku/film-all.mjs [--list] [--at-once=3] [--most=20] [--skip=id,id] [--only=id,id] [--keep-here]
// --list only says which. --keep-here films without putting them online. Stopped halfway, it goes on where it was. Log: tv/roku/clips/film-all.log
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { check } from "./check.mjs";
/** Lessons with a dark moment that is meant, each looked at: Who Is God? is dark at "Before anything else existed", until the light comes. */
const DARK = ["who-is-god"];
const HERE = import.meta.dirname, CLIPS = path.join(HERE, "clips/tv"), SITE = "https://angelio.org/watch/", flag = (n, d) => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.split("=")[1] ?? true : d; };
const get = async (u) => { const r = await fetch(`${SITE}${u}?at=${Date.now()}`); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); }, ids = (n) => (flag(n) ? String(flag(n)).split(",") : null);
const [lib, online] = await Promise.all([get("data/library.json"), get("media/tv/index.json")]), only = ids("only"), skip = ids("skip") ?? [], name = (l) => path.basename(l.lesson3d, ".json"), here = (l) => fs.existsSync(path.join(CLIPS, name(l), "film.json"));
const order = lib.courses.flatMap((c) => c.items.map((i) => (typeof i === "string" ? i : i.lesson ?? i.id))), at = (l) => (order.indexOf(l.id) + 1e4) % 1e4;
const todo = lib.lessons.filter((l) => l.lesson3d && !online.films.includes(name(l)) && !skip.includes(l.id) && (!only || only.includes(l.id))).sort((a, b) => at(a) - at(b)).slice(0, +flag("most", 1e4));
console.log(`${todo.length} to do${todo.length ? `: ${todo.map((l) => l.id).join(", ")}` : ""}`); if (flag("list")) process.exit(0);
fs.mkdirSync(CLIPS, { recursive: true }); const log = fs.createWriteStream(path.join(HERE, "clips/film-all.log"), { flags: "a" }), t0 = Date.now(), min = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`;
const run = (...a) => new Promise((ok, no) => { const p = spawn(process.execPath, a, { stdio: ["ignore", "pipe", "pipe"] }); let last = ""; for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { log.write(d); last = (last + d).slice(-400); }); p.on("close", (c) => (c ? no(new Error(last.trim().split("\n").slice(-2).join(" "))) : ok())); });
let up = Promise.resolve(), done = 0; const failed = [], jobs = [...todo];
await Promise.all(Array.from({ length: +flag("at-once", 3) }, async () => { for (let l; (l = jobs.shift());) try {
  if (!here(l)) await run(path.join(HERE, "film.mjs"), l.id, "--pages=2");
  const bad = (await check(name(l))).filter((b) => !(DARK.includes(l.id) && b.startsWith("black "))); if (bad.length) throw new Error(bad.join("; "));             // not put online: look at it first
  if (!flag("keep-here")) await (up = up.catch(() => {}).then(() => run(path.join(HERE, "upload.mjs"), name(l))));   // one after another: each one writes the list
  for (const f of fs.readdirSync(path.join(CLIPS, name(l)))) if (/^(clip|still)-\d+\.(mp4|jpg)$/.test(f)) fs.rmSync(path.join(CLIPS, name(l), f));   // joined into film.mp4: not needed twice
  console.log(`${++done}/${todo.length} ${l.id} (${min()})`);
} catch (e) { failed.push(l.id); console.log(`FAILED ${l.id}: ${e.message}`); } }));
console.log(`${done} done, ${failed.length} failed${failed.length ? `: ${failed.join(", ")}` : ""} (${min()})`); process.exit(failed.length ? 1 : 0);
