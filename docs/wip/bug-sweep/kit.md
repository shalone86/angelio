# Bug sweep: shared kit (`kit/`)

Read-only review. Ranked most harmful first. 8 findings; the rest of the area looked clean (see the end).

## 1. Sync merge throws away unlock progress (stats, earned, equipped) from the older device
`kit/sync-merge.js:168-187` (`mergeSave`, via `mergeEntry` :193-203) · `kit/unlocks.js:30-36`
**Scenario:** a kid is linked to a sync code on 2 devices. Device A earns "Gold kitchen" (`unlocks.stats.dishes = 120`, `earned.gold`). Device B (an hour later, or simply *opened* later) has `dishes: 3`. Sync → A's unlocks are gone: item locks again, counter drops back to 3, A's equipped pick is lost.
The loss is easy to trigger because merely opening an app writes its save (`store.init` → `noteLesson` → `setSetting("lastLesson")`, `store.js:36-39,46`), which gives that device's save a newer `t` than a device that really played.
**Why sure:** `mergeSave` takes `win.rest` (everything in the save except `levels/solved/stickers/best*/daily/watched`) from the newer side only; `settings.unlocks` is inside `rest`. Header comment even says "everything else … from the NEWER side". Other counters in `settings` (e.g. Belltower `amens`) lose the same way.
**RAN** `/tmp/claude-0/s/974614714592/scratchpad/sweep-kit/m2.mjs`: A `{unlocks:{stats:{dishes:120},earned:{gold:1}}}` t=1000 merged with B `{unlocks:{stats:{dishes:3},earned:{}}, lastLesson:"b"}` t=2000 → `open before: true  open after merge: false`; merged JSON `"unlocks":{"earned":{},"equipped":{},"stats":{"dishes":5}}` (m1.mjs).
**Confidence:** CONFIRMED by running.
**Fix:** in `splitSave` pull out `settings.unlocks` and merge it field by field (`stats` numbers max, `earned` union keeping earliest, `equipped` from the newer side), like `bests`/`watched`.

## 2. Whole app dies to a blank page on old Safari/Chrome: regex lookbehind and `structuredClone` at module top level
`kit/tts.js:301` and `:333` (`/(?<=[.!?])\s+/`) · `kit/store.js:21` (`let state = structuredClone(DEFAULTS)`), also `:56,:59`
**Scenario:** an old iPad/tablet (Safari < 16.4, or < 15.4 for structuredClone; Chrome < 98) opens any app. A regex literal with lookbehind is a *SyntaxError at parse time* on Safari < 16.4, so `tts.js` fails to load, and `router.js`, `ui.js`, `unlocks.js`, `together.js` all import it: every app's module graph fails and the page stays empty. `structuredClone` at the top of `store.js` is a `ReferenceError` at load on Safari 14–15.3 / Chrome < 98, same effect. (`??=` in sound.js/jingle.js/store.js needs Safari 14 / Chrome 85, `.at(-1)` at tts.js:306 needs Safari 15.4.)
**Why sure:** quoted lines above; the repo cares about old browsers (emoji-fallback) but nothing guards these. I did not run an old browser.
**Confidence:** LIKELY (syntax support facts are certain; whether the owner's tablets are that old is unknown).
**Fix:** replace lookbehind with a `match(/[^.!?]+[.!?]*\s*/g)`-style split; replace `structuredClone` with `JSON.parse(JSON.stringify(x))`.

## 3. One blocked autoplay turns the Cloudflare voice off for 10 minutes on Safari
`kit/tts.js:451-455` (`speakNow` catch) with `playThrough` `:207`
**Scenario:** iOS Safari, page opens, a line is spoken before any tap (e.g. `mountKeepGoing`'s `talk(false)` in `today.js`, or an app's welcome line). `player.play()` rejects with NotAllowedError. The handler does `if (!/play/i.test(String(e?.message))) serverFailedAt = Date.now();`. Chrome's message contains "play" ("play() failed because…"), but WebKit's is "The request is not allowed by the user agent or the platform in the current context…" — no "play". So `serverFailedAt` is set and `useServer()` (`:166`) returns false for `RETRY_SERVER_MS` = 10 minutes: every line in that session comes from the robotic device voice, even though the server is fine.
**Why sure:** the quoted regex is the only guard; it tests the message text, not the error name.
**Confidence:** LIKELY from reading (WebKit message text from memory; not run in Safari).
**Fix:** test `e?.name === "NotAllowedError"` (and `AbortError`) instead of the message.

## 4. A single failed `/api/health` pins the whole session to the device voice
`kit/api.js:7-18` + `kit/tts.js:163-169` (`useServer`)
**Scenario:** ttsSource is "auto" (the default). The first line is spoken while the network blips / the Worker is cold / the tablet has just woken from offline, so `fetch("api/health")` throws. `healthCache = { tts:false, … }` is stored and never refreshed (`force` is only used by nobody in kit), so `useServer()` is false until the page is reloaded, even after the connection is back.
**Why sure:** `if (healthCache && !force) return healthCache;` and the catch branch assigns the cache.
**Confidence:** LIKELY.
**Fix:** only cache a successful answer, or expire a failed one after ~30–60 s.

## 5. Saves are whole-state overwrites and quota/blocked errors are silent (two tabs, full storage)
`kit/store.js:61-64` (`save`) and `:49-60` (`load`)
**Scenario (a):** the app open twice (browser tab + home-screen icon, or a second tab opened from the hub): each holds its own in-memory `state`, `save()` writes the whole object, so whichever tab saves last erases the other's new stars/stickers/unlocks. **(b)** `localStorage.setItem` throws (quota full — the diorama/world/stickers keys share the origin — or Safari private mode): `catch { /* storage blocked */ }` swallows it; the kid keeps playing, sees stars, and all of it is lost at reload with no warning.
**Why sure:** `state` is module-level, never re-read before writing; `save` only try/catches. Not run.
**Confidence:** POSSIBLE (needs the trigger, but data-loss when it happens).
**Fix:** in `save()` re-read the stored value and merge (levels max, stickers union) before writing; on a thrown write set a flag so a grown-up-visible notice can appear.

## 6. Unlock sheets, style peeks and reveal modals are never closed when the page changes
`kit/unlocks.js:417-498` (`mountUnlockReveal`), `:506-539` (`showStylePreview`), `:608-645` (`openUnlockSheet`); `kit/router.js:233-255`
**Scenario:** the kid has a sheet/peek/reveal open (these draw a three.js scene via `preview`) and uses the browser/tablet Back swipe (or a gamepad shortcut). `hashchange` runs the router's cleanup and the next view, but the overlay (z-index 90/95) stays on top of the new screen with its WebGL loop running and a `window` keydown listener still attached, until the kid taps it. Every app drops the return value of `mountUnlockReveal` (checked: belltower/candles/garden/kitchen/match call sites), so no view can close it. Repeating this stacks WebGL contexts (iOS limits them).
**Why sure:** nothing in `router.js` or `unlocks.js` listens for `hashchange`/`pagehide`; `close()` is only reachable from taps/Escape.
**Confidence:** LIKELY (not run in a browser).
**Fix:** in `unlocks.js` add a one-time `hashchange` listener that closes the current sheet/peek/reveal (keep `peekClose`-style module handles for the sheet and the reveal).

## 7. `playThrough` gives up after 20 s and the next clip cuts the current one off
`kit/tts.js:198-209` (`const timer = setTimeout(done, 20000)`)
**Scenario:** a recorded line or a long server-voiced sentence lasts more than 20 s (slow voice is rate 0.8, so ~16 s of speech reaches it; a recorded lesson card is easily 25 s). At 20 s `done()` resolves and nulls the handlers while the audio is still playing; `playPieces` moves on and `player.src = next` cuts the sentence mid-word, or the line is reported finished early (`whenQuiet`, the auto-Next fill start while it is still talking).
**Why sure:** the timeout does not check `player.ended/paused`, and does not extend while `currentTime` advances.
**Confidence:** POSSIBLE (needs a >20 s clip).
**Fix:** reset the timer on `timeupdate`, or use `duration + 2 s` once `loadedmetadata` fires.

## 8. Unguarded `color-mix()` in the unlock cards (old browsers lose the card background and shadow)
`kit/unlocks.js:249, 253, 254` (`--uc-soft: color-mix(...)`, `box-shadow: 0 3px 0 color-mix(...)`); also `kit/scratch.js:37`
**Scenario:** on a browser without `color-mix` (Safari < 16.2, Chrome < 111) `background: var(--uc-soft)` is invalid at computed-value time → transparent, and the `box-shadow` declaration is dropped. The WHO/WHERE/CARDS home cards in Belltower, Kitchen, Garden, Porter etc. show with only a border, no fill or shadow, text sits straight on the page background (can become hard to read on a dark theme). CLAUDE-level rule in the task says the code avoids color-mix.
**Confidence:** CONFIRMED by reading (no fallback declaration before it).
**Fix:** put a plain-color declaration first (`background:#fff4e6; box-shadow:0 3px 0 rgb(0 0 0/.25)`) so the `color-mix` line only upgrades.

---

## Checked and looked clean
- `kit/steer.js`, `walk.js`: pure math, NaN paths guarded (`dt>0`, `dist>0`, `Number.isFinite`); route cache keyed by goal object and walls array (OK as long as callers replace the goal object, which the three callers do).
- `kit/sw-offline.js`: Range handling (suffix, open ended, 416) is correct; caches kept separate from per-app clean-up. (`networkFirst` has no timeout, so on a captive/very slow network it waits for the browser's own timeout before falling back: noted, not claimed as a bug.)
- `kit/sync.js`, `sync-ui.js`, `sync-banner.js`, `kids.js`: pending-merge parking, base/time bookkeeping, stash swap and rollback behave consistently; the bells ledger, stickers and per-stage `levels` merges are order-free (never go down). Names are stripped of `<>` and capped; face/colour/grade are whitelisted (no XSS path found).
- `kit/emoji-fallback.js`, `fx.js`, `jingle.js`, `sound.js`, `stickers.js`, `gamepad.js`, `together.js`, `today.js`, `ui.js` (escaping of stored names/stickers is done with `esc`/`stickerHtml`): nothing concrete found. `ui.js nextButton` leaves a document `keydown` listener if the view is replaced before Next is pressed, but every call site guards with `alive`, so it is harmless.

Looked at: `kit/store.js`, `sync.js`, `sync-merge.js`, `sync-ui.js`, `sync-banner.js`, `kids.js`, `unlocks.js` (all), `tts.js`, `speech.js`, `sound.js`, `jingle.js`, `together.js`, `today.js`, `stickers.js`, `router.js`, `gamepad.js`, `emoji-fallback.js`, `fx.js`, `ui.js`, `steer.js`, `walk.js`, `sw-offline.js`, `api.js` (plus app call sites of `createRunTracker`, `mountUnlockReveal`, `nextButton`, `addPlayTogetherAgain`, and `hub/worker/sync.js` status codes).

Not looked at: `kit/arcade-music.js`, `game-music.js`, `scratch.js` (only the color-mix line), `lesson.js`, `playfirst.js`, `point.js`, `vary.js`, `dock.js`; existing tests in `hub/test/*` (not run: `npm test` / `node --test` not executed beyond my own scripts); the apps' own `sw.js` files; the hub Worker.
