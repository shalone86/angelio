// node lesson-times.cjs <course>/<lesson> [out.json]: when each section of a 3D lesson starts and ends (seconds), with
// its cues, as the player has them (the real voice if tts/ is there, else its guess). The JSON feeds lesson-sheets.py.
// Needs the studio running (cd workshop && node studio/server.mjs --no-open).
const { chromium } = require("playwright"), fs = require("fs");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 922 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("http://localhost:5178/three?id=" + process.argv[2]);
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
  await p.waitForTimeout(4000);
  const secs = await p.evaluate(() => LessonPlayer.sections.map((s) => [s.id, +s.t0.toFixed(2), +s.t1.toFixed(2),
    (s.cues || []).map((c) => [+(+c.t).toFixed(2), Object.keys(c).filter((k) => !["t", "at"].includes(k)).join(",")])]));
  for (const s of secs) console.log(s[0].padEnd(13), String(s[1]).padStart(7), String(s[2]).padStart(7), (s[2] - s[1]).toFixed(1).padStart(6), JSON.stringify(s[3]));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(secs.map((s) => [s[0], s[1]])));
  await b.close();
})();
