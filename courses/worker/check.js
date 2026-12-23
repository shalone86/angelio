// Is this document safe to put on the site? Plain functions used by the Studio's API (worker/studio.js) and the tests.
// Each check gives { errors: [...] } in plain words that name the place. Shapes: docs/wip/courses-studio.md.

export const SLUG = /^[a-z0-9_][a-z0-9_-]*$/;
export const KINDS = ["lesson", "course", "blog", "page"];
const POSTS = ["lesson", "course", "blog"];
const RESERVED = ["__proto__", "constructor", "prototype"];              // words that mean something else to a program
export const goodSlug = (s) => typeof s === "string" && s.length <= 120 && SLUG.test(s) && !RESERVED.includes(s);

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const NAMES = { p: "paragraph", h: "heading", list: "list", quote: "quote", hr: "line", callout: "note", img: "picture", video: "video", audio: "sound", embed: "outside video", toggle: "fold-out", bookmark: "link card", product: "product box" };

// ---------------------------------------------------------------- small pieces

/** A list of problems, with helpers that add to it. */
function report() {
  const errors = [];
  const bad = (where, what) => { if (errors.length < 50) errors.push(`${where}: ${what}`); };
  return {
    errors, bad,
    /** An object with only these keys. */
    shape(v, keys, where) {
      if (!isObject(v)) { bad(where, "isn't readable"); return false; }
      for (const k of Object.keys(v)) if (!keys.includes(k)) bad(where, `has something unknown in it ("${k.slice(0, 40)}")`);
      return true;
    },
    text(v, where, what, max = 300, need = false) {
      if (typeof v !== "string") bad(where, `${what} is missing`);
      else if (v.length > max) bad(where, `${what} is too long (${max} letters at most)`);
      else if (need && !v.trim()) bad(where, `${what} is empty`);
    },
    list(v, where, what, max) {
      if (!Array.isArray(v)) { bad(where, `${what} is missing`); return []; }
      if (v.length > max) { bad(where, `${what}: too many (${max} at most)`); return []; }
      return v;
    },
    slug(v, where) { if (!goodSlug(v)) bad(where, "its web name may only use small letters, numbers, - and _"); },
    address(v, where, { need = false, http = false } = {}) {
      if (v === undefined || v === "") { if (need) bad(where, "it has no file or address yet"); return; }
      if (typeof v !== "string" || v.length > 2000 || /[\x00-\x1f\x7f\\]/.test(v)
        || !(/^\/(?!\/)/.test(v) || v.startsWith("https://") || (http && v.startsWith("http://")))) bad(where, "its address must start with / or https://");
    },
    inline(v, where) {
      if (typeof v !== "string") return bad(where, "its words are missing");
      if (v.length > 20000) return bad(where, "too long (20000 letters at most)");
      const why = inlineOk(v);
      if (why) bad(where, why);
    },
  };
}

const TAG = /<(\/?)(strong|b|em|i|u|s|sup|sub|code|a|br)(?: href="([^"<>]*)")?( ?\/)?>/y;
const HREF = /^(https?:\/\/|mailto:|\/(?![\/\\])|#)/;
/** "" if this inline markup keeps to the allowed tags, else what is wrong with it. */
export function inlineOk(html) {
  const open = [];
  for (let at = html.indexOf("<"); at >= 0; at = html.indexOf("<", at + 1)) {
    TAG.lastIndex = at;
    const m = TAG.exec(html);
    if (!m) return `it has markup that isn't allowed (${html.slice(at, at + 30)})`;
    const [, close, tag, href, self] = m;
    if (href !== undefined && (tag !== "a" || close)) return "only a link may carry an address";
    if (self && tag !== "br") return "it has markup that isn't allowed";
    if (tag === "br") { if (close) return "it has markup that isn't allowed"; continue; }
    if (close) { if (open.pop() !== tag) return `bold, italic or a link is not closed properly (</${tag}>)`; continue; }
    if (tag === "a" && href === undefined) return "a link has no address";
    if (tag === "a" && !HREF.test(href)) return "a link's address must start with https://, http://, mailto:, / or #";
    open.push(tag);
  }
  return open.length ? `bold, italic or a link is not closed (<${open.at(-1)}>)` : "";
}

// ---------------------------------------------------------------- blocks

const KEYS = {
  p: ["html"], h: ["level", "text", "id"], list: ["ordered", "items"], quote: ["html"], hr: [], callout: ["html"],
  img: ["src", "alt", "caption", "width", "height"], video: ["src", "poster"], audio: ["src", "title", "seconds"],
  embed: ["host", "src", "title"], toggle: ["title", "blocks"], bookmark: ["url", "title", "about", "by"],
  product: ["title", "html", "blocks", "image", "url", "button"],
};
const EMBEDS = { youtube: "https://www.youtube-nocookie.com/embed/", bunny: "https://iframe.mediadelivery.net/", sprout: "https://videos.sproutvideo.com/embed/" };

function checkBlocks(r, list, where, depth, count) {
  r.list(list, where, "the words", 400).forEach((b, i) => {
    if (++count.n > 400) { if (count.n === 401) r.bad(where, "too many blocks (400 at most)"); return; }
    const kind = isObject(b) && Object.hasOwn(KEYS, b.t) ? b.t : null;
    const at = `${where === "The words" ? "" : `${where}, `}Block ${i + 1}${kind ? ` (${NAMES[kind]})` : ""}`;
    if (!kind) return r.bad(at, "it is a kind of block the site doesn't know");
    r.shape(b, ["t", ...KEYS[kind]], at);
    const optional = (key, what, max = 300) => { if (b[key] !== undefined) r.text(b[key], at, what, max); };
    const number = (key, what) => { if (b[key] !== undefined && !(Number.isFinite(b[key]) && b[key] >= 0)) r.bad(at, `${what} must be a number`); };
    const inside = () => (depth >= 3 ? r.bad(at, "fold-outs are inside each other too many times") : checkBlocks(r, b.blocks, at, depth + 1, count));
    switch (kind) {
      case "p": case "quote": case "callout": r.inline(b.html, at); break;
      case "h":
        if (![2, 3, 4].includes(b.level)) r.bad(at, "its size must be 2, 3 or 4");
        r.text(b.text, at, "its words", 300); optional("id", "its web name"); break;
      case "list":
        if (typeof b.ordered !== "boolean") r.bad(at, "numbered must be yes or no");
        r.list(b.items, at, "its lines", 300).forEach((x, k) => r.inline(x, `${at}, line ${k + 1}`)); break;
      case "img":
        r.address(b.src, at, { need: true }); r.text(b.alt, at, "its description", 1000);
        if (b.caption !== undefined) r.inline(b.caption, `${at}, caption`);
        number("width", "width"); number("height", "height"); break;
      case "video": r.address(b.src, at, { need: true }); r.address(b.poster, at); break;
      case "audio": r.address(b.src, at, { need: true }); optional("title", "its title"); number("seconds", "its length"); break;
      case "embed":
        if (!Object.hasOwn(EMBEDS, b.host)) r.bad(at, "the video must be from YouTube, bunny.net or SproutVideo");
        else if (typeof b.src !== "string" || b.src.length > 2000 || !b.src.startsWith(EMBEDS[b.host]) || /[\s"<>\\]/.test(b.src)) r.bad(at, `its address must start with ${EMBEDS[b.host]}`);
        optional("title", "its title"); break;
      case "toggle": r.text(b.title, at, "its title"); inside(); break;
      case "bookmark":
        r.address(b.url, at, { need: true, http: true }); r.text(b.title, at, "its title");
        optional("about", "its description", 2000); optional("by", "who it is by"); break;
      case "product":
        r.text(b.title, at, "its title");
        if (b.html !== undefined) r.inline(b.html, at);
        if (b.blocks !== undefined) inside();
        r.address(b.image, at); r.address(b.url, at, { http: true }); optional("button", "the button's words"); break;
    }
  });
}

// ---------------------------------------------------------------- the quiz

const QUESTION = { choice: ["options", "answer"], truefalse: ["answer"], blank: ["accept"] };
function checkQuiz(r, quiz) {
  if (quiz === null) return;
  if (!r.shape(quiz, ["questions"], "Quiz")) return;
  const list = r.list(quiz.questions, "Quiz", "its questions", 40);
  if (Array.isArray(quiz.questions) && !quiz.questions.length) r.bad("Quiz", "it has no questions");
  list.forEach((q, i) => {
    const at = `Question ${i + 1}`;
    if (!isObject(q) || !Object.hasOwn(QUESTION, q.type)) return r.bad(at, "it is a kind of question the site doesn't know");
    r.shape(q, ["type", "question", "why", ...QUESTION[q.type]], at);
    r.text(q.question, at, "the question", 2000, true);
    r.text(q.why, at, "the Why", 5000);
    if (q.type === "choice") {
      const options = r.list(q.options, at, "its answers", 8);
      if (Array.isArray(q.options) && q.options.length < 2) r.bad(at, "it needs at least two answers to choose from");
      options.forEach((o, k) => r.text(o, at, `answer ${k + 1}`, 1000, true));
      if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < options.length)) r.bad(at, "pick which answer is the right one");
    } else if (q.type === "truefalse") {
      if (typeof q.answer !== "boolean") r.bad(at, "pick True or False");
    } else {
      const accept = r.list(q.accept, at, "its accepted answers", 12);
      if (Array.isArray(q.accept) && !q.accept.length) r.bad(at, "it needs an accepted answer");
      accept.forEach((a, k) => r.text(a, at, `accepted answer ${k + 1}`, 300, true));
    }
  });
}

// ---------------------------------------------------------------- the three documents

export function checkSite(d) {
  const r = report();
  if (!r.shape(d, ["name", "title", "lead", "courses"], "Front page")) return r;
  r.text(d.name, "Front page", "the site's name", 300, true);
  r.text(d.title, "Front page", "the title", 300, true);
  r.text(d.lead, "Front page", "the line under the title", 2000);
  const seen = new Set();
  r.list(d.courses, "Front page", "the courses", 100).forEach((c, i) => {
    const at = `3D course ${i + 1}`;
    if (!r.shape(c, ["slug", "title", "image"], at)) return;
    r.slug(c.slug, at); r.text(c.title, at, "its title", 300, true); r.address(c.image, at);
    if (seen.has(c.slug)) r.bad(at, "it is in the list twice");
    seen.add(c.slug);
  });
  return r;
}

export function checkIndex(d) {
  const r = report();
  if (!r.shape(d, ["topics", "categories", "posts", "pages", "order"], "The lists")) return r;
  const hidden = (v, at) => { if (v.hidden !== undefined && typeof v.hidden !== "boolean") r.bad(at, "hidden must be yes or no"); };

  const posts = new Map(POSTS.map((k) => [k, new Set()]));
  if (r.shape(d.posts, POSTS, "The lists of posts")) for (const kind of POSTS) {
    if (!isObject(d.posts[kind])) { r.bad("The lists of posts", `the ${kind} list is missing`); continue; }
    for (const [slug, p] of Object.entries(d.posts[kind])) {
      const at = `Post "${slug.slice(0, 60)}"`;
      r.slug(slug, at); posts.get(kind).add(slug);
      if (!r.shape(p, ["title", "topic", "date", "quiz", "video", "hidden"], at)) continue;
      r.text(p.title, at, "its title", 300, true); r.text(p.topic, at, "its course", 120); r.text(p.date, at, "its date", 30);
      if (!(Number.isInteger(p.quiz) && p.quiz >= 0)) r.bad(at, "the number of questions is wrong");
      if (typeof p.video !== "boolean") r.bad(at, "video must be yes or no");
      hidden(p, at);
    }
  }

  const categories = r.list(d.categories, "The groups", "the list", 50), topics = r.list(d.topics, "The courses", "the list", 500);
  const groupNames = new Set(categories.map((c) => c?.slug)), names = new Set();
  topics.forEach((t, i) => {
    const at = `Course "${String(t?.title ?? i + 1).slice(0, 60)}"`;
    if (!r.shape(t, ["slug", "title", "about", "image", "updated", "categories", "items", "hidden"], at)) return;
    r.slug(t.slug, at); r.text(t.title, at, "its title", 300, true); r.text(t.about, at, "its description", 5000);
    r.address(t.image, at); r.text(t.updated, at, "its date", 30); hidden(t, at);
    if (names.has(t.slug)) r.bad(at, "another course has the same web name");
    names.add(t.slug);
    for (const c of r.list(t.categories, at, "its groups", 50)) if (!groupNames.has(c)) r.bad(at, "it names a group that isn't there");
    r.list(t.items, at, "its lessons", 500).forEach((x, k) => {
      const where = `${at}, lesson ${k + 1}`;
      if (!r.shape(x, ["kind", "slug", "title"], where)) return;
      r.text(x.title, where, "its title", 300, true);
      if (!posts.get(x.kind)?.has(x.slug)) r.bad(where, "there is no such lesson");
    });
  });

  categories.forEach((c, i) => {
    const at = `Group ${i + 1}`;
    if (!r.shape(c, ["slug", "title", "list"], at)) return;
    r.slug(c.slug, at); r.text(c.title, at, "its title", 300, true);
    for (const x of r.list(c.list, at, "what is in it", 500)) {
      if (!r.shape(x, ["kind", "slug"], at)) continue;
      if (!(x.kind === "topic" ? names.has(x.slug) : x.kind === "blog" && posts.get("blog").has(x.slug))) r.bad(at, `it lists something that isn't there (${String(x.slug).slice(0, 60)})`);
    }
  });
  for (const s of r.list(d.order, "The order", "the list", 500)) if (!names.has(s)) r.bad("The order", `it names a course that isn't there (${String(s).slice(0, 60)})`);
  r.list(d.pages, "The plain pages", "the list", 50).forEach((p, i) => {
    const at = `Page ${i + 1}`;
    if (!r.shape(p, ["slug", "title"], at)) return;
    r.slug(p.slug, at); r.text(p.title, at, "its title", 300, true);
  });
  return r;
}

export function checkPost(d, kind) {
  const r = report();
  if (!KINDS.includes(kind)) { r.bad("Post", "it is a kind the site doesn't know"); return r; }
  if (!r.shape(d, ["slug", "title", "topic", "date", "image", "about", "blocks", "quiz"], "Post")) return r;
  r.slug(d.slug, "Web name");
  r.text(d.title, "Title", "the title", 300, true);
  r.text(d.topic, "Course", "the course", 120);
  if (typeof d.date !== "string" || !/^$|^\d{4}-\d\d-\d\d$/.test(d.date)) r.bad("Date", "it must be a date, or empty");
  r.address(d.image, "Picture");
  r.text(d.about, "Description", "the description", 5000);
  checkBlocks(r, d.blocks, "The words", 1, { n: 0 });
  checkQuiz(r, d.quiz);
  return r;
}
