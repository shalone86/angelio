// The Jesse Tree page (angelio.org/jesse-tree/): the tree with today's box (the same tree and save as the home page,
// js/jesse-view.js), and every day's story to pick and watch (js/jesse-stories.js). The tree is there in Advent and
// Christmas; the stories all year. ?jesse=2026-12-20 previews another day (nothing is saved while previewing).
import { jesseDay, cleanSave, statusLine, SAVE_KEY, ORNAMENTS } from "/js/jesse-tree.js";
import { jesseVoice } from "/js/jesse-voice.js";

const $ = (id) => document.getElementById(id);
const preview = new URLSearchParams(location.search).get("jesse");
const info = jesseDay(preview || new Date());

const ui = {
  stage: $("jesse-stage"), status: $("jesse-status"), card: $("jesse-card"), cardName: $("jesse-name"), cardRef: $("jesse-ref"),
  cardLine: $("jesse-line"), cardJesus: $("jesse-jesus"), cardSay: $("jesse-say"), watchBtn: $("jesse-watch"), skipBtn: $("jesse-skip"),
  hint: $("jesse-hint"), caption: $("jesse-caption"), soundHint: $("jesse-nosound"), openBtn: $("jesse-open"), hangBtn: $("jesse-hang"),
  tray: $("jesse-tray"),
};
const voice = jesseVoice({
  onSilent: () => { if (ui.soundHint) ui.soundHint.hidden = false; },
  onSound: () => { if (ui.soundHint) ui.soundHint.hidden = true; },
});
ui.speak = (text) => voice.say(text);
ui.hush = () => voice.stop();

let three = null;
const loadThree = () => (three ??= import("/vendor/three-r128.min.js")); // sets globalThis.THREE
let tree = null;

// The tree: in season, today's box under it; out of season, a note (the stories below still play).
async function startTree() {
  if (!info.show) {
    $("jesse-h").textContent = "🎁 The boxes";
    ui.status.textContent = "The Jesse Tree's boxes come back on the First Sunday of Advent. You can watch every story below any time!";
    ui.stage.hidden = true;
    return;
  }
  let raw = null;
  try { raw = preview ? null : JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"); } catch { /* a fresh tree */ }
  const save = cleanSave(raw, info.year);
  const store = (s) => { if (preview) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* full or private */ } };
  ui.status.textContent = statusLine(info, save);
  try {
    await loadThree();
    const { mountJesseTree } = await import("/js/jesse-view.js");
    tree = await mountJesseTree(ui, info, save, store);
  } catch {
    ui.stage.classList.add("jesse-nogl");
    ui.status.textContent = "This device can't show the Jesse Tree. Try another browser!";
  }
}

// The stories: ▶ on any day opens the player above the list and plays it.
const playerBox = $("jt-player"), caption = $("jt-caption");
let player = null, making = null;
async function getPlayer() {
  await loadThree();
  const { storyPlayer } = await import("/js/jesse-stories.js");
  return storyPlayer(playerBox, voice, {
    onEnd: (id) => {
      const k = ORNAMENTS.findIndex((o) => o.id === id), next = ORNAMENTS[k + 1];
      caption.textContent = next ? `The end. Next: day ${k + 2}, ${next.name} ▶` : "The end. Merry Christmas!";
      caption.dataset.next = next?.id ?? "";
      mark(null);
    },
  });
}
function mark(id) {
  for (const b of document.querySelectorAll("[data-play]")) b.classList.toggle("on", b.dataset.play === id);
}
async function play(id) {
  const k = ORNAMENTS.findIndex((o) => o.id === id);
  if (k < 0) return;
  try { tree?.pause(); } catch { /* fine */ }
  voice.stop();
  playerBox.hidden = false;
  caption.textContent = `Day ${k + 1}: ${ORNAMENTS[k].name}`; caption.dataset.next = "";
  mark(id);
  playerBox.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  try {
    player ??= await (making ??= getPlayer());
    player.play(id);
  } catch {
    caption.textContent = "This device can't show the stories. Try another browser!";
  }
}
function stop() {
  player?.stop(); voice.stop(); mark(null);
  playerBox.hidden = true;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-play]");
  if (b) { play(b.dataset.play); return; }
  if (e.target.closest("#jt-stop")) stop();
  else if (e.target.closest("#jt-caption") && caption.dataset.next) play(caption.dataset.next);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !playerBox.hidden) stop(); });

startTree();
