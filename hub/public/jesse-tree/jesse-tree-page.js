// The Jesse Tree page (angelio.org/jesse-tree/), laid out like a course in Watch & Sing: one big "Play today's video"
// button, the tree with today's box (the same tree and save as the home page, js/jesse-view.js), then the 28 stories
// as a course list. Tapping one opens it on its own screen (#/day/<id>: back button, the story playing, ⏸ to pause),
// the way Watch & Sing plays a lesson. One story a day (his rule, Dec 18, 2026): nothing plays the next one by itself
// and there is no Next button. Watched stories get a ✓ (localStorage "jesse:seen",
// which Watch & Sing's Jesse Tree card reads too). The tree is there in Advent and Christmas; the stories all year.
// ?jesse=2026-12-20 previews another day (nothing is saved while previewing).
import { jesseDay, cleanSave, statusLine, SAVE_KEY, ORNAMENTS } from "/js/jesse-tree.js";
import { jesseVoice } from "/js/jesse-voice.js";
import { TRY, KIND_ICON } from "/js/jesse-try.js";
import { initGamepad } from "/js/gamepad.js";
initGamepad(); // a game controller moves around this page too (kit/gamepad.js: A opens, B goes back)

const $ = (id) => document.getElementById(id);
const preview = new URLSearchParams(location.search).get("jesse");
const info = jesseDay(preview || new Date());
const SEEN_KEY = "jesse:seen";

const ui = {
  stage: $("jesse-stage"), status: $("jesse-status"), card: $("jesse-card"), cardName: $("jesse-name"), cardRef: $("jesse-ref"),
  cardLine: $("jesse-line"), cardJesus: $("jesse-jesus"), cardSay: $("jesse-say"), watchBtn: $("jesse-watch"), skipBtn: $("jesse-skip"),
  hint: $("jesse-hint"), caption: $("jesse-caption"), soundHint: $("jesse-nosound"), openBtn: $("jesse-open"), hangBtn: $("jesse-hang"),
  tray: $("jesse-tray"),
};
const hints = () => [ui.soundHint, $("jt-nosound")];
const voice = jesseVoice({
  onSilent: () => { for (const h of hints()) if (h) h.hidden = false; },
  onSound: () => { for (const h of hints()) if (h) h.hidden = true; },
});
ui.speak = (text) => voice.say(text);
ui.hush = () => voice.stop();

let three = null;
const loadThree = () => (three ??= import("/vendor/three-r128.min.js")); // sets globalThis.THREE
let tree = null;

// ───────── the tree: in season, today's box under it; out of season, a note (the stories still play) ─────────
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

// ───────── watched stories ─────────
const seen = () => { try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
function markSeen(id) {
  const s = seen();
  if (!s.includes(id)) { s.push(id); try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch { /* full or private */ } }
}
function paintList() {
  // Today's video: in Advent, the day's own story; the rest of the year, the first one not watched yet.
  const s = new Set(seen()), advent = info.season === "advent";
  const today = advent ? ORNAMENTS[Math.min(info.day, ORNAMENTS.length) - 1] : ORNAMENTS.find((o) => !s.has(o.id)) ?? ORNAMENTS[0];
  const k = ORNAMENTS.indexOf(today);
  for (const a of document.querySelectorAll(".jt-day")) {
    const id = a.dataset.play, num = a.querySelector(".num");
    num.textContent = s.has(id) ? "✓" : num.dataset.n;
    a.classList.toggle("next", id === today.id);
  }
  $("jt-today").href = `#/day/${today.id}`;
  $("jt-today-b").textContent = advent ? "Play today's video" : `Play day ${k + 1}'s video`;
  $("jt-today-s").textContent = `Day ${k + 1}: ${today.name}${s.has(today.id) ? " ✓" : ""}`;
  $("jt-count").textContent = s.size ? `28 stories · ${s.size} watched` : "One for each day of Advent, read aloud. Tap one to watch it.";
}

// ───────── pictures of the stories, drawn as they scroll into view ─────────
let thumbs = null;
function startThumbs() {
  const imgs = [...document.querySelectorAll("[data-thumb]")];
  if (!("IntersectionObserver" in window) || !imgs.length) return;
  const queue = [];
  let busy = false;
  const pump = async () => {
    if (busy) return;
    busy = true;
    try {
      while (queue.length) {
        const img = queue.shift();
        await loadThree();
        thumbs ??= await import("/js/jesse-stories.js").then((m) => m.sceneThumbs());
        const url = thumbs(img.dataset.thumb);
        if (url) { img.src = url; img.hidden = false; }
        await new Promise((r) => setTimeout(r, 30)); // let the page breathe between pictures
      }
    } catch { /* no WebGL: the rows keep their numbers */ }
    busy = false;
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); }
    pump();
  }, { rootMargin: "200px" });
  for (const img of imgs) io.observe(img);
}

// ───────── one story on its own screen ─────────
const home = $("jt-home"), lesson = $("jt-lesson"), box = $("jt-player"), caption = $("jt-caption"), doneMsg = $("jt-done"), big = $("jt-bigplay"), pauseBtn = $("jt-pause"), tryBox = $("jt-try");
let player = null, making = null, listY = 0, cur = null, lastTap = -1e9;
addEventListener("pointerdown", () => { lastTap = performance.now(); }, true);
addEventListener("keydown", () => { lastTap = performance.now(); }, true);

async function getPlayer() {
  await loadThree();
  const { storyPlayer } = await import("/js/jesse-stories.js");
  return storyPlayer(box, voice, { onEnd: ended });
}
function ended(id) {
  markSeen(id);
  caption.textContent = "";
  pauseBtn.hidden = true;
  // One story a day: no next story here.
  const last = id === ORNAMENTS.at(-1).id;
  doneMsg.textContent = last ? "The end. Merry Christmas! ⭐" : "That's today's story! Come back tomorrow for the next one. ⭐";
  doneMsg.hidden = false;
  // then one thing to do together (his book's "Try it together"); 🔊 reads it
  const t = TRY[id];
  if (t) { $("jt-try-h").textContent = `${KIND_ICON[t[0]] ?? "⭐"} Try it together: ${t[0]}`; $("jt-try-p").textContent = t[1]; tryBox.hidden = false; }
}
// ⏸ (or a tap on the picture) holds the story; the big ▶ carries on from there.
function setPaused(on) {
  if (!player?.playing || player.paused === on) return;
  if (on) player.pause(); else player.resume();
  box.classList.toggle("paused", on);
  big.hidden = !on; pauseBtn.hidden = on;
}
async function play(id) {
  big.hidden = true; doneMsg.hidden = true; tryBox.hidden = true; box.classList.remove("paused");
  caption.textContent = "";
  try {
    player ??= await (making ??= getPlayer());
    if (cur !== id) return; // they went back while it loaded
    pauseBtn.hidden = !player.play(id);
  } catch {
    caption.textContent = "This device can't show the stories. Try another browser!";
  }
}
function showLesson(id) {
  const k = ORNAMENTS.findIndex((o) => o.id === id), o = ORNAMENTS[k];
  if (!o) { location.hash = "#/"; return; }
  doneMsg.hidden = true; tryBox.hidden = true; pauseBtn.hidden = true; box.classList.remove("paused");
  if (lesson.hidden) { listY = scrollY; try { tree?.pause(); } catch { /* fine */ } }
  home.hidden = true; lesson.hidden = false;
  cur = id;
  $("jt-title").textContent = o.name;
  $("jt-sub").textContent = `Day ${k + 1} of 28 · The Jesse Tree`;
  $("jt-ref").textContent = `📖 ${o.ref}${o.to ? ` → ${o.to}` : ""}`;
  $("jt-line").textContent = o.line;
  $("jt-jesus").textContent = o.jesus;
  document.title = `${o.name}: day ${k + 1} of the Jesse Tree · Angelio`;
  jump(0);
  // A phone only lets the story speak right after a tap; a story opened from a link waits for its ▶.
  player?.stop(); voice.stop();
  if (performance.now() - lastTap < 4000) play(id);
  else { big.hidden = false; caption.textContent = ""; }
}
function showList() {
  player?.stop(); voice.stop(); cur = null;
  lesson.hidden = true; home.hidden = false;
  document.title = TITLE;
  paintList();
  const y = listY;
  jump(y); requestAnimationFrame(() => jump(y));
}
const TITLE = document.title;
const jump = (y) => scrollTo({ top: y, behavior: "instant" }); // the page scrolls smoothly; a new screen doesn't
function route() {
  const m = /^#\/day\/([\w-]+)$/.exec(location.hash);
  if (m) showLesson(m[1]);
  else if (!lesson.hidden) showList();
}
addEventListener("hashchange", route);
document.addEventListener("click", (e) => {
  if (e.target.closest("#jt-again") && cur) play(cur);
  else if (e.target.closest("#jt-bigplay") && cur) { if (player?.paused) setPaused(false); else play(cur); }
  else if (e.target.closest("#jt-try-say") && cur && TRY[cur]) voice.say(TRY[cur][1]);
  else if (e.target.closest("#jt-pause")) setPaused(true);
  else if (e.target.closest("#jt-player canvas")) setPaused(!player?.paused);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lesson.hidden) $("jt-back").click();
  if (e.key === " " && !lesson.hidden && player?.playing && !e.target.closest("button, a")) { e.preventDefault(); setPaused(!player.paused); }
});

paintList();
startTree();
startThumbs();
route();
