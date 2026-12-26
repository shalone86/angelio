// The animated-song player for Watch & Sing: a 3D stage with his voxel characters dancing to the song's beat, the words
// along the bottom, and big, simple controls. It plays the song's audio file (about 2 MB, instead of a 20–60 MB video).
//   const song = await mountSong(host, { item, player, audioUrl, onEnd });   song.destroy() when leaving the page
// `player` is already cleaned (data.js cleanPlayer). Nothing here may throw into the page: if 3D can't start, mountSong
// rejects and the caller shows the video instead.
import { readVox } from "../vox.js";
import { heardPart } from "../party.js";
import { beatList, sectionsFor, timedLines, lineIndexAt, litWords, wordsOf, clock } from "./data.js";
import { createStage } from "./stage.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ART = typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";

/** three.js, loaded once, only when a 3D song opens (the rest of Watch & Sing doesn't need it). */
let threeLoad;
export function loadThree(src = "vendor/three-r128.min.js") {
  if (window.THREE) return Promise.resolve();
  return (threeLoad ??= new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => { threeLoad = null; no(new Error("three.js didn't load")); };
    document.head.append(s);
  }));
}

/** His voxel models, by slug (the Drawings page's store, /api/art). A model that isn't there is simply left out. */
const modelCache = new Map();
export async function loadModels(slugs) {
  let list = {};
  try { list = (await (await fetch(`${ART}/api/art`)).json()).voxels ?? {}; } catch { return {}; }
  const out = {};
  await Promise.all([...new Set(slugs)].filter((n) => list[n]).map(async (n) => {
    const key = `${n}:${list[n].saved}`;
    if (!modelCache.has(key)) {
      modelCache.set(key, fetch(`${ART}/api/art/vox?slug=${encodeURIComponent(n)}&v=${encodeURIComponent(list[n].saved ?? "")}`)
        .then(async (r) => (r.ok ? { vox: readVox(await r.arrayBuffer()), fps: list[n].fps ?? 4 } : null)).catch(() => null));
    }
    const m = await modelCache.get(key);
    if (!m) modelCache.delete(key); // a failed download isn't remembered: the next open tries again
    else out[n] = m;
  }));
  return out;
}

// `stale()` (optional) says a newer mount has taken over while this one was loading: then it returns null and never touches `host`.
export async function mountSong(host, { item, player, audioUrl, onEnd, threeSrc, virtual = false, stale }) {
  await loadThree(threeSrc);
  if (stale?.()) return null;
  const models = await loadModels((player.characters ?? []).map((c) => c.slug));
  if (stale?.()) return null;
  const reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const beats = beatList(player, player.duration ?? 0);
  const sections = sectionsFor(player, beats);
  const lines = timedLines(player.lines);
  let wordsOn = true;
  try { wordsOn = localStorage.getItem("watch:song-words") !== "0"; } catch { /* default on */ }

  // Its own element inside the host: tearing this song down never wipes anything else in the slot.
  const el = document.createElement("div");
  el.className = "s3d-mount";
  host.querySelector(".s3d-loading")?.remove();
  host.append(el);
  el.innerHTML = `
    <div class="s3d" style="--accent:${esc(player.color)}">
      <div class="s3d-stage">
        <span class="s3d-badge">✨ New: animated song</span>
        <canvas class="s3d-canvas" aria-label="${esc(item.title)}, an animated song. Tap the dancers!" role="img"></canvas>
        <div class="s3d-wipe"></div>
        <div class="s3d-words" aria-live="off" ${lines.length ? "" : "hidden"}><div class="s3d-line"></div><div class="s3d-next"></div></div>
        <button class="s3d-big" aria-label="Play the song"><span aria-hidden="true">▶</span><b>Sing!</b></button>
        <p class="s3d-note" role="status" hidden></p>
      </div>
      <div class="s3d-bar">
        <button class="s3d-btn s3d-play" aria-label="Play" data-act="play">▶</button>
        <input class="s3d-scrub" type="range" min="0" max="1000" value="0" aria-label="Where we are in the song">
        <span class="s3d-time" aria-hidden="true">0:00</span>
        <button class="s3d-btn" data-act="replay" aria-label="Sing it again">🔁</button>
        <button class="s3d-btn s3d-wordsbtn" data-act="words" aria-label="Show or hide the words" aria-pressed="${wordsOn}" ${lines.length ? "" : "hidden"}>📝</button>
        <button class="s3d-btn" data-act="full" aria-label="Full screen">⛶</button>
      </div>
    </div>`;
  const root = el.querySelector(".s3d"), stageEl = root.querySelector(".s3d-stage"), canvas = root.querySelector("canvas");
  const bigBtn = root.querySelector(".s3d-big"), playBtn = root.querySelector(".s3d-play"), scrub = root.querySelector(".s3d-scrub");
  const timeEl = root.querySelector(".s3d-time"), wipe = root.querySelector(".s3d-wipe"), noteEl = root.querySelector(".s3d-note");
  const wordsEl = root.querySelector(".s3d-words"), lineEl = root.querySelector(".s3d-line"), nextEl = root.querySelector(".s3d-next");
  wordsEl.classList.toggle("off", !wordsOn);
  root.querySelector(".s3d-wordsbtn").setAttribute("aria-pressed", String(wordsOn));

  const stage = createStage(canvas, { player, models, reducedMotion: reduced });
  const audio = new Audio();
  audio.preload = "auto"; audio.src = audioUrl;
  let duration = player.duration ?? 0, playing = false, ended = false, userPaused = false, dragging = false, virtualClock = virtual, alive = true;
  let tNow = 0, lastAudio = -1, lastChange = 0, vt = 0, raf = 0, prev = performance.now();
  audio.addEventListener("loadedmetadata", () => { if (Number.isFinite(audio.duration) && audio.duration > 1) duration = audio.duration; });
  audio.addEventListener("error", () => {
    if (virtualClock) return;
    noteEl.hidden = false; bigBtn.hidden = true;
    noteEl.textContent = navigator.onLine === false ? "📵 This song isn't saved on this device. Pick another one, or sing it when we're back online." : "This song didn't load. Try again in a moment.";
    host.dispatchEvent(new CustomEvent("s3d-offline", { detail: noteEl.textContent }));
  });
  audio.addEventListener("ended", () => { playing = false; ended = true; showPlay(); bigBtn.hidden = false; bigBtn.querySelector("b").textContent = "Again!"; onEnd?.(heardPart(audio)); });

  function showPlay() { playBtn.textContent = playing ? "⏸" : "▶"; playBtn.setAttribute("aria-label", playing ? "Pause" : "Play"); }
  async function play() {
    if (ended) { ended = false; audio.currentTime = 0; vt = 0; bigBtn.querySelector("b").textContent = "Sing!"; }
    userPaused = false;
    if (virtualClock) { playing = true; bigBtn.hidden = true; showPlay(); return; }
    try { await audio.play(); playing = true; bigBtn.hidden = true; } catch { playing = false; bigBtn.hidden = false; }
    showPlay();
  }
  function pause(byUser = true) { playing = false; userPaused = byUser; audio.pause(); showPlay(); }
  function seek(t) { t = Math.max(0, Math.min(duration || t, t)); vt = t; tNow = t; if (!virtualClock) { try { audio.currentTime = t; } catch { /* not ready */ } } lastAudio = -1; ended = false; }

  // The song's clock: the audio's own time, smoothed (some browsers update it in coarse steps).
  function clockNow(now) {
    if (virtualClock) { if (playing) vt += Math.min(0.1, (now - prev) / 1000); return vt; }
    const a = audio.currentTime;
    if (!playing) return a;
    if (a !== lastAudio) { lastAudio = a; lastChange = now; return a; }
    return a + Math.min(0.3, (now - lastChange) / 1000);
  }

  // Words along the bottom.
  let shownKey = "", shownLit = -1;
  const lineHtml = (l) => wordsOf(l.text).map((w, i) => `<span class="w" data-i="${i}">${esc(w)}</span>`).join(" ");
  function updateWords(t) {
    if (!lines.length) return;
    const i = lineIndexAt(lines, t);
    const key = i >= 0 ? `l${i}` : t < lines[0].at ? "intro" : "gap";
    if (key !== shownKey) {
      shownKey = key; shownLit = -1;
      lineEl.innerHTML = i >= 0 ? lineHtml(lines[i]) : "";
      nextEl.textContent = i >= 0 ? lines[i + 1]?.text ?? "" : key === "intro" ? lines[0].text : "";
      lineEl.classList.remove("pop"); void lineEl.offsetWidth; lineEl.classList.add("pop");
      wordsEl.classList.toggle("empty", !lineEl.innerHTML && !nextEl.textContent);
    }
    if (i >= 0) {
      const lit = litWords(lines[i], t);
      if (lit !== shownLit) { shownLit = lit; lineEl.querySelectorAll(".w").forEach((w, k) => { w.classList.toggle("lit", k < lit); w.classList.toggle("now", k === lit - 1 && !!lines[i].times); }); }
    }
  }

  // The loop.
  let lastSec = 0, slow = 0, frames = 0, fpsStart = performance.now(), fps = 0;
  const stats = { fps: 0, frames: 0, pixelRatio: stage.pixelRatio };
  function loop(now) {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, Math.max(0.001, (now - prev) / 1000));
    let t = dragging ? tNow : clockNow(now);
    prev = now;
    if (!dragging) tNow = t;
    if (t > duration && duration) t = duration;
    // a new section: a quick soft flash
    const secs = sections;
    let si = 0; for (let i = 0; i < secs.length; i++) if (secs[i].at <= t) si = i;
    if (si !== lastSec) { lastSec = si; wipe.classList.remove("go"); void wipe.offsetWidth; wipe.classList.add("go"); }
    stage.frame(t, dt, beats, sections);
    updateWords(t);
    if (!dragging && duration) { scrub.value = String(Math.round((t / duration) * 1000)); }
    timeEl.textContent = `${clock(t)} / ${clock(duration)}`;
    // measure; on a slow device, draw fewer pixels
    frames++; stats.frames++;
    if (now - fpsStart > 2000) {
      fps = (frames * 1000) / (now - fpsStart); stats.fps = Math.round(fps * 10) / 10; frames = 0; fpsStart = now;
      if (stats.frames > 150 && playing && fps < 26 && stage.pixelRatio > 0.8) { slow++; if (slow >= 2) { stage.setPixelRatio(Math.max(0.75, stage.pixelRatio - 0.25)); stats.pixelRatio = stage.pixelRatio; slow = 0; } } else slow = 0;
    }
  }

  // Size to the box it's in.
  const fit = () => { const r = stageEl.getBoundingClientRect(); stage.resize(Math.round(r.width), Math.round(r.height)); };
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
  ro?.observe(stageEl);
  fit();

  // Controls.
  bigBtn.onclick = () => play();
  playBtn.onclick = () => (playing ? pause() : play());
  root.querySelector('[data-act="replay"]').onclick = () => { seek(0); play(); };
  root.querySelector('[data-act="words"]').onclick = (e) => {
    wordsOn = !wordsOn; wordsEl.classList.toggle("off", !wordsOn); e.currentTarget.setAttribute("aria-pressed", String(wordsOn));
    try { localStorage.setItem("watch:song-words", wordsOn ? "1" : "0"); } catch { /* fine */ }
  };
  const fullBtn = root.querySelector('[data-act="full"]');
  const setFull = (on) => { root.classList.toggle("full", on); document.documentElement.classList.toggle("s3d-lock", on); setTimeout(fit, 60); };
  fullBtn.onclick = async () => {
    const on = !root.classList.contains("full");
    setFull(on);
    try { if (on && root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" }); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch { /* the page-sized version still works */ }
  };
  const onFs = () => { if (!document.fullscreenElement && root.classList.contains("full") && root.dataset.nativeFull === "1") setFull(false); root.dataset.nativeFull = document.fullscreenElement ? "1" : "0"; };
  document.addEventListener("fullscreenchange", onFs);
  scrub.addEventListener("input", () => { dragging = true; tNow = (Number(scrub.value) / 1000) * duration; timeEl.textContent = `${clock(tNow)} / ${clock(duration)}`; });
  scrub.addEventListener("change", () => { dragging = false; seek((Number(scrub.value) / 1000) * duration); });
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    if (!playing && !ended && !userPaused && tNow === 0) return; // the first tap starts the song (the big button)
    stage.poke(e.clientX - r.left, e.clientY - r.top, tNow);
  });
  const onKey = (e) => {
    if (!root.isConnected || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "") && e.target !== scrub) return;
    if (e.key === " " && e.target === document.body) { e.preventDefault(); playing ? pause() : play(); }
    if (e.key === "Escape" && root.classList.contains("full")) setFull(false);
  };
  addEventListener("keydown", onKey);
  // A hidden tab pauses the song (and starts it again when you come back, if you hadn't paused it yourself).
  let wasPlaying = false;
  const onVis = () => { if (document.hidden) { wasPlaying = playing; if (playing) pause(false); } else if (wasPlaying && !userPaused) { wasPlaying = false; play(); } };
  document.addEventListener("visibilitychange", onVis);

  prev = performance.now();
  raf = requestAnimationFrame(loop);
  stage.frame(0, 0.016, beats, sections); // the first picture right away, behind the big ▶

  const api = {
    root, audio, stats,
    play, pause, seek,
    get time() { return tNow; }, get duration() { return duration; }, get playing() { return playing; },
    /** For tests and screenshots: ignore the audio and run the song's clock by itself. */
    useVirtualClock(on = true) { virtualClock = on; vt = tNow; },
    stage,
    destroy() {
      alive = false; cancelAnimationFrame(raf); ro?.disconnect();
      removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("fullscreenchange", onFs);
      document.documentElement.classList.remove("s3d-lock");
      audio.pause(); audio.removeAttribute("src"); audio.load();
      stage.dispose(); el.remove();
    },
  };
  root.__song3d = api;
  return api;
}
