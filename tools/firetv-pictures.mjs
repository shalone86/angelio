// The Fire TV app's pictures from the site's own icon: node tools/firetv-pictures.mjs (needs Playwright)
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const svg = fs.readFileSync("hub/public/icon.svg", "utf8"), font = fs.readFileSync("hub/public/fonts/baloo2-400-800.woff2").toString("base64"), R = "tv/firetv/res/";
const wide = (w, h) => `<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${font});font-weight:400 800}body{margin:0;width:${w}px;height:${h}px;background:linear-gradient(#5bb4ff,#bfe3ff);display:flex;align-items:center;justify-content:center;gap:${h * 0.02}px;font:800 ${h * 0.28}px B;color:#fff;text-shadow:0 ${h * 0.02}px 0 #3f8fc4}svg{width:${h * 0.56}px;height:${h * 0.56}px;margin-left:${h * -0.08}px}svg rect{fill:none}</style>${svg}<span>Angelio</span>`;
const square = (s) => `<style>body{margin:0}svg{width:${s}px;height:${s}px;display:block}</style>${svg}`;
const b = await chromium.launch(); fs.mkdirSync("tv/firetv/store", { recursive: true });
for (const [file, w, h, html, clear] of [[`${R}drawable-nodpi/banner.png`, 640, 360, wide(640, 360)], [`${R}mipmap-xhdpi/icon.png`, 192, 192, square(192), true], ["tv/firetv/store/icon-512.png", 512, 512, square(512), true], ["tv/firetv/store/icon-114.png", 114, 114, square(114), true], ["tv/firetv/store/tv-icon-1280x720.png", 1280, 720, wide(1280, 720)]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100); await p.screenshot({ path: file, omitBackground: !!clear }); await p.close(); console.log(file);
}
await b.close();
