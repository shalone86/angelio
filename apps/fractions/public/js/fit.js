// Keep the whole question on one screen. The number pad (or the answer buttons) sits fixed at the bottom; on a short
// screen, like a laptop with its browser bars, a picture plus the boxes to type in could end up under it, out of sight.
// watchFit shrinks the question's pictures just enough that everything ends above the bottom bar (never below
// MIN of their size), and keeps the page's bottom padding equal to the bar's real height. It runs again whenever
// the screen, the bubble's words, the board or the bar change size.

/** The pictures that may shrink: the top-level ones only (number lines never: they're tapped by position). */
export const PICS = ".visual, .shape-wrap, .bars, .split-wrap, .lesson-example";
/** Never smaller than this share of full size. */
export const MIN = 0.5;
/** Space to leave above the bar, in px. */
export const GAP = 10;

/** How much to scale pictures that are `picH` px tall in all so the page ends `over` px higher (1 = full size). */
export function fitScale(over, picH, min = MIN) {
  if (!(over > 0) || !(picH > 0)) return 1;
  return Math.max(min, Math.min(1, (picH - over) / picH));
}

/** Watch a play screen; returns a function that stops watching. */
export function watchFit(play, dock) {
  let raf = 0;
  const fit = () => {
    raf = 0;
    if (!play.isConnected) return;
    if ((window.visualViewport?.scale ?? 1) > 1.01) return; // pinch-zoomed: kit/dock.js moves the bar, leave the page alone
    const d = dock.getBoundingClientRect();
    const atBottom = d.height > 0 && d.top > innerHeight * 0.4; // sideways phones have the bar as a right-hand column
    document.body.style.setProperty("--dock-h", `${atBottom ? Math.ceil(d.height) : 0}px`);
    const board = play.querySelector(".board");
    if (!board) return;
    const pics = [...board.querySelectorAll(PICS)].filter((el) => !el.parentElement.closest(PICS));
    for (const el of pics) { el.style.transform = ""; el.style.marginBottom = ""; }
    if (!pics.length) return;
    const limit = (atBottom ? d.top : innerHeight) - GAP; // where the question must end, with the page at the top
    const over = board.getBoundingClientRect().bottom + scrollY - limit;
    const heights = pics.map((el) => el.getBoundingClientRect().height);
    const z = fitScale(over, heights.reduce((a, b) => a + b, 0));
    if (z >= 1) return;
    pics.forEach((el, i) => {
      el.style.transformOrigin = "top center";
      el.style.transform = `scale(${z.toFixed(3)})`;
      el.style.marginBottom = `${-(heights[i] * (1 - z)).toFixed(1)}px`; // a transform alone keeps the old space
    });
  };
  const later = () => { if (!raf) raf = requestAnimationFrame(fit); };
  const ro = new ResizeObserver(later);
  ro.observe(play);
  ro.observe(dock);
  const mo = new MutationObserver(later); // a new question can be the same height as the last, shrunk one
  mo.observe(play, { childList: true, subtree: true });
  mo.observe(dock, { childList: true });
  addEventListener("resize", later);
  document.fonts?.ready.then(later);
  later();
  return () => { ro.disconnect(); mo.disconnect(); removeEventListener("resize", later); cancelAnimationFrame(raf); };
}
