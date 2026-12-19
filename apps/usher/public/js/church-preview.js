// The live close-up in "Your church": the sanctuary end of the church dressed in a look (the same meshes the game builds, church-dress.js),
// swaying a little so you see it is 3D. Draws into the canvas it is given and returns a stop function (a no-op when WebGL isn't there:
// the item's `img` tile is still shown). Nothing here is used while you play.
import { dressChurch, geoOf } from "./church-dress.js";
import { altarVox } from "./church-kit.js";
import { FRONT_Z, DOORS_Z, AISLE, SEAT_W } from "./nave.js";

/** `item`: a church look (church-styles.js); `rite`: "roman" (default) or "byzantine" gives its floor colors. */
export function previewChurch(canvas, item, { rite = "roman" } = {}) {
  const THREE = typeof window !== "undefined" ? window.THREE : null;
  if (!THREE || !canvas) return () => {};
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch { return () => {}; }
  const w = Math.max(60, canvas.clientWidth || canvas.parentElement?.clientWidth || 220), h = Math.max(60, canvas.clientHeight || canvas.parentElement?.clientHeight || 150);
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false); R.setClearColor("#2a2036");
  const scene = new THREE.Scene(), g = geoOf(rite, 5), W = g.W;
  const hemi = new THREE.HemisphereLight("#fff4e0", "#5a4a40", 0.85); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffe6c0", 0.45); sun.position.set(-30, 50, 30); scene.add(sun);
  const mats = new Map(), box = new THREE.BoxGeometry(1, 1, 1), lit = (hex) => { if (!mats.has(hex)) mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return mats.get(hex); };
  const block = (bw, bh, bd, x, y, z, m) => { const o = new THREE.Mesh(box, m); o.scale.set(bw, bh, bd); o.position.set(x, y + bh / 2, z); scene.add(o); return o; };
  const byz = g.byz, c0 = byz ? "#b7a286" : "#cfc4b0", c1 = byz ? "#8f6753" : "#b2a690";
  for (let x = -W; x < W; x += 5.5) for (let z = FRONT_Z - 19; z < FRONT_Z + 34; z += 5.5) block(Math.min(5.5, W - x), 0.5, 5.5, x + Math.min(5.5, W - x) / 2, -0.5, z + 2.75, lit((Math.round(x / 5.5) + Math.round(z / 5.5)) & 1 ? c0 : c1));
  block(7, 0.12, 60, 0, 0, -20, lit("#a8323a"));
  block(W * 2, g.y0, 14, 0, 0, FRONT_Z - 12, lit(byz ? "#9c8a6c" : "#c8b898")); // the platform
  block(W * 2, 30, 1.2, 0, 0, g.wallZ - 0.6, lit("#e9dfcc")); // the back wall (with two colored windows)
  for (const s of [-1, 1]) block(14.9, 21, 0.3, s * 15.5, 7.5, g.wallZ + 0.1, new THREE.MeshBasicMaterial({ color: s < 0 ? "#6a8fd8" : "#e8a08a" }));
  for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) { // the first three rows of pews (one end of each shown)
    block(SEAT_W * 5, 2, 3, sx * (AISLE + SEAT_W * 2.5), 0, FRONT_Z + r * 10.6, lit("#8a5a2e")); block(0.6, 3.6, 3.6, sx * (AISLE + 0.1), 0, FRONT_Z + r * 10.6 + 0.3, lit("#6a4020"));
  }
  const am = altarVox().mesh(THREE, 0.05 * 9.5, { mat: { emissive: new THREE.Color("#141008") } }), ag = new THREE.Group(); ag.add(am); ag.position.set(0, g.y0, FRONT_Z - 12.5); scene.add(ag);
  block(1, 12, 1, 0, g.y0, FRONT_Z - 17.2, lit("#c9983e")); block(6, 1, 1, 0, g.y0 + 8, FRONT_Z - 17.2, lit("#c9983e")); // a cross behind it
  const dress = dressChurch(THREE, scene, { rite, seats: 5, feast: null, style: item?.id ?? "plain", lights: { hemi, sun } });
  const cam = new THREE.PerspectiveCamera(40, w / h, 1, 400);
  const zc = FRONT_Z - 10, still = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const aim = (t) => { // fits the whole width of the sanctuary into the card, swaying a little
    const dist = (W + 2) / Math.tan((Math.PI / 180) * 20) / Math.max(0.8, w / h) * (w / h > 1 ? 1 : 1);
    cam.fov = (2 * Math.atan(Math.tan(Math.PI / 9) * Math.max(1, 1.9 / (w / h)))) * 180 / Math.PI;
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const d = Math.max(60, (W + 3) / (Math.tan((cam.fov * Math.PI) / 360) * (w / h)));
    cam.position.set(Math.sin(t * 0.5) * 6, d * 1.15 * 0.78, zc + 6 + d * 1.15 * 0.6); cam.lookAt(0, 6, zc); void dist;
  };
  let raf = 0, stopped = false, t0 = performance.now(), last = 0;
  const frame = (ms) => {
    if (stopped) return;
    if (!canvas.isConnected) { stop(); return; }
    const t = (ms - t0) / 1000; dress.update(t, t - last); last = t; aim(still ? 0 : t); R.render(scene, cam);
    if (!still) raf = requestAnimationFrame(frame);
  };
  const stop = () => { if (stopped) return; stopped = true; cancelAnimationFrame(raf); dress.dispose(); box.dispose(); for (const m of mats.values()) m.dispose(); R.dispose(); R.forceContextLoss?.(); };
  raf = requestAnimationFrame(frame);
  return stop;
}
void DOORS_Z;
