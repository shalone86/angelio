// lesson-compare.cjs <out folder> <lesson>…: is anything different, or gone, after an engine or kit change? Two studios: OLD (the
// version that is live) and NEW. The same ten moments of each lesson in both; says where more than 1 dot in 300 changed clearly and
// saves old and new side by side. PLAYWRIGHT=… OLD=http://localhost:5196 NEW=http://localhost:5195
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs");
const [, , out, ...ids] = process.argv;
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
  for (const id of ids) try {
    const pages = await Promise.all([process.env.OLD, process.env.NEW].map(async (u) => {
      const p = await b.newPage(); await p.goto(`${u}/three?id=${id}`); await p.waitForFunction(() => window.LessonPlayer?.timeline);
      await p.evaluate(() => {
        const P = LessonPlayer, W = 480, H = 270; P.pause(); const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas }), R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        R.shadowMap.enabled = true; LessonCore.pace(THREE, R, { changed() {} }); R.setPixelRatio(1); R.setSize(W, H, false); st.camera.aspect = W / H; st.camera.updateProjectionMatrix();
        window.long = P.timeline.duration ?? P.timeline.end ?? 240; window.shot = (t) => { for (const k of [t - 0.2, t]) st.update(k, k); R.render(st.scene, st.camera); return R.domElement.toDataURL("image/png"); };
      }); return p;
    }));
    const long = await pages[0].evaluate(() => window.long), bad = [];
    for (let i = 0; i < 10; i++) {
      const t = Math.round((i + 0.5) / 10 * long * 2) / 2, [x, y] = await Promise.all(pages.map((p) => p.evaluate((t) => window.shot(t), t)));
      const r = await pages[1].evaluate(async ([x, y]) => {
        const im = await Promise.all([x, y].map((s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; }))), c = document.createElement("canvas"); c.width = 960; c.height = 270; const g = c.getContext("2d");
        g.drawImage(im[0], 0, 0); g.drawImage(im[1], 480, 0); const a = g.getImageData(0, 0, 480, 270).data, d = g.getImageData(480, 0, 480, 270).data; let n = 0;
        for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - d[i]) + Math.abs(a[i + 1] - d[i + 1]) + Math.abs(a[i + 2] - d[i + 2]) > 60) n++; return [n, n > 432 ? c.toDataURL("image/png") : ""];
      }, [x, y]);
      if (r[0] > 432) { bad.push(`${r[0]} ${t}`); fs.writeFileSync(`${out}/${id.replace("/", "~").slice(0, 44)}-${t}.png`, Buffer.from(r[1].split(",")[1], "base64")); }
    }
    console.log(`${id}: ${bad.length ? bad.map((q) => `CHANGED ${q.split(" ")[0]} dots at ${q.split(" ")[1]}s`).join("; ") : "same"}`); await Promise.all(pages.map((p) => p.close()));
  } catch (e) { console.log(`${id}: ERROR ${e.message.slice(0, 120)}`); }
  setTimeout(() => process.exit(0), 3000); await b.close(); process.exit(0);   // (Chrome sometimes never answers)
})();
