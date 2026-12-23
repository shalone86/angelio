// A whole 3D lesson as a video WITH its sound (voice and music), for a look before the real video is made.
//   node lesson-video.cjs <course>/<lesson> <work folder> <out.mp4> [frames a second = 10; 30 is the real video]
//   SOUND=1 …   only the sound (<work folder>/sound.wav)       FRAMES=1 …   keep the frames already drawn
// It draws the way the studio's "Make the video" does (workshop/three/export.js: a second stage at 1280×720, the clock
// straight through, cards and captions as the video has them) and joins it the same way, but with three browsers at
// once and no studio page to click, so it also runs on a cloud machine with no graphics card: about 7 frames a
// second there, so 30 a second (the real video) takes about half an hour for a 6:40 lesson; 2 a second (a look at
// every scene) takes two minutes.
// Needs the studio running (cd workshop && node studio/server.mjs --no-open).
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process");
const [id, work, out, fpsArg, a, b] = process.argv.slice(2);
const FPS = +(fpsArg || 10), W = 1280, H = 720, frameDir = path.join(work, "frames");

async function open() {
  const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await br.newPage({ viewport: { width: 1280, height: 922 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto("http://localhost:5178/three?id=" + id);
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 });
  await p.waitForTimeout(4000);
  await p.evaluate(() => LessonPlayer.pause());
  return { br, p };
}

/** One browser draws frames from..to (counted from 0) into frames/f-00001.jpg… */
async function frames(from, to) {
  const { br, p } = await open();
  await p.evaluate(async ([W, H]) => {
    const P = LessonPlayer;
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const xc = P.newCanvas(W, H), xr = new THREE.WebGLRenderer({ canvas: xc, antialias: true, preserveDrawingBuffer: true });
    xr.setPixelRatio(1); xr.setSize(W, H, false); xr.shadowMap.enabled = true; xr.shadowMap.type = THREE.PCFSoftShadowMap;
    const xs = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
    xs.camera.aspect = W / H; xs.camera.updateProjectionMatrix();
    const comp = P.newCanvas(W, H), c2 = comp.getContext("2d");
    window.__frame = (ft, draw) => {
      const st = xs.update(ft, ft);
      if (!draw) return "";
      xr.render(xs.scene, xs.camera); c2.drawImage(xc, 0, 0);
      P.drawOverlay(c2, st, ft, { VW: W, scale: 1, camera: xs.camera, stageRef: xs, cc: true, tags: false, live: false, now: ft, video: true, over: true });
      return comp.toDataURL("image/jpeg", 0.92).slice(23);
    };
  }, [W, H]);
  await p.waitForTimeout(1000);
  // the three seconds before, not drawn: whatever eases (a camera, a turning head) is where the whole film would have it
  for (let i = Math.max(0, from - 3 * FPS); i < from; i++) await p.evaluate((ft) => window.__frame(ft, false), i / FPS);
  for (let i = from; i < to; i++) {
    const file = path.join(frameDir, `f-${String(i + 1).padStart(5, "0")}.jpg`);
    if (fs.existsSync(file)) { await p.evaluate((ft) => window.__frame(ft, false), i / FPS); continue; }
    fs.writeFileSync(file, Buffer.from(await p.evaluate((ft) => window.__frame(ft, true), i / FPS), "base64"));
    if ((i - from) % 50 === 0) console.log(`frame ${i + 1} (${from + 1} to ${to}) ${new Date().toISOString().slice(11, 19)}`);
  }
  console.log("done");
  await br.close();
}

(async () => {
  if (a != null) return frames(+a, +b);
  fs.mkdirSync(frameDir, { recursive: true });
  const { br, p } = await open();
  const dur = await p.evaluate(() => LessonPlayer.timeline.duration), N = Math.ceil(dur * FPS);
  // the sound the video gets: the voice at its sections with the music under it (player.js makeExportSound), as a WAV
  const n = await p.evaluate(async () => { const s = await LessonPlayer.voice(); window.__pcm = s ? s.getChannelData(0) : null; return s ? s.length : 0; });
  const rate = await p.evaluate(() => LessonPlayer.sampleRate), parts = [];
  for (let i = 0; i < n; i += rate * 20) {
    parts.push(Buffer.from(await p.evaluate(([i, m]) => {
      const x = window.__pcm.subarray(i, i + m), o = new Int16Array(x.length);
      for (let k = 0; k < x.length; k++) o[k] = Math.max(-1, Math.min(1, x[k])) * 32767;
      const u = new Uint8Array(o.buffer); let s = "";
      for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768));
      return btoa(s);
    }, [i, rate * 20]), "base64"));
  }
  await br.close();
  const data = Buffer.concat(parts), head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + data.length, 4); head.write("WAVEfmt ", 8); head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(work, "sound.wav"), Buffer.concat([head, data]));
  console.log(`${dur.toFixed(1)} s: ${N} frames at ${FPS} a second; sound ${n ? `made (${(n / rate).toFixed(1)} s)` : "MISSING"}`);
  if (process.env.SOUND) return;
  if (!process.env.FRAMES) for (const f of fs.readdirSync(frameDir)) fs.rmSync(path.join(frameDir, f));
  const K = 3, cuts = [...Array(K + 1).keys()].map((k) => Math.round(N * k / K));
  await Promise.all(cuts.slice(0, K).map((from, k) => new Promise((ok, no) => {
    const log = fs.openSync(path.join(work, `log-${k + 1}.txt`), "w");
    spawn(process.execPath, [__filename, id, work, out, String(FPS), String(from), String(cuts[k + 1])], { stdio: ["ignore", log, log] })
      .on("exit", (code) => (code ? no(new Error(`browser ${k + 1} stopped (${work}/log-${k + 1}.txt)`)) : ok()));
  })));
  const rateOut = 30 % FPS === 0 ? 30 : 24 % FPS === 0 ? 24 : FPS;   // whole repeats of each frame, at a rate every player knows
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frameDir, "f-%05d.jpg"), "-i", path.join(work, "sound.wav"),
    "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(rateOut),
    "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out]);   // as studio/three.mjs joins it
  console.log(`${out}: ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
