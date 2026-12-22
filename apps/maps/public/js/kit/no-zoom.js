// Keeps the whole page from zooming while a kid plays (Dec 21, 2026, his words: "my youngest daughter, 3, zooms the whole
// screen (not just the diorama area) and then can't get out. Even I can't get out without closing the app.").
// Play screens fill the window and their canvases take every touch (touch-action: none), so once the page itself was
// pinched bigger there was no room left to pinch it back. While `active()` is true this:
//   - sets the viewport to maximum-scale=1 (Android and installed apps stop page zoom there),
//   - cancels two-finger page zoom and double-tap zoom on iPhone and iPad (Safari ignores that viewport setting),
//   - and if the page still ends up zoomed (a phone setting can force zoom), shows a big "Zoom out" button, lets
//     every touch pinch the page again until it's back to normal, and tells the game to ignore those touches.
// A game's own pinch (the diorama's camera) still works: it listens to pointer events, which this leaves alone.
// Menus and finish screens stay zoomable: pass `active` so the lock only holds during play.
// Master copy: kit/no-zoom.js (npm run kit-sync copies it to every app and to hub/public/js/no-zoom.js).

const ZOOMED = 1.03; // visualViewport.scale above this counts as zoomed in

export function pageZoomed(vv = globalThis.visualViewport) {
  return !!vv && vv.scale > ZOOMED;
}

/** The viewport content with the zoom lock added (on) or taken back out (off). Pure, for tests. */
export function viewportContent(content, on) {
  const parts = String(content || "width=device-width, initial-scale=1").split(",").map((s) => s.trim()).filter(Boolean)
    .filter((p) => !/^(maximum-scale|user-scalable)\s*=/i.test(p));
  if (on) parts.push("maximum-scale=1", "user-scalable=no");
  return parts.join(", ");
}

let started = false;

/**
 * Lock page zoom on this page. `active` says when (default: always). Call once per page; the lock follows `active`
 * whenever <body>'s classes change, so a game that adds "candle-game" on play needs nothing more.
 */
export function lockPageZoom({ active = () => true } = {}) {
  if (started || typeof document === "undefined") return;
  started = true;
  const doc = document;
  const root = doc.documentElement;
  const vv = globalThis.visualViewport;
  let meta = doc.querySelector('meta[name="viewport"]');
  if (!meta) { meta = doc.createElement("meta"); meta.name = "viewport"; doc.head.append(meta); }
  const original = meta.getAttribute("content") || "width=device-width, initial-scale=1";

  const style = doc.createElement("style");
  style.textContent = `
html.no-page-zoom, html.no-page-zoom body { touch-action: manipulation; }
html.page-zoomed, html.page-zoomed * { touch-action: manipulation !important; }
.zoom-escape { position: fixed; left: 0; top: 0; z-index: 2147483000; transform-origin: 0 0; display: flex; align-items: center; gap: 8px;
  margin: 0; padding: 14px 22px; border: 4px solid #fff; border-radius: 999px; background: #2563eb; color: #fff;
  font: 900 22px/1 Nunito, system-ui, sans-serif; box-shadow: 0 6px 18px rgb(0 0 0 / .35); cursor: pointer; }
.zoom-escape[hidden] { display: none; }`;
  doc.head.append(style);

  const btn = doc.createElement("button");
  btn.type = "button";
  btn.className = "zoom-escape";
  btn.hidden = true;
  btn.setAttribute("aria-label", "Zoom the screen back out");
  btn.innerHTML = '<span aria-hidden="true">🔍</span> Zoom out';

  let on = false;
  const isOn = () => { try { return !!active(); } catch { return false; } };

  // Put the button at the top left of what's on screen, at its normal size however far the page is zoomed.
  function place() {
    if (!vv) return;
    const s = 1 / Math.max(1, vv.scale);
    btn.style.transform = `translate(${vv.offsetLeft + 12 * s}px, ${vv.offsetTop + 12 * s}px) scale(${s})`;
  }
  function check() {
    const zoomed = on && pageZoomed(vv);
    root.classList.toggle("page-zoomed", zoomed);
    if (zoomed && !btn.isConnected) doc.body?.append(btn);
    btn.hidden = !zoomed;
    if (zoomed) place();
  }
  function apply() {
    const want = isOn();
    if (want === on) { check(); return; }
    on = want;
    meta.setAttribute("content", viewportContent(original, on));
    root.classList.toggle("no-page-zoom", on);
    check();
  }

  btn.addEventListener("click", () => {
    // Setting the viewport again snaps the page back to 1x where the browser allows it; where it doesn't, every touch
    // can pinch the page again (html.page-zoomed) until it's back.
    meta.setAttribute("content", viewportContent(original, false).replace(/initial-scale=[\d.]+/, "initial-scale=1.0001"));
    requestAnimationFrame(() => { meta.setAttribute("content", viewportContent(original, on)); setTimeout(check, 350); });
  });

  // iPhone and iPad: Safari ignores maximum-scale, so stop its pinch and double-tap zoom here. Never while the page is
  // already zoomed, so pinching back out always works.
  const block = (e) => { if (on && !pageZoomed(vv) && e.cancelable) e.preventDefault(); };
  doc.addEventListener("gesturestart", block, { passive: false });
  doc.addEventListener("gesturechange", block, { passive: false });
  doc.addEventListener("touchmove", (e) => { if (e.touches && e.touches.length > 1) block(e); }, { passive: false });
  let lastEnd = 0;
  doc.addEventListener("touchend", (e) => {
    const now = Date.now();
    // A quick second tap on the page's background would zoom it on older iPads; taps on buttons and the game still count.
    if (now - lastEnd < 320 && (e.target === doc.body || e.target === root)) block(e);
    lastEnd = now;
  }, { passive: false });

  vv?.addEventListener("resize", check);
  vv?.addEventListener("scroll", () => { if (!btn.hidden) place(); });
  if (doc.body) new MutationObserver(apply).observe(doc.body, { attributes: true, attributeFilter: ["class"] });
  globalThis.addEventListener?.("hashchange", apply);
  apply();
}
