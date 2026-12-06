// Phones: swipe a drawer toward its edge to close it (down when standing up, right when lying down).
// swipeIntent is the pure part (hub/test/diorama-phone.test.js); attachSwipeClose wires it to touches.

/** The first move of a touch on a drawer: "close" starts dragging it shut, "scroll" leaves the touch to the page.
 *  A list that has been scrolled along (its scrollTop, or scrollLeft lying down) scrolls back first. */
export function swipeIntent(dx, dy, { sideways = false, listScrolled = false } = {}) {
  const along = sideways ? dx : dy;
  const across = sideways ? dy : dx;
  if (along <= 0 || Math.abs(across) > Math.abs(along)) return "scroll";
  return listScrolled ? "scroll" : "close";
}

/** How far a drawer must be dragged before letting go closes it (otherwise it springs back). */
export const closeDistance = (size) => Math.min(110, Math.max(40, size * 0.25));

/** Lets a drawer be dragged toward its edge with one finger; past closeDistance it calls onClose. */
export function attachSwipeClose(sheet, { onClose, enabled = () => true, sideways = () => false, scrollers = [] }) {
  let start = null, side = false, dragging = false, d = 0;
  sheet.addEventListener("touchstart", (e) => {
    start = null;
    if (!enabled() || e.touches.length !== 1) return;
    side = sideways();
    const t = e.touches[0];
    const listScrolled = scrollers.some((el) => el && el.contains(e.target) && (side ? el.scrollLeft : el.scrollTop) > 0);
    start = { x: t.clientX, y: t.clientY, listScrolled, decided: false };
    dragging = false;
    d = 0;
  }, { passive: true });
  sheet.addEventListener("touchmove", (e) => {
    if (!start || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x, dy = t.clientY - start.y;
    if (!start.decided) {
      if (!dx && !dy) return;
      start.decided = true;
      if (swipeIntent(dx, dy, { sideways: side, listScrolled: start.listScrolled }) !== "close") { start = null; return; }
      dragging = true;
      sheet.style.transition = "none";
    }
    if (e.cancelable) e.preventDefault();
    d = Math.max(0, side ? dx : dy);
    sheet.style.transform = side ? `translateX(${d}px)` : `translateY(${d}px)`;
  }, { passive: false });
  const end = () => {
    start = null;
    if (!dragging) return;
    dragging = false;
    sheet.style.transition = "";
    sheet.style.transform = "";
    if (d > closeDistance(side ? sheet.offsetWidth : sheet.offsetHeight)) onClose();
  };
  sheet.addEventListener("touchend", end);
  sheet.addEventListener("touchcancel", end);
}
