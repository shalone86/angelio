// Background music for the arcade games (Dec 17, 2026): the chant tones (8 Eastern tones, 2 Latin psalm tones, Kyrie,
// Trisagion, Alleluia) in his three picked styles, with his sound: Chip Bell lead over the all-chiptune band. It's all
// made by code as it plays (kit/arcade-music.js, a copy of workshop/three/arcade-music.js), so there's nothing to download.
//
//   import { startGameMusic } from "./kit/game-music.js";
//   startGameMusic({ sounds: () => S.settings().sounds });
//
// - Starts on the first tap or key press (browsers allow sound only after one), and never when sounds are off.
// - A 🎵 button in the top bar turns music off and on for every game (one setting on this site, angelio:music).
// - Each song: the theme, two solos in random order (never the same one twice in a row), then the theme again. Then another song, never the same chant
//   twice in a row (also across games in one visit), in one of the three styles picked at random.
// - Quiet under the voice lines, and paused while the tab is hidden.
import "./arcade-music.js";
import { isTalking } from "./tts.js";

const KEY = "angelio:music", LAST = "angelio:music:last", LAST_SOLO = "angelio:music:solo";
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const session = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { return null; } };

/** Is music switched on (for every game)? */
export const musicOn = () => store(KEY) !== "off";

/** The next song: a random chant (not `last`) in a random style. `rand` is for tests. */
export function pickNext(last = null, rand = Math.random) {
  const AM = globalThis.ArcadeMusic;
  const pool = AM.CHANTS.filter((id) => id !== last);
  const id = pool[Math.floor(rand() * pool.length)];
  const styles = Object.keys(AM.CHANT_STYLES), style = styles[Math.floor(rand() * styles.length)];
  return { id, style, vid: AM.chantVersion(id, style) };
}

/** The parts of one song: the theme, two solos (or a breakdown) in random order, the theme again. The solos never
 *  repeat back to back, also from one song to the next (`lastSolo` is the one that played last). */
export function partsOf(lastSolo = null, rand = Math.random) {
  const [a, b] = globalThis.ArcadeMusic.soloOrder(2, lastSolo, rand);
  return ["melody", a, b, "melody"];
}

let started = false;
/** Plays music in this game. Returns { stop, toggle, playing() }. */
export function startGameMusic({ sounds = () => true, volume = 0.15, button = true } = {}) {
  if (started) return started;
  const AM = globalThis.ArcadeMusic;
  let ctx = null, out = null, timer = null, song = null, parts = [], part = 0, nextAt = 0, seed = 0;

  function newSong() {
    song = pickNext(session(LAST));
    session(LAST, song.id);
    seed = Math.floor(Math.random() * 1e9);
    parts = partsOf(session(LAST_SOLO)); part = 0;
    session(LAST_SOLO, parts[2]);
  }
  function tick() {
    if (!ctx || ctx.state !== "running") return;
    if (!sounds() || !musicOn()) return stop();
    out.gain.setTargetAtTime(isTalking() ? 0.4 : 1, ctx.currentTime, 0.25); // quieter under the voice
    while (nextAt < ctx.currentTime + 2) {
      if (!song || part >= parts.length) { if (song) nextAt += 1.2; newSong(); }
      const st = AM.CHANT_STYLES[song.style], sec = parts[part];
      AM.schedule(ctx, out, song.vid, nextAt, { ...AM.GAME_SOUND, beat: st.beat || sec === "drums" || sec === "perc", space: st.space, section: sec, seed, take: part, volume });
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

  // the first tap or key press starts it
  const first = () => { removeEventListener("pointerdown", first, true); removeEventListener("keydown", first, true); setTimeout(play, 900); };
  addEventListener("pointerdown", first, true);
  addEventListener("keydown", first, true);
  // hidden tab: pause (and pick up where it left off)
  document.addEventListener("visibilitychange", () => { if (!ctx || !out) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  // the 🎵 button, next to ⚙️ in the top bar
  let btn = null;
  function paint() {
    if (!btn) return;
    const on = musicOn() && sounds();
    btn.textContent = on ? "🎵" : "🔇";
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Music is on. Tap to turn it off." : "Music is off. Tap to turn it on.");
    btn.title = on ? "Music on" : "Music off";
  }
  const nav = button && document.querySelector(".topbar .nav");
  if (nav) {
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "music-toggle";
    btn.style.cssText = "font-size:20px;line-height:1;min-width:44px;min-height:44px;border:0;background:none;cursor:pointer;padding:0 4px";
    btn.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    nav.insertBefore(btn, nav.querySelector('[data-nav="grownups"]'));
    paint();
  }

  started = { stop, toggle, playing: () => !!out };
  return started;
}
