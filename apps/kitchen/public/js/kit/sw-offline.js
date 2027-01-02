// Offline for trips, shared by every service worker on angelio.org (a classic script: each sw.js loads it with
// importScripts). "Get ready for a trip" (angelio.org/trip/) saves three things every app can use, in caches no
// app's clean-up touches:
//   angelio-media   Watch & Sing videos and pictures (/watch/media/…), played back with Range support (seeking)
//   angelio-voice   the family's recorded lines (/api/clip?…)
//   angelio-data    shared data: the list of recordings, the reading lessons, his voxel models, the library…
// A worker asks handle(request) first: it answers those requests (or returns null). When the network fails,
// saved(request) looks for the file in every cache on the site, so an app finds the hub's fonts, the hub finds
// an app's icon, and so on. Change this file in kit/ and run `npm run kit-sync`.
(() => {
  const MEDIA = "angelio-media", VOICE = "angelio-voice", DATA = "angelio-data";
  // Shared data, newest when online, the saved copy offline. (Their query matters: kept, not ignored.)
  const DATA_PATHS = new Set(["/api/clips", "/api/content/reading", "/api/art", "/api/art/vox", "/api/candles/layout", "/api/diorama/scenes", "/api/leadsheets"]);

  /** A part of a saved file for a Range request ("bytes=0-1", "bytes=100-", "bytes=-500"), or the whole of it. */
  async function ranged(res, range) {
    const type = res.headers.get("content-type") || "application/octet-stream";
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(range ?? "").trim());
    if (!m || (m[1] === "" && m[2] === "")) {
      const h = new Headers(res.headers);
      h.set("accept-ranges", "bytes");
      return new Response(res.body, { status: 200, headers: h });
    }
    const blob = await res.blob(), size = blob.size;
    let start, end;
    if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; } // the last n bytes
    else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    return new Response(blob.slice(start, end + 1, type), {
      status: 206,
      headers: { "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1), "accept-ranges": "bytes" },
    });
  }

  /** The file, from any cache on the site: the exact address first, then (not for the API) without its ?query. */
  async function saved(req) {
    const hit = await savedAt(req), twin = hit ? null : otherAddress(req.url);
    return hit ?? (twin ? savedAt(new Request(twin)) : undefined);
  }
  /** The Faith app answers at /faith/ and at /watch/, its old address: what was saved at one is good at the other. */
  function otherAddress(href) {
    const u = new URL(href), m = /^\/(faith|watch)(\/.*)$/.exec(u.pathname);
    return m ? `${u.origin}/${m[1] === "faith" ? "watch" : "faith"}${m[2]}${u.search}` : null;
  }
  async function savedAt(req) {
    const exact = await caches.match(req);
    if (exact) return exact;
    const u = new URL(req.url);
    if (!u.pathname.includes("/api/")) return caches.match(req, { ignoreSearch: true });
    // a model saved under an older version (?slug=x&v=old): the last copy of that slug
    const slug = u.searchParams.get("slug");
    if (!slug) return undefined;
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      const key = (await c.keys()).find((k) => { const ku = new URL(k.url); return ku.pathname === u.pathname && ku.searchParams.get("slug") === slug; });
      if (key) return c.match(key);
    }
    return undefined;
  }

  async function media(req) {
    const hit = await (await caches.open(MEDIA)).match(req.url.replace("/faith/media/", "/watch/media/"));   // (videos are saved under /watch/, whichever address asks)
    if (hit) return ranged(hit, req.headers.get("range"));
    return fetch(req); // not downloaded: straight from the server, as before
  }
  async function cacheFirst(req, name) {
    const hit = await (await caches.open(name)).match(req.url);
    return hit ?? fetch(req);
  }
  async function networkFirst(req, name) {
    try {
      const res = await fetch(req);
      if (res.ok) (await caches.open(name)).put(req.url, res.clone()).catch(() => {});
      return res;
    } catch (e) {
      const hit = await saved(req);
      if (hit) return hit;
      throw e;
    }
  }

  /** A Response (promise) for what a trip saves, or null for everything else. */
  function handle(req) {
    if (req.method !== "GET") return null;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return null;
    if (/^\/(faith|watch)\/media\//.test(url.pathname)) return media(req);
    if (url.pathname === "/api/clip") return cacheFirst(req, VOICE);
    if (DATA_PATHS.has(url.pathname)) return networkFirst(req, DATA);
    return null;
  }

  self.angelioOffline = { MEDIA, VOICE, DATA, DATA_PATHS, ranged, saved, handle };
})();
