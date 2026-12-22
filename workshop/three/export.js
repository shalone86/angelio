// The Lesson Studio's video for a 3D lesson (three/README.md), made on its Video tab: this page draws the lesson
// watched straight through, frame by frame (the same drawing as the Preview, at 1280×720, 30 a second), and sends the
// frames and the sound to the studio, where ffmpeg makes lesson.mp4 and its poster (studio/three.mjs). Works in any
// browser that plays the Preview; nothing leaves this Mac.
{
  "use strict";
  const P = window.LessonPlayer, $ = (id) => document.getElementById(id);
  const btn = $("make");
  if (P && btn) {
    const id = new URLSearchParams(location.search).get("id");
    const bar = $("make-bar"), msg = $("make-msg"), stopBtn = $("make-stop");
    const say = (m) => { msg.textContent = m; };
    const tell = (what, extra) => { try { parent.postMessage({ three: what, ...extra }, location.origin); } catch (e) {} };
    const send = (p, body, type) => fetch(`/api/three/export/${p}?id=${encodeURIComponent(id)}`, { method: "POST", headers: { "X-Studio": "1", "Content-Type": type || "application/octet-stream" }, body })
      .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`); return j; });
    let stop = false;

    /** The voice as a 16-bit mono WAV (silence if the page couldn't make the sound). */
    function wav(buf, seconds, rate) {
      const n = Math.ceil(seconds * rate), data = buf ? buf.getChannelData(0) : null;
      const out = new DataView(new ArrayBuffer(44 + n * 2));
      const text = (at, s) => { for (let i = 0; i < s.length; i++) out.setUint8(at + i, s.charCodeAt(i)); };
      text(0, "RIFF"); out.setUint32(4, 36 + n * 2, true); text(8, "WAVE"); text(12, "fmt ");
      out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, rate, true);
      out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); text(36, "data"); out.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) {
        const v = data && i < data.length ? Math.max(-1, Math.min(1, data[i])) : 0;
        out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      }
      return new Blob([out.buffer], { type: "audio/wav" });
    }
    const jpeg = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("This browser couldn't draw a frame."))), "image/jpeg", 0.9));
    // frames go in batches: [4-byte length][JPEG] one after another
    const batch = (blobs) => new Blob(blobs.flatMap((b) => { const n = new DataView(new ArrayBuffer(4)); n.setUint32(0, b.size); return [n.buffer, b]; }));

    btn.addEventListener("click", async () => {
      btn.disabled = true; stopBtn.hidden = false; stop = false; bar.value = 0;
      const W = 1280, H = 720, FPS = 30, TL = P.timeline, N = Math.ceil(TL.duration * FPS);
      let xr = null, started = false;
      try {
        P.pause();
        say("Getting ready…"); tell("progress", { value: 0, text: "Getting ready" });
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const voice = await P.voice();
        await fetch(`/api/three/export/start?id=${encodeURIComponent(id)}&frames=${N}&fps=${FPS}`, { method: "POST", headers: { "X-Studio": "1", "Content-Type": "audio/wav" }, body: wav(voice, TL.duration + 0.5, P.sampleRate) })
          .then(async (r) => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `HTTP ${r.status}`); });
        started = true;
        // a second stage at 1280×720, the clock running straight through (the same as the player's own export)
        const xc = P.newCanvas(W, H);
        xr = new THREE.WebGLRenderer({ canvas: xc, antialias: true, preserveDrawingBuffer: true });
        xr.setPixelRatio(1); xr.setSize(W, H, false); xr.shadowMap.enabled = true; xr.shadowMap.type = THREE.PCFSoftShadowMap;
        const xs = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
        xs.camera.aspect = W / H; xs.camera.updateProjectionMatrix();
        const comp = P.newCanvas(W, H), c2 = comp.getContext("2d"), over = P.newCanvas(W, H), co = over.getContext("2d");   // drawOverlay clears its canvas first, so the words get their own (drawn over the picture)
        let blobs = [];
        for (let i = 0; i < N; i++) {
          if (stop) throw new Error("stopped");
          const ft = i / FPS, st = xs.update(ft, ft);
          xr.render(xs.scene, xs.camera);
          c2.drawImage(xc, 0, 0);
          P.drawOverlay(co, st, ft, { VW: W, scale: 1, camera: xs.camera, stageRef: xs, cc: true, tags: false, live: false, now: ft, video: true });
          c2.drawImage(over, 0, 0);
          blobs.push(await jpeg(comp));
          if (blobs.length === 30 || i === N - 1) {
            await send("frames", batch(blobs)); blobs = [];
            bar.value = (i + 1) / N * 0.97;
            say(`Drawing the video: ${Math.round((i + 1) / FPS)} of ${Math.round(N / FPS)} seconds`);
            tell("progress", { value: bar.value, text: `Drawing the video: ${Math.round((i + 1) / N * 100)}%` });
          }
        }
        say("Putting the sound in…");
        const r = await send("finish", "{}", "application/json");
        bar.value = 1;
        say(`Done: ${Math.floor(TL.duration / 60)}:${String(Math.round(TL.duration % 60)).padStart(2, "0")} of video, ${(r.size / 1e6).toFixed(1)} MB. It's on the Video & approval tab.`);
        tell("done", {});
      } catch (e) {
        if (started) send("cancel", "{}", "application/json").catch(() => {});
        bar.value = 0;
        say(e.message === "stopped" ? "Stopped. Nothing changed." : `That didn't work: ${e.message || e}`);
        tell(e.message === "stopped" ? "stopped" : "error", { message: String(e.message || e) });
      } finally {
        if (xr) { xr.dispose(); xr.forceContextLoss(); }
        btn.disabled = false; stopBtn.hidden = true;
      }
    });
    stopBtn.addEventListener("click", () => { stop = true; });
  }
}
