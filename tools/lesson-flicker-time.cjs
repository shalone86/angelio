// Finds what BLINKS from one drawn frame to the next, which lesson-flicker-look.cjs can't see: shadows that crawl or swim, see-through
// things that trade places, a thing that is there every other frame, blocks too fine for a moving camera. Draws the lesson as the
// player does (its shadows, its smoothing) and takes four frames 1/30 s apart: a dot that goes there and back again and there is a
// blink; a thing that moves only goes. TV=1 looks at a TV's quick shadows. Fire, water and shimmer do blink a little on purpose: look at the pictures.
// Run with a Studio open: PLAYWRIGHT=<path> STUDIO=http://localhost:5278 node tools/lesson-flicker-time.cjs <out folder> <lesson id>…
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs");
(async () => {
  const [out, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
  await Promise.all(ids.map(async (id) => {
    const p = await b.newPage(); await p.goto(`${process.env.STUDIO || "http://localhost:5278"}/three?id=${id}`); await p.waitForFunction(() => window.LessonPlayer?.timeline);
    const r = await p.evaluate(async (TV) => {
      const P = LessonPlayer; P.pause(); const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas }), W = 960, H = 540;
      const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; const pace = LessonCore.pace(THREE, R, { changed() {}, tv: TV }); R.setPixelRatio(1); R.setSize(W, H, false); const gl = R.getContext();
      st.camera.aspect = W / H; st.camera.updateProjectionMatrix();
      const draw = (t) => { pace.ready(t * 1000, st.scene); st.update(t, t); R.render(st.scene, st.camera); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const end = P.sections.at(-1).t1, hits = [], far = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      for (let t = 1; t < end; t += 2.5) {
        draw(t - 2 / 30); draw(t - 1 / 30); const at = st.camera.position.clone(); st.update(t + 0.1, t + 0.1); if (st.camera.position.distanceTo(at) > 0.012) continue;   /* the camera is on its way: a stripe sliding past a dot is no blink */ const [a, b, c, d] = [0, 1, 2, 3].map((k) => draw(t + k / 30)), dif = new Uint8Array(W * H);
        for (let i = 0; i < a.length; i += 4) if (far(a, b, i) > 45 && far(b, c, i) > 45 && far(c, d, i) > 45 && far(a, c, i) < 20 && far(b, d, i) < 20) dif[i / 4] = 1;
        const mark = []; let x0 = W, x1 = 0, y0 = H, y1 = 0;
        for (let q = W + 1; q < dif.length - W - 1; q++) if (dif[q] && dif[q - 1] + dif[q + 1] + dif[q - W] + dif[q + W] > 0) { mark.push(q); const x = q % W, y = H - 1 - Math.floor(q / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (mark.length < 12) continue;
        const k = document.createElement("canvas"); k.width = W; k.height = H; const g = k.getContext("2d"), im = g.createImageData(W, H);
        for (const q of mark) a[q * 4] = 255, a[q * 4 + 1] = 0, a[q * 4 + 2] = 255; for (let y = 0; y < H; y++) im.data.set(a.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0);
        hits.push({ t, n: mark.length, box: [x0, y0, x1, y1], sec: P.sections.find((s) => t < s.t1).id, png: k.toDataURL("image/png").split(",")[1] });
      }
      return { end, hits };
    }, process.env.TV === "1");
    console.log(`${id}  ${r.end.toFixed(0)} s\n` + (r.hits.map((h) => `  ${Math.floor(h.t / 60)}:${(h.t % 60).toFixed(1).padStart(4, "0")} ${h.sec}: ${h.n} dots, ${h.box}`).join("\n") || "  nothing blinks"));
    const worst = new Map(); for (const h of r.hits) if (!(worst.get(h.sec)?.n >= h.n)) worst.set(h.sec, h);
    for (const h of worst.values()) fs.writeFileSync(`${out}/${id.replace("/", "~").slice(0, 34)}-${String(Math.round(h.t)).padStart(3, "0")}-${h.sec}.png`, Buffer.from(h.png, "base64"));
  }));
  setTimeout(() => process.exit(0), 3000); await b.close(); process.exit(0);   // (Chrome sometimes never answers)
})();
