// A real lesson, before and after (docs/wip/idle.md): node docs/wip/idle-review/lesson-compare.mjs <out-dir> [lesson] [before-commit]
// Makes the lesson's click-along page twice (the studio's own "Save the click-along page"): after.html with the engine
// in the working tree, before.html with core.js as it is on main (his bob, no fidgets). compare.html switches between
// them at the same moment. Needs `npm install` in workshop/.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, id = "celebrate-3d/01-advent", before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node lesson-compare.mjs <out-dir> [course/lesson] [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), W = path.join(repo, "workshop");
const { makeThree } = await import(path.join(W, "studio/three.mjs"));
const httpError = (status, message) => Object.assign(new Error(message), { status });
const api = makeThree({ lessonPath: (i) => path.join(W, "courses", i), audioFile: (dir, name) => [".wav", ".m4a", ".mp3"].map((e) => path.join(dir, "audio", name + e)).find((f) => fs.existsSync(f)), distDir: (i) => path.join(out, ".dist", i), httpError });
// the same page the studio's "Save the click-along page" makes: the lesson (its voice and pictures inside) and the scripts in one file
const { lesson, kits } = JSON.parse(fs.readFileSync(await api.bundle(id), "utf8"));
const T = path.join(W, "three"), esc = (js) => js.replace(/<\/script/gi, "<\\/script"), js = (text) => `<script>\n${esc(text)}\n</script>`, read = (f) => fs.readFileSync(path.join(T, f), "utf8");
const page = (core) => read("page.html")
  .replace("{{TITLE}}", String(lesson.title ?? "").replace(/[&<>"]/g, ""))
  .replace("{{MODE}}", "app")
  .replace("{{LESSON_JSON}}", () => JSON.stringify(lesson).replace(/</g, "\\u003c"))
  .replace(/<script src="\/three\/core\.js[^"]*"><\/script>/, () => js(core))
  .replace(/<script src="\/three\/boba-synth\.js[^"]*"><\/script>/, () => js(read("boba-synth.js")))
  .replace(/<script src="\/three\/vcsl-pack\.js[^"]*"><\/script>/, () => js(read("vcsl-pack.js")))
  .replace(/<script src="\/three\/music\.js[^"]*"><\/script>/, () => js(read("music.js")))
  .replace("{{KITS}}", () => kits.map((k) => js(read(`kits/${k}.js`))).join("\n"))
  .replace(/<script src="\/three\/player\.js[^"]*"><\/script>/, () => js(read("player.js")))
  .replace(/<script src="\/three\/export\.js[^"]*"><\/script>\n?/, "");
const html = page(read("core.js"));
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "after.html"), html);
fs.writeFileSync(path.join(out, "before.html"), page(execSync(`git -C ${repo} show ${before}:workshop/three/core.js`, { maxBuffer: 1 << 26 }).toString()));
fs.copyFileSync(path.join(here, "compare.html"), path.join(out, "index.html"));
fs.rmSync(path.join(out, ".dist"), { recursive: true, force: true });
console.log("built", out, id, (html.length / 1e6).toFixed(1) + " MB a page");
