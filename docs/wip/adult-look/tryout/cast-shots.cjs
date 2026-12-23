// node cast-shots.cjs <out folder> <t,t,…>        stills of the cast try-out at those seconds
// node cast-shots.cjs <out folder> film <from> <to> [fps]   every frame from..to (f-0001.jpg…), for ffmpeg
// The studio must be running on 5178 with the try-out put in (cast-install.sh). LESSON=04-host-cast (or 05-three-cast), DPR=1, W=1280.
// A real lesson: ID=grown-ups-3d/01-confession (no install needed).
// Blinks and the head's sway follow the lesson's clock here (not the wall clock), so a film comes out the same each time.
const { chromium } = require("playwright");
const [out, mode, ...rest] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const W = +(process.env.W || 1280), p = await b.newPage({ viewport: { width: W, height: Math.round(W * 0.72) }, deviceScaleFactor: +(process.env.DPR || 1) });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) console.log("CONSOLE", m.text()); });
  // the studio's "Beeps for the voice" mark is not in a video (badgeInVideo: false): leave it out of these pictures too
  await p.route(/\/three\?id=/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/"badge":"[^"]*"/, '"badge":""') }); });
  await p.goto("http://localhost:5178/three?id=" + (process.env.ID || "adult-mock/" + (process.env.LESSON || "04-host-cast")));
  await p.waitForFunction(() => window.LessonPlayer && LessonPlayer.stage, null, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(6000);
  const err = await p.evaluate(() => document.body.innerText.match(/can't find[^\n]*|Error[^\n]*|No mark[^\n]*|stand-in[^\n]*/)?.[0]); if (err) console.log("PAGE", err);
  console.log("sections", JSON.stringify(await p.evaluate(() => LessonPlayer.sections.map((s) => [s.id, s.t0, s.t1]))));
  await p.addStyleTag({ content: "#stage button,#stage [class*=play]{opacity:0!important}" });
  await p.evaluate(() => { const S = LessonPlayer.stage, u = S.update; S.update = (t) => u(t, t); LessonPlayer.pause(); });
  const at = async (t) => { await p.evaluate((t) => { const c = document.querySelector("#chips button"); c.dataset.t = t; c.click(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))); }, t); };
  const stage = await p.$("#stage");
  if (mode === "film") {
    const [from, to, fps = 12] = rest.map(Number); let n = 0;
    for (let t = from; t < to - 1e-6; t += 1 / fps) { await at(t); await stage.screenshot({ path: `${out}/f-${String(++n).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 }); }
    console.log(n, "frames");
  } else for (const t of mode.split(",").map(Number)) { await at(t); await p.waitForTimeout(300); await stage.screenshot({ path: `${out}/t-${t.toFixed(1).padStart(5, "0")}.png` }); }
  await b.close();
})();
