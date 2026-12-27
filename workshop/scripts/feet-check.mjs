// Whose feet were in the ground, lesson by lesson: how far `footing` (three/core.js) lifts each person onto the path or step under them.
// node scripts/feet-check.mjs [part/parts] [seconds]   (needs a page server on the repo's copy of the engine: BASE=http://localhost:9200/watch/)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { loadLesson } from "./lib.mjs";
import { playerLesson, readTts, kitNames } from "./three.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), ".."), BASE = process.env.BASE ?? "http://localhost:9200/watch/";
const [part, of] = (process.argv[2] ?? "1/1").split("/").map(Number), stop = Date.now() + 1000 * (process.argv[3] ?? 90), skip = +(process.env.SKIP ?? 0);
const dirs = fs.readdirSync(path.join(ROOT, "courses")).flatMap((c) => { const d = path.join(ROOT, "courses", c); return fs.statSync(d).isDirectory() ? fs.readdirSync(d).map((l) => path.join(d, l)).filter((l) => fs.existsSync(path.join(l, "lesson.yml"))) : []; }).filter((_, i) => i % of === part - 1).slice(skip);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let n = skip;
for (const dir of dirs) {
  if (Date.now() > stop) break; n++;
  const info = loadLesson(dir); if (!info.three) continue;
  const deps = { recording: () => null, ttsUrl: () => null, fileUrl: () => null }, { lesson } = playerLesson(info.lesson, readTts(dir), deps, { preview: false }), page = await browser.newPage({ viewport: { width: 200, height: 120 } });
  try {
    await page.route("**/feet-check.html", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><title>feet</title>" }));
    await page.goto(BASE + "feet-check.html");
    for (const f of ["vendor/three-r128.min.js", "js/lesson3d/core.js", ...kitNames(info.lesson).map((k) => `js/lesson3d/kits/${k}.js`)]) await page.addScriptTag({ url: BASE + f });
    const out = await page.evaluate((lesson) => {
      const st = LessonCore.buildStage(THREE, lesson, { images: {} }), D = st.timeline.duration, best = {}, sp = [lesson.stage, ...Object.values(lesson.stage.away ?? {})];
      for (let k = 0; k < 24; k++) {
        const t = D * (k + 0.5) / 24, y = () => Object.fromEntries(Object.entries(st.cast).filter(([, a]) => a.group.visible).map(([n, a]) => [n, a.group.position.y]));
        for (const s of sp) s.footing = true; st.update(t, t); const up = y(); for (const s of sp) s.footing = false; st.update(t, t); const flat = y();
        for (const n in up) { const d = up[n] - (flat[n] ?? up[n]), key = (st.cast[n].place ? lesson.stage.away[st.cast[n].place].set : lesson.stage.set); if (d > 0.012 && d > (best[key]?.d ?? 0)) best[key] = { d: +d.toFixed(3), n, t: +t.toFixed(1), y: +flat[n].toFixed(2) }; }
      }
      return best;
    }, lesson);
    for (const [set, b] of Object.entries(out)) console.log(`${path.relative(path.join(ROOT, "courses"), dir)} | ${set} | ${b.n} up ${(b.d * 100).toFixed(1)} cm @${b.t}s (stood at ${b.y})`);
  } catch (e) { console.log(`${path.basename(dir)} ERROR ${e.message.slice(0, 160).replace(/\n/g, " ")}`); }
  await page.close();
}
console.log(`done ${n}/${dirs.length + skip}`); await browser.close();
