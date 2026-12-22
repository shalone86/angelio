// One-time tool: the old Ghost site's public pages (downloaded, one file each) become the content of the new one.
//   node courses/old-site/import.cjs <folder of downloaded pages>
// Writes public/data/old/ (index.json and one file per post and plain page) and old-site/urls.txt, prints what it
// left out, and fails if the counts are not the ones the old site had. Chromium only reads the HTML: its scripts
// never run and nothing is fetched.
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");

const HERE = __dirname, OUT = path.join(HERE, "..", "public", "data", "old"), from = process.argv[2];
if (!from) { console.error("usage: node courses/old-site/import.cjs <folder of downloaded pages>"); process.exit(1); }

const PLAIN = ["about", "donate", "files", "copyright", "kids", "data"];          // (/offline is not kept: this site has no offline mode)
// Two old pages were another service shown in a frame (a donation form, a visitor-numbers chart). The new site loads
// neither, so they are plain pages that say what is so. The kids page (his words, Dec 22, 2026: "I don't think I'll
// keep kids videos on here anyway, I'll just link to Angelio for that") is a link to Angelio.
const INSTEAD = {
  kids: [{ t: "p", html: "The songs, videos, games and quizzes for children are on Angelio, and they are free." }, { t: "p", html: '<a href="https://angelio.org/">Go to Angelio</a>' }],
  donate: [{ t: "p", html: '<a href="https://donorbox.org/help-keep-sdcason-com-free-2">Donate through Donorbox</a>' }],
  data: [{ t: "p", html: "This site does not count visitors, so there are no numbers to show here." }],
};
// The kids page's two buttons led to addresses the old site did not have (kept: other pages may still link there).
const MOVED = { "/topic/catholic-kids-songs/": "/courses/", "/topic/catholic-courses-for-kids/": "/courses/" };

/** Runs inside the page. Everything it needs is inside it. */
function read(MOVED) {
  const dropped = {};
  const drop = (kind, n = 1) => { dropped[kind] = (dropped[kind] || 0) + n; };
  const OURS = /^(www\.)?catholiccourses\.org$|^courses\.sdcason\.com$/;
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  /** A link or file address as the new site writes it, or "" if it may not be kept. */
  const link = (raw) => {
    if (!raw || raw.startsWith("#")) return "";
    let u; try { u = new URL(raw, "https://catholiccourses.org/"); } catch { return ""; }
    if (u.protocol === "mailto:") return u.href;
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    if (u.searchParams.get("ref") === "catholiccourses.org") u.searchParams.delete("ref");
    if (OURS.test(u.hostname)) { const p = MOVED[u.pathname] || u.pathname; return p + u.search + u.hash; }
    return u.href;
  };
  // His other site, sdcason.com, holds a few files the old pages used. Its pictures are on the old site's server too,
  // at the same paths, but for two; those and its sound files are only there, so they stay links to it (below).
  const picture = (raw) => link(raw).replace(/^https:\/\/sdcason\.com(?=\/content\/images\/(?!2023\/03\/(download--2-\.png|Adam_-_Eve_01b\.jpg)))/, "").replace(/^(\/content\/images\/)size\/w\d+\/(format\/webp\/)?/, "$1");

  const TAGS = new Set(["STRONG", "B", "EM", "I", "U", "S", "SUP", "SUB", "CODE"]);
  const inline = (node) => [...node.childNodes].map((n) => {
    if (n.nodeType === 3) return esc(n.textContent);
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|SVG|BUTTON|IMG|IFRAME|VIDEO)$/i.test(n.tagName)) return "";
    if (n.tagName === "BR") return "<br>";
    const inner = inline(n);
    if (n.tagName === "A") {
      const href = link(n.getAttribute("href"));
      if (!href && n.textContent.trim()) drop(`link removed, words kept (${(n.getAttribute("href") || "no address").replace(/(#\/portal).*/, "$1 membership")})`);
      return href && inner.trim() ? `<a href="${esc(href)}">${inner}</a>` : inner;
    }
    if (TAGS.has(n.tagName)) return inner ? `<${n.tagName.toLowerCase()}>${inner}</${n.tagName.toLowerCase()}>` : "";
    if (n.tagName === "P" || n.tagName === "DIV") return inner + "<br><br>";
    return inner;
  }).join("");
  const tidy = (h) => h.replace(/^(\s|<br>)+|(\s|<br>)+$/g, "");
  const words = (h) => h.replace(/<[^>]+>|&nbsp;/g, "").trim();
  const clean = (node) => (node ? tidy(inline(node)) : "");
  const said = (e) => (e ? e.textContent.trim() : "");

  const image = (img, caption) => {
    const src = picture(img.getAttribute("src"));
    if (!src.startsWith("/")) {                                        // the site shows no other site's pictures: a link, and its caption
      if (!src) return drop("picture with no address");
      drop("picture from another site, kept as a link");
      const at = new URL(src).hostname.replace(/^www\./, ""), under = caption && words(clean(caption)) ? `<br>${clean(caption)}` : "";
      return { t: "p", html: `<a href="${esc(src)}">${esc(img.getAttribute("alt") || `Picture at ${at}`)}</a>${under}` };
    }
    const b = { t: "img", src, alt: img.getAttribute("alt") || "" };
    if (caption && words(clean(caption))) b.caption = clean(caption);
    for (const k of ["width", "height"]) if (+img.getAttribute(k)) b[k] = +img.getAttribute(k);
    return b;
  };
  const embed = (f) => {
    let u; try { u = new URL(f.getAttribute("src"), "https://catholiccourses.org/"); } catch { return drop("frame with no address"); }
    const title = f.getAttribute("title") || "", named = title && title !== "Video Player" ? { title } : {};
    const id = /(^|\.)youtube(-nocookie)?\.com$/.test(u.hostname) && /^\/embed\/([\w-]{11})$/.exec(u.pathname);
    if (id) return { t: "embed", host: "youtube", src: `https://www.youtube-nocookie.com/embed/${id[1]}`, ...named };
    if (u.hostname === "iframe.mediadelivery.net") return { t: "embed", host: "bunny", src: u.href, ...named };
    if (u.hostname === "videos.sproutvideo.com") return { t: "embed", host: "sprout", src: u.href, ...named };
    return drop(`frame from ${u.hostname}`);
  };
  const video = (v, card) => {
    const src = link(v.getAttribute("src") || v.querySelector("source")?.getAttribute("src"));
    if (!src) return drop("video with no file");
    const b = { t: "video", src };
    const poster = [card?.getAttribute("data-kg-custom-thumbnail"), v.getAttribute("poster"), card?.getAttribute("data-kg-thumbnail")].find((p) => p && !p.startsWith("data:"));
    if (poster) b.poster = picture(poster);
    return b;
  };

  function blocks(root) {
    const out = [];
    let run = [];
    const put = (...b) => out.push(...b.filter(Boolean));
    const para = (html) => { if (words(html)) put({ t: "p", html }); };
    const flush = () => { if (!run.length) return; const box = document.createElement("div"); box.append(...run.map((n) => n.cloneNode(true))); run = []; para(clean(box)); };
    for (const e of [...root.childNodes]) {
      if (e.nodeType === 3) { run.push(e); continue; }
      if (e.nodeType !== 1) continue;
      const tag = e.tagName, is = (c) => e.classList.contains(c);
      if (/^(A|STRONG|B|EM|I|U|S|BR|SUP|SUB|CODE|SPAN)$/.test(tag) && !e.querySelector("img,iframe,video")) { run.push(e); continue; }
      flush();
      if (tag === "SCRIPT" || tag === "STYLE") continue;
      if (tag === "ASIDE") drop(is("cc-lesson-signup") ? "sign-up box" : "index of contents");
      else if (is("post-navi-container")) drop("previous / next links (the site makes its own)");
      else if (is("cc-quiz")) continue;
      else if (is("kg-button-card")) {                                   // a membership button goes; any other is its link
        const a = e.querySelector("a"), href = link(a?.getAttribute("href"));
        if (href) para(`<a href="${esc(href)}">${esc(said(a))}</a>`); else drop(`membership button: ${said(e)}`);
      }
      // his rule: no notes about AI on the site. A lesson's credit keeps his name and the promise about quotations;
      // only its sentence about AI goes. The "drawn by hand" line and the AI policy box go whole.
      else if (tag === "P" && /AI assistance/.test(e.textContent)) {
        drop("sentence about AI in a lesson's credit (the credit stays)");
        para(esc(e.textContent.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/).filter((x) => !/\bAI\b/.test(x)).join(" ")));
      }
      else if (/drawn by hand|AI POLICY/.test(e.textContent) && (tag === "P" || is("kg-cta-card"))) drop(/POLICY/.test(e.textContent) ? "the AI policy box" : "note on how a lesson was made");
      else if (is("kg-toggle-card")) put({ t: "toggle", title: said(e.querySelector(".kg-toggle-heading-text")), blocks: blocks(e.querySelector(".kg-toggle-content")) });
      else if (tag === "DETAILS") { const body = e.cloneNode(true); body.querySelector("summary")?.remove(); put({ t: "toggle", title: said(e.querySelector("summary")), blocks: blocks(body) }); }
      else if (is("kg-video-card") || is("cc-video")) {
        const v = e.querySelector("video"), b = v && video(v, e), cap = e.querySelector("figcaption");
        put(b); if (cap) para(clean(cap));
      } else if (is("kg-audio-card")) {
        const a = e.querySelector("audio"), src = link(a?.getAttribute("src")), seconds = Math.round(+said(e.querySelector(".kg-audio-duration")) || 0);
        const title = said(e.querySelector(".kg-audio-title"));
        if (src.startsWith("/")) put({ t: "audio", src, title, ...(seconds ? { seconds } : {}) });
        else if (src) { drop("sound file on another site, kept as a link"); put({ t: "bookmark", url: src, title: title || "Listen", about: "Listen on " + new URL(src).hostname + (seconds ? ` · ${Math.round(seconds / 60)} min` : "") }); }
        else drop("audio with no file");
      } else if (is("kg-callout-card")) { if (said(e.querySelector(".kg-callout-emoji"))) drop("callout emoji"); put({ t: "callout", html: clean(e.querySelector(".kg-callout-text")) }); }
      else if (is("kg-bookmark-card")) {
        const url = link(e.querySelector("a")?.getAttribute("href")), about = said(e.querySelector(".kg-bookmark-description"));
        const by = said(e.querySelector(".kg-bookmark-author"));
        put({ t: "bookmark", url, title: said(e.querySelector(".kg-bookmark-title")), ...(about ? { about } : {}), ...(by ? { by } : {}) });
        drop("bookmark card's small pictures (other sites' files)");
      } else if (is("kg-file-card")) {
        const about = [".kg-file-card-caption", ".kg-file-card-filename", ".kg-file-card-filesize"].map((c) => said(e.querySelector(c))).filter(Boolean).join(" · ");
        put({ t: "bookmark", url: link(e.querySelector("a").getAttribute("href")), title: said(e.querySelector(".kg-file-card-title")), about });
      } else if (is("kg-product-card")) {
        const img = e.querySelector("img"), a = e.querySelector("a.kg-product-card-button"), b = { t: "product", title: said(e.querySelector(".kg-product-card-title")), html: "" };
        const text = e.querySelector(".kg-product-card-description");
        if (text?.querySelector("ul,ol")) b.blocks = blocks(text); else b.html = clean(text);
        if (img) b.image = picture(img.getAttribute("src"));
        if (a) Object.assign(b, { url: link(a.getAttribute("href")), button: said(a) });
        put(b);
      } else if (is("kg-header-card")) {
        const bg = e.getAttribute("data-kg-background-image");
        if (bg) put({ t: "img", src: picture(bg), alt: "" });
        for (const h of e.querySelectorAll("h2,h3,p")) {
          if (/^H/.test(h.tagName)) put({ t: "h", level: +h.tagName[1], text: said(h), ...(h.id ? { id: h.id } : {}) }); else para(clean(h));
        }
        for (const a of e.querySelectorAll("a")) para(`<a href="${esc(link(a.getAttribute("href")))}">${esc(said(a))}</a>`);
      } else if (tag === "FIGURE" && e.querySelector("iframe")) put(embed(e.querySelector("iframe")));
      else if (tag === "FIGURE" && e.querySelector("img")) put(image(e.querySelector("img"), e.querySelector("figcaption")));
      else if (tag === "IMG") put(image(e));
      else if (tag === "IFRAME") put(embed(e));
      else if (tag === "VIDEO") put(video(e));
      else if (tag === "HR") put({ t: "hr" });
      else if (/^H[1-6]$/.test(tag)) {
        if (!said(e)) drop("empty heading");
        else if (e.querySelector("a")) { drop("heading with a link, kept as a paragraph"); para(clean(e)); }
        else put({ t: "h", level: Math.min(4, Math.max(2, +tag[1])), text: said(e), ...(e.id ? { id: e.id } : {}) });
      } else if (tag === "UL" || tag === "OL") {
        const items = [...e.children].map(clean).filter(words);
        if (items.length) put({ t: "list", ordered: tag === "OL", items });
      } else if (tag === "BLOCKQUOTE") put({ t: "quote", html: clean(e) });
      else if (tag === "P") {
        para(clean(e));
        for (const m of e.querySelectorAll("img,iframe,video")) put(m.tagName === "IMG" ? image(m) : m.tagName === "IFRAME" ? embed(m) : video(m));
      } else {
        if (!/^(DIV|CENTER|SECTION|FIGURE|A)$/.test(tag)) drop(`<${tag.toLowerCase()}> unwrapped`);
        put(...blocks(e));
      }
    }
    flush();
    return out;
  }

  const q = (s, r = document) => r.querySelector(s);
  const day = (r) => q("time[datetime]", r)?.getAttribute("datetime") || "";
  const slugOfLink = (a) => (/\/topic\/([^/]+)\//.exec(a?.getAttribute("href") || "") || [])[1] || "";
  const catalog = [...document.querySelectorAll("a[href]")].map(slugOfLink).filter((s) => s && !s.startsWith("_"));

  const list = q(".index-of-contents-container.static");
  if (q("section.gh-archive")) {                                      // a topic (the site's courses)
    const head = q("section.gh-archive"), h1 = q("h1.gh-article-title", head), img = q("figure.gh-article-image img", head);
    const title = (/`([^`]*)`/.exec(h1?.getAttribute("x-text") || "") || [])[1] || document.title.split(" - Free Catholic Courses")[0];
    const items = [...(list?.querySelectorAll(".index-of-contents ul li a[data-cc-slug]") || [])].map((a) => {
      const m = /\/(course|lesson)\/([^/]+)\//.exec(a.getAttribute("href"));
      return m && { kind: m[1], slug: m[2], title: said(q("span", a) || a) };
    }).filter(Boolean);
    const categories = [...new Set([...head.querySelectorAll('a.gh-article-tag[href*="/topic/_"]')].map(slugOfLink))];
    const catTitles = [...head.querySelectorAll('a.gh-article-tag[href*="/topic/_"]')].map((a) => [slugOfLink(a), a.getAttribute("aria-label")?.replace(/^Category /, "").replace(/^_/, "")]);
    const listed = [...document.querySelectorAll("a.gh-card-link")].map((a) => /\/(topic|blog)\/([^/]+)\//.exec(a.getAttribute("href"))).filter(Boolean).map((m) => ({ kind: m[1], slug: m[2] }));
    return { listed, topic: { title: title.replace(/^_/, ""), about: said(q("p.gh-article-excerpt", head)), image: img ? picture(img.getAttribute("src")) : "", updated: day(head), categories, items }, catTitles, catalog, dropped };
  }
  const art = q("article.gh-article"), content = art && q("section.gh-content", art);
  if (!content) return { catalog, dropped };
  const head = q("header.gh-article-header", art), img = head && q("figure.gh-article-image img", head), src = img ? picture(img.getAttribute("src")) : "";
  if (img && !src.startsWith("/")) drop("top picture from another site");
  const post = {
    title: said(q("h1.gh-article-title", art)),
    topic: slugOfLink(head && q("a.gh-article-tag", head)) || [...art.classList].map((c) => c.replace(/^tag-/, "")).find((c) => art.classList.contains("tag-" + c) && !/^(_|hash-)/.test(c)) || "",
    date: day(head || art),
    image: src.startsWith("/") ? src : "",
    about: said(head && q("p.gh-article-excerpt", head)),
    blocks: blocks(content),
    quiz: null,
  };
  const quizzes = [...art.parentNode.querySelectorAll("section.cc-quiz script")].map((s) => JSON.parse(s.textContent).questions);
  if (quizzes.length) post.quiz = { questions: quizzes.flat() };
  return { post, catalog, dropped };
}

const all = (blocks) => blocks.flatMap((b) => [b, ...(b.blocks ? all(b.blocks) : [])]);
const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data, null, 1) + "\n"); };

(async () => {
  const files = fs.readdirSync(from).filter((f) => f.endsWith(".html")).sort();
  const browser = await chromium.launch(), context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (r) => r.abort());
  const tab = await context.newPage();

  const topics = [], categories = new Map(), posts = { lesson: {}, course: {}, blog: {} }, pages = [], catalogs = {}, dropped = {}, urls = [];
  const listed = {};
  const quizzes = { lesson: 0, course: 0, blog: 0 }, questions = { lesson: 0, course: 0, blog: 0 };
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const file of files) {
    const name = file.slice(0, -5), [kind, slug] = name.includes("__") ? name.split("__") : [null, name];
    urls.push(name === "_home" ? "/" : kind ? `/${kind}/${slug}/` : `/${slug}/`);
    await tab.setContent(fs.readFileSync(path.join(from, file), "utf8"), { waitUntil: "domcontentloaded" });
    const r = await tab.evaluate(read, MOVED);
    catalogs[name] = r.catalog;
    if (!(kind || PLAIN.includes(slug))) continue;                    // the old lists and front page: the new site makes its own
    for (const [k, n] of Object.entries(r.dropped)) dropped[k] = (dropped[k] || 0) + n;
    if (kind === "topic") {
      for (const [s, title] of r.catTitles) if (title) categories.set(s, title);
      if (slug.startsWith("_") && !categories.has(slug)) categories.set(slug, r.topic.title);
      if (slug.startsWith("_")) listed[slug] = r.listed;
      topics.push({ slug, ...r.topic });
      continue;
    }
    const post = { slug, ...r.post };
    if (!kind) {
      if (INSTEAD[slug]) { post.blocks = INSTEAD[slug]; post.title ||= slug === "donate" ? "Donate" : "Analytics"; post.image = ""; if (slug === "kids") post.about = ""; }   // (its old first line said the songs were here)
      pages.push({ slug, title: post.title });
      write(path.join(OUT, "page", `${slug}.json`), post);
      continue;
    }
    if (post.quiz) { quizzes[kind]++; questions[kind] += post.quiz.questions.length; }
    posts[kind][slug] = { title: post.title, topic: post.topic, date: post.date, quiz: post.quiz ? post.quiz.questions.length : 0, video: all(post.blocks).some((b) => b.t === "video" || b.t === "embed") };
    write(path.join(OUT, kind, `${slug}.json`), post);
  }
  await browser.close();

  const real = topics.filter((t) => !t.slug.startsWith("_"));
  const newest = [...real].sort((a, b) => b.updated.localeCompare(a.updated)).map((t) => t.slug);
  const order = [...new Set([...(catalogs.courses || []), ...(catalogs._home || []), ...newest])].filter((s) => real.some((t) => t.slug === s));
  // what a category holds: what its old page listed, and the courses that name it (the old lists stopped at 12)
  const holds = (slug) => {
    const list = [...(listed[slug] || []), ...real.filter((t) => t.categories.includes(slug)).map((t) => ({ kind: "topic", slug: t.slug }))];
    return [...new Map(list.filter((x) => (x.kind === "blog" ? posts.blog[x.slug] : real.some((t) => t.slug === x.slug))).map((x) => [`${x.kind}/${x.slug}`, x])).values()];
  };
  write(path.join(OUT, "index.json"), { topics, categories: [...categories].map(([slug, title]) => ({ slug, title, list: holds(slug) })).sort((a, b) => a.slug.localeCompare(b.slug)), posts, pages, order });
  fs.writeFileSync(path.join(HERE, "urls.txt"), urls.sort().join("\n") + "\n");

  const got = { lessons: Object.keys(posts.lesson).length, "course posts": Object.keys(posts.course).length, "blog posts": Object.keys(posts.blog).length, topics: topics.length, "topics with items": topics.filter((t) => t.items.length).length, "quizzes (lessons and course posts)": quizzes.lesson + quizzes.course, "their questions": questions.lesson + questions.course, "quizzes (blog)": quizzes.blog, "their questions (blog)": questions.blog };
  const want = { lessons: 114, "course posts": 53, "blog posts": 4, topics: 30, "topics with items": 24, "quizzes (lessons and course posts)": 111, "their questions": 460, "quizzes (blog)": 1, "their questions (blog)": 4 };
  console.log(`pages read: ${files.length}`);
  for (const k of Object.keys(want)) console.log(`${k}: ${got[k]}${got[k] === want[k] ? "" : `  (expected ${want[k]})`}`);
  console.log("left out or changed:");
  for (const [k, n] of Object.entries(dropped).sort()) console.log(`  ${n} × ${k}`);
  if (Object.keys(want).some((k) => got[k] !== want[k])) { console.error("the counts are wrong"); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
