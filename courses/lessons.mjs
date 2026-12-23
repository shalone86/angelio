// node courses/lessons.mjs [--check]: the workshop's approved grown-up lessons become the site's lessons.
//   public/data/lessons.json     each lesson's title, course, length, every quotation exactly as the lesson says it
//                                (with its source and link) and its questions: what the pages are made from
//   public/thumbs/<slug>.jpg     its thumbnail (docs/wip/adult-look/thumbs/)
//   public/fonts/                the missal's letters (Spectral, OFL), out of the lesson kit
//   public/media/<slug>.json     its click-along, and public/media/<slug>/ its voice and pictures. These are made, not
//                                kept in git (4 to 6 MB of drawn people each): run this before the site goes up.
// --check: change nothing; fail if lessons.json is not what the workshop's lessons give (npm test).
// Needs the workshop's packages (cd workshop && npm install), so it runs where the workshop runs.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), WORK = path.join(ROOT, "workshop"), PUB = path.join(HERE, "public");
const { loadLesson } = await import(path.join(WORK, "scripts", "lib.mjs"));
const { playerLesson, readTts, readChecked, kitNames } = await import(path.join(WORK, "scripts", "three.mjs"));
const COURSE = "grown-ups-3d", check = process.argv.includes("--check");
const slugOf = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function core(kits) {                                                   // the lesson engine, for a lesson's true length
  const ctx = { console, Math, JSON, Object, Array, Map, Set, Number, String, Error, Symbol }; ctx.globalThis = ctx; vm.createContext(ctx);
  for (const f of ["core.js", ...kits.map((k) => `kits/${k}.js`)]) vm.runInContext(fs.readFileSync(path.join(WORK, "three", f), "utf8"), ctx, { filename: f });
  return ctx.LessonCore;
}
// The same person in more than one scene is written once: a later copy of their drawn cells only says where the first
// is (`{ same: [scene, name, key] }`, scene "" = the lesson's own stage). The page puts them back (tools/lesson3d-sync.mjs).
function once(lesson) {
  const seen = new Map(), rooms = [["", lesson.stage?.cast], ...Object.entries(lesson.stage?.away ?? {}).map(([k, a]) => [k, a.cast])];
  for (const [room, cast] of rooms) for (const [name, p] of Object.entries(cast ?? {})) for (const key of ["cells", "poseCells"]) {
    if (!p?.[key]) continue;
    const s = JSON.stringify(p[key]), first = seen.get(s);
    if (first) p[key] = { same: first }; else seen.set(s, [room, name, key]);
  }
  return lesson;
}
const write = (file, data) => { if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); } };
const dirs = fs.readdirSync(path.join(WORK, "courses", COURSE)).map((l) => path.join(WORK, "courses", COURSE, l)).filter((d) => fs.existsSync(path.join(d, "lesson.yml"))).sort();
const lessons = [];
for (const dir of dirs) {
  const info = loadLesson(dir), L = info.lesson, slug = L.slug;
  if (L.status !== "reviewed") { console.log(`skipped (not approved): ${path.basename(dir)}`); continue; }
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${path.basename(dir)}: its slug must be small letters, numbers and dashes`);
  const files = new Map();                                              // file on the site -> file in the workshop
  const deps = {
    recording: () => null,
    ttsUrl(name) { const f = path.join(dir, "tts", `${name}.m4a`); if (!fs.existsSync(f)) return null; files.set(`${slug}/${name}.m4a`, f); return `media/${slug}/${name}.m4a`; },
    fileUrl(rel) { const f = path.join(dir, rel); if (!/^images\/[\w.-]+$/.test(rel) || !fs.existsSync(f)) return null; files.set(`${slug}/${path.basename(rel)}`, f); return `media/${slug}/${path.basename(rel)}`; },
  };
  const { lesson } = playerLesson(L, readTts(dir), deps, { preview: false, checked: readChecked(dir) });
  const kits = kitNames(lesson).filter((k) => fs.existsSync(path.join(WORK, "three", "kits", `${k}.js`)));
  const seconds = Math.round(core(kits).compile(lesson).duration);
  const sources = Object.fromEntries((L.sources ?? []).map((s) => [s.id, s])), claimQuotes = (L.claims ?? []).flatMap((c) => c.quotes ?? []);
  const quotes = L.sections.filter((s) => s.quote).map((s) => {
    const said = norm(s.say), hit = claimQuotes.find((q) => said.includes(norm(q.text)) || norm(q.text).includes(said)), src = hit && sources[hit.from];
    if (!src) throw new Error(`${slug}: no source found for the quotation "${s.say.slice(0, 50)}…"`);
    return { text: s.say, cite: s.quote.cite, source: src.label, url: src.url };
  });
  const questions = L.sections.filter((s) => s.ask?.recap).map((s) => s.ask.recap.q || s.ask.recap.say);
  lessons.push({ slug, title: L.title, course: L.kicker, courseSlug: slugOf(L.kicker), about: L.excerpt, seconds, quotes, questions });
  const made = JSON.stringify({ v: 1, lesson: once(lesson), kits });
  // Cloudflare takes no file over 25 MiB: say so while there is still room (fewer people, or fewer scenes with new looks)
  if (made.length > 20 * 2 ** 20) console.warn(`${slug}: its click-along is ${(made.length / 2 ** 20).toFixed(1)} MiB; the site takes no file over 25`);
  write(path.join(PUB, "media", `${slug}.json`), made);
  if (!check) {
    fs.rmSync(path.join(PUB, "media", slug), { recursive: true, force: true }); fs.mkdirSync(path.join(PUB, "media", slug), { recursive: true });
    for (const [rel, f] of files) fs.copyFileSync(f, path.join(PUB, "media", rel));
    fs.copyFileSync(path.join(ROOT, "docs", "wip", "adult-look", "thumbs", `${slug}.jpg`), path.join(PUB, "thumbs", `${slug}.jpg`));
    // its course's own thumbnail, when one was made (thumbs/course-<course>.jpg; site.json names it as the course's "image")
    const ct = `course-${slugOf(L.kicker)}.jpg`, from = path.join(ROOT, "docs", "wip", "adult-look", "thumbs", ct);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(PUB, "thumbs", ct));
  }
  console.log(`${slug}: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}, ${quotes.length} quotations, ${questions.length} questions, ${files.size} voice and picture files`);
}
const json = JSON.stringify({ lessons }, null, 2) + "\n", file = path.join(PUB, "data", "lessons.json");
if (check) {
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== json) { console.error("courses/public/data/lessons.json is not what the workshop's lessons give: run node courses/lessons.mjs"); process.exit(1); }
} else {
  write(file, json);
  // the missal's letters, as files (the lesson kit carries them packed inside itself)
  const kit = fs.readFileSync(path.join(WORK, "three", "kits", "missal.js"), "utf8"), at = kit.indexOf("{", kit.indexOf("const FILES"));
  const FILES = vm.runInNewContext("(" + kit.slice(at, kit.indexOf("};", at) + 1) + ")");
  for (const [k, name] of [["regular", "spectral-400"], ["medium", "spectral-500"], ["semibold", "spectral-600"], ["mediumItalic", "spectral-500-italic"]]) fs.writeFileSync(path.join(PUB, "fonts", `${name}.woff2`), Buffer.from(FILES[k], "base64"));
  fs.copyFileSync(path.join(WORK, "three", "fonts", "Spectral-OFL.txt"), path.join(PUB, "fonts", "Spectral-OFL.txt"));
}
console.log(`${lessons.length} lessons${check ? " (checked)" : ""}`);
