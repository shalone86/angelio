// The grown-up site (catholiccourses.org): its pages, what they may load, and that its copies are in step.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import worker, { forget, sitePolicy, PLAYER_POLICY } from "../worker/index.js";
import { curly, minutes } from "../worker/pages.js";
import { assets } from "../preview.mjs";
import { lesson3dFiles } from "../../tools/lesson3d-sync.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "..", ".."), PUB = path.join(HERE, "..", "public");
const { lessons } = JSON.parse(fs.readFileSync(path.join(PUB, "data", "lessons.json"), "utf8"));
const site = JSON.parse(fs.readFileSync(path.join(PUB, "data", "site.json"), "utf8"));
const get = (p, init) => worker.fetch(new Request(`https://catholiccourses.org${p}`, init), { ASSETS: assets });
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const shown = (t) => esc(curly(t));

/** Everything a page loads by itself (not the links a visitor may follow). */
const loads = (html) => [...html.matchAll(/<(?:script|img|iframe|link|source|audio|video)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].filter((m) => !/rel="canonical"/.test(m[0])).map((m) => m[1]);

test("the front page: every lesson, under its course, one tap from playing", async () => {
  forget();
  const r = await get("/"), html = await r.text();
  assert.equal(r.status, 200);
  assert.match(html, new RegExp(`<h1>${shown(site.title)}</h1>`));
  assert.ok(lessons.length >= 2, "the two approved grown-up lessons are there");
  for (const l of lessons) {
    assert.ok(html.includes(`href="/lesson/${l.slug}/"`), `${l.slug}: linked`);
    assert.ok(html.includes(`/thumbs/${l.slug}.jpg`) && fs.existsSync(path.join(PUB, "thumbs", `${l.slug}.jpg`)), `${l.slug}: its thumbnail`);
    assert.ok(site.courses.some((c) => c.slug === l.courseSlug), `${l.slug}: its course (${l.course}) is in site.json`);
  }
  assert.doesNotMatch(html, /sign in|newsletter|subscribe/i, "no sign-in, no newsletter (his choice)");
});

test("a new course's page: its lessons, at /topic/ like the old courses", async () => {
  for (const c of site.courses) {
    const mine = lessons.filter((l) => l.courseSlug === c.slug);
    const r = await get(`/topic/${c.slug}/`), html = await r.text();
    assert.equal(r.status, mine.length ? 200 : 404, c.slug);
    if (!mine.length) continue;
    assert.ok(html.includes(`<h1>${shown(c.title)}</h1>`), `${c.slug}: its title`);
    for (const l of mine) assert.ok(html.includes(`href="/lesson/${l.slug}/"`), `${c.slug}: lists ${l.slug}`);
    assert.ok((await (await get("/")).text()).includes(`href="/topic/${c.slug}/"`), `${c.slug}: the front page leads to it`);
    // its own thumbnail where courses are listed (his wish, Dec 22, 2026), not a lesson's
    const list = await (await get("/courses/")).text(), at = list.indexOf(`href="/topic/${c.slug}/"`), shot = /<img src="([^"]+)"/.exec(list.slice(at))[1];
    assert.ok(fs.existsSync(path.join(PUB, shot)), `${c.slug}: its picture ${shot} is there`);
    if (c.image) assert.equal(shot, c.image);
    assert.ok(!mine.some((l) => shot === `/thumbs/${l.slug}.jpg`) || !c.image, `${c.slug}: the list shows the course's own thumbnail`);
  }
});

test("a lesson page: the player, every quotation with its source, the questions, the next lesson", async () => {
  for (const l of lessons) {
    const r = await get(`/lesson/${l.slug}/`), html = await r.text();
    assert.equal(r.status, 200, l.slug);
    assert.ok(html.includes(`href="/topic/${l.courseSlug}/"`), `${l.slug}: leads back to its course`);
    assert.ok(html.includes(`<h1>${shown(l.title)}</h1>`) && html.includes(`data-lesson="${l.slug}"`), `${l.slug}: its title`);
    assert.ok(html.includes(`href="/lesson3d.html?src=media/${l.slug}.json"`), `${l.slug}: the picture leads to its click-along (also with scripts off)`);
    assert.ok(html.includes(`${minutes(l.seconds)} · ${l.questions.length} questions`), `${l.slug}: its length`);
    assert.ok(l.quotes.length >= 3 && l.questions.length >= 3, `${l.slug}: has quotations and questions`);
    for (const q of l.quotes) {
      assert.ok(html.includes(`<blockquote>${shown(q.text)}</blockquote>`), `${l.slug}: the quotation word for word: ${q.text.slice(0, 40)}`);
      assert.match(q.url, /^https:\/\//, `${l.slug}: ${q.cite} has a link`);
      assert.ok(html.includes(`<a href="${esc(q.url)}"`) && html.includes(`>${shown(q.cite)}</a>`), `${l.slug}: ${q.cite} links to its source`);
    }
    for (const q of l.questions) assert.ok(html.includes(`<li>${shown(q)}</li>`), `${l.slug}: the question ${q.slice(0, 40)}`);
    const mates = lessons.filter((x) => x.courseSlug === l.courseSlug);
    if (mates.length > 1) assert.ok(html.includes(`href="/lesson/${mates[(mates.indexOf(l) + 1) % mates.length].slug}/"`), `${l.slug}: the next lesson`);
  }
});

test("a page asks no other site for anything, has no script or style written inside it, and says so in its policy", async () => {
  for (const p of ["/", ...lessons.map((l) => `/lesson/${l.slug}/`), ...site.courses.map((c) => `/topic/${c.slug}/`), "/lesson/no-such-lesson/", "/no-such-page/"]) {
    const r = await get(p), html = await r.text();
    assert.equal(r.headers.get("content-security-policy"), sitePolicy(), p);
    for (const u of loads(html)) {
      assert.match(u, /^\/(?!\/)/, `${p} loads ${u}: only this site's own files`);
      assert.ok(u.startsWith("/content/") || fs.existsSync(path.join(PUB, u.split("?")[0])), `${p} loads ${u}, which is not in public/`);
    }
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>|<style\b|\sstyle="|\son[a-z]+="/, `${p}: nothing written inside the page`);
    assert.doesNotMatch(html, /\bAI\b|artificial intelligence|made by hand|hand-drawn/i, `${p}: no notes about how it was made`);
  }
  for (const f of ["css/site.css", "js/site.js", "js/quiz.js", "js/theme.js"]) assert.doesNotMatch(fs.readFileSync(path.join(PUB, f), "utf8"), /https?:\/\/|googletagmanager|gtag\(|analytics/i, `${f} names no other site`);
});

test("addresses: a lesson without its slash is sent on, a page that isn't there says so, only reading is allowed", async () => {
  const l = lessons[0];
  const r = await get(`/lesson/${l.slug}`);
  assert.equal(r.status, 301); assert.equal(new URL(r.headers.get("location")).pathname, `/lesson/${l.slug}/`);
  for (const p of ["/no-such-page/", "/lesson/no-such-lesson/", "/lesson/no-such-lesson", "/course/no-such-course/", "/topic/no-such-course/", "/blog/constructor/", "/course/the-seven-sacraments/", `/${l.slug}/`]) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get("/css/no-such-file.css")).status, 404);
  assert.equal((await get("/", { method: "POST" })).status, 405);
  const css = await get("/css/site.css");
  assert.equal(css.status, 200); assert.match(css.headers.get("content-type"), /text\/css/);
});

test("light is the missal page, dark is candlelight, and the button's choice is the same set of colors", () => {
  const css = fs.readFileSync(path.join(PUB, "css", "site.css"), "utf8");
  const block = (re) => css.match(re)?.[1].replace(/\s+/g, " ").trim();
  const light = block(/^:root \{([^}]+)\}/m), byDevice = block(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]+)\}/), byButton = block(/^:root\[data-theme="dark"\] \{([^}]+)\}/m);
  assert.match(light, /--page: #f1e6cc/); assert.match(light, /--accent: #b3231d/);
  assert.match(byDevice, /--page: #0e0805/); assert.match(byDevice, /--accent: #e0aa4a/);
  assert.equal(byButton, byDevice, "the two candlelight blocks are the same");
  for (const f of ["spectral-400", "spectral-500", "spectral-600", "spectral-500-italic"]) assert.ok(css.includes(`/fonts/${f}.woff2`) && fs.statSync(path.join(PUB, "fonts", `${f}.woff2`)).size > 5000, `${f}: the letters are the site's own files`);
  assert.ok(fs.existsSync(path.join(PUB, "fonts", "Spectral-OFL.txt")), "the letters' licence goes with them");
});

test("the lesson player is the workshop's, in step, and asks Google for nothing", async () => {
  const files = lesson3dFiles({ fonts: false });
  for (const [rel, text] of Object.entries(files)) {
    const f = path.join(PUB, rel);
    assert.ok(fs.existsSync(f) && fs.readFileSync(f, "utf8") === text, `courses/public/${rel} differs from the workshop's: run node tools/lesson3d-sync.mjs`);
  }
  assert.doesNotMatch(files["lesson3d.html"], /fonts\.(googleapis|gstatic)\.com|cdnjs/, "no other server");
  const r = await get("/lesson3d.html?src=media/confession.json");
  assert.equal(r.status, 200); assert.equal(r.headers.get("content-security-policy"), PLAYER_POLICY);
  assert.doesNotMatch(PLAYER_POLICY, /https?:|unsafe-eval/);
});

test("what a visitor has finished stays in the browser: the page only believes its own player", () => {
  const js = fs.readFileSync(path.join(PUB, "js", "site.js"), "utf8");
  assert.match(js, /e\.origin !== location\.origin \|\| e\.source !== frame\.contentWindow/);
  assert.match(js, /localStorage/); assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|document\.cookie/, "nothing about a visitor is sent anywhere");
});

test("lessons.json is what the workshop's approved lessons give", { skip: !fs.existsSync(path.join(ROOT, "workshop", "node_modules", "yaml")) && "workshop packages not installed" }, () => {
  execFileSync(process.execPath, [path.join(HERE, "..", "lessons.mjs"), "--check"], { stdio: "pipe" });
});

test("the Worker's name is not his other site's", () => {
  const w = fs.readFileSync(path.join(HERE, "..", "wrangler.jsonc"), "utf8");
  assert.match(w, /"name": "courses-site"/); assert.doesNotMatch(w, /"name": "catholic-courses"/);
  assert.doesNotMatch(w, /"routes?"|custom_domain/, "no address yet: a deploy reaches only the test address until he says to switch");
  assert.match(w, /"html_handling": "none"/, "the player page stays at /lesson3d.html, under its content policy");
});
