// The Angelio Studio's server side (the page is public/studio/). Everything here is behind the admin key
// (worker/index.js checks it before calling studioApi).
//
// Watch & Sing's library lives in R2 (bucket watch-media, binding WATCH_MEDIA) at content/watch/library.json;
// the watch Worker serves it as /watch/data/library.json, so a save is live at once. Before each save the old
// library is kept in content/watch/history/, for undo. Uploads (videos, pictures, MP3s, PDFs) go to studio/YYYY/MM/
// and are served at /watch/media/<key>. With a GITHUB_TOKEN secret, the library is also copied into the repo
// (apps/watch/public/data/library.json) every night and on "Back up now".

import { validateLibrary, prepareForSave } from "../public/js/watch-content.js";
import { imagesApi } from "./images.js";
import { validateReading } from "../public/js/reading-content.js";
import { validateFluency } from "../public/js/fluency-content.js";
import * as phonics from "../../apps/letters/public/js/phonics.js";
import { cleanSongs, validateSongs } from "../public/js/song-maker.js";
import { checkDrawing, artSlug, emptyArt } from "../public/js/art-content.js";
import { cleanScene } from "../public/games/diorama/catalog.js";
import { readVox, MAX_VOX_BYTES } from "../public/js/vox.js";

const TYPES = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/wav": "wav", "application/pdf": "pdf", "application/json": "json" }; // json: a 3D lesson's click-along (Watch & Sing)
const REPO = "shalone86/angelio";

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// What the Studio edits. Each: where it lives in R2, its history, how it's checked, and the app's own copy before
// the first save. The library/lessons are sent and saved whole (they're small: 160 KB and 60 KB).
const DOCS = {
  watch: { live: "content/watch/library.json", history: "content/watch/history/", backup: "apps/watch/public/data/library.json",
    check: (d) => validateLibrary(d), prepare: prepareForSave,
    builtIn: async (env) => { const r = env.WATCH ? await env.WATCH.fetch("https://watch/data/library.json") : null; if (!r?.ok) throw new Error("Couldn't read the library."); return r.json(); } },
  // Letter Lane and Read Aloud's phonics lessons (phonics.js PATTERNS); both apps load them (/api/content/reading).
  reading: { live: "content/reading/lessons.json", history: "content/reading/history/", backup: "backup/reading-lessons.json",
    check: (d) => validateReading(d, phonics), prepare: (d) => ({ patterns: d.patterns, saved: new Date().toISOString().slice(0, 10) }),
    builtIn: async () => ({ patterns: structuredClone(phonics.PATTERNS) }) },
  // Read Together's passages (angelio.org/read-together/): by level, plus the words and hearts added in the Studio. Before the first save, the repo copy.
  fluency: { live: "content/reading/fluency.json", history: "content/reading/fluency-history/", backup: "backup/fluency.json",
    check: (d) => validateFluency(d, phonics), prepare: (d) => ({ passages: d.passages, words: d.words ?? {}, hearts: d.hearts ?? {}, saved: new Date().toISOString().slice(0, 10) }),
    builtIn: async (env) => { const r = env.ASSETS ? await env.ASSETS.fetch("https://angelio.org/data/fluency.json") : null; if (!r?.ok) throw new Error("Couldn't read the readings."); return r.json(); } },
  // The songs he writes in the Song Maker (/studio/songs/), drafts too. The ones on the site are public at /api/songs.
  songs: { live: "content/songs/songs.json", history: "content/songs/history/", backup: "backup/songs.json",
    check: validateSongs, prepare: (d) => ({ ...cleanSongs(d), saved: new Date().toISOString().slice(0, 10) }),
    builtIn: async () => ({ songs: [], splits: {} }) },
};
export const SONGS_LIVE = DOCS.songs.live;
export const LIVE = DOCS.watch.live;
export const READING_LIVE = DOCS.reading.live;
export const FLUENCY_LIVE = DOCS.fluency.live;

// His drawings (the Studio's Drawings page): one small document with every drawing, his favorites and his checklist
// ticks. Each save keeps the drawing's old version in content/art/history/<slug>/; a deleted one goes to content/art/trash/.
// Anyone can read them (GET /api/art): Claude and the games load them from there.
export const ART_LIVE = "content/art/drawings.json";

// Candle Rack's placements: for each church, spots by name, each only {x, y, z, turn} numbers in range (anything else is
// dropped, so a bad save can never break the game; the game lays these over its own, apps/candles/public/js/church.js).
export const CANDLES_LAYOUT = "content/candles/layout.json";
export const DIORAMA_SCENES = "content/diorama/scenes.json";
export function cleanDioramaScenes(list) {
  const out = [], seen = new Set();
  for (const raw of Array.isArray(list) ? list : []) {
    const clean = cleanScene(raw);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return out;
}
const CANDLE_SPOTS = ["priestHome", "serverHome", "big", "lamp", "priestStart", "endPriest", "endCross", "endCandleL", "endCandleR"];
const RANGE = { x: [-24, 24], y: [0, 22], z: [-16, 16], turn: [-7, 7] };
export function cleanLayout(layout) {
  const out = {};
  for (const rite of ["roman", "byzantine"]) {
    const src = layout?.[rite];
    if (!src || typeof src !== "object") continue;
    for (const name of CANDLE_SPOTS) {
      const v = src[name];
      if (!v || typeof v !== "object") continue;
      const spot = {};
      for (const [f, [lo, hi]] of Object.entries(RANGE)) {
        const n = Number(v[f]);
        if (v[f] !== undefined && v[f] !== null && Number.isFinite(n)) spot[f] = Math.round(Math.max(lo, Math.min(hi, n)) * 100) / 100;
      }
      if (Object.keys(spot).length) (out[rite] ??= {})[name] = spot;
    }
  }
  return out;
}
// Hymns sung by a real voice (the Studio's Hymns page, /studio/hymns/): one WAV per hymn and language, and a list of
// them that everyone may read (/api/hymns/sung). Bell Tower's Songbook plays them (apps/belltower/public/js/sung.js).
export const HYMNS_SUNG = "content/hymns/sung.json";
export const hymnAudioKey = (id, lang) => `content/hymns/audio/${id}-${lang}.wav`;
export const hymnId = (s) => (/^[a-z0-9][a-z0-9-]{0,59}$/.test(String(s ?? "")) ? String(s) : "");
export const hymnLang = (s) => (/^[a-z]{2,3}$/.test(String(s ?? "")) ? String(s) : "");
export const MAX_HYMN_BYTES = 30 * 1024 * 1024;
/** The lead: seconds of the recording before the first note. */
const cleanLead = (v) => (Number.isFinite(Number(v)) ? Math.round(Math.max(0, Math.min(30, Number(v))) * 1000) / 1000 : 0);
const cleanVerses = (v) => Number.isInteger(v) && v >= 1 && v <= 20;
/** The list of recordings with only what belongs in it: { [hymn id]: { [lang]: { lead, saved, bytes, synthetic? } } } (synthetic: a cloned voice; the Songbook tells grown-ups. do: the MIDI note do is sung on, when it isn't the guide's key. verses: how many verses it sings, when not all: the Songbook then plays a turnaround and the kids sing on). */
export function cleanSung(doc) {
  const out = {};
  for (const [id, langs] of Object.entries(doc && typeof doc === "object" && !Array.isArray(doc) ? doc : {})) {
    if (!hymnId(id) || !langs || typeof langs !== "object") continue;
    for (const [lang, v] of Object.entries(langs)) {
      if (!hymnLang(lang) || !v || typeof v !== "object" || typeof v.saved !== "string") continue;
      (out[id] ??= {})[lang] = { lead: cleanLead(v.lead), saved: v.saved.slice(0, 40), bytes: Math.max(0, Math.round(Number(v.bytes) || 0)), ...(v.synthetic === true ? { synthetic: true } : {}), ...(Number.isInteger(v.do) && v.do >= 24 && v.do <= 84 ? { do: v.do } : {}), ...(cleanVerses(v.verses) ? { verses: v.verses } : {}) };
    }
  }
  return out;
}
const isWav = (b) => b.length > 44 && String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WAVE";
async function readSung(env) {
  const obj = await env.WATCH_MEDIA.get(HYMNS_SUNG);
  let doc = {};
  if (obj) { try { doc = await obj.json(); } catch { /* an unreadable list reads as empty */ } }
  return cleanSung(doc);
}
const writeSung = (env, sung) => env.WATCH_MEDIA.put(HYMNS_SUNG, JSON.stringify(sung), { httpMetadata: { contentType: "application/json" } });

export const voxKey = (slug) => `content/art/vox/${slug}.vox`;
async function readArt(env) {
  const obj = await env.WATCH_MEDIA.get(ART_LIVE);
  return { art: emptyArt(obj ? await obj.json() : null), version: obj?.etag ?? null };
}
// Written back only if nobody saved in between (the Pico Parish Studio and the Lesson Studio share this library), so one
// studio's save never wipes another's drawing or a 3D model; the loser is told to try again.
async function writeArt(env, art, version) {
  const put = await env.WATCH_MEDIA.put(ART_LIVE, JSON.stringify(art), { httpMetadata: { contentType: "application/json" }, ...(version ? { onlyIf: { etagMatches: version } } : {}) });
  if (!put) throw Object.assign(new Error("Another studio saved at the same moment. Try again."), { status: 409 });
  return put;
}
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");

/** A document and its version (the R2 etag), or the app's own copy if the Studio hasn't saved it yet. */
async function current(env, doc) {
  const obj = await env.WATCH_MEDIA.get(doc.live);
  if (obj) return { library: await obj.json(), version: obj.etag, stored: true };
  return { library: await doc.builtIn(env), version: "app", stored: false };
}

export async function studioApi(request, url, env) {
  try { return await studioRoutes(request, url, env); }
  catch (e) { if (e.status === 409) return json({ error: e.message }, 409); throw e; }
}
async function studioRoutes(request, url, env) {
  if (!env.WATCH_MEDIA) return json({ error: "The Studio's storage isn't connected (WATCH_MEDIA)." }, 503);
  const path = url.pathname.replace(/^\/api\/admin\/studio/, "");
  const q = (k) => url.searchParams.get(k);
  const m = /^\/(watch|reading|fluency|songs)(\/history|\/version)?$/.exec(path);
  if (m) {
    const doc = DOCS[m[1]], route = `${request.method} ${m[2] ?? ""}`;
    if (route === "GET ") return json(await current(env, doc));
    if (route === "POST ") {
      let lib;
      try { lib = JSON.parse(await request.text()); } catch { return json({ error: "That wasn't readable." }, 400); }
      const { errors, warnings } = doc.check(lib);
      if (errors.length) return json({ error: "Some things need fixing first.", errors }, 400);
      const cur = await current(env, doc);
      if (q("base") && q("base") !== cur.version) return json({ error: "This was changed somewhere else (another tab?). Reload to get the newest one.", version: cur.version }, 409);
      const note = String(q("note") ?? "").replace(/[^\w -]/g, "").trim().slice(0, 60).replace(/\s+/g, "-");
      await env.WATCH_MEDIA.put(`${doc.history}${new Date().toISOString()}${note ? `--${note}` : ""}.json`, JSON.stringify(cur.library), { httpMetadata: { contentType: "application/json" } });
      const saved = doc.prepare(lib);
      const obj = await env.WATCH_MEDIA.put(doc.live, JSON.stringify(saved), { httpMetadata: { contentType: "application/json" } });
      return json({ ok: true, version: obj.etag, warnings, people: saved.people?.length });
    }
    if (route === "GET /history") {
      const list = [];
      let cursor;
      do {
        const r = await env.WATCH_MEDIA.list({ prefix: doc.history, cursor, limit: 1000 });
        list.push(...r.objects.map((o) => ({ key: o.key.slice(doc.history.length), size: o.size })));
        cursor = r.truncated ? r.cursor : null;
      } while (cursor && list.length < 5000);
      list.sort((a, b) => (a.key < b.key ? 1 : -1));
      return json({ versions: list.slice(0, 300).map(({ key, size }) => { const [at, note] = key.replace(/\.json$/, "").split("--"); return { key, at, note: note?.replace(/-/g, " ") ?? "", size }; }) });
    }
    if (route === "GET /version") {
      const key = q("key") ?? "";
      if (!/^[\w:.\-]+\.json$/.test(key)) return json({ error: "bad version" }, 400);
      const obj = await env.WATCH_MEDIA.get(doc.history + key);
      return obj ? new Response(obj.body, { headers: { "content-type": "application/json" } }) : json({ error: "no such version" }, 404);
    }
    return json({ error: "not found" }, 404);
  }
  const route = `${request.method} ${path}`;

  // ── reference picture search for the Drawings page, and its picture pass-through (worker/images.js) ──
  if (route === "GET /images/search" || route === "GET /fetch-image") return imagesApi(route, url);

  // ── uploads, in parts (each request stays small; R2 joins them) ──
  if (route === "POST /upload/start") {
    const { name = "", type = "" } = await request.json().catch(() => ({}));
    const ext = TYPES[type];
    if (!ext) return json({ error: `Angelio can't keep that kind of file (${type || "unknown"}).` }, 400);
    const now = new Date(), base = String(name).replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
    const key = `studio/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${base}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
    const up = await env.WATCH_MEDIA.createMultipartUpload(key, { httpMetadata: { contentType: type } });
    return json({ key, uploadId: up.uploadId, url: `media/${key}` });
  }
  if (route === "PUT /upload/part" || route === "POST /upload/done" || route === "POST /upload/abort") {
    const key = q("key") ?? "", n = Number(q("n"));
    if (!/^studio\/\d{4}\/\d{2}\/[a-z0-9-]+\.\w+$/.test(key) || !q("uploadId")) return json({ error: "bad upload" }, 400);
    const up = env.WATCH_MEDIA.resumeMultipartUpload(key, q("uploadId"));
    if (route === "PUT /upload/part") {
      if (!(n >= 1 && n <= 10000)) return json({ error: "bad part" }, 400);
      const part = await up.uploadPart(n, await request.arrayBuffer());
      return json({ n: part.partNumber, etag: part.etag });
    }
    if (route === "POST /upload/abort") { await up.abort().catch(() => {}); return json({ ok: true }); }
    const { parts = [] } = await request.json().catch(() => ({}));
    await up.complete(parts.map((p) => ({ partNumber: p.n, etag: p.etag })));
    return json({ ok: true, url: `media/${key}` });
  }

  // ── Candle Rack: where everyone stands (the Studio's Candle Rack page); history kept for undo ──
  if (route === "GET /candles") {
    const obj = await env.WATCH_MEDIA.get(CANDLES_LAYOUT);
    return json({ layout: obj ? await obj.json() : {} });
  }
  if (route === "POST /candles") {
    let body;
    try { body = JSON.parse(await request.text()); } catch { return json({ error: "That wasn't readable." }, 400); }
    if (!body || typeof body.layout !== "object" || body.layout === null || Array.isArray(body.layout)) return json({ error: "That layout wasn't complete, so nothing was saved." }, 400);
    const layout = cleanLayout(body.layout);
    const old = await env.WATCH_MEDIA.get(CANDLES_LAYOUT);
    if (old) await env.WATCH_MEDIA.put(`content/candles/history/${stamp()}.json`, await old.text(), { httpMetadata: { contentType: "application/json" } });
    await env.WATCH_MEDIA.put(CANDLES_LAYOUT, JSON.stringify(layout), { httpMetadata: { contentType: "application/json" } });
    return json({ ok: true, layout });
  }

  // ── Voxel Diorama: custom worlds (public at /api/diorama/scenes); history kept for undo ──
  if (route === "GET /diorama") {
    const obj = await env.WATCH_MEDIA.get(DIORAMA_SCENES);
    const doc = obj ? await obj.json() : { scenes: [] };
    return json({ scenes: cleanDioramaScenes(doc?.scenes) });
  }
  if (route === "POST /diorama") {
    let body;
    try { body = JSON.parse(await request.text()); } catch { return json({ error: "That wasn't readable." }, 400); }
    if (!body || !Array.isArray(body.scenes)) return json({ error: "Those scenes weren't complete, so nothing was saved." }, 400);
    const scenes = cleanDioramaScenes(body.scenes);
    const old = await env.WATCH_MEDIA.get(DIORAMA_SCENES);
    if (old) await env.WATCH_MEDIA.put(`content/diorama/history/${stamp()}.json`, await old.text(), { httpMetadata: { contentType: "application/json" } });
    await env.WATCH_MEDIA.put(DIORAMA_SCENES, JSON.stringify({ scenes, saved: new Date().toISOString() }), { httpMetadata: { contentType: "application/json" } });
    return json({ ok: true, scenes });
  }

  // ── Hymns sung by a real voice (the Studio's Hymns page); a replaced or removed recording is kept in history ──
  if (route === "GET /hymns") return json({ sung: await readSung(env) });
  if (route === "POST /hymns/audio") {
    const id = hymnId(q("id")), lang = hymnLang(q("lang"));
    if (!id || !lang) return json({ error: "Which hymn and language is it?" }, 400);
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > MAX_HYMN_BYTES) return json({ error: "That recording is too big (30 MB at most)." }, 400);
    if (!isWav(bytes)) return json({ error: "That wasn't a WAV recording, so nothing was saved." }, 400);
    const old = await env.WATCH_MEDIA.get(hymnAudioKey(id, lang));
    if (old) await env.WATCH_MEDIA.put(`content/hymns/history/${id}-${lang}-${stamp()}.wav`, await old.arrayBuffer(), { httpMetadata: { contentType: "audio/wav" } });
    await env.WATCH_MEDIA.put(hymnAudioKey(id, lang), bytes, { httpMetadata: { contentType: "audio/wav" } });
    const sung = await readSung(env);
    const num = (k) => (q(k) ? Number(q(k)) : undefined);
    (sung[id] ??= {})[lang] = { lead: cleanLead(q("lead")), saved: new Date().toISOString(), bytes: bytes.length, verses: num("verses"), do: num("do") };
    const kept = cleanSung(sung);
    await writeSung(env, kept);
    return json({ ok: true, sung: kept });
  }
  if (route === "POST /hymns/lead" || route === "POST /hymns/remove") {
    let body;
    try { body = JSON.parse(await request.text()); } catch { return json({ error: "That wasn't readable." }, 400); }
    const id = hymnId(body?.id), lang = hymnLang(body?.lang);
    const sung = await readSung(env);
    if (!id || !lang || !sung[id]?.[lang]) return json({ error: "That hymn has no recording." }, 404);
    if (route === "POST /hymns/lead") sung[id][lang].lead = cleanLead(body.lead);
    else {
      const old = await env.WATCH_MEDIA.get(hymnAudioKey(id, lang));
      if (old) await env.WATCH_MEDIA.put(`content/hymns/history/${id}-${lang}-${stamp()}.wav`, await old.arrayBuffer(), { httpMetadata: { contentType: "audio/wav" } });
      await env.WATCH_MEDIA.delete?.(hymnAudioKey(id, lang));
      delete sung[id][lang];
      if (!Object.keys(sung[id]).length) delete sung[id];
    }
    await writeSung(env, sung);
    return json({ ok: true, sung });
  }

  // ── drawings ──
  if (route === "GET /art") { const { art, version } = await readArt(env); return json({ ...art, version }); }
  // A MagicaVoxel model for one checklist item (the file itself, as sent)
  if (route === "POST /art/vox") {
    const slug = artSlug(q("slug"));
    if (!slug) return json({ error: "Which item is it for?" }, 400);
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > MAX_VOX_BYTES) return json({ error: "That file is too big (2 MB at most)." }, 400);
    let vox;
    try { vox = readVox(bytes); } catch (e) { return json({ error: e.message }, 400); }
    const old = await env.WATCH_MEDIA.get(voxKey(slug));
    if (old) await env.WATCH_MEDIA.put(`content/art/history/${slug}/${stamp()}.vox`, await old.arrayBuffer(), { httpMetadata: { contentType: "application/octet-stream" } });
    await env.WATCH_MEDIA.put(voxKey(slug), bytes, { httpMetadata: { contentType: "application/octet-stream" } });
    const { art, version } = await readArt(env);
    art.voxels[slug] = { saved: new Date().toISOString(), frames: vox.frames.length, size: vox.frames[0].size, bytes: bytes.length, fps: art.voxels[slug]?.fps ?? 4 };
    await writeArt(env, art, version);
    return json({ ok: true, slug, art });
  }
  if (request.method === "POST" && path.startsWith("/art/")) {
    const body = await request.json().catch(() => null);
    if (!body) return json({ error: "That wasn't readable." }, 400);
    const { art, version } = await readArt(env);
    if (route === "POST /art/save") {
      let checked;
      try { checked = checkDrawing(body); } catch (e) { return json({ error: e.message }, 400); }
      const { slug, drawing } = checked, old = art.drawings[slug];
      if (old) await env.WATCH_MEDIA.put(`content/art/history/${slug}/${stamp()}.json`, JSON.stringify(old), { httpMetadata: { contentType: "application/json" } });
      art.drawings[slug] = { ...drawing, saved: new Date().toISOString() };
      await writeArt(env, art, version);
      return json({ ok: true, slug, art });
    }
    const slug = artSlug(body.slug);
    if (!slug) return json({ error: "Which drawing?" }, 400);
    if (route === "POST /art/delete") {
      if (!art.drawings[slug]) return json({ error: "That drawing isn't saved" }, 404);
      await env.WATCH_MEDIA.put(`content/art/trash/${slug}-${stamp()}.json`, JSON.stringify(art.drawings[slug]), { httpMetadata: { contentType: "application/json" } });
      delete art.drawings[slug]; art.favorites = art.favorites.filter((x) => x !== slug);
      await writeArt(env, art, version);
      return json({ ok: true, art });
    }
    // how fast its frames play in the games (frames a second; kept when the file is replaced)
    if (route === "POST /art/vox-speed") {
      if (!art.voxels[slug]) return json({ error: "That model isn't uploaded" }, 404);
      art.voxels[slug].fps = Math.max(1, Math.min(12, Math.round(Number(body.fps) || 4)));
      await writeArt(env, art, version);
      return json({ ok: true, art });
    }
    if (route === "POST /art/vox-delete") {
      const obj = await env.WATCH_MEDIA.get(voxKey(slug));
      if (obj) await env.WATCH_MEDIA.put(`content/art/trash/${slug}-${stamp()}.vox`, await obj.arrayBuffer(), { httpMetadata: { contentType: "application/octet-stream" } });
      await env.WATCH_MEDIA.delete?.(voxKey(slug));
      delete art.voxels[slug];
      await writeArt(env, art, version);
      return json({ ok: true, art });
    }
    if (route === "POST /art/favorite" || route === "POST /art/done") {
      if (route === "POST /art/favorite") art.favorites = body.on ? [...new Set([...art.favorites, slug])] : art.favorites.filter((x) => x !== slug);
      else if (body.on) art.done[slug] = true; else delete art.done[slug];
      await writeArt(env, art, version);
      return json({ ok: true, art });
    }
  }

  if (route === "POST /backup") return json(await backupToGitHub(env));
  if (route === "GET /backup/last") return json((await env.CODES?.get("backup:last", "json")) ?? { ok: true }); // how the last backup (nightly or by hand) went
  return json({ error: "not found" }, 404);
}

// ── backup to GitHub ──
const b64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
async function gitBlobSha(bytes) {
  const head = new TextEncoder().encode(`blob ${bytes.length}\0`), all = new Uint8Array(head.length + bytes.length);
  all.set(head); all.set(bytes, head.length);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-1", all))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const SOUND_BATCH = 10; // sounds per run: keeps each run under Cloudflare's limit on requests
const ART_BATCH = 15; // drawings per run

/**
 * Copy into the repo (each file only if it changed), with the GITHUB_TOKEN secret:
 *   apps/watch/public/data/library.json  ← Watch & Sing's library (R2)
 *   backup/songs.json                    ← the songs he writes in the Song Maker (R2)
 *   backup/leadsheets.json               ← every lead sheet (KV leadsheet:*)
 *   art/drawings/<slug>.json             ← his drawings (R2 content/art/drawings.json), ART_BATCH changed ones a run;
 *                                          art/ticks.json his favorites and checklist ticks; KV backup:art remembers what's in GitHub
 *   backup/sounds/<m|f>/<sound>.wav      ← Dad's and Mom's recorded sounds (KV clip:*), SOUND_BATCH new ones a run;
 *                                          KV backup:sounds remembers which version of each is in GitHub
 * Returns { ok, commits, soundsLeft, notes } — "Back up now" calls again while soundsLeft > 0.
 */
export async function backupToGitHub(env) {
  if (!env.GITHUB_TOKEN) return { ok: false, error: "Backups to GitHub need a GITHUB_TOKEN secret on the angelio Worker (see the Studio's help)." };
  const headers = { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "angelio-studio", "x-github-api-version": "2022-11-28" };
  const url = (p) => `https://api.github.com/repos/${REPO}/contents/${p.split("/").map(encodeURIComponent).join("/")}`;
  const shaOf = async (p) => { const r = await fetch(`${url(p)}?ref=main`, { headers }); if (r.status === 404) return null; if (!r.ok) throw new Error(`GitHub said ${r.status} reading ${p}`); return (await r.json()).sha; };
  /** Write one file; `sha` is GitHub's current one (undefined = look it up). Returns the new sha, or the old one if nothing changed. */
  const putFile = async (p, bytes, message, sha, again = false) => {
    if (sha === undefined) sha = await shaOf(p);
    if (sha && sha === (await gitBlobSha(bytes))) return { sha, same: true };
    const r = await fetch(url(p), { method: "PUT", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ message, content: b64(bytes), branch: "main", ...(sha ? { sha } : {}) }) });
    if ((r.status === 409 || r.status === 422) && !again) return putFile(p, bytes, message, await shaOf(p), true); // our idea of its sha was old: once more, then give up
    if (!r.ok) throw new Error(`GitHub said ${r.status} saving ${p}`);
    return { sha: (await r.json()).content?.sha, same: false };
  };
  const out = { ok: true, commits: 0, soundsLeft: 0, notes: [] };
  // Each kind of content is backed up by itself: one that fails (a file that can't be read, GitHub saying no) is noted
  // and the rest still go. `ok` is false if any failed, with every problem named in `error`.
  const failed = [];
  const step = async (what, fn) => { try { await fn(); } catch (e) { failed.push(`${what}: ${e.message}`); } };
  const finish = async () => {
    if (failed.length) { out.ok = false; out.error = `Not backed up: ${failed.join("; ")}`; out.notes.push(...failed); }
    try { await env.CODES?.put("backup:last", JSON.stringify({ t: Date.now(), ok: out.ok, ...(out.error ? { error: out.error } : {}) })); } catch { /* the backup itself is what matters */ }
    return out;
  };
  {
    // 1. Watch & Sing's library and the reading lessons
    for (const [name, doc] of Object.entries(DOCS)) {
      const label = name === "watch" ? "Watch & Sing library" : name === "fluency" ? "Read Together readings" : name === "songs" ? "songs" : "reading lessons";
      await step(label, async () => {
        const obj = await env.WATCH_MEDIA?.get(doc.live);
        if (!obj) return;
        const r = await putFile(doc.backup, new TextEncoder().encode(JSON.stringify(await obj.json(), null, 1) + "\n"), `Studio backup: ${label}`);
        if (!r.same) out.commits++;
      });
    }
    if (!env.CODES) return finish();
    // 1b. drawings, a few changed ones each run (each is its own file, so GitHub shows what changed)
    await step("drawings and models", async () => {
    const artObj = await env.WATCH_MEDIA?.get(ART_LIVE);
    if (artObj) {
      const art = emptyArt(await artObj.json()), sent = (await env.CODES.get("backup:art", "json")) ?? {};
      const enc = (x) => new TextEncoder().encode(JSON.stringify(x, null, 1) + "\n");
      const files = [...Object.entries(art.drawings).map(([slug, d]) => [`art/drawings/${slug}.json`, enc(d)]), ["art/ticks.json", enc({ favorites: art.favorites, done: art.done })]];
      const todo = [];
      for (const [p, bytes] of files) { const sha = await gitBlobSha(bytes); if (sent[p] !== sha) todo.push([p, bytes]); }
      // voxel models: sent again when their saved time changes
      for (const [slug, v] of Object.entries(art.voxels)) if (sent[`art/vox/${slug}.vox`] !== v.saved) todo.push([`art/vox/${slug}.vox`, null, v.saved, slug]);
      for (const [p, bytes, saved, slug] of todo.slice(0, ART_BATCH)) {
        if (saved) { // a voxel model
          const obj = await env.WATCH_MEDIA.get(voxKey(slug));
          if (!obj) { sent[p] = saved; continue; } // the file is gone: don't let it hold a place in every night's batch
          const r = await putFile(p, new Uint8Array(await obj.arrayBuffer()), `Studio backup: voxel model ${slug}`);
          sent[p] = saved;
          if (!r.same) out.commits++;
          continue;
        }
        const r = await putFile(p, bytes, `Studio backup: drawing ${p.replace(/^art\/(drawings\/)?|\.json$/g, "")}`);
        sent[p] = r.sha;
        if (!r.same) out.commits++;
      }
      await env.CODES.put("backup:art", JSON.stringify(sent));
      out.soundsLeft += Math.max(0, todo.length - ART_BATCH);
    }
    });
    // 2. lead sheets, all in one file
    await step("lead sheets", async () => {
    const sheets = {};
    let cursor;
    do { const l = await env.CODES.list({ prefix: "leadsheet:", cursor }); for (const k of l.keys) sheets[k.name.slice(10)] = await env.CODES.get(k.name, "json"); cursor = l.list_complete ? null : l.cursor; } while (cursor);
    if (Object.keys(sheets).length) {
      const r = await putFile("backup/leadsheets.json", new TextEncoder().encode(JSON.stringify(sheets, null, 1) + "\n"), "Studio backup: lead sheets");
      if (!r.same) out.commits++;
    }
    });
    // 3. recorded sounds, a few new or re-recorded ones each run
    await step("recorded sounds", async () => {
    const index = { f: {}, m: {}, ...((await env.CODES.get("clips:index", "json")) ?? {}) };
    const done = (await env.CODES.get("backup:sounds", "json")) ?? {};
    const todo = [];
    for (const set of ["m", "f"]) for (const [id, v] of Object.entries(index[set] ?? {})) if (done[`${set}:${id}`]?.v !== v) todo.push({ set, id, v });
    for (const t of todo.slice(0, SOUND_BATCH)) {
      const wav = await env.CODES.get(`clip:${t.set}:${t.id}`, "arrayBuffer");
      const k = `${t.set}:${t.id}`;
      if (!wav) { done[k] = { v: t.v, sha: done[k]?.sha ?? null }; continue; } // listed but gone: same as above
      const r = await putFile(`backup/sounds/${t.set}/${t.id}.wav`, new Uint8Array(wav), `Studio backup: ${t.set === "m" ? "Dad" : "Mom"}'s "${t.id}"`, done[k]?.sha ?? null);
      done[k] = { v: t.v, sha: r.sha };
      if (!r.same) out.commits++;
    }
    await env.CODES.put("backup:sounds", JSON.stringify(done));
    out.soundsLeft += Math.max(0, todo.length - SOUND_BATCH);
    });
  }
  return finish();
}
