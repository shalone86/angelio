// The church test pages (his requests, Dec 16, 2026): one church set on its own, to look around before it goes into a
// lesson. The Byzantine church (its voxel icons in gold foil; real photo icons were tried, he liked the voxel ones
// better) and the Latin church (its sanctuary, windows and furniture). One file with the engine and the church
// (three.js beside it as three.min.js, or from the web).
// Run: node three/church-test/make.mjs [byzantine|latin] [out.html] [--cdn]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname, three = path.join(here, "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const which = args[0] === "latin" ? "latin" : "byzantine", out = args[1] ?? path.join(here, "index.html");
const C = { byzantine: { title: "Byzantine church test", kit: "east", set: "byzantine-church", season: null },
  latin: { title: "Latin church test", kit: "latin", set: "latin-church", season: "green" } }[which];
const src = process.argv.includes("--cdn") ? "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" : "three.min.js";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${C.title}</title>
<style>html,body{margin:0;height:100%;background:#120a10;color:#f4e8d0;font-family:system-ui,sans-serif}
#c{display:block;width:100vw;height:100vh}#ui{position:fixed;left:10px;bottom:10px;right:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:600 15px system-ui;padding:10px 14px;border-radius:10px;border:0;background:#f4e8d0;color:#2a1a10}
#name{position:fixed;top:10px;left:12px;font:600 15px system-ui;text-shadow:0 1px 3px #000}</style>
<script src="${src}"></script></head><body><canvas id="c"></canvas><div id="name"></div>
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
  const build = () => { scene = new THREE.Scene(); set = LessonCore.SETS[${JSON.stringify(C.set)}](THREE, scene, season ? { season } : {}); };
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
  document.getElementById("b2").onclick = () => { walk = !walk; };
  document.getElementById("b3").onclick = () => { view = (view + 1) % views.length; name(); };
  const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener("resize", size); size();
  const t0 = performance.now();
  (function frame() {
    const t = (performance.now() - t0) / 1000, s = walk ? Math.sin(t * 0.3) * 0.35 : 0;
    const { pos, look } = views[view][1];
    camera.position.set(pos[0] + s, pos[1], pos[2]); camera.lookAt(look[0], look[1], look[2]);
    set.tick?.(t, t);
    renderer.render(scene, camera); requestAnimationFrame(frame);
  })();
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(2), "MB");
