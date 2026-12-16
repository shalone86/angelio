// The Byzantine church test (his request, Dec 16, 2026): the church set with its voxel icons in gold foil under a
// high-gloss varnish (real photo icons were tried; he liked the voxel ones better). Writes church-test/index.html: one
// file with the engine and the church (three.js beside it as three.min.js, or from the web).
// Run: node three/church-test/make.mjs [--cdn]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname, three = path.join(here, "..");
const src = process.argv.includes("--cdn") ? "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" : "three.min.js";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Byzantine church test</title>
<style>html,body{margin:0;height:100%;background:#120a10;color:#f4e8d0;font-family:system-ui,sans-serif}
#c{display:block;width:100vw;height:100vh}#ui{position:fixed;left:10px;bottom:10px;right:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:600 15px system-ui;padding:10px 14px;border-radius:10px;border:0;background:#f4e8d0;color:#2a1a10}
#cr{position:fixed;top:6px;left:8px;right:8px;font-size:10px;opacity:.6}</style>
<script src="${src}"></script></head><body><canvas id="c"></canvas>
<div id="ui"><button id="b1">Gloss on</button><button id="b2">Walk / still</button><button id="b3">Close / wide</button></div>
<script>${fs.readFileSync(path.join(three, "core.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(three, "kits", "east.js"), "utf8")}</script>
<script>
(() => {
  const canvas = document.getElementById("c"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.05, 60);
  LessonCore.SETS["byzantine-church"](THREE, scene);
  // Gloss off: the icons as they were (flat paint), to compare
  const foil = [], flat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#2a1a08") });
  scene.traverse((o) => { if (o.userData.foil) foil.push([o, o.material]); });
  let gloss = true;
  let walk = true, close = false;
  document.getElementById("b1").onclick = (e) => { gloss = !gloss; for (const [o, m] of foil) o.material = gloss ? m : flat; e.target.textContent = gloss ? "Gloss on" : "Gloss off"; };
  document.getElementById("b2").onclick = () => { walk = !walk; };
  document.getElementById("b3").onclick = () => { close = !close; };
  const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener("resize", size); size();
  const t0 = performance.now();
  (function frame() {
    const t = walk ? (performance.now() - t0) / 1000 : 0, s = Math.sin(t * 0.25);
    const d = close ? 2.3 : 5.2, y = close ? 1.5 : 1.9;
    camera.position.set(s * (close ? 1.6 : 2.4), y, -2.9 + d); camera.lookAt(s * (close ? 0.9 : 0.6), close ? 1.3 : 1.6, -2.9);
    renderer.render(scene, camera); requestAnimationFrame(frame);
  })();
})();
</script></body></html>`;
fs.writeFileSync(path.join(here, "index.html"), html);
console.log("church-test/index.html", (html.length / 1e6).toFixed(1), "MB");
