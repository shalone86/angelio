// node pose-shot.cjs <out.png> "<query>" [w] [h]: one picture of pose-preview.html (no studio needed). Queries: README.
const { chromium } = require("playwright"); const path = require("path");
(async () => {
  const [out, query = "", w = 1600, h = 700] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto("file://" + path.join(__dirname, "pose-preview.html") + "?w=" + w + "&h=" + h + "&" + query);
  await p.waitForFunction(() => document.title === "ready", null, { timeout: 120000 });
  await p.waitForTimeout(300);
  await (await p.$("#c")).screenshot({ path: out });
  await b.close();
})();
