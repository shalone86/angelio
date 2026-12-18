// Background music for the arcade games (Dec 17, 2026): the chant tones (8 Eastern tones, 2 Latin psalm tones, Kyrie,
// Trisagion, Alleluia) in his upbeat style, with chip leads (Bell, Pluck, Game Boy, Flute, Stereo) over the all-chiptune band. It's all
// made by code as it plays (kit/arcade-music.js, a copy of workshop/three/arcade-music.js), so there's nothing to download.
//
//   import { startGameMusic } from "./kit/game-music.js";
//   startGameMusic({ sounds: () => S.settings().sounds });
//
// - Starts on the first tap or key press (browsers allow sound only after one), and never when sounds are off.
// - A 🎵 button in the top bar opens a small menu: the song playing, Next song, and Music off/on for every game
//   (one setting on this site, angelio:music).
// - Each song: the theme, two solos in random order (never the same one twice in a row), then the theme again. Then another song, never the same chant
//   twice in a row (also across games in one visit), in his upbeat style (#7, "bright") at 110 to 120 BPM,
//   each song with one of five chip leads, never the same lead twice in a row (Dec 17, his ask).
// - Quiet under the voice lines, and paused while the tab is hidden.
import "./arcade-music.js";
import { isTalking } from "./tts.js";

const KEY = "angelio:music", LAST = "angelio:music:last", LAST_SOLO = "angelio:music:solo", LAST_LEAD = "angelio:music:lead";
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const session = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { return null; } };

/** Is music switched on (for every game)? */
export const musicOn = () => store(KEY) !== "off";

/** The next song: a random chant (not `last`) in a random style, with a chip lead that isn't `lastLead`. `rand` is for tests. */
export function pickNext(last = null, rand = Math.random, lastLead = null) {
  const AM = globalThis.ArcadeMusic;
  const pool = AM.CHANTS.filter((id) => id !== last);
  const id = pool[Math.floor(rand() * pool.length)];
  const styles = AM.GAME_STYLES || Object.keys(AM.CHANT_STYLES), style = styles[Math.floor(rand() * styles.length)];
  const leads = (AM.GAME_LEADS || [AM.GAME_SOUND.style]).filter((l, _, all) => all.length < 2 || l !== lastLead);
  const lead = leads[Math.floor(rand() * leads.length)];
  return { id, style, lead, vid: AM.chantVersion(id, style) };
}

/** A song's name to show, without the style ("Tone 8 (Eastern)"). */
export function songName(id) {
  const s = globalThis.ArcadeMusic.SONGS[id];
  return s ? s.title.split(" · ")[0] : "";
}

/** The parts of one song: the theme, two solos (or a breakdown) in random order, the theme again. The solos never
 *  repeat back to back, also from one song to the next (`lastSolo` is the one that played last). */
export function partsOf(lastSolo = null, rand = Math.random) {
  const [a, b] = globalThis.ArcadeMusic.soloOrder(2, lastSolo, rand);
  return ["melody", a, b, "melody"];
}

let started = false;
/** Plays music in this game. Returns { stop, toggle, next, playing(), song() }. */
export function startGameMusic({ sounds = () => true, volume = 0.175, button = true } = {}) {
  if (started) return started;
  const AM = globalThis.ArcadeMusic;
  let ctx = null, out = null, timer = null, song = null, parts = [], part = 0, nextAt = 0, seed = 0;

  function newSong() {
    song = pickNext(session(LAST), Math.random, session(LAST_LEAD));
    session(LAST, song.id); session(LAST_LEAD, song.lead);
    seed = Math.floor(Math.random() * 1e9);
    parts = partsOf(session(LAST_SOLO)); part = 0;
    session(LAST_SOLO, parts[2]);
    if (menu) fill();
  }
  function tick() {
    if (!ctx || ctx.state !== "running") return;
    if (!sounds() || !musicOn()) return stop();
    out.gain.setTargetAtTime(isTalking() ? 0.4 : 1, ctx.currentTime, 0.25); // quieter under the voice
    while (nextAt < ctx.currentTime + 2) {
      if (!song || part >= parts.length) { if (song) nextAt += 1.2; newSong(); }
      const st = AM.CHANT_STYLES[song.style], sec = parts[part];
      AM.schedule(ctx, out, song.vid, nextAt, { ...AM.GAME_SOUND, style: song.lead || AM.GAME_SOUND.style, beat: st.beat || sec === "drums" || sec === "perc", space: st.space, section: sec, seed, take: part, volume });
      nextAt += AM.loopLength(song.vid); part++;
    }
  }
  function play() {
    if (!sounds() || !musicOn() || out) return;
    try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    ctx.resume();
    out = ctx.createGain(); out.connect(ctx.destination);
    song = null; nextAt = ctx.currentTime + 0.6;
    tick(); clearInterval(timer); timer = setInterval(tick, 400);
    paint();
  }
  function stop() {
    clearInterval(timer); timer = null;
    if (out) { const o = out; o.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => o.disconnect(), 900); out = null; }
    paint();
  }
  function toggle() {
    store(KEY, musicOn() ? "off" : "on");
    if (musicOn()) play(); else stop();
  }
  /** Skip to another song (turns music on if it was off). */
  function next() {
    if (!musicOn()) store(KEY, "on");
    if (!out) { play(); return paint(); }
    const old = out; old.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(() => old.disconnect(), 900);
    out = ctx.createGain(); out.connect(ctx.destination);
    song = null; nextAt = ctx.currentTime + 0.5;
    tick(); paint();
  }

  // the first tap or key press starts it
  const first = () => { removeEventListener("pointerdown", first, true); removeEventListener("keydown", first, true); setTimeout(play, 900); };
  addEventListener("pointerdown", first, true);
  addEventListener("keydown", first, true);
  // hidden tab: pause (and pick up where it left off)
  document.addEventListener("visibilitychange", () => { if (!ctx || !out) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  // the 🎵 button, next to ⚙️ in the top bar: opens a small menu (song name, Next song, Music off/on)
  const btns = new Set(); let btn = null, menu = null; // btn = the one whose menu is open
  const BIG = "display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:0 14px;border:0;border-radius:14px;font:inherit;font-size:18px;cursor:pointer;text-align:left";
  function paint() {
    const on = musicOn() && sounds();
    for (const x of btns) {
      if (!x.isConnected) { btns.delete(x); continue; }
      const t = on ? "🎵" : "🔇"; if (x.textContent !== t) x.textContent = t; // only on a change: the in-game watcher sees text changes
      x.setAttribute("aria-expanded", String(!!menu && x === btn));
      x.setAttribute("aria-label", on ? "Music is on. Tap for music choices." : "Music is off. Tap for music choices.");
      x.title = "Music";
    }
    if (menu) fill();
  }
  function fill() {
    const on = musicOn() && sounds();
    menu.innerHTML = "";
    const now = document.createElement("div");
    now.style.cssText = "padding:4px 6px 8px;font-size:15px;opacity:.75";
    now.textContent = !sounds() ? "Sounds are off in ⚙️" : on && song ? "🎶 " + songName(song.id) : on ? "🎶 Music is starting" : "Music is off";
    menu.append(now);
    const b = (label, bg, fn) => { const x = document.createElement("button"); x.type = "button"; x.textContent = label; x.style.cssText = BIG + ";background:" + bg + ";color:#2b2440"; x.addEventListener("click", (e) => { e.stopPropagation(); fn(); }); menu.append(x); };
    if (sounds()) {
      b("⏭️ Next song", "#ffe9a8", next);
      const gap = document.createElement("div"); gap.style.height = "8px"; menu.append(gap);
      b(on ? "🔇 Music off" : "🎵 Music on", "#e8e4f4", toggle);
    }
  }
  function close() { if (!menu) return; menu.remove(); menu = null; removeEventListener("pointerdown", outside, true); paint(); }
  function outside(e) { if (menu && !menu.contains(e.target) && !btns.has(e.target)) close(); }
  function open() {
    menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    const r = btn.getBoundingClientRect(), up = r.top > innerHeight / 2;
    menu.style.cssText = "position:fixed;z-index:9999;width:230px;padding:10px;border-radius:18px;background:#fff;box-shadow:0 8px 30px rgba(0,0,0,.25);" +
      (up ? "bottom:" + Math.round(innerHeight - r.top + 6) : "top:" + Math.round(r.bottom + 6)) + "px;" +
      (r.left + r.width / 2 < innerWidth / 2 ? "left:" + Math.max(8, Math.round(r.left)) : "right:" + Math.max(8, Math.round(innerWidth - r.right))) + "px";
    document.body.append(menu);
    addEventListener("pointerdown", outside, true);
    paint();
  }
  function makeBtn(cls, css) {
    const x = document.createElement("button");
    x.type = "button"; x.className = cls;
    x.setAttribute("aria-haspopup", "menu");
    if (css) x.style.cssText = css;
    x.addEventListener("click", (e) => { e.stopPropagation(); const again = menu && btn === x; close(); if (!again) { btn = x; open(); } });
    btns.add(x);
    return x;
  }
  if (button) {
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    // in the top bar, next to ⚙️
    const nav = document.querySelector(".topbar .nav");
    if (nav) nav.insertBefore(makeBtn("music-toggle", "font-size:20px;line-height:1;min-width:44px;min-height:44px;border:0;background:none;cursor:pointer;padding:0 4px"), nav.querySelector('[data-nav="grownups"]'));
    // and in every game's own bar while playing (the top bar is hidden then): right after its 🔊
    const addInGame = () => {
      let added = false;
      for (const v of document.querySelectorAll("button[data-voice]")) {
        if (v.nextElementSibling?.classList.contains("music-in-game")) continue;
        v.after(makeBtn(v.className.replace(/\btoggle\b/, "").trim() + " music-in-game")); added = true;
      }
      if (added) paint();
    };
    new MutationObserver(() => addInGame()).observe(document.body, { childList: true, subtree: true });
    addInGame();
  }

  started = { stop, toggle, next, playing: () => !!out, song: () => song && songName(song.id) };
  return started;
}
