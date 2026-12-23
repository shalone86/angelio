// Finds flicker a child would SEE: draws the same moment twice with a hair's change in the depth settings. Only places where two
// surfaces fight for the front come out different (his note, Dec 22: the underside of the door beam in Mary's house, which
// lesson-flicker-check.cjs passed over). Every 1.5 seconds of the lesson; saves the worst moments with the spots in pink.
// Run with a Studio open: PLAYWRIGHT=<path> STUDIO=http://localhost:5278 node tools/lesson-flicker-look.cjs <out folder> <lesson id>…
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs");
(async () => {
  const [out, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
  await Promise.all(ids.map(async (id) => {
    const p = await b.newPage(); await p.goto(`${process.env.STUDIO || "http://localhost:5278"}/three?id=${id}`); await p.waitForFunction(() => window.LessonPlayer?.timeline);
    const r = await p.evaluate(async () => {
      const P = LessonPlayer; P.pause(); const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas }), W = 960, H = 540;
      const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = false; const gl = R.getContext();
      const read = (near) => { st.camera.near = near; st.camera.aspect = W / H; st.camera.updateProjectionMatrix(); R.render(st.scene, st.camera); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const end = P.sections.at(-1).t1, hits = [];
      for (let t = 1; t < end; t += 1.5) {
        st.update(t, t); const n0 = st.camera.near, a = read(n0), c = read(n0 * 1.013); st.camera.near = n0; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; const mark = [], dif = new Uint8Array(W * H);
        for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 24) dif[i / 4] = 1;
        for (let q = W + 1; q < dif.length - W - 1; q++) if (dif[q] && dif[q - 1] + dif[q + 1] + dif[q - W] + dif[q + W] + dif[q - W - 1] + dif[q - W + 1] + dif[q + W - 1] + dif[q + W + 1] > 1) {   // a dot alone is only an edge being rounded
          n++; const x = q % W, y = H - 1 - Math.floor(q / W); mark.push(q); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (n < 12) continue;
        const k = document.createElement("canvas"); k.width = W; k.height = H; const g = k.getContext("2d"), im = g.createImageData(W, H);
        for (const q of mark) a[q * 4] = 255, a[q * 4 + 1] = 0, a[q * 4 + 2] = 255; for (let y = 0; y < H; y++) im.data.set(a.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0);
        hits.push({ t, n, box: [x0, y0, x1, y1], sec: P.sections.find((s) => t < s.t1).id, png: k.toDataURL("image/png").split(",")[1] });
      }
      return { end, hits };
    });
    console.log(`${id}  ${r.end.toFixed(0)} s\n` + (r.hits.map((h) => `  ${Math.floor(h.t / 60)}:${(h.t % 60).toFixed(1).padStart(4, "0")} ${h.sec}: ${h.n} dots, ${h.box}`).join("\n") || "  nothing flickers"));
    const worst = new Map(); for (const h of r.hits) if (!(worst.get(h.sec)?.n >= h.n)) worst.set(h.sec, h);
    for (const h of worst.values()) fs.writeFileSync(`${out}/${id.split("/").pop().slice(0, 2)}-${String(Math.round(h.t)).padStart(3, "0")}-${h.sec}.png`, Buffer.from(h.png, "base64"));
  }));
  await b.close();
})();
