// Builds the review page for Read Aloud's stories with questions: node docs/wip/read-stories-review/build.mjs <out-dir>
// index.html (this folder) + stories.json (each draft story's text and questions, from hub/public/data) + the pictures
// (docs/wip/learning-gaps/read-stories-*.png) + app/: the REAL Read Aloud app, so "Play it" runs the real story player.
// The page host serves no /api and no /data: app/index.html gets a small fetch shim that answers the readings and the
// draft questions from app/data/ and says "not here" to every other absolute path. The look (CSS) is the game reviews'.
import fs from "node:fs"; import path from "node:path";
const [out] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir>");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../..");
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const read = (f) => fs.readFileSync(path.join(repo, f));
const fluency = JSON.parse(read("hub/public/data/fluency.json")), drafts = JSON.parse(read("hub/public/data/fluency-quiz.json"));
const stories = Object.entries(drafts).map(([id, d]) => { const p = fluency.passages.find((x) => x.id === id); return { id, title: p.title, level: p.level, pages: p.pages, quiz: d.quiz }; }).filter((s) => s.level >= 5 && s.level <= 6).sort((a, b) => a.level - b.level); // this round: 2nd grade
put("stories.json", JSON.stringify(stories, null, 1));
put("names.json", fs.readFileSync(path.join(here, "names.json")));
const css = read("docs/wip/usher-review/index.html").toString().match(/<style>([\s\S]*?)<\/style>/)[1];
put("index.html", fs.readFileSync(path.join(here, "index.html"), "utf8").replace("/*SHARED-CSS*/", css));
for (const f of fs.readdirSync(path.join(repo, "docs/wip/learning-gaps"))) if (/^read-stories-.*\.png$/.test(f)) put(f, read(`docs/wip/learning-gaps/${f}`));
// the real app
const APP = path.join(repo, "apps/read/public");
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const SHIM = `<script>
  // review page: no server here. The readings and draft questions come from app/data/; other absolute paths: "not here".
  (function () { var real = window.fetch.bind(window), local = { "/data/fluency.json": "data/fluency.json", "/data/fluency-quiz.json": "data/fluency-quiz.json" };
    window.fetch = function (u, o) { var s = String(u && u.url || u); if (s.charAt(0) === "/" ) { var p = s.split("?")[0]; return local[p] ? real(local[p]) : Promise.resolve(new Response("", { status: 404 })); } return real(u, o); }; })();
</script>`;
for (const f of walk(APP)) {
  const rel = path.relative(APP, f);
  if (/^(sw\.js|manifest\.webmanifest)$/.test(rel) || /\.(mp3|wav|m4a)$/.test(rel)) continue;
  let data = fs.readFileSync(f);
  if (rel === "index.html") data = data.toString().replace(/\s*<link rel="(preload|stylesheet|manifest)" href="(https:\/\/angelio\.org[^"]*|manifest\.webmanifest)"[^>]*>/g, "").replace('<main id="app">', `${SHIM}\n  <main id="app">`);
  put(`app/${rel}`, data);
}
put("app/data/fluency.json", read("hub/public/data/fluency.json"));
put("app/data/fluency-quiz.json", read("hub/public/data/fluency-quiz.json"));
console.log("built", out, stories.length, "stories,", stories.reduce((n, s) => n + s.quiz.length, 0), "questions,", walk(path.join(out, "app")).length, "app files");
