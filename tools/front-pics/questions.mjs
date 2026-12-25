// The small square pictures inside the learning apps' questions, in place of emoji: apps/<app>/public/things/<name>.webp,
// no shadow, 256 px. Run: PLAYWRIGHT=<path> node tools/front-pics/questions.mjs [app …]
// The app's js/things.js says which emoji each one stands for; hub/test/question-pics.test.js checks they agree.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { scene } from "./draw.mjs";
import { QUESTIONS } from "./question-list.mjs";

/** Cut away the empty edges (in the page), for pictures whose length matters. */
const trim = async (u) => {
  const im = new Image(); im.src = u; await im.decode();
  const c = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height }), g = c.getContext("2d"); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = Object.assign(document.createElement("canvas"), { width: x1 - x0 + 1, height: y1 - y0 + 1 }); o.getContext("2d").drawImage(c, -x0, -y0);
  return o.toDataURL("image/webp", 0.92);
};
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
if (process.argv[1]?.endsWith("questions.mjs")) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage();
  await p.goto(`file://${path.join(HERE, "draw.html")}`);
  const done = new Map();
  for (const app of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(QUESTIONS)) {
    const out = path.join(ROOT, `apps/${app}/public/things`); fs.mkdirSync(out, { recursive: true });
    let bytes = 0;
    for (const [name, spec] of Object.entries(QUESTIONS[app])) {
      const [line, w = 256, h = 256] = [].concat(spec), key = JSON.stringify(spec);
      if (done.has(key)) { fs.writeFileSync(path.join(out, `${name}.webp`), done.get(key)); bytes += done.get(key).length; continue; } // drawn for another app already
      try {
        const u = await p.evaluate(([x, w, h]) => window.draw(x, w, h), [{ ...scene(line), shadow: false }, w, h]), buf = Buffer.from((Array.isArray(spec) ? await p.evaluate(trim, u) : u).split(",")[1], "base64");
        fs.writeFileSync(path.join(out, `${name}.webp`), buf); done.set(key, buf); bytes += buf.length;
      } catch (e) { console.log(`not drawn: ${name}: ${e.message.split("\n")[0]}`); process.exitCode = 1; }
    }
    console.log(`${app}: ${Object.keys(QUESTIONS[app]).length} pictures, ${Math.round(bytes / 1024)} KB`);
  }
  await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit(); // Chrome sometimes never answers close()
}
