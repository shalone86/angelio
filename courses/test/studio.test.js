// The Studio's server side: the key, what may be saved, that a save shows on the site, and that nothing of the Studio's
// can be read without the key.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker, { forget, sitePolicy } from "../worker/index.js";
import { forgetKeys } from "../worker/studio.js";
import { checkSite, checkIndex, checkPost, inlineOk } from "../worker/check.js";
import { assets } from "../preview.mjs";
import { fakeBucket } from "./fake-bucket.mjs";

const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public"), OLD = path.join(PUB, "data", "old");
const read = (...p) => JSON.parse(fs.readFileSync(path.join(PUB, "data", ...p), "utf8"));
const index = read("old", "index.json");
const KEY = "test-key";

/** A site of its own: empty storage, the key in a secret. */
function fresh(more = {}) {
  forget(); forgetKeys();
  const env = { ASSETS: assets, MEDIA: fakeBucket(), ADMIN_KEY: KEY, ...more };
  const ask = async (p, { method = "GET", body, key = KEY, headers = {}, raw } = {}) => {
    const r = await worker.fetch(new Request(`https://catholiccourses.org${p}`, { method, headers: { ...(key ? { "x-admin-key": key } : {}), ...headers }, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)) }), env);
    const type = r.headers.get("content-type") ?? "";
    return { status: r.status, headers: r.headers, ...(type.includes("json") ? { json: await r.json() } : { text: await r.text() }) };
  };
  const all = async () => (await ask("/api/studio/all")).json;
  const post = async (kind, slug) => (await ask(`/api/studio/post?kind=${kind}&slug=${slug}`)).json;
  const save = (kind, slug, data, base) => ask(`/api/studio/post?kind=${kind}&slug=${slug}&base=${base}`, { method: "POST", body: data });
  return { env, ask, all, post, save };
}
const course = index.topics.find((t) => t.slug === "what-is-lent"), [first, second, third] = course.items.slice(1);  // (the first is a long read; these three are lessons)
const newPost = (slug, more = {}) => ({ slug, title: "A new one", topic: course.slug, date: "2026-12-22", image: "", about: "", blocks: [{ t: "p", html: "Fresh words." }], quiz: null, ...more });

test("without the key, or with a wrong one: nothing, and slowly", async () => {
  const { ask } = fresh();
  for (const key of ["", "nope"]) {
    const at = Date.now(), r = await ask("/api/studio/all", { key });
    assert.equal(r.status, 401); assert.deepEqual(r.json, { error: "wrong key" });
    assert.ok(Date.now() - at >= 700, "a guess costs time");
  }
  for (const p of ["/api/studio/post?kind=lesson&slug=" + first.slug, "/api/studio/history?doc=index", "/api/studio/version?doc=site&key=x", "/api/studio/nothing"]) {
    const r = await ask(p, { key: "" });
    assert.equal(r.status, 401, p); assert.deepEqual(Object.keys(r.json), ["error"], p);
    assert.equal(r.headers.get("cache-control"), "no-store"); assert.equal(r.headers.get("x-robots-tag"), "noindex");
  }
});

test("the right key: the site's own secret, or what his Angelio Worker says (asked once)", async () => {
  assert.equal((await fresh().ask("/api/studio/all")).status, 200);
  const asked = [];
  const ANGELIO = { fetch: async (u, o) => { asked.push(u); return new Response("{}", { status: o.headers["x-admin-key"] === "his" ? 200 : 401 }); } };
  const { ask } = fresh({ ADMIN_KEY: undefined, ANGELIO });
  assert.equal((await ask("/api/studio/all", { key: "his" })).status, 200);
  assert.equal((await ask("/api/studio/all", { key: "his" })).status, 200);
  assert.deepEqual(asked, ["https://angelio.org/api/admin/codes"]);
  assert.equal((await ask("/api/studio/all", { key: "not his" })).status, 401);
  const down = fresh({ ADMIN_KEY: undefined, ANGELIO: { fetch: async () => { throw new Error("down"); } } });
  assert.equal((await down.ask("/api/studio/all")).status, 503);
});

test("nothing set up: it says so", async () => {
  assert.equal((await fresh({ ADMIN_KEY: undefined }).ask("/api/studio/all")).status, 503);
  assert.equal((await fresh({ MEDIA: undefined }).ask("/api/studio/all")).status, 503);
});

test("at first the Studio shows the copies bundled with the site", async () => {
  const { all, post } = fresh();
  const a = await all();
  assert.equal(a.siteVersion, "app"); assert.equal(a.indexVersion, "app");
  assert.deepEqual(a.site, read("site.json")); assert.deepEqual(a.index, index);
  assert.ok(a.lessons.some((l) => l.slug === "confession" && l.title && l.courseSlug));
  const p = await post("lesson", first.slug);
  assert.equal(p.version, "app"); assert.equal(p.post.slug, first.slug);
});

test("every bundled document passes the check", () => {
  assert.deepEqual(checkSite(read("site.json")).errors, []);
  assert.deepEqual(checkIndex(index).errors, []);
  let n = 0;
  for (const kind of ["lesson", "course", "blog", "page"]) for (const f of fs.readdirSync(path.join(OLD, kind))) { n++; assert.deepEqual(checkPost(read("old", kind, f), kind).errors, [], `${kind}/${f}`); }
  assert.equal(n, 177);
});

test("saving the front page changes it, keeps the old version, and refuses a stale one", async () => {
  const { ask, all } = fresh();
  const a = await all(), site = { ...a.site, title: "Courses, renamed" };
  const r = await ask("/api/studio/site?base=app", { method: "POST", body: site });
  assert.equal(r.status, 200); assert.ok(r.json.version);
  assert.match((await ask("/")).text, /<h1>Courses, renamed<\/h1>/);
  assert.equal((await all()).siteVersion, r.json.version);
  const h = (await ask("/api/studio/history?doc=site")).json.versions;
  assert.equal(h.length, 1);
  assert.equal((await ask(`/api/studio/version?doc=site&key=${h[0].key}`)).json.title, a.site.title);
  assert.equal((await ask("/api/studio/version?doc=site&key=..%2F..%2Fsite.json")).status, 400);
  assert.equal((await ask("/api/studio/history?doc=post/lesson/..%2F..")).status, 400);
  for (const base of ["app", "", "e999"]) {
    const no = await ask(`/api/studio/site?base=${base}`, { method: "POST", body: site });
    assert.equal(no.status, 409, base); assert.match(no.json.error, /changed somewhere else/);
  }
});

test("what may not be saved, with a reason that can be read", async () => {
  const { save, ask, env } = fresh();
  const base = newPost(first.slug), q = { type: "choice", question: "Q?", options: ["a", "b"], answer: 0, why: "w" };
  const bad = {
    "a script": { blocks: [{ t: "p", html: "<script>alert(1)</script>" }] },
    "onclick": { blocks: [{ t: "p", html: '<a href="/x" onclick="alert(1)">x</a>' }] },
    "javascript link": { blocks: [{ t: "p", html: '<a href="javascript:alert(1)">x</a>' }] },
    "a coded javascript link": { blocks: [{ t: "p", html: '<a href="javascript&#58;alert(1)">x</a>' }] },
    "out of the paragraph": { blocks: [{ t: "p", html: "</p><div>" }] },
    "left open": { blocks: [{ t: "p", html: '<a href="/x">open' }] },
    "unknown block": { blocks: [{ t: "html", html: "x" }] },
    "unknown key": { blocks: [{ t: "p", html: "x", class: "y" }] },
    "data picture": { blocks: [{ t: "img", src: "data:image/png;base64,xx", alt: "" }] },
    "other host": { blocks: [{ t: "embed", host: "youtube", src: "https://evil.example/embed/x" }] },
    "no-slash address": { blocks: [{ t: "video", src: "//evil.example/v.mp4" }] },
    "javascript card": { blocks: [{ t: "bookmark", url: "javascript:alert(1)", title: "x" }] },
    "answer out of range": { quiz: { questions: [{ ...q, answer: 2 }] } },
    "unknown question": { quiz: { questions: [{ type: "essay", question: "Q", why: "" }] } },
    "bad date": { date: "yesterday" },
  };
  for (const [name, change] of Object.entries(bad)) {
    const r = await save("lesson", first.slug, { ...base, ...change }, "app");
    assert.equal(r.status, 400, name); assert.ok(r.json.errors.length && r.json.errors.every((e) => e.includes(":")), name);
  }
  assert.equal((await save("lesson", "Bad Slug", { ...base, slug: "Bad Slug" }, "new")).status, 400);
  assert.equal((await save("lesson", "__proto__", { ...base, slug: "__proto__" }, "new")).status, 400);
  assert.equal((await save("lesson", "other", base, "new")).status, 400, "the name must match");
  assert.equal((await save("lesson", first.slug, base, "new")).status, 409, "the name is taken");
  assert.equal((await save("lesson", "confession", newPost("confession"), "new")).status, 409, "a 3D lesson has it");
  assert.equal((await ask(`/api/studio/post?kind=lesson&slug=${first.slug}&base=app`, { method: "POST", raw: "x".repeat(2 * 1024 * 1024 + 1) })).status, 413);
  assert.equal((await ask("/api/studio/post?kind=lesson&slug=none-such")).status, 404);
  const broken = structuredClone(index); broken.topics[6].items.push({ kind: "lesson", slug: "nowhere", title: "x" });
  assert.equal((await ask("/api/studio/index?base=app", { method: "POST", body: broken })).status, 400);
  assert.deepEqual(env.MEDIA.keys(), [], "nothing was stored");
  assert.equal(inlineOk('a <strong>b</strong><br> <a href="https://x.example/?a=1&amp;b=2">c</a> 2 > 1'), "");
});

test("saving a post updates the lists, the titles in its course, and the page", async () => {
  const { ask, all, post, save } = fresh();
  const p = (await post("lesson", first.slug)).post;
  const changed = { ...p, title: "Renamed lesson", blocks: [{ t: "p", html: "Entirely <strong>new</strong> words." }, { t: "toggle", title: "More", blocks: [{ t: "video", src: "/content/studio/2026/12/a-abc123.mp4" }] }], quiz: { questions: [{ type: "truefalse", question: "Is it so?", answer: true, why: "It is." }] } };
  const r = await save("lesson", first.slug, changed, "app");
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.index.posts.lesson[first.slug], { title: "Renamed lesson", topic: p.topic, date: p.date, quiz: 1, video: true });
  assert.equal(r.json.index.topics.find((t) => t.slug === course.slug).items[1].title, "Renamed lesson");
  assert.equal((await all()).indexVersion, r.json.indexVersion);
  const page = (await ask(`/lesson/${first.slug}/`)).text;
  assert.match(page, /Entirely <strong>new<\/strong> words\./); assert.match(page, /Is it so\?/);
  assert.match((await ask(`/topic/${course.slug}/`)).text, /Renamed lesson/);
  assert.equal((await save("lesson", first.slug, changed, "app")).status, 409);
  assert.equal((await save("lesson", first.slug, { ...changed, quiz: null }, r.json.version)).status, 200);
  assert.equal((await ask("/api/studio/history?doc=post/lesson/" + first.slug)).json.versions.length, 2);
});

test("a new post added to a course answers and is listed; a plain page's title follows", async () => {
  const { ask, post, save } = fresh();
  assert.equal((await ask("/lesson/a-new-one/")).status, 404);
  const r = await save("lesson", "a-new-one", newPost("a-new-one"), "new");
  assert.equal(r.status, 200); assert.equal(r.json.index.posts.lesson["a-new-one"].quiz, 0);
  assert.equal((await ask("/lesson/a-new-one/")).status, 200);
  assert.match((await ask(`/topic/${course.slug}/`)).text, /href="\/lesson\/a-new-one\/"/);
  const about = (await post("page", "about")).post;
  const done = await save("page", "about", { ...about, title: "About us" }, "app");
  assert.equal(done.json.index.pages.find((x) => x.slug === "about").title, "About us");
  assert.match((await ask("/about/")).text, /<h1>About us<\/h1>/);
});

test("hidden: a post or a course is gone from the site, and comes back", async () => {
  const { ask, all } = fresh();
  const hide = (kind, slug, hidden) => ask(`/api/studio/hide?kind=${kind}&slug=${slug}&hidden=${hidden}`, { method: "POST" });
  assert.equal((await hide(second.kind, second.slug, true)).status, 200);
  assert.equal((await ask(`/${second.kind}/${second.slug}/`)).status, 404);
  assert.doesNotMatch((await ask(`/topic/${course.slug}/`)).text, new RegExp(`/${second.kind}/${second.slug}/`));
  assert.doesNotMatch((await ask(`/${first.kind}/${first.slug}/`)).text, new RegExp(`href="/${second.kind}/${second.slug}/"`), "not the next one");
  assert.match((await ask(`/${first.kind}/${first.slug}/`)).text, new RegExp(`href="/${third.kind}/${third.slug}/"`));
  assert.doesNotMatch((await ask("/my-learning/")).text, new RegExp(`/${second.kind}/${second.slug}/`));
  assert.equal((await all()).index.posts[second.kind][second.slug].hidden, true, "the Studio still sees it");
  await hide(second.kind, second.slug, false);
  assert.equal((await ask(`/${second.kind}/${second.slug}/`)).status, 200);

  assert.equal((await hide("topic", course.slug, true)).status, 200);
  assert.equal((await ask(`/topic/${course.slug}/`)).status, 404);
  assert.doesNotMatch((await ask("/courses/")).text, new RegExp(`/topic/${course.slug}/`));
  assert.doesNotMatch((await ask("/topic/_catholic-faith/")).text, new RegExp(`/topic/${course.slug}/`));
  assert.equal((await ask(`/${first.kind}/${first.slug}/`)).status, 200, "its lessons stay");
  assert.equal((await hide("topic", "no-such", true)).status, 404);
  assert.equal((await ask("/api/studio/history?doc=index")).json.versions.length, 3);
});

test("nothing of the Studio's can be fetched as a file", async () => {
  const { ask } = fresh();
  await ask("/api/studio/site?base=app", { method: "POST", body: read("site.json") });
  for (const p of ["/studio/site.json", "/content/studio/site.json", "/content/../studio/site.json", "/content/%2e%2e/studio/site.json", "/content/..%2Fstudio%2Fsite.json", "/content/%2E%2E%2Fstudio/site.json", "/content//studio/site.json", "/content/%2Fstudio/site.json", "/content\\..\\studio\\site.json", "//studio/site.json"]) {
    const r = await ask(p, { key: "" });
    assert.ok(r.status === 404 || r.status === 400, `${p}: ${r.status}`);
  }
});

test("uploads: in parts, then served; a wrong type or a bad name is refused", async () => {
  const { ask } = fresh();
  const start = (await ask("/api/studio/upload/start", { method: "POST", body: { name: "My Film ..final.MOV", type: "video/mp4" } })).json;
  assert.match(start.key, /^content\/studio\/\d{4}\/\d{2}\/my-film-final-[0-9a-f]{6}\.mp4$/); assert.equal(start.url, `/${start.key}`);
  const q = `key=${encodeURIComponent(start.key)}&uploadId=${start.uploadId}`, parts = [];
  for (const [n, raw] of [[1, "01234"], [2, "56789"]]) parts.push((await ask(`/api/studio/upload/part?${q}&n=${n}`, { method: "PUT", raw })).json);
  assert.equal((await ask(`/api/studio/upload/done?${q}`, { method: "POST", body: { parts } })).status, 200);
  const file = await ask(start.url, { key: "" });
  assert.equal(file.status, 200); assert.equal(file.text, "0123456789"); assert.equal(file.headers.get("content-type"), "video/mp4");
  assert.equal((await ask("/api/studio/upload/start", { method: "POST", body: { name: "x.html", type: "text/html" } })).status, 400);
  for (const key of ["studio/site.json", "content/studio/2026/12/../../../studio/site.json", "content/media/a.mp4"]) {
    assert.equal((await ask(`/api/studio/upload/part?key=${encodeURIComponent(key)}&uploadId=u1&n=1`, { method: "PUT", raw: "x" })).status, 400, key);
  }
  const two = (await ask("/api/studio/upload/start", { method: "POST", body: { name: "a", type: "image/png" } })).json;
  assert.equal((await ask(`/api/studio/upload/abort?key=${encodeURIComponent(two.key)}&uploadId=${two.uploadId}`, { method: "POST" })).status, 200);
});

test("the Studio page: the site's policy, kept out of search, nothing written inside it", async () => {
  const { ask } = fresh();
  const to = await ask("/studio", { key: "" });
  assert.equal(to.status, 301); assert.equal(new URL(to.headers.get("location")).pathname, "/studio/");
  const r = await ask("/studio/", { key: "" });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-security-policy"), sitePolicy());
  assert.equal(r.headers.get("x-robots-tag"), "noindex"); assert.equal(r.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(r.text, /<script(?![^>]*\bsrc=)[^>]*>|<style\b|\sstyle=|\son[a-z]+=|https?:\/\/|\bAI\b/i);
  for (const f of ["js/studio.js", "css/studio.css"]) assert.doesNotMatch(fs.readFileSync(path.join(PUB, f), "utf8"), /style="|@import|\bAI\b|eval\(/, f);
  assert.equal((await ask("/studio/%69ndex.html", { key: "" })).headers.get("content-security-policy"), sitePolicy());
});

test("anywhere but the Studio's calls, only reading is allowed", async () => {
  const { ask } = fresh();
  for (const p of ["/", "/studio/", "/content/x", "/api/other", "/data/site.json"]) assert.equal((await ask(p, { method: "POST" })).status, 405, p);
  assert.equal((await ask("/api/studio/all", { method: "DELETE" })).status, 405);
});

test("a 3D course the lesson script adds later still shows after a save in the Studio; a renamed one is renamed on its lessons", async () => {
  const { ask, all } = fresh(), a = await all(), [c] = a.site.courses;
  // he saves the front page while the Studio's copy knows no 3D course (as if the course was added to the site afterwards)
  assert.equal((await ask(`/api/studio/site?base=${a.siteVersion}`, { method: "POST", body: { ...a.site, title: "Saved first", courses: [] } })).status, 200);
  assert.ok((await ask("/")).text.includes(`href="/topic/${c.slug}/"`), "the front page still leads to it");
  assert.equal((await ask(`/topic/${c.slug}/`)).status, 200);
  const b = await all();
  assert.deepEqual(b.site.courses.map((x) => x.slug), [c.slug], "and the Studio lists it");
  assert.equal((await ask(`/api/studio/site?base=${b.siteVersion}`, { method: "POST", body: { ...b.site, courses: [{ ...c, title: "The Sacraments, Renamed" }] } })).status, 200);
  const lesson = read("lessons.json").lessons.find((l) => l.courseSlug === c.slug);
  assert.ok((await ask(`/lesson/${lesson.slug}/`)).text.includes("The Sacraments, Renamed"), "its lessons name the course as he renamed it");
});

test("the content files are not served as files (a hidden lesson's words can't be read that way)", async () => {
  const { ask } = fresh();
  for (const p of ["/data/site.json", "/data/lessons.json", "/data/old/index.json", `/data/old/lesson/${first.slug}.json`]) assert.equal((await ask(p, { key: "" })).status, 404, p);
  assert.equal((await ask(`/lesson/${first.slug}/`, { key: "" })).status, 200, "the page itself still answers");
});
