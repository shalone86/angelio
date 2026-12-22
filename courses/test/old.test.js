// The old site, brought over: every one of its addresses still answers, nothing was lost on the way in, and its pages
// keep the new site's rules (nothing written inside a page, only the allowed tags, no sign-in, no notes on how it was made).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker, { sitePolicy } from "../worker/index.js";
import { assets } from "../preview.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(HERE, "..", "public"), OLD = path.join(PUB, "data", "old");
const json = (...p) => JSON.parse(fs.readFileSync(path.join(OLD, ...p), "utf8"));
const index = json("index.json");
const urls = fs.readFileSync(path.join(HERE, "..", "old-site", "urls.txt"), "utf8").trim().split("\n");
const SENT_ON = { "/home-v2/": "/", "/home-v3/": "/", "/offline/": "/", "/lesson/": "/courses/", "/topics/": "/courses/" };
const get = (p) => worker.fetch(new Request(`https://catholiccourses.org${p}`), { ASSETS: assets, OLD_SITE: "https://catholiccourses.org" });
const files = ["lesson", "course", "blog", "page"].flatMap((kind) => fs.readdirSync(path.join(OLD, kind)).map((f) => ({ kind, ...json(kind, f) })));
const all = (blocks) => blocks.flatMap((b) => [b, ...(b.blocks ? all(b.blocks) : [])]);

const pages = new Map();                                                // each address, asked once
for (const u of urls) { const r = await get(u); pages.set(u, { status: r.status, location: r.headers.get("location"), policy: r.headers.get("content-security-policy"), html: await r.text() }); }
const shown = [...pages].filter(([u]) => !SENT_ON[u]);

test("every address of the old site answers, or is sent on on purpose", async () => {
  assert.equal(urls.length, 216);
  for (const [u, r] of pages) {
    if (!SENT_ON[u]) { assert.equal(r.status, 200, u); continue; }
    assert.equal(r.status, 301, u); assert.equal(new URL(r.location).pathname, SENT_ON[u], u);
  }
  for (const [from, to] of [["/topic/what-is-lent", "/topic/what-is-lent/"], ["/about", "/about/"], ["/home-v2", "/"]]) {
    const r = await get(from); assert.equal(r.status, 301, from); assert.equal(new URL(r.headers.get("location")).pathname, to);
  }
});

test("nothing was lost on the way in", () => {
  const n = (kind) => Object.keys(index.posts[kind]).length;
  assert.deepEqual([n("lesson"), n("course"), n("blog")], [114, 53, 4]);
  for (const kind of ["lesson", "course", "blog"]) assert.equal(files.filter((f) => f.kind === kind).length, n(kind), kind);
  assert.equal(index.topics.length, 30);
  const real = index.topics.filter((t) => t.items.length);
  assert.equal(real.length, 24);
  assert.deepEqual([...index.order].sort(), real.map((t) => t.slug).sort(), "every course is in the list order");
  // 111 quizzes and 460 questions in the lessons and course posts, and one more on a blog post
  const quizzes = (kinds) => files.filter((f) => kinds.includes(f.kind) && f.quiz);
  for (const [kinds, count, questions] of [[["lesson", "course"], 111, 460], [["blog"], 1, 4]]) {
    assert.equal(quizzes(kinds).length, count);
    assert.equal(quizzes(kinds).reduce((a, f) => a + f.quiz.questions.length, 0), questions);
  }
  for (const f of files) for (const q of f.quiz?.questions ?? []) {
    assert.ok(q.question && q.why, f.slug);
    if (q.type === "choice") assert.ok(q.options[q.answer], `${f.slug}: ${q.question}`);
    else if (q.type === "truefalse") assert.equal(typeof q.answer, "boolean", f.slug);
    else assert.ok(q.type === "blank" && q.accept.length, `${f.slug}: ${q.question}`);
  }
});

test("every course lists things that are there, and shows them in order", () => {
  for (const t of index.topics) {
    const html = pages.get(`/topic/${t.slug}/`).html;
    let at = 0;
    for (const x of t.items) {
      assert.ok(index.posts[x.kind][x.slug], `${t.slug}: ${x.kind}/${x.slug}`);
      at = html.indexOf(`href="/${x.kind}/${x.slug}/"`, at + 1);
      assert.ok(at > 0, `${t.slug}: lists ${x.slug}, in order`);
    }
  }
  for (const c of index.categories) {
    const html = pages.get(`/topic/${c.slug}/`).html;
    assert.ok(c.list.length, c.slug);
    for (const x of c.list) assert.ok(html.includes(`href="/${x.kind}/${x.slug}/"`), `${c.slug}: ${x.slug}`);
  }
});

test("the stored words carry only the allowed tags", () => {
  const tag = /<\/?(strong|b|em|i|u|s|sup|sub|code)>|<br>|<\/a>|<a href="(https?:\/\/|mailto:|\/(?!\/))[^"<>]*">/g;
  for (const f of files) {
    for (const b of all(f.blocks)) {
      for (const h of [b.html, b.caption, ...(b.items ?? [])].filter((x) => x !== undefined)) assert.doesNotMatch(h.replace(tag, ""), /[<>]/, `${f.kind}/${f.slug}: ${h.slice(0, 200)}`);
      for (const u of [b.src, b.poster, b.url, b.image].filter(Boolean)) assert.match(u, /^(https:\/\/|http:\/\/|mailto:|\/(?!\/))/, `${f.kind}/${f.slug}: ${u}`);
      if (["img", "video", "audio"].includes(b.t)) assert.match(b.src, /^\/content\//, `${f.kind}/${f.slug}: its own files`);
    }
  }
});

test("no page has anything written inside it, or speaks of signing in, a newsletter, or how it was made", () => {
  for (const [u, r] of shown) {
    assert.doesNotMatch(r.html, /<script(?![^>]*\bsrc=)[^>]*>|<style\b|<[^>]*\sstyle=|<[^>]*\son[a-z]+=|<iframe\b/i, u);
    assert.doesNotMatch(r.html, /sign[ -]?(in|up)\b|newsletter|subscri(be|ption)|#\/portal/i, u);
    assert.doesNotMatch(r.html, /\bAI\b|AI[- ]generated|artificial intelligence|drawn by hand|made by hand|hand-drawn/, u);
  }
});

test("the content policy: this site, the old server's files, and the three video services", () => {
  const want = ["img-src 'self' data: https://catholiccourses.org", "media-src 'self' https://catholiccourses.org", "frame-src 'self' https://www.youtube-nocookie.com https://iframe.mediadelivery.net https://videos.sproutvideo.com", "default-src 'self'"];
  for (const [u, r] of shown) {
    assert.equal(r.policy, sitePolicy("https://catholiccourses.org"), u);
    for (const line of want) assert.ok(r.policy.split("; ").includes(line), line);
    assert.doesNotMatch(r.policy, /unsafe|script-src/);
  }
  assert.ok(sitePolicy("https://old.example").includes("media-src 'self' https://old.example;"), "made from OLD_SITE");
});

test("another service's video is not loaded until it is tapped", () => {
  const with_ = files.filter((f) => all(f.blocks).some((b) => b.t === "embed"));
  assert.ok(with_.length > 30);
  for (const f of with_) assert.match(pages.get(`/${f.kind}/${f.slug}/`).html, /<a class="shot" href="https:\/\/(www\.youtube-nocookie\.com|iframe\.mediadelivery\.net|videos\.sproutvideo\.com)\/[^"]+" data-embed/, f.slug);
});

test("the old server still has the files: /content/ is sent on to it", async () => {
  const r = await get("/content/media/2023/03/a.mp4?v=1");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "https://catholiccourses.org/content/media/2023/03/a.mp4?v=1");
});

test("a finished quiz is kept in this browser only, in the shape the other pages read", () => {
  const js = fs.readFileSync(path.join(PUB, "js", "quiz.js"), "utf8");
  assert.match(js, /"courses:v1"/); assert.match(js, /\{ at: .*right: right, total: items\.length \}/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|document\.cookie/);
});
