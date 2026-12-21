# Bug sweep: hub public pages (not the Studio, not the Worker)

Read-only review, Dec 20 2026. `npm test` passes (24/24). Findings ranked most harmful first. Scripts I ran are in the scratchpad (`sweep-hubpages/`).

## 1. Synced diorama: the older device's unlocks vanish (and the free Welcome Box comes back)
- `kit/sync-merge.js` (copy `hub/public/js/sync-merge.js:20,172-176`) · `mergeEntry` → `lww(x, y)` for `angelio:diorama`
- Scenario: a kid is synced on two devices. Phone: opens a Mystery Box (bells are spent in the per-device ledger, new figurine unlocked, `angelio:diorama` t=100). Tablet (hadn't synced yet): just moves a piece (t=200). Both sync: the whole `angelio:diorama` key comes from the newer side (tablet), so the new figurine/world is gone, `opened` and `welcomeClaimed` fall back, but the bells stay spent (bells use a ledger). The kid paid for a prize and lost it; a lost `welcomeClaimed` offers a free welcome box again.
- Proof: the header says `anything else (angelio:world, angelio:diorama, unknown kid keys): the whole key from the newer side`. I ran `mergeEntry("angelio:diorama", A{unlocked:[…,"saint-x"],opened:1,t:100}, B{unlocked:[…],opened:0,t:200})` → `unlocked: [ 'server-candle', 'priest-sunday' ] opened: 0`. (`boxesOpened()` already patches the price for this, so the loss is known, but the unlocks themselves are not rescued.) Same whole-key rule hits `readtogether:v1` (`done`, `words`), `today:v1`, `jessetree:v1` (`opened`) via `mergeSave`'s "rest from newer side".
- Confidence: CONFIRMED by running (needs two linked devices to trigger)
- Fix: merge `angelio:diorama` field by field: `unlocked`/`unlockedBases`/`ribbons`/`poses` unioned, `welcomeClaimed` OR, `opened`/`stageBoxes`/`freeOpened` max; keep newer-wins for `placed`/`base`.

## 2. Studio-made worlds the kid unlocked are erased on the first visit of each new season
- `hub/public/games/diorama/app.js:1198-1204` (boot `save`) with `store.js:225-230` (`loadDiorama` drops unknown base ids) · also `app.js:1212-1216` `refreshBoxCost`
- Scenario: the kid owns a custom Studio world (`/api/diorama/scenes`). Page boots with `bases = mergeBases(DEFAULT_BASES, [])` (line 119) and `loadDiorama(null, bases)`. Before the scenes fetch returns, the boot code runs `diorama = save({ ...diorama, seasonSaid: diorama.season })` (once per new season, also on the tour's `onDone`, or any early placement, or if `/api/diorama/scenes` fails/offline-uncached). `loadDiorama` only keeps `unlockedBases` that `baseById(bid, bases)` finds, so the custom id is dropped and written to storage. When the scenes arrive, `loadDiorama` again reads the stripped save: the world is locked again (and `base` resets to a starter). `placed` for it is kept ("temporarily absent" comment) but `unlockedBases` has no such protection.
- Proof (ran `sweep-hubpages/dio.mjs`): save with custom world unlocked → `loadDiorama` with default bases → `saveDiorama` → `loadDiorama` with custom bases prints `custom world still unlocked: false base: chapel`.
- Confidence: CONFIRMED by running the store path; the app trigger is LIKELY from reading (needs at least one custom Studio scene to exist)
- Fix: in `loadDiorama`, keep unknown ids from `raw.unlockedBases` (like `placed`) instead of dropping them; same for `raw.base`.

## 3. Trip mode can hang forever and leaves the page stuck on "Downloading…"
- `hub/public/trip/trip-page.js:141-149` (`saveFile`), `:111-122` (`installWorker`), `:152-258` (`download`)
- Scenario: on a weak connection (the very case trip mode is for) one `fetch(url, { cache: "no-store" })` of a video, voice clip or model stalls without erroring; or a service worker's `addAll` never finishes so state never reaches `activated`. Nothing has a timeout/AbortController, `pool()` waits on every worker, so progress freezes and `busy` stays true (button disabled, no way out except reload). Also `download()` has no `try/finally`: an exception outside the inner try blocks (e.g. `caches.open(CACHES.media)` rejecting in a private window, `media.delete`) leaves `busy = true` the same way.
- Proof: `saveFile` is `const res = await fetch(url, { cache: "no-store", ...init })` with no signal; `installWorker` awaits a promise that only settles on `activated`/`redundant`.
- Confidence: LIKELY from reading
- Fix: abort each file after e.g. 60 s with no bytes (count it in `errors`), time-box `installWorker`, and wrap `download()` in `try { … } finally { busy = false; drawState(); }`.

## 4. Sticker World is a blank page when the browser blocks storage
- `hub/public/stickers/data.js:23,43` (`loadStickers(store = localStorage)`, `loadWorld(store = localStorage)`) called at module top level in `stickers/world.js:67-69`
- Scenario: Safari "Block all cookies" / some in-app browsers: merely evaluating the identifier `localStorage` throws `SecurityError`. The default parameter is evaluated outside the `read()` try/catch, so `world.js` throws at import and nothing renders. (Every other hub page wraps `store` in try/catch; the games page and kids page do.)
- Confidence: LIKELY from reading
- Fix: `const ls = () => { try { return localStorage; } catch { return null; } }` for the defaults and let `read`/`write` handle null.

## 5. Read Together: a recorded sound that fails to load is silent instead of falling back to the voice
- `hub/public/read-together/sound.js:20-28` (`play`) and `:48-52` (`say`)
- Scenario: `/api/clips` index lists a sound (from the cached copy), but `/api/clip?…` fails (offline without that voice saved, or a 500). `play()` resolves on `onerror` (and after 6 s), never rejects, so `say()`'s `try { await play(url); return; } catch { /* fall through to the voice */ }` always returns: the parent taps "Sound it out" and hears nothing, with no robot voice either.
- Confidence: LIKELY from reading
- Fix: resolve `play()` with `false` on `error`/timeout and let `say()` fall through to `speak()` when it is false.

## 6. Skill Search stays broken after one failed load
- `hub/public/js/skill-search-ui.js:35-47` (`loading ??= (async () => {…})()`)
- Scenario: the first `import("/js/skill-search.js")` or `import("/js/today.js")` fails (flaky network, sw cache miss). `loading` keeps the rejected promise, so every later `await load()` (typing, grade chips, "Show all") rejects again; in `schedule()` that is an unhandled rejection inside a timer and results never appear until the page is reloaded.
- Confidence: LIKELY from reading
- Fix: `loading = null` in a `.catch` before rethrowing so the next open retries.

## 7. Studio world names/blurbs go into the diorama's HTML unescaped
- `hub/public/games/diorama/app.js:377,498,549-551,698` (`${b.name}`, `${b.blurb}`, `${b.short}`), data from `cleanScene` (`catalog.js:1207-1230`, only trims/slices)
- Scenario: a world named e.g. `Tom & Jerry <3` (typed in the Studio) breaks the tab/card/prize text; a name with markup injects it into a kid's page. Only the owner can write these, so it is a display bug, not an outside attack.
- Confidence: POSSIBLE
- Fix: `esc()` these in the templates (or strip `<>&"` in `cleanScene`).

## 8. Read Together stamps days in UTC
- `hub/public/read-together/state.js:15` `const today = (d) => d.toISOString().slice(0, 10)`
- Scenario: a family in the US reading after about 7 pm (4 pm Pacific) gets tomorrow's date in `done`/`words.last`, so "read lately" weighting and "last" ordering are a day off. Effect is mild (readings are ranked a bit differently); every other date in the hub uses the local day (`dateKey`).
- Confidence: LIKELY (low impact)
- Fix: build the date from `getFullYear/getMonth/getDate`.

## 9. Sticker World tray shows some things twice
- `hub/public/stickers/scenes*.js` `PROPS` tiers: `⛲`, `🌈`, `☁️` each appear in two tiers, and `world.js:152` builds the "Things" tray with `PROPS.filter(...).flatMap(p => p.items)` with no de-dupe (ran `sweep-hubpages/sc.mjs`: `dup [ '⛲', '🌈', '☁️' ]`).
- Confidence: CONFIRMED by running (cosmetic)
- Fix: `[...new Set(…)]` in `world.js`, or drop the repeats.

## Checked and found fine (so nobody repeats it)
- Season maths (`season.js`, Easter/Advent/Baptism 2026-2030, Ash Wednesday, Pentecost, Dec 17-24 "coming", Jesse Tree Dec 24/Jan years, diorama Hallowtide): all correct.
- Every diorama catalog piece's builder (117 checked) returns a model; every checklist `download:` resolves (109 builders, all `variation`/`lesson3d`/`garden` files exist); every sticker file has a name and vice versa; every course maps to a scene; no hub page links to a missing file.
- Service workers: trip-assets covers hub pages; games sw only lacks fonts/skill-search which the hub cache supplies once trip installed; sw VERSIONs are newer than every listed file in git.

Looked at: `hub/public/sw.js`, `games/sw.js`, `js/sw-offline.js`, `tools/offline-assets.mjs`, `trip/` + `js/trip.js`, `js/season.js`, `js/today.js`, `today/*`, `today/build/*`, `read-together/*` + fluency words/state, `stickers/*`, `games/games.js`, `games/diorama/` (catalog, store, seasons, scene resource handling, app boot/prize flow), `js/kids.js`, `sync.js`, `sync-merge.js`, `hub.js`, `tips.js`, `did-you-know.js`, `day-picks.js`, `xmas-home.js`, `jesse-home.js`, `jesse-tree.js`, `jesse-stories.js`, `skill-search-ui.js`, `emoji-fallback.js`, `course-scenes.js`, `art-content.js` (resolution only).

Not looked at: `hub/public/studio/**`, the Worker, `jesse-view/jesse-play/jesse-scenes` rendering details, `food-voxels/sign-voxels/belfry/critters` voxel drawing code, the `*-props.js` geometry (only that builders exist), `kids/kids-page.js` beyond the first 200 lines, `gamepad.js`, `leadsheet.js`, `song-data/song-beats`, `hub/test/` contents beyond the trip tests, the apps' own `today.js` files, and `apps/belltower/public/js/style-season.js` (its Dec 6-Jan 6 Christmas rule is outside this area).
