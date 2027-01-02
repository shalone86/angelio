// The hub and subject pages share the same catalog and spoken app tiles.

import { SUBJECTS, APP_LIST } from "./apps.js";
import { jingleOnce } from "./jingle.js";
import { ofTheDay, lessonsOfTheDay } from "./day-picks.js";
import { holyDaysShow } from "./season.js";
import { inProgress, doneToday, TRACKS } from "./today.js";
import { initGamepad } from "./gamepad.js";
import "./say.js"; // 🔊 on the tiles
import { songsOfTheDay, songTile } from "./sing-cards.js";
import { HYMN_CARDS } from "./hymn-cards.js";
import { loadOwnCards } from "./own-songs.js";
import { nextFact, factHtml } from "./did-you-know.js";

initGamepad();

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

// Each live game is a big icon tile (tap: play); 🔊 reads its name and what it is. Coming-soon games
// are one small row at the bottom, so the page stays short.
const tile = (a) => `
  <div class="tile">
    <a class="tile-go" href="/${a.path}/" aria-label="${esc(a.name)}: ${esc(a.blurb)}">
      <img src="/${a.path}/icon.svg" alt="" width="88" height="88" loading="lazy">
      <b>${esc(a.name)}</b><small>${esc(a.grades)}</small><p>${esc(a.blurb)}</p>
    </a>
    <button type="button" class="tile-say" data-say="${esc(`${a.name}. ${a.blurb}`)}" aria-label="Hear about ${esc(a.name)}">🔊</button>
  </div>`;

const catalog = document.getElementById("apps");
const subject = catalog.dataset.subject;
catalog.innerHTML = SUBJECTS.filter((s) => subject ? s.id === subject : !s.page).map((s) => {
  const live = APP_LIST.filter((a) => a.subject === s.id && a.path);
  if (!live.length) return "";
  const heading = subject ? "" : `<h2><span aria-hidden="true">${s.emoji}</span> ${esc(s.title)}</h2>`;
  return `<section class="subject" id="${s.id}" aria-label="${esc(s.title)} apps" style="--c:${s.color}">${heading}<div class="tiles">${live.map(tile).join("")}</div></section>`;
}).join("");

// Watch & Sing's box: the app, plus a new lesson from each topic (season, saints, history, the Catechism) and a song, different every day. His kids swipe a row and pick a video themselves and
// hardly ever open a course (his note, Dec 23, 2026), so there's no course here and one tap plays. A phone swipes; a wide screen shows two rows.
// ?date=2026-12-10 (or localStorage "watch:date", like Watch & Sing) previews another day.
const today = (() => {
  let d = new URLSearchParams(location.search).get("date");
  if (!d) { try { d = localStorage.getItem("watch:date"); } catch { /* none */ } }
  return /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") ? d : new Date();
})();
const dayTile = (href, label, title, pic) => `
  <div class="tile day">
    <a class="tile-go" href="${href}" aria-label="${esc(label)}: ${esc(title)}">
      <span class="day-pic">${pic ? `<img src="/watch/${esc(pic)}" alt="" loading="lazy">` : ""}</span>
      <small>${esc(label)}</small><b>${esc(title)}</b>
    </a>
    <button type="button" class="tile-say" data-say="${esc(`${label}: ${title}`)}" aria-label="Hear it">🔊</button>
  </div>`;
const faithTiles = document.querySelector("#faith .tiles");
if (faithTiles) fetch("/watch/data/library.json").then((r) => r.json()).then((lib) => {
  const lessons = lib.lessons.filter((x) => !x.hidden), song = ofTheDay(lib.songs.filter((x) => !x.hidden), 3, today);
  faithTiles.insertAdjacentHTML("beforeend",
    lessonsOfTheDay(lessons, lib.courses, today, { holyDays: holyDaysShow() }).map((l) => dayTile(`/faith/#/lesson/${l.id}`, l.from || "Lesson", l.title, l.poster)).join("")
    + (song ? dayTile(`/faith/#/song/${song.id}`, "A song to watch", song.title, song.poster) : ""));
}).catch(() => {});

// Sing's box: the Sing page, then three songs, different every day (the season's own first).
// The same song of the day as the Sing page: both wait for the Studio's songs and the list of who sings what.
const singTiles = document.querySelector("#sing .tiles");
if (singTiles) Promise.all([loadOwnCards(HYMN_CARDS).catch(() => {}), fetch("/api/hymns/sung").then((r) => r.json()).catch(() => ({}))]).then(([, sung]) =>
  singTiles.insertAdjacentHTML("beforeend", songsOfTheDay(HYMN_CARDS, today, 3, (id) => !!sung?.[id]).map((c, i) => songTile(c, i ? "Try this song" : "Song of the day")).join("")));

// Games' box, built like Watch & Sing's: the Games app card, today's game and two more, picked by date (Sticker World is the button below).
const gameTile = (g, label) => `<div class="tile">
    <a class="tile-go" href="/${g.path}/" aria-label="${esc(label)}: ${esc(g.name)}">
      <img src="/${g.path}/icon.svg" alt="" width="88" height="88" loading="lazy">
      <b>${esc(g.name)}</b><small>${esc(label)}</small><p>${esc(g.blurb)}</p>
    </a>
    <button type="button" class="tile-say" data-say="${esc(`${label}: ${g.name}. ${g.blurb}`)}" aria-label="Hear about ${esc(g.name)}">🔊</button>
  </div>`;
const gamesTiles = document.querySelector("#games .tiles");
if (gamesTiles) {
  const picks = [];
  let pool = APP_LIST.filter((a) => a.subject === "games" && a.path);
  for (const salt of [2, 4, 6]) {
    const g = ofTheDay(pool, salt, today);
    if (!g) break;
    picks.push(g);
    pool = pool.filter((x) => x !== g);
  }
  gamesTiles.insertAdjacentHTML("beforeend", picks.map((g, i) => gameTile(g, i ? "Try this game" : "Game of the day")).join(""));
}

const soon = APP_LIST.filter((a) => !a.path && (subject ? a.subject === subject : a.subject !== "games")); // Games has its own coming-soon tiles
document.getElementById("soon").innerHTML = soon.length ? `<section class="soon-row" aria-label="Coming soon"><h3>Coming soon</h3>
  <div>${soon.map((a) => `<span class="chip" title="${esc(a.blurb)}"><span aria-hidden="true">${a.emoji}</span> ${esc(a.name)}</span>`).join("")}</div></section>` : "";

// A soft halo chime on the first tap of a visit (browsers don't allow sound before a tap).
jingleOnce("angelio");

// "Copy our address": always the real one.
document.querySelector("[data-copy]")?.addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("https://angelio.org"); b.textContent = "✅ Copied: angelio.org"; }
  catch { b.textContent = "angelio.org"; }
});

// Family code for speech checks: saved on this device (localStorage "angelio:code"); every game on
// angelio.org sends it with a speech check (header x-angelio-code), see worker/codes.js.
const codeForm = document.getElementById("code-form"), codeIn = document.getElementById("code-in"), codeStatus = document.getElementById("code-status");
const getCode = () => { try { return localStorage.getItem("angelio:code") || ""; } catch { return ""; } };
async function showCode(code, { fresh = false } = {}) {
  if (!code) { codeStatus.className = "code-status"; codeStatus.textContent = ""; codeForm.hidden = false; return; }
  codeStatus.className = "code-status"; codeStatus.textContent = "Checking…";
  try {
    const r = await (await fetch(`/api/code?c=${encodeURIComponent(code)}`)).json();
    if (!r.valid) {
      codeStatus.className = "code-status bad";
      codeStatus.textContent = r.revoked ? "That code has been turned off." : "That code doesn't work. Check the letters and try again.";
      if (!fresh) { try { localStorage.removeItem("angelio:code"); } catch { /* ignore */ } }
      codeForm.hidden = false;
      return;
    }
    try { localStorage.setItem("angelio:code", code); } catch { /* ignore */ }
    codeForm.hidden = true;
    codeStatus.className = "code-status ok";
    codeStatus.innerHTML = `✅ Code on for the ${esc(r.name)}: ${r.left} of ${r.limit} speech checks left this month. <button type="button" data-forget>Remove</button>`;
    codeStatus.querySelector("[data-forget]").onclick = () => { try { localStorage.removeItem("angelio:code"); } catch { /* ignore */ } codeIn.value = ""; showCode(""); };
  } catch {
    codeStatus.className = "code-status bad"; codeStatus.textContent = "Couldn't check the code right now. Try again in a minute.";
  }
}
// "Get a family code" (Stripe). While the link is a Stripe TEST link, the button only shows on
// angelio.org/?testbuy (for trying it out); with the live link it shows for everyone.
{
  const buy = document.querySelector("[data-buy]"), link = buy?.querySelector("a")?.href ?? "";
  let testing = false;
  try { testing = new URLSearchParams(location.search).has("testbuy") || sessionStorage.getItem("angelio:testbuy") === "1"; if (testing) sessionStorage.setItem("angelio:testbuy", "1"); } catch { /* ignore */ }
  if (buy && (!link.includes("/test_") || testing)) buy.hidden = false;
}

codeForm?.addEventListener("submit", (e) => { e.preventDefault(); showCode(codeIn.value.trim().toUpperCase(), { fresh: true }); });
if (codeForm) showCode(getCode());

// Who reads to you? The family voices (Mom, Dad, and family and friends who recorded at angelio.org/voice/), picked
// here for every game ("angelio:voice", the same pick the games' grown-ups page makes; the games' kit/tts.js plays it).
(async () => {
  const box = document.getElementById("readers"), row = document.getElementById("reader-row");
  if (!box) return;
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const code = get("angelio:code");
  let j;
  try { j = await (await fetch("/api/clips", code ? { headers: { "x-angelio-code": code } } : undefined)).json(); } catch { return; }
  const voices = (j.voices ?? []).filter((v) => v.lines > 0 || v.id === "f" || v.id === "m");
  const copied = await import("/voices/js/host-lines.js").catch(() => null); // Dad's and Mom's copied voices
  if (!copied && !voices.some((v) => v.lines > 0)) return;
  // a short sample in their own voice: the first of the shared lines they recorded ("Great job!" if they did)
  const lines = await fetch("/admin/lines.json").then((r) => r.json()).then((x) => x.groups[0].lines.map((l) => l.text)).catch(() => []);
  const { lineId, lineKey } = await import("/letters/js/kit/tts.js");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const draw = () => {
    const now = get("angelio:voice") || "f";
    row.innerHTML = [...voices, { id: "robot", name: "Robot", emoji: "🤖" }].map((v) =>
      `<button type="button" class="reader" data-reader="${esc(v.id)}" aria-pressed="${v.id === now}"><span class="em" aria-hidden="true">${esc(v.emoji)}</span>${esc(v.name)}</button>`).join("");
  };
  draw();
  box.hidden = false;
  row.onclick = (e) => {
    const b = e.target.closest("[data-reader]");
    if (!b) return;
    try { localStorage.setItem("angelio:voice", b.dataset.reader); } catch { /* storage blocked */ }
    draw();
    const set = b.dataset.reader, great = lineId(lineKey("Great job!"));
    if (copied?.HOST_LINES[set]?.split(" ").includes(great.slice(5))) return void new Audio(`/voices/said/${set}/${great}.m4a?v=${copied.HOST_VERSION}`).play().catch(() => {});
    const idx = j.clips?.[set] ?? {};
    const sample = ["Great job!", ...lines].find((t) => idx[lineId(t)] != null);
    if (sample) new Audio(`/api/clip?set=${set}&id=${lineId(sample)}&v=${idx[lineId(sample)]}${set.startsWith("v-") && code ? `&code=${encodeURIComponent(code)}` : ""}`).play().catch(() => {});
  };
})();

// Today's Lesson banner: a plan the kid has started today and not finished says "Keep going" (kept per kid by kit/today.js);
// a finished day says so.
try {
  const line = document.getElementById("today-line");
  const left = line ? inProgress() : [];
  const done = line ? doneToday() : [];
  if (left.length) {
    const p = left[0];
    line.textContent = `▶ Keep going · ${TRACKS[p.track].title}, ${p.count} of ${p.total} done`;
  } else if (done.length >= Object.keys(TRACKS).length) {
    line.textContent = "✔ All done for today! See you tomorrow.";
  } else if (done.length) {
    const names = (on) => Object.keys(TRACKS).filter((t) => done.includes(t) === on).map((t) => TRACKS[t].title);
    line.textContent = `✔ ${names(true).join(" and ")} done today · ${names(false).join(" and ")} ${names(false).length > 1 ? "are" : "is"} waiting`;
  }
} catch { /* no storage: the usual words stay */ }

// "Did you know?" at the top of For grown-ups: a different feature each visit (did-you-know.js).
try {
  const dyk = document.getElementById("dyk");
  if (dyk) { dyk.innerHTML = factHtml(nextFact(localStorage)); dyk.hidden = false; }
} catch { /* storage blocked: no card */ }
