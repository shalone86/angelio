// Plays a filmed lesson (tv/roku/film.mjs) on a TV that can't draw 3D fast enough: clip, question, clip, question… Clip i ends where
// question i waits; its last picture stays up while the child thinks and the next clip loads. The same rules as the Roku app (LessonScene.brs).
// No flash between two clips (a TV is slow to paint, and an empty video is black): the video only lets go of a clip once that clip's last
// picture is truly on the screen over it (lay), and the picture only goes once the next clip has truly drawn (drawn). Under and in the empty video: the same picture.
//   const c = playClips(box, "media/tv/click-along-…/", { poster, watch, onWatch, onEnd, onLeave })     c.key("a")   c.stop()
import { esc } from "../kit/ui.js";
import { sfx } from "../kit/sound.js";

/** A new order for the answers each time; True and False stay put. */
export function shuffle(choices, rnd = Math.random) {
  const order = choices.map((_, i) => i); if (/^(true|false)$/i.test(choices[0]?.text ?? "")) return order;
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
/** Where 10 seconds back or on lands in a clip: never past its question. */
export const skipTo = (at, by, seconds, ask) => { const last = ask ? ask.askAt : seconds - 1; return by > 0 && at >= last ? at : Math.max(0, Math.min(last, at + by)); };

export function playClips(box, base, { poster = "", watch = false, onWatch = () => {}, onEnd = () => {}, onLeave = () => {} } = {}) {
  box.innerHTML = `<div class="clips"><img class="still back" alt="" src="${esc(poster)}"><video playsinline preload="auto" poster="${esc(poster)}"></video><img class="still cover" alt="" decoding="sync" src="${esc(poster)}"><div class="over"></div><div class="paused" hidden></div><p class="wait-note" hidden></p></div>`;
  const root = box.firstElementChild, video = root.querySelector("video"), cover = root.querySelector(".cover"), back = root.querySelector(".back"), over = root.querySelector(".over"), paused = root.querySelector(".paused"), note = root.querySelector(".wait-note");
  let lesson = null, mode = "loading", i = 0, ask = null, cued = -1, seekTo = 0, covered = true, list = null, focus = 0, ready = false, aimed = false, out = null, orders = {}, first = {}, missed = false, played = 0, before = 0, btns = [], bpick = 0, think = 0, slow = 0, tries = 0, quizOnly = false, dead = false, laying = null, drawn = false, turn = 0;
  const fit = () => { over.style.transform = `scale(${root.clientWidth / 1920})`; }; addEventListener("resize", fit); fit();
  const clip = () => lesson.clips[i], src = (n) => base + lesson.clips[n].video, last = (n) => base + lesson.clips[n].still, wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // ───────── clips ─────────
  function cue(n) { cued = n; video.src = src(n); video.load(); new Image().src = last(n); }
  const dress = (n) => { if (!cover.src.endsWith(last(n))) cover.src = last(n); };
  /** Clip n's last picture over the video. Done when it is on the screen, and only then may the video change. */
  function lay(n) {
    dress(n); const mine = laying = Promise.race([cover.decode?.().catch(() => {}) ?? wait(300), wait(1500)]).then(() => { cover.classList.remove("off"); video.poster = back.src = last(n); return wait(250); }).then(() => { if (laying === mine) laying = null; });
    return mine;
  }
  /** Has the clip drawn a picture since it started? (Its clock runs before its first picture is there.) */
  function firstPicture(at) {
    drawn = false; const mine = ++turn, look = (_, m) => { if (mine !== turn || dead) return; if (video.paused || m.mediaTime < at - 0.1) return video.requestVideoFrameCallback(look); requestAnimationFrame(() => requestAnimationFrame(() => { if (mine === turn) drawn = true; })); };
    video.requestVideoFrameCallback?.(look);
  }
  function play(n, at = 0) {
    clearTimeout(think); mode = "clip"; i = n; ask = lesson.asks[n] ?? null; covered = true; seekTo = at; before = at; missed = false;
    const start = () => { if (dead || mode !== "clip" || i !== n) return; if (cued !== n) cue(n); if (at || video.currentTime) video.currentTime = at; firstPicture(at); still(); go(); };
    if (laying) laying.then(start); else start();
  }
  const go = () => video.play().catch(() => { if (!dead && mode === "clip" && video.paused && !video.error) { mode = "clip"; pause(true); } });   // (a browser that wants a press first: the pause buttons show, and OK goes on)
  function tick() {
    if (dead || mode !== "clip" || video.paused || video.seeking || cued !== i) return;
    const p = video.currentTime;
    if (covered) { if (p <= seekTo + 0.01 || (!drawn && p < seekTo + 0.4)) return; covered = false; tries = 0; cover.classList.add("off"); clearTimeout(slow); note.hidden = true; const n = i; setTimeout(() => { if (!covered && !laying && i === n) dress(n); }, 250); }
    if (p > before && p - before < 1.5) played += p - before; before = p;
    if (watch && !quizOnly && lesson.quiz && i === lesson.quiz.clip && p >= lesson.quiz.at) return finish();
    if (out != null && p >= out) clear();
    if (out == null && ask) draw(p);
  }
  const timer = setInterval(tick, 80);
  video.addEventListener("ended", () => {
    if (dead || mode !== "clip") return;
    clearTimeout(slow); note.hidden = true; const n = i, laid = lay(n); if (!ask) return finish();
    mode = "wait"; out = null; draw(9999); laid.then(() => { if (!dead && mode === "wait" && i === n && n + 1 < lesson.clips.length) cue(n + 1); });
    if (watch && !quizOnly) think = setTimeout(reveal, ask.kind === "build" ? 500 : 1300); else aim();
  });
  video.addEventListener("waiting", () => { if (mode === "clip" && !covered) still(); });
  video.addEventListener("error", () => { if (dead || !video.src) return; if (tries++ < 2 && mode === "clip") { const at = before; cued = -1; setTimeout(() => !dead && play(i, at), 800); } else if (mode === "clip") fail(); });
  const still = () => { clearTimeout(slow); slow = setTimeout(() => { if (dead || mode !== "clip" || !paused.hidden) return; note.textContent = "Loading…"; note.hidden = false; const n = setInterval(() => { if (dead || mode !== "clip" || (!video.paused && video.readyState > 2)) { note.hidden = true; clearInterval(n); } }, 200); }, 1500); };
  function fail() { mode = "error"; clear(); note.textContent = "The lesson can't be reached. Press OK to try again."; note.hidden = false; }

  // ───────── questions ─────────
  function clear() { over.innerHTML = ""; list = null; out = null; ready = aimed = false; focus = 0; }
  function draw(p) {
    if (ask.kind === "tap") { if (p >= clip().seconds - 0.6 && !ready) { ring(ask.x, ask.y, ""); ready = true; } return; }
    if (p < ask.askAt) return;
    if (!list) deal();
    let now = -1;
    list.forEach((c, k) => { if (p >= c.at) { c.el.classList.add("in"); if (now < 0 || c.at > list[now].at) now = k; } });
    ready = list.every((c) => p >= c.at);
    if (!aimed) list.forEach((c, k) => c.el.classList.toggle("read", k === now && !c.out && ask.kind !== "build"));
  }
  const ring = (x, y, label) => over.insertAdjacentHTML("beforeend", `<span class="ring" style="left:${x}px;top:${y}px">${label ? `<b>${esc(label)}</b>` : ""}</span>`);
  function deal() {
    const key = ask.kind === "build" ? ask.section : i, order = (orders[key] ??= shuffle(ask.choices)); let x = ask.x, y = ask.y; over.innerHTML = "";
    if (ask.spot) ring(ask.spot.x, ask.spot.y, ask.spot.label);
    if (ask.ask) over.insertAdjacentHTML("beforeend", `<p class="asks" style="left:${ask.ask.x}px;top:${ask.y - 52 * ask.ask.lines - 52}px;height:${52 * ask.ask.lines + 28}px">${esc(ask.ask.text)}</p>`);
    list = order.map((n) => {
      const c = ask.choices[n], el = document.createElement("div"); el.className = "card"; if (c.count === 0) el.classList.add("dim");
      el.style.cssText = `left:${x}px;top:${y}px;width:${c.w}px;height:${c.h}px;font-size:${ask.fs}px`; el.innerHTML = `<i></i><span>${esc(c.text)}</span>${c.count > 1 ? `<small>${c.count}</small>` : ""}`; over.append(el);
      if (ask.dir === "row") x += c.w + ask.gap; else y += c.h + ask.gap;
      return { el, at: c.at, right: c.right, text: c.text, out: c.count === 0 };
    });
    focus = Math.max(0, list.findIndex((c) => !c.out));
  }
  function aim() { if (!list) return; aimed = true; list.forEach((c, k) => { c.el.classList.remove("read"); c.el.classList.toggle("aim", k === focus && !c.out); }); }
  function step(by) { for (let k = focus + by; list?.[k]; k += by) if (!list[k].out) { focus = k; break; } aim(); }
  function right(c) { list.forEach((o) => { o.el.classList.remove("read", "aim"); if (o !== c) o.el.classList.add("dim"); }); c.el.classList.add("right"); out = ask.outAt; }
  function choose() {
    if (ask.kind === "tap") { first[i] ??= true; clear(); return onward(); }
    aim(); const c = list[focus];
    if (c.right) { first[i] ??= !missed; right(c); return onward(); }
    missed = true; first[i] = false; c.out = true; sfx.back?.(); c.el.classList.remove("aim"); c.el.classList.add("no"); const was = focus; step(1); if (focus === was) step(-1);
  }
  /** Just watching: the question answers itself, as on the website. */
  function reveal() { if (dead || mode !== "wait") return; if (ask.kind === "tap") clear(); else { const c = list.find((x) => x.right); right(c); } onward(); }
  function onward() { ready = false; play(i + 1, 0); }

  // ───────── pause: go on, just watch or answer, or leave ─────────
  function pause(blocked = false) {
    video.pause(); btns = [["▶ Go on", go2], [watch ? "🙋 With questions" : "👀 Just watch", () => { watch = !watch; onWatch(watch); go2(); }], ["All lessons", onLeave]]; if (blocked) btns.length = 1;
    paused.innerHTML = btns.map((b) => `<span class="btn">${b[0]}</span>`).join(""); paused.hidden = false; bpick = 0; mark();
  }
  const mark = () => [...paused.children].forEach((e, k) => e.classList.toggle("on", k === bpick));
  function go2() { paused.hidden = true; go(); }
  function finish() {
    mode = "end"; video.pause(); clear(); clearTimeout(think); const all = lesson.asks.length, part = watch && !quizOnly && lesson.quiz ? lesson.clips.slice(0, lesson.quiz.clip).reduce((a, c) => a + c.seconds, lesson.quiz.at) : lesson.clips.reduce((a, c) => a + c.seconds, 0);
    onEnd({ total: watch ? 0 : all, right: Object.values(first).filter(Boolean).length, seen: quizOnly ? 1 : Math.min(1, played / part), quiz: watch && !quizOnly && lesson.quiz ? () => { quizOnly = true; watch = false; first = {}; play(lesson.quiz.clip, lesson.quiz.at); } : null });
  }

  async function load() {
    mode = "loading"; note.hidden = true; clearTimeout(slow); slow = setTimeout(() => { note.textContent = "Loading…"; note.hidden = false; }, 1500);
    try { const r = await fetch(`${base}lesson.json`); if (!r.ok) throw new Error(r.status); lesson = await r.json(); } catch { if (!dead) fail(); return; }
    if (!dead) play(0, 0);
  }
  load();
  return {
    get state() { return { mode, i, t: video.currentTime, ready, watch, paused: !paused.hidden, played }; },
    key(b) {
      if (!paused.hidden) { if (b === "a") return btns[bpick][1](); bpick = Math.max(0, Math.min(btns.length - 1, bpick + (b === "right" || b === "down" ? 1 : -1))); return mark(); }
      if (mode === "error") return b === "a" ? load() : undefined;
      if (mode !== "clip" && mode !== "wait") return;
      if (ready && !(watch && !quizOnly)) { if (b === "a") return choose(); return list && step(b === "right" || b === "down" ? 1 : -1); }
      if (mode === "wait" || covered) return;
      if (b === "a") return pause();
      if (b === "left" || b === "right") { const at = skipTo(video.currentTime, b === "right" ? 10 : -10, clip().seconds, ask); if (at !== video.currentTime) { if (out == null || at < out) clear(); before = at; video.currentTime = at; } }
    },
    stop() { dead = true; clearInterval(timer); clearTimeout(think); clearTimeout(slow); removeEventListener("resize", fit); video.pause(); video.removeAttribute("src"); video.load(); },
  };
}
