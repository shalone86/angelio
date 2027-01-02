// "Get ready for a trip": the plain logic (/js/trip.js) and the service workers' shared part (kit/sw-offline.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {
  CACHES, workers, versionOf, staleWorkers, watchRows, defaultTicks, filesFor, sizeOf, fmtBytes, rowLine, mediaUrl, mediaKey,
  voiceUrls, artUrls, storageLine, whenLine, visibleLibrary,
} from "../public/js/trip.js";
import { APP_LIST } from "../public/js/apps.js";

const lib = {
  courses: [
    { id: "advent", title: "Advent", emoji: "🕯️", seasons: ["advent"], items: ["a1", "a2", "hid"] },
    { id: "saints", title: "Saints", emoji: "😇", items: ["s1", "a1"] },
    { id: "empty", title: "Empty", items: ["hid"] },
  ],
  albums: [{ id: "songs", title: "Songs", emoji: "🎵", items: ["g1"] }],
  lessons: [
    { id: "a1", title: "Waiting for Jesus", video: "media/files/2023/a1.mp4", poster: "media/images/size/w600/a1.png" },
    { id: "a2", title: "The wreath", video: "media/files/2023/a 2.mp4", poster: "media/images/size/w600/a2.png" },
    { id: "s1", title: "St Nicholas", video: "media/files/2023/s1.mp4", poster: "media/images/size/w600/s1.png" },
    { id: "hid", title: "Hidden", hidden: true, video: "media/files/h.mp4" },
  ],
  songs: [{ id: "g1", title: "A song", video: "media/files/2024/g1.mp4", poster: "media/images/size/w600/g1.png" }],
};
const sizes = { "files/2023/a1.mp4": 30e6, "files/2023/a 2.mp4": 50e6, "files/2023/s1.mp4": 20e6, "images/size/w600/a1.png": 2e6, "images/size/w600/a2.png": 2e6, "images/size/w600/s1.png": 1e6 };

test("every live app, the Games page and the hub's pages each get their service worker", () => {
  const w = workers();
  assert.deepEqual(w.slice(0, 2).map((x) => [x.script, x.scope]), [["/sw.js", "/"], ["/games/sw.js", "/games/"]]);
  const live = APP_LIST.filter((a) => a.path);
  assert.equal(w.length, live.length + 2);
  for (const a of live) {
    const x = w.find((y) => y.id === a.path);
    assert.deepEqual([x.script, x.scope], [`/${a.path}/sw.js`, `/${a.path}/`]);
    assert.ok(fs.existsSync(new URL(`../../apps/${a.path === "faith" ? "watch" : a.path}/public/sw.js`, import.meta.url)), `${a.path} has a sw.js`);
  }
});

test("versions: read from a worker, and which changed since the last download", () => {
  assert.equal(versionOf('const VERSION = "v55-grammar";\nconst APP = "grammar";'), "v55-grammar");
  assert.equal(versionOf("nothing"), null);
  assert.deepEqual(staleWorkers({ grammar: "v54", snap: "v46", hub: "v1" }, { grammar: "v55", snap: "v46", watch: "v49" }), ["grammar"]);
  assert.deepEqual(staleWorkers(undefined, { grammar: "v55" }), []);
});

test("the checklist: a row per course and album, hidden videos left out, pictures last, this season ticked", () => {
  const rows = watchRows(lib, "2026-12-10"); // Advent
  assert.deepEqual(rows.map((r) => r.id), ["course:advent", "course:saints", "album:songs", "pictures"]);
  const advent = rows[0];
  assert.equal(advent.count, 2);
  assert.equal(advent.noun, "lessons");
  assert.ok(advent.seasonal);
  assert.ok(!advent.files.some((f) => f.includes("/h.mp4")), "hidden lesson left out");
  assert.ok(advent.files.includes("/watch/media/files/2023/a%202.mp4"), "addresses as the browser writes them");
  assert.equal(rows[2].noun, "song");
  assert.deepEqual(defaultTicks(rows), ["course:advent", "pictures"]);
  assert.deepEqual(defaultTicks(watchRows(lib, "2026-07-10")), ["pictures"], "Ordinary Time: just the pictures");
  assert.equal(visibleLibrary(lib).courses.length, 2);
});

test("sizes: shared files counted once, unknown ones flagged, lines read plainly", () => {
  const rows = watchRows(lib, "2026-12-10");
  const both = filesFor(rows, ["course:advent", "course:saints"]);
  assert.equal(both.filter((f) => f.endsWith("a1.mp4")).length, 1, "a lesson in two courses is saved once");
  assert.deepEqual(sizeOf(both, sizes), { bytes: 105e6, unknown: 0 });
  assert.deepEqual(sizeOf(filesFor(rows, ["album:songs"]), sizes), { bytes: 0, unknown: 2 });
  assert.equal(rowLine(rows[0], sizes), "Advent · 2 lessons · 84 MB");
  assert.equal(rowLine(rows[2], sizes), "Songs · 1 song");
  assert.equal(rowLine(rows[2], { "files/2024/g1.mp4": 9e6 }), "Songs · 1 song · about 9 MB");
  assert.deepEqual([fmtBytes(0), fmtBytes(300e3), fmtBytes(84.4e6), fmtBytes(1.24e9), fmtBytes(12.6e9)], ["0 MB", "300 KB", "84 MB", "1.2 GB", "13 GB"]);
  assert.equal(mediaKey(mediaUrl("media/files/2023/a 2.mp4")), "files/2023/a 2.mp4");
  assert.equal(storageLine({ usage: 312e6, quota: 4.4e9 }), "Angelio uses 312 MB on this device · about 4.1 GB free");
  assert.equal(storageLine(undefined), "");
  const now = Date.UTC(2026, 11, 1, 12);
  assert.deepEqual([whenLine(now - 3600e3, now), whenLine(now - 86400e3, now), whenLine(now - 3 * 86400e3, now)], ["today", "yesterday", "3 days ago"]);
});

test("voices and models are saved at the very addresses the games ask for", () => {
  const clips = { f: { "line-abc": 3, a: 1 }, m: { "line-abc": 2 }, "v-gran": { "line-xyz": 5 } };
  assert.deepEqual(voiceUrls(clips, "v-gran", "AB12-CD34"), [
    "/api/clip?set=v-gran&id=line-xyz&v=5&code=AB12-CD34",
    "/api/clip?set=f&id=line-abc&v=3", "/api/clip?set=f&id=a&v=1",
    "/api/clip?set=m&id=line-abc&v=2",
  ]);
  assert.deepEqual(voiceUrls(clips, "robot"), []);
  // the same shapes as kit/tts.js, the reading apps' clips.js and the games' model loaders
  const tts = fs.readFileSync(new URL("../../kit/tts.js", import.meta.url), "utf8");
  assert.ok(tts.includes("`/api/clip?set=${set}&id=${id}&v=${v}${set.startsWith(\"v-\") && code ? `&code=${encodeURIComponent(code)}` : \"\"}`"));
  const letters = fs.readFileSync(new URL("../../apps/letters/public/js/clips.js", import.meta.url), "utf8");
  assert.ok(letters.includes("`/api/clip?set=${set}&id=${encodeURIComponent(s)}&v=${v}`"));
  assert.deepEqual(artUrls({ voxels: { "priest-idle": { saved: "2026-11-30T10:00:00Z" }, ox: {} } }), [
    "/api/art/vox?slug=ox&v=", "/api/art/vox?slug=priest-idle&v=2026-11-30T10%3A00%3A00Z"]);
  const scenes = fs.readFileSync(new URL("../../apps/watch/public/js/course-scenes.js", import.meta.url), "utf8");
  assert.ok(scenes.includes("/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(entry.saved ?? \"\")}"));
});

// ───────── kit/sw-offline.js, run as a service worker would run it ─────────
function worker({ net = async () => new Response("net"), stored = {} } = {}) {
  const store = Object.fromEntries(Object.entries(stored).map(([name, files]) => [name, new Map(Object.entries(files))]));
  const open = async (name) => {
    store[name] ??= new Map();
    const m = store[name];
    const key = (r) => (typeof r === "string" ? new URL(r, "https://angelio.org").href : r.url);
    return {
      match: async (r) => m.get(key(r))?.clone(),
      put: async (r, res) => { m.set(key(r), res); },
      keys: async () => [...m.keys()].map((u) => new Request(u)),
    };
  };
  const caches = {
    open,
    keys: async () => Object.keys(store),
    match: async (r, o = {}) => {
      const u = new URL(r.url ?? r, "https://angelio.org");
      for (const m of Object.values(store)) for (const [k, v] of m) {
        const ku = new URL(k);
        if (ku.href === u.href || (o.ignoreSearch && ku.origin + ku.pathname === u.origin + u.pathname)) return v.clone();
      }
      return undefined;
    },
  };
  const self = { location: new URL("https://angelio.org/watch/sw.js") };
  vm.runInNewContext(fs.readFileSync(new URL("../../kit/sw-offline.js", import.meta.url), "utf8"), { self, caches, fetch: net, URL, Request, Response, Headers, Set });
  return { off: self.angelioOffline, store };
}
const req = (p, headers) => new Request(`https://angelio.org${p}`, { headers });
const video = () => new Response(new Uint8Array(1000).map((_, i) => i % 256), { headers: { "content-type": "video/mp4", "content-length": "1000" } });

test("a saved video plays from the device, with Range for seeking (Safari asks for bytes=0-1 first)", async () => {
  const { off } = worker({ stored: { [CACHES.media]: { "https://angelio.org/watch/media/files/a.mp4": video() } }, net: async () => { throw new Error("offline"); } });
  let r = await off.handle(req("/watch/media/files/a.mp4", { range: "bytes=0-1" }));
  assert.equal(r.status, 206);
  assert.equal(r.headers.get("content-range"), "bytes 0-1/1000");
  assert.equal(r.headers.get("content-length"), "2");
  assert.equal(r.headers.get("content-type"), "video/mp4");
  assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [0, 1]);
  r = await off.handle(req("/watch/media/files/a.mp4", { range: "bytes=990-" }));
  assert.equal(r.headers.get("content-range"), "bytes 990-999/1000");
  assert.equal((await r.arrayBuffer()).byteLength, 10);
  r = await off.handle(req("/watch/media/files/a.mp4", { range: "bytes=-100" }));
  assert.equal(r.headers.get("content-range"), "bytes 900-999/1000");
  r = await off.handle(req("/watch/media/files/a.mp4", { range: "bytes=500-99999" }));
  assert.equal(r.headers.get("content-range"), "bytes 500-999/1000");
  r = await off.handle(req("/watch/media/files/a.mp4", { range: "bytes=5000-" }));
  assert.equal(r.status, 416);
  r = await off.handle(req("/watch/media/files/a.mp4"));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("accept-ranges"), "bytes");
  assert.equal((await r.arrayBuffer()).byteLength, 1000);
});

test("what isn't saved goes to the network; the worker leaves other requests alone", async () => {
  const seen = [];
  const { off } = worker({ net: async (r) => { seen.push(r.url); return new Response("from net"); } });
  assert.equal(await (await off.handle(req("/watch/media/files/b.mp4"))).text(), "from net");
  assert.equal(off.handle(req("/grammar/js/app.js")), null);
  assert.equal(off.handle(req("/api/tts?text=hi")), null);
  assert.equal(off.handle(new Request("https://angelio.org/api/art", { method: "POST" })), null);
  assert.equal(off.handle(new Request("https://example.com/watch/media/x.mp4")), null);
  assert.deepEqual(seen, ["https://angelio.org/watch/media/files/b.mp4"]);
});

test("recorded lines come from the device first; shared data is fresh online and saved for offline", async () => {
  let online = true;
  const { off, store } = worker({
    stored: { [CACHES.voice]: { "https://angelio.org/api/clip?set=f&id=line-a&v=2": new Response("mom") } },
    net: async (r) => { if (!online) throw new Error("offline"); return new Response(`net ${new URL(r.url).pathname}`); },
  });
  assert.equal(await (await off.handle(req("/api/clip?set=f&id=line-a&v=2"))).text(), "mom");
  assert.equal(await (await off.handle(req("/api/content/reading"))).text(), "net /api/content/reading");
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(store[CACHES.data].has("https://angelio.org/api/content/reading"), "saved for later");
  online = false;
  assert.equal(await (await off.handle(req("/api/content/reading"))).text(), "net /api/content/reading");
  await assert.rejects(() => off.handle(req("/api/leadsheets")), "nothing saved: the request fails as it would have");
});

test("offline, a file is found in any cache, and an older model by its slug", async () => {
  const { off } = worker({ stored: {
    "hub-shell-v1": { "https://angelio.org/fonts/fonts.css": new Response("fonts") },
    "candles-runtime-v1": { "https://angelio.org/api/art/vox?slug=ox&v=old": new Response("old ox") },
  } });
  assert.equal(await (await off.saved(req("/fonts/fonts.css?v=2"))).text(), "fonts");
  assert.equal(await (await off.saved(req("/api/art/vox?slug=ox&v=new"))).text(), "old ox");
  assert.equal(await off.saved(req("/api/art/vox?slug=cow&v=1")), undefined);
  assert.equal(await off.saved(req("/api/clips?x=1")), undefined, "the API keeps its query");
});

test("a trip saves PreK Math's animals' voices at the addresses the app asks for", async () => {
  const { hostUrls } = await import("../public/js/trip.js"), { HOST_LINES, HOST_VERSION } = await import("../../apps/snap/public/js/host-lines.js"), { hostPieces } = await import("../../apps/snap/public/js/host-voice.js");
  const clip = new URL(hostPieces("bear", "Great job!")[0].clip), all = hostUrls(HOST_LINES, HOST_VERSION);
  assert.ok(all.includes(`/snap${clip.pathname.slice(clip.pathname.indexOf("/said/"))}${clip.search}`));
});

test("a trip saves the animals' recordings of every app that has them, and says how big they are", async () => {
  const { HOST_APPS, HOST_MB } = await import("../public/js/trip.js"), fs = await import("node:fs"), apps = new URL("../../apps/", import.meta.url);
  const have = fs.readdirSync(apps).filter((a) => fs.existsSync(new URL(`${a}/public/js/host-lines.js`, apps)));
  assert.deepEqual([...HOST_APPS].sort(), have.sort());
  let bytes = 0;
  for (const a of have) for (const who of fs.readdirSync(new URL(`${a}/public/said/`, apps))) {
    const d = new URL(`${a}/public/said/${who}/`, apps);
    if (!/\./.test(who)) for (const f of fs.readdirSync(d)) bytes += fs.statSync(new URL(f, d)).size;
  }
  const said = new URL("../public/voices/said/", import.meta.url); // and Dad's and Mom's copied voices
  for (const who of ["m", "f"]) if (fs.existsSync(new URL(who, said))) for (const f of fs.readdirSync(new URL(who, said))) bytes += fs.statSync(new URL(`${who}/${f}`, said)).size;
  assert.ok(Math.abs(bytes / 1e6 - HOST_MB) < 30, `the page says about ${HOST_MB} MB, but they are ${Math.round(bytes / 1e6)} MB`);
});

test("the hosts' recordings come in packs: every recording is in one, byte for byte, and only what's missing is saved", async () => {
  const { packPlan, hostUrls } = await import("../public/js/trip.js"), { makePacks, MOST } = await import("../../tools/host-packs.mjs"), fs = await import("node:fs"), os = await import("node:os"), path = await import("node:path");
  const app = path.resolve(new URL("../../apps/letters", import.meta.url).pathname), out = fs.mkdtempSync(path.join(os.tmpdir(), "packs-"));
  try {
    const { HOST_LINES, HOST_VERSION } = await import("../../apps/letters/public/js/host-lines.js"), want = hostUrls(HOST_LINES, HOST_VERSION, "letters");
    await makePacks(`${app}/public`, out);
    const list = JSON.parse(fs.readFileSync(`${out}/packs.json`)), all = packPlan(list, HOST_VERSION, "letters", want);
    assert.deepEqual(all.left, []);
    assert.deepEqual(all.packs.flatMap((p) => p.clips.map(([u]) => u)).sort(), [...want].sort());
    for (const p of all.packs) {
      const file = fs.readFileSync(`${out}/${p.url.split("/").pop().split("?")[0]}`);
      assert.ok(file.length === p.bytes && file.length <= MOST);
      for (const [u, a, b] of p.clips) assert.ok(file.subarray(a, b).equals(fs.readFileSync(`${app}/public/${u.slice("/letters/".length).split("?")[0]}`)), u);
    }
    assert.deepEqual(packPlan(list, HOST_VERSION, "letters", want.slice(0, 3)), { packs: [], left: want.slice(0, 3) }, "a few new ones: one by one");
    assert.deepEqual(packPlan(list, "another", "letters", want), { packs: [], left: want }, "packs of another version aren't used");
    assert.deepEqual(packPlan(null, HOST_VERSION, "letters", want).left, want);
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
