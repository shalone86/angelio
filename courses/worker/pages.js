// The site's pages, made from its content (public/data/site.json + lessons.json). Plain functions that give HTML, so
// they are tested without a server. Addresses are the old Ghost site's (/lesson/<name>/, /topic/<course>/), so links
// to it keep working when the domain moves here. The old site's own content is written out by old.js. No page has a script or style written inside it, and none asks another site for
// anything (worker/index.js sends a content policy that holds them to it).
export const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** Printed quotation marks and apostrophes, for text shown on a page. */
export const curly = (t) => String(t ?? "").replace(/"([^"]*)"/g, "“$1”").replace(/'/g, "’");
const text = (t) => esc(curly(t));
export const minutes = (s) => `${Math.max(1, Math.round(s / 60))} min`;
export const asks = (n) => (n === 1 ? "1 question" : `${n} questions`);
export const cross = `<span class="cross" aria-hidden="true"></span>`;

export function page(site, { title, about, path, body, lesson = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="https://catholiccourses.org${esc(path)}">
<link rel="preload" href="/fonts/spectral-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/theme.js"></script>
</head>
<body${lesson ? ` data-lesson="${esc(lesson)}"` : ""}>
<div class="site">
  <header class="top">
    <a class="brand" href="/">${cross}${esc(site.name)}</a>
    <nav><a href="/courses/">Courses</a><a href="/my-learning/">My learning</a></nav>
    <button class="theme" type="button" id="theme" hidden></button>
  </header>
${body}
  <footer class="foot"><a href="https://angelio.org/">For kids: Angelio</a><a href="/about/">About</a><a href="/files/">Files</a><a href="/donate/">Donate</a><a href="/copyright/">Copyright</a></footer>
</div>
<script src="/js/site.js" defer></script>
</body>
</html>
`;
}

/** A lesson's picture with its play mark, as a link to the lesson. */
function card(l, tag = "h3") {
  return `<a class="card" href="/lesson/${esc(l.slug)}/" data-slug="${esc(l.slug)}"><span class="shot"><img src="/thumbs/${esc(l.slug)}.jpg" alt="" width="1280" height="720" loading="lazy"><span class="play" aria-hidden="true"></span></span><${tag} class="name">${text(l.title)}</${tag}><p class="meta">${minutes(l.seconds)} · ${asks(l.questions.length)}<span class="done" hidden> · done</span></p></a>`;
}

export function home(site, lessons, every = "") {
  const courses = site.courses.map((c) => ({ ...c, lessons: lessons.filter((l) => l.courseSlug === c.slug) })).filter((c) => c.lessons.length);
  const body = `  <main>
    <div class="lead">
      <h1>${text(site.title)}</h1>
      <p>${text(site.lead)}</p>
    </div>
    <p class="mine" id="mine" hidden></p>
${courses.map((c) => `    <section aria-labelledby="c-${esc(c.slug)}">
      <h2 id="c-${esc(c.slug)}"><a href="/topic/${esc(c.slug)}/">${text(c.title)}</a></h2>
      <div class="cards">
        ${c.lessons.map((l) => card(l)).join("\n        ")}
      </div>
    </section>`).join("\n")}${every && `
    <section aria-labelledby="h-all">
      <h2 id="h-all"><a href="/courses/">All courses</a></h2>
      ${every}
    </section>`}
  </main>`;
  return page(site, { title: site.title, about: site.lead, path: "/", body });
}

export function coursePage(site, lessons, c) {
  const mine = lessons.filter((l) => l.courseSlug === c.slug), n = mine.length;
  const body = `  <main>
    <p class="crumbs"><a href="/courses/">Courses</a></p>
    <div class="title">
      <p class="rubric">${cross}Course</p>
      <h1>${text(c.title)}</h1>
      <p class="meta">${n === 1 ? "1 lesson" : `${n} lessons`} · ${minutes(mine.reduce((a, l) => a + l.seconds, 0))}</p>
    </div>
    <div class="cards">
      ${mine.map((l) => card(l, "h2")).join("\n      ")}
    </div>
  </main>`;
  return page(site, { title: `${curly(c.title)} · ${site.name}`, about: `${curly(c.title)}: ${mine.map((l) => curly(l.title)).join(", ")}.`, path: `/topic/${c.slug}/`, body });
}

export function lessonPage(site, lessons, l) {
  const mates = lessons.filter((x) => x.courseSlug === l.courseSlug), next = mates[(mates.indexOf(l) + 1) % mates.length];
  const body = `  <main>
    <p class="crumbs"><a href="/courses/">Courses</a> › <a href="/topic/${esc(l.courseSlug)}/">${text(l.course)}</a></p>
    <div class="title">
      <p class="rubric">${cross}${text(l.course)}</p>
      <h1>${text(l.title)}</h1>
      <p class="meta">${minutes(l.seconds)} · ${asks(l.questions.length)}</p>
    </div>
    <div class="player" id="player">
      <a class="shot" href="/lesson3d.html?src=media/${esc(l.slug)}.json" aria-label="Play the lesson: ${text(l.title)}"><img src="/thumbs/${esc(l.slug)}.jpg" alt="" width="1280" height="720"><span class="play big" aria-hidden="true"></span></a>
    </div>
    <p class="result" id="result" role="status" hidden></p>
    <p class="about">${text(l.about)}</p>

    <section aria-labelledby="h-words">
      <h2 id="h-words">The words, and where they come from</h2>
      <ul class="quotes">
${l.quotes.map((q) => `        <li><blockquote>${text(q.text)}</blockquote><cite><a href="${esc(q.url)}" rel="noopener" title="${esc(q.source)}">${text(q.cite)}</a></cite></li>`).join("\n")}
      </ul>
    </section>

    <section aria-labelledby="h-asks">
      <h2 id="h-asks">The questions</h2>
      <ol class="asks">
${l.questions.map((q) => `        <li>${text(q)}</li>`).join("\n")}
      </ol>
    </section>
${next && next !== l ? `
    <section aria-labelledby="h-next">
      <h2 id="h-next">Next in this course</h2>
      <div class="cards">
        ${card(next)}
      </div>
    </section>` : ""}
  </main>`;
  return page(site, { title: `${curly(l.title)} · ${site.name}`, about: l.about, path: `/lesson/${l.slug}/`, body, lesson: l.slug });
}

export function notFound(site) {
  const body = `  <main>
    <div class="lead">
      <h1>Page not found</h1>
      <p><a href="/">See the courses</a></p>
    </div>
  </main>`;
  return page(site, { title: `Page not found · ${site.name}`, about: site.lead, path: "/", body });
}
