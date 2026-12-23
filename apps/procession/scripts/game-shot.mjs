// A picture of the real game's road (road.js, with its obstacles) without a browser:
// `node scripts/game-shot.mjs <stage> [out.png] [w] [h] [seconds] [puddles]`. It plays `seconds` of the stage with no taps
// (so things on the road are left alone and the procession walks into them), with `puddles` puddles put down in front of it,
// then draws the frame road.js would show. WebGL is stood in for: road.js's renderer hands its scene to scripts/raster.mjs.
import fs from "node:fs";
import { renderScene } from "./raster.mjs";

const here = new URL("../public/", import.meta.url);
const THREE = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(new URL("vendor/three-r128.min.js", here), "utf8"))(m, m.exports); return m.exports; })();
let shot = null;
THREE.WebGLRenderer = class { constructor() { this.domElement = {}; } setPixelRatio() {} setSize() {} setClearColor() {} render(scene, cam) { shot = { scene, cam }; } dispose() {} };
const ctx2d = new Proxy({}, { get: (t, k) => (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(4) }) : k === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
Object.assign(globalThis, {
  THREE, window: globalThis, devicePixelRatio: 1, innerWidth: 960, innerHeight: 540,
  document: { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d, style: {} }) },
  matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
  fetch: async (url) => { const f = new URL(String(url), here); if (!fs.existsSync(f)) return { ok: false }; const b = fs.readFileSync(f); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), json: async () => JSON.parse(b) }; },
});

const [stageId = "river", out = `/tmp/game-${stageId}.png`, W0 = "960", H0 = "540", SEC = "3", N = "3"] = process.argv.slice(2);
const W = +W0, H = +H0;
const { createRoad, loadModels, loadHouses } = await import(new URL("js/road.js", here));
const P = await import(new URL("js/procession.js", here));
const { stageById } = await import(new URL("js/stages.js", here));
const { crewById } = await import(new URL("js/crew.js", here));
const [models, houses] = await Promise.all([loadModels(), loadHouses()]);
const canvas = { clientWidth: W, clientHeight: H, width: W, height: H, style: {}, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: H }) };
const stage = stageById(stageId);
let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const g = P.newGame(stage, { rng });
const road = createRoad(canvas, { models, houses, crewInfo: crewById("sacristan") });
// puddles in front of the procession, one per lane, the nearest about to be walked into
g.obs = g.obs.filter((o) => o.kind === "puddle");
const lanes = [1, 0, 2];
for (let i = 0; i < +N; i++) { const q = P.KINDS.puddle; g.obs.push({ id: 900 + i, kind: "puddle", cat: q.cat, x: P.LANE_X[lanes[i % 3]], z: P.FRONT_Z - 10 - i * 24, halfW: q.halfW + i * 2.5, halfZ: q.halfZ, need: q.need, pts: q.pts, hz: q.hz, slow: q.slow ?? 1, boss: false, moveOut: q.moveOut ?? 0, pr: 0, done: false, miss: false, dodged: false, vx: 0, targetX: null, tintIdx: i }); }
const dt = 1 / 30;
for (let t = 0; t < +SEC; t += dt) { P.tick(g, dt); g.obs = g.obs.filter((o) => o.kind === "puddle"); road.sync(g); }
road.sync(g);
if (!shot) throw new Error("road.js drew nothing");
renderScene(THREE, shot.scene, shot.cam, { W, H, out, night: !!stage.night });
console.log(out, g.obs.map((o) => `${o.kind}@${o.z.toFixed(0)}${o.miss ? " (walked into)" : ""}`).join(", "));
