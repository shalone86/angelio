// The Jesse Tree on the home page: a button beside Today's Lesson, shown only in Advent (jesseDay's "advent" season,
// the first Sunday of Advent to Christmas Eve). A tap opens the tree's panel under it; only then are three.js and the
// tree (jesse-view.js) loaded, so the home page loads nothing more until someone wants the tree.
// ?jesse=2026-12-20 previews another day (nothing is saved while previewing).
import { jesseDay, cleanSave, statusLine, SAVE_KEY } from "./jesse-tree.js";
import { jesseVoice } from "./jesse-voice.js";

const $ = (id) => document.getElementById(id);

export async function startJesse() {
  const section = $("jesse"), button = $("jesse-btn");
  if (!section || !button) return;
  const preview = new URLSearchParams(location.search).get("jesse");
  const info = jesseDay(preview || new Date());
  if (info.season !== "advent") return;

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
  const left = info.due - save.opened.length;
  $("jesse-btn-line").textContent = left > 0 ? (left === 1 ? "A box is waiting for you!" : `${left} boxes are waiting for you!`) : "See your tree and its stories.";
  button.hidden = false;

  // the tree waits for the button: a tap opens the panel (and a second tap folds it away)
  await new Promise((res) => {
    button.addEventListener("click", () => {
      const open = section.hidden;
      section.hidden = !open; button.setAttribute("aria-expanded", String(open));
      if (open) { section.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); res(); }
    });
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
