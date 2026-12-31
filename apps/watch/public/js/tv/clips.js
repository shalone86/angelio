// Plays a filmed lesson (tv/roku/film.mjs) on a TV that can't draw 3D fast enough. The whole lesson is one video (tv/roku/join.mjs): it pauses in
// the short still moment after each question, and the answer lets it carry on. The video never changes: going from one file to the next made his
// Fire TV blink black, however well it was hidden. lesson.clips[i] is the part up to question i: { from, seconds }, and times in questions count from there.
// A song or an older video (no questions, no film.json) plays the same way: playClips(box, "", { video: "media/…mp4", all: "All songs" }).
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

export function playClips(box, base, { poster = "", watch = false, video: plain = "", all = "All lessons", onWatch = () => {}, onEnd = () => {}, onLeave = () => {} } = {}) {
  box.innerHTML = `<div class="clips"><video playsinline preload="auto" poster="${esc(poster)}"></video><img class="still cover" alt="" src="${esc(poster)}"><div class="over"></div><div class="paused" hidden></div><p class="wait-note" hidden></p></div>`;
  const root = box.firstElementChild, video = root.querySelector("video"), cover = root.querySelector(".cover"), over = root.querySelector(".over"), paused = root.querySelector(".paused"), note = root.querySelector(".wait-note");
  if (plain) { watch = false; root.classList.add("plain"); video.addEventListener("loadedmetadata", () => { lesson.clips[0].seconds = video.duration || 1e6; }); }
  let lesson = null, mode = "loading", i = 0, ask = null, covered = true, list = null, focus = 0, ready = false, aimed = false, out = null, orders = {}, first = {}, missed = false, played = 0, before = 0, btns = [], bpick = 0, think = 0, slow = 0, tries = 0, quizOnly = false, dead = false, drawn = false, turn = 0;
  const fit = () => { over.style.transform = `scale(${root.clientWidth / 1920})`; }; addEventListener("resize", fit); fit();
  const clip = () => lesson.clips[i], now = () => video.currentTime - (lesson?.clips[i].from ?? 0);

  // ───────── the video ─────────
  /** Has it truly drawn a picture? (Its clock runs before its first picture is there.) */
  function firstPicture() {
    drawn = false; const mine = ++turn, look = () => { if (mine !== turn || dead) return; if (video.paused) return video.requestVideoFrameCallback(look); requestAnimationFrame(() => requestAnimationFrame(() => { if (mine === turn) drawn = true; })); };
    video.requestVideoFrameCallback?.(look);
  }
  function load2(at) { covered = true; cover.classList.remove("off"); video.src = base + lesson.video; video.load(); if (at) video.currentTime = at; firstPicture(); still(); }
  /** On with part n. Coming from the question before it, the video is already there and only has to go on. */
  function play(n, at = 0) {
    clearTimeout(think); mode = "clip"; i = n; ask = lesson.asks[n] ?? null; missed = false; const to = clip().from + at, here = video.currentTime;
    if (!video.src) load2(to); else if (here < to - lesson.still - 0.1 || here > to + 0.6) video.currentTime = to;
    before = now(); go();
  }
  const go = () => video.play().catch(() => { if (!dead && mode === "clip" && video.paused && !video.error) { mode = "clip"; pause(true); } });   // (a browser that wants a press first: the pause buttons show, and OK goes on)
  function tick() {
    if (dead || mode !== "clip" || video.paused || video.seeking) return;
    const p = now();
    if (covered) { if (!drawn && video.currentTime < 0.4) return; covered = false; tries = 0; cover.classList.add("off"); clearTimeout(slow); note.hidden = true; }
    if (p > before && p - before < 1.5) played += p - before; before = p;
    if (watch && !quizOnly && lesson.quiz && i === lesson.quiz.clip && p >= lesson.quiz.at) return finish();
    if (ask && p >= clip().seconds) return question();
    if (out != null && p >= out) clear();
    if (out == null && ask) draw(p);
  }
  const timer = setInterval(tick, 60);
  function question() {
    video.pause(); clearTimeout(slow); note.hidden = true; mode = "wait"; if (out != null) clear(); draw(9999);
    if (watch && !quizOnly) think = setTimeout(reveal, ask.kind === "build" ? 500 : 1300); else aim();
  }
  video.addEventListener("ended", () => { if (!dead && mode === "clip") finish(); });
  video.addEventListener("waiting", () => { if (mode === "clip" && !covered) still(); });
  video.addEventListener("error", () => { if (dead || !video.src) return; const at = video.currentTime || clip().from + Math.max(0, before); if (tries++ < 3 && mode !== "end") setTimeout(() => { if (dead) return; load2(at); if (mode === "clip") go(); }, 800); else if (mode === "clip") fail(); });
  const still = () => { clearTimeout(slow); slow = setTimeout(() => { if (dead || mode !== "clip" || !paused.hidden) return; note.textContent = "Loading…"; note.hidden = false; const n = setInterval(() => { if (dead || mode !== "clip" || (!video.paused && video.readyState > 2)) { note.hidden = true; clearInterval(n); } }, 200); }, 1500); };
  function fail() { mode = "error"; clear(); note.textContent = `The ${plain ? "video" : "lesson"} can't be reached. Press OK to try again.`; note.hidden = false; }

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
    video.pause(); btns = [["▶ Go on", go2], [watch ? "🙋 With questions" : "👀 Just watch", () => { watch = !watch; onWatch(watch); go2(); }], [all, onLeave]]; if (plain) btns.splice(1, 1); if (blocked) btns.length = 1;
    paused.innerHTML = btns.map((b) => `<span class="btn">${b[0]}</span>`).join(""); paused.hidden = false; bpick = 0; mark();
  }
  const mark = () => [...paused.children].forEach((e, k) => e.classList.toggle("on", k === bpick));
  function go2() { paused.hidden = true; go(); }
  function finish() {
    mode = "end"; video.pause(); clear(); clearTimeout(think); const asked = lesson.asks.length, part = watch && !quizOnly && lesson.quiz ? lesson.clips.slice(0, lesson.quiz.clip).reduce((a, c) => a + c.seconds, lesson.quiz.at) : lesson.clips.reduce((a, c) => a + c.seconds, 0);
    onEnd({ total: watch ? 0 : asked, right: Object.values(first).filter(Boolean).length, seen: quizOnly ? 1 : Math.min(1, played / part), quiz: watch && !quizOnly && lesson.quiz ? () => { quizOnly = true; watch = false; first = {}; play(lesson.quiz.clip, lesson.quiz.at); } : null });
  }

  async function load() {
    mode = "loading"; note.hidden = true; clearTimeout(slow); slow = setTimeout(() => { note.textContent = "Loading…"; note.hidden = false; }, 1500);
    try { if (plain) lesson = { video: plain, still: 0, clips: [{ from: 0, seconds: 1e6 }], asks: [] }; else { const r = await fetch(`${base}film.json`); if (!r.ok) throw new Error(r.status); lesson = await r.json(); } } catch { if (!dead) fail(); return; }
    if (!dead) { video.removeAttribute("src"); play(0, 0); }
  }
  load();
  return {
    get state() { return { mode, i, t: now(), ready, watch, paused: !paused.hidden, played }; },
    key(b) {
      if (!paused.hidden) { if (b === "a") return btns[bpick][1](); bpick = Math.max(0, Math.min(btns.length - 1, bpick + (b === "right" || b === "down" ? 1 : -1))); return mark(); }
      if (mode === "error") return b === "a" ? load() : undefined;
      if (mode !== "clip" && mode !== "wait") return;
      if (ready && !(watch && !quizOnly)) { if (b === "a") return choose(); return list && step(b === "right" || b === "down" ? 1 : -1); }
      if (mode === "wait" || covered) return;
      if (b === "a") return pause();
      if (b === "left" || b === "right") { const was = now(), at = skipTo(was, b === "right" ? 10 : -10, clip().seconds, ask); if (at !== was) { if (out == null || at < out) clear(); before = at; video.currentTime = clip().from + at; } }
    },
    stop() { dead = true; clearInterval(timer); clearTimeout(think); clearTimeout(slow); removeEventListener("resize", fit); video.pause(); video.removeAttribute("src"); video.load(); },
  };
}
