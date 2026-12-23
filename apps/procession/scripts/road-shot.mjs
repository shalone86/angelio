// A picture of one stage's road without a browser: `node scripts/road-shot.mjs <stage> [out.png] [w] [h] [dist]`.
// Builds the ground road.js lays (grass, sidewalk, tarmac, lane dashes), the stage's decor (decor.js) and draws them
// with a small software renderer (flat Lambert light like road.js: the sky/grass hemisphere and the sun, linear haze).
// The camera is road.js's play camera for that screen shape. For checking a stage's look; nothing in the game uses it.
import fs from "node:fs";
import { renderScene } from "./raster.mjs";

const here = new URL("../public/", import.meta.url);
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("vendor/three-r128.min.js", here), "utf8"))(m, m.exports); return m.exports; })();
globalThis.THREE = THREE;
const { createDecor } = await import(new URL("js/decor.js", here));
const { ROAD_HOUSES, houseFaces, glassIds } = await import(new URL("js/town-houses.js", here));
const { readVox } = await import(new URL("js/vox.js", here));
// his town houses, as road.js loadHouses reads them (leave them out with NO_HOUSES=1 to see the box stand-ins)
const houses = process.env.NO_HOUSES ? null : Object.fromEntries(ROAD_HOUSES.map((n) => { const b = fs.readFileSync(new URL(`houses/${n}.vox`, here)); return [n, houseFaces(readVox(b), { glass: glassIds(b) })]; }));

const [stage = "river", out = `/tmp/road-${stage}.png`, W0 = "960", H0 = "540", D0 = "0", CAM = "play"] = process.argv.slice(2);
const W = +W0, H = +H0;
const SKY = { river: "#8fd8f8", market: "#bce4b8", night: "#1b2948" }[stage] ?? "#7ac8ff";

const night = stage === "night";

const scene = new THREE.Scene(); scene.fog = new THREE.Fog(SKY, 135, 225); scene.background = new THREE.Color(SKY);
const box = new THREE.BoxGeometry(1, 1, 1);
const block = (w, h, d, x, y, z, hex) => { const o = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: hex })); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); scene.add(o); };
block(360, 1.0, 320, 0, -1.0, -30, night ? "#2d4a3a" : "#68ac52");
block(86, 0.36, 260, 0, -0.30, -24, "#cfc6b4");
block(60, 0.18, 260, 0, 0, -24, night ? "#3b4559" : "#4e5766");
for (let z = -112; z <= 64; z += 18) for (const x of [-10, 10]) { const o = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: "#ffe169" })); o.scale.set(1.2, 0.08, 7.5); o.position.set(x, 0.23, z); scene.add(o); }
const decor = createDecor({ THREE, scene, stageId: stage, flairId: "classic", night, houses });
decor.update(1.2, 0.016, +D0);

const cam = new THREE.PerspectiveCamera(42, W / H, 1, 420);
const narrow = Math.max(0, 1 - cam.aspect);
if (CAM === "side") { cam.position.set(150, 60, 60); cam.lookAt(40, 0, -10); }
else if (CAM === "left") { cam.position.set(-25, 26, 30); cam.lookAt(-62, 3, -20); }
else if (CAM === "right") { cam.position.set(25, 26, 30); cam.lookAt(55, 3, -20); }
else if (CAM === "top") { cam.position.set(0, 200, 30); cam.lookAt(0, 0, 0); }
else { cam.position.set(0, 82 + narrow * 46, 114 + narrow * 44); cam.lookAt(0, 0, 2 + narrow * 6); }
cam.updateProjectionMatrix();

renderScene(THREE, scene, cam, { W, H, out, night });
console.log(out, decor.boxes() / decor.kits.length | 0, "blocks a tile");
