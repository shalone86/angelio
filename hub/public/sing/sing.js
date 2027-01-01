// angelio.org/sing/: every hymn and song in one place. Tap one and it plays (Bell Tower's sing-along); ◀ there comes back here.
import { HYMN_CARDS } from "/js/hymn-cards.js";
import { loadOwnCards } from "/js/own-songs.js";
import { shelvesOn, songsOfTheDay, findSongs, songPic, songHref, kindOf, esc } from "/js/sing-cards.js";
import { jingleOnce } from "/js/jingle.js";
import { initGamepad } from "/js/gamepad.js";
import "/js/say.js";

const FEW = 6; // songs on a shelf before "See all"
const KEEP = "sing:sung", PLACE = "sing:place";
const $ = (id) => document.getElementById(id);
const read = (store, key) => { try { return JSON.parse(store.getItem(key) ?? "null"); } catch { return null; } };
const write = (store, key, v) => { try { store.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } };

const asked = new URLSearchParams(location.search).get("date"), day = /^\d{4}-\d{2}-\d{2}$/.test(asked ?? "") ? asked : new Date(); // ?date=2027-03-20 previews a day
let voices = new Set(read(localStorage, KEEP) ?? []); // songs somebody sings (the last list this device saw, until the new one comes)
const starOf = (id) => read(localStorage, "belltower:v1")?.settings?.watched?.[id] > 0; // the Songbook keeps its own stars
const place = read(sessionStorage, PLACE) ?? {};
let shelf = place.shelf ?? "";

const VOICE = `<em class="song-voice">🎤<span> Voice</span></em>`;
const card = (c) => `<div class="song-card${c.kind === "fun" ? " fun" : ""}">
    <a href="${songHref(c)}" data-gp-tile aria-label="${esc(c.title)}${voices.has(c.id) ? ", with a voice" : ""}${starOf(c.id) ? ", you sang it all" : ""}">${songPic(c, voices.has(c.id) ? VOICE : "")}
      <b>${esc(c.title)}</b><small>${kindOf(c)}${starOf(c.id) ? " ⭐" : ""}</small></a>
    <button type="button" class="song-say" data-say="${esc(c.title)}" aria-label="Hear the name: ${esc(c.title)}">🔊</button>
  </div>`;
const grid = (songs) => `<div class="song-grid">${songs.map(card).join("")}</div>`;

function draw() {
  const shelves = shelvesOn(HYMN_CARDS, day), sung = HYMN_CARDS.filter((c) => voices.has(c.id));
  if (shelf && !(shelf === "voice" ? sung.length : shelves.some((s) => s.id === shelf))) shelf = "";
  const [top] = songsOfTheDay(HYMN_CARDS, day, 1, (id) => voices.has(id));
  $("top").innerHTML = top ? `<a class="song-today" href="${songHref(top)}" data-gp-tile data-gp-autofocus aria-label="Song of the day: ${esc(top.title)}">${songPic(top)}
    <span class="st-words"><small>🎵 Song of the day${voices.has(top.id) ? " · 🎤 Voice" : ""}</small><b>${esc(top.title)}</b></span><span class="st-go" aria-hidden="true">▶ Sing</span></a>` : "";
  const pill = (id, name) => `<button type="button" data-shelf="${id}" aria-pressed="${shelf === id}">${name}</button>`;
  $("pills").innerHTML = pill("", "All") + (sung.length ? pill("voice", "🎤 With a voice") : "") + shelves.map((s) => pill(s.id, s.pill)).join("");
  const found = $("find").value.trim();
  $("clear").hidden = !found;
  $("songs").classList.toggle("finding", !!found);
  document.body.classList.toggle("finding", !!found);
  if (found) {
    const hits = findSongs(HYMN_CARDS, found);
    $("songs").innerHTML = hits.length ? `<h2>${hits.length} ${hits.length === 1 ? "song" : "songs"}</h2>${grid(hits)}` : `<p class="song-none">No song with those words yet. Try one word, like “star”.</p>`;
    return;
  }
  const show = shelf === "voice" ? [{ id: "voice", title: "🎤 With a voice", songs: sung }] : shelf ? shelves.filter((s) => s.id === shelf) : shelves;
  $("songs").innerHTML = show.map((s) => {
    const all = shelf || s.songs.length <= FEW + 2;
    return `<section data-gp-section><h2>${s.title}${all ? "" : ` <button type="button" class="song-all" data-shelf="${s.id}" aria-label="See all ${s.songs.length}: ${esc(s.title)}">See all ${s.songs.length} ▸</button>`}</h2>${grid(all ? s.songs : s.songs.slice(0, FEW))}</section>`;
  }).join("");
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-shelf]");
  if (!b) return;
  const fromShelf = b.classList.contains("song-all");
  shelf = b.dataset.shelf; draw();
  if (fromShelf) $("pills").scrollIntoView({ block: "start" });
  document.querySelector(`#pills [data-shelf="${shelf}"]`)?.focus({ preventScroll: true });
});
$("find").addEventListener("input", draw);
$("find").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); }); // closes the phone keyboard
$("clear").addEventListener("click", () => { $("find").value = ""; draw(); $("find").focus(); });
// Coming back from a song lands where you were.
addEventListener("pagehide", () => write(sessionStorage, PLACE, { shelf, y: scrollY }));
addEventListener("pageshow", (e) => { if (e.persisted) draw(); }); // a new star

draw();
if (place.y) scrollTo(0, place.y);
initGamepad();
jingleOnce("angelio");
// The songs he writes in the Song Maker, and who sings what.
await Promise.all([
  loadOwnCards(HYMN_CARDS).catch(() => {}),
  (async () => { try { const r = await fetch("/api/hymns/sung"); if (r.ok) { const ids = Object.keys(await r.json()); voices = new Set(ids); write(localStorage, KEEP, ids); } } catch { /* offline: the last list */ } })(),
]);
draw();
if (place.y) scrollTo(0, place.y);
