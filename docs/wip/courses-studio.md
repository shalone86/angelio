# The courses site's Studio page (catholiccourses.org/studio/)

**Status (Dec 22, 2026):** made (his pick: "A Studio page"), on the test address:
https://courses-site.ariyandhamma.workers.dev/studio/ . Coded by a Sonnet subagent from this plan, reviewed and
corrected here. Tried in a browser against stand-in storage only: **nobody has signed in on the real site yet**
(only he has the key; "Haven't tried yet", Dec 22). The nightly backup of his saves is made (his pick), see below.
**Next step:** his try with his key; his merge of pull request [#68](https://github.com/shalone86/angelio/pull/68), so the nightly backup starts.

![The Studio on a phone: the courses, a course, a lesson, a quiz question](courses-site/studio.jpg)

His rule: the Studio comes first; he edits everything without code or AI.

| | |
|---|---|
| Where | `/studio/` on the courses site itself (the test address now, catholiccourses.org/studio/ after the switch) |
| Key | the same key as the Angelio Studio (`x-admin-key`): the hub checks it (service binding `ANGELIO`), or the site's own `ADMIN_KEY` secret if one is set |
| Master copy | R2 `courses-media`, under `studio/` (never served as a file): `site.json`, `index.json`, `post/<kind>/<slug>.json`; the repo's `public/data/` copies are the fallback |
| Undo | the version before each save is kept (`studio/history/…`): "Older versions", "Bring back" |
| Uploads | pictures, video, sound, PDF, in parts; kept at `/content/studio/<year>/<month>/…` |
| Backup | every night a GitHub job (`.github/workflows/courses-studio-backup.yml`, `node courses/studio-backup.mjs`) copies what he has saved into `backup/courses-studio/` and commits it ("Studio backup: courses site …"). No new key: it uses the deploy's Cloudflare secrets |

**Does (v1):** front page words; courses (title, words, picture, order, lessons and their order, hide, new course);
lessons, long reads, blog posts and plain pages (title, words as blocks, pictures, video, quiz, hide, new lesson).
A save is live within about a minute.

**Doesn't (v1):** the new 3D lessons (they are made in the Lesson Studio and brought by `node courses/lessons.mjs`;
only their course's title and picture are edited here); delete for good (hide instead); taking a lesson out of its old course when its course is changed
(open the old course and remove it there). Not tried: Safari or a real phone, video and sound uploads, the real key.

**Once he has saved something, the Studio's copy is the master:** changing `courses/public/data/` in the repo no
longer changes that document on the site (the same rule as the Angelio Studio). A 3D course the lesson script adds
later still shows (the site adds any it finds in the bundled `site.json`). The raw `/data/…` files are not served.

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

**Differs from the plan:** the six group entries (`_courses` and the like) are listed under "Groups" in the Courses tab (title, words, picture), not as courses.

## The nightly backup (his pick, Dec 22: "Back up Studio saves")

**Does:** copies the front page words, the lists and every lesson or page he has saved in the Studio into
`backup/courses-studio/` (same names as in the storage), one commit a night when something changed.
**Doesn't:** run before this branch is on main (GitHub runs scheduled jobs from main only); copy uploaded pictures,
video or sound, or the older versions (they stay in Cloudflare); change the site's bundled copies (`courses/public/data/`
stays as imported, so the site's tests don't depend on his edits); have a "Back up now" button in the Studio
(on GitHub: Actions > Courses Studio backup > Run workflow).
**Tried:** the script against the real storage (nothing saved yet: "0 saved"; three throwaway documents under another
name were copied, then found unchanged on a second run, then deleted). **Not tried:** the job itself on GitHub.
