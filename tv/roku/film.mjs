// Films a 3D lesson into clips for the Roku app (docs/wip/roku-app.md): the real engine, 1920 x 1080, cut at every
// question, with no answer cards in the picture (the app draws those). Also writes lesson.json: the questions.
//   node tv/roku/film.mjs what-is-the-trinity          a published lesson, by its id on Watch & Sing, just as it is there (Fire TV and Roku play the same clips)
//   node tv/roku/film.mjs believe-3d/01-who-is-god     a lesson in the workshop, before it is sent          [outdir] [--only=0,3] [--pages=3]
// Needs `npm install` in workshop/, ffmpeg, Google Chrome, playwright-core (or PLAYWRIGHT=<its folder>) and the internet.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { makeThree } from "../../workshop/studio/three.mjs";
import { ROOT, lessonDir } from "../../workshop/scripts/lib.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright-core");
const flags = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [arg, outArg] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const FPS = 30, W = 1920, H = 1080, LIVE = "https://angelio.org/watch/", WATCH = path.resolve(import.meta.dirname, "../../apps/watch/public");
let html = "", page = "/", dir, out;
if (arg.includes("/")) {                                             // the workshop's own page, as the studio's "Save the click-along page"
  dir = lessonDir(arg); out = path.resolve(outArg || path.join(import.meta.dirname, "clips", path.relative(path.join(ROOT, "courses"), dir)));
  const three = makeThree({ lessonPath: () => dir, distDir: () => path.join(out, ".work"), httpError: (_, m) => new Error(m),
    audioFile: (d, name) => ["wav", "m4a", "mp3"].map((e) => path.join(d, "audio", `${name}.${e}`)).find((f) => fs.existsSync(f)) || null });
  await three.get({}, { writeHead() {}, end(h) { html = h; } }, new URL(`http://x/three?download=1&id=${encodeURIComponent(path.relative(path.join(ROOT, "courses"), dir))}`));
} else {                                                              // the lesson page of this repo, with the lesson file that is live. A new lesson file gets a new name, so its clips do too
  const l = (await (await fetch(`${LIVE}data/library.json`)).json()).lessons.find((x) => x.id === arg); if (!l?.lesson3d) throw new Error(`${arg} isn't an interactive lesson on Watch & Sing`);
  out = path.resolve(outArg || path.join(import.meta.dirname, "clips/tv", path.basename(l.lesson3d, ".json"))); page = `/lesson3d.html?src=${encodeURIComponent(l.lesson3d)}`;
}
fs.mkdirSync(out, { recursive: true });
/** A file of the lesson page: the repo's own, or what is only on the site (the lesson, its voice). */
async function file(p) {
  const f = path.join(WATCH, path.normalize(decodeURIComponent(p))), type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" }[path.extname(p)];
  if (!p.startsWith("/media/") && f.startsWith(WATCH) && fs.existsSync(f) && fs.statSync(f).isFile()) return [200, type ?? "application/octet-stream", fs.readFileSync(f)];
  const r = await fetch(LIVE + p.slice(1)); return [r.status, r.headers.get("content-type") ?? type ?? "", Buffer.from(await r.arrayBuffer())];
}

// ── the page's side: what to film, and filming it
function inPage() {
  const P = window.LessonPlayer, TL = P.timeline;
  // Where the cards go: the same sums as the player's layoutCards (three/player.js), at 1920 wide. The app only stacks them.
  const wrap = (c, text, w) => { const out = []; let line = ""; for (const word of text.split(/\s+/)) { const n = line ? line + " " + word : word; if (line && c.measureText(n).width > w) { out.push(line); line = word; } else line = n; } out.push(line); return out; };
  const lay = (a, items, showQ) => {
    const c = P.newCanvas(8, 8).getContext("2d"), W = 1280, H = 720, T = (fs) => { c.font = `800 ${fs}px Nunito`; }, k = (n) => Math.round(n * 1.5);
    let o, top, qx, qw;
    if (!a.recapOf && !a.write && items.length <= 4 && items.every((t) => t.length <= 16)) {
      let fs = 32, ws; const m = () => { T(fs); ws = items.map((t) => c.measureText(t).width + 80); }; m();
      while (ws.reduce((x, y) => x + y, 0) + 18 * (ws.length - 1) > W - 80 && fs > 18) { fs -= 2; m(); }
      ws = ws.map((w) => Math.max(w, 150)); const total = ws.reduce((x, y) => x + y, 0) + 18 * (ws.length - 1);
      top = H - 214; qx = (W - total) / 2; qw = total;
      o = { dir: "row", x: k(qx), y: k(top), gap: 27, fs: k(fs), choices: items.map((t, i) => ({ w: k(ws[i]), h: 126, text: t, lines: 1 })) };
    } else {
      const w = a.recapOf ? 460 : 520; let fs = 27, rows, total; const m = () => { T(fs); rows = items.map((t) => { const l = wrap(c, t, w - 80); return { l, h: l.length * fs * 1.3 + 30 }; }); total = rows.reduce((x, y) => x + y.h, 0) + 14 * (rows.length - 1); }; m();
      while (total > H - 300 && fs > 16) { fs -= 1; m(); }
      top = a.recapOf ? Math.max(96, (H - 170 - total) / 2) : a.write ? Math.max(70, H - 175 - total) : Math.max(70, (H - 230 - total) / 2);
      qx = a.recapOf ? W - w - 28 : 32; qw = w;
      if (showQ) { c.font = "800 28px 'Baloo 2'"; top = Math.max(top, 18 + (wrap(c, a.q, qw).length - 1) * 34 + 28 + 34); }
      o = { dir: "column", x: k(qx), y: k(top), gap: 21, fs: k(fs), choices: rows.map((r) => ({ w: k(w), h: k(r.h), text: r.l.join("\n"), lines: r.l.length })) };
    }
    if (showQ) { c.font = "800 28px 'Baloo 2'"; const l = wrap(c, a.q, qw); o.ask = { text: l.join("\n"), lines: l.length, x: k(qx) }; }
    return o;
  };
  window.plan = async () => {
    await document.fonts.ready; await Promise.all(["800 27px Nunito", "800 28px 'Baloo 2'"].map((f) => document.fonts.load(f)));
    const cuts = TL.asks.flatMap((a) => a.steps.map((s) => ({ a, s })));
    const clips = cuts.map(({ s }, i) => ({ from: i ? cuts[i - 1].s.autoAt : 0, to: s.waitAt }));
    clips.push({ from: cuts.length ? cuts[cuts.length - 1].s.autoAt : 0, to: TL.duration });
    const xs = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
    xs.camera.aspect = 16 / 9; xs.camera.updateProjectionMatrix();
    const asks = cuts.map(({ a, s }, i) => {
      const z = clips[i].from, r = (x) => +(x - z).toFixed(3), q = { kind: a.kind === "tap" ? "tap" : "choose", section: a.section, q: a.q };
      if (a.kind === "tap") {                                           // the middle of the thing itself, and how big it looks
        xs.update(s.waitAt, s.waitAt); xs.scene.updateMatrixWorld(true); xs.camera.updateMatrixWorld(true);
        const key = Array.isArray(a.tap) ? a.tap[s.i] : a.tap, box = new THREE.Box3().setFromObject(xs.target(key)), at = (v) => { v.project(xs.camera); return [(v.x + 1) / 2 * 1920, (1 - v.y) / 2 * 1080]; };
        const [x, y] = at(box.getCenter(new THREE.Vector3()));
        return { ...q, askAt: Math.max(0, r(a.t0)), x: Math.round(Math.min(1800, Math.max(120, x))), y: Math.round(Math.min(900, Math.max(120, y))) };
      }
      if (a.kind === "build") {                                         // the pieces, how many of each are left, and a ring where the next one goes
        xs.update(s.waitAt, s.waitAt); xs.scene.updateMatrixWorld(true); xs.camera.updateMatrixWorld(true);
        const spec = a.build[s.i], v = xs.anchor(spec.slot).clone().project(xs.camera), left = (t) => a.steps.filter((x) => x.i >= s.i && a.build[x.i].takes === t.id).length;
        return { ...q, kind: "build", step: s.i, steps: a.steps.length, askAt: Math.max(0, r(Math.max(clips[i].from, s.waitAt - (s.i ? 0.3 : 0.8)))), outAt: 0.4, spot: { x: Math.round((v.x + 1) / 2 * 1920), y: Math.round((1 - v.y) / 2 * 1080), label: spec.label || "" },
          ...lay({ ...a, recapOf: null, write: true }, a.tray.map((t) => t.text), false), choices: lay({ ...a, recapOf: null, write: true }, a.tray.map((t) => t.text), false).choices.map((c, j) => ({ ...c, icon: typeof a.tray[j].icon === "string" ? a.tray[j].icon : "", count: left(a.tray[j]), right: a.tray[j].id === spec.takes, at: Math.max(0, r(Math.max(clips[i].from, s.waitAt - 0.6))) })) };
      }
      const items = a.choices.map((c) => c.text), tf = items.length === 2 && items.every((t) => /^(true|false)$/i.test(t.trim()));
      const l = lay(a, items, !!a.recapOf || tf);
      return { ...q, recap: !!a.recapOf, askAt: Math.max(0, r(a.t0)), outAt: +Math.max(0.3, (a.kind === "teach" ? s.autoAt + 0.5 : a.t1 - 0.45) - s.autoAt).toFixed(3), ...l,
        choices: a.choices.map((c, j) => ({ ...l.choices[j], right: !!c.right, at: Math.max(0, r(c.at != null ? c.at - 0.1 : (a.recapOf ? a.t0 + 0.35 : s.waitAt - 0.6) + j * 0.12)) })) };
    });
    const quizAt = cuts.findIndex((c) => c.a.recapOf);                 // the clip that ends in the first question of the quiz, and when the quiz begins in it
    return { quiz: quizAt < 0 ? null : { clip: quizAt, at: Math.max(0, +(TL.recapAt - clips[quizAt].from).toFixed(3)) }, title: P.lesson.title, kicker: P.lesson.kicker || "", clips: clips.map((c) => ({ ...c, seconds: +(c.to - c.from).toFixed(3) })), asks, duration: TL.duration };
  };
  window.sound = async () => {
    const b = await P.voice(); if (!b) throw new Error("no sound");
    const d = b.getChannelData(0), i16 = new Int16Array(d.length); for (let i = 0; i < d.length; i++) i16[i] = Math.max(-1, Math.min(1, d[i])) * 32767;
    await fetch("/sound?rate=" + b.sampleRate, { method: "POST", body: i16 }); return b.duration;
  };
  let xr, xs, xc;
  window.film = async (n, from, to, FPS, W, H) => {
    if (!xr) {
      await document.fonts.ready;
      xc = P.newCanvas(W, H); xr = new THREE.WebGLRenderer({ canvas: xc, antialias: true, preserveDrawingBuffer: true });
      xr.setPixelRatio(1); xr.setSize(W, H, false); xr.shadowMap.enabled = true; xr.shadowMap.type = THREE.PCFSoftShadowMap;
      xs = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
      xs.camera.aspect = W / H; xs.camera.updateProjectionMatrix();
    }
    const comp = P.newCanvas(W, H), c2 = comp.getContext("2d"), over = P.newCanvas(W, H), co = over.getContext("2d");
    const N = Math.max(1, Math.round((to - from) * FPS));
    for (let i = 5; i > 0; i--) xs.update(Math.max(0, from - i / FPS), Math.max(0, from - i / FPS));
    for (let i = 0; i < N; i++) {
      const t = from + i / FPS, st = xs.update(t, t);
      xr.render(xs.scene, xs.camera); c2.drawImage(xc, 0, 0);
      // no question on screen: the app draws it. The recap's list of answers stays (it only fills in after each answer).
      P.drawOverlay(co, { ...st, ask: null }, t, { VW: 1280, scale: W / 1280, camera: xs.camera, stageRef: xs, cc: !(st.ask && st.ask.recapOf), tags: false, live: false, now: t, video: true });
      c2.drawImage(over, 0, 0);
      const jpg = await new Promise((ok) => comp.toBlob(ok, "image/jpeg", 0.95));
      const r = await fetch(`/frame?clip=${n}`, { method: "POST", body: jpg }); if (!r.ok) throw new Error(await r.text());
    }
    return N;
  };
}

// ── this side: the page, the frames into ffmpeg
const wav = path.join(out, ".sound.wav"), enc = new Map();
const server = http.createServer(async (q, r) => {
  try {
    const u = new URL(q.url, "http://x");
    if (q.method === "GET") { const [code, type, body] = html ? [u.pathname === "/" ? 200 : 404, "text/html; charset=utf-8", u.pathname === "/" ? html : ""] : await file(u.pathname); r.writeHead(code, { "content-type": type }); return r.end(body); }
    const parts = []; for await (const c of q) parts.push(c); const body = Buffer.concat(parts);
    if (u.pathname === "/sound") { fs.writeFileSync(out + "/.sound.pcm", body); execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "s16le", "-ar", u.searchParams.get("rate"), "-ac", "1", "-i", out + "/.sound.pcm", wav]); fs.rmSync(out + "/.sound.pcm"); }
    else { const ff = enc.get(u.searchParams.get("clip")); if (ff.exitCode !== null) throw new Error("ffmpeg stopped"); if (!ff.stdin.write(body)) await once(ff.stdin, "drain"); }
    r.end("ok");
  } catch (e) { r.writeHead(500); r.end(String(e.message)); }
}).listen(0, "127.0.0.1");
await once(server, "listening");
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const open = async () => {
  const p = await b.newPage(); p.on("pageerror", (e) => console.log("page:", e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}${page}`); await p.waitForFunction(() => window.LessonPlayer?.timeline, null, { timeout: 60000 }); await p.evaluate(inPage); return p;
};
let failed = false;
try {
  const first = await open(), plan = await first.evaluate(() => plan());
  console.log(`${plan.title}: ${plan.clips.length} clips, ${Math.round(plan.duration)} s; GPU: ${await first.evaluate(() => { const g = document.createElement("canvas").getContext("webgl"), e = g.getExtension("WEBGL_debug_renderer_info"); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL); })}`);
  await first.evaluate(() => sound());
  const only = flags.only ? flags.only.split(",").map(Number) : plan.clips.map((_, i) => i);
  const jobs = [...only].sort((x, y) => plan.clips[y].seconds - plan.clips[x].seconds), t0 = Date.now();
  const work = async (p) => {
    for (let n; (n = jobs.shift()) != null;) {
      const c = plan.clips[n], file = path.join(out, `clip-${n}.mp4`), len = Math.max(1, Math.round(c.seconds * FPS)) / FPS;
      const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-ss", String(c.from), "-t", String(len), "-i", wav,
        "-map", "0:v", "-map", "1:a", "-af", `afade=t=in:d=0.03,afade=t=out:st=${Math.max(0, len - 0.12)}:d=0.12,apad`, "-t", String(len),
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "8M", "-bufsize", "12M", "-profile:v", "high", "-level", "4.1", "-g", "60",
        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
      ff.stdin.on("error", () => {}); enc.set(String(n), ff);
      const closed = once(ff, "close"), frames = await p.evaluate((a) => film(...a), [n, c.from, c.to, FPS, W, H]);
      ff.stdin.end(); const [code] = await closed; if (code) throw new Error(`clip ${n}: ffmpeg ${code}`);
      // the last picture, kept on screen while the child thinks and the next clip loads
      execFileSync("ffmpeg", ["-y", "-v", "error", "-sseof", "-0.2", "-i", file, "-update", "1", "-q:v", "3", path.join(out, `still-${n}.jpg`)]);
      console.log(`clip ${n}: ${frames} frames, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB (${Math.round((Date.now() - t0) / 1000)} s so far)`);
    }
  };
  const pages = Math.min(+(flags.pages || 3), jobs.length);
  await Promise.all(Array.from({ length: pages }, async (_, i) => work(i ? await open() : first)));
  fs.writeFileSync(path.join(out, "lesson.json"), JSON.stringify({ v: 1, title: plan.title, kicker: plan.kicker, quiz: plan.quiz, clips: plan.clips.map((c, i) => ({ video: `clip-${i}.mp4`, still: `still-${i}.jpg`, seconds: c.seconds })), asks: plan.asks }, null, 1));
} catch (e) { failed = true; console.error(e.message); }
await b.close(); server.close(); if (!process.env.KEEP_SOUND) fs.rmSync(wav, { force: true }); fs.rmSync(path.join(out, ".work"), { recursive: true, force: true });
process.exit(failed ? 1 : 0);
