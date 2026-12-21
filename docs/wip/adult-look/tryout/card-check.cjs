// node card-check.cjs <course>/<lesson> '[{"t": 24}, {"t": 84, "shots": {"try": {"pos": [1.5, 1.85, 1.5], "look": [3.2, 1.25, 1.95]}}}]'
// Where each person's head and feet land on screen (0 to 1, from the top left) at second t, with the lesson's camera
// and with any shots to try. Flags a head a quotation card would cover: VIDEO-CARD (the video: the right 40%, top
// third), phone-card (a phone: the right half, more than half the height), EDGE (out of the picture).
// Needs the studio running (cd workshop && node studio/server.mjs --no-open). Nothing is drawn, so it takes seconds.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 640, height: 460 } });
  p.on("pageerror", (e) => { if (!/reading 'card'/.test(e.message)) console.log("ERR", e.message); });
  await p.goto("http://localhost:5178/three?id=" + process.argv[2]);
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { const S = LessonPlayer.stage, u = S.update; S.update = (t) => u(t, t); LessonPlayer.pause(); });
  const jobs = JSON.parse(process.argv[3]);
  for (const job of jobs) {
    const out = await p.evaluate(async (job) => {
      const c = document.querySelector("#chips button"); c.dataset.t = job.t; c.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
      const S = LessonPlayer.stage, T = S.THREE, cam = S.camera, res = {};
      const heads = () => {
        const o = {};
        for (const [n, f] of Object.entries(S.cast)) {
          let inScene = false; f.group.traverseAncestors((a) => { if (a === S.scene) inScene = true; });
          if (!inScene || !f.group.visible) continue;
          const bx = new T.Box3().setFromObject(f.group), top = new T.Vector3((bx.min.x + bx.max.x) / 2, bx.max.y - 0.16, (bx.min.z + bx.max.z) / 2), ft = new T.Vector3(top.x, bx.min.y, top.z);
          const a = top.clone().project(cam), d = ft.clone().project(cam);
          o[n] = [+((a.x + 1) / 2).toFixed(2), +((1 - a.y) / 2).toFixed(2), +((d.x + 1) / 2).toFixed(2), +((1 - d.y) / 2).toFixed(2), +bx.max.y.toFixed(2)];
        }
        return o;
      };
      res.now = { cam: cam.position.toArray().map((v) => +v.toFixed(2)), heads: heads() };
      for (const [name, s] of Object.entries(job.shots || {})) {
        cam.position.set(...s.pos); cam.lookAt(...s.look); cam.updateMatrixWorld(true);
        res[name] = heads();
      }
      return res;
    }, job);
    const flag = ([x, y]) => (x > 0.585 && y < 0.34 ? " VIDEO-CARD" : "") + (x > 0.44 && y < 0.60 ? " phone-card" : "") + (x < 0.03 || x > 0.97 || y < 0.03 ? " EDGE" : "");
    console.log("t=" + job.t, "cam", JSON.stringify(out.now.cam));
    for (const [k, v] of Object.entries(out)) { const h = k === "now" ? v.heads : v; console.log("  " + k + ": " + Object.entries(h).map(([n, a]) => `${n} head(${a[0]},${a[1]}) feet(${a[2]},${a[3]})${flag(a)}`).join("  ")); }
  }
  await b.close();
})();
