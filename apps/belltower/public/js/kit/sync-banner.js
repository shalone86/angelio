// "New progress from another device. Update": a small banner on an app's HOME screen when a sync merge for the playing kid is
// parked (kit/sync.js never writes into a running app's save, so it waits for the next open). Tapping Update writes it
// (applyPendingSync) and reloads the page, which is safe because the kid is on the home screen, never in the middle of a game.
// Anywhere else (a game, a lesson) the banner stays away and the merge applies at the next open, as before.
import { applyPendingSync, hasPendingSync } from "./sync.js";

const SAY = "New progress from another device. Tap Update to see it.";
/** A home screen: the app's start page, no route (#/ or nothing). Games and lessons all have a longer route. */
export const isHomeHash = (hash) => /^#?\/?$/.test(String(hash ?? ""));

export function mountSyncBanner(doc = typeof document !== "undefined" ? document : null, store = (() => { try { return localStorage; } catch { return null; } })()) {
  if (!doc || !store) return null;
  const win = doc.defaultView ?? globalThis;
  let el = null;
  const css = () => {
    if (doc.getElementById("sync-banner-css")) return;
    const s = doc.createElement("style");
    s.id = "sync-banner-css";
    s.textContent = ".sync-banner{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:max(16px,env(safe-area-inset-bottom));z-index:55;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);padding:6px 6px 6px 14px;border-radius:999px;background:#fff;color:#183153;border:3px solid #ffc93c;box-shadow:0 4px 0 rgb(0 0 0/.18);font:800 .95rem/1.2 Nunito,system-ui,sans-serif}.sync-banner button{flex:none;min-width:44px;min-height:44px;border:0;border-radius:999px;font:800 1rem Nunito,system-ui,sans-serif;cursor:pointer}.sync-banner .up{padding:0 16px;background:#ffc93c;color:#4a3300;box-shadow:0 3px 0 #d99a12}.sync-banner .hear{background:#eaf3ff;font-size:1.1rem}.sync-banner button:active{transform:translateY(2px);box-shadow:none}";
    doc.head.appendChild(s);
  };
  const hide = () => { el?.remove(); el = null; };
  const show = () => {
    if (el) return;
    css();
    el = doc.createElement("div");
    el.className = "sync-banner";
    el.setAttribute("role", "status");
    el.innerHTML = `<span>New progress from another device</span><button class="hear" type="button" aria-label="Read this to me">🔊</button><button class="up" type="button">Update</button>`;
    el.querySelector(".up").onclick = () => { applyPendingSync(store); win.location.reload(); };
    el.querySelector(".hear").onclick = () => import("./tts.js").then((m) => m.speak(SAY)).catch(() => {});
    doc.body.appendChild(el);
  };
  const check = () => { if (isHomeHash(win.location.hash) && hasPendingSync(store)) show(); else hide(); };
  check();
  win.addEventListener("hashchange", check);
  doc.addEventListener("visibilitychange", check);
  const t = setInterval(check, 4000);
  win.addEventListener("pagehide", () => clearInterval(t));
  return { check };
}
