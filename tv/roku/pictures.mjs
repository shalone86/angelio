// The Roku app's pictures, from the site's own icon: node tv/roku/pictures.mjs (needs playwright-core, or PLAYWRIGHT=<its folder>, and Google Chrome)
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright-core"), I = "tv/roku/app/images/";
const svg = fs.readFileSync("hub/public/icon.svg", "utf8"), font = fs.readFileSync("hub/public/fonts/baloo2-400-800.woff2").toString("base64");
const face = `@font-face{font-family:B;src:url(data:font/woff2;base64,${font});font-weight:400 800}*{box-sizing:border-box}body{margin:0;overflow:hidden}`;
const sky = "background:linear-gradient(#5bb4ff,#bfe3ff);display:flex;align-items:center;justify-content:center;color:#fff";
const tile = (w, h) => `<style>${face}body{width:${w}px;height:${h}px;${sky};flex-direction:column;font:800 ${h * 0.24}px/1 B;text-shadow:0 ${h * 0.012}px 0 #3f8fc4}svg{width:${h * 0.6}px;height:${h * 0.6}px;margin:${h * -0.06}px 0 ${h * -0.03}px}svg rect{fill:none}</style>${svg}<span>Angelio</span>`;
const splash = (w, h) => `<style>${face}body{width:${w}px;height:${h}px;${sky};font:800 ${h * 0.2}px/1 B;text-shadow:0 ${h * 0.01}px 0 #3f8fc4}svg{width:${h * 0.42}px;height:${h * 0.42}px;margin-left:${h * -0.06}px}svg rect{fill:none}</style>${svg}<span>Angelio</span>`;
// 9-patches: the black line on the top and left edges says what stretches
const nine = (n, r, body) => `<style>body{margin:0}</style><svg width="${n + 2}" height="${n + 2}" shape-rendering="auto">${body}<g shape-rendering="crispEdges" fill="#000"><rect x="${1 + r}" y="0" width="${n - 2 * r}" height="1"/><rect x="0" y="${1 + r}" width="1" height="${n - 2 * r}"/><rect x="${1 + r}" y="${n + 1}" width="${n - 2 * r}" height="1"/><rect x="${n + 1}" y="${1 + r}" width="1" height="${n - 2 * r}"/></g></svg>`;
const shape = (n, body) => `<style>${face}</style><svg width="${n}" height="${n}" viewBox="0 0 ${n} ${n}" style="display:block">${body}</svg>`;
const all = [
  ["icon-fhd.png", 540, 405, tile(540, 405)], ["icon-hd.png", 290, 218, tile(290, 218)],
  ["splash-fhd.jpg", 1920, 1080, splash(1920, 1080)], ["splash-hd.jpg", 1280, 720, splash(1280, 720)], ["splash-sd.jpg", 720, 480, splash(720, 480)],
  ["card.9.png", 66, 66, nine(64, 28, `<rect x="1" y="1" width="64" height="64" rx="27" fill="#fff"/>`), 1],
  ["ring.9.png", 90, 90, nine(88, 40, `<rect x="6" y="6" width="78" height="78" rx="35" fill="none" stroke="#fff" stroke-width="10"/>`), 1],
  ["dot.png", 48, 48, shape(48, `<circle cx="24" cy="24" r="23" fill="#fff"/>`), 1],
  ["tick.png", 48, 48, shape(48, `<path d="M13 25l8 8 14-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`), 1],
  ["circle.png", 240, 240, shape(240, `<circle cx="120" cy="120" r="108" fill="none" stroke="#1e0f32" stroke-opacity=".45" stroke-width="20"/><circle cx="120" cy="120" r="108" fill="none" stroke="#fff4e0" stroke-width="12"/>`), 1],
  ["ok.png", 150, 150, shape(150, `<circle cx="75" cy="80" r="66" fill="#0a0514" fill-opacity=".35"/><circle cx="75" cy="73" r="66" fill="#6a2fa3"/><circle cx="75" cy="73" r="60" fill="none" stroke="#fff" stroke-width="6"/><text x="75" y="95" text-anchor="middle" font-family="B" font-weight="800" font-size="60" fill="#fff">OK</text>`), 1],
  ["pause.png", 200, 200, shape(200, `<circle cx="100" cy="100" r="98" fill="#140c20" fill-opacity=".7"/><rect x="64" y="58" width="24" height="84" rx="8" fill="#fff"/><rect x="112" y="58" width="24" height="84" rx="8" fill="#fff"/>`), 1],
  ["star.png", 180, 180, shape(180, `<path d="M90 14l23 48 53 7-39 37 10 53-47-26-47 26 10-53-39-37 53-7z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>`), 1],
];
const b = await chromium.launch({ channel: "chrome" }), p = await b.newPage();
for (const [file, width, height, html, clear] of all) {
  await p.setViewportSize({ width, height }); await p.setContent(html); await p.evaluate(() => document.fonts.ready.then(() => document.fonts.load("800 20px B")));
  await p.screenshot({ path: I + file, omitBackground: !!clear, ...(file.endsWith("jpg") ? { type: "jpeg", quality: 88 } : {}) });
}
await b.close();
