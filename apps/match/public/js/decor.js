// The table's decor in Saints Match: a table used to only recolor the play screen, now it is a place (candles, books, bread, an icon
// lamp, snow, a lighthouse...). The same idea as Convent Kitchen's decor.js, for a screen full of cards.
//
// How it works: a second small three.js canvas (orthographic, in screen pixels) sits BEHIND the play screen's HUD and cards
// (z-index -1, pointer-events none). It measures the free rectangles round the board (left and right margins, the bands above and below
// the cards) and each table's builder (decor-tables.js) places its props inside them. A prop that does not fit shrinks, then vanishes:
// that is how a table yields on the big 8-pair boards. Nothing is ever under or over a card, a tap never reaches the canvas, and
// nothing sits behind the HUD, status strip or helper bubble (they are measured and left out).
// Cost: about 20 draw calls; it draws at 24 fps while visible, stops when the tab is hidden, and draws once (no motion) for reduced motion.
import { makeKit } from "./decor-kit.js";
import { BUILDERS, PHONE, isPhone } from "./decor-tables.js";
import { EXTRAS, fillBands } from "./decor-extras.js";

export const DECOR_TABLES = Object.keys(BUILDERS);
const FPS = 24;

/**
 * The free rectangles { L, R, T, B } (CSS px, y down) round a board, a pure function so it can be tested. `top`/`bottom` limit the margins
 * vertically; `obstacles` (the HUD buttons, the status pill, the helper bubble: rectangles { x0, x1, y0, y1 }) are cut out of every region,
 * on whichever side (above or below) leaves the region more room.
 */
export function regionsFrom({ W, H, board, top = 2, bottom = H - 2, pad = 4, edge = 2, obstacles = [] }) {
  const clip = (r) => {
    if (!r) return null;
    for (const o of obstacles) {
      if (o.x1 <= r.x0 || o.x0 >= r.x1 || o.y1 <= r.y0 || o.y0 >= r.y1) continue;
      const above = o.y0 - r.y0, below = r.y1 - o.y1; // room left above the obstacle, and below it
      if (above >= below) r = { ...r, y1: Math.min(r.y1, o.y0 - 4) }; else r = { ...r, y0: Math.max(r.y0, o.y1 + 4) };
    }
    return r.x1 - r.x0 >= 18 && r.y1 - r.y0 >= 18 ? r : null;
  };
  const mk = (x0, x1, y0, y1) => clip({ x0, x1, y0, y1 });
  return {
    L: mk(edge, board.x0 - pad, top, bottom),
    R: mk(board.x1 + pad, W - edge, top, bottom),
    T: mk(edge, W - edge, top, board.y0 - pad),
    B: mk(edge, W - edge, board.y1 + pad, bottom),
  };
}

/** Measure the play screen: the cards' bounding box and everything else that must stay readable (HUD buttons, status pill, helper bubble). Null until cards exist. */
export function measure(host) {
  const o = host.getBoundingClientRect(), W = host.clientWidth || o.width, H = host.clientHeight || o.height;
  const cards = [...host.querySelectorAll(".mcard")];
  if (!cards.length || !W || !H) return null;
  const board = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  for (const c of cards) { const r = c.getBoundingClientRect(); if (!r.width) continue; board.x0 = Math.min(board.x0, r.left - o.left); board.x1 = Math.max(board.x1, r.right - o.left); board.y0 = Math.min(board.y0, r.top - o.top); board.y1 = Math.max(board.y1, r.bottom - o.top); }
  if (board.x0 > board.x1) return null;
  const obstacles = [];
  for (const el of host.querySelectorAll(".hud > *, .status-strip, .match-bubble, .lane-head")) { const r = el.getBoundingClientRect(); if (r.width && r.height) obstacles.push({ x0: r.left - o.left, x1: r.right - o.left, y0: r.top - o.top, y1: r.bottom - o.top }); }
  // a card lifts a little when it is face up or hovered: keep a few pixels of air
  const air = 2; board.x0 -= air; board.x1 += air; board.y0 -= air; board.y1 += air;
  return { W, H, regions: regionsFrom({ W, H, board, obstacles }), board };
}

/** Build one table's decor into a scene group. Used by the mount below and by the tests (any THREE, any regions). */
export function buildDecor(THREE, group, { table, W, H, regions, track = false, now = new Date() }) {
  const phoneIds = isPhone(W, H) ? PHONE[table] ?? null : null; // an upright phone: just the table's two chosen props (not Feast of All Saints)
  const k = makeKit({ THREE, group, id: table, W, H, regions, track, phoneIds });
  (BUILDERS[table] ?? BUILDERS.parchment)(k, { now });
  if (phoneIds) { k.finish(); return k; }
  EXTRAS[table]?.(k, { now }); // more small props in the margins, after the main ones have taken their places
  fillBands(k);
  k.finish();
  return k;
}

/** Mount a table's decor behind a play screen `host` (the .match-play section). Returns { refresh, dispose, kit } or null. */
export function mountDecor(host, table, { THREE = typeof window !== "undefined" ? window.THREE : null, fps = FPS } = {}) {
  if (!THREE || !host || !BUILDERS[table]) return null;
  const canvas = document.createElement("canvas");
  canvas.className = "table-decor"; canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" }); }
  catch { canvas.remove(); return null; }
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1, 1, 0, -400, 400);
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let kit = null, group = null, sig = "", raf = 0, last = 0, t0 = performance.now(), dead = false, timer = 0, size = "";

  const clear = () => { if (!group) return; scene.remove(group); kit?.dispose(); group = null; kit = null; };
  function rebuild(force = false) {
    if (dead) return;
    const m = measure(host);
    if (!m) { clear(); sig = ""; canvas.style.visibility = "hidden"; return; }
    const s = JSON.stringify([m.W, m.H, ...Object.values(m.regions).map((r) => r && [r.x0, r.x1, r.y0, r.y1].map(Math.round))]);
    if (!force && s === sig) return;
    sig = s; clear();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75), sz = `${m.W}x${m.H}x${dpr}`;
    if (sz !== size) { size = sz; renderer.setPixelRatio(dpr); renderer.setSize(m.W, m.H, false); camera.right = m.W; camera.top = m.H; camera.updateProjectionMatrix(); }
    group = new THREE.Group(); scene.add(group);
    kit = buildDecor(THREE, group, { table, W: m.W, H: m.H, regions: m.regions });
    canvas.style.visibility = "visible";
    kit.update(0.5, 0); renderer.render(scene, camera);
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(() => rebuild(), 90); };
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(later) : null;
  ro?.observe(host); host.querySelectorAll(".board, .board-wrap, .hud, .status-strip, .match-bubble").forEach((e) => ro?.observe(e));
  const mo = typeof MutationObserver === "function" ? new MutationObserver(later) : null;
  host.querySelectorAll(".board").forEach((e) => mo?.observe(e, { childList: true }));
  window.addEventListener("resize", later);

  function frame(now) {
    raf = 0; if (dead) return;
    if (!document.hidden) {
      if (now - last >= 1000 / fps - 2) {
        last = now;
        if (kit) { kit.update((now - t0) / 1000, 0); renderer.render(scene, camera); }
      }
      raf = requestAnimationFrame(frame);
    }
  }
  const onVis = () => { if (!document.hidden && !raf && !reduced && !dead) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", onVis);
  rebuild();
  // the cards may not be there yet (portraits load first): look again a few times, then rely on the observers
  [250, 800, 2000].forEach((ms) => setTimeout(() => rebuild(), ms));
  if (!reduced) raf = requestAnimationFrame(frame);

  const api = {
    canvas, get kit() { return kit; }, refresh: () => rebuild(true),
    dispose() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro?.disconnect(); mo?.disconnect();
      window.removeEventListener("resize", later); document.removeEventListener("visibilitychange", onVis);
      clear(); renderer.dispose(); renderer.forceContextLoss?.(); canvas.remove();
    },
  };
  host.__decor = api; // (the screenshot checks read the placed pieces from here)
  return api;
}
