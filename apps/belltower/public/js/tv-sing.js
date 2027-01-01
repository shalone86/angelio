// One hymn on a TV (tv/?hymn=silent-night), opened by the TV menu (apps/watch/public/js/tv/). It is the Songbook's own sing-along
// (songbook.js) with only the buttons a TV needs (his words, Dec 31, 2026: "to play it, to play it slower, and to pick bells, voice, or
// choir"), and a language button on the hymns that have two. It starts by itself, and the buttons go away while it sings.
// To the menu: { three: "back" } and { three: "end" }, as the lessons say it.
import * as S from "./kit/store.js";
S.init("belltower:v1", { best: 0, ringer: "brother", book: [], amens: 0, season: "" });       // (the same save as app.js: the gold stars)
import { remoteButton, quietWhenHidden } from "./kit/gamepad.js";
import { mountSongbook, singableHymns, shelfOf } from "./songbook.js";
import { languagesOf, LANG_NAMES } from "./hymns.js";
import { loadSongs } from "./songs.js";
import { loadSung, voicesFor, VOICE_LABELS } from "./sung.js";

/** The sounds one button goes through: bells, voice, choir (not the two at once), those this hymn has. */
export const tvVoices = (hymn, lang) => voicesFor(hymn, lang).filter((v) => v !== "both");

const SKY = { advent: ["#3a2f6b", "#6a55a8"], christmas: ["#1e2a5a", "#3b4a8c"], lent: ["#4b2a63", "#7a4a8f"], easter: ["#8a5a00", "#c08a1a"], eastern: ["#5e1721", "#a04a2a"], fun: ["#8a2460", "#c8553d"] };
const KEEP = "belltower:tv", AWAY = 4000;

export async function start(win = globalThis) {
  const { document } = win, app = document.getElementById("app"), bar = document.getElementById("tvbar"), id = new URLSearchParams(win.location.search).get("hymn") ?? "";
  const $ = (q) => app.querySelector(q), tell = (three) => (win.parent !== win ? win.parent.postMessage({ three }, win.location.origin) : three === "back" && win.history.back());
  let kept = {}; try { kept = JSON.parse(win.localStorage.getItem(KEEP)) ?? {}; } catch { /* none yet */ }
  const keep = (more) => { kept = { ...kept, ...more }; try { win.localStorage.setItem(KEEP, JSON.stringify(kept)); } catch { /* private mode */ } };
  const fit = () => { document.body.style.zoom = win.innerWidth / 960; }; fit();                 // drawn for a picture 960 wide, as big as the TV
  quietWhenHidden(win);

  let hymn = null, btns = [], pick = 0, timer = 0, on = false, over = false;
  win.addEventListener("keydown", (e) => {
    const b = remoteButton(e); if (!b || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); if (e.repeat && b === "a") return;                                        // holding OK is one press
    if (b === "b") return tell("back");
    if (!hymn || over) return;
    const away = bar.classList.contains("away"); show();
    if (away && b !== "a") return;                                                               // the first arrow only brings the buttons back; OK pauses at once
    if (b === "a") return btns[pick].press();
    pick = Math.max(0, Math.min(btns.length - 1, pick + (b === "right" || b === "down" ? 1 : -1))); draw();
  });

  // His recordings and his own songs come from the Studio: a moment for them, then it starts without.
  await Promise.race([Promise.all([loadSung(), loadSongs()]), new Promise((ok) => setTimeout(ok, 2500))]);
  hymn = singableHymns().find((h) => h.id === id); if (!hymn) return tell("back");
  mountSongbook(app, id, undefined, { starsOf: () => S.settings().watched ?? {}, onSung: () => { const w = S.settings().watched ?? {}; S.setSetting("watched", { ...w, [id]: (w[id] ?? 0) + 1 }); end(); } });
  await null; await document.fonts?.ready;
  const [a, b] = SKY[hymn.fun ? "fun" : shelfOf(hymn)] ?? ["#1d4f68", "#4a8fa8"]; document.body.style.background = `linear-gradient(${a}, ${b}) fixed`;

  const toggle = $("[data-toggle]"), voiceBtn = $("[data-voice-mode]");
  const lang = () => $("[data-lang].on")?.dataset.lang ?? languagesOf(hymn)[0], voice = () => Object.keys(VOICE_LABELS).find((v) => VOICE_LABELS[v] === voiceBtn.textContent);
  const sound = (v) => { for (let n = 0; n < 5 && voice() !== v; n++) voiceBtn.click(); };        // the Songbook's own button goes through them all
  const pace = (slow) => $(`[data-speed="${slow ? "slow" : "easy"}"]`).click();
  const play = (yes) => { if (yes !== on) toggle.click(); on = yes; draw(); show(); };
  const settle = () => { const all = tvVoices(hymn, lang()); sound(all.includes(kept.sound) ? kept.sound : all[0]); };
  const speak = () => {                                                                          // another language: from the top, with the sound picked before if it has it
    const all = languagesOf(hymn), next = all[(all.indexOf(lang()) + 1) % all.length], was = on;
    play(false); $(`[data-lang="${next}"]`).click(); settle(); line(true); if (was) play(true); else draw();
  };
  function draw() {
    btns = [
      { text: on ? "⏸ Pause" : "▶ Play", press: () => play(!on) },
      { text: "🐢 Slower", set: !!kept.slow, press: () => { keep({ slow: !kept.slow }); pace(kept.slow); draw(); } },
      { text: VOICE_LABELS[voice()], press: () => { const all = tvVoices(hymn, lang()); sound(all[(all.indexOf(voice()) + 1) % all.length]); keep({ sound: voice() }); draw(); } },
      ...(languagesOf(hymn).length > 1 ? [{ text: `🌍 ${LANG_NAMES[lang()] ?? lang()}`, press: speak }] : []),
    ];
    pick = Math.min(pick, btns.length - 1);
    bar.innerHTML = btns.map((x, i) => `<span class="tvbtn${i === pick ? " on" : ""}${x.set ? " set" : ""}">${x.text}</span>`).join("");
    document.body.classList.toggle("voiced", voice() === "sung");
  }
  /** The buttons, until nothing is pressed for a while; paused, they stay. They come back on Pause. */
  function show() {
    bar.hidden = false; bar.classList.remove("away"); clearTimeout(timer);
    if (on) timer = setTimeout(() => { bar.classList.add("away"); pick = 0; draw(); }, AWAY);
  }
  /** The line being sung, big, and the one after it. */
  let now = -1;
  function line(first = false) {
    const el = $(".sing-lyrics span.on")?.closest("[data-line]"), n = first ? 0 : el ? Number(el.dataset.line) : now; if (n === now && !first) return;
    now = n; app.querySelectorAll("[data-line]").forEach((p) => { const k = Number(p.dataset.line); p.classList.toggle("now", k === n); p.classList.toggle("next", k === n + 1); });
  }
  function end() { if (over) return; over = true; on = false; clearTimeout(timer); bar.hidden = true; tell("end"); }
  setInterval(() => { line(); if (on && !over && toggle.textContent.startsWith("▶")) end(); }, 120);   // (it stopped by itself: sung to the end)

  if (kept.slow) pace(true);
  settle(); line(true); draw(); play(true);
  return { hymn };
}
if (globalThis.document?.body?.classList.contains("tv-sing")) start();
