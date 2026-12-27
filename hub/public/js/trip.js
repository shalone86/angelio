// "Get ready for a trip" (angelio.org/trip/): what to save on this device so Angelio works with no internet.
// The plain parts (no browser needed, tested in hub/test/trip.test.js); trip/trip-page.js does the downloading.
//   1. every app, the Games page and the hub's own pages: each one's service worker saves its own files
//   2. shared data: the family's recorded lines, the reading lessons, his voxel models, the song lead sheets
//   3. Watch & Sing videos the grown-up ticks (a course or an album at a time), with their pictures
// The caches' names match kit/sw-offline.js, which every service worker uses to find these again offline.
import { APP_LIST } from "./apps.js";
import { seasonOn, matchesSeason } from "./season.js";
import { cleanPlayer, playable } from "./song-data.js";

export const CACHES = { media: "angelio-media", voice: "angelio-voice", data: "angelio-data" };
/** This device's record of the last download: { at, apps: { id: VERSION }, ticked: [row ids], voice: "f" }. */
export const SAVE_KEY = "angelio:trip";

/** The service workers to install: the hub's pages, the Games page, then every live app. */
export function workers(list = APP_LIST) {
  return [
    { id: "hub", name: "Home, Today's Lesson and Sticker World", emoji: "🏠", script: "/sw.js", scope: "/" },
    { id: "games", name: "Games page", emoji: "🎮", script: "/games/sw.js", scope: "/games/" },
    ...list.filter((a) => a.path).map((a) => ({ id: a.path, name: a.name, emoji: a.emoji, script: `/${a.path}/sw.js`, scope: `/${a.path}/` })),
  ];
}

/** A service worker's VERSION ("v55-grammar"), or null. */
export function versionOf(swText) {
  return /const VERSION = "([^"]+)"/.exec(String(swText ?? ""))?.[1] ?? null;
}

/** The ids whose worker changed since the last download (a new version on the site). */
export function staleWorkers(savedApps = {}, current = {}) {
  return Object.keys(current).filter((id) => current[id] && savedApps[id] && savedApps[id] !== current[id]);
}

// ───────── Watch & Sing ─────────

/** "media/files/a b.mp4" → "/watch/media/files/a%20b.mp4" (where the app asks for it, as the browser writes it). */
export const mediaUrl = (p) => new URL(String(p).replace(/^\/+/, ""), "https://angelio.org/watch/").pathname;
/** "media/files/a%20b.mp4" → "files/a b.mp4" (its name in the bucket, as sizes.json lists it). */
export function mediaKey(p) {
  const k = String(p).replace(/^\/+/, "").replace(/^watch\//, "").replace(/^media\//, "");
  try { return decodeURIComponent(k); } catch { return k; }
}

/**
 * The files one video or song needs for a trip. A song with an animated player (angelio.org/watch, js/song3d/) saves its
 * audio, about 2 MB, instead of its 20–60 MB video: the dancers are drawn on the device from his saved models, and the
 * beat and words are in the library. (Its video is still there online, as "Watch the video".) A 3D lesson (`lesson3d`)
 * saves its click-along file (its voice and pictures inside, about 1–2 MB) instead of a video.
 */
export function itemFiles(x) {
  if (x.lesson3d) return [x.lesson3d, x.poster]; // a 3D click-along lesson: one small file, played on the device
  const p = x.player ? cleanPlayer(x.player)?.player : null;
  if (p && playable(p)) {
    const audio = p.audio ?? (x.downloads ?? []).find((d) => /Song \(audio\)/.test(d?.kind ?? "") && /\.(mp3|m4a|wav)$/i.test(d?.url ?? ""))?.url;
    if (audio) return [audio, x.poster];
  }
  return [x.video, x.poster];
}

/** The library as the app shows it: hidden videos left out, and empty courses and albums with them. */
export function visibleLibrary(j = {}) {
  const lessons = (j.lessons ?? []).filter((x) => !x.hidden), songs = (j.songs ?? []).filter((x) => !x.hidden);
  const L = new Map(lessons.map((x) => [x.id, x])), S = new Map(songs.map((x) => [x.id, x]));
  return {
    lessons, songs, L, S,
    courses: (j.courses ?? []).map((c) => ({ ...c, items: (c.items ?? []).filter((id) => L.has(id)) })).filter((c) => c.items.length),
    albums: (j.albums ?? []).map((a) => ({ ...a, items: (a.items ?? []).filter((id) => S.has(id)) })).filter((a) => a.items.length),
  };
}

/**
 * The checklist: one row per course and album (its videos and their pictures), then one for every picture.
 * [{ id: "course:advent", kind, title, emoji, count, noun, files: [url], seasonal }]
 */
export function watchRows(library, date = new Date()) {
  const lib = visibleLibrary(library);
  const season = seasonOn(date);
  const row = (kind, g, map, noun) => {
    const items = g.items.map((id) => map.get(id));
    return {
      id: `${kind}:${g.id}`, kind, title: g.title, emoji: g.emoji ?? (kind === "course" ? "📚" : "🎵"), count: items.length,
      noun: items.length === 1 ? noun : `${noun}s`,
      files: [...new Set(items.flatMap(itemFiles).filter(Boolean).map(mediaUrl))],
      seasonal: matchesSeason(g, season.id) || items.some((x) => matchesSeason(x, season.id)),
    };
  };
  const rows = [
    ...lib.courses.map((c) => row("course", c, lib.L, "lesson")),
    ...lib.albums.map((a) => row("album", a, lib.S, "song")),
  ];
  const posters = [...new Set([...lib.lessons, ...lib.songs].map((x) => x.poster).filter(Boolean).map(mediaUrl))];
  if (posters.length) rows.push({ id: "pictures", kind: "pictures", title: "Pictures for every video", emoji: "🖼️", count: posters.length, noun: "pictures", files: posters, seasonal: false, note: "so the shelves look right offline" });
  return rows;
}

/** Ticked to start with: what fits the Church's season now, and the pictures. */
export const defaultTicks = (rows) => rows.filter((r) => r.seasonal || r.kind === "pictures").map((r) => r.id);

/** Every file the ticked rows need, once each (a lesson in two courses is saved once). */
export function filesFor(rows, ticked) {
  const on = new Set(ticked);
  return [...new Set(rows.filter((r) => on.has(r.id)).flatMap((r) => r.files))];
}

/** { bytes, unknown }: the total size of these files (sizes from /watch/data/sizes.json), and how many have none. */
export function sizeOf(urls, sizes = {}) {
  let bytes = 0, unknown = 0;
  for (const u of urls) {
    const n = sizes[mediaKey(u)];
    if (Number.isFinite(n)) bytes += n; else unknown++;
  }
  return { bytes, unknown };
}

/** 84 MB, 1.2 GB, 300 KB. */
export function fmtBytes(n) {
  if (!Number.isFinite(n) || n <= 0) return "0 MB";
  if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} GB`;
  if (n >= 1e6) return `${Math.round(n / 1e6)} MB`;
  return `${Math.max(1, Math.round(n / 1e3))} KB`;
}

/** "Advent · 6 lessons · 84 MB" */
export function rowLine(r, sizes) {
  const { bytes, unknown } = sizeOf(r.files, sizes);
  const size = unknown === r.files.length ? "" : ` · ${unknown ? "about " : ""}${fmtBytes(bytes)}`;
  return `${r.title} · ${r.count} ${r.noun}${size}`;
}

/** "Uses 312 MB · about 4.1 GB free" (from navigator.storage.estimate()), or "". */
export function storageLine(est) {
  if (!est || !Number.isFinite(est.quota) || !est.quota) return "";
  const free = Math.max(0, est.quota - (est.usage ?? 0));
  return `Angelio uses ${fmtBytes(est.usage ?? 0)} on this device · about ${fmtBytes(free)} free`;
}

// ───────── shared data and voices ─────────

/** Shared data every app reads (kept in the data cache). */
export const DATA_URLS = ["/api/clips", "/api/content/reading", "/api/art", "/api/candles/layout", "/api/diorama/scenes", "/api/leadsheets"];

/** Each voxel model, at the address the games ask for it. art: the /api/art answer. */
export function artUrls(art) {
  const v = art?.voxels ?? {};
  return Object.keys(v).sort().map((slug) => `/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(v[slug]?.saved ?? "")}`);
}

/** Learning apps whose animals read their own lessons. */
export const HOST_APPS = ["snap", "fractions", "maps", "measure", "doubles", "grammar", "regroup", "write", "letters", "read", "spell", "articulate"];
/** About how much all of those recordings take, for the page's line (test/trip.test.js keeps it honest). */
export const HOST_MB = 680;
/** One app's animals' recordings (apps/<app>/public/js/host-lines.js: { animal: "id id …" } and their version). */
export const hostUrls = (lines = {}, version = "", app = "snap") => Object.entries(lines).flatMap(([who, ids]) => ids.split(" ").filter(Boolean).map((id) => `/${app}/said/${who}/line-${id}.m4a?v=${version}`));
/** Each app's animals have a cache of their own: with all of them in one (40,000 files), Chrome won't list it ("Operation too large"). */
export const HOST_CACHE = "angelio-hosts-";
/**
 * The packs worth downloading for one app (tools/host-packs.mjs: said/packs.json), when at least a third of a pack is missing here:
 * [{ url, clips: [[address, start, end], …] }] with only the missing recordings, and the addresses left to save one by one.
 * list: packs.json, or null when it can't be read or is from another version (then every one is saved by itself).
 */
export function packPlan(list, version, app, missing) {
  const left = new Set(missing), packs = [];
  if (list?.v !== version) return { packs, left: [...left] };
  for (const [who, n, ids] of list.packs ?? []) {
    let at = 0;
    const all = ids.split(" ").map((x) => { const [id, size] = x.split(":"), from = at; at += Number(size); return [`/${app}/said/${who}/line-${id}.m4a?v=${version}`, from, at]; });
    const clips = all.filter(([u]) => left.has(u));
    if (clips.length * 3 < all.length || !clips.length) continue;
    packs.push({ url: `/${app}/said/${who}.${n}.pack?v=${version}`, bytes: at, clips });
    for (const [u] of clips) left.delete(u);
  }
  return { packs, left: [...left] };
}

/**
 * Every recorded line a game might play, at the address the games ask for it (kit/tts.js, the reading apps' clips.js):
 * the chosen reader, then Mom, then Dad (a line one of them didn't record is read by the next). Robot: none.
 * clips: the /api/clips answer's "clips" ({ set: { id: version } }); code: the family code, for family-only voices.
 */
export function voiceUrls(clips = {}, chosen = "f", code = "") {
  if (chosen === "robot") return [];
  const out = [];
  for (const set of [...new Set([chosen, "f", "m"])]) {
    for (const [id, v] of Object.entries(clips[set] ?? {})) {
      out.push(`/api/clip?set=${set}&id=${encodeURIComponent(id)}&v=${v}${set.startsWith("v-") && code ? `&code=${encodeURIComponent(code)}` : ""}`);
    }
  }
  return out;
}

/** When the last download was, for "Ready for your trip ✓ (last updated …)". */
export function whenLine(at, now = Date.now()) {
  if (!at) return "";
  const days = Math.floor((now - at) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  return new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ───────── never hang: a stalled download is given up on, not waited for forever ─────────
export const IDLE_MS = 60_000;      // a file that gets no bytes for this long is given up on (a big video can take as long as it likes while bytes flow)
export const WORKER_MS = 180_000;   // an app's service worker saving all its files
/** A watchdog: `poke()` on every sign of life; if `ms` pass with none, `onStall()` runs once (and `stalled` is true). `stop()` when done. */
export function idleTimer(ms, onStall, { setT = setTimeout, clearT = clearTimeout } = {}) {
  let id = null, over = false, fired = false;
  const arm = () => { id = setT(() => { id = null; over = true; fired = true; onStall(); }, ms); };
  arm();
  return {
    poke() { if (over) return; clearT(id); arm(); },
    stop() { over = true; if (id !== null) clearT(id); id = null; },
    get stalled() { return fired; },
  };
}
/** The promise, or a rejection with `message` if it hasn't settled in `ms`. */
export function withTimeout(promise, ms, message, { setT = setTimeout, clearT = clearTimeout } = {}) {
  let id;
  const late = new Promise((_, rej) => { id = setT(() => rej(new Error(message)), ms); });
  return Promise.race([promise, late]).finally(() => clearT(id));
}
