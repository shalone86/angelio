// The old site's pages (public/data/old/, made by old-site/import.cjs): courses and categories at /topic/, lessons,
// long reads and blog posts at their old addresses, the plain pages, and the lists. A post's words are kept as small
// blocks (a paragraph, a picture, a video…) and written out here; their inline markup was cleaned when imported.
import { page, esc, cross, minutes, asks } from "./pages.js";

const MONTHS = "January February March April May June July August September October November December".split(" ");
export const day = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ""); return m ? `${MONTHS[m[2] - 1]} ${+m[3]}, ${m[1]}` : ""; };
const count = (n) => (n === 1 ? "1 lesson" : `${n} lessons`);
const all = (blocks) => blocks.flatMap((b) => [b, ...(b.blocks ? all(b.blocks) : [])]);
const picture = (src, cls = "shot") => (src ? `<span class="${cls}"><img src="${esc(src)}" alt="" loading="lazy"></span>` : "");
const HOSTS = { youtube: "YouTube", bunny: "bunny.net", sprout: "SproutVideo" };

// ---------------------------------------------------------------- blocks

function embed(b, title) {
  const name = esc(b.title || title);
  return `<figure class="embed"><div class="box"><a class="shot" href="${esc(b.src)}" data-embed data-title="${name}" aria-label="Play the video: ${name}"><span class="play big" aria-hidden="true"></span></a></div><figcaption>Tap to play. The video comes from ${HOSTS[b.host]}.</figcaption></figure>`;
}
export function blocks(list, title = "") {
  return list.map((b) => {
    switch (b.t) {
      case "p": return `<p>${b.html}</p>`;
      case "h": return `<h${b.level}${b.id ? ` id="${esc(b.id)}"` : ""}>${esc(b.text)}</h${b.level}>`;
      case "list": return `<${b.ordered ? "ol" : "ul"}>${b.items.map((i) => `<li>${i}</li>`).join("")}</${b.ordered ? "ol" : "ul"}>`;
      case "quote": return `<blockquote>${b.html}</blockquote>`;
      case "hr": return "<hr>";
      case "img": return `<figure><img src="${esc(b.src)}" alt="${esc(b.alt)}"${b.width && b.height ? ` width="${+b.width}" height="${+b.height}"` : ""} loading="lazy">${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}</figure>`;
      case "video": return `<video controls preload="none" playsinline src="${esc(b.src)}"${b.poster ? ` poster="${esc(b.poster)}"` : ""}></video>`;
      case "audio": return `<figure class="audio"><figcaption>${esc(b.title || "Listen")}${b.seconds ? ` <span>${minutes(b.seconds)}</span>` : ""}</figcaption><audio controls preload="none" src="${esc(b.src)}"></audio></figure>`;
      case "embed": return embed(b, title);
      case "toggle": return `<details><summary>${esc(b.title || "Read more")}</summary><div>${blocks(b.blocks, title)}</div></details>`;
      case "callout": return `<div class="note">${b.html}</div>`;
      case "bookmark": return `<a class="found" href="${esc(b.url)}" rel="noopener"><strong>${esc(b.title || b.url)}</strong>${b.about ? `<span>${esc(b.about)}</span>` : ""}${b.by ? `<span class="by">${esc(b.by)}</span>` : ""}</a>`;
      case "product": return `<div class="product">${b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : ""}<h3>${esc(b.title)}</h3>${b.blocks ? blocks(b.blocks, title) : b.html ? `<p>${b.html}</p>` : ""}${b.url ? `<a class="button" href="${esc(b.url)}" rel="noopener">${esc(b.button || "Open")}</a>` : ""}</div>`;
      default: return "";
    }
  }).join("\n");
}

// ---------------------------------------------------------------- the quiz

/** Every question shown, each answered on its own. The answers travel with the page; js/quiz.js checks them. */
function quiz(slug, questions) {
  const one = (q, i) => {
    const answer = q.type === "blank" ? `data-accept="${esc(JSON.stringify(q.accept))}"` : `data-answer="${esc(q.answer)}"`;
    const choose = (value, label) => `<button type="button" data-value="${esc(value)}">${esc(label)}</button>`;
    const ways = q.type === "blank" ? `<form class="blank"><input type="text" autocomplete="off" aria-label="Your answer to question ${i + 1}"><button type="submit">Answer</button></form>`
      : `<div class="options">${q.type === "choice" ? q.options.map((o, k) => choose(k, o)).join("") : choose("true", "True") + choose("false", "False")}</div>`;
    return `<li data-type="${esc(q.type)}" ${answer} data-why="${esc(q.why)}"><p>${esc(q.question)}</p>${ways}<p class="said" role="status" hidden></p></li>`;
  };
  return `<section class="quiz" data-quiz="${esc(slug)}" aria-labelledby="h-quiz">
      <h2 id="h-quiz">Check your understanding</h2>
      <p class="meta">${asks(questions.length)} · your answers stay in this browser</p>
      <ol>
${questions.map((q, i) => "        " + one(q, i)).join("\n")}
      </ol>
      <p class="score" role="status" hidden></p>
    </section>
<script src="/js/quiz.js" defer></script>`;
}

// ---------------------------------------------------------------- pages

const about = (post) => {
  const first = post.about || all(post.blocks).find((b) => b.t === "p")?.html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">") || post.title;
  const t = first.replace(/\s+/g, " ").trim();
  return t.length > 160 ? t.slice(0, 157).replace(/\s\S*$/, "") + "…" : t;
};
/** A post's own picture, left off where the post opens with something to play (as the old site did). */
const top = (post) => (post.image && !all(post.blocks).some((b) => b.t === "video" || b.t === "embed") ? picture(post.image, "banner") : "");

export function postPage(site, old, kind, post) {
  // the course this post is read in: the one it names, else the first that lists it
  const has = (t) => t.items.some((x) => x.kind === kind && x.slug === post.slug);
  const named = old.topics.find((t) => t.slug === post.topic), course = named && has(named) ? named : old.topics.find(has), topic = named || course;
  const at = course ? course.items.findIndex((x) => x.kind === kind && x.slug === post.slug) : -1;
  const turn = (x, word) => (x ? `<a class="${word === "Next" ? "next" : "prev"}" href="/${x.kind}/${esc(x.slug)}/"><span>${word}</span>${esc(x.title)}</a>` : "");
  const nav = course && course.items.length > 1 ? `<nav class="turns" aria-label="In this course">${turn(course.items[at - 1], "Previous")}${turn(course.items[at + 1], "Next")}</nav>` : "";
  const body = `  <main class="post">
    <p class="crumbs"><a href="${kind === "blog" ? "/blog/" : "/courses/"}">${kind === "blog" ? "Blog" : "Courses"}</a>${topic ? ` › <a href="/topic/${esc(topic.slug)}/">${esc(topic.title)}</a>` : ""}</p>
    <div class="title">
      <h1>${esc(post.title)}</h1>
      <p class="meta">${day(post.date)}<span class="done" data-mark="${esc(post.slug)}" hidden> · done</span></p>
    </div>
    ${top(post)}${post.about ? `<p class="about">${esc(post.about)}</p>` : ""}
    <article class="words">
${blocks(post.blocks, post.title)}
    </article>
    ${post.quiz ? quiz(post.slug, post.quiz.questions) : ""}
    ${nav}
  </main>`;
  return page(site, { title: `${post.title} · ${site.name}`, about: about(post), path: `/${kind}/${post.slug}/`, body });
}

export function plainPage(site, post) {
  const body = `  <main class="post">
    <div class="title">
      <h1>${esc(post.title)}</h1>
    </div>
    ${top(post)}${post.about ? `<p class="about">${esc(post.about)}</p>` : ""}
    <article class="words">
${blocks(post.blocks, post.title)}
    </article>
  </main>`;
  return page(site, { title: `${post.title} · ${site.name}`, about: about(post), path: `/${post.slug}/`, body });
}

// ---------------------------------------------------------------- courses and lists

/** Every course: the new ones first, then the old site's in its own order. */
export function allCourses(site, lessons, old) {
  const fresh = site.courses.map((c) => ({ ...c, mine: lessons.filter((l) => l.courseSlug === c.slug) })).filter((c) => c.mine.length)
    .map((c) => ({ slug: c.slug, title: c.title, image: c.image || `/thumbs/${c.mine[0].slug}.jpg`, n: c.mine.length }));   // its own thumbnail, else its first lesson's
  const before = old.order.map((s) => old.topics.find((t) => t.slug === s)).filter((t) => t?.items.length).map((t) => ({ slug: t.slug, title: t.title, image: t.image, n: t.items.length }));
  return [...fresh, ...before];
}
export const courseCards = (courses, tag = "h2") => `<div class="cards small">
${courses.map((c) => `      <a class="card" href="/topic/${esc(c.slug)}/">${picture(c.image)}<${tag} class="name">${esc(c.title)}</${tag}><p class="meta">${count(c.n)}</p></a>`).join("\n")}
    </div>`;

const categoryLinks = (old, slugs) => (slugs.length ? `<p class="kinds">${slugs.map((s) => old.categories.find((c) => c.slug === s)).filter(Boolean).map((c) => `<a href="/topic/${esc(c.slug)}/">${esc(c.title)}</a>`).join("")}</p>` : "");

export function coursesPage(site, lessons, old) {
  const body = `  <main>
    <div class="lead">
      <h1>All courses</h1>
    </div>
    ${categoryLinks(old, old.categories.map((c) => c.slug).filter((s) => s !== "_courses"))}
    ${courseCards(allCourses(site, lessons, old))}
  </main>`;
  return page(site, { title: `All courses · ${site.name}`, about: site.lead, path: "/courses/", body });
}

export function topicPage(site, old, t) {
  const items = t.items.map((x) => {
    const p = old.posts[x.kind][x.slug], marks = [p.video ? "video" : "", p.quiz ? `quiz · ${asks(p.quiz)}` : ""].filter(Boolean).join(" · ");
    return `<li data-slug="${esc(x.slug)}"><a href="/${x.kind}/${esc(x.slug)}/"><span class="name">${esc(x.title)}</span><span class="meta">${marks}<span class="done" hidden>${marks ? " · " : ""}done</span></span></a></li>`;
  });
  const body = `  <main class="post">
    <p class="crumbs"><a href="/courses/">Courses</a></p>
    <div class="title">
      <p class="rubric">${cross}Course</p>
      <h1>${esc(t.title)}</h1>
      <p class="meta">${count(t.items.length)}</p>
    </div>
    ${picture(t.image, "banner")}${t.about ? `<p class="about">${esc(t.about)}</p>` : ""}
    ${categoryLinks(old, t.categories)}
    <ol class="index">
      ${items.join("\n      ")}
    </ol>
  </main>`;
  return page(site, { title: `${t.title} · ${site.name}`, about: about({ title: t.title, about: t.about, blocks: [] }), path: `/topic/${t.slug}/`, body });
}

export function categoryPage(site, lessons, old, category) {
  const t = old.topics.find((x) => x.slug === category.slug), courses = allCourses(site, lessons, old);
  const fresh = category.slug === "_courses" ? courses.filter((c) => site.courses.some((s) => s.slug === c.slug)) : [];
  const listed = category.list.filter((x) => x.kind === "topic").map((x) => courses.find((c) => c.slug === x.slug)).filter(Boolean);
  const posts = category.list.filter((x) => x.kind === "blog");
  const body = `  <main>
    <p class="crumbs"><a href="/courses/">Courses</a></p>
    <div class="title">
      <h1>${esc(category.title)}</h1>
    </div>
    ${t?.about ? `<p class="about">${esc(t.about)}</p>` : ""}
    ${courseCards([...fresh, ...listed])}
${posts.length ? `    <section aria-labelledby="h-posts">
      <h2 id="h-posts">From the blog</h2>
      ${postList(old, posts.map((x) => x.slug))}
    </section>` : ""}
  </main>`;
  return page(site, { title: `${category.title} · ${site.name}`, about: about({ title: category.title, about: t?.about, blocks: [] }), path: `/topic/${category.slug}/`, body });
}

const postList = (old, slugs) => `<ul class="index">
      ${slugs.map((s) => `<li><a href="/blog/${esc(s)}/"><span class="name">${esc(old.posts.blog[s].title)}</span><span class="meta">${day(old.posts.blog[s].date)}</span></a></li>`).join("\n      ")}
    </ul>`;

export function blogPage(site, old) {
  const slugs = Object.keys(old.posts.blog).sort((a, b) => old.posts.blog[b].date.localeCompare(old.posts.blog[a].date));
  const body = `  <main class="post">
    <div class="title">
      <h1>Blog</h1>
    </div>
    ${postList(old, slugs)}
  </main>`;
  return page(site, { title: `Blog · ${site.name}`, about: site.lead, path: "/blog/", body });
}

/** What this browser has finished. The page lists every lesson, hidden; js/site.js shows the finished ones. */
export function learningPage(site, lessons, old) {
  const every = [
    ...lessons.map((l) => ({ kind: "lesson", slug: l.slug, title: l.title })),
    ...Object.entries(old.posts).flatMap(([kind, posts]) => Object.entries(posts).map(([slug, p]) => ({ kind, slug, title: p.title }))),
  ];
  const body = `  <main class="post">
    <div class="title">
      <h1>My learning</h1>
      <p class="meta">Saved in this browser only. On another device or browser, you start fresh.</p>
    </div>
    <p class="mine" id="mine" hidden></p>
    <p class="about" id="nothing">Nothing here yet. Finish a lesson or its quiz and it shows up here. <a href="/courses/">Find a course</a></p>
    <ul class="index" id="learned">
      ${every.map((x) => `<li data-slug="${esc(x.slug)}" hidden><a href="/${x.kind}/${esc(x.slug)}/"><span class="name">${esc(x.title)}</span><span class="meta score-of"></span></a></li>`).join("\n      ")}
    </ul>
  </main>`;
  return page(site, { title: `My learning · ${site.name}`, about: "The lessons finished in this browser.", path: "/my-learning/", body });
}
