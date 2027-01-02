// An offline run without a browser: every real service worker (each app, the Games page, the hub) is loaded into a
// pretend worker scope, installed from the files on disk, and then, with the network off, asked for every file its
// pages use, the way the browser asks the page's own worker. Plus a downloaded video played with Range requests.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { discover, HUB_PAGES } from "../../tools/offline-assets.mjs";

process.chdir(new URL("../..", import.meta.url).pathname);
const SITE = "https://angelio.org";
const APPS = fs.readdirSync("apps");

// ───────── the site, served from disk (as the hub's worker routes it) ─────────
function fileFor(pathname) {
  pathname = pathname.replace(/^\/faith\//, "/watch/"); // the Faith app, at its new address and its old one
  const app = /^\/([^/]+)\//.exec(pathname)?.[1];
  let f = app && APPS.includes(app) ? `apps/${app}/public/${pathname.slice(app.length + 2)}` : `hub/public${pathname}`;
  if (f.endsWith("/")) f += "index.html";
  if (!fs.existsSync(f) && fs.existsSync(`${f}.html`)) f += ".html";
  return fs.existsSync(f) && fs.statSync(f).isFile() ? f : null;
}
let online = true;
const served = [];
async function net(req) {
  if (!online) throw new TypeError("Failed to fetch");
  const u = new URL(req.url ?? req, SITE);
  served.push(u.pathname);
  const f = fileFor(decodeURIComponent(u.pathname));
  return f ? new Response(fs.readFileSync(f), { status: 200 }) : new Response("not found", { status: 404 });
}

// ───────── one shared CacheStorage for the site ─────────
const store = new Map(); // name → Map(url → Response)
const keyOf = (r) => new URL(r.url ?? r, SITE).href;
function cacheObj(m) {
  return {
    match: async (r, o = {}) => {
      const u = new URL(keyOf(r));
      for (const [k, v] of m) { const ku = new URL(k); if (k === u.href || (o.ignoreSearch && ku.pathname === u.pathname)) return v.clone(); }
      return undefined;
    },
    put: async (r, res) => { m.set(keyOf(r), res); },
    keys: async () => [...m.keys()].map((u) => ({ url: u })),
    delete: async (r) => m.delete(keyOf(r)),
    addAll: async function (list) { for (const p of list) { const res = await net({ url: new URL(p, this.base).href }); if (!res.ok) throw new TypeError(`addAll: ${p} ${res.status}`); m.set(new URL(p, this.base).href, res); } },
  };
}
const caches = {
  open: async (name) => { if (!store.has(name)) store.set(name, new Map()); return cacheObj(store.get(name)); },
  keys: async () => [...store.keys()],
  delete: async (name) => store.delete(name),
  match: async (r, o) => { for (const m of store.values()) { const hit = await cacheObj(m).match(r, o); if (hit) return hit; } return undefined; },
};

// ───────── a pretend service worker scope ─────────
function load(script) {
  const url = new URL(script, SITE);
  const listeners = {};
  const ctx = vm.createContext({
    URL, Request, Response, Headers, Set, Map, Promise, console, Blob, TypeError,
    location: url, fetch: (r) => net(r), caches: { ...caches, open: async (n) => Object.assign(await caches.open(n), { base: url.href }) },
    addEventListener: (t, fn) => { listeners[t] = fn; },
    skipWaiting: async () => {}, clients: { claim: async () => {} },
  });
  ctx.self = ctx;
  ctx.importScripts = (p) => vm.runInContext(fs.readFileSync(fileFor(new URL(p, url).pathname), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(fileFor(url.pathname), "utf8"), ctx);
  return {
    scope: url.pathname.replace(/sw\.js$/, ""),
    async install() { let p; listeners.install({ waitUntil: (x) => { p = x; } }); await p; let q; listeners.activate({ waitUntil: (x) => { q = x; } }); await q; },
    async fetch(path, { mode = "no-cors", headers = {} } = {}) {
      let out = null;
      const request = { url: new URL(path, SITE).href, method: "GET", mode, headers: new Headers(headers) };
      listeners.fetch({ request, respondWith: (p) => { out = p; } });
      return out ? out : net(request); // not answered: the browser goes to the network itself
    },
  };
}

const workers = { hub: load("/sw.js"), games: load("/games/sw.js") };
for (const a of APPS) workers[a] = load(`/${a}/sw.js`);
workers.faith = load("/faith/sw.js");

test("every worker installs: each file it saves is on the site", async () => {
  for (const [id, w] of Object.entries(workers)) await assert.doesNotReject(w.install(), `${id} installs`);
});

async function offlineCheck(w, files) {
  online = false;
  const failed = [];
  try {
    for (const p of files) {
      try { const r = await w.fetch(p); if (!r?.ok) failed.push(`${p} (${r?.status})`); } catch { failed.push(p); }
    }
  } finally { online = true; }
  return failed;
}

test("offline, every app opens and gets every file its pages (and its Today's Lesson) ask for", async () => {
  for (const a of APPS) {
    const root = `apps/${a}/public`;
    const { files } = discover({ root, base: `/${a}/`, entries: ["./", ...(fs.existsSync(`${root}/js/today.js`) ? ["js/today.js"] : [])] });
    assert.deepEqual(await offlineCheck(workers[a], files), [], `${a} offline`);
    online = false;
    try {
      const page = await workers[a].fetch(`/${a}/?kid=1`, { mode: "navigate" });
      assert.match(await page.text(), /<html/i, `${a}'s page opens offline`);
    } finally { online = true; }
  }
});

test("offline, the hub's pages (home, Today's Lesson, Who's playing, Sticker World, the trip page) open with all their files", async () => {
  const { files } = discover({ root: "hub/public", base: "/", entries: HUB_PAGES });
  assert.ok(files.includes("/letters/js/kit/tts.js") && files.includes("/watch/icon.svg"), "the home page also uses app files");
  assert.deepEqual(await offlineCheck(workers.hub, files), [], "hub offline");
  // Today's Lesson loads each app's js/today.js from the hub page, through the hub's worker
  const today = APPS.filter((a) => fs.existsSync(`apps/${a}/public/js/today.js`)).map((a) => `/${a}/js/today.js`);
  assert.deepEqual(await offlineCheck(workers.hub, [...today, "/watch/data/library.json"]), []);
});

test("offline, the Games page opens with its files", async () => {
  const { files } = discover({ root: "hub/public/games", base: "/games/", entries: ["/games/", "/games/diorama/"] });
  assert.deepEqual(await offlineCheck(workers.games, files), []);
});

test("a downloaded video plays offline in Watch & Sing, seeking included; one not downloaded doesn't", async () => {
  const media = await caches.open("angelio-media");
  const bytes = new Uint8Array(5000).map((_, i) => i % 251);
  await media.put("/watch/media/files/2023/07/a.mp4", new Response(bytes, { headers: { "content-type": "video/mp4", "content-length": "5000" } }));
  online = false;
  try {
    let r = await workers.watch.fetch("/watch/media/files/2023/07/a.mp4", { headers: { range: "bytes=0-1" } });
    assert.equal(r.status, 206);
    assert.equal(r.headers.get("content-range"), "bytes 0-1/5000");
    r = await workers.watch.fetch("/watch/media/files/2023/07/a.mp4", { headers: { range: "bytes=4096-" } });
    assert.deepEqual([r.status, r.headers.get("content-range"), (await r.arrayBuffer()).byteLength], [206, "bytes 4096-4999/5000", 904]);
    r = await workers.hub.fetch("/watch/media/files/2023/07/a.mp4"); // the home page's tiles go through the hub's worker
    assert.equal(r.status, 200);
    await assert.rejects(() => workers.watch.fetch("/watch/media/files/2023/07/not-saved.mp4"));
  } finally { online = true; }
});

test("offline, recorded lines and his models come from what the trip saved", async () => {
  await (await caches.open("angelio-voice")).put("/api/clip?set=f&id=line-abc&v=3", new Response("mom's voice"));
  await (await caches.open("angelio-data")).put("/api/art/vox?slug=ox&v=1", new Response("ox"));
  await (await caches.open("angelio-data")).put("/api/art", new Response('{"voxels":{}}'));
  await (await caches.open("angelio-hosts-read")).put("/read/said/turtle/line-trip.m4a?v=1", new Response("the turtle"));
  online = false;
  try {
    assert.equal(await (await workers.read.fetch("/read/said/turtle/line-trip.m4a?v=1")).text(), "the turtle");
    assert.equal(await (await workers.letters.fetch("/api/clip?set=f&id=line-abc&v=3")).text(), "mom's voice");
    assert.equal(await (await workers.candles.fetch("/api/art/vox?slug=ox&v=1")).text(), "ox");
    assert.equal(await (await workers.candles.fetch("/api/art/vox?slug=ox&v=2")).text(), "ox", "an older save of the same model");
    assert.equal(await (await workers.games.fetch("/api/art")).text(), '{"voxels":{}}');
  } finally { online = true; }
});

test("online, the workers still go to the network first (updates show right away)", async () => {
  served.length = 0;
  await workers.grammar.fetch("/grammar/js/app.js");
  await workers.hub.fetch("/today/");
  assert.deepEqual(served, ["/grammar/js/app.js", "/today/"]);
  const studio = await workers.hub.fetch("/studio/");
  assert.ok(studio, "the Studio isn't the hub worker's: straight to the network");
});
