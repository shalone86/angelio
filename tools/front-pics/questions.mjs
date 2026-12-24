// The small square pictures inside the learning apps' questions, in place of emoji: apps/<app>/public/things/<name>.webp,
// no shadow, 256 px. Run: PLAYWRIGHT=<path> node tools/front-pics/questions.mjs [app …]
// The app's js/things.js says which emoji each one stands for; hub/test/question-pics.test.js checks they agree.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { scene } from "./draw.mjs";
import { QUESTIONS } from "./question-list.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
if (process.argv[1]?.endsWith("questions.mjs")) {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage();
  await p.goto(`file://${path.join(HERE, "draw.html")}`);
  for (const app of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(QUESTIONS)) {
    const out = path.join(ROOT, `apps/${app}/public/things`); fs.mkdirSync(out, { recursive: true });
    let bytes = 0;
    for (const [name, line] of Object.entries(QUESTIONS[app])) {
      try {
        const u = await p.evaluate(([x]) => window.draw(x, 256, 256), [{ ...scene(line), shadow: false }]), buf = Buffer.from(u.split(",")[1], "base64");
        fs.writeFileSync(path.join(out, `${name}.webp`), buf); bytes += buf.length;
      } catch (e) { console.log(`not drawn: ${name}: ${e.message.split("\n")[0]}`); process.exitCode = 1; }
    }
    console.log(`${app}: ${Object.keys(QUESTIONS[app]).length} pictures, ${Math.round(bytes / 1024)} KB`);
  }
  await b.close();
}
