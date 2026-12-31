// Angelio's TV home (tv/): the interactive lessons by series and course, Which Way, Lord?, the hymns to sing along with, his songs
// and older videos, a search and the season's pop-up,
// all with the arrows, OK and Back. What is on it: menu.js. The Fire TV app opens watch/ and index.html sends it here.
import * as S from "../kit/store.js";
S.init("watch:v1", { watched: {} });
import { speak, stop } from "../kit/tts.js";
import { esc } from "../kit/ui.js";
import { quietWhenHidden, remoteButton } from "../kit/gamepad.js";
import { sawIt } from "../party.js";
import { SERIES, tvLibrary, courseRows, partyAt, seasonNow, lessonAfter, topCards, popsUp, findAll, filmOf, moreRows, moreAfter, hymnToday, MORE, IDEAS, KEYS } from "./menu.js";
import { HYMN_CARDS } from "../hymn-cards.js";
import { loadOwnCards } from "../own-songs.js";
import { playClips } from "./clips.js";

const $ = (id) => document.getElementById(id), saved = (k) => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } }, save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const params = new URLSearchParams(location.search), day = /^\d{4}-\d\d-\d\d$/.test(params.get("date") ?? "") ? params.get("date") : (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
// The app closes on Back only from watch/ with nothing after a # (MainActivity.java, isHome). So the top of this page says it is watch/,
// and everything deeper has a #/name: Back then comes here as Escape. Nothing is added to the browser's history.
const at = (name = "") => history.replaceState(null, "", `${new URL("./", document.baseURI).pathname}?tv=1${params.get("date") ? `&date=${day}` : ""}${name ? `#/${name}` : ""}`);
const watched = (id) => !!S.settings().watched?.[id], dayNo = Math.floor(Date.now() / 864e5);
/** A hymn sung whole has its gold star in Bell Tower's own save, on the same site; everything else is kept here. */
const seen = (x) => { if (x.kind !== "hymn") return watched(x.id); try { return JSON.parse(localStorage.getItem("belltower:v1") ?? "null")?.settings?.watched?.[x.id] > 0; } catch { return false; } };

let tv, season, rows = [], bar = [], r = 1, cols = [], view = "home", list = [], pick = 0, across = 1, typed = "", onPick = null, quiet = 0, close = null, player = null, filmed = {};
let justWatch = saved("tv:watch") === "1"; const setWatch = (on) => { justWatch = on; save("tv:watch", on ? "1" : "0"); };

// ───────── the home rows ─────────
const SKY = { advent: ["#3a2f6b", "#6a55a8"], christmas: ["#1e2a5a", "#3b4a8c"], lent: ["#4b2a63", "#7a4a8f"], easter: ["#8a5a00", "#d9a520"], eastern: ["#7a1f2b", "#b8653a"] };   // (as on the site's hymn cards)
/** A hymn has no picture: its first notes in the bell colors, and its name. */
const notes = (h) => { const [a, b] = SKY[h.shelf] ?? SKY[h.seasons?.[0]] ?? ["#2f6f8f", "#5fa0b8"]; return `<span class="pic notes${seen({ ...h, kind: "hymn" }) ? " done" : ""}" style="background:linear-gradient(160deg,${a},${b})">${h.notes.map(([c, x, w, y]) => `<i style="left:${x}%;width:${w}%;top:${y * 0.62}%;background:${c}"></i>`).join("")}<strong>${esc(h.title)}</strong></span>`; };
const pic = (l) => l.kind === "hymn" ? notes(l) : `<span class="pic${seen(l) ? " done" : ""}"><img alt="" data-src="${esc(l.poster ?? "")}"></span>`;
const tile = (l) => `<div class="tile${l.kind === "song" || l.kind === "old" ? " named" : ""}">${pic(l)}<b>${esc(l.title)}</b></div>`;   // a lesson's picture has its name on it, so the words under it show only on the picked one
function drawHome() {
  const more = moreRows(tv, HYMN_CARDS, season);
  bar = [{ id: "search", title: "", say: "Search", emoji: "🔍" }, ...SERIES.filter((s) => courseRows(tv).some((x) => x.series === s.id)), ...MORE.filter((s) => more.some((x) => x.series === s.id)), { id: "ask", title: "", say: justWatch ? "Just watch" : "Questions", emoji: justWatch ? "👀" : "🙋" }, { id: "voice", title: "", say: S.settings().readAloud === false ? "Voice off" : "Voice on", emoji: S.settings().readAloud === false ? "🔇" : "🔊" }];
  $("bar").innerHTML = `<span class="logo">Angelio</span>${bar.map((b) => `<span class="tab" data-tab="${b.id}">${b.emoji} ${esc(b.title)}${!b.title && b.say ? `<em>${esc(b.say)}</em>` : ""}</span>`).join("")}`;
  const cards = topCards(tv, { season, last: saved("tv:last"), watched, hymn: hymnToday(HYMN_CARDS, season, dayNo) });
  rows = [{ items: bar }, { items: cards }, ...(season ? [{ id: "season", title: season.label, emoji: season.emoji, series: "", items: season.lessons }] : []), ...courseRows(tv).map((x) => ({ ...x, items: x.party ? [...x.lessons, x.party] : x.lessons })), ...more];
  $("rows").innerHTML = rows.slice(1).map((x, i) => i === 0
    ? `<div class="row top"><div class="strip">${cards.map((c) => `<div class="big" style="${c.kind === "season" ? `--tint:${season.color}` : ""}">${c.hymn ? notes(c.hymn) : `<span class="pic"><img alt="" data-src="${esc(c.lesson?.poster ?? "tv/which-way.jpg")}"></span>`}<i>${c.emoji} ${esc(c.label)}</i>${c.lesson || c.hymn ? "" : `<strong>${esc(c.title)}</strong>`}</div>`).join("")}</div></div>`
    : `<div class="row"><h2>${x.emoji} ${esc(x.title)} <small>${heard(x)}</small></h2><div class="strip">${x.items.map(tile).join("")}</div></div>`).join("");
  cols = rows.map((x, i) => Math.min(cols[i] ?? (i ? 0 : 1), x.items.length - 1));
  r = Math.min(r, rows.length - 1);
  show(false);
}
const heard = ({ items, one = "lesson" }) => { const ls = items.filter((x) => x.kind !== "party"), n = ls.filter(seen).length; return n ? `${n} of ${ls.length} ${one === "hymn" ? "sung" : "watched"}` : `${ls.length} ${one}${ls.length === 1 ? "" : "s"}`; };
const openIt = (x) => x.kind === "game" ? openGame() : x.kind === "party" ? openParty(x) : x.kind === "hymn" ? openHymn(x.hymn ?? x) : x.kind === "song" || x.kind === "old" ? openVideo(x) : openLesson(x.lesson ?? x);
const rowEl = (i) => $("rows").children[i - 1];
function show(talk = true) {
  document.querySelectorAll("#home .on, #home .here").forEach((e) => e.classList.remove("on", "here"));
  if (r === 0) document.querySelectorAll("#bar .tab")[cols[0]]?.classList.add("on");
  else {
    const row = rowEl(r), strip = row.querySelector(".strip"), el = strip.children[cols[r]];
    el.classList.add("on");
    const vw = innerWidth / 100, over = el.offsetLeft + el.offsetWidth - 92 * vw;                   // keep the picked one, and a peek of the next, on the screen
    strip.style.transform = `translateX(${-Math.max(0, Math.min(over + (cols[r] < strip.children.length - 1 ? 9 * vw : 0), el.offsetLeft - 4 * vw))}px)`;
    if (rows[r].series) document.querySelector(`[data-tab="${rows[r].series}"]`)?.classList.add("here");
  }
  const room = $("window").offsetHeight, top = r < 2 ? 0 : rowEl(r).offsetTop - Math.max(0, (room - rowEl(r).offsetHeight) * 0.35);
  $("rows").style.transform = `translateY(${-Math.max(0, Math.min(top, $("rows").offsetHeight - room))}px)`;
  pictures(); at(r > 1 ? "more" : "");
  if (talk) say(r === 0 ? rows[0].items[cols[0]].say ?? rows[0].items[cols[0]].title : `${rows[r].items[cols[r]].label ? `${rows[r].items[cols[r]].label}. ` : ""}${rows[r].items[cols[r]].title}`);
}
/** Only the pictures near the highlight are loaded, and the far ones let go: 128 of them would fill a small TV's memory. */
function pictures() {
  for (let i = 1; i < rows.length; i++) [...rowEl(i).querySelectorAll("img")].forEach((im, k) => {
    const near = Math.abs(i - Math.max(1, r)) <= (r < 2 ? 2 : 1) && Math.abs(k - cols[i]) <= 5;
    if (near && !im.getAttribute("src")) im.src = im.dataset.src; else if (!near && im.getAttribute("src")) im.removeAttribute("src");
  });
}
/** The name of the picked one is read out when the highlight rests on it, for those who can't read yet. */
function say(text) { clearTimeout(quiet); stop(); quiet = setTimeout(() => speak(text), 650); }

function move(b) {
  if (b === "left" || b === "right") { const n = cols[r] + (b === "right" ? 1 : -1); if (n < 0 || n >= rows[r].items.length) return; cols[r] = n; return show(); }
  const n = r + (b === "down" ? 1 : -1); if (n < 0 || n >= rows.length) return;
  r = n; show();
}
function okHome() {
  const x = rows[r].items[cols[r]];
  if (r > 0) return openIt(x);
  if (x.id === "search") return openSearch();
  if (x.id === "ask") { setWatch(!justWatch); drawHome(); return say(justWatch ? "Just watch. The questions answer themselves." : "With questions."); }
  if (x.id === "voice") { S.setSetting("readAloud", S.settings().readAloud === false); const on = S.settings().readAloud !== false; drawHome(); return on && speak("Voice on"); }
  r = rows.findIndex((q) => q.series === x.id); cols[r] = 0; show();                                 // a series: down to its first course
}

// ───────── a list of things to pick (the search's right side, the pop-up, the end of a lesson) ─────────
const mark = () => { document.querySelectorAll("#search .on, #pop .on, #stage .on").forEach((e) => e.classList.remove("on")); list[pick]?.classList.add("on"); };
/** left and right step, up and down go a whole line. False when it would go off the list. */
function step(b) {
  const n = pick + { left: -1, right: 1, up: -across, down: across }[b];
  if (n < 0 || n >= list.length || ((b === "left" || b === "right") && Math.floor(n / across) !== Math.floor(pick / across))) return false;
  pick = n; mark(); return true;
}
const buttons = (box, words, fn) => { list = [...box.querySelectorAll(".btn")]; across = list.length; pick = 0; onPick = fn; mark(); if (words) say(words); };

// ───────── the season's pop-up: once a day, and OK plays ─────────
function openPop() {
  save("tv:season-day", day); view = "pop"; at("season");
  const l = topCards(tv, { season, watched })[0].lesson;
  $("pop").innerHTML = `<div class="sheet" style="--tint:${season.color}"><img alt="" src="${esc(l.poster)}"><div class="in"><h1>${season.emoji} ${esc(season.line)}</h1>
    <div class="btns"><span class="btn">▶ ${esc(l.title)}</span><span class="btn">See everything</span></div></div></div>`;
  $("pop").hidden = false;
  buttons($("pop"), season.line, (i) => { shutPop(); if (i === 0) openLesson(l); });
}
function shutPop() { $("pop").hidden = true; view = "home"; stop(); clearTimeout(quiet); show(false); }

// ───────── the search ─────────
let keysSide = true, keyAt = 0, hits = [];
function openSearch() { view = "search"; at("search"); typed = ""; $("home").hidden = true; $("search").hidden = false; keyAt = 0; drawKeys(); find(); toKeys(); say("Search. Pick the letters."); }
function shutSearch() { $("search").hidden = true; $("home").hidden = false; view = "home"; stop(); clearTimeout(quiet); show(false); }
function drawKeys() { $("keys").innerHTML = KEYS.map((k) => `<span class="key${k.length > 1 || k === "⌫" ? " wide" : ""}">${k}</span>`).join(""); }
function find() {
  $("typed").textContent = typed || "🔍 What do you want to learn?"; $("typed").classList.toggle("none", !typed);
  hits = findAll(tv, HYMN_CARDS, typed);
  $("count").textContent = !typed.trim() ? "Or pick one of these:" : hits.length ? (hits.length === 1 ? "1 found" : hits.length === 30 ? "Lots of them! Add a letter." : `${hits.length} found`) : "Nothing found. Try another word.";
  $("hits").innerHTML = typed.trim() ? hits.map(tile).join("") : IDEAS.filter((w) => findAll(tv, HYMN_CARDS, w).length).map((w) => `<span class="idea">${w}</span>`).join("");
  $("hits").style.transform = ""; $("hits").querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; });
}
function toKeys() { keysSide = true; list = [...$("keys").children]; across = 6; pick = keyAt; mark(); }
function toHits() { const to = [...$("hits").children]; if (!to.length) return; keyAt = pick; keysSide = false; list = to; across = 3; pick = 0; mark(); sayHit(); }
const sayHit = () => { const el = list[pick]; if (!el) return; say(hits[pick]?.title ?? el.textContent); const line = Math.floor(pick / 3); $("hits").style.transform = `translateY(${-(line ? el.offsetTop - $("hits").firstElementChild.offsetTop : 0)}px)`; };
function type(k) { stop(); clearTimeout(quiet); typed = k === "⌫" ? typed.slice(0, -1) : k === "Space" ? (typed && !typed.endsWith(" ") ? `${typed} ` : typed) : (typed + k).slice(0, 18); find(); }
function searchKey(b) {
  if (keysSide) {
    if (b === "a") return type(KEYS[pick]);
    // the last line is Y, Z and two wide keys: Space sits under C and D, ⌫ under E and F
    if (b === "down" && pick >= 18 && pick < 24) { pick = [24, 25, 26, 26, 27, 27][pick - 18]; return mark(); }
    if (b === "up" && pick >= 24) { pick = [18, 19, 20, 22][pick - 24]; return mark(); }
    if (!step(b) && b === "right") toHits();
    return;
  }
  if (b === "a") { if (hits.length) return openIt(hits[pick]); typed = list[pick].textContent; find(); keyAt = 0; toKeys(); return toHits(); }
  if (b === "left" && pick % 3 === 0) { stop(); clearTimeout(quiet); return toKeys(); }
  if (step(b)) sayHit(); else if (b === "down" && Math.floor(pick / 3) < Math.floor((list.length - 1) / 3)) { pick = list.length - 1; mark(); sayHit(); }
}

// ───────── a lesson, or the game, filling the screen ─────────
function openStage(src, title) {
  stop(); clearTimeout(quiet);
  const from = view; view = "stage"; list = [];
  $("stage").innerHTML = `<iframe src="${src}" title="${esc(title)}" allow="autoplay; fullscreen"></iframe>`; $("stage").hidden = false; $("home").hidden = true; $("search").hidden = true;
  const frame = $("stage").firstElementChild; let wait = 0;
  frame.addEventListener("load", () => { frame.focus(); frame.contentWindow?.focus(); });
  close = () => {
    clearInterval(wait); removeEventListener("message", close.heard); $("stage").innerHTML = ""; $("stage").hidden = true; close = null; view = from; focus();
    if (from === "search") { $("search").hidden = false; at("search"); find(); toHits(); } else { $("home").hidden = false; drawHome(); }
  };
  close.heard = () => {}; close.wait = (fn) => { wait = setInterval(() => { try { if (fn(frame.contentWindow, frame.contentDocument)) clearInterval(wait); } catch { /* not there yet */ } }, 120); };
  return frame;
}
/** It starts by itself (picking it was the "Play"), and the picture goes to the edges of the TV. The line of buttons under it is for a mouse: OK pauses, left and right skip. */
function startIt(d) {
  if (justWatch) d.querySelector('[data-mode="watch"]')?.click();
  const st = d.createElement("style"); st.textContent = "html,body{padding:0!important;margin:0!important;overflow:hidden!important;max-width:none!important;background:#120c1e}body *:has(>#stage){padding:0!important;margin:0!important;max-width:none!important}#stage{width:min(100vw,calc(100vh * 16 / 9))!important;max-width:none!important;margin:0 auto!important;border-radius:0!important;box-shadow:none!important}.bar,#chips,#waitbar{display:none!important}"; d.head.append(st);
  const b = d.getElementById("play"); if (b?.textContent === "Play") b.click();
}
function openParty(p) {
  if (close) close(); const frame = openStage(`lesson3d.html?src=${p.src}`, p.title); at("party");
  close.wait((w, d) => { if (!w.LessonPlayer) return false; startIt(d); return true; });
  close.heard = (e) => { if (e.source === frame.contentWindow && e.origin === location.origin && e.data?.three === "back") close?.(); }; addEventListener("message", close.heard);
}
/** A song or an older video: just the video. */
function openVideo(x) {
  openPlayer("", { poster: x.poster, video: x.video, all: x.kind === "song" ? "All songs" : "All videos", onEnd: (d) => { if (sawIt(d.seen)) S.setSetting("watched", { ...S.settings().watched, [x.id]: Date.now() }); endedMore(x, x.kind === "song" ? "That was the whole song!" : "You watched it all!"); } });
}
/** A hymn to sing along with: Bell Tower's own page for a TV (apps/belltower/public/tv/), which keeps the gold star. */
function openHymn(h) {
  if (close) close(); const frame = openStage(`../belltower/tv/?hymn=${encodeURIComponent(h.id)}`, h.title); at("sing");
  close.heard = (e) => { if (e.source !== frame.contentWindow || e.origin !== location.origin) return; if (e.data?.three === "back") close?.(); if (e.data?.three === "end") endedMore({ ...h, kind: "hymn" }, "You sang the whole song! Here is your gold star."); };
  addEventListener("message", close.heard);
}
/** The lesson as one filmed video, for TVs that can't draw the 3D fast enough (tv/roku/film.mjs). */
function openClips(l, film) {
  openPlayer(`media/tv/${film}/`, { poster: l.poster, watch: justWatch, onWatch: setWatch, onEnd: (d) => {
    if (sawIt(d.seen)) S.setSetting("watched", { ...S.settings().watched, [l.id]: Date.now() });
    ended(l, d, () => { $("stage").querySelector(".end")?.remove(); view = "clips"; d.quiz(); });
  } });
}
function openPlayer(base, how) {
  if (close) close(); stop(); clearTimeout(quiet); const from = view; view = "clips"; list = []; at("play"); $("stage").hidden = false; $("home").hidden = true; $("search").hidden = true;
  close = () => { player?.stop(); player = null; $("stage").innerHTML = ""; $("stage").hidden = true; close = null; view = from; if (from === "search") { $("search").hidden = false; at("search"); find(); toHits(); } else { $("home").hidden = false; drawHome(); } };
  player = playClips($("stage"), base, { ...how, onLeave: () => close?.() });
}
function openLesson(l) {
  save("tv:last", l.id); if (close) close();
  const film = filmOf(l, filmed); if (film) return openClips(l, film);
  const frame = openStage(`lesson3d.html?src=${encodeURIComponent(l.lesson3d)}`, l.title); at("play");
  close.wait((w, d) => { if (!w.LessonPlayer) return false; startIt(d); return true; });
  close.heard = (e) => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
    if (e.data?.three === "back") close?.();
    if (e.data?.three === "end") { if (sawIt(e.data.seen)) S.setSetting("watched", { ...S.settings().watched, [l.id]: Date.now() }); ended(l, e.data); }
  };
  addEventListener("message", close.heard);
}
function ended(l, d, quiz) {
  if ($("stage").querySelector(".end")) return;
  const party = tv.courses.map((c) => c.items.slice(-1)[0] === l.id && partyAt(tv, c.id)).find(Boolean), next = lessonAfter(tv, l.id, watched) ?? party, n = Math.max(0, d.total | 0), right = Math.min(n, d.right | 0), words = n ? `You got ${right} of ${n} right the first time.` : "You watched it all!";
  const box = document.createElement("div"); box.className = "end";
  box.innerHTML = `<div>${next ? `<img alt="" src="${esc(next.poster)}">` : ""}<h1>You did it!</h1><p>${words}</p><div class="btns">${next ? `<span class="btn">${next.kind ? "🎉" : "▶"} Next: ${esc(next.title)}</span>` : ""}${d.quiz ? '<span class="btn">🙋 The quiz</span>' : ""}<span class="btn">↺ Again</span><span class="btn">All lessons</span></div></div>`;
  $("stage").append(box); focus(); view = "end"; const shut = () => { view = "stage"; close(); };
  buttons(box, `You did it! ${words}${next ? ` Next: ${next.title}` : ""}`, (i) => { const what = [next && "next", d.quiz && "quiz", "again", "all"].filter(Boolean)[i], k = { next: 0, again: 1, all: 2 }[what]; stop(); clearTimeout(quiet); if (what === "quiz") return quiz(); if (k === 2) return shut(); shut(); if (k === 0 && next.kind) openParty(next); else openLesson(k === 0 ? next : l); });
}
/** After a song, a hymn or an older video: the next one in its row, again, or back. */
function endedMore(x, words) {
  if ($("stage").querySelector(".end")) return;
  const next = moreAfter(rows, x, rows[r]), all = { hymn: "All hymns", song: "All songs", old: "All videos" }[x.kind], box = document.createElement("div"); box.className = "end";
  box.innerHTML = `<div>${next ? `<div class="after">${pic({ ...next }).replace("data-src", "src").replace(" done", "")}</div>` : ""}<h1>${x.kind === "hymn" ? "⭐ " : ""}You did it!</h1><p>${esc(words)}</p><div class="btns">${next ? `<span class="btn">▶ Next: ${esc(next.title)}</span>` : ""}<span class="btn">↺ Again</span><span class="btn">${all}</span></div></div>`;
  $("stage").append(box); focus(); view = "end";
  buttons(box, `You did it! ${words}${next ? ` Next: ${next.title}` : ""}`, (i) => { stop(); clearTimeout(quiet); view = "stage"; close(); const k = next ? i : i + 1; if (k === 0) { const at = view !== "home" ? -1 : rows[r].items.findIndex((q) => q.kind === next.kind && q.id === next.id); if (at >= 0) { cols[r] = at; show(false); } openIt(next); } else if (k === 1) openIt(x); });
}
function openGame() {
  const frame = openStage("which-way/?tv=1", "Which Way, Lord?"); at("game");
  // its ← goes to the Games page on the site; on a TV there are no other games, so it comes back here
  frame.addEventListener("load", () => {
    const d = frame.contentDocument; if (!d || !/\/which-way\/$/.test(frame.contentWindow.location.pathname)) return close?.();
    d.getElementById("home")?.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); close?.(); }, true);
    frame.contentWindow.history.back = () => close?.();                                              // Back with nothing open in the game (kit/gamepad.js)
  });
}

// ───────── the remote ─────────
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const b = remoteButton(e);
  if (!b) { if (view === "search" && /^[a-z]$/i.test(e.key)) { type(e.key.toUpperCase()); if (!keysSide) toKeys(); } else if (view === "search" && e.key === "Backspace") type("⌫"); return; }   // a real keyboard types too
  e.preventDefault(); if (b === "a" && e.repeat) return;                                             // holding OK is one press
  if (b === "b") return view === "pop" ? shutPop() : view === "search" ? shutSearch() : view === "end" ? (view = "stage", close()) : view === "stage" || view === "clips" ? close?.() : (r = 1, show(false));
  if (view === "clips") return player?.key(b);
  if (view === "home") return b === "a" ? okHome() : move(b);
  if (view === "search") return searchKey(b);
  if (view === "pop" || view === "end") return b === "a" ? onPick(pick) : void step({ up: "left", down: "right" }[b] ?? b);
});
addEventListener("resize", () => { if (view === "home" && tv) show(false); });

// ───────── start ─────────
const before = HYMN_CARDS.length;
quietWhenHidden();
/** What the menu needs of the library, small enough to keep on the TV: next time it is there at once, and the newest one is fetched behind it. */
const slim = (t) => ({ lessons: t.lessons.map(({ id, title, poster, lesson3d, seasons, tags }) => ({ id, title, poster, lesson3d, seasons, tags })), courses: t.courses.map(({ id, title, emoji, items }) => ({ id, title, emoji, items })), songs: t.songs, albums: t.albums, old: t.old, older: t.older });
const get = async (u) => { const res = await fetch(u); if (!res.ok) throw new Error(res.status); return res.json(); };
function open(t) {
  tv = t; $("note").hidden = true; season = seasonNow(tv, day, dayNo); drawHome();
  if (view === "home" && popsUp(season, day, saved("tv:season-day"))) openPop();
}
async function start() {
  let kept = null; try { kept = JSON.parse(saved("tv:list")); } catch { /* none yet */ }
  if (kept?.lessons?.length && !tv) { filmed = kept.filmed ?? { films: kept.films }; open(kept); }
  try {                                                                // (?at=: files in media/ are kept for a year, and this list changes)
    const [lib, clips] = await Promise.all([get("data/library.json"), get(`media/tv/index.json?at=${Math.floor(Date.now() / 6e5)}`).catch(() => null)]);
    const fresh = slim(tvLibrary(lib)); if (!fresh.lessons.length) throw new Error("none");
    if (clips) filmed = { films: clips.films ?? [], of: clips.of ?? {} }; const text = JSON.stringify({ ...fresh, filmed });
    if (text !== saved("tv:list")) { save("tv:list", text); if (!tv) open(fresh); else { tv = fresh; season = seasonNow(tv, day, dayNo); if (view === "home") drawHome(); } }   // (what is open is never pulled away)
    else if (!tv) open(fresh);
  } catch { if (tv) return; $("note").textContent = "The lessons couldn't load. Trying again…"; $("note").hidden = false; setTimeout(start, 4000); }
}
start();
loadOwnCards(HYMN_CARDS).then((c) => { if (c.length !== before && tv && view === "home") drawHome(); });      // the songs he writes in the Song Maker join the hymns
