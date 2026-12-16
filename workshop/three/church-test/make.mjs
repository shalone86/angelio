// The church test pages (his requests, Dec 16, 2026): one church set on its own, to look around before it goes into a
// lesson. The Byzantine church (its voxel icons in gold foil; real photo icons were tried, he liked the voxel ones
// better) and the Latin church (its sanctuary, windows and furniture). One file with the engine and the church
// (three.js beside it as three.min.js, or from the web).
// Run: node three/church-test/make.mjs [byzantine|latin] [out.html] [--cdn]
import fs from "node:fs";
import path from "node:path";
import { figureCells } from "../../scripts/three.mjs";

const here = import.meta.dirname, three = path.join(here, "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const which = args[0] === "latin" ? "latin" : "byzantine", out = args[1] ?? path.join(here, "index.html");
const C = { byzantine: { title: "Byzantine church test", kit: "east", set: "byzantine-church", season: null },
  latin: { title: "Latin church test", kit: "latin", set: "latin-church", season: "green" } }[which];
// the Latin church's statues by the doors: his Mary and Jesus (the looks Advent gives them)
const statues = which === "latin" ? {
  mary: figureCells("lesson-latin-statue-mary", null)?.[0] ?? figureCells("mary-idle", { hair: "#3a2414", eyes: "#2a1a10", skin: "#d8a878" })?.[0],
  jesus: figureCells("lesson-latin-statue-jesus", null)?.[0] ?? figureCells("jesus-idle", { hair: "#3a2414", eyes: "#2a1a10", skin: "#c89060" })?.[0],
} : null;
const src = process.argv.includes("--cdn") ? "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" : "three.min.js";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${C.title}</title>
<style>html,body{margin:0;height:100%;background:#120a10;color:#f4e8d0;font-family:system-ui,sans-serif}
#c{display:block;width:100vw;height:100vh}#ui{position:fixed;left:10px;bottom:10px;right:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:600 15px system-ui;padding:10px 14px;border-radius:10px;border:0;background:#f4e8d0;color:#2a1a10}
#name{position:fixed;top:10px;left:12px;font:600 15px system-ui;text-shadow:0 1px 3px #000}
#help{position:fixed;top:32px;left:12px;font:13px system-ui;opacity:.8;text-shadow:0 1px 3px #000}</style>
<script src="${src}"></script></head><body><canvas id="c" style="touch-action:none"></canvas><div id="name"></div><div id="help">Drag to look around · scroll or pinch to zoom · arrow keys or WASD to walk</div>
<div id="ui">${which === "byzantine" ? '<button id="b1">Gloss on</button>' : '<button id="season">Season: green</button>'}<button id="b2">Still / drift</button><button id="b3">Next view ▶</button></div>
<script>${fs.readFileSync(path.join(three, "core.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(three, "kits", `${C.kit}.js`), "utf8")}</script>
<script>
(() => {
  const canvas = document.getElementById("c"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 60);
  const SEASONS = ["green", "violet", "rose", "white", "red"];
  let scene, set, season = ${JSON.stringify(C.season)};
  const build = () => { scene = new THREE.Scene(); set = LessonCore.SETS[${JSON.stringify(C.set)}](THREE, scene, { ...(season ? { season } : {}), statues: ${JSON.stringify(statues)} }); };
  build();
  const views = Object.entries(set.shots);
  let view = 0, walk = true;
  const name = () => { document.getElementById("name").textContent = "View: " + views[view][0]; };
  name();
  const b1 = document.getElementById("b1");
  if (b1) {                                                   // Gloss off: the icons as they were (flat paint), to compare
    const foil = [], flat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#2a1a08") });
    scene.traverse((o) => { if (o.userData.foil) foil.push([o, o.material]); });
    let gloss = true;
    b1.onclick = (e) => { gloss = !gloss; for (const [o, m] of foil) o.material = gloss ? m : flat; e.target.textContent = gloss ? "Gloss on" : "Gloss off"; };
  }
  const sb = document.getElementById("season");
  if (sb) sb.onclick = () => { season = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length]; sb.textContent = "Season: " + season; build(); };
  // the camera: it circles the point it looks at. Each view sets that point; drag turns, scroll/pinch zooms, keys walk.
  const target = new THREE.Vector3(); let yaw = 0, pitch = 0, dist = 3;
  const setView = () => {
    const { pos, look } = views[view][1];
    target.set(...look); const d = new THREE.Vector3(...pos).sub(target);
    dist = d.length(); yaw = Math.atan2(d.x, d.z); pitch = Math.asin(d.y / dist);
  };
  setView();
  document.getElementById("b2").onclick = () => { walk = !walk; };
  document.getElementById("b3").onclick = () => { view = (view + 1) % views.length; name(); setView(); };
  const pts = new Map(); let pinch = 0;
  canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); walk = false; });
  canvas.addEventListener("pointerup", (e) => { pts.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener("pointermove", (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const [c, d] = [...pts.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
      if (d0 > 0) dist = Math.min(25, Math.max(0.3, dist * d0 / d1));
      return;
    }
    yaw -= (e.clientX - p[0]) * 0.006; pitch = Math.min(1.45, Math.max(-1.2, pitch + (e.clientY - p[1]) * 0.005));
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); dist = Math.min(25, Math.max(0.3, dist * Math.exp(e.deltaY * 0.001))); walk = false; }, { passive: false });
  const keys = new Set();
  addEventListener("keydown", (e) => keys.add(e.key.toLowerCase())); addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener("resize", size); size();
  const t0 = performance.now(); let last = t0;
  (function frame(now) {
    now = now ?? performance.now();
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (walk) yaw += dt * 0.08;
    const fwd = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
    const side = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    if (fwd || side) { const sp = 2.2 * dt; target.x += (-Math.sin(yaw) * fwd + Math.cos(yaw) * side) * sp; target.z += (-Math.cos(yaw) * fwd - Math.sin(yaw) * side) * sp; }
    camera.position.set(target.x + dist * Math.cos(pitch) * Math.sin(yaw), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(target);
    set.tick?.(t, t);
    renderer.render(scene, camera); requestAnimationFrame(frame);
  })();
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(2), "MB");
