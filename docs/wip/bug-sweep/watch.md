# Bug sweep: Watch & Sing (`apps/watch`)

Read-only review, Dec 20 2026. `node --test apps/watch/test/*.test.js` → 48 pass; hub trip/season/song-data tests → 47 pass.
Also run headless: every route of the app (no page errors), a quiz run-through (all 4 question types, 6 lessons → finish screen, 3 stars),
14 open/close cycles of the animated song (no WebGL/audio leak), `ranged()` in kit/sw-offline.js against 8 Range headers (all correct).
Library check (`public/data/library.json`): no missing ids in courses/albums/people/credits, no duplicate ids, every quiz answer valid, no duplicate choice/word/pair texts.

Ranked, most harmful first.

## 1. Animated song: switching quickly leaves a blank stage with the song still playing
`apps/watch/public/js/app.js:635-651` (`play3d`) + `song3d/player.js:49-60` (`mountSong`).
- **Scenario:** open a song that has an animated version while `/api/art` is slow (a phone on poor signal). Tap "🎬 Watch the video", then straight away "✨ Animated song" (or tap another song in "Up next"). Two `mountSong` calls are now in flight. The second finishes first, then the first one finishes late.
- **Result:** the stage disappears (empty box), the song's audio keeps playing with nothing to see, the pause/scrub controls are gone. Only leaving the page stops it.
- **Why sure:** `mountSong` writes `host.innerHTML = …` for its own stage; the stale one finishes later, overwrites the new stage's DOM in the shared `slot`, and `play3d` then does `if (mine !== token) { built.destroy(); return; }`, and `destroy()` ends with `host.innerHTML = ""`, wiping the newer stage.
- **Ran it:** Playwright, `/api/art` answered after 2.5 s the first time only. After the second mount: `.s3d count 1, slot html len 1282`. After the first one's art arrived: `.s3d count 0, slot html len 0, slot hidden: false`.
- **Confidence:** CONFIRMED by running.
- **Fix:** give each `mountSong` its own child element (`host.appendChild(div)`) and have `destroy()` remove only that div; or check a `cancelled()` callback right after `loadModels` and bail before touching `host`.

## 2. A quiz with 3+ answers throws on browsers without `Array.prototype.at` (Safari before 15.4, Chrome before 92)
`apps/watch/public/js/quiz.js:17` (`listed`): `cs.at(-1)`.
- **Scenario:** an older iPad opens any quiz question that has 3 or more choices or word tiles (almost all of them).
- **Result:** `spoken(q)` throws inside the quiz's async loop at question 1, so there is no sound, no Next button and no way to finish. Nothing is shown to the child.
- **Why sure:** `const listed = (cs) => (cs.length === 2 ? … : \`${cs.slice(0, -1).join(", ")}, or ${cs.at(-1)}\`)`, called from `spoken` for `choice` and `blank`. The project deliberately supports old browsers (emoji fallback). `kit/tts.js:306` uses `.at(-1)` too, so the same applies to every app's voice.
- **Confidence:** LIKELY (from reading; can't run an old browser here).
- **Fix:** `cs[cs.length - 1]`.

## 3. Animated song: one failed dancer-model download hides that dancer until the page is reloaded
`apps/watch/public/js/song3d/player.js:29-37` (`loadModels`).
- **Scenario:** the first time a song opens, one `/api/art/vox?slug=…` request fails (a flaky connection, or a 5xx). Later, the child opens the same song again (replay, or it comes round in the album).
- **Result:** that character is missing every time. `stage.missing` lists it, but nothing tells the child.
- **Why sure:** `modelCache.set(key, fetch(...).then(r => r.ok ? {…} : null).catch(() => null))`. The promise that resolved to `null` stays in the Map and is awaited again on each later open. Only a page reload clears it.
- **Confidence:** LIKELY (reading).
- **Fix:** `modelCache.delete(key)` when the result is `null`.

## 4. Click-along lessons lose their voice on old Safari (voice turns into blips)
`apps/watch/public/js/lesson3d/player.js:556` (`makeVoice`): `return await off.decodeAudioData(a.buffer)` and `await off.startRendering()`.
- **Scenario:** an iPad on Safari before 14.1 (`decodeAudioData` and `startRendering` return no Promise there).
- **Result:** every section's buffer is `undefined` → the "beeps" fallback plays instead of his recorded or computer voice for the whole lesson. No error is shown.
- **Why sure:** the old WebKit API is callback-only; `await undefined` yields `undefined`, which the code treats as "file missing".
- **Confidence:** POSSIBLE (depends on which old devices are in use). Same family as finding 2.
- **Fix:** wrap in `new Promise((ok, no) => off.decodeAudioData(buf, ok, no))`, or detect old Safari and say "update your iPad".

## 5. Song falls back to its video, but the song has no video
`apps/watch/public/js/app.js:633-649` (`play3d` catch → `playVideo(song)`; `playVideo` sets `video.src = song.video`).
- **Scenario:** a 3D-only song (the Studio allows `video: ""`; trip mode saves only its audio) where the stage can't start (WebGL unavailable, or three.js didn't load).
- **Result:** `video.src = undefined/""` makes a broken player (404 for `/watch/undefined`), a ▶ that does nothing, no message.
- **Why sure:** no `song.video` check in `playVideo`; `switchRow` is hidden only when `!song.video`.
- **Confidence:** POSSIBLE (no song in today's library has a player and no video).
- **Fix:** if `!song.video`, show a kind line ("The animated song can't start on this device") instead of calling `playVideo`.

## 6. Click-along lesson stalls after the phone is locked (iOS)
`apps/watch/public/js/lesson3d/player.js:586-600` and the loop at 775-805. There is no `visibilitychange`/`pagehide` handling.
- **Scenario:** a child plays a lesson, the screen locks or they switch apps, then they come back.
- **Result:** iOS leaves the AudioContext "suspended/interrupted". `playing` is still true, the clock is `actx.currentTime`, which is frozen, so the picture and voice stand still while the button says "Pause". One tap on the picture pauses, a second plays again, which is not obvious to a child.
- **Why sure:** `clockNow = () => src ? t0 + (actx.currentTime - at0) : …`; `play()` calls `actx.resume()` only when starting.
- **Confidence:** POSSIBLE (iOS behaviour, can't run it here).
- **Fix:** on `visibilitychange` back to visible, if `playing` and `actx.state !== "running"`, call `pause()` (so the big ▶ shows).

## 7. Offline Range replies read the whole video into memory every time
`kit/sw-offline.js:ranged()` (copied to `apps/watch/public/js/kit/sw-offline.js`): `const blob = await res.blob(), size = blob.size; … blob.slice(...)`.
- **Scenario:** a saved 20–60 MB video is played or scrubbed offline. Safari sends many Range requests.
- **Result:** each one buffers the entire cached file before slicing. This is slow and heavy on old iPads (it can stall or restart playback).
- **What I did run:** the slicing itself is correct for `0-1`, `10-`, `-5`, `90-200`, `100-` (416), `0-0`, none, and multi-range (answers 200 whole).
- **Confidence:** POSSIBLE (a performance risk, not wrong bytes).
- **Fix:** none cheap with the Cache API; at least cache the blob in a short-lived Map keyed by URL for the duration of the playback.

## 8. Trip mode under-reports the size of 3D lessons and their pictures
`apps/watch/worker/index.js:sizes()` lists only `files/`, `images/size/w600/`, `audio/`; but 3D lessons and their posters live at `media/studio/…`.
- **Scenario:** a parent ticks "Believe" or "Celebrate" (3D lessons) on the trip page.
- **Result:** those files have no size, so `sizeOf` counts them as "unknown" and the total and progress bar are low ("about …"); the out-of-space message appears later than the page promised.
- **Why sure:** `trip.js: sizeOf` uses `sizes[mediaKey(u)]`; `mediaKey("media/studio/2026/12/click-along-….json")` = `studio/2026/12/…`, never listed.
- **Confidence:** LIKELY (reading), cosmetic/accuracy only.
- **Fix:** add `"studio/"` to the prefix list in `sizes()`.

## 9. Song "Up next" auto-advance for animated songs may stop at "Sing!" on iPad
`song3d/player.js:63` creates `new Audio()` for every song; `app.js:next()` → `play3d` → `built.play()` with no tap.
- **Scenario:** an iPad finishes an animated song and the next one is animated too.
- **Result:** iOS usually allows no-gesture play only on an element that was already user-activated, so `audio.play()` rejects and the big "Sing!" button waits. The comment in `app.js` says the same-player trick exists so the next song can start by itself, but for 3D songs the element is new each time. (A video song reuses its `<video>`.) It is handled (the button shows), only less smooth.
- **Confidence:** POSSIBLE. Today there is only one animated song, so it can't happen yet.
- **Fix:** keep one `Audio` element in `app.js` and pass it to `mountSong`.

## 10. Small ones
- `app.js:651`: `slot.addEventListener("s3d-offline", …)` is added on every `play3d`, never removed (the slot is reused). After n animated songs in a row, a failed audio load speaks the line n times. LIKELY, minor. Fix: add the listener once outside `play3d`.
- `app.js:115` `leadSheets()` memoizes `.catch(() => [])`, so one failed fetch hides the lead-sheet button for the rest of the visit. Clear `sheetIds` on failure.
- `worker/index.js:media()`: `decodeURIComponent(url.pathname…)` throws on a malformed `%` (e.g. `/media/%E0%A4%A`) → uncaught error → Cloudflare 1101 page instead of a 404. Wrap in try/catch.
- Fallback `public/data/library.json` lacks 3 of the 4 lessons named in `season.js COMING.lessons` (`is-christmas-really-jesus-birthday-3d`, `what-is-the-christmas-vigil-3d`, `what-is-midnight-mass-3d`). The shelf quietly shows 1 card if the Studio copy ever can't be read. (The Studio copy presumably has them.)
- The "countdown to the next lesson" code (`app.js:395-412`) is currently unreachable: all 69 lessons have a quiz, which returns before it. If a lesson without a quiz appears, replaying it during the countdown would still jump to the next lesson (the interval is never cleared on `play`).

## Not a bug (checked)
- Resume position: Watch & Sing doesn't save one at all (no `currentTime` use), so nothing can be saved wrongly.
- Studio library failing: `/data/library.json` falls back to the bundled copy in the Worker; the SW caches only `res.ok`; a corrupt (200 but invalid JSON) Studio copy would show "Couldn't load the videos" with no fallback to the bundled one. I did not count this as a finding (no concrete trigger).
- Copies in sync: `lesson3d` engine, `song3d/data.js`, `course-scenes.js`, `vox.js`, `season.js` (tests pass).
- Tool note: I ran `node tools/lesson3d-sync.mjs --help` once by mistake; it ran the sync (wrote 19 files into `apps/watch/public`). `git status` afterwards showed no changes under `apps/watch`, so the files were already identical.

Looked at:
`apps/watch/public/js/app.js`, `quiz.js`, `quiz-tip.js`, `quiz-voice.js`, `match-demo.js`, `nav.js`, `search.js`, `season.js`, `scene-hero.js`, `scene-draw.js`, `vox.js`, `song3d/{data,player}.js` (and `stage.js` dispose), `lesson3d/player.js` (audio, clock, tap, end message), `lesson3d.html`, `sw.js`, `worker/{index,moved,loud}.js`, `wrangler.jsonc`, `index.html`, `public/data/library.json` (full integrity script); `kit/sw-offline.js`; `hub/public/js/trip.js`, `hub/public/trip/trip-page.js` (download, quota, partial files); the Watch test suite and the related hub tests. Run in a browser: all routes, quiz completion by type, song open/close ×14, song race.

Not looked at:
`lesson3d/core.js` (1553 lines), `music.js`, `boba-synth.js`, the 12 kits (only grep for dates); click-along lessons were not played end to end (they need `click-along.json` files built by the studio, and the workshop's `yaml` dependency isn't installed, so no real lesson was available), including the phone-size tap targets. `song3d/stage.js`/`vox-mesh.js` drawing details, `course-scenes.js` content, `tools/`, `scripts/`, `content/` (quizzes and transcripts are only fallbacks), `worker/codes.js` and the TTS path, `css/`.
