// node poster.cjs <id> <out.png> [query]: the studio's poster page for a 3D lesson, photographed at 1280 × 720
const { chromium } = require("playwright");
(async () => {
  const [id, out, q = "poster=1"] = process.argv.slice(2);
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", (e) => console.log("page error:", e.message));
  await p.goto(`http://localhost:5178/three?id=${encodeURIComponent(id)}&${q}`, { waitUntil: "load" });
  await p.waitForTimeout(9000);
  await p.screenshot({ path: out });
  await b.close(); console.log(out);
})();
