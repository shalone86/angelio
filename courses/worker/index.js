// catholiccourses.org, the new site (docs/wip/courses-revamp.md): plain pages made here from the site's content, and
// the files in public/ (styles, the lesson player, each lesson's click-along and voice). No sign-in, no newsletter,
// nothing kept about a visitor on a server: what someone has finished stays in their own browser (js/site.js).
import { home, coursePage, lessonPage, notFound } from "./pages.js";
import { allCourses, courseCards, postPage, plainPage, coursesPage, topicPage, categoryPage, blogPage, learningPage } from "./old.js";
import { studioApi, studioKeyFor, withNewCourses } from "./studio.js";

// The old site's pictures, sound and video (/content/…) are in this site's own storage (R2 bucket courses-media,
// binding MEDIA; copied by old-site/move-files.mjs). Only while OLD_SITE is set is a file that is not there yet sent
// on to the old server, and only then may a page load from it.
// What a page may load: this site and three video services, only once a video is tapped. The pages have no script
// or style written inside them.
export const sitePolicy = (old = "") => `default-src 'self'; img-src 'self' data:${old && ` ${old}`}; media-src 'self'${old && ` ${old}`}; frame-src 'self' https://www.youtube-nocookie.com https://iframe.mediadelivery.net https://videos.sproutvideo.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`;
// The lesson player (lesson3d.html, the workshop's page) has its start-up script and styles inside it, unpacks its
// letters from the lesson kit, and reads sound it has already fetched.
export const PLAYER_POLICY = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

// A content file: the Studio's copy from the storage when it has saved one (worker/studio.js), else the bundled one.
const bundled = async (env, url, f) => { const r = await env.ASSETS.fetch(new Request(new URL(f, url))); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
async function read(env, url, f) {
  const key = studioKeyFor(f);
  const kept = key && env.MEDIA ? await env.MEDIA.get(key) : null;
  return kept ? kept.json() : bundled(env, url, f);
}

/** The lists as the pages see them: what he has hidden in the Studio is left out everywhere. */
function shownOnly(old) {
  const topics = old.topics.filter((t) => !t.hidden);
  const posts = Object.fromEntries(Object.entries(old.posts).map(([kind, all]) => [kind, Object.fromEntries(Object.entries(all).filter(([, p]) => !p.hidden))]));
  const has = new Set(topics.map((t) => t.slug)), there = (x) => (x.kind === "topic" ? has.has(x.slug) : Object.hasOwn(posts[x.kind], x.slug));
  return {
    ...old, posts,
    topics: topics.map((t) => ({ ...t, items: t.items.filter(there) })),
    order: old.order.filter((s) => has.has(s)),
    categories: old.categories.map((c) => ({ ...c, list: c.list.filter(there) })),
  };
}

let kept = null;                                                       // the content, read again after a minute
async function content(env, url) {
  if (kept && Date.now() - kept.at < 60000) return kept;
  const [saved, app, data, old] = await Promise.all([read(env, url, "/data/site.json"), bundled(env, url, "/data/site.json"), bundled(env, url, "/data/lessons.json"), read(env, url, "/data/old/index.json")]);
  // a 3D course added by the lesson script still shows after a save in the Studio; a course renamed there is renamed on its lessons too
  const site = withNewCourses(saved, app), named = (l) => site.courses.find((c) => c.slug === l.courseSlug)?.title ?? l.course;
  return (kept = { at: Date.now(), site, lessons: data.lessons.map((l) => ({ ...l, course: named(l) })), old: shownOnly(old) });
}
/** Forget the content that was read (after a save in the Studio, and in tests). */
export const forget = () => { kept = null; };

// Old addresses with no page of their own here.
// (/offline was the old site's "you are offline" page; this site has no offline mode.)
const SENT_ON = { "/home-v2": "/", "/home-v3": "/", "/offline": "/", "/lesson": "/courses/", "/topics": "/courses/" };
const PLAIN = ["about", "donate", "files", "copyright", "kids", "data"];
const LISTS = { courses: (c) => coursesPage(c.site, c.lessons, c.old), blog: (c) => blogPage(c.site, c.old), "my-learning": (c) => learningPage(c.site, c.lessons, c.old) };

/** The page at an address, as a function of the content that gives its HTML; null if there is none. */
async function pageAt(env, url, c, parts) {
  const { site, lessons, old } = c, [first, slug] = parts;
  // the front page: the new courses with their lessons' pictures, then every other course, small
  if (!first) return home(site, lessons, courseCards(allCourses(site, lessons, old).filter((x) => !site.courses.some((y) => y.slug === x.slug)), "h3"));
  if (parts.length === 1) {
    if (Object.hasOwn(LISTS, first)) return LISTS[first](c);
    return PLAIN.includes(first) ? plainPage(site, await read(env, url, `/data/old/page/${first}.json`)) : null;
  }
  if (first === "topic") {
    const fresh = site.courses.find((x) => x.slug === slug && lessons.some((y) => y.courseSlug === slug));
    if (fresh) return coursePage(site, lessons, fresh);
    const category = old.categories.find((x) => x.slug === slug);
    if (category) return categoryPage(site, lessons, old, category);
    const t = old.topics.find((x) => x.slug === slug);
    return t ? topicPage(site, old, t) : null;
  }
  const l = first === "lesson" && lessons.find((x) => x.slug === slug);
  if (l) return lessonPage(site, lessons, l);
  if (!Object.hasOwn(old.posts[first], slug)) return null;
  const post = await read(env, url, `/data/old/${first}/${slug}.json`).catch(() => null);   // listed but its words are missing: not found, not an error page
  return post && postPage(site, old, first, post);
}

// Anywhere but the real domain (the test address) search engines are told to stay out: the old site is still the
// one to find, and each page names its address there (rel=canonical).
const REAL = ["catholiccourses.org", "www.catholiccourses.org"];
const html = (env, body, status = 200, host = "") => new Response(body, { status, headers: {
  "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60", "content-security-policy": sitePolicy(env.OLD_SITE),
  "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
  ...(REAL.includes(host) ? {} : { "x-robots-tag": "noindex" }),
} });

/** Where a /content/… address is kept in the storage. Two dots in a row become one: one old video's name has them
    ("…Consumption..mp4"), and Cloudflare's own upload address refuses such a name. */
export const storeKey = (pathname) => decodeURIComponent(pathname.slice(1)).replace(/\.{2,}/g, ".");

// The Studio's page: the site's own content policy, never in a search engine, never kept by the browser.
async function studioPage(env, url) {
  const r = await env.ASSETS.fetch(new Request(new URL("/studio/index.html", url)));
  return new Response(r.body, { status: r.status, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": sitePolicy(env.OLD_SITE),
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", "x-robots-tag": "noindex",
  } });
}

// A file from the storage, with Range requests so a video can be scrubbed and starts before it has all arrived.
async function media(request, env, url) {
  let key;
  try { key = storeKey(url.pathname); } catch { return new Response("bad address", { status: 400 }); }
  const range = request.headers.get("range");
  const obj = !env.MEDIA ? null : request.method === "HEAD" ? await env.MEDIA.head(key) : await env.MEDIA.get(key, range ? { range: request.headers } : {});
  if (!obj) {
    // not moved yet: the old server has it (never when this site is that server, or it would point at itself)
    if (env.OLD_SITE && new URL(env.OLD_SITE).hostname !== url.hostname) return Response.redirect(`${env.OLD_SITE}${url.pathname}${url.search}`, 302);
    return new Response("not found", { status: 404 });
  }
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set("etag", obj.httpEtag);
  h.set("accept-ranges", "bytes");
  h.set("cache-control", "public, max-age=31536000, immutable");
  h.set("x-content-type-options", "nosniff");
  if (range && obj.range && request.method === "GET") {
    const r = obj.range, offset = r.offset ?? (r.suffix != null ? obj.size - r.suffix : 0), length = r.length ?? obj.size - offset;
    h.set("content-range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    h.set("content-length", String(length));
    return new Response(obj.body, { status: 206, headers: h });
  }
  h.set("content-length", String(obj.size));
  return new Response(request.method === "HEAD" ? null : obj.body, { headers: h });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), p = url.pathname;
    if (p.startsWith("/api/studio/")) return studioApi(request, url, env, forget);   // the only place anything is sent in
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    if (p.startsWith("/content/")) return media(request, env, url);
    if (p === "/studio" || p === "/studio/index.html") return Response.redirect(new URL("/studio/", url), 301);
    if (p === "/studio/") return studioPage(env, url);
    const bare = p.replace(/\/$/, "");
    if (Object.hasOwn(SENT_ON, bare)) return Response.redirect(new URL(SENT_ON[bare], url), 301);
    // the pages, at the old site's addresses (without the last slash: sent on)
    const m = /^\/(?:(lesson|course|blog|topic)\/([a-z0-9_][a-z0-9_-]*)|([a-z-]+))\/?$/.exec(p);
    if (p === "/" || (m && (m[1] || PLAIN.includes(m[3]) || Object.hasOwn(LISTS, m[3])))) {
      const c = await content(env, url);
      const body = await pageAt(env, url, c, p === "/" ? [] : m[1] ? [m[1], m[2]] : [m[3]]);
      if (body === null) return html(env, notFound(c.site), 404, url.hostname);
      if (!p.endsWith("/")) return Response.redirect(new URL(`${p}/${url.search}`, url), 301);
      return html(env, body, 200, url.hostname);
    }
    // the content files are read by this Worker only (so what he hides in the Studio can't be read as a raw file)
    if (p.startsWith("/data/")) { const { site } = await content(env, url); return html(env, notFound(site), 404, url.hostname); }
    const r = await env.ASSETS.fetch(request);
    if (r.status === 404) { const { site } = await content(env, url); return html(env, notFound(site), 404, url.hostname); }
    const out = new Response(r.body, r);
    out.headers.set("x-content-type-options", "nosniff");
    if (p === "/lesson3d.html") out.headers.set("content-security-policy", PLAYER_POLICY);
    else if (out.headers.get("content-type")?.startsWith("text/html")) out.headers.set("content-security-policy", sitePolicy(env.OLD_SITE));   // any other spelling of a page file
    return out;
  },
};
