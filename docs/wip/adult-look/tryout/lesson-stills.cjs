// node lesson-stills.cjs <course>/<lesson> <folder> <seconds,seconds,…> [sizes]
// Single video frames of a 3D lesson at the seconds asked, drawn the way the video is (1280×720, cards and captions
// on), in seconds instead of the minutes a whole pass takes: for trying a camera, a light or a mark. Each frame is
// saved as <folder>/frames/f-<second × 10 + 1>.jpg, so cast-sheet.py and lesson-sheets.py read the folder at 10 fps.
// With `sizes`, also prints how tall each person stands (floor to the top of the head) and where, at the first second.
// With `phone` instead, the pictures are the real page on an upright phone (420 wide, moved to each second with its own
// slider): the cards are much bigger there, so every quotation and question needs a look at both sizes.
// Needs the studio running (cd workshop && node studio/server.mjs --no-open).
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [id, dir, list, sizes] = process.argv.slice(2), PHONE = sizes === "phone", W = 1280, H = 720;
(async () => {
  const times = list.split(",").map(Number);
  fs.mkdirSync(path.join(dir, "frames"), { recursive: true });
  const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  if (PHONE) {
    const ph = await br.newPage({ viewport: { width: 420, height: 800 }, deviceScaleFactor: 2 });
    await ph.goto("http://localhost:5178/three?id=" + id);
    await ph.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
    await ph.waitForTimeout(2500); await ph.addStyleTag({ content: "#bigplay{display:none!important}" });
    for (const t of times) {
      await ph.evaluate((t) => { const s = document.getElementById("scrub"); s.value = t; s.dispatchEvent(new Event("input")); }, t);
      await ph.waitForTimeout(900);
      await ph.locator("#stage").screenshot({ path: path.join(dir, "frames", `f-${String(Math.round(t * 10) + 1).padStart(5, "0")}.jpg`), quality: 88 });
    }
    console.log(`${times.length} phone pictures in ${path.join(dir, "frames")}`);
    return br.close();
  }
  const p = await br.newPage({ viewport: { width: 1280, height: 922 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("http://localhost:5178/three?id=" + id);
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  await p.evaluate(async ([W, H]) => {
    const P = LessonPlayer;
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const xc = P.newCanvas(W, H), xr = new THREE.WebGLRenderer({ canvas: xc, antialias: true, preserveDrawingBuffer: true });
    xr.setPixelRatio(1); xr.setSize(W, H, false); xr.shadowMap.enabled = true; xr.shadowMap.type = THREE.PCFSoftShadowMap;
    const xs = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
    xs.camera.aspect = W / H; xs.camera.updateProjectionMatrix();
    const comp = P.newCanvas(W, H), c2 = comp.getContext("2d");
    window.__xs = xs;
    window.__frame = (t) => {
      let st; for (let k = 30; k >= 0; k--) st = xs.update(Math.max(0, t - k * 0.1), Math.max(0, t - k * 0.1));   // three seconds of run-up: eases are where the film has them
      xr.render(xs.scene, xs.camera); c2.drawImage(xc, 0, 0);
      P.drawOverlay(c2, st, t, { VW: W, scale: 1, camera: xs.camera, stageRef: xs, cc: true, tags: false, live: false, now: t, video: true, over: true });
      return comp.toDataURL("image/jpeg", 0.9).slice(23);
    };
  }, [W, H]);
  await p.waitForTimeout(800);
  for (const t of times) {
    await p.evaluate((t) => window.__frame(t), t); await p.waitForTimeout(250);          // once for pictures and fonts to land
    const b64 = await p.evaluate((t) => window.__frame(t), t);
    fs.writeFileSync(path.join(dir, "frames", `f-${String(Math.round(t * 10) + 1).padStart(5, "0")}.jpg`), Buffer.from(b64, "base64"));
  }
  if (sizes) console.log(JSON.stringify(await p.evaluate(() => {
    const out = {}, xs = window.__xs;
    for (const [name, a] of Object.entries(xs.cast || {})) { const g = a.group || a; if (!g.isObject3D) continue; g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g);
      out[name] = { top: +b.max.y.toFixed(2), x: +((b.min.x + b.max.x) / 2).toFixed(2), z: +((b.min.z + b.max.z) / 2).toFixed(2), wide: +(b.max.x - b.min.x).toFixed(2), deep: +(b.max.z - b.min.z).toFixed(2) }; }
    return out;
  })));
  console.log(`${times.length} frames in ${path.join(dir, "frames")}`);
  await br.close();
})().catch((e) => { console.error(e.message || e); process.exit(1); });
