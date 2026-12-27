// The store's screenshots (1920 x 1080), as a TV shows them: node tools/firetv-shots.mjs (needs Playwright and the internet)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), OUT = "tv/firetv/store/";
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
const page = async (url) => { const p = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 }); await p.addInitScript(() => localStorage.setItem("angelio-pace5", "0")); await p.goto(url, { waitUntil: "load", timeout: 60000 }); return p; };
const game = async (n, at, more, t = 3) => {
  const p = await page("https://angelio.org/watch/which-way/?tv=0"); await p.waitForFunction(() => window.WhichWay?.stage, null, { timeout: 60000 });
  await p.evaluate(([at, more]) => WhichWay.jump(at, more), [at, more]); await p.waitForTimeout(1500);
  for (let i = 0; i < 25 && !(await p.evaluate(() => document.querySelectorAll(".pick").length)); i++) { await p.evaluate(() => { const b = document.getElementById("next"); if (!b.hidden) b.click(); }); await p.waitForTimeout(1000); }
  await p.evaluate(() => { WhichWay.hold = true; }); await p.waitForTimeout(600); await p.evaluate((t) => WhichWay.at(t), t); await p.screenshot({ path: `${OUT}shot-${n}.png` }); await p.close(); console.log(n, at);
};
const lesson = async () => {
  const p = await page("https://angelio.org/watch/lesson3d.html?src=media/studio/2026/12/click-along-368e85.json&tv=0"); await p.waitForFunction(() => window.LessonPlayer, null, { timeout: 60000 }); await p.evaluate(() => document.body.classList.add("full"));
  await p.evaluate(() => { const P = LessonPlayer, s = P.steps.find((x) => x.ask.kind !== "tap"), r = document.getElementById("scrub"); r.value = s.waitAt - 3; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); document.getElementById("play").click(); });
  await p.waitForFunction(() => LessonPlayer.waiting, null, { timeout: 60000 }); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}shot-2.png` }); await p.close(); console.log("2 lesson");
};
const home = async () => { const p = await page("https://angelio.org/watch/?tv=1"); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}shot-1.png` }); await p.close(); console.log("1 home"); };
await Promise.all([home(), lesson(), game(3, "road", { sex: "boy", rite: "west" }), game(4, "met", { sex: "boy", rite: "west" })]);
await b.close();
