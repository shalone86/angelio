// The voxel scene at the top of a course page: draws it on a canvas, turning gently (still if the device asks for less
// motion). It shows the built-in props at once, then swaps in his own uploaded model or his characters when angelio.org
// answers (course-scenes.js decides which); offline it just keeps the props.
import { buildScene, loadScene } from "./course-scenes.js";
import { prepare, drawScene } from "./scene-draw.js";

const ART = location.hostname === "angelio.org" ? "" : "https://angelio.org";
const cache = new Map();
/** Fetch from angelio.org's public art store; the list is asked once. */
const get = (path, kind) => {
  if (kind === "json" && cache.has(path)) return cache.get(path);
  const p = fetch(ART + path).then((r) => { if (!r.ok) throw new Error(String(r.status)); return kind === "json" ? r.json() : r.arrayBuffer(); });
  if (kind === "json") { cache.set(path, p); p.catch(() => cache.delete(path)); }
  return p;
};

const BASE_YAW = 26, SWAY = 28, PERIOD = 20; // degrees, degrees, seconds for one slow back-and-forth

/** Start drawing scene `id` on `canvas`. Returns a function that stops it. */
export function mountScene(canvas, id, opts = {}) {
  const ctx = canvas.getContext("2d");
  const still = !!opts.still || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let P = prepare(buildScene(id)), alive = true, raf = 0, w = 0, h = 0, last = 0;
  const t0 = performance.now();
  const paint = (now = performance.now()) => {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const yaw = still ? BASE_YAW : BASE_YAW + Math.sin(((now - t0) / 1000) * ((Math.PI * 2) / PERIOD)) * SWAY;
    drawScene(ctx, P, yaw, { x: 6, y: 4, w: w - 12, h: h - 8 });
    canvas.dataset.ready = "1";
  };
  const size = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  };
  const tick = (now) => {
    if (!alive) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden || now - last < 33) return; // about 30 pictures a second is plenty
    last = now; paint(now);
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();
  if (!still) raf = requestAnimationFrame(tick);
  loadScene(id, get).then((r) => {
    if (!alive || !r) return;
    P = prepare(r.model);
    canvas.dataset.source = r.source;
    canvas.dataset.people = r.people.map((p) => `${p.want}=${p.used ?? "none"}`).join(",");
    paint();
  }).catch(() => {});
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
}
