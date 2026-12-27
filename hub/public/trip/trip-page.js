// Get ready for a trip (angelio.org/trip/): one button saves every app and game, the shared data, the recorded
// voices and the ticked Watch & Sing videos on this device. The plain logic is in /js/trip.js (tested); each app's
// service worker saves its own files when it's installed here, and kit/sw-offline.js plays the saved videos back.
import {
  CACHES, SAVE_KEY, workers, versionOf, staleWorkers, watchRows, defaultTicks, filesFor, sizeOf, fmtBytes, rowLine,
  storageLine, DATA_URLS, artUrls, voiceUrls, hostUrls, HOST_APPS, HOST_CACHE, packPlan, HOST_MB, whenLine, mediaKey, IDLE_MS, WORKER_MS, idleTimer, withTimeout,
} from "/js/trip.js";

const $ = (s) => document.querySelector(s);
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const readSaved = () => { try { return JSON.parse(get(SAVE_KEY) ?? "null"); } catch { return null; } };
const write = (rec) => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(rec)); } catch { /* storage blocked */ } };

const canSave = "serviceWorker" in navigator && "caches" in window && window.isSecureContext;
const WORKERS = workers();
let saved = readSaved();
let rows = [], sizes = {}, ticked = new Set(), have = new Set(), current = {}, busy = false;

// ───────── what's on the device now ─────────
async function mediaHave() {
  try { return new Set((await (await caches.open(CACHES.media)).keys()).map((r) => new URL(r.url).pathname)); } catch { return new Set(); }
}
async function versions() {
  const out = {};
  await Promise.all(WORKERS.map(async (w) => {
    try { out[w.id] = versionOf(await (await fetch(w.script, { cache: "no-store" })).text()); } catch { /* offline */ }
  }));
  return out;
}
async function installedWorkers() {
  const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
  const scopes = new Set(regs.filter((r) => r.active).map((r) => new URL(r.scope).pathname));
  return WORKERS.filter((w) => scopes.has(w.scope)).map((w) => w.id);
}

// ───────── the checklist ─────────
function drawRows() {
  const box = $("#videos");
  if (!rows.length) { box.innerHTML = `<li class="muted">${navigator.onLine ? "Couldn't load the videos. Try again in a minute." : "Connect to the internet to see the videos."}</li>`; return; }
  box.innerHTML = rows.map((r) => {
    const got = r.files.every((f) => have.has(f));
    const badge = got ? (ticked.has(r.id) ? "✓ Saved" : "Will be removed") : "";
    return `<li><label class="pick" data-row="${esc(r.id)}">
      <input type="checkbox" ${ticked.has(r.id) ? "checked" : ""} ${busy ? "disabled" : ""} aria-label="${esc(rowLine(r, sizes))}">
      <span class="em" aria-hidden="true">${esc(r.emoji)}</span>
      <span class="what"><b>${esc(r.title)}${r.seasonal ? `<span class="season-tag">This season</span>` : ""}</b><small>${esc(rowLine(r, sizes).split(" · ").slice(1).join(" · "))}${r.note ? `, ${esc(r.note)}` : ""}</small></span>
      <span class="got">${badge}</span>
      <span class="mini" aria-hidden="true"><i></i></span></label></li>`;
  }).join("");
  box.querySelectorAll("input").forEach((i) => i.onchange = () => {
    const id = i.closest("[data-row]").dataset.row;
    if (i.checked) ticked.add(id); else ticked.delete(id);
    drawRows();
    drawState();
  });
}

function drawTotals() {
  const files = filesFor(rows, [...ticked]);
  const { bytes, unknown } = sizeOf(files, sizes);
  const vids = files.length ? `the videos you ticked (${unknown ? "about " : ""}${fmtBytes(bytes)})` : "no videos (tick some above)";
  $("#sizes").textContent = `Every app and game (about 45 MB), the recorded voices (about ${HOST_MB} MB) and ${vids}.`;
}

function drawState() {
  drawTotals();
  const st = $("#state"), go = $("#go");
  const files = filesFor(rows, [...ticked]);
  const missing = files.filter((f) => !have.has(f)).length;
  const extra = [...have].filter((f) => !files.includes(f)).length;
  const stale = staleWorkers(saved?.apps, current);
  const notInstalled = saved ? WORKERS.filter((w) => !saved.installed?.includes(w.id)).length : WORKERS.length;
  const ready = saved && !missing && !stale.length && !notInstalled;
  go.disabled = busy || !canSave || !navigator.onLine;
  if (!canSave) { st.className = "state"; st.textContent = "This browser can't save Angelio for offline use. Try Safari, Chrome or Edge."; return; }
  if (busy) return;
  go.textContent = saved ? "⬇️ Update downloads" : "⬇️ Download all the learning apps";
  if (!navigator.onLine) {
    st.className = saved ? "state ready" : "state";
    st.textContent = saved ? `You're offline. Saved ${whenLine(saved.at)}: everything here works.` : "You're offline. Connect to the internet to download.";
    return;
  }
  if (ready && !extra) { st.className = "state ready"; st.textContent = `Ready for your trip ✓ (last updated ${whenLine(saved.at)})`; go.textContent = "⬇️ Download again"; return; }
  if (!saved) { st.className = "state"; st.textContent = "Nothing is saved on this device yet."; return; }
  st.className = "state update";
  const why = [stale.length || notInstalled ? "new versions of the apps" : "", missing ? `${missing} new video file${missing === 1 ? "" : "s"}` : "", extra ? "videos to remove" : ""].filter(Boolean);
  st.textContent = `Updates ready: ${why.join(", ")}. Tap Update downloads.`;
}

async function drawStorage() {
  try {
    const est = await navigator.storage?.estimate?.();
    const persisted = await navigator.storage?.persisted?.();
    $("#storage").textContent = [storageLine(est), persisted ? "Kept safe: the browser won't clear it to make room." : ""].filter(Boolean).join(". ");
  } catch { /* not supported */ }
}

// ───────── downloading ─────────
const bar = $("#bar"), barFill = $("#bar i"), progress = $("#progress");
function setProgress(frac, text) {
  bar.hidden = false;
  barFill.style.width = `${Math.round(Math.min(1, Math.max(0, frac)) * 100)}%`;
  if (text) progress.textContent = text;
}

const installWorker = (w) => withTimeout(installWorkerNow(w), WORKER_MS, `${w.name} couldn't save`);
async function installWorkerNow(w) {
  const reg = await navigator.serviceWorker.register(w.script, { scope: w.scope });
  if (!reg.installing && !reg.waiting) { try { await reg.update(); } catch { /* keep the one we have */ } }
  const sw = reg.installing || reg.waiting;
  if (sw) {
    await new Promise((res, rej) => {
      const check = () => { if (sw.state === "activated") res(); else if (sw.state === "redundant") rej(new Error(`${w.name} couldn't save`)); };
      sw.addEventListener("statechange", check);
      check();
    });
  } else if (!reg.active) throw new Error(`${w.name} couldn't save`);
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) await fn(items[i++]); }));
}

/** Save one file in a cache as it downloads, counting its bytes. */
async function saveFile(cache, url, onBytes, init) {
  // Given up on (and counted as not saved) when no bytes arrive for a minute; a big video may take as long as bytes keep coming.
  const ctl = new AbortController(), dog = idleTimer(IDLE_MS, () => ctl.abort());
  try {
    const res = await fetch(url, { cache: "no-store", ...init, signal: ctl.signal });
    if (!res.ok) throw new Error(`${res.status}`);
    const headers = new Headers();
    for (const h of ["content-type", "content-length"]) if (res.headers.get(h)) headers.set(h, res.headers.get(h));
    let body = res.body;
    if (body && typeof TransformStream !== "undefined") {
      body = body.pipeThrough(new TransformStream({ transform(chunk, c) { dog.poke(); onBytes?.(chunk.byteLength); c.enqueue(chunk); } }));
    } else dog.stop(); // can't see the bytes arrive: no watchdog for the body
    await cache.put(url, new Response(body, { status: 200, headers }));
  } catch (e) {
    if (dog.stalled) throw new Error("stalled");
    throw e;
  } finally { dog.stop(); }
}

/** Save the recordings of one pack, each at its own address. Every one that couldn't be saved is given back. */
async function savePack(cache, { url, bytes, clips }, onSaved) {
  const ctl = new AbortController(), dog = idleTimer(IDLE_MS, () => ctl.abort()), left = new Set(clips.map(([u]) => u));
  try {
    const res = await fetch(url, { cache: "no-store", signal: ctl.signal });
    if (!res.ok || !res.body) return [...left];
    const all = new Uint8Array(bytes), reader = res.body.getReader();
    let at = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      dog.poke();
      if (at + value.length > bytes) return [...left]; // not the pack the list tells of
      all.set(value, at); at += value.length;
    }
    dog.stop();
    if (at !== bytes) return [...left];
    await pool(clips, 12, async ([u, from, to]) => {
      try {
        await cache.put(u, new Response(all.slice(from, to), { status: 200, headers: { "content-type": "audio/mp4", "content-length": String(to - from) } }));
        left.delete(u); onSaved();
      } catch { /* given back below */ }
    });
  } catch { /* the ones left are saved one by one */ } finally { dog.stop(); }
  return [...left];
}

async function download() {
  busy = true;
  try { await downloadNow(); }
  catch { progress.textContent = "Something stopped the download. Tap Update downloads to try again."; }
  finally { busy = false; drawRows(); drawState(); } // the button always comes back
}

async function downloadNow() {
  $("#go").disabled = true;
  $("#go").textContent = "Downloading… keep this page open";
  $("#state").className = "state";
  $("#state").textContent = "Downloading…";
  drawRows();
  const errors = [];
  try { await navigator.storage?.persist?.(); } catch { /* the browser decides */ }
  const files = filesFor(rows, [...ticked]);
  const want = files.filter((f) => !have.has(f));
  const total = sizeOf(want, sizes).bytes || want.length;
  const weights = want.length ? [0.1, 0.4, 0.5] : [0.2, 0.8, 0];
  let doneBytes = 0;

  // 1. every app, the Games page and the hub's pages
  const apps = $("#apps");
  apps.innerHTML = WORKERS.map((w) => `<li data-w="${esc(w.id)}">${esc(w.emoji)} ${esc(w.name)}</li>`).join("");
  let n = 0;
  const installed = [];
  await pool(WORKERS, 3, async (w) => {
    try { await installWorker(w); installed.push(w.id); apps.querySelector(`[data-w="${w.id}"]`).className = "done"; }
    catch (e) { errors.push(e.message); apps.querySelector(`[data-w="${w.id}"]`).className = "fail"; }
    setProgress((++n / WORKERS.length) * weights[0], `Saving the apps: ${n} of ${WORKERS.length}`);
  });
  current = await versions();

  // 2. shared data and the recorded voices
  try {
    const code = get("angelio:code") ?? "";
    const data = await caches.open(CACHES.data), voice = await caches.open(CACHES.voice);
    let clips = null, art = null;
    for (const u of DATA_URLS) {
      const ctl = new AbortController(), dog = idleTimer(IDLE_MS, () => ctl.abort());
      try {
        const res = await fetch(u, { cache: "no-store", signal: ctl.signal, ...(u === "/api/clips" && code ? { headers: { "x-angelio-code": code } } : {}) });
        if (!res.ok) continue;
        if (u === "/api/clips") clips = await res.clone().json().catch(() => null);
        if (u === "/api/art") art = await res.clone().json().catch(() => null);
        await data.put(u, res);
      } catch { /* that one stays online-only */ } finally { dog.stop(); }
    }
    try { // the songs from the Song Maker: where the Songbook and Watch & Sing look for them offline
      const own = await withTimeout((async () => (await fetch("/api/songs", { cache: "no-store" })).json())(), IDLE_MS);
      if (own?.songs) { localStorage.setItem("belltower:songs", JSON.stringify(own.songs)); localStorage.setItem("watch:song-cards", JSON.stringify(own.cards)); }
    } catch { /* those stay online-only */ }
    try { await data.put("/watch/data/sizes.json", new Response(JSON.stringify(sizes), { headers: { "content-type": "application/json" } })); } catch { /* fine */ }
    const saved = async (c) => { try { return (await c.keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search); } catch { return []; } };
    const inVoice = await saved(voice), haveVoice = new Set(inVoice);
    const hosts = [], packs = [];
    for (const a of [...HOST_APPS, "voices"]) { // the learning apps' animals, and Dad's and Mom's copied voices: what's new is saved, what no lesson plays any more goes
      const h = await import(`/${a}/js/host-lines.js`).catch(() => null);
      if (!h) continue; // couldn't be read: it keeps what it has
      const c = await caches.open(HOST_CACHE + a), want = hostUrls(h.HOST_LINES, h.HOST_VERSION, a), wanted = new Set(want), got = new Set(await saved(c));
      for (const u of inVoice.filter((u) => u.startsWith(`/${a}/said/`))) { // from an older trip, when they were all kept together
        try { if (wanted.has(u) && !got.has(u)) { await c.put(u, await voice.match(u)); got.add(u); } await voice.delete(u); } catch { /* it's downloaded again */ }
      }
      for (const u of got) if (!wanted.has(u)) await c.delete(u);
      const missing = want.filter((u) => !got.has(u));
      const list = missing.length > 30 ? await fetch(`/${a}/said/packs.json`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
      const plan = packPlan(list, h.HOST_VERSION, a, missing);
      packs.push(...plan.packs.map((x) => [c, x])); hosts.push(...plan.left.map((u) => [c, u]));
    }
    const voices = voiceUrls(clips?.clips, get("angelio:voice") || "f", code).filter((u) => !haveVoice.has(u));
    const models = artUrls(art);
    const small = [...models.map((u) => [data, u]), ...voices.map((u) => [voice, u]), ...hosts];
    const count = small.length + packs.reduce((s, [, x]) => s + x.clips.length, 0);
    let m = 0;
    const saved1 = () => { if (++m % 10 === 0 || m === count) setProgress(weights[0] + (m / count) * weights[1], `Saving voices and models: ${m} of ${count}`); };
    await pool(packs, 3, async ([c, x]) => { for (const u of await savePack(c, x, saved1)) small.push([c, u]); });
    await pool(small, 6, async ([c, u]) => {
      try { await saveFile(c, u); } catch { /* one missing line or model is read or drawn another way */ }
      saved1();
    });
  } catch (e) { errors.push("voices"); }

  // 3. the ticked videos (and their pictures); unticked ones are removed
  const media = await caches.open(CACHES.media);
  for (const f of [...have].filter((f) => !files.includes(f))) { await media.delete(f); have.delete(f); }
  const fill = () => {
    for (const r of rows) {
      const el = document.querySelector(`[data-row="${CSS.escape(r.id)}"] .mini i`);
      if (!el) continue;
      const all = sizeOf(r.files, sizes).bytes || r.files.length, got = sizeOf(r.files.filter((f) => have.has(f)), sizes).bytes || r.files.filter((f) => have.has(f)).length;
      el.style.width = `${Math.round((got / all) * 100)}%`;
    }
  };
  let frame = 0;
  const tick = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      setProgress(weights[0] + weights[1] + (doneBytes / total) * weights[2], `Saving videos: ${fmtBytes(doneBytes)} of ${fmtBytes(sizeOf(want, sizes).bytes)}`);
      fill();
    });
  };
  let full = false;
  await pool(want, 2, async (f) => {
    if (full) return;
    const known = sizes[mediaKey(f)];
    let got = 0;
    try {
      await saveFile(media, f, (b) => { got += b; doneBytes += known ? b : 0; tick(); });
      if (!known) doneBytes += 1;
      have.add(f);
      tick();
    } catch (e) {
      doneBytes -= known ? got : 0;
      if (e?.name === "QuotaExceededError") full = true;
      else errors.push(f);
    }
  });

  // done
  saved = { at: Date.now(), apps: current, installed, ticked: [...ticked], voice: get("angelio:voice") || "f" };
  write(saved);
  busy = false;
  setProgress(1);
  progress.textContent = full ? "This device is out of space. Untick some videos and tap Update downloads."
    : errors.length ? `Saved, but ${errors.length} thing${errors.length === 1 ? "" : "s"} didn't download. Tap Update downloads to try again.` : "All saved.";
  $("#remove").hidden = false;
  drawRows();
  fill();
  drawState();
  drawStorage();
}

async function removeAll() {
  if (!confirm("Remove the saved videos, voices and the home pages from this device? The apps still work online.")) return;
  for (const c of Object.values(CACHES)) await caches.delete(c).catch(() => {});
  for (const k of await caches.keys()) if (k.startsWith("hub-shell-") || k.startsWith(HOST_CACHE)) await caches.delete(k);
  const hub = await navigator.serviceWorker.getRegistration("/").catch(() => null);
  if (hub && new URL(hub.scope).pathname === "/") await hub.unregister().catch(() => {});
  try { localStorage.removeItem(SAVE_KEY); } catch { /* fine */ }
  saved = null;
  have = new Set();
  $("#remove").hidden = true;
  $("#apps").innerHTML = "";
  bar.hidden = true;
  progress.textContent = "Removed.";
  drawRows();
  drawState();
  drawStorage();
}

// ───────── start ─────────
async function start() {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  $("#ios").hidden = !(ios && !standalone);
  $("#go").onclick = () => { if (!busy) download(); };
  $("#remove").onclick = removeAll;
  $("#remove").hidden = !saved;
  addEventListener("online", drawState);
  addEventListener("offline", drawState);
  if (!canSave) { drawState(); return; }
  const [lib, sz] = await Promise.all([
    fetch("/watch/data/library.json").then((r) => r.json()).catch(() => null),
    fetch("/watch/data/sizes.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  sizes = sz ?? {};
  rows = lib ? watchRows(lib) : [];
  ticked = new Set((saved?.ticked ?? defaultTicks(rows)).filter((id) => rows.some((r) => r.id === id)));
  have = await mediaHave();
  if (saved) saved.installed = (await installedWorkers()).filter((id) => saved.installed?.includes(id) ?? true);
  drawRows();
  drawState();
  drawStorage();
  if (navigator.onLine) { current = await versions(); drawState(); }
}
start();
