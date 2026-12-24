# Saints: handoff to a chat on his Mac

> **Dec 24, 2026:** the How We Celebrate chat (branch `claude/how-we-celebrate`) took over the Saints. Brave Martyrs 1 to 3 (Lawrence, George,
> Lucy) are approved and go to Watch & Sing with this push. Next saints: ask that chat before starting one, so nobody makes it twice.

**Status (Dec 23, 2026):** all six "Friends of Jesus" are approved. **Saint Thomas is live.** John, Andrew, James, Martha and Mary
Magdalene are **not live yet**. The Saints section of Watch & Sing is live.
**Next step:** send those five (below), then his other two asks, then the next three saints.

Read: `CLAUDE.md`, `docs/lesson-fixes.md`, `docs/3d-tricks.md`, `docs/wip/saints-series.md` (the plan), `docs/wip/saints-chat-note.md`.

## 1. Send the five

A cloud chat started the sending on his Mac; Thomas went through, then it could not be followed. First see which are live:
`curl -s https://angelio.org/watch/data/library.json | grep -o '"id": *"saint-[a-z-]*"'`

The lessons are packed (voices inside) with their thumbnails on branch `claude/ecstatic-carson-ujjk9y`, folder
`workshop/courses/saints-3d/send-parts/`. They are not on main, to keep it small. In an up-to-date checkout that has `workshop/.env`:

```
git fetch origin claude/ecstatic-carson-ujjk9y
git archive FETCH_HEAD workshop/courses/saints-3d/send-parts | tar -x
cd workshop
mkdir -p dist/saints-3d/01-saint-john
cp courses/saints-3d/send-parts/01-saint-john.json dist/saints-3d/01-saint-john/click-along.json
node scripts/send-to-angelio.mjs saints-3d/01-saint-john --poster=courses/saints-3d/send-parts/01-saint-john.jpg
```

Same for `02-saint-andrew`, `04-saint-james`, `05-saint-martha`, `06-saint-mary-magdalene`. Then delete `send-parts/`; don't commit it.

- **One at a time**, and not while another chat is sending: each send saves the whole library.
- **"a source site didn't answer":** run it again. Pages that answered are saved, so the second try passes (it did for Thomas).
- Sending twice is safe: it updates the same lesson.
- `/Users/shalone/saints-voices/` is this chat's own folder there (`send-thomas/` and `carry.git` too); ask him before clearing it.

## 2. His other asks

- **Talk with the other two lesson chats** ("Kids Catechism 1" and "2"). A cloud chat can't message chats on his Mac; a Mac chat can.
  Tell them what is already fixed for everyone (`saints-chat-note.md`, "New on Dec 23"), and ask who is changing `core.js`.
- **Watch & Sing home page:** asked "light tidy" (two big buttons, Watch and Sing, each with its own shelves) or "fine as it is", he
  answered "Let's do 1 and 2". Read here as: the light tidy, no full redesign. It is built and works (last commit on
  `claude/ecstatic-carson-ujjk9y`; picture there: `docs/img/watch-sing-tidy.jpg`), and waits for his OK. It needs the next `sw.js` version.
- **Next three saints:** Lawrence, George, Lucy (group "Brave Martyrs"). A new course folder with `watch: saints-brave-martyrs` and
  `watchTitle: "Saints: Brave Martyrs"` appears in the Saints section by itself.

## 3. How a saint gets made

1. **Story:** 4 points, under 5 minutes, a narrator plus the people's own lines (`voices:`). Exact quotes with sources
   (`node scripts/check-quotes.mjs <lesson>`). Say when it is an old story and not Scripture.
2. **Cast and places:** search first (`characters-and-props.md`, `tools/cast-check.mjs`, the kits). New ones: checklist + .vox + `asset-list.mjs`.
3. **Look at every scene** without voices: `tools/lesson-shots.cjs` (pictures at chosen moments), `tools/lesson-clip-check.cjs` (people inside
   things), `tools/lesson-flicker-check.cjs`.
4. **Voices:** Qwen on his Mac, one job at a time (`workshop/three/voices/README.md`). Men `qwen:men-saints`, women `qwen:women-saints`.
   Then listen with speech recognition: it finds cut endings and stray sounds.
5. **Review page:** `tools/lesson-review-page.py` makes the page with the Notes button. He reviews about three at a time.
6. **Notes:** fix each one where it comes from, look for it in the other lessons, add a line to `lesson-fixes.md`.
7. **His "good" is the approval:** `status: reviewed`, then send.

## 4. Learned the hard way

- **Nobody pops in or out.** `hide`/`show` now shrink and grow by themselves, except at a cut or a swap.
- **What he notices most:** feet in the ground or a path, houses with nothing under them, a mountain that doesn't look high, plain
  backgrounds, a thing in a hand that has no reason, words that sound odd aloud.
- **A saint's picture may hold something** (Martha's plate): `recolor: { "<color>": none }` takes it off.
- **A line with a hiss or a cut ending:** make it again, or reword it. The same words give the same take.
- **Kits also load in tests with no page:** no `document` while building a set (use `THREE.DataTexture`).
- **Main moves several times a day:** merge it just before pushing, take the next free `sw.js` version, regenerate the lists.
- **`three.test.js` takes about 4 minutes:** run it in the background, beside the others.
