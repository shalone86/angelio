// catholiccourses.org, the new site (docs/wip/courses-revamp.md): plain pages made here from the site's content, and
// the files in public/ (styles, the lesson player, each lesson's click-along and voice). No sign-in, no newsletter,
// nothing kept about a visitor on a server: what someone has finished stays in their own browser (js/site.js).
import { home, coursePage, lessonPage, notFound } from "./pages.js";
import { allCourses, courseCards, postPage, plainPage, coursesPage, topicPage, categoryPage, blogPage, learningPage } from "./old.js";

// The old site's pictures, sound and video are still on its own server (/content/…, sent on below).
const OLD_SITE = "https://catholiccourses.org";
// What a page may load: this site, the old server's files, and three video services, only once a video is tapped.
// The pages have no script or style written inside them.
export const sitePolicy = (old = OLD_SITE) => `default-src 'self'; img-src 'self' data: ${old}; media-src 'self' ${old}; frame-src 'self' https://www.youtube-nocookie.com https://iframe.mediadelivery.net https://videos.sproutvideo.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`;
// The lesson player (lesson3d.html, the workshop's page) has its start-up script and styles inside it, unpacks its
// letters from the lesson kit, and reads sound it has already fetched.
export const PLAYER_POLICY = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

const read = async (env, url, f) => { const r = await env.ASSETS.fetch(new Request(new URL(f, url))); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
let kept = null;                                                       // the content, read again after a minute
async function content(env, url) {
  if (kept && Date.now() - kept.at < 60000) return kept;
  const [site, data, old] = await Promise.all(["/data/site.json", "/data/lessons.json", "/data/old/index.json"].map((f) => read(env, url, f)));
  return (kept = { at: Date.now(), site, lessons: data.lessons, old });
}
/** Forget the content that was read (tests). */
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
  return Object.hasOwn(old.posts[first], slug) ? postPage(site, old, first, await read(env, url, `/data/old/${first}/${slug}.json`)) : null;
}

// Anywhere but the real domain (the test address) search engines are told to stay out: the old site is still the
// one to find, and each page names its address there (rel=canonical).
const REAL = ["catholiccourses.org", "www.catholiccourses.org"];
const html = (env, body, status = 200, host = "") => new Response(body, { status, headers: {
  "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", "content-security-policy": sitePolicy(env.OLD_SITE),
  "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
  ...(REAL.includes(host) ? {} : { "x-robots-tag": "noindex" }),
} });

export default {
  async fetch(request, env) {
    const url = new URL(request.url), p = url.pathname;
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    // the old site's files, until they are moved here
    if (p.startsWith("/content/")) return Response.redirect(`${env.OLD_SITE || OLD_SITE}${p}${url.search}`, 302);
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
    const r = await env.ASSETS.fetch(request);
    if (r.status === 404) { const { site } = await content(env, url); return html(env, notFound(site), 404, url.hostname); }
    const out = new Response(r.body, r);
    out.headers.set("x-content-type-options", "nosniff");
    if (p === "/lesson3d.html") out.headers.set("content-security-policy", PLAYER_POLICY);
    return out;
  },
};
