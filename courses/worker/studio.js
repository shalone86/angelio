// The Studio's server side (the page is public/studio/; the plan: docs/wip/courses-studio.md). Every call needs the key.
// The Studio's documents are kept in the storage under studio/ ("site", "index", "post/<kind>/<slug>"), and the copy
// bundled with the site (public/data/) is used for any it has not saved yet. The version before each save is kept in
// studio/history/. Uploaded files go under content/studio/ and are served like the old site's own files.
import { checkSite, checkIndex, checkPost, goodSlug, KINDS } from "./check.js";

const MAX_BODY = 2 * 1024 * 1024;
const TYPES = { "video/mp4": "mp4", "video/webm": "webm", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/wav": "wav", "application/pdf": "pdf" };
const UPLOAD = /^content\/studio\/\d{4}\/\d{2}\/[a-z0-9-]+\.(mp4|webm|png|jpg|webp|gif|mp3|m4a|wav|pdf)$/;
const CHANGED = "This was changed somewhere else (another tab?). Reload to get the newest one.";
const JSON_TYPE = { httpMetadata: { contentType: "application/json" } };

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", "x-content-type-options": "nosniff" } });
const fail = (status, error, more) => Object.assign(new Error(error), { status, more });

// ---------------------------------------------------------------- where each document lives

const appFile = (doc) => (doc === "site" ? "/data/site.json" : doc === "index" ? "/data/old/index.json" : `/data/old/${doc.slice(5)}.json`);
/** The storage name for one of the site's bundled content files, or "" if the Studio never keeps it. */
export function studioKeyFor(file) {
  if (file === "/data/site.json") return "studio/site.json";
  if (file === "/data/old/index.json") return "studio/index.json";
  const m = /^\/data\/old\/(lesson|course|blog|page)\/([a-z0-9_][a-z0-9_-]*)\.json$/.exec(file);
  return m ? `studio/post/${m[1]}/${m[2]}.json` : "";
}
/** The Studio's front-page document with any 3D course the lesson script has added since it was last saved there
    (public/data/site.json, made with `node courses/lessons.mjs`): a save in the Studio must never hide a new course. */
export const withNewCourses = (site, app) => (!app || app === site ? site
  : { ...site, courses: [...site.courses, ...app.courses.filter((c) => !site.courses.some((x) => x.slug === c.slug))] });
const bundled = async (env, url, file) => {
  const r = await env.ASSETS.fetch(new Request(new URL(file, url)));
  return r.ok ? r.json() : null;
};
/** A document and its version: the Studio's own copy (its etag), else the bundled one ("app"), else null. */
async function current(env, url, doc) {
  const o = await env.MEDIA.get(`studio/${doc}.json`);
  if (o) return { data: await o.json(), version: o.etag, etag: o.etag };
  const data = await bundled(env, url, appFile(doc));
  return data === null ? null : { data, version: "app" };
}

// ---------------------------------------------------------------- saving, with the old version kept

let lastStamp = 0;                                                      // two saves in one moment still get two names
const stamp = () => new Date((lastStamp = Math.max(Date.now(), lastStamp + 1))).toISOString();

async function put(env, doc, data, was) {
  if (was) await env.MEDIA.put(`studio/history/${doc}/${stamp()}.json`, JSON.stringify(was.data), JSON_TYPE);
  const o = await env.MEDIA.put(`studio/${doc}.json`, JSON.stringify(data), { ...JSON_TYPE, ...(was?.etag ? { onlyIf: { etagMatches: was.etag } } : {}) });
  if (!o) throw fail(409, CHANGED);
  return o.etag;
}

/** Change the lists on the server (after a post is saved, or hidden), trying again if someone saved in between. */
async function changeIndex(env, url, change) {
  for (let tries = 0; ; tries++) {
    const was = await current(env, url, "index"), data = structuredClone(was.data);
    change(data);
    try { return { index: data, indexVersion: await put(env, "index", data, was) }; }
    catch (e) { if (e.status !== 409 || tries >= 2) throw e; }
  }
}

const everyBlock = (list) => list.flatMap((b) => [b, ...(b.blocks ? everyBlock(b.blocks) : [])]);
function listPost(index, kind, post) {
  if (kind === "page") {
    const page = index.pages.find((p) => p.slug === post.slug);
    if (page) page.title = post.title;
    return;
  }
  const old = Object.hasOwn(index.posts[kind], post.slug) ? index.posts[kind][post.slug] : {};
  index.posts[kind][post.slug] = {
    title: post.title, topic: post.topic, date: post.date, quiz: post.quiz?.questions.length ?? 0,
    video: everyBlock(post.blocks).some((b) => b.t === "video" || b.t === "embed"),
    ...(old.hidden ? { hidden: true } : {}),
  };
  for (const t of index.topics) for (const x of t.items) if (x.kind === kind && x.slug === post.slug) x.title = post.title;
  const course = index.topics.find((t) => t.slug === post.topic);
  if (course && !course.items.some((x) => x.kind === kind && x.slug === post.slug)) course.items.push({ kind, slug: post.slug, title: post.title });
}

// ---------------------------------------------------------------- the key

const digest = async (t) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
let right = [];                                                         // digests of keys the other Worker said yes to
export const forgetKeys = () => { right = []; };

/** null if the key is right, else the answer to send back. */
async function refused(request, env) {
  if (!env.ADMIN_KEY && !env.ANGELIO) return json({ error: "The Studio isn't set up yet." }, 503);
  if (!env.MEDIA) return json({ error: "The Studio's storage isn't connected." }, 503);
  const key = request.headers.get("x-admin-key") ?? "";
  if (key) {
    const mine = await digest(key);
    if (env.ADMIN_KEY) { if (same(mine, await digest(env.ADMIN_KEY))) return null; }
    else {
      right = right.filter((k) => k.until > Date.now());
      if (right.some((k) => same(k.digest, mine))) return null;
      let status = 0;
      try { status = (await env.ANGELIO.fetch("https://angelio.org/api/admin/codes", { headers: { "x-admin-key": key } })).status; } catch { /* said below */ }
      if (status === 200) { right.push({ digest: mine, until: Date.now() + 5 * 60000 }); return null; }
      if (status !== 401 && status !== 403) return json({ error: "Couldn't check the key just now. Try again in a minute." }, 503);
    }
  }
  await new Promise((done) => setTimeout(done, 800));                   // guessing is slow
  return json({ error: "wrong key" }, 401);
}

// ---------------------------------------------------------------- the calls

async function body(request) {
  if (+request.headers.get("content-length") > MAX_BODY) throw fail(413, "That is too big to save.");
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_BODY) throw fail(413, "That is too big to save.");
  try { return JSON.parse(new TextDecoder().decode(bytes)); } catch { throw fail(400, "That wasn't readable."); }
}
const passes = ({ errors }) => { if (errors.length) throw fail(400, "Some things need fixing first.", { errors }); };

/** "site", "index" or "post/<kind>/<slug>", or an error. */
function docName(doc) {
  if (doc === "site" || doc === "index") return doc;
  const [first, kind, slug, ...rest] = String(doc).split("/");
  if (first !== "post" || !KINDS.includes(kind) || !goodSlug(slug) || rest.length) throw fail(400, "bad name");
  return doc;
}
function postName(q) {
  const kind = q("kind"), slug = q("slug");
  if (!KINDS.includes(kind) || !goodSlug(slug)) throw fail(400, "bad name");
  return { kind, slug, doc: `post/${kind}/${slug}` };
}

async function routes(request, url, env, forget) {
  const q = (k) => url.searchParams.get(k) ?? "";
  const route = `${request.method} ${url.pathname.slice("/api/studio".length)}`;

  if (route === "GET /all") {
    const [site, index, lessons, app] = await Promise.all([current(env, url, "site"), current(env, url, "index"), bundled(env, url, "/data/lessons.json"), bundled(env, url, "/data/site.json")]);
    return json({ site: withNewCourses(site.data, app), siteVersion: site.version, index: index.data, indexVersion: index.version, lessons: (lessons?.lessons ?? []).map(({ slug, title, courseSlug }) => ({ slug, title, courseSlug })) });
  }
  if (route === "GET /post") {
    const found = await current(env, url, postName(q).doc);
    return found ? json({ post: found.data, version: found.version }) : json({ error: "There is no such page." }, 404);
  }
  if (route === "POST /site" || route === "POST /index") {
    const doc = route.slice(6), data = await body(request);
    passes(doc === "site" ? checkSite(data) : checkIndex(data));
    const was = await current(env, url, doc);
    if (q("base") !== was.version) throw fail(409, CHANGED);
    const version = await put(env, doc, data, was);
    forget();
    return json({ ok: true, version });
  }
  if (route === "POST /post") {
    const { kind, slug, doc } = postName(q), post = await body(request);
    passes(checkPost(post, kind));
    if (post.slug !== slug) throw fail(400, "Its web name doesn't match.");
    const was = await current(env, url, doc);
    if (q("base") === "new") {
      if (kind === "page") throw fail(400, "New plain pages can't be added here.");
      const index = (await current(env, url, "index")).data;
      const threeD = kind === "lesson" && (await bundled(env, url, "/data/lessons.json"))?.lessons.some((l) => l.slug === slug);
      if (was || threeD || Object.hasOwn(index.posts[kind], slug)) throw fail(409, "There is already one with that web name. Give it another title.");
    } else {
      if (!was) throw fail(404, "There is no such page.");
      if (q("base") !== was.version) throw fail(409, CHANGED);
    }
    const version = await put(env, doc, post, was);
    const lists = await changeIndex(env, url, (index) => listPost(index, kind, post));
    forget();
    return json({ ok: true, version, ...lists });
  }
  if (route === "POST /hide") {
    const kind = q("kind"), slug = q("slug"), on = q("hidden") === "true";
    if (!["topic", "lesson", "course", "blog"].includes(kind) || !goodSlug(slug)) throw fail(400, "bad name");
    const lists = await changeIndex(env, url, (index) => {
      const it = kind === "topic" ? index.topics.find((t) => t.slug === slug) : Object.hasOwn(index.posts[kind], slug) ? index.posts[kind][slug] : null;
      if (!it) throw fail(404, "There is no such page.");
      if (on) it.hidden = true; else delete it.hidden;
    });
    forget();
    return json({ ok: true, ...lists });
  }

  // older versions
  if (route === "GET /history") {
    const prefix = `studio/history/${docName(q("doc"))}/`, keys = [];
    let cursor;
    do {
      const r = await env.MEDIA.list({ prefix, cursor, limit: 1000 });
      keys.push(...r.objects.map((o) => o.key.slice(prefix.length)));
      cursor = r.truncated ? r.cursor : null;
    } while (cursor && keys.length < 5000);
    return json({ versions: keys.sort().reverse().slice(0, 100).map((key) => ({ key, at: key.replace(/\.json$/, "") })) });
  }
  if (route === "GET /version") {
    const doc = docName(q("doc")), key = q("key");
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z\.json$/.test(key)) throw fail(400, "bad version");
    const o = await env.MEDIA.get(`studio/history/${doc}/${key}`);
    return o ? json(await o.json()) : json({ error: "There is no such version." }, 404);
  }

  // uploads, in parts (each request stays small; the storage joins them)
  if (route === "POST /upload/start") {
    const { name = "", type = "" } = (await body(request)) ?? {};
    const ext = Object.hasOwn(TYPES, type) ? TYPES[type] : "";
    if (!ext) throw fail(400, `The site can't keep that kind of file (${String(type).slice(0, 60) || "unknown"}).`);
    const now = new Date(), base = String(name).replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
    const key = `content/studio/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${base}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
    const up = await env.MEDIA.createMultipartUpload(key, { httpMetadata: { contentType: type } });
    return json({ key, uploadId: up.uploadId, url: `/${key}` });
  }
  if (["PUT /upload/part", "POST /upload/done", "POST /upload/abort"].includes(route)) {
    const key = q("key"), id = q("uploadId"), n = Number(q("n"));
    if (!UPLOAD.test(key) || !id) throw fail(400, "bad upload");
    const up = env.MEDIA.resumeMultipartUpload(key, id);
    if (route === "PUT /upload/part") {
      if (!(Number.isInteger(n) && n >= 1 && n <= 10000)) throw fail(400, "bad part");
      const part = await up.uploadPart(n, await request.arrayBuffer());
      return json({ n: part.partNumber, etag: part.etag });
    }
    if (route === "POST /upload/abort") { await up.abort().catch(() => {}); return json({ ok: true }); }
    const { parts = [] } = (await body(request)) ?? {};
    await up.complete(parts.map((p) => ({ partNumber: p.n, etag: p.etag })));
    return json({ ok: true, url: `/${key}` });
  }
  return json({ error: "not found" }, 404);
}

export async function studioApi(request, url, env, forget) {
  if (!["GET", "POST", "PUT"].includes(request.method)) return new Response("Not allowed", { status: 405, headers: { allow: "GET, POST, PUT" } });
  const no = await refused(request, env);
  if (no) return no;
  try { return await routes(request, url, env, forget); }
  catch (e) { return e.status ? json({ error: e.message, ...e.more }, e.status) : json({ error: "Something went wrong. Try again." }, 500); }
}
