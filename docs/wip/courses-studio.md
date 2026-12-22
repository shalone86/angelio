# The courses site's Studio page (catholiccourses.org/studio/)

**Status (Dec 22, 2026):** his pick: "A Studio page". Planned here; being coded (a Sonnet subagent, reviewed after).
**Next step:** review, tests, the test address, his try.

His rule: the Studio comes first; he edits everything without code or AI.

| | |
|---|---|
| Where | `/studio/` on the courses site itself (the test address now, catholiccourses.org/studio/ after the switch) |
| Key | the same key as the Angelio Studio (`x-admin-key`): the hub checks it (service binding `ANGELIO`), or the site's own `ADMIN_KEY` secret if one is set |
| Master copy | R2 `courses-media`, under `studio/` (never served as a file): `site.json`, `index.json`, `post/<kind>/<slug>.json`; the repo's `public/data/` copies are the fallback |
| Undo | the version before each save is kept (`studio/history/…`): "Older versions", "Bring back" |
| Uploads | pictures, video, sound, PDF, in parts; kept at `/content/studio/<year>/<month>/…` |

**Does (v1):** front page words; courses (title, words, picture, order, lessons and their order, hide, new course);
lessons, long reads, blog posts and plain pages (title, words as blocks, pictures, video, quiz, hide, new lesson).
A save is live within about a minute.

**Doesn't (v1):** the new 3D lessons (they are made in the Lesson Studio and brought by `node courses/lessons.mjs`);
a nightly copy into the repo (older versions stay in the Studio's storage); delete for good (hide instead).

## Shapes (what the pages read)

- `site.json`: `{ name, title, lead, courses: [{ slug, title, image? }] }` (the new 3D courses).
- `index.json`: `{ topics: [{ slug, title, about, image, updated, categories[], items: [{ kind, slug, title }], hidden? }],
  categories: [{ slug, title, list: [{ kind: topic|blog, slug }] }], order: [topic slug…], pages: [{ slug, title }],
  posts: { lesson|course|blog: { <slug>: { title, topic, date, quiz: n, video: bool, hidden? } } } }`.
- a post: `{ slug, title, topic, date, image, about, blocks: [...], quiz: null | { questions: [...] } }`.
- blocks: `p{html} h{level,text,id?} list{ordered,items[]} quote{html} hr callout{html} img{src,alt,caption?,width?,height?}
  video{src,poster?} audio{src,title?,seconds?} embed{host: youtube|bunny|sprout,src,title?} toggle{title,blocks}
  bookmark{url,title,about?,by?} product{title,html?|blocks?,image?,url?,button?}`.
- inline markup allowed in `html`, list items and captions: `a[href] strong b em i u s br sup sub code`, nothing else.
- quiz questions: `choice{question,options[],answer: index,why}`, `truefalse{question,answer: bool,why}`, `blank{question,accept[],why}`.
