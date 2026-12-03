// The Jesse Tree panel on the home page: shown only in Advent and the Christmas season (jesseDay), and only then does it
// load three.js and the tree (jesse-view.js), so the rest of the year the home page loads nothing more.
// ?jesse=2026-12-20 previews another day (nothing is saved while previewing).
import { jesseDay, cleanSave, statusLine, SAVE_KEY } from "./jesse-tree.js";

const $ = (id) => document.getElementById(id);

export async function startJesse() {
  const section = $("jesse");
  if (!section) return;
  const preview = new URLSearchParams(location.search).get("jesse");
  const info = jesseDay(preview || new Date());
  if (!info.show) return;
  section.hidden = false;

  let raw = null;
  try { raw = preview ? null : JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"); } catch { /* a fresh tree */ }
  const save = cleanSave(raw, info.year);
  const store = (s) => { if (preview) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* full or private */ } };

  const ui = {
    stage: $("jesse-stage"), status: $("jesse-status"), card: $("jesse-card"), cardName: $("jesse-name"), cardRef: $("jesse-ref"),
    cardLine: $("jesse-line"), cardSay: $("jesse-say"), openBtn: $("jesse-open"), hangBtn: $("jesse-hang"),
  };
  ui.status.textContent = statusLine(info, save);
  // the tree waits until the panel is near the screen
  await new Promise((res) => {
    if (!("IntersectionObserver" in window)) return res();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); res(); } }, { rootMargin: "300px" });
    io.observe(section);
  });
  try {
    await import("/vendor/three-r128.min.js"); // sets globalThis.THREE
    const { mountJesseTree } = await import("./jesse-view.js");
    await mountJesseTree(ui, info, save, store);
  } catch {
    ui.stage.classList.add("jesse-nogl");
    ui.status.textContent = "This device can't show the Jesse Tree. Try another browser!";
  }
}

startJesse();
