// catholiccourses.org, the new site (docs/wip/courses-revamp.md): plain pages made here from the site's content, and
// the files in public/ (styles, the lesson player, each lesson's click-along and voice). No sign-in, no newsletter,
// nothing kept about a visitor on a server: what someone has finished stays in their own browser (js/site.js).
import { home, coursePage, lessonPage, notFound } from "./pages.js";

// What a page may load: only this site. The pages have no script or style written inside them.
export const SITE_POLICY = "default-src 'self'; img-src 'self' data:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
// The lesson player (lesson3d.html, the workshop's page) has its start-up script and styles inside it, unpacks its
// letters from the lesson kit, and reads sound it has already fetched.
export const PLAYER_POLICY = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

let kept = null;                                                       // the content, read again after a minute
async function content(env, url) {
  if (kept && Date.now() - kept.at < 60000) return kept;
  const get = async (f) => { const r = await env.ASSETS.fetch(new Request(new URL(f, url))); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
  const [site, data] = await Promise.all([get("/data/site.json"), get("/data/lessons.json")]);
  return (kept = { at: Date.now(), site, lessons: data.lessons });
}
/** Forget the content that was read (tests). */
export const forget = () => { kept = null; };

const html = (body, status = 200) => new Response(body, { status, headers: {
  "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", "content-security-policy": SITE_POLICY,
  "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
} });

export default {
  async fetch(request, env) {
    const url = new URL(request.url), p = url.pathname;
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    // the pages, at the old site's addresses: /, /lesson/<name>/, /course/<name>/ (without the last slash: sent on)
    const m = /^\/(lesson|course)\/([a-z0-9][a-z0-9_-]*)(\/?)$/.exec(p);
    if (p === "/" || m) {
      const { site, lessons } = await content(env, url);
      if (!m) return html(home(site, lessons));
      const [, kind, slug, slash] = m;
      const l = kind === "lesson" && lessons.find((x) => x.slug === slug);
      const c = kind === "course" && site.courses.find((x) => x.slug === slug && lessons.some((y) => y.courseSlug === slug));
      if (!l && !c) return html(notFound(site), 404);
      if (!slash) return Response.redirect(new URL(`${p}/${url.search}`, url), 301);
      return html(l ? lessonPage(site, lessons, l) : coursePage(site, lessons, c));
    }
    const r = await env.ASSETS.fetch(request);
    if (r.status === 404) { const { site } = await content(env, url); return html(notFound(site), 404); }
    const out = new Response(r.body, r);
    out.headers.set("x-content-type-options", "nosniff");
    if (p === "/lesson3d.html") out.headers.set("content-security-policy", PLAYER_POLICY);
    return out;
  },
};
