// node collide.cjs <course>/<lesson>: the engine's own check (stage.collisions) for a whole lesson: who walks or stands
// inside someone or something, and when. [] means nobody. Needs the studio running.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 640, height: 460 } });
  p.on("pageerror", (e) => { if (!/reading 'card'/.test(e.message)) console.log("ERR", e.message); });
  await p.goto("http://localhost:5178/three?id=" + process.argv[2]);
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
  await p.waitForTimeout(5000);
  const out = await p.evaluate(() => { LessonPlayer.pause(); const r = LessonPlayer.stage.collisions(); return r; });
  console.log(JSON.stringify(out, null, 1).slice(0, 4000));
  await b.close();
})();
