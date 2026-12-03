// The Jesse Tree panel on the home page: shown only in Advent and the Christmas season (jesseDay), and only then does it
// load three.js and the tree (jesse-view.js), so the rest of the year the home page loads nothing more.
// ?jesse=2026-12-20 previews another day (nothing is saved while previewing).
import { jesseDay, cleanSave, statusLine, SAVE_KEY } from "./jesse-tree.js";
import { jesseVoice } from "./jesse-voice.js";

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
    cardLine: $("jesse-line"), cardJesus: $("jesse-jesus"), cardSay: $("jesse-say"), watchBtn: $("jesse-watch"), skipBtn: $("jesse-skip"),
    hint: $("jesse-hint"), caption: $("jesse-caption"), soundHint: $("jesse-nosound"), openBtn: $("jesse-open"), hangBtn: $("jesse-hang"),
  };
  // read aloud in the family's recorded voices (the same pick as the games), the computer voice only for the rest
  // (and a note on the tree when this device can't play sound at all)
  const voice = jesseVoice({
    onSilent: () => { if (ui.soundHint) ui.soundHint.hidden = false; },
    onSound: () => { if (ui.soundHint) ui.soundHint.hidden = true; },
  });
  ui.speak = (text) => voice.say(text);
  ui.hush = () => voice.stop();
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
