// The church test pages (his requests, Dec 16, 2026): one church set on its own, to look around before it goes into a
// lesson. The Byzantine church (its voxel icons in gold foil; real photo icons were tried, he liked the voxel ones
// better) and the Latin church (its sanctuary, windows and furniture). One file with the engine and the church
// (three.js beside it as three.min.js, or --vendor=<path>, or --cdn from the web).
// Run: node three/church-test/make.mjs [byzantine|latin] [out.html] [--cdn|--vendor=/vendor/three-r128.min.js]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname, three = path.join(here, "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const which = args[0] === "latin" ? "latin" : "byzantine", out = args[1] ?? path.join(here, "index.html");
const C = { byzantine: { title: "Byzantine church 360°", kit: "east", set: "byzantine-church", season: null },
  latin: { title: "Latin church 360°", kit: "latin", set: "latin-church", season: "green" } }[which];
let statues = null;
if (which === "latin") {
  const { figureCells } = await import("../../scripts/three.mjs");
  statues = {
    mary: figureCells("lesson-latin-statue-mary", null)?.[0] ?? figureCells("mary-idle", { hair: "#3a2414", eyes: "#2a1a10", skin: "#d8a878" })?.[0],
    jesus: figureCells("lesson-latin-statue-jesus", null)?.[0] ?? figureCells("jesus-idle", { hair: "#3a2414", eyes: "#2a1a10", skin: "#c89060" })?.[0],
  };
}
const vendorFlag = process.argv.find((a) => a.startsWith("--vendor="));
const src = process.argv.includes("--cdn")
  ? "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
  : vendorFlag ? vendorFlag.slice(9) : "three.min.js";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>${C.title}</title>
<style>
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;overflow:hidden;background:#120a10;color:#f4e8d0;font-family:system-ui,-apple-system,sans-serif}
  #c{display:block;width:100vw;height:100vh;touch-action:none}
  #hdr{position:fixed;top:10px;left:12px;right:12px;pointer-events:none;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  #name{font:700 15px system-ui;text-shadow:0 1px 4px #000}
  #help{font:12px system-ui;opacity:.82;text-shadow:0 1px 4px #000;margin-top:2px}
  #shots{position:fixed;top:52px;left:12px;right:12px;display:flex;gap:6px;flex-wrap:wrap;pointer-events:auto}
  #ui{position:fixed;left:12px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  button{font:600 13px system-ui;padding:7px 12px;border-radius:9px;border:0;background:rgba(244,232,208,.92);color:#2a1a10;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}
  button.on{background:#e2b24a;color:#1e1208}
  #shots button{font-size:12px;padding:5px 9px;background:rgba(32,22,40,.78);color:#f4e8d0;border:1px solid rgba(244,232,208,.28)}
  #shots button.on{background:#e2b24a;color:#1e1208;border-color:#fff2cc}
  #pad{position:fixed;right:12px;bottom:12px;display:grid;grid-template-columns:repeat(3,36px);grid-template-rows:repeat(2,34px);gap:5px;user-select:none}
  #pad button{padding:0;font-size:15px;display:grid;place-items:center;background:rgba(32,22,40,.78);color:#f4e8d0;border:1px solid rgba(244,232,208,.3)}
</style>
<script src="${src}"></script></head><body><canvas id="c"></canvas>
<div id="hdr"><div><div id="name"></div><div id="help">Drag: orbit · Right-drag / Shift+drag / 2-finger: pan · Scroll/pinch: zoom · WASD/Arrows + Q/E: walk</div></div></div>
<div id="shots"></div>
<div id="ui">${which === "byzantine" ? '<button id="b1">Gloss on</button>' : '<button id="season">Season: green</button>'}<button id="b2">Drift on</button><button id="b3">Next view ▶</button></div>
<div id="pad">
  <button data-k="q" title="Move Up">↑</button><button data-k="w" title="Forward">▲</button><button data-k="e" title="Move Down">↓</button>
  <button data-k="a" title="Left">◀</button><button data-k="s" title="Back">▼</button><button data-k="d" title="Right">▶</button>
</div>
<script>${fs.readFileSync(path.join(three, "core.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(three, "kits", `${C.kit}.js`), "utf8")}</script>
<script>
(() => {
  const qs = new URLSearchParams(location.search);
  const canvas = document.getElementById("c"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 60);
  const SEASONS = ["green", "violet", "rose", "white", "red"];
  let scene, set, season = ${JSON.stringify(C.season)};
  const build = () => {
    scene = new THREE.Scene();
    set = LessonCore.SETS[${JSON.stringify(C.set)}](THREE, scene, { ...(season ? { season } : {}), statues: ${JSON.stringify(statues)} });
    set.parts?.["church.candles"]?.set(1);
  };
  build();
  const views = Object.entries(set.shots);
  const qShot = qs.get("shot");
  let view = Math.max(0, qShot ? views.findIndex(([k]) => k === qShot) : 0);
  let walk = qs.get("still") === "1" ? false : true;
  const shotsEl = document.getElementById("shots");
  const shotBtns = views.map(([k], idx) => {
    const b = document.createElement("button");
    b.textContent = k;
    b.onclick = () => { view = idx; walk = false; syncDrift(); name(); setView(); };
    shotsEl.appendChild(b);
    return b;
  });
  const name = () => {
    document.getElementById("name").textContent = "View: " + views[view][0];
    shotBtns.forEach((b, idx) => b.classList.toggle("on", idx === view));
  };
  name();
  const b1 = document.getElementById("b1");
  if (b1) {
    const foil = [], flat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#2a1a08") });
    scene.traverse((o) => { if (o.userData.foil) foil.push([o, o.material]); });
    let gloss = true;
    b1.onclick = (e) => { gloss = !gloss; for (const [o, m] of foil) o.material = gloss ? m : flat; e.target.textContent = gloss ? "Gloss on" : "Gloss off"; };
  }
  const sb = document.getElementById("season");
  if (sb) sb.onclick = () => { season = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length]; sb.textContent = "Season: " + season; build(); };

  const target = new THREE.Vector3(); let yaw = 0, pitch = 0, dist = 3;
  const setView = () => {
    const { pos, look } = views[view][1];
    target.set(...look); const d = new THREE.Vector3(...pos).sub(target);
    dist = d.length(); yaw = Math.atan2(d.x, d.z); pitch = Math.asin(Math.max(-0.99, Math.min(0.99, d.y / dist)));
  };
  setView();
  const b2 = document.getElementById("b2");
  const syncDrift = () => { b2.textContent = walk ? "Drift on" : "Drift off"; b2.classList.toggle("on", walk); };
  syncDrift();
  b2.onclick = () => { walk = !walk; syncDrift(); };
  document.getElementById("b3").onclick = () => { view = (view + 1) % views.length; name(); setView(); };

  const pan = (dx, dy) => {
    const sp = dist * 0.0018;
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    target.x -= rx * dx * sp; target.z -= rz * dx * sp;
    target.y += dy * sp;
  };
  const pts = new Map();
  let mode = "orbit", lastMid = null;
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    mode = (e.button === 2 || e.shiftKey) ? "pan" : "orbit";
    lastMid = null;
    walk = false; syncDrift();
  });
  canvas.addEventListener("pointerup", (e) => { pts.delete(e.pointerId); lastMid = null; });
  canvas.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); lastMid = null; });
  canvas.addEventListener("pointermove", (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const [c, d] = [...pts.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
      const m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
      if (d0 > 0) dist = Math.min(25, Math.max(0.25, dist * d0 / d1));
      if (lastMid) pan(m1[0] - lastMid[0], m1[1] - lastMid[1]);
      else pan(m1[0] - m0[0], m1[1] - m0[1]);
      lastMid = m1;
      return;
    }
    const dx = e.clientX - p[0], dy = e.clientY - p[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (mode === "pan") pan(dx, dy);
    else { yaw -= dx * 0.006; pitch = Math.min(1.45, Math.max(-1.3, pitch + dy * 0.005)); }
  });
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); dist = Math.min(25, Math.max(0.25, dist * Math.exp(e.deltaY * 0.001))); walk = false; syncDrift(); }, { passive: false });

  const keys = new Set();
  addEventListener("keydown", (e) => keys.add(e.key.toLowerCase()));
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  for (const btn of document.querySelectorAll("#pad button")) {
    const k = btn.dataset.k;
    const on = (ev) => { ev.preventDefault(); keys.add(k); walk = false; syncDrift(); };
    const off = () => keys.delete(k);
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointercancel", off);
    btn.addEventListener("pointerleave", off);
  }
  const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener("resize", size); size();
  const t0 = performance.now(); let last = t0;
  (function frame(now) {
    now = now ?? performance.now();
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (walk) yaw += dt * 0.08;
    const fwd = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
    const side = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    const up = (keys.has("q") ? 1 : 0) - (keys.has("e") ? 1 : 0);
    if (fwd || side || up) {
      const sp = 2.6 * dt;
      target.x += (-Math.sin(yaw) * fwd + Math.cos(yaw) * side) * sp;
      target.z += (-Math.cos(yaw) * fwd - Math.sin(yaw) * side) * sp;
      target.y = Math.max(0.2, Math.min(10, target.y + up * sp));
    }
    camera.position.set(target.x + dist * Math.cos(pitch) * Math.sin(yaw), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(target);
    set.tick?.(t, t);
    renderer.render(scene, camera); requestAnimationFrame(frame);
  })();
})();
</script></body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(2), "MB");
