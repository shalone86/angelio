// Watch & Sing: video lessons (alone or in courses, some with a quiz) and songs (alone or in albums).
// Plain ES modules, no build step. The library (data/library.json) is built from the Ghost kids site
// by tools/import-ghost.mjs.

import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
import { STICKER_WORLD } from "./kit/stickers.js";
S.init("watch:v1", { watched: {} });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { keepDockVisible } from "./kit/dock.js";
import { leadIn, praise, tryAgain } from "./kit/vary.js";
import { esc, starsHtml, starsFor, stickerHtml, nextButton, say, markDot, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { onTv } from "./kit/gamepad.js";
import { addTry } from "./try-together.js";
import { ASK, spoken, answerText } from "./quiz.js";
import { afterVoice, beforeWhy } from "./quiz-voice.js";
import { quizTip, QUIZ_TIP } from "./quiz-tip.js";
import { SCENES, sceneIdForCourse } from "./course-scenes.js";
import { mountScene } from "./scene-hero.js";
import { HOME_ROWS, mixCourses, oneRow, showSeasonBox } from "./home-rows.js";
import { seasonOn, matchesSeason, jesseTreeShows, storyOrder, christmasComing, COMING, SEASONS, seasonLessons } from "./season.js";
import { vary } from "./kit/vary.js";
import { todayStep } from "./kit/today.js";
import { whatsLeft, lessonStars } from "./today.js";
import { cleanPlayer, playable, timedLines } from "./song3d/data.js";
import { backTarget, lengthLabel } from "./nav.js";
import { search, resultLine } from "./search.js";
import { HYMN_CARDS } from "./hymn-cards.js";
import { loadOwnCards } from "./own-songs.js";
import { HISTORY, historyGroups, historyIds, inYearOrder, isHistoryCourse, learningOrder, lessonGroups } from "./history.js";
import { SAINTS, groupTitle, isSaintsCourse, saintIds, saintSection, saintSections } from "./saints.js";
import { GROW, partyBest, partyFile, partyFor, partyLevel, partyPicture, leftLine, sawIt, heardPart } from "./party.js";
import { CLASSIC, isClassic, isClassicCourse, seasonMix, split } from "./classic.js";

const app = document.getElementById("app");
let LIB = { courses: [], albums: [], lessons: [], songs: [] };
const lessonById = (id) => LIB.lessons.find((l) => l.id === id);
const songById = (id) => LIB.songs.find((s) => s.id === id);
// The season cards on angelio.org's home open these as courses (Shalone, Dec 21: they landed on the Watch & Sing home,
// not the season's lessons): "christmas-coming" (Dec 17 to 24) and one per season (advent, christmas, lent, holyweek,
// easter: the lessons on that season's shelf). Built from season.js, never saved in the library; a real course with the same id wins.
const seasonCourse = (id) => {
  const c = id === "christmas-coming" ? { title: COMING.label, emoji: COMING.emoji, items: COMING.lessons }
    : Object.prototype.hasOwnProperty.call(SEASONS, id) && id !== "ordinary"
      ? { title: SEASONS[id].label, emoji: SEASONS[id].emoji, items: seasonLessons(LIB.lessons, id) } : null;
  const items = c ? c.items.filter((i) => lessonById(i)) : [];
  return items.length ? { id, ...c, items } : undefined;
};
const courseById = (id) => (/^saints-/.test(id) ? saintSection(LIB, id) : null) ?? LIB.courses.find((c) => c.id === id) ?? seasonCourse(id);   // a story group of the Saints is part of its section
const albumById = (id) => LIB.albums.find((a) => a.id === id);
const personById = (id) => LIB.people?.find((p) => p.id === id);
const personId = (name) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const watched = (id) => !!S.settings().watched?.[id];
const markWatched = (id) => S.setSetting("watched", { ...S.settings().watched, [id]: Date.now() });

const partyOf = (course) => partyFor(course, { watched, been: !!course && S.progress(partyLevel(course.id)).done > 0, stars: (id) => S.progress(id).stars, best: course && S.settings()[partyBest(course.id)] });
/** The last button of a course: its party when every lesson has been watched, else back to the course. */
const courseEnd = (course) => partyOf(course)?.open ? { href: `#/course/${course.id}/party`, label: "🎉 You finished! Go to the party ▶" }
  : partyOf(course) ? { href: `#/course/${course.id}`, label: `${course.emoji} Back to ${course.title} ▶` }
  : { href: `#/course/${course.id}`, label: `${course.emoji} Course done! Back to ${course.title} ▶` };

const ABOUT = `
  <p><b>For all ages.</b></p>
  <p><b>Watch & Sing</b> has short video lessons about the Faith, some in courses and some with a quiz, and songs and albums
    that play one after another.</p>
  <ul>
    <li><b>Lessons:</b> the video starts by itself. In a course, the next lesson starts after a short countdown. A quiz reads
      every question aloud; a wrong answer gets a second try, then the answer is shown, and each answer says where it comes from.</li>
    <li><b>Songs:</b> an album plays straight through. Under <i>For grown-ups</i> you'll find the downloads: audio, instrumentals,
      videos and lead sheets.</li>
  </ul>
  <p>All lessons and songs are written, drawn and performed by Shalone Cason and friends.</p>
  <p>Made to help parents and catechists, not replace them. Lessons quote two catechisms directly, and the history comes from
    the Catholic Encyclopedia, the Vatican and other trusted sources.</p>
  <p><b>See a mistake?</b> Tell us: <a href="mailto:support@angelio.org">support@angelio.org</a></p>
  <p><a class="btn small" href="#/review">📝 Review every quiz (answers shown)</a></p>`;

let prevHash = "", hereHash = ""; // the page before this one, for the back pill
const route = createRouter([
  [/^$/, viewHome],
  [/^course\/([\w-]+)$/, viewCourse],
  [/^course\/([\w-]+)\/party$/, viewParty],
  [/^course\/([\w-]+)\/([\w-]+)$/, (c, l) => viewLesson(l, c)],
  [/^lesson\/([\w-]+)$/, (l) => viewLesson(l)],
  [/^quiz\/([\w-]+)$/, (l) => viewQuiz(l)],
  [/^course\/([\w-]+)\/([\w-]+)\/quiz$/, (c, l) => viewQuiz(l, c)],
  [/^person\/([\w-]+)$/, viewPerson],
  [/^all\/(courses|lessons|albums|songs|hymns)$/, viewAll],
  [/^classic$/, viewClassic],
  [/^saints$/, viewSaints],
  [/^history$/, viewHistory],
  [/^album\/([\w-]+)$/, (a) => viewSongs(albumById(a)?.items[0], a)],
  [/^album\/([\w-]+)\/([\w-]+)$/, (a, s) => viewSongs(s, a)],
  [/^song\/([\w-]+)$/, (s) => viewSongs(s)],
  [/^grownups$/, () => viewGrownups(app, { about: ABOUT })],
  [/^review$/, viewReview],
], {
  before() {
    prevHash = hereHash; hereHash = location.hash;
    stop(); FX.clearFx(); document.body.classList.remove("in-game");
    document.documentElement.classList.toggle("watch-home", /^#?\/?$/.test(location.hash));
  },
});

// ───────── the player: starts by itself; if the browser says no, a big ▶ ─────────

// An animated song (a song with `player` data and its audio): { player, audio }, else null and it plays as a video.
// The data is cleaned first, so a bad entry in the library can never break the page.
function threeSong(item) {
  if (!item?.player) return null;
  const player = cleanPlayer(item.player)?.player;
  if (!player || !playable(player)) return null;
  const audio = player.audio ?? (item.downloads ?? []).find((d) => /Song \(audio\)/.test(d.kind) && /\.(mp3|m4a|wav)$/i.test(d.url))?.url;
  return audio ? { player, audio } : null;
}

// The top of a lesson, song or person page: a sticky back pill (and across from it the next lesson, in a course), then a
// header card with the title and a small line under it.
const pageHead = (back, titleHtml, sub, next = "") => `
      ${next ? `<nav class="page-nav"><a class="back-pill" href="${esc(back.href)}">${esc(back.label)}</a><a class="back-pill" href="${next}" data-next-lesson aria-label="Next lesson">Next ▶</a></nav>` : `<a class="back-pill" href="${esc(back.href)}">${esc(back.label)}</a>`}
      <header class="page-card"><h1 class="watch-title">${titleHtml}</h1><p class="page-sub">${sub}</p></header>`;

function player(item, idle = false) {
  return `
    <div class="video-wrap">
      <video controls playsinline ${idle ? "" : `autoplay src="${esc(item.video)}"`} preload="auto" poster="${esc(item.poster ?? "")}"></video>
      <button class="big-play" hidden aria-label="Play">▶</button>
    </div>`;
}
function start(video) {
  const big = video.parentElement.querySelector(".big-play");
  big.onclick = () => { big.hidden = true; video.play().catch(() => {}); };
  video.onplay = () => { big.hidden = true; };
  // With no internet, only videos a grown-up downloaded (angelio.org/trip/) can play: say so, kindly, out loud.
  video.onerror = () => {
    if (navigator.onLine !== false || video.parentElement.querySelector(".offline-note")) return;
    const line = "This video isn't saved on this device. Pick another one, or watch it when we're back online.";
    big.hidden = true;
    video.insertAdjacentHTML("afterend", `<p class="offline-note" role="status">📵 ${esc(line)}</p>`);
    speak(line);
  };
  video.play().catch(() => { big.hidden = false; }); // some browsers only play after a tap
}

// Songs that have a lead sheet (made at angelio.org/admin/leadsheet.html), asked once.
let sheetIds;
const leadSheets = () => (sheetIds ??= fetch("/api/leadsheets").then((r) => (r.ok ? r.json() : Promise.reject(new Error("no sheets")))).then((j) => j.ids ?? []).catch(() => { sheetIds = undefined; return []; })); // a failed ask is tried again next time

// ───────── home ─────────

const SONG_SEEN = '<span class="seen star" role="img" aria-label="You sang it all">⭐</span>';
const card = (href, item, extra = "", badge = "") => `
  <a class="video-card" href="${href}">
    <span class="thumb"><img src="${esc(item.poster ?? "")}" alt="" loading="lazy">${threeSong(item) ? '<span class="card-badge">✨ New</span>' : badge}${watched(item.id) ? (songById(item.id) ? SONG_SEEN : '<span class="seen">✓</span>') : ""}</span>
    <span class="video-title">${esc(item.title)}</span>${extra}
  </a>`;
// A lesson's card, with its quiz stars; `mark` puts a small "Classic" on an old one (where old and new are side by side).
const lessonCard = (l, mark = false) => card(`#/lesson/${l.id}`, l, l.quiz ? `<span class="tag">📝 Quiz ${starsHtml(S.progress(l.id).stars)}</span>` : "", mark && isClassic(l) ? CLASSIC_BADGE : "");
const CLASSIC_BADGE = '<span class="card-badge classic">Classic</span>';
const courseCard = (c, mark = false) => groupCard(`#/course/${c.id}`, c, LIB.lessons, "lessons", mark && isClassicCourse(c, LIB.lessons) ? CLASSIC_BADGE : "", isClassicCourse(c, LIB.lessons));
const groupCard = (href, g, list, noun, badge = "", old = false) => {
  const first = list.find((x) => x.id === g.items[0]);
  const done = g.items.filter(watched).length;
  const sid = noun === "lessons" ? sceneIdForCourse(g) : null, scene = sid && SCENES[sid];
  const thumb = scene
    ? `<span class="thumb course-scene-thumb${old ? " classic-thumb" : ""}" style="--sky1:${scene.sky[0]};--sky2:${scene.sky[1]}"><canvas class="course-thumb-canvas" data-scene="${esc(sid)}" aria-hidden="true"></canvas>${badge}</span>`
    : `<span class="thumb"><img src="${esc(first?.poster ?? "")}" alt="" loading="lazy">${badge}</span>`;
  return `
    <a class="video-card group-card" href="${href}">
      ${thumb}
      <span class="video-title"><span aria-hidden="true">${g.emoji}</span> ${esc(g.title)}</span>
      <span class="tag">${g.items.length} ${noun}</span>
      ${done ? `<span class="muted small">${done} of ${g.items.length} watched</span>` : ""}
    </a>`;
};
// Hymns to sing along with (Bell Tower's Songbook; the cards are made by tools/hymn-cards.mjs). A hymn has no picture,
// so its card shows its first notes in the bell colors. Tapping one opens the sing-along, with a way back here.
const HYMN_SKY = { advent: ["#3a2f6b", "#6a55a8"], christmas: ["#1e2a5a", "#3b4a8c"], lent: ["#4b2a63", "#7a4a8f"], easter: ["#b8860b", "#f0c95a"] };
const HYMN_KIND = { catechism: "🗣️ Sing and echo", own: "🎵 Song", eastern: "🎶 Eastern chant", carol: "🎄 Carol", spiritual: "🙌 Spiritual", fun: "🎈 Just for fun", hymn: "⛪ Hymn" };
const hymnHref = (h) => `/belltower/?from=watch#/songs/${h.id}`;
/** Sung whole in Bell Tower's Songbook (it keeps its stars in its own save, on the same site). */
const hymnSung = (id) => { try { return JSON.parse(localStorage.getItem("belltower:v1") ?? "null")?.settings?.watched?.[id] > 0; } catch { return false; } };
const hymnThumb = (h) => {
  const sky = h.kind === "fun" ? ["#a82c6b", "#f2a65a"] : HYMN_SKY[h.seasons[0]] ?? (h.kind === "eastern" ? ["#7a1f2b", "#c9973a"] : ["#2f6f8f", "#8fc7d9"]);
  return `<span class="thumb hymn-thumb" style="--sky1:${sky[0]};--sky2:${sky[1]}">${h.notes.map(([c, x, w, y]) => `<i style="left:${x}%;width:${w}%;top:${y}%;background:${c}"></i>`).join("")}<b aria-hidden="true">▶</b>${hymnSung(h.id) ? SONG_SEEN : ""}</span>`;
};
const hymnTag = (h) => `${HYMN_KIND[h.kind] ?? HYMN_KIND.hymn}${h.slavonic ? " · Slavonic too" : ""}`;
const hymnCard = (h) => `
  <a class="video-card hymn-card" href="${hymnHref(h)}">
    ${hymnThumb(h)}
    <span class="video-title">${esc(h.title)}</span>
    <span class="tag">${hymnTag(h)}</span>
  </a>`;
/** Christmas carols have their own row, from the first day of Advent through the Christmas season. */
const carolTime = () => ["advent", "christmas"].includes(seasonOn(seasonToday())?.id);
/** His own songs (call and echo or not) and the songs just for fun: not hymns, so never the Hymn of the day. */
const isFun = (h) => h.kind === "fun", isOwn = (h) => h.kind === "catechism" || h.kind === "own";
/** The hymns for the Hymns row: the season's own first, then his call-and-echo songs, then the all-year ones, then the rest. */
const hymnsInOrder = (seasonId, all = HYMN_CARDS, list = all.filter((h) => !isOwn(h) && !isFun(h))) => [
  ...list.filter((h) => h.seasons.includes(seasonId)), ...all.filter(isOwn), ...list.filter((h) => !h.seasons.length), ...list.filter((h) => h.seasons.length && !h.seasons.includes(seasonId)), ...all.filter(isFun)];
/** The hymns a "Hymn of the day" is picked from: the season's own, or the all-year ones when it has none (never a Catechism song). */
const hymnsOfSeason = (seasonId, list = HYMN_CARDS.filter((h) => !isOwn(h) && !isFun(h))) => {
  const fit = list.filter((h) => h.seasons.includes(seasonId));
  return fit.length ? fit : list.filter((h) => !h.seasons.length);
};
const mountCourseThumbs = (root) => {
  const stops = [...root.querySelectorAll(".course-thumb-canvas")].map((cv) => mountScene(cv, cv.dataset.scene, { still: true }));
  return () => { for (const stop of stops) stop(); };
};
const shelf = (emoji, title, cards, all) => `
  <section class="shelf">
    <div class="shelf-head">
      <h2 class="shelf-title"><span aria-hidden="true">${emoji}</span> ${title}</h2>
      ${all ? `<a class="btn small see-all" href="#/${["classic", "saints", "history"].includes(all) ? all : `all/${all}`}">See all ▸</a>` : ""}
    </div>
    <div class="shelf-row">${cards}</div>
  </section>`;

// The Jesse Tree (angelio.org/jesse-tree/: its 28 stories, laid out like a course) sits first among the courses from
// four weeks before Advent through Christmas Day (jesseTreeShows), then leaves the shelves; its page stays up all year.
// "jesse:seen" is the page's own list of watched stories.
function jesseCard() {
  if (!jesseTreeShows(seasonToday())) return [];
  let n = 0;
  try { const v = JSON.parse(localStorage.getItem("jesse:seen") ?? "[]"); n = Array.isArray(v) ? v.length : 0; } catch { /* none */ }
  return [`
    <a class="video-card group-card jesse-card" href="/jesse-tree/">
      <span class="thumb"><img src="/jesse-tree/card.jpg" alt="" loading="lazy"></span>
      <span class="video-title"><span aria-hidden="true">🌿</span> The Jesse Tree</span>
      <span class="tag">28 stories</span>
      ${n ? `<span class="muted small">${Math.min(n, 28)} of 28 watched</span>` : ""}
    </a>`];
}

// Every list, as cards: home shelves and the "See all" pages use the same ones.
const newest = (list) => [...list].reverse();
// The lessons that aren't in the Saints or the History section, course by course in the order they are learned (history.js).
const faithGroups = () => { const saints = saintIds(LIB), past = historyIds(LIB), { lessons, courses } = split(LIB); return lessonGroups(lessons.filter((l) => !saints.has(l.id) && !past.has(l.id)), courses); };
const LISTS = {
  courses: { emoji: "🎓", title: "Courses", blurb: "Lessons in order, one after another.", cards: () => [...jesseCard(), ...learningOrder(split(LIB).courses.filter((c) => !isSaintsCourse(c))).map((c) => courseCard(c))] },
  lessons: { emoji: "📚", title: "Lessons", blurb: "Watch, and try the quiz.", cards: () => faithGroups().flatMap((g) => g.lessons.map((l) => lessonCard(l))) },
  albums: { emoji: "💿", title: "Albums", blurb: "Songs that play one after another.", cards: () => LIB.albums.map((a) => groupCard(`#/album/${a.id}`, a, LIB.songs, "songs")) },
  songs: { emoji: "🎵", title: "Songs", blurb: "Sing and dance!", cards: () => newest(LIB.songs).map((s) => card(`#/song/${s.id}`, s)) },
  hymns: { emoji: "🎶", title: "Hymns", blurb: "Tap one and sing along. The words light up.", cards: () => hymnsInOrder(seasonOn(seasonToday())?.id).map(hymnCard) },
};

// A course and a song of the day: the same for everyone on a given day, new the next day.
function ofTheDay(list, salt) {
  const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return list.length ? list[(day * 7 + salt) % list.length] : null;
}

// ───────── the season shelf: "It's Advent!" with what fits the Church's year (Ordinary Time: nothing) ─────────

// ?date=2026-12-10 (or localStorage "watch:date") shows another day, to preview a season. Harmless; for testing.
function seasonToday() {
  let d = new URLSearchParams(location.search).get("date");
  if (!d) { try { d = localStorage.getItem("watch:date"); } catch { /* none */ } }
  return /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") ? d : new Date();
}
// Dec 17 to Christmas Eve: the lessons to know before the feast (his pick, Dec 19, 2026), in the season's own row since
// Dec 23, so the page has one season box, not two. Their course page (#/course/christmas-coming) stays.
const comingLessons = () => christmasComing(seasonToday()) ? COMING.lessons.map((id) => LIB.lessons.find((l) => l.id === id)).filter(Boolean) : [];
function seasonShelf() {
  const se = seasonOn(seasonToday());
  if (!showSeasonBox(se.id, seasonToday())) return "";
  const inSeason = LIB.lessons.filter((l) => matchesSeason(l, se.id)), anyNew = inSeason.some((l) => !isClassic(l));
  const courses = LIB.courses.filter((c) => matchesSeason(c, se.id) && !(anyNew && isClassicCourse(c, LIB.lessons))), albums = LIB.albums.filter((a) => matchesSeason(a, se.id));
  const lessons = seasonMix(storyOrder(newest(inSeason), se.id));   // Christmas: in story order; the classics only while a season has few new ones
  const songs = newest(LIB.songs).filter((x) => matchesSeason(x, se.id));
  const items = [
    ...(se.id === "advent" ? jesseCard().map((html) => ({ id: "jesse", html })) : []),
    ...courses.map((c) => ({ id: `course-${c.id}`, html: courseCard(c, true) })),
    ...albums.map((a) => ({ id: `album-${a.id}`, html: groupCard(`#/album/${a.id}`, a, LIB.songs, "songs") })),
    ...lessons.map((l) => ({ id: l.id, html: lessonCard(l, true) })),
    ...songs.map((x) => ({ id: x.id, html: card(`#/song/${x.id}`, x) })),
  ].slice(0, 12);
  const cards = oneRow(items, comingLessons().map((l) => ({ id: l.id, html: lessonCard(l, true) }))).map((x) => x.html);
  if (!cards.length) return "";
  const line = vary(`season-${se.id}`, se.lines);
  return `
  <section class="shelf season-shelf" style="--season:${se.color}" data-season="${se.id}">
    <div class="season-head">
      <h2 class="shelf-title"><span aria-hidden="true">${se.emoji}</span> It's ${esc(se.label)}!</h2>
      <button class="btn season-say" data-say="${esc(line)}" aria-label="Hear it read aloud">🔊 Hear it</button>
    </div>
    <p class="shelf-blurb season-line">${esc(line)}</p>
    <div class="shelf-row">${cards.join("")}</div>
  </section>`;
}

// ───────── the search bar on home: courses, albums, lessons and songs by title (search.js) ─────────

const SEARCH_KEY = "watch:search"; // the words typed, kept for this visit so Back from a video lands on the results
const searchBar = () => `
    <form class="watch-search" role="search" action="#" onsubmit="return false">
      <label class="watch-search-box"><span aria-hidden="true">🔎</span>
        <input type="search" placeholder="Find a lesson or song" aria-label="Find a lesson or song" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button type="button" class="watch-search-clear" aria-label="Clear" hidden>✕</button>
      </label>
    </form>
    <section class="watch-search-results" aria-live="polite" hidden></section>`;
function wireSearch() {
  const input = app.querySelector(".watch-search input"), out = app.querySelector(".watch-search-results");
  const clear = app.querySelector(".watch-search-clear");
  let stopThumbs = () => {}, sayTimer = 0, lastSaid = "";
  const cardFor = ({ kind, item }) => kind === "course" ? courseCard(item, true)
    : kind === "album" ? groupCard(`#/album/${item.id}`, item, LIB.songs, "songs")
    : kind === "lesson" ? lessonCard(item, true)
    : card(`#/song/${item.id}`, item);
  const show = (q, { quiet = false } = {}) => {
    stopThumbs(); clearTimeout(sayTimer);
    try { q ? sessionStorage.setItem(SEARCH_KEY, q) : sessionStorage.removeItem(SEARCH_KEY); } catch { /* ignore */ }
    const on = !!q.trim();
    app.classList.toggle("searching", on);
    clear.hidden = !q;
    out.hidden = !on;
    if (!on) { out.innerHTML = ""; lastSaid = ""; stopThumbs = () => {}; return; }
    const found = search(LIB, q), line = resultLine(found.length);
    out.innerHTML = `<p class="watch-search-line">${esc(line)}</p>${found.length ? `<div class="video-grid">${found.map(cardFor).join("")}</div>` : ""}`;
    stopThumbs = mountCourseThumbs(out);
    // Read the result aloud once the typing stops (not on every letter, and not the same line twice).
    if (!quiet) sayTimer = setTimeout(() => { if (line !== lastSaid) { lastSaid = line; speak(line); } }, 900);
  };
  input.addEventListener("input", () => show(input.value));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); }); // closes the phone keyboard
  clear.addEventListener("click", () => { input.value = ""; show(""); input.focus(); });
  let saved = "";
  try { saved = sessionStorage.getItem(SEARCH_KEY) ?? ""; } catch { /* none */ }
  if (saved) { input.value = saved; show(saved, { quiet: true }); }
  return () => { stopThumbs(); clearTimeout(sayTimer); app.classList.remove("searching"); };
}

// Home remembers where you scrolled, so coming back from a video lands where you were.
const HOME_SCROLL = "watch:homeScroll";
// A row on the home page. The Lessons row goes on through every lesson, the courses taking turns; the others show their first 12.
function homeRow(k) {
  if (k === "saints") return saintsShelf();
  if (k === "history") return historyShelf();
  if (k === "classic") return classicShelf();
  const L = LISTS[k], cards = k === "lessons" ? homeLessons().map((l) => lessonCard(l)) : L.cards().slice(0, 12);
  return cards.length ? shelf(L.emoji, L.title, cards.join(""), k) : "";
}
const homeLessons = () => mixCourses(faithGroups().flatMap((g) => g.lessons), split(LIB).courses);   // lesson 1 of each course, then lesson 2…
function viewHome() {
  // in a church season (Advent, Christmas, Lent…), the lesson and song of the day come from that season's own, when it has some (his ask, Dec 17)
  const se = seasonOn(seasonToday()), inSeason = (list) => { const fit = se ? list.filter((x) => matchesSeason(x, se.id)) : []; return fit.length ? fit : list; };
  const mine = inSeason(LIB.lessons), fresh = mine.filter((l) => !isClassic(l));   // a new lesson when the season has one, else a classic
  const lesson = ofTheDay(fresh.length ? fresh : mine, 0), song = ofTheDay(inSeason(LIB.songs), 3), hymn = ofTheDay(hymnsOfSeason(se?.id), 5);
  const today = (href, label, item, extra = "") => `<a class="today-card" href="${href}">
        <span class="today-label">${label}</span>
        <span class="thumb"><img src="${esc(item.poster ?? "")}" alt=""></span>
        <span class="video-title">${esc(item.title)}</span>${extra}</a>`;
  app.innerHTML = `
    <section class="hero small-hero">
      <h1 class="title">Watch &amp; Sing</h1>
      <p class="lede">Lessons about the Faith, and songs to sing!</p>
    </section>
    ${searchBar()}
    <section class="today">
      ${lesson ? today(`#/lesson/${lesson.id}`, "📚 Lesson of the day", lesson, lesson.quiz ? `<span class="tag">📝 Quiz ${starsHtml(S.progress(lesson.id).stars)}</span>` : "") : ""}
      ${song ? today(`#/song/${song.id}`, "🎵 Song of the day", song) : ""}
      ${hymn ? `<a class="today-card hymn-today" href="${hymnHref(hymn)}">
        <span class="today-label">🎶 Hymn of the day</span>
        ${hymnThumb(hymn)}
        <span class="video-title">${esc(hymn.title)}</span><span class="tag">${hymnTag(hymn)}</span></a>` : ""}
    </section>
    ${seasonShelf()}
    <a class="ww-band" href="which-way/" aria-label="Play Which Way, Lord? Live a whole life, and find the road God made for you.">
      <img src="which-way/icon.svg" alt="" width="84" height="84"><span><b>Which Way, Lord?</b>Live a whole life, and find the road God made for you!</span><i aria-hidden="true">▶ Play</i></a>
    ${carolTime() ? shelf("🎄", "Christmas carols", HYMN_CARDS.filter((h) => h.shelf === "christmas").map(hymnCard).join(""), "hymns") : ""}
    ${HOME_ROWS.map(homeRow).join("")}
    ${stickerBook()}
    ${STICKER_WORLD && !S.stickers().length ? `<p class="center"><a class="btn world-link" href="${STICKER_WORLD}">🌍 Play in Sticker World</a></p>` : ""}`;
  app.querySelector("[data-say]")?.addEventListener("click", (e) => speak(e.currentTarget.dataset.say, { force: true }));
  // Back to where you were: the page and each shelf's sideways scroll.
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(HOME_SCROLL) ?? "null"); } catch { /* none */ }
  if (saved) requestAnimationFrame(() => {
    app.querySelectorAll(".shelf-row").forEach((r, i) => { r.scrollLeft = saved.rows?.[i] ?? 0; });
    window.scrollTo(0, saved.y ?? 0);
  });
  const stopThumbs = mountCourseThumbs(app), stopSearch = wireSearch();
  return () => {
    stopThumbs(); stopSearch();
    try { sessionStorage.setItem(HOME_SCROLL, JSON.stringify({ y: window.scrollY, rows: [...app.querySelectorAll(".shelf-row")].map((r) => r.scrollLeft) })); } catch { /* ignore */ }
  };
}

// ───────── "See all": every course, lesson, album or song on one page ─────────

// The hymns page in sections, like Bell Tower's Songbook: Christmas carols first in Advent and Christmas.
const HYMN_SHELVES = [["christmas", "🎄 Christmas carols"], ["advent", "🕯️ Advent"], ["lent", "✝️ Lent and Holy Week"], ["easter", "🌅 Easter and Pentecost"], ["echo", "🗣️ Sing and echo"], ["ours", "🎵 More songs"], ["hymns", "⛪ Hymns"], ["eastern", "🎶 Divine Liturgy and Eastern chant"], ["spiritual", "🙌 Spirituals"], ["fun", "🎈 Just for fun"]];
function hymnSections() {
  const se = seasonOn(seasonToday())?.id, now = ([id]) => (id === "christmas" ? carolTime() : id === (se === "holyweek" ? "lent" : se));
  const seasonal = HYMN_SHELVES.slice(0, 4);
  return [...seasonal.filter(now), ...HYMN_SHELVES.slice(4), ...seasonal.filter((s) => !now(s))]
    .map(([id, title]) => ({ title, cards: HYMN_CARDS.filter((h) => h.shelf === id).map(hymnCard) })).filter((s) => s.cards.length);
}
function viewAll(kind) {
  const L = LISTS[kind];
  if (!L) { location.hash = "#/"; return; }
  const cards = L.cards();
  app.innerHTML = `
    <section class="watch watch-library">
      <div class="watch-top"><a class="btn library-back" href="#/"><span aria-hidden="true">←</span> Back</a>
        <h1 class="watch-title collection-heading">All ${L.title.toLowerCase()}<span class="muted small course-of">${cards.length} ${L.title.toLowerCase()}</span></h1></div>
      ${kind === "hymns" ? hymnSections().map((s) => `<h2 class="shelf-title">${s.title}</h2><div class="video-grid">${s.cards.join("")}</div>`).join("") : kind === "lessons" ? faithGroups().map(lessonGroup).join("") + sectionLinks() : `<div class="video-grid">${cards.join("")}</div>`}
    </section>`;
  wireParties();
  speak(`All the ${L.title.toLowerCase()}.`);
  return mountCourseThumbs(app);
}

// A course's lessons under its name, in order, then its party, locked or open (his ask, Dec 26, 2026); and at the end of all the lessons, the way on to the Saints and History.
const inCourse = (c, l) => lessonCard(l).replace(`#/lesson/${l.id}`, `#/course/${c.id}/${l.id}`);
const lessonGroup = ({ course: c, lessons }) => `
      <div class="shelf-head saints-group"><h2 class="shelf-title">${c ? `<span aria-hidden="true">${c.emoji ?? "📚"}</span> ${esc(c.title)}` : "More lessons"}</h2>
        ${c ? `<a class="btn small see-all" href="#/course/${c.id}">In order ▸</a>` : ""}</div>
      <div class="video-grid">${lessons.map((l) => c ? inCourse(c, l) : lessonCard(l)).join("")}</div>${((p) => p ? partyCard(p) : "")(partyOf(c))}`;
const sectionLinks = () => { const links = [[saintSections(LIB).length, SAINTS, "saints"], [historyGroups(LIB).length, HISTORY, "history"]].filter((x) => x[0]); return links.length ? `<p class="center lessons-more">${links.map(([, s, to]) => `<a class="btn" href="#/${to}"><span aria-hidden="true">${s.emoji}</span> ${s.title} ▸</a>`).join(" ")}</p>` : ""; };

// ───────── History: the story of the Church, oldest first (history.js) ─────────

function historyShelf() {
  const cards = historyGroups(LIB).flatMap((g) => g.lessons.map((l) => inCourse(g.course, l)));
  return cards.length ? shelf(HISTORY.emoji, HISTORY.title, cards.join(""), "history") : "";
}
function viewHistory() {
  const groups = historyGroups(LIB), n = groups.reduce((sum, g) => sum + g.lessons.length, 0);
  if (!n) { location.hash = "#/"; return; }
  app.innerHTML = `
    <section class="watch watch-library">
      <div class="watch-top"><a class="btn library-back" href="#/"><span aria-hidden="true">←</span> Back</a>
        <h1 class="watch-title collection-heading">${HISTORY.title}<span class="muted small course-of">${n} lessons</span></h1></div>
      <p class="muted center">${HISTORY.blurb}</p>
      <div class="video-grid">${groups.map((g) => courseCard(g.course)).join("")}</div>
      ${groups.map(lessonGroup).join("")}
    </section>`;
  wireParties();
  speak(`${HISTORY.title}. ${HISTORY.blurb}`);
  return mountCourseThumbs(app);
}

// ───────── Saints: their life stories, by story group (saints.js) ─────────

// A saint's card opens the story inside its group, so the next saint follows.
const saintCard = (c, l) => lessonCard(l).replace(`#/lesson/${l.id}`, `#/course/${c.id}/${l.id}`);
function saintsShelf() {
  const cards = saintSections(LIB).flatMap((s) => s.lessons.map((l) => saintCard(s, l)));
  return cards.length ? shelf(SAINTS.emoji, SAINTS.title, cards.join(""), "saints") : "";   // every saint, in order (his word, Dec 24, 2026): children pick from this row
}
function viewSaints() {
  const sections = saintSections(LIB), n = sections.reduce((sum, s) => sum + s.lessons.length, 0);
  if (!n) { location.hash = "#/"; return; }
  app.innerHTML = `
    <section class="watch watch-library">
      <div class="watch-top"><a class="btn library-back" href="#/"><span aria-hidden="true">←</span> Back</a>
        <h1 class="watch-title collection-heading">${SAINTS.title}<span class="muted small course-of">${n} ${n === 1 ? "story" : "stories"}</span></h1></div>
      <p class="muted center">${SAINTS.blurb}</p>
      ${sections.map((s) => { const party = partyOf(s); return `
      <div class="shelf-head saints-group"><h2 class="shelf-title"><span aria-hidden="true">${s.emoji}</span> ${esc(s.title)}</h2>
        <a class="btn small see-all" href="#/course/${s.id}">In order ▸</a></div>
      ${s.groups.map((g) => `${s.groups.length > 1 ? `<h3 class="saints-story-group">${esc(groupTitle(g.course))}</h3>` : ""}
      <div class="video-grid">${g.lessons.map((l) => saintCard(s, l)).join("")}</div>`).join("")}
      ${party ? partyCard(party) : ""}`; }).join("")}
    </section>`;
  wireParties();
  speak(`${SAINTS.title}. ${SAINTS.blurb}`);
}

// ───────── Classic Videos: the first video lessons, by topic, then the ones in no course ─────────

function classicShelf() {
  const { courses, loose } = split(LIB).classic, cards = [...courses.map((c) => courseCard(c)), ...newest(loose).map((l) => lessonCard(l))];
  return cards.length ? shelf(CLASSIC.emoji, CLASSIC.title, cards.slice(0, 12).join(""), "classic") : "";
}
function viewClassic() {
  const { courses, loose, lessons } = split(LIB).classic;
  if (!lessons.length) { location.hash = "#/"; return; }
  app.innerHTML = `
    <section class="watch watch-library">
      <div class="watch-top"><a class="btn library-back" href="#/"><span aria-hidden="true">←</span> Back</a>
        <h1 class="watch-title collection-heading">${CLASSIC.title}<span class="muted small course-of">${lessons.length} videos</span></h1></div>
      <p class="muted center">${CLASSIC.blurb}</p>
      ${courses.length ? `<div class="video-grid">${courses.map((c) => courseCard(c)).join("")}</div>` : ""}
      ${loose.length ? `<h2 class="shelf-title classic-more">More classic videos</h2><div class="video-grid">${newest(loose).map((l) => lessonCard(l)).join("")}</div>` : ""}
    </section>`;
  speak(`${CLASSIC.title}. ${CLASSIC.blurb}`);
  return mountCourseThumbs(app);
}

// ───────── a course ─────────

function viewCourse(id) {
  const c = courseById(id);
  if (!c) { location.hash = "#/"; return; }
  const items = c.items.map(lessonById).filter(Boolean);
  const next = items.find((l) => !watched(l.id)) ?? items[0];
  const n = items.indexOf(next) + 1;
  // The hero: a little voxel scene of props for the course (his own model or characters replace mine, see
  // course-scenes.js); a course with no scene gets the blurred picture of its first lesson.
  const sid = sceneIdForCourse(c), scene = sid && SCENES[sid];
  const heroStyle = scene ? ` style="--sky1:${scene.sky[0]};--sky2:${scene.sky[1]}"` : items[0]?.poster ? ` style="--hero:url('${esc(new URL(items[0].poster, document.baseURI).href)}')"` : "";
  const seen = items.filter((l) => watched(l.id)).length;
  const party = partyOf(c);
  const backTo = isClassicCourse(c, LIB.lessons) ? ["#/classic", CLASSIC.title] : isSaintsCourse(c) ? ["#/saints", SAINTS.title] : isHistoryCourse(c) ? ["#/history", HISTORY.title] : ["#/", "All courses"];
  app.innerHTML = `
    <section class="watch course-page">
      <a class="back-pill" href="${backTo[0]}">← ${backTo[1]}</a>
      <div class="course-hero${scene ? " has-scene" : ""}"${heroStyle}>
        <div class="course-text">
          <span class="course-emoji" aria-hidden="true">${c.emoji}</span>
          <h1 class="course-title">${esc(c.title)}</h1>
          <p class="course-count">${items.length} lesson${items.length === 1 ? "" : "s"}${seen ? ` · ${seen} watched` : ""}</p>
          <a class="btn big primary start-btn" href="#/course/${c.id}/${next.id}">▶ ${seen ? `Keep going: lesson ${n}` : "Start the course"}</a>
        </div>
        ${scene ? `<div class="course-stage"><canvas aria-hidden="true"></canvas></div>` : ""}
      </div>
      <ol class="course-list">
        ${items.map((l, i) => `
          <li><a class="course-item${l === next ? " next" : ""}" href="#/course/${c.id}/${l.id}">
            <span class="num">${watched(l.id) ? "✓" : i + 1}</span>
            <img src="${esc(l.poster ?? "")}" alt="" loading="lazy">
            <span class="course-name">${esc(l.title)}${l.quiz ? `<span class="tag">📝 Quiz ${starsHtml(S.progress(l.id).stars)}</span>` : ""}</span>
          </a></li>`).join("")}
      </ol>
      ${party ? partyCard(party) : ""}
    </section>`;
  wireParties();
  speak(`${c.title}. ${items.length} lessons.`);
  const canvas = scene && app.querySelector(".course-stage canvas");
  return canvas ? mountScene(canvas, sid) : undefined;
}

// ───────── the party at the end of a course (party.js) ─────────

const partyCard = (p) => p.open
  ? `<a class="party-card open" href="#/course/${p.id}/party"><img src="${partyPicture(p.id)}" alt="" loading="lazy"><span><b>🎉 ${esc(p.title)}</b><em>${starsHtml(p.stars)}</em><small>${GROW[p.stars]}</small></span></a>`
  : `<button class="party-card" data-party-shut="${p.left.length}"><img src="${partyPicture(p.id)}" alt="" loading="lazy"><i aria-hidden="true">🔒</i><span><b>${esc(p.title)}</b><small>Watch every lesson to open the party. ${leftLine(p.left.length)}</small></span></button>`;
/** A party that is still closed says how many lessons are left. */
const wireParties = () => { for (const shut of app.querySelectorAll("[data-party-shut]")) shut.onclick = () => { FX.pop(shut, 1.03); speak(`The party opens when you have watched every lesson. ${leftLine(Number(shut.dataset.partyShut))}`, { force: true }); }; };

function viewParty(id) {
  const c = courseById(id), p = partyOf(c);
  if (c && c.id !== id) { location.hash = `#/course/${c.id}/party`; return; }
  if (!p?.open) { location.hash = c ? `#/course/${c.id}` : "#/"; return; }
  const first = !S.progress(partyLevel(id)).done;
  if (p.stars > (S.settings()[partyBest(id)] || 0)) S.setSetting(partyBest(id), p.stars);   // a party that has grown stays that big
  app.innerHTML = `
    <section class="watch">
      ${pageHead({ href: `#/course/${id}`, label: `← ${c.title}` }, esc(p.title), "Stay as long as you like!")}
      <div class="click-along"><iframe src="lesson3d.html?src=${partyFile(id)}&amp;party=${p.stars}" title="${esc(p.title)}" allow="autoplay; fullscreen"></iframe></div>
      <p class="party-grow">${starsHtml(p.stars)} ${GROW[p.stars]}</p>
      <div class="party-gift"${first ? "" : " hidden"}><button class="btn big primary pulse" data-gift>🎁 Open your party gift</button></div>
    </section>`;
  const gift = app.querySelector(".party-gift"), open = app.querySelector("[data-gift]");
  // the gift: a giant sticker of the host that can only be won here
  open.onclick = () => {
    const st = S.finishLevel(partyLevel(id), 3, p.sticker, true);
    sfx.fanfare(); FX.confetti(60);
    gift.innerHTML = `<p class="new-sticker big-sticker"><span>${stickerHtml(st.e)}</span><br>Your party sticker!</p>`;
  };
  return framed(app.querySelector(".click-along iframe"));
}

// What the lesson page in a frame says that isn't about the lesson: how tall it is, and full screen (an iPhone has none
// for a page: the frame covers the whole screen instead). `onEnd`: the lesson played to its end.
function framed(frame, onEnd = () => {}) {
  const onMsg = (e) => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data || typeof e.data.three !== "string") return;
    const d = e.data;
    if (d.three === "full") {
      const on = !!d.on;
      frame.parentElement.classList.toggle("full", on);
      document.documentElement.classList.toggle("click-along-full", on);
    }
    if (d.three === "size" && Number.isFinite(d.h)) frame.style.height = `${Math.min(2000, Math.max(200, Math.ceil(d.h)))}px`;
    if (d.three === "back" && onTv()) history.back();
    if (d.three === "end") onEnd(d);
  };
  addEventListener("message", onMsg);
  if (onTv()) {                                                          // on a TV the lesson fills the screen, and the remote goes straight to it
    frame.parentElement.classList.add("full"); document.documentElement.classList.add("click-along-full");
    frame.addEventListener("load", () => { frame.focus(); frame.contentWindow?.focus(); });
  }
  return () => { removeEventListener("message", onMsg); document.documentElement.classList.remove("click-along-full"); };
}

// ───────── a lesson ─────────

/** Under every lesson, for parents: who checked it (his wording, Dec 27, 2026). */
export const REVIEWED = `<p class="reviewed">Script and visuals reviewed by Shalone Cason, MAT, EdS, licensed special education teacher and parish catechist.</p>`;

/** The words of a lesson for "Read the words": after each line, small numbers for where it comes from (`refs`: for each line,
 *  places in `sources`), and the list of sources under them, for parents. Plain words, never links: this is a kids' site
 *  (his decision, Dec 26, 2026). */
export function wordsHtml(l) {
  const src = (l.sources || []).map((x) => x?.label || "");
  const refs = (i) => { const r = (l.refs?.[i] || []).filter((n) => src[n]); return r.length ? `<sup class="refs">${r.map((n) => n + 1).join(", ")}</sup>` : ""; };
  const list = src.some(Boolean) ? `<h3>Where this comes from</h3><ol class="sources">${src.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : "";
  return l.transcript.map((p, i) => (p.startsWith("## ") ? `<h3>${esc(p.slice(3))}</h3>` : `<p>${esc(p)}${refs(i)}</p>`)).join("") + list;
}

function viewLesson(id, courseId) {
  const l = lessonById(id);
  if (!l) { location.hash = "#/"; return; }
  const course = courseId && courseById(courseId);
  const list = course ? course.items : null;
  const nextId = list ? list[list.indexOf(l.id) + 1] : null;
  const next = nextId && lessonById(nextId);
  const back = todayStep() ? { href: "/today/", label: "← Today's Lesson" } : backTarget({ course, from: prevHash });
  if (l.lesson3d) return viewClickAlong(l, course, list, next, back);
  app.innerHTML = `
    <section class="watch">
      ${pageHead(back, esc(l.title), esc(course ? `Lesson ${list.indexOf(l.id) + 1} of ${list.length} · ${course.title}` : "Lesson"))}
      ${player(l)}
      <div class="watch-actions">
        ${l.quiz ? `<a class="btn big primary" href="${course ? `#/course/${course.id}/${l.id}/quiz` : `#/quiz/${l.id}`}" data-quiz>📝 Quiz time!</a>` : ""}
        ${next ? `<a class="btn${l.quiz ? "" : " big primary"}" href="#/course/${course.id}/${next.id}" data-next-lesson>Next lesson ▶</a>` : ""}
        ${l.transcript ? `<button class="btn" data-words aria-expanded="false">📖 Read the words</button>` : ""}
      </div>
      <div class="up-next" hidden></div>
      ${l.transcript ? `<div class="card words" hidden>${wordsHtml(l)}</div>` : ""}
      ${REVIEWED}
    </section>`;
  const video = app.querySelector("video");
  start(video);
  if (!course) video.onloadedmetadata = () => { app.querySelector(".page-sub").textContent = lengthLabel("Lesson", video.duration); };
  const words = app.querySelector(".words"), wbtn = app.querySelector("[data-words]");
  if (wbtn) wbtn.onclick = () => { words.hidden = !words.hidden; wbtn.setAttribute("aria-expanded", String(!words.hidden)); };
  let timer;
  video.onended = () => {
    markWatched(l.id);
    if (l.quiz) { FX.pop(app.querySelector("[data-quiz]"), 1.15); speak("Great watching! Ready for the quiz?"); return; }
    if (!next) return;
    // In a course, the next lesson starts by itself after a short countdown (or tap to stay).
    const box = app.querySelector(".up-next");
    let n = 5;
    const paint = () => { box.innerHTML = `<span>Next: <b>${esc(next.title)}</b> in ${n}…</span><button class="btn small" data-stay>Stay here</button>`; box.querySelector("[data-stay]").onclick = () => { clearInterval(timer); box.hidden = true; }; };
    box.hidden = false; paint();
    timer = setInterval(() => { n--; if (n <= 0) { clearInterval(timer); location.hash = `#/course/${course.id}/${next.id}`; } else paint(); }, 1000);
  };
  return () => { clearInterval(timer); video.pause(); };
}

// ───────── a 3D click-along lesson (`lesson3d`, made in the workshop): the child plays it, its questions inside it ─────────
// lesson3d.html (from tools/lesson3d-sync.mjs) plays the lesson file in a frame; at the end it says how many questions
// were right the first time, and that gives the stars, like the quiz does.
function viewClickAlong(l, course, list, next, back) {
  app.innerHTML = `
    <section class="watch">
      ${pageHead(back, esc(l.title), esc(course ? `Lesson ${list.indexOf(l.id) + 1} of ${list.length} · ${course.title}` : "Lesson"), next ? `#/course/${course.id}/${next.id}` : "")}
      <div class="click-along"><iframe src="lesson3d.html?src=${encodeURIComponent(l.lesson3d)}" title="${esc(l.title)}" allow="autoplay; fullscreen"></iframe></div>
      <div class="watch-actions lesson-actions">
        ${l.transcript ? `<button class="btn" data-words aria-expanded="false">📖 Read the words</button>` : ""}
      </div>
      ${l.transcript ? `<div class="card words" hidden>${wordsHtml(l)}</div>` : ""}
      ${REVIEWED}
    </section>`;
  const frame = app.querySelector(".click-along iframe");
  if (atQuiz === l.id) openAtQuiz(frame);
  atQuiz = "";
  const words = app.querySelector(".words"), wbtn = app.querySelector("[data-words]");
  if (wbtn) wbtn.onclick = () => { words.hidden = !words.hidden; wbtn.setAttribute("aria-expanded", String(!words.hidden)); };
  if (!onTv()) addTry(l.id, app.querySelector(".watch-actions"), () => frame.contentWindow?.LessonPlayer?.pause?.());
  return framed(frame, (d) => {
    if (todayStep()) {                                                 // today's Catechism lesson: watched through, with its questions
      const left = whatsLeft(d, { quiz: frame.contentWindow?.LessonPlayer?.timeline?.recapAt != null, watched: watchedAll.has(l.id) });
      if (left === "quiz") watchedAll.add(l.id);
      if (left) return notYet(l, left);
      markWatched(l.id);
    } else if (sawIt(d.seen)) markWatched(l.id);                       // skipping to the end isn't watching: no ✓ yet
    const total = Math.max(0, d.total | 0), mistakes = Math.max(0, total - (d.right | 0));
    showFinish(app, {
      id: l.id, stars: lessonStars(d), mistakes: d.mode === "watch" ? Math.max(1, mistakes) : mistakes, title: "Lesson done!",
      done: total ? `${total - mistakes} of ${total} right the first time.` : "",
      again: course ? `#/course/${course.id}/${l.id}` : `#/lesson/${l.id}`, onAgain: route,
      next: course && partyOf(course)?.open && !S.progress(partyLevel(course.id)).done ? courseEnd(course)      // the last lesson watched, in any order
        : next ? { href: `#/course/${course.id}/${next.id}`, label: `Next lesson: ${next.title} ▶` }
        : course ? courseEnd(course)
        : { href: "#/", label: "More videos ▶" },
    });
    if (!onTv()) addTry(l.id, todayStep() ? app.querySelector(".finish > .row.center") : tidyFinish());
    if (d.mode === "watch") {                                          // just watching: how to get the next star, on screen and out loud
      const line = JUST_WATCHED[lessonStars(d)], p = app.querySelector(".finish p.muted"), again = app.querySelector("[data-again]");
      if (p) p.textContent = line;
      if (again) again.textContent = "🔁 Do it again";
      if (!todayStep()) speak(line);
    }
  });
}

/** The end of a lesson with fewer buttons (his note: it felt cluttered): the main one by itself, the rest under it. Home and
 *  All Angelio games are left out, since the bar at the top has both. Returns the row of smaller buttons. */
function tidyFinish() {
  const row = app.querySelector(".finish > .row.center"), main = row.querySelector(".primary"), more = document.createElement("div");
  row.querySelector('[href="#/"]:not(.primary)')?.remove();
  app.querySelector('.finish-links [href="https://angelio.org/"]')?.remove();
  more.className = "row center finish-more";
  more.append(...[...row.children].filter((b) => b !== main));
  for (const b of more.children) b.classList.remove("big");
  row.after(more);
  return more;
}

const JUST_WATCHED = {
  1: "One star! Do the quiz at the end for two stars. Pick Play along for three!",
  2: "Two stars! You passed the quiz! Want three? Pick Play along, and answer as you go!",
};

// Today's Lesson, and they skipped to the end or skipped the quiz: no stars and no Finish button yet, just a kind word and a way
// to do the part that's left. (What they did watch is remembered by the lesson page, so watching the skipped part is enough.)
const NOT_YET = {
  watch: { title: "Let's watch it all!", go: "▶ Watch it all", lines: ["You skipped some of it. Let's watch the whole lesson!", "Almost! Watch the part you skipped, and today's lesson is done.", "Let's see the whole story! Watch the part you skipped."] },
  quiz: { title: "Great watching!", go: "▶ Do the questions", lines: ["Now do the questions at the end, and today's lesson is done!", "Just the questions are left. You can do it!", "Can you answer the questions? Then today's lesson is done!"] },
};
const watchedAll = new Set(); // lessons watched to the end on this visit with only the quiz left to do
let atQuiz = "";              // the lesson to open at its quiz
function notYet(l, kind) {
  const n = NOT_YET[kind], line = vary(`today-${kind}`, n.lines);
  document.documentElement.classList.remove("click-along-full");
  app.innerHTML = `
    <section class="finish" data-not-yet="${kind}">
      <h1>${esc(n.title)}</h1>
      <p class="muted">${esc(line)}</p>
      <div class="row center"><button class="btn big primary" data-go>${n.go}</button></div>
      <p class="row center" style="margin-top:6px"><a class="btn small" href="/today/">📅 Today's Lesson</a></p>
    </section>`;
  app.querySelector("[data-go]").onclick = () => { atQuiz = kind === "quiz" ? l.id : ""; route(); };
  speak(`${n.title} ${line}`);
}
/** Once the lesson in this frame is ready, move its clock to the quiz (the same as dragging the bar there). */
function openAtQuiz(frame) {
  let tries = 0;
  const timer = setInterval(() => {
    const w = frame.isConnected && frame.contentWindow, at = w?.LessonPlayer?.timeline?.recapAt, bar = at != null && w.document.getElementById("scrub");
    if (bar) { bar.value = at; bar.dispatchEvent(new w.Event("input")); }
    if (bar || !frame.isConnected || ++tries > 150) clearInterval(timer);
  }, 200);
}

// ───────── the quiz ─────────

function viewQuiz(id, courseId) {
  const l = lessonById(id);
  if (!l?.quiz) { location.hash = "#/"; return; }
  const course = courseId && courseById(courseId);
  const qs = l.quiz;
  const back = course ? `#/course/${course.id}/${l.id}` : `#/lesson/${l.id}`;
  document.body.classList.add("in-game");
  const tip = quizTip(S.settings(), !!l.video);
  S.setSetting("quizOpens", tip.opens);
  app.innerHTML = `
    <section class="play quiz">
      <div class="play-top">
        <a class="icon-btn" href="${back}" aria-label="Back to the video">✕</a>
        <div class="dots">${qs.map((_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        ${l.video ? `<button class="icon-btn" data-review title="Watch the video again" aria-label="Watch the video again" aria-pressed="false">🎬</button>` : ""}
        <button class="icon-btn" data-read title="Read it again" aria-label="Read it again">💬</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      ${tip.show ? `<p class="quiz-tip" data-quiz-tip role="note"><span>${esc(QUIZ_TIP)}</span><button class="icon-btn small" data-quiz-tip-close aria-label="Hide this tip">✕</button></p>` : ""}
      ${l.video ? `<div class="review-box card" hidden>
        <div class="review-head"><span>🎬 Watch again</span><button class="icon-btn small" data-review-close aria-label="Close the video">✕</button></div>
        <video controls playsinline preload="none" poster="${esc(l.poster ?? "")}"></video>
      </div>` : ""}
      <div class="bubble" aria-live="polite"><span class="mascot" aria-hidden="true">📝</span><p class="say"></p></div>
      <div class="answers"></div>
      <div class="card why" hidden></div>
    </section>
    <div class="dock"></div>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const bubble = app.querySelector(".bubble"), dock = app.querySelector(".dock"), answers = app.querySelector(".answers"), why = app.querySelector(".why");
  let alive = true, mistakes = 0, current = "", shownMatch = false;
  app.querySelector("[data-read]").onclick = () => current && speak(current, { force: true });
  // A small box to watch the video again during the quiz (some kids learn by looking back). It stays open on the next
  // quiz if they left it open, and keeps its place while the quiz goes on.
  const reviewBtn = app.querySelector("[data-review]"), reviewBox = app.querySelector(".review-box"), reviewVid = reviewBox?.querySelector("video");
  const showReview = (on) => {
    if (!reviewBox) return;
    reviewBox.hidden = !on; reviewBtn.setAttribute("aria-pressed", String(on));
    if (on && !reviewVid.getAttribute("src")) reviewVid.src = l.video;
    if (!on) reviewVid.pause();
    S.setSetting("quizVideo", on);
  };
  const tipEl = app.querySelector("[data-quiz-tip]");
  const tipOff = () => { tipEl?.remove(); S.setSetting("quizTipOff", true); }; // found 🎬, or closed: no more tip
  if (tipEl) tipEl.querySelector("[data-quiz-tip-close]").onclick = tipOff;
  if (reviewBox) {
    reviewBtn.onclick = () => { if (reviewBox.hidden) tipOff(); showReview(reviewBox.hidden); };
    reviewBox.querySelector("[data-review-close]").onclick = () => showReview(false);
    reviewVid.onplay = () => stop(); // the video's sound, not the quiz voice over it
    if (S.settings().quizVideo) showReview(true);
  }

  (async () => {
    for (let k = 0; k < qs.length && alive; k++) {
      const q = qs[k];
      app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
      why.hidden = true; dock.innerHTML = "";
      bubble.querySelector(".say").textContent = q.type === "blank" ? q.q.replace(/_{2,}/g, "___") : q.q;
      current = spoken(q);
      speak(`${k ? `${leadIn()} ` : ""}${current}`);
      const example = q.type === "match" && !shownMatch; // the first match question shows how, with the pointing hand
      if (example) shownMatch = true;
      const miss = await (ASK[q.type] ?? ASK.choice)(q, answers, {
        example,
        onMiss: (n) => { if (n === 1) { const t = tryAgain(); bubble.querySelector(".say").textContent = `${t} Think about the video.`; speak(`${t} Think about the video.`); } },
      });
      if (!alive) return;
      mistakes += miss;
      if (q.type !== "choice") { // the word they just tapped finishes before the praise (a choice says nothing on tap)
        await afterVoice(1500);
        if (!alive) return;
      }
      say(bubble, miss >= 2 && (q.type === "choice" || q.type === "blank") ? `Here's the answer! ${esc(answerText(q))}.` : praise());
      if (q.why) { // say why before Next starts counting, so it isn't cut off
        why.innerHTML = `<p>📜 ${esc(q.why)}</p>`; why.hidden = false;
        await beforeWhy(); // the praise finishes first, so the why doesn't cut it off
        if (!alive) return;
        speak(q.why);
      }
      markDot(app, k, miss > 0);
      S.solvedOne();
      await nextButton(dock, k < qs.length - 1 ? "Next ▶" : "Finish 🏁");
      answers.innerHTML = "";
    }
    if (!alive) return;
    markWatched(l.id);
    // In a course, go on to the next lesson; otherwise back to all the videos.
    const list = course?.items ?? [], nextId = list[list.indexOf(l.id) + 1], nx = nextId && lessonById(nextId);
    showFinish(app, {
      id: l.id, stars: starsFor(mistakes), mistakes, title: "Quiz done!", done: `${qs.length} questions.`,
      again: course ? `#/course/${course.id}/${l.id}/quiz` : `#/quiz/${l.id}`, onAgain: route,
      next: nx ? { href: `#/course/${course.id}/${nx.id}`, label: `Next lesson: ${nx.title} ▶` }
        : course ? courseEnd(course)
        : { href: "#/", label: "More videos ▶" },
    });
  })();
  return () => { alive = false; reviewVid?.pause(); };
}

// ───────── grown-ups: every quiz on one page, answers shown, for checking ─────────

function viewReview() {
  const show = (q) => {
    const t = q.type ?? "choice";
    if (t === "choice") return `<ul>${q.choices.map((c, i) => `<li${i === q.answer ? ' class="ok"' : ""}>${i === q.answer ? "✅ " : ""}${esc(c)}</li>`).join("")}</ul>`;
    if (t === "blank") return `<ul>${q.words.map((w) => `<li${w === q.answer ? ' class="ok"' : ""}>${w === q.answer ? "✅ " : ""}${esc(w)}</li>`).join("")}</ul>`;
    if (t === "order") return `<ol>${q.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    return `<ul>${q.pairs.map(([a, b]) => `<li>${esc(a)} ↔ ${esc(b)}</li>`).join("")}</ul>`;
  };
  const kind = { choice: "Choice", blank: "Word tiles", order: "Put in order", match: "Match" };
  const withQuiz = LIB.lessons.filter((l) => l.quiz);
  app.innerHTML = `
    <section class="review">
      ${pageHead({ href: "#/grownups", label: "← Back" }, "📝 Every quiz", "Answers shown")}
      <p class="muted">${withQuiz.length} lessons, ${withQuiz.reduce((n, l) => n + l.quiz.length, 0)} questions. ✅ marks the right answer; “order” shows the right order.
        <b>Draft</b> means written from the video's words and not checked yet. To change one, tell your helper or edit <code>content/quizzes.json</code>.</p>
      ${withQuiz.map((l) => `
        <article class="card review-quiz">
          <h2>${esc(l.title)} ${l.quizDraft ? '<span class="draft">Draft</span>' : ""} <a class="small" href="#/lesson/${l.id}">▶ video</a></h2>
          <ol class="review-qs">${l.quiz.map((q) => `<li><b>${esc(q.q)}</b> <span class="muted small">(${kind[q.type ?? "choice"]})</span>${show(q)}<p class="muted small">📜 ${esc(q.why ?? "")}</p></li>`).join("")}</ol>
        </article>`).join("")}
    </section>`;
}

// ───────── people: everyone who wrote or sang a song ─────────

const ROLES = [["written", "✍️ Written by"], ["sung", "🎤 Sung by"], ["backing", "🎶 Backing vocals"], ["animation", "🎨 Animation"]];
const creditsHtml = (song) => song.credits ? `<div class="credits">${ROLES.filter(([k]) => song.credits[k]?.length).map(([k, label]) => `
  <div class="credit-row"><span class="credit-label">${label}</span>${song.credits[k].map((n) => `<a class="person-chip" href="#/person/${personId(n)}">${esc(n)}</a>`).join("")}</div>`).join("")}</div>` : "";

function viewPerson(id) {
  const p = personById(id);
  if (!p) { location.hash = "#/"; return; }
  const songs = p.songs.map(songById).filter(Boolean);
  const roleOf = (s) => ROLES.filter(([k]) => s.credits?.[k]?.some((n) => personId(n) === id)).map(([, label]) => label.split(" ")[0]).join(" ");
  app.innerHTML = `
    <section class="watch">
      ${pageHead(backTarget({ from: prevHash }), `🎤 ${esc(p.name)}`, `${songs.length} song${songs.length === 1 ? "" : "s"}`)}
      <a class="btn big primary start-btn" href="#/song/${songs[0]?.id}" data-play-all>▶ Play their songs</a>
      <div class="video-grid">${songs.map((s) => `
        <a class="video-card" href="#/song/${s.id}"><span class="thumb"><img src="${esc(s.poster ?? "")}" alt="" loading="lazy"></span>
          <span class="video-title">${esc(s.title)}</span><span class="tag">${roleOf(s)}</span></a>`).join("")}</div>
    </section>`;
  app.querySelector("[data-play-all]").onclick = (e) => { e.preventDefault(); sessionStorage.setItem("watch:queue", JSON.stringify(p.songs)); location.hash = `#/song/${songs[0].id}`; };
  speak(`Songs with ${p.name}.`);
}

// ───────── songs: one player that goes straight through the album ─────────

const SONG_STAR = "You sang the whole song! Here's a gold star.";
/** The star over the page for a moment; nothing to tap. */
function songStar() {
  document.querySelector(".song-star-pop")?.remove();
  document.body.insertAdjacentHTML("beforeend", `<div class="song-star-pop" role="status"><span aria-hidden="true">⭐</span><b>You sang the whole song!</b></div>`);
  const el = document.body.lastElementChild;
  setTimeout(() => el.remove(), 4500);
}
function viewSongs(songId, albumId) {
  const album = albumId && albumById(albumId);
  // A person's "Play their songs" queue, else the album, else all songs (newest first).
  let queue = null;
  try { queue = JSON.parse(sessionStorage.getItem("watch:queue") ?? "null"); sessionStorage.removeItem("watch:queue"); } catch { /* none */ }
  const ids = album ? album.items : queue?.includes(songId) ? queue : [...LIB.songs].reverse().map((s) => s.id);
  let s = songById(songId);
  if (!s) { location.hash = "#/"; return; }
  app.innerHTML = `
    <section class="watch">
      ${pageHead(backTarget({ album, from: prevHash }), '<span class="now-title"></span>', "")}
      <div class="s3d-slot" hidden></div>
      ${player(s, !!threeSong(s))}
      <div class="s3d-switch" hidden></div>
      <div class="credits-box"></div>
      <h2 class="shelf-title">🎶 Up next</h2>
      <div class="playlist"></div>
      <details class="card downloads"><summary>⬇️ For grown-ups: downloads</summary><div class="dl-list"></div></details>
    </section>`;
  const video = app.querySelector("video"), list = app.querySelector(".playlist");
  const slot = app.querySelector(".s3d-slot"), wrap = app.querySelector(".video-wrap"), switchRow = app.querySelector(".s3d-switch");
  let s3d = null, token = 0;
  slot.addEventListener("s3d-offline", (e) => speak(e.detail)); // once per page, not once per song
  // "Song · 3 min" (the length once the video knows it), with the album's name after it.
  const paintSub = (secs) => { app.querySelector(".page-sub").textContent = lengthLabel("Song", secs) + (album ? ` · ${album.emoji} ${album.title}` : ""); };
  video.onloadedmetadata = () => paintSub(video.duration);
  const preferVideo = new Set(); // songs the grown-up chose to watch as a video this time
  const stop3d = () => { token++; s3d?.destroy(); s3d = null; slot.innerHTML = ""; };
  // A whole song sung: its gold star (his ask, Dec 26, 2026). One star, no score. The first time it's said out loud, and the next
  // song waits for it; after that the star just shows, so an album plays on.
  const next = async (heard = heardPart(video)) => {
    if (sawIt(heard)) {
      const first = !watched(s.id), was = s.id;
      markWatched(s.id);
      songStar();
      if (first) {
        speak(SONG_STAR);
        await Promise.race([whenQuiet(), new Promise((r) => setTimeout(r, 5000))]);
        if (!video.isConnected || s.id !== was) return; // they left, or picked another song meanwhile
      }
    }
    const i = ids.indexOf(s.id);
    const nx = songById(ids[(i + 1) % ids.length]);
    if (nx && (album ? i + 1 < ids.length : true)) show(nx, true);
  };
  const playVideo = (song) => {
    stop3d(); slot.hidden = true; wrap.hidden = false;
    if (!song.video) { // an animated-only song whose stage can't start: say so kindly instead of a broken player
      wrap.hidden = true; slot.hidden = false;
      const line = "The animated song can't start on this device. Try another one!";
      slot.innerHTML = `<p class="center muted offline-note" role="status">🎵 ${esc(line)}</p>`;
      speak(line);
      return;
    }
    if (video.getAttribute("src") !== song.video) { video.poster = song.poster ?? ""; video.src = song.video; }
    start(video);
  };
  // The animated version: three.js and his characters load only now. If anything goes wrong, the video plays instead.
  const play3d = async (song, p) => {
    stop3d(); const mine = token;
    video.pause(); wrap.hidden = true; slot.hidden = false;
    slot.innerHTML = `<p class="center muted s3d-loading">Getting the stage ready… 🎶</p>`;
    try {
      const mod = await import("./song3d/player.js");
      const built = await mod.mountSong(slot, { item: song, player: p.player, audioUrl: p.audio, onEnd: next, threeSrc: "vendor/three-r128.min.js", virtual: new URLSearchParams(location.search).has("virtual"), stale: () => mine !== token });
      if (mine !== token) { built?.destroy(); return; }
      s3d = built;
      built.play();
    } catch (e) {
      if (mine !== token) return;
      console.warn("animated song:", e);
      playVideo(song);
    }
  };
  // The page for one song: the animated version if it has one, else its video.
  const open = (song) => {
    const p = threeSong(song);
    switchRow.hidden = !p || !song.video;
    if (p && !preferVideo.has(song.id)) {
      switchRow.innerHTML = song.video ? `<button class="btn" data-mode="video">🎬 Watch the video</button>` : "";
      play3d(song, p);
    } else {
      switchRow.innerHTML = p ? `<button class="btn" data-mode="3d">✨ Animated song</button>` : "";
      playVideo(song);
    }
    switchRow.querySelector("[data-mode]")?.addEventListener("click", (e) => { if (e.currentTarget.dataset.mode === "video") preferVideo.add(song.id); else preferVideo.delete(song.id); open(song); });
  };
  // Change the song inside the same player (no new page), so the next song can start by itself on iPads too.
  const show = (song, play) => {
    s = song;
    app.querySelector(".now-title").textContent = song.title;
    paintSub();
    app.querySelector(".credits-box").innerHTML = creditsHtml(song);
    history.replaceState(null, "", album ? `#/album/${album.id}/${song.id}` : `#/song/${song.id}`);
    if (play) open(song);
    const i = ids.indexOf(song.id), rest = [...ids.slice(i + 1), ...ids.slice(0, i)].map(songById).filter(Boolean);
    list.innerHTML = rest.slice(0, album || queue ? 60 : 12).map((x) => `
      <button class="playlist-item" data-song="${x.id}"><img src="${esc(x.poster ?? "")}" alt="" loading="lazy"><span>${esc(x.title)}</span>${watched(x.id) ? "<span class=\"seen-mini star\" role=\"img\" aria-label=\"You sang it all\">⭐</span>" : ""}</button>`).join("");
    list.querySelectorAll("[data-song]").forEach((b) => b.onclick = () => show(songById(b.dataset.song), true));
    const fill = (sheets) => {
      // A lead sheet made in the lead sheet maker replaces the old PDF one.
      const made = sheets.includes(song.id);
      const dls = song.downloads.filter((d) => !(made && /lead sheet/i.test(d.kind)));
      const counts = {};
      dls.forEach((d) => { counts[d.kind] = (counts[d.kind] ?? 0) + 1; });
      const p3 = threeSong(song);
      app.querySelector(".dl-list").innerHTML = (p3 && !timedLines(p3.player.lines).length ? `<p class="muted small">✨ This animated song has no words yet. <a href="https://angelio.org/studio/" target="_blank" rel="noopener">Add them in the Studio</a>: Songs, then 3D song.</p>` : "")
        + (made ? `<a class="btn small" href="/leadsheet/?id=${encodeURIComponent(song.id)}">📄 Lead sheet</a>` : "")
        + (dls.length ? dls.map((d) => `<a class="btn small" href="${esc(d.url)}"${/\.(pdf|png|jpe?g|webp|gif)$/i.test(d.url) ? "" : " download"} target="_blank" rel="noopener">${d.kind}${counts[d.kind] > 1 ? `: ${esc(d.label)}` : ""}</a>`).join("")
          : made ? "" : `<p class="muted small">No downloads for this song yet.</p>`);
    };
    fill([]);
    leadSheets().then(fill);
  };
  show(s, false);
  open(s);
  video.onended = () => next();
  return () => { video.pause(); stop3d(); };
}

// ───────── start ─────────

// Pinned titles sit just under the site's top bar, whose height changes on phones.
const topbarHeight = () => document.documentElement.style.setProperty("--topbar-h", `${document.querySelector(".topbar")?.offsetHeight ?? 0}px`);
topbarHeight(); addEventListener("resize", topbarHeight);

installClickSounds();
jingleOnce("watch", () => S.settings().sounds);
// Keep the initial page visible until the library is ready to render.
// Hidden lessons and songs (the Studio's "Hide") don't show, and drop out of their courses and albums.
// In the Studio's preview (?studio) everything shows, and the Studio sends its unsaved library to draw.
const STUDIO = new URLSearchParams(location.search).has("studio");
function visible(j) {
  if (STUDIO) return j;
  const lessons = (j.lessons ?? []).filter((x) => !x.hidden), songs = (j.songs ?? []).filter((x) => !x.hidden);
  const L = new Set(lessons.map((x) => x.id)), Sg = new Set(songs.map((x) => x.id));
  return { ...j, lessons, songs,
    courses: (j.courses ?? []).map((c) => ({ ...c, items: c.items.filter((id) => L.has(id)) })).filter((c) => c.items.length),
    albums: (j.albums ?? []).map((a) => ({ ...a, items: a.items.filter((id) => Sg.has(id)) })).filter((a) => a.items.length) };
}
if (STUDIO) addEventListener("message", (e) => {
  if (e.origin !== location.origin || e.data?.type !== "studio") return;
  if (e.data.library) LIB = e.data.library;
  if (e.data.go && location.hash !== e.data.go) location.hash = e.data.go; else route();
});
const ownCards = loadOwnCards(HYMN_CARDS); // asked at the same time as the library, and waited for a moment at most
fetch("data/library.json", { cache: "no-cache" }).then((r) => r.json()).then(async (j) => { await ownCards; LIB = inYearOrder(visible(j)); route(); if (STUDIO) parent.postMessage({ type: "studio-ready" }, location.origin); })
  .catch(() => { app.innerHTML = `<p class="center">Couldn't load the videos. Check the internet connection and try again.</p>`; });
keepDockVisible();
if (!STUDIO && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

// Apps saved to a home screen stay paused in memory for days. When this one comes back after 10 minutes
// or more, it checks for a newer version and reloads into it, but only on its home page (never mid-game).
if (location.protocol === "https:") {
  const version = () => fetch("sw.js", { cache: "no-store" }).then((r) => r.text())
    .then((t) => (t.match(/const VERSION = "([^"]+)"/) || [])[1] ?? null).catch(() => null);
  let mine = null, hiddenAt = 0;
  version().then((v) => { mine = v; });
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!mine || !hiddenAt || Date.now() - hiddenAt < 10 * 60 * 1000) return;
    const now = await version();
    const onHome = /^#?\/?$/.test(location.hash) && !document.body.classList.contains("in-game");
    if (now && now !== mine && onHome) location.reload();
  });
}
